// Run from repository root: node tests/normal-tests.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const shared = fs.readFileSync('tests/a1-dev-tests.js', 'utf8');
function section(start, end) {
    const first = shared.indexOf(start), last = shared.indexOf(end, first);
    assert(first >= 0 && last > first, 'shared mock section exists');
    return shared.slice(first, last);
}
const context = vm.createContext({console});
vm.runInContext(section('var statusUpdates=', 'var api;') +
    section('function layer(', 'var f=fixture(false)') +
    section('var files={},outputs=', 'if(csvMix)'), context);
const source = fs.readFileSync('mix-normal.js', 'utf8').replace(/^\uFEFF/, '').replace(/^#target[^\r\n]*/, '');
new vm.Script(source);
vm.runInContext(source.replace('    dialog.show();', `
    api={cfg:cfg,identify:identify,inspect:inspect,clear:clearEmptySlots,
        rule:transferRule,finish:finishLayers,key:layerConfigKey,csvRead:csvRead,
        run:function(mode){source.text='/source';output.text='/destination';run(mode);}};
`), context);
const {api, fixture, group, text, layer, slots} = context;
let checks = 0;
function check(value, label) { assert(value, label); checks++; }
function rejects(fn, pattern) { assert.throws(fn, pattern); checks++; }
const defaults = JSON.stringify(api.cfg.transferLayers);
function reset() {
    api.cfg.transferLayers = JSON.parse(defaults);
    context.files = {}; context.outputs = {}; context.alerts = [];
    context.inputNames = ['A.eps', 'B.eps']; context.failOpen = false;
}

let f = fixture(false);
f.name.locked = true; f.name.visible = false;
f.work.locked = true; f.work.hidden = true;
f.work.pageItems[0].locked = true; f.work.pageItems[0].hidden = true;
f.empty.hidden = true;
let result = api.inspect(f.doc, true);
check(result[0].used && !result[1].used, 'only nonempty A1 occupies a frame');
check(f.name.visible && !f.name.locked && !f.work.hidden && !f.work.locked &&
    !f.work.pageItems[0].hidden && !f.work.pageItems[0].locked, 'selected layers and descendants are opened');
api.clear(result);
check(f.empty.removed && !f.work.removed, 'hidden empty job is cleared after preparation');

f = fixture(false); f.work.name = 'N-custom'; f.work.pageItems[0].name = 'A1';
f.work.pageItems[0].contents = '00123456789012';
f.name.name = 'Custom';
api.cfg.transferLayers = [{match:'exact', name:'Custom', afterMove:{visible:true, locked:false}}];
result = api.inspect(f.doc, true);
check(result[0].used && result[0].info.oid === '00123456789012', 'N-prefix and A1 work in a configured layer without Name');
api.cfg.transferLayers = JSON.parse(defaults);

f = fixture(false); f.work.geometricBounds = [-100,100,100,0];
f.work.pageItems[0].geometricBounds = [-15,90,5,70];
result = api.inspect(f.doc, true);
check(!result.some(s => s.used) && result.every(s => s.items.every(e => e.item !== f.work)), 'unmatched A1 and its group are skipped without boundary error');

f = fixture(false); f.empty.pageItems[0].contents = 'second';
let reads = 0, original = slots(), measured = slots();
Object.defineProperty(measured[0], 'b', {get(){reads++; return original[0].b;}});
api.identify(f.doc, measured, true);
check(reads === 1 && measured.every(s => s.used), 'matched frame is never read for the next A1');
const extra = group('N-extra', f.name, [0,100,100,0]);
text('A1', 'duplicate', extra, [10,90,30,70], f.doc);
check(api.identify(f.doc, slots(), true).length === 3, 'A1 with no unmatched frame is skipped');

f = fixture(false);
const other = layer('Do not move', f.doc); other.locked = true; other.visible = false;
group('ignored', other, [-100,200,300,-100]);
const oid = layer('OID', f.doc); oid.opacity = 80;
const frame = layer('FC Frame 1', f.doc);
group('frame', frame, [10,90,80,10]);
result = api.inspect(f.doc, true);
check(result[0].items.length === 2 && other.locked && !other.visible, 'only configured layers are collected');
api.finish(f.doc, false); api.finish(f.doc, true);
check(oid.opacity === 0 && oid.visible && !oid.locked, 'OID final opacity and state applied');
oid.opacity = 10; rejects(() => api.finish(f.doc, true), /opacity mismatch/);
oid.opacity = 0; oid.locked = true; rejects(() => api.finish(f.doc, true), /state mismatch/);
check(api.rule(f.doc.layers[0]) === null, 'CutLine never selected');
const cutChild = layer('Name', f.doc.layers[0]);
check(api.rule(cutChild) === null, 'selected names inside CutLine remain excluded');
api.cfg.transferLayers.unshift({match:'startsWith',name:'FC',afterMove:{visible:false,locked:true}});
const child = layer('Child', frame);
check(api.rule(child).afterMove.locked, 'first matching ancestor rule is inherited');
api.cfg.transferLayers.unshift({match:'endsWith',name:'Child',afterMove:{visible:true,locked:false}});
check(!api.rule(child).afterMove.locked, 'child-specific rule overrides inherited rule');
const before = api.key(); api.cfg.transferLayers[0].afterMove.opacity = 40;
check(api.key() !== before, 'opacity participates in config signature');
api.cfg.transferLayers[0].afterMove.opacity = 101;
rejects(() => api.key(), /Invalid layer opacity/);
reset();

f = fixture(false); f.name.name = 'Absent';
check(!api.inspect(f.doc, true).some(s => s.used), 'missing configured names are optional');
f = fixture(false); f.name.opacity = 35;
api.finish(f.doc, false);
check(f.name.opacity === 35, 'omitted opacity preserves the current value');
f = fixture(true); f.art.layers.pop();
api.cfg.transferLayers = api.cfg.transferLayers.filter(r => r.name !== 'Artwork');
check(api.inspect(f.doc, true)[0].used, 'incomplete unselected backgrounds need no validation');
check(!/MAP_BACKGROUNDS|FINALIZE_BACKGROUNDS|backgroundMode|upperBG|lowerBG/.test(source), 'background stages and dependent guards removed');
reset();

// Generic artwork still has geometry validation.
f = fixture(false); group('crossing', f.art, [-100,200,300,-100]);
rejects(() => api.inspect(f.doc, true), /Artwork crosses slot boundary/);
f = fixture(false); f.work.pageItems[0].geometricBounds = [NaN,90,30,70];
rejects(() => api.inspect(f.doc, true), /Invalid A1 bounds/);

// Scan -> CSV -> Mix, including a partially consumed donor and final layer states.
for (const partial of [false, true]) {
    reset();
    let savedStates = [];
    context.docFactory = file => {
        const f = fixture(false);
        f.work.pageItems[0].contents = file.name === 'A.eps' ? '11111111111111' : '22222222222222';
        if (partial && file.name === 'B.eps') f.empty.pageItems[0].contents = '33333333333333';
        f.name.visible = false; f.name.locked = true; f.work.hidden = true;
        const oid = layer('OID', f.doc); oid.opacity = 60;
        return f.doc;
    };
    const open = context.app.open;
    context.app.open = function(file) {
        const doc = open(file), save = doc.saveAs;
        doc.saveAs = function(result) {
            const oid = doc.layers.find(l => l.name === 'OID');
            savedStates.push(oid.opacity === 0 && oid.visible && !oid.locked);
            save(result);
        };
        return doc;
    };
    api.run(3);
    check(/Saved: 0/.test(context.alerts.at(-1)), 'Scan succeeds');
    check(context.files['/destination/MiXXX_detail.csv'].join('\n').includes('layer_config'), 'CSV persists layer config');
    api.run(1);
    check(new RegExp('Saved: '+(partial ? 2 : 1)).test(context.alerts.at(-1)), 'Mix succeeds with expected output count');
    check(savedStates.every(Boolean) && savedStates.length === (partial ? 2 : 1), 'state is applied before every save');
    const counts = Object.keys(context.outputs).sort().map(p => api.inspect(context.outputs[p], false, true).filter(s => s.used).length);
    check(counts.join(',') === (partial ? '2,1' : '2'), 'pieces survive transfer, consumed removal and compaction');
    check(context.opened === 0 && context.app.coordinateSystem === 5 && context.app.userInteractionLevel === 6, 'documents cleaned up and app state restored');
    context.app.open = open;
}
reset();
context.docFactory = () => fixture(false).doc;
api.run(3); api.cfg.transferLayers[0].afterMove.locked = true; api.run(1);
check(/Invalid or completed CSV plan/.test(context.alerts.at(-1)) && !Object.keys(context.outputs).length, 'changed config requires Scan again');
reset();
api.run(3); context.failOpen = true; api.run(1);
check(/open blocked/.test(context.alerts.at(-1)) && context.opened === 0, 'open errors still stop and clean up');
reset();
// A consumed source job must disappear before compacting the remaining donor job.
context.docFactory = file => {
    const f = fixture(false);
    if(file.name === 'B.eps') {
        f.empty.pageItems[0].contents = 'second';
        f.work.remove = function() {};
    }
    return f.doc;
};
api.run(3); api.run(1);
check(/Target slot not cleared as planned/.test(context.alerts.at(-1)) &&
    Object.keys(context.outputs).length === 1 && context.opened === 0, 'failed consumed removal stops before compaction or second save');
reset();
context.files['/destination/MiXXX_detail.csv'] = ['filename,slot,OID,status,update_time,kind,plan_id,source_root,source_filename,source_slot,bounds,oid_status,source_signature'];
api.run(1);
check(/Invalid CSV header/.test(context.alerts.at(-1)), 'old CSV schema cannot drive the changed workflow');
console.log('PASS '+checks+' checks (Normal)');
