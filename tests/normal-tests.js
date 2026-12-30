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
context.sourceTimes = {};
context.copyCalls = [];
Object.defineProperty(context.File.prototype, 'length', {get(){
    return (context.files[this.fsName] || []).join('\n').length;
}});
Object.defineProperty(context.File.prototype, 'modified', {get(){
    return new Date(context.sourceTimes[this.fsName] || 1000);
}});
context.File.prototype.copy = function(path) {
    context.copyCalls.push([this.fsName, path]);
    if(!this.exists || context.copyFailure) return false;
    const bytes = context.files[this.fsName].join('\n');
    context.files[path] = [context.copyShort ? bytes.slice(0, -1) : bytes];
    context.outputs[path] = context.docFactory(this);
    return true;
};
require('./resume-mock')(context);
const source = fs.readFileSync('mix-normal.js', 'utf8').replace(/^\uFEFF/, '').replace(/^#target[^\r\n]*/, '');
new vm.Script(source);
vm.runInContext(source.replace('    dialog.show();', `
    api={cfg:cfg,autoMix:autoMix,resumeChoice:resumeChoice,newChoice:newChoice,scanButton:scanButton,mixButton:mixButton,
        identify:identify,inspect:inspect,clear:clearEmptySlots,name:outputFile,plan:planConsolidation,
        rule:transferRule,finish:finishLayers,key:layerConfigKey,csvRead:csvRead,csvText:csvText,
        readReport:function(file,header){
            var previous=csvHeader;csvHeader=header || ['MIX_filename','MIX_slot','ref_filename','ref_slot','role'];
            try{return csvRead(file);}finally{csvHeader=previous;}
        },
        run:function(mode){
            source.text='/source';output.text='/destination';
            if(mode===3) for(var i=0;i<inputNames.length;i++) {
                var path='/source/'+inputNames[i];
                if(!files[path]) files[path]=['EPS bytes: '+inputNames[i]];
            }
            run(mode);
        }};
`), context);
const {api, fixture, group, text, layer, slots} = context;
assert.strictEqual(api.autoMix.value, false, 'Auto Mix is unchecked when the dialog is created');
let reopened = 0;
const openInput = context.app.open;
context.app.open = function(file) {
    if(context.outputs[file.fsName]) {reopened++; throw Error('output must not reopen');}
    const doc=openInput(file), save=doc.saveAs;
    doc.saveAs=function(result){save(result);context.files[result.fsName]=['saved EPS bytes'];};
    return doc;
};
let checks = 0;
function check(value, label) { assert(value, label); checks++; }
function rejects(fn, pattern) { assert.throws(fn, pattern); checks++; }
const defaults = JSON.stringify(api.cfg.transferLayers);
function reset() {
    api.cfg.transferLayers = JSON.parse(defaults);
    api.autoMix.value = false;
    api.newChoice.value = true; api.resumeChoice.value = false;
    context.files = {}; context.outputs = {}; context.alerts = [];
    context.sourceTimes = {}; context.copyCalls = []; context.copyFailure = false; context.copyShort = false;
    context.backupCopyBlocked=false; context.hideBlocked=false; context.removeBlocked=null;
    context.inputNames = ['A.eps', 'B.eps']; context.failOpen = false;
}
function threeFrames(f) {
    f.doc.pathItems.push(Object.assign({}, f.doc.pathItems[0], {geometricBounds:[200,100,300,0]}));
    return f;
}
function frameFixture(values) {
    const f = fixture(false);
    f.work.pageItems[0].contents = values[0] || '';
    f.empty.pageItems[0].contents = values[1] || '';
    for(let i=2;i<values.length;i++) {
        f.doc.pathItems.push(Object.assign({}, f.doc.pathItems[0], {geometricBounds:[i*100,100,(i+1)*100,0]}));
        const g = group('N'+(i+1), f.name, [i*100+5,90,i*100+90,10]);
        text('A1', values[i] || '', g, [i*100+10,90,i*100+30,70], f.doc);
    }
    return f;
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
api.cfg.transferLayers.push(
    {match:'startsWith',name:'FC Frame',afterMove:{visible:true,locked:false}},
    {match:'exact',name:'OID',afterMove:{visible:true,locked:false,opacity:0}}
);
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
    api.cfg.transferLayers.push({match:'exact',name:'OID',afterMove:{visible:true,locked:false,opacity:0}});
    let savedStates = [];
    context.docFactory = file => {
        const f = partial ? threeFrames(fixture(false)) : fixture(false);
        f.work.pageItems[0].contents = file.name === 'A.eps' ? '11111111111111' : '22222222222222';
        if (partial) f.empty.pageItems[0].contents = '33333333333333';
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
    check(context.files['/destination/MiXXX_state.csv'].join('\n').includes('layer_config'), 'CSV persists layer config');
    api.run(1);
    check(new RegExp('Saved: '+(partial ? 2 : 1)).test(context.alerts.at(-1)), 'Mix succeeds with expected output count');
    check(savedStates.every(Boolean) && savedStates.length === (partial ? 2 : 1), 'state is applied before every save');
    const counts = Object.keys(context.outputs).sort().map(p => api.inspect(context.outputs[p], false, true).filter(s => s.used).length);
    check(counts.join(',') === (partial ? '3,1' : '2'), 'pieces survive transfer and consumed removal without compaction');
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
// A consumed source job must disappear before saving the remaining donor jobs.
context.docFactory = file => {
    const f = threeFrames(fixture(false));
    f.empty.pageItems[0].contents = 'second';
    if(file.name === 'B.eps') {
        f.empty.remove = function() {};
    }
    return f.doc;
};
api.run(3); api.run(1);
check(/Target slot not cleared as planned/.test(context.alerts.at(-1)) &&
    Object.keys(context.outputs).length === 1 && context.opened === 0, 'failed consumed removal stops before the second save');
reset();
context.files['/destination/MiXXX_state.csv'] = ['filename,slot,OID,status,update_time,kind,plan_id,source_root,source_filename,source_slot,bounds,oid_status,source_signature'];
api.run(1);
check(/Invalid CSV header/.test(context.alerts.at(-1)), 'old CSV schema cannot drive the changed workflow');

// File sequence is replaced independently of DATE/SHOP/SKU and source subfolders.
const root = new context.Folder('/out'), src = new context.Folder('/source');
for (const shop of ['ALL', 'SP', 'TT']) {
    check(api.name(root, src, new context.File('/source/1224(T)-'+shop+'-N015-01-04.eps'), 2).fsName ===
        '/out/1224(T)-'+shop+'-N015-01-MIXED-02.eps', 'preserves DATE/SHOP/SKU for '+shop);
}
check(api.name(root, src, new context.File('/source/sub/1224(T)-ALL-N015-06-02.EPS'), 100).fsName ===
    '/out/sub/1224(T)-ALL-N015-06-MIXED-100.eps', 'preserves subfolders, accepts uppercase extension and sequence over 99');
check(api.name(root, src, new context.File('/source/A.eps'), 1).fsName === '/out/A-MIXED-01.eps', 'names without numeric suffix retain their base');
const planned = api.plan([{capacity:2,used:[0]}, {capacity:2,used:[0,1]}, {capacity:2,used:[1]}]);
check(planned.length === 2 && planned[1].moves.length === 1 && planned[1].moves[0].source === 2 &&
    planned[0].source === 1 && planned[0].moves.length === 0 && planned[0].retained.join(',') === '0,1',
    'full later file cannot donate pieces to an earlier partial file');
const allFull = api.plan([{capacity:2,used:[0,1]}, {capacity:2,used:[0,1]}]);
check(allFull.length === 2 && allFull.every(p => p.filled === 2 && !p.moves.length), 'an all-full batch still produces every output');

reset();
context.inputNames = ['1224(T)-ALL-N015-01-01.eps', '1224(T)-ALL-N015-01-02.eps',
    'sub/1224(T)-SP-N015-02-01.eps', 'sub/1224(T)-TT-N015-03-01.eps'];
let fullMoves = 0;
context.docFactory = file => {
    const f = fixture(false), full = /01-02\.eps$/.test(file.name);
    f.work.pageItems[0].contents = file.name;
    if(full) {
        f.empty.pageItems[0].contents = 'full second job';
        f.name.visible = false; f.name.locked = true;
        for(const g of [f.work, f.empty]) {
            g.duplicate = g.translate = g.remove = function(){fullMoves++; throw Error('full file must not move');};
        }
    }
    return f.doc;
};
api.run(3);
const scanRows = api.csvRead(new context.File('/destination/MiXXX_state.csv'));
const scanOutputs = [...new Set(scanRows.filter(r => r[5] === 'output').map(r => r[0]))];
check(scanOutputs.map(p => p.split('/').pop()).join(',') ===
    '1224(T)-ALL-N015-01-MIXED-01.eps,1224(T)-ALL-N015-01-MIXED-02.eps,1224(T)-SP-N015-02-MIXED-03.eps',
    'CSV plans global save order including full and final partial outputs');
const openBeforeFullMix = context.app.open;
const fullSourcePath = '/source/1224(T)-ALL-N015-01-02.eps';
context.app.open = function(file) {
    assert.notStrictEqual(file.fsName, fullSourcePath, 'full input must not open during Mix');
    return openBeforeFullMix(file);
};
api.run(1);
context.app.open = openBeforeFullMix;
check(/Saved: 3/.test(context.alerts.at(-1)) && fullMoves === 0, 'full file is saved under a new name without moving any objects');
check(context.copyCalls.length === 1 && context.copyCalls[0][0] === fullSourcePath &&
    context.copyCalls[0][1] === scanOutputs[0], 'only the input that was full at Scan is copied directly');
check(context.files[scanOutputs[0]].join('\n') === context.files[fullSourcePath].join('\n'), 'full output bytes equal the unchanged original');
check(context.outputs[scanOutputs[0]].layers.find(l => l.name === 'Name').locked,
    'direct copy preserves original layer state instead of applying afterMove');
const mixLogs = Object.keys(context.files).filter(p => /\/Mix-.*-(debug|master)\.txt$/.test(p));
check(mixLogs.length === 2 && mixLogs.every(p => {
    const log = context.files[p].join('\n');
    return log.includes('SKIP | OPEN_EPS | '+fullSourcePath) && log.includes('PASS | COPY_EPS | '+fullSourcePath) &&
        !log.includes('START | OPEN_EPS | '+fullSourcePath);
}), 'debug and master both show skip/copy and never open the full input during Mix');
check(!Object.keys(context.files).some(p => /_history\.csv/.test(p)), 'Scan and Mix do not create history CSV');
check(Object.keys(context.outputs).join(',') === scanOutputs.join(','), 'actual save paths match CSV plan exactly');
check(Object.keys(context.outputs).map(p => api.inspect(context.outputs[p], false, true).filter(s => s.used).length).join(',') ===
    '2,2,1', 'mixed, full and final partial sheets keep all five pieces');
check(scanOutputs[2].includes('/sub/') && context.opened === 0, 'subfolder output and cleanup preserved');
const savedRows = api.csvRead(new context.File('/destination/MiXXX_state.csv')).filter(r => r[5] === 'output');
check(savedRows.every(r => /^saved/.test(r[3])) && savedRows.some(r => r[3] === 'saved_empty'), 'renamed outputs reach saved/saved_empty CSV status');
check(!Object.keys(context.files).some(p => /\.jsonl$/i.test(p)),
    'Scan and Mix do not create JSONL for full and partial outputs');
api.run(1);
check(/Saved: 3/.test(context.alerts.at(-1)) && !api.mixButton.enabled, 'completed plan skips outputs and disables Mix');

reset();
context.docFactory = () => fixture(false).doc;
api.run(3);
// The schema is unchanged, but old output names must be rejected before EPS is saved.
const detailPath = '/destination/MiXXX_state.csv';
context.files[detailPath] = [context.files[detailPath].join('\n').replace(/A-MIXED-01\.eps/g, 'A.eps')];
api.run(1);
check(/Invalid or completed CSV plan/.test(context.alerts.at(-1)) && !Object.keys(context.outputs).length,
    'old naming plan requires a fresh Scan');

reset();
context.docFactory = () => {const f = fixture(false); f.empty.pageItems[0].contents = 'full'; return f.doc;};
api.run(3);
context.files[detailPath] = [context.files[detailPath].join('\n').replace(/A-MIXED-01/g, 'temporary-name')
    .replace(/B-MIXED-02/g, 'A-MIXED-01').replace(/temporary-name/g, 'B-MIXED-02')];
api.run(1);
check(/Invalid or completed CSV plan/.test(context.alerts.at(-1)) && !Object.keys(context.outputs).length,
    'CSV cannot reorder numbered outputs relative to the planned save order');

reset(); context.uriPaths = true;
context.inputNames = ['sub/1224(T)-ALL-N015-01-01.eps'];
context.docFactory = () => fixture(false).doc;
api.run(3);
check(/Saved: 0/.test(context.alerts.at(-1)), 'Scan accepts URI paths differing from native paths');
api.run(1);
check(/Saved: 1/.test(context.alerts.at(-1)) && Object.keys(context.outputs)[0].endsWith('/sub/1224(T)-ALL-N015-01-MIXED-01.eps'),
    'renamed save and CSV lookup use the same native path with URI source folders');
check(api.csvRead(new context.File(detailPath)).filter(r => r[5] === 'output').every(r => /^saved/.test(r[3])),
    'URI/native output save updates CSV successfully');
context.uriPaths = false;
check(reopened === 0 && !/read\(result\)|INSPECT_OUTPUT|VERIFY_OUTPUT|Verified EPS/.test(source), 'saved outputs are never reopened or reported as verified');

reset(); context.docFactory = () => fixture(false).doc;
const openBeforeSaveFailure = context.app.open;
context.app.open = function(file) {
    const doc = openBeforeSaveFailure(file);
    doc.saveAs = function(){throw Error('save blocked');};
    return doc;
};
api.run(3); api.run(1);
check(/save blocked/.test(context.alerts.at(-1)) && /Saved EPS: 0/.test(context.alerts.at(-1)) && context.opened === 0,
    'save error stops with zero saved outputs and cleans up documents');
check(api.csvRead(new context.File(detailPath)).filter(r => r[5] === 'output').every(r => /^failed/.test(r[3])),
    'failed save never gets a saved CSV status');
context.app.open = openBeforeSaveFailure;

reset(); context.docFactory = () => fixture(false).doc;
api.run(3);
const renameBeforeCsvLock = context.File.prototype.rename;
let csvLocked = false;
context.app.open = function(file) {
    const doc = openBeforeSaveFailure(file), save = doc.saveAs;
    doc.saveAs = function(result) {save(result); csvLocked = true;};
    return doc;
};
context.File.prototype.rename = function(name) {
    if (csvLocked && this.fsName === detailPath) {this.error = 'sharing violation'; return false;}
    return renameBeforeCsvLock.call(this, name);
};
try {
    api.run(1);
    check(/Close the CSV/.test(context.alerts.at(-1)) && /Step: CSV_COMMIT/.test(context.alerts.at(-1)),
        'CSV locked after EPS save reports the CSV commit and asks to close the CSV');
    check(Object.keys(context.outputs).length === 1 && context.opened === 0,
        'CSV lock keeps the saved EPS and closes documents');
    check(!context.files[detailPath + '.tmp'] && !context.files[detailPath + '.bak'],
        'CSV lock during Mix leaves no new temp or backup');
} finally {
    context.File.prototype.rename = renameBeforeCsvLock;
    context.app.open = openBeforeSaveFailure;
}

// A batch of full sheets copies all outputs without any Illustrator opens in Mix.
function fullFixture() {
    const f = fixture(false); f.empty.pageItems[0].contents = 'second'; return f.doc;
}
reset(); context.docFactory = fullFixture;
api.run(3);
const fullRows = api.csvRead(new context.File(detailPath));
check(fullRows.filter(r => r[5] === 'source').every(r => r[3] === 'occupied' && /^\d+:1000$/.test(r[12])),
    'Scan persists full occupancy and source signature');
const openBeforeCopyTests = context.app.open;
context.app.open = function(){throw Error('full batch must never open EPS during Mix');};
api.run(1);
context.app.open = openBeforeCopyTests;
check(/Saved: 2/.test(context.alerts.at(-1)) && context.copyCalls.length === 2 && context.opened === 0,
    'all-full batch copies and numbers every file without OPEN_EPS');
check(api.csvRead(new context.File(detailPath)).filter(r => r[5] === 'output').every(r => r[3] === 'saved'),
    'copied full outputs use the same final saved CSV status');

for(const change of ['size', 'mtime', 'missing']) {
    reset(); context.inputNames = ['A.eps']; context.docFactory = fullFixture;
    api.run(3);
    if(change === 'size') context.files['/source/A.eps'].push('changed');
    if(change === 'mtime') context.sourceTimes['/source/A.eps'] = 2000;
    if(change === 'missing') delete context.files['/source/A.eps'];
    api.run(1);
    check(/Source changed; Scan again/.test(context.alerts.at(-1)) && !context.copyCalls.length && !Object.keys(context.outputs).length,
        'full-copy branch rejects source '+change+' change after Scan');
}
reset(); context.inputNames = ['A.eps']; context.docFactory = fullFixture;
api.run(3);
const existingOutput = api.csvRead(new context.File(detailPath)).find(r => r[5] === 'output')[0];
context.files[existingOutput] = ['keep existing bytes'];
api.run(1);
check(/Saved: 1/.test(context.alerts.at(-1)) && context.copyCalls.length === 1 &&
    Object.keys(context.files).some(p => p.includes('/backup/') && context.files[p].join('') === 'keep existing bytes'),
    'unfinished output is archived before copying it again');

for(const failure of ['copyFailure', 'copyShort']) {
    reset(); context.inputNames = ['A.eps']; context.docFactory = fullFixture;
    api.run(3); context[failure] = true; api.run(1);
    check(/Cannot copy EPS/.test(context.alerts.at(-1)) && /Saved EPS: 0/.test(context.alerts.at(-1)) && context.opened === 0,
        failure+' stops before recording a successful copy');
    check(api.csvRead(new context.File(detailPath)).filter(r => r[5] === 'output').every(r => r[3] === 'failed'),
        failure+' records failed CSV output status');
}

reset(); context.docFactory = fullFixture;
api.run(3);
const changedRows = api.csvRead(new context.File(detailPath));
const changedOutputs = changedRows.filter(r => r[5] === 'output');
changedOutputs[1][8] = '/source/B.eps'; changedOutputs[1][9] = '1';
changedOutputs[2][8] = '/source/B.eps'; changedOutputs[2][9] = '2';
changedOutputs[3][8] = '/source/A.eps'; changedOutputs[3][9] = '2';
context.files[detailPath] = [api.csvText(changedRows)];
api.run(1);
check(/Invalid or completed CSV plan/.test(context.alerts.at(-1)) && !context.copyCalls.length,
    'edited CSV cannot turn a full input into a donor or mixed target');

check(api.autoMix.kind === 'checkbox' && api.autoMix.value === false, 'Auto Mix is a checkbox and defaults to off');
reset(); context.docFactory = () => fixture(false).doc;
api.run(3);
check(!Object.keys(context.outputs).length && context.alerts.length === 1 && /Saved: 0/.test(context.alerts[0]),
    'unchecked Scan stops after Scan with its normal summary');
check(!Object.keys(context.files).some(p => /\/Mix-.*-debug\.txt$/.test(p)), 'unchecked Scan never starts a Mix run');

reset(); context.docFactory = () => fixture(false).doc;
api.autoMix.value = true;
api.run(3);
check(Object.keys(context.outputs).length === 1 && context.alerts.length === 1 && /Saved: 1/.test(context.alerts[0]),
    'checked Scan goes straight to Mix and shows only the final summary');
check(Object.keys(context.files).filter(p => /\/(Scan|Mix)-.*-debug\.txt$/.test(p)).length === 2,
    'automatic flow runs Scan and Mix exactly once with separate logs');
check(context.opened === 0 && api.autoMix.enabled && api.autoMix.value && context.app.userInteractionLevel === 6,
    'automatic flow restores app and checkbox state');

reset(); context.docFactory = () => fixture(false).doc;
context.failOpen = true; api.autoMix.value = true;
api.run(3);
check(context.alerts.length === 1 && /^Stopped:/.test(context.alerts[0]) && !Object.keys(context.outputs).length &&
    !Object.keys(context.files).some(p => /\/Mix-.*-debug\.txt$/.test(p)), 'failed Scan never starts automatic Mix');

reset(); context.inputNames = ['A.eps']; context.docFactory = fullFixture;
api.autoMix.value = true;
const openBeforeAutoFull = context.app.open;
let autoFullOpens = 0;
context.app.open = function(file){autoFullOpens++;return openBeforeAutoFull(file);};
api.run(3);
context.app.open = openBeforeAutoFull;
check(autoFullOpens === 1 && context.copyCalls.length === 1 && /Saved: 1/.test(context.alerts[0]),
    'automatic full-sheet flow opens only during Scan and copies during Mix');

reset(); context.docFactory = () => fixture(false).doc;
api.run(3); context.alerts = []; api.autoMix.value = true;
api.run(1);
check(context.alerts.length === 1 && /Saved: 1/.test(context.alerts[0]), 'manual Mix still runs once when Auto Mix is checked');

reset();
context.docFactory = () => {
    const f = fixture(false); f.work.pageItems[0].contents = ''; return f.doc;
};
api.autoMix.value = true;
api.run(3);
check(context.alerts.length === 1 && /Saved: 0/.test(context.alerts[0]) && !Object.keys(context.outputs).length,
    'empty-work Scan and automatic Mix finish without recursion or output');

reset(); context.docFactory = () => fixture(false).doc;
api.autoMix.value = true;
const openBeforeAutoFailure = context.app.open;
context.app.open = function(file) {
    const doc = openBeforeAutoFailure(file);
    doc.saveAs = function(){throw Error('automatic save blocked');};
    return doc;
};
api.run(3);
context.app.open = openBeforeAutoFailure;
check(context.alerts.length === 1 && /automatic save blocked/.test(context.alerts[0]) && context.opened === 0 && api.autoMix.enabled,
    'automatic Mix failure stops once, shows its error and restores controls');

// Tail-first donors fill actual holes while retained groups never translate.
const tailPlan = api.plan([{capacity:6,used:[0,2,4,5]}, {capacity:6,used:[0,1,3]}]);
check(tailPlan[0].retained.join(',') === '0,2,4,5' && tailPlan[0].moves.map(m => m.source+':'+m.from+'>'+m.to).join(',') ===
    '1:3>1,1:1>3' && tailPlan[1].retained.join(',') === '0', 'planner takes highest donor frames first and fills actual target holes');
const multipleDonors = api.plan([{capacity:6,used:[0,2]}, {capacity:6,used:[1,4]}, {capacity:6,used:[0,3]}]);
check(multipleDonors[0].moves.map(m => m.source+':'+m.from+'>'+m.to).join(',') === '2:3>1,2:0>3,1:4>4,1:1>5',
    'equal-count donors use reverse source order while frames run backwards');
check(!/compactRetained|COMPACT_RETAINED|COMPACT_SLOT/.test(source), 'Normal has no retained compaction helper or stage');

const a1='10000000000001', a3='10000000000003', b1='20000000000001', b2='20000000000002', b4='20000000000004';
function outputOIDs(doc) {
    return api.inspect(doc, false).map(s => s.info && s.info.oid || '-').join(',');
}
reset();
let donorFrames = [];
context.docFactory = file => {
    const f = frameFixture(file.name === 'A.eps' ? [a1,'',a3,'',a1,a3] : [b1,b2,'',b4,'','']);
    f.name.pageItems.forEach((g, i) => {
        const duplicate = g.duplicate;
        g.duplicate = function(to){donorFrames.push(file.name+'#'+(i+1));return duplicate(to);};
        g.translate = function(){throw Error('retained job must not translate');};
    });
    return f.doc;
};
api.run(3);
const gapPlanRows = api.csvRead(new context.File(detailPath));
const firstOutputRows = gapPlanRows.filter(r => r[5] === 'output' && /A-MIXED-01\.eps$/.test(r[0]));
check(firstOutputRows.map(r => r[8].split('/').pop()+'#'+r[9]).join(',') === 'A.eps#1,B.eps#4,A.eps#3,B.eps#2,A.eps#5,A.eps#6',
    'Scan CSV maps retained and incoming pieces to physical frames');
const renameBeforeGaps = context.File.prototype.rename;
let gapStates = [];
context.File.prototype.rename = function(name) {
    const result = renameBeforeGaps.call(this, name);
    if(result && name === 'MiXXX_state.csv') {
        gapStates.push(api.csvRead(new context.File(detailPath)).filter(r => r[5] === 'output' && /A-MIXED-01\.eps$/.test(r[0]))
            .map(r => r[3]).join(','));
    }
    return result;
};
api.run(1);
context.File.prototype.rename = renameBeforeGaps;
check(/Saved: 2/.test(context.alerts.at(-1)) && donorFrames.join(',') === 'B.eps#4,B.eps#2',
    'Mix executes the same tail-first transfer order without moving retained groups');
let gapOutputs = Object.keys(context.outputs).sort();
check(outputOIDs(context.outputs[gapOutputs[0]]) === [a1,b4,a3,b2,a1,a3].join(',') &&
    outputOIDs(context.outputs[gapOutputs[1]]) === [b1,'-','-','-','-','-'].join(','), 'saved artwork follows physical slot mapping and retains every piece');
check(gapStates.includes('mixing,filled,mixing,mixing,mixing,mixing') && gapStates.includes('mixing,filled,mixing,filled,mixing,mixing'),
    'CSV batches split at occupied holes and do not mark retained slots as transferred');

reset();
context.docFactory = file => {
    const f = frameFixture(file.name === 'A.eps' ? [a1,b1,a3,''] : ['',b2,'',b4]);
    f.name.pageItems.forEach(g => {g.translate = function(){throw Error('retained job must not translate');};});
    return f.doc;
};
api.run(3); api.run(1);
gapOutputs = Object.keys(context.outputs).sort();
check(/Saved: 2/.test(context.alerts.at(-1)) && outputOIDs(context.outputs[gapOutputs[1]]) === ['-',b2,'-','-'].join(','),
    'partially consumed donor keeps its remaining work in frame 2 instead of shifting it to frame 1');
check(api.csvRead(new context.File(detailPath)).filter(r => r[5] === 'output' && /B-MIXED-02\.eps$/.test(r[0]))
    .map(r => r[3]).join(',') === 'saved_empty,saved,saved_empty,saved_empty', 'final CSV preserves leading holes in a partial output');

reset(); context.inputNames = ['A.eps'];
context.docFactory = () => {
    const f = frameFixture(['',a1,'',a3]);
    f.name.pageItems.forEach(g => {g.translate = function(){throw Error('retained job must not translate');};});
    return f.doc;
};
api.run(3); api.run(1);
check(/Saved: 1/.test(context.alerts.at(-1)) && outputOIDs(Object.values(context.outputs)[0]) === ['-',a1,'-',a3].join(','),
    'a lone partial sheet retains leading and internal holes');

reset(); context.docFactory = file => frameFixture(file.name === 'A.eps' ? [a1,'',a3,'',a1,a3] : [b1,b2,'',b4,'','']).doc;
api.run(3);
check(/Saved: 0/.test(context.alerts.at(-1)), 'Scan succeeds before testing an old donor-order plan');
let oldRows = api.csvRead(new context.File(detailPath));
const oldMoves = oldRows.filter(r => r[5] === 'output' && /A-MIXED-01\.eps$/.test(r[0]) && /B\.eps$/.test(r[8]));
[oldMoves[0][9], oldMoves[1][9]] = [oldMoves[1][9], oldMoves[0][9]];
context.files[detailPath] = [api.csvText(oldRows)];
api.run(1);
check(/Invalid or completed CSV plan/.test(context.alerts.at(-1)) && !Object.keys(context.outputs).length,
    'a forward-donor CSV mapping is rejected before EPS opens or saves');

reset(); context.inputNames = ['A.eps']; context.docFactory = () => frameFixture(['',a1,'',a3]).doc;
api.run(3);
check(/Saved: 0/.test(context.alerts.at(-1)), 'Scan succeeds before testing an old compacted plan');
oldRows = api.csvRead(new context.File(detailPath));
const oldOutput = oldRows.filter(r => r[5] === 'output');
const repacked = oldOutput.filter(r => r[8]).concat(oldOutput.filter(r => !r[8])).map(r => r.slice());
repacked.forEach((r, i) => {r[1] = String(i+1);r[10] = oldOutput[i][10];});
context.files[detailPath] = [api.csvText(oldRows.filter(r => r[5] !== 'output').concat(repacked))];
api.run(1);
check(/Invalid or completed CSV plan/.test(context.alerts.at(-1)) && !Object.keys(context.outputs).length,
    'an old compacted CSV mapping requires a new Scan');
const rankedSheets = [2,8,5,1,8,6].map(n => ({capacity:8,used:Array.from({length:n}, (_,i) => i)}));
const rankedBefore = JSON.stringify(rankedSheets);
const ranked = api.plan(rankedSheets);
check(ranked.map(p => p.source).join(',') === '1,4,5,2' && ranked.map(p => p.filled).join(',') === '8,8,8,6',
    'full outputs come first, then busiest targets, reaching the four-file minimum');
check(ranked[2].moves.map(m => m.source+':'+m.from+'>'+m.to).join(',') === '3:0>6,0:1>7' &&
    ranked[3].moves.map(m => m.source+':'+m.from+'>'+m.to).join(',') === '0:0>5',
    'targets draw from the lightest files first, taking their highest remaining frame');
check(JSON.stringify(rankedSheets) === rankedBefore && JSON.stringify(api.plan(rankedSheets)) === JSON.stringify(ranked),
    'planning is deterministic and never reorders or changes source sheets');

for(let a=1;a<=4;a++) for(let b=1;b<=4;b++) for(let c=1;c<=4;c++) {
    const sheets = [a,b,c].map(n => ({capacity:4,used:Array.from({length:n}, (_,i) => i)}));
    const plan = api.plan(sheets), pieces = [];
    assert.strictEqual(plan.length, Math.ceil((a+b+c)/4), 'equal-capacity file count is minimal');
    let sawPartial = false;
    for(const p of plan) {
        const full = sheets[p.source].used.length === 4;
        assert(!full || !sawPartial, 'all full inputs precede partial outputs');
        if(!full) sawPartial = true;
        const destinations = new Set(p.retained);
        for(const from of p.retained) pieces.push(p.source+':'+from);
        for(const m of p.moves) {
            assert(!destinations.has(m.to), 'incoming frame never replaces retained work');
            destinations.add(m.to); pieces.push(m.source+':'+m.from);
        }
    }
    assert.strictEqual(pieces.length,a+b+c); assert.strictEqual(new Set(pieces).size,a+b+c);
}
check(true, 'all 64 three-sheet count combinations conserve pieces, preserve full priority and use minimal file count');

reset(); context.inputNames = ['A.eps','B.eps','C.eps','D.eps','F.eps'];
const uniqueA = '30000000000001';
let rankedTransfers = [];
context.docFactory = file => {
    const values = {
        'A.eps':['','',uniqueA,'','',''],
        'B.eps':[b1,'',b2,a3,'',a1],
        'C.eps':['',b1,'','',b2,''],
        'D.eps':[a1,a3,b1,b2,b4,a1],
        'F.eps':['','','','','',b4]
    };
    const f = frameFixture(values[file.name]);
    f.name.pageItems.forEach((g,i) => {
        const duplicate = g.duplicate;
        g.duplicate = function(to){rankedTransfers.push(file.name+'#'+(i+1));return duplicate(to);};
        g.translate = function(){throw Error('retained job must not translate');};
    });
    return f.doc;
};
api.run(3);
const rankedRows = api.csvRead(new context.File(detailPath));
const rankedPaths = [...new Set(rankedRows.filter(r => r[5] === 'output').map(r => r[0]))];
check(rankedPaths.map(p => p.split('/').pop()).join(',') === 'D-MIXED-01.eps,B-MIXED-02.eps,C-MIXED-03.eps',
    'Scan numbering places full copies first and the busiest partial target next');
api.run(1);
check(/Saved: 3/.test(context.alerts.at(-1)) && Object.keys(context.outputs).join(',') === rankedPaths.join(','),
    'Mix uses the same sorted plan and filenames without changing source indices');
check(rankedTransfers.join(',') === 'F.eps#6,A.eps#3' && context.copyCalls.length === 1 &&
    context.copyCalls[0][0] === '/source/D.eps', 'Mix copies the full input and transfers only the lightest source files');
check(outputOIDs(context.outputs[rankedPaths[1]]) === [b1,b4,b2,a3,uniqueA,a1].join(',') &&
    outputOIDs(context.outputs[rankedPaths[2]]) === ['-',b1,'-','-',b2,'-'].join(','),
    'ranked targets retain original positions and final partial holes');
check(context.opened === 0 && api.csvRead(new context.File(detailPath)).filter(r => r[5] === 'output')
    .every(r => /^saved/.test(r[3])), 'ranked copy/Mix flow finishes with saved CSV states and no open documents');
context.files = {}; context.outputs = {}; context.alerts = []; context.copyCalls = [];
api.run(3);
const staleRankingRows = api.csvRead(new context.File(detailPath));
const swappedSources = staleRankingRows.filter(r => r[5] === 'output' && /B-MIXED-02\.eps$/.test(r[0]) &&
    /\/(A|F)\.eps$/.test(r[8]));
for(const column of [8,9]) [swappedSources[0][column],swappedSources[1][column]] =
    [swappedSources[1][column],swappedSources[0][column]];
context.files[detailPath] = [api.csvText(staleRankingRows)];
api.run(1);
check(/Invalid or completed CSV plan/.test(context.alerts.at(-1)) && !context.copyCalls.length && !Object.keys(context.outputs).length,
    'a stale source-order mapping is rejected before any full copy or Mix output');
reset(); context.inputNames = ['A,ไทย.eps','B.eps','Full.eps'];
context.docFactory = file => frameFixture(file.name === 'Full.eps' ? [a1,a3,b1,b2,b4,uniqueA] :
    file.name.indexOf('A,') === 0 ? [a1,'',a3,b1,'',b2] : ['',b4,'','','','']).doc;
api.run(3);
const reportPaths = Object.keys(context.files).filter(p => /\/MiXXX_Plan-\d+\.csv$/.test(p));
check(reportPaths.length === 1 && /Saved: 0/.test(context.alerts.at(-1)), 'successful Scan creates one user-readable plan in Destination');
const reportPath = reportPaths[0], reportBytes = context.files[reportPath].join('\n');
const reportRows = api.readReport(new context.File(reportPath));
check(reportBytes.startsWith('\uFEFFMIX_filename,MIX_slot,ref_filename,ref_slot,role\r\n') && reportRows.length === 12,
    'plan has the requested header, UTF-8 BOM and one row per output slot');
check(reportRows.filter(r => r[4] === 'Receiver').length === 10 && reportRows.filter(r => r[4] === 'Donor').length === 1 &&
    reportRows.filter(r => r[4] === 'Empty').length === 1, 'full copies and retained jobs are Receivers, incoming jobs Donors and empty slots Empty');
const planDetail = api.csvRead(new context.File(detailPath)).filter(r => r[5] === 'output');
check(reportRows.every((r,i) => r[0] === planDetail[i][0] && r[1] === planDetail[i][1] && r[2] === planDetail[i][8] && r[3] === planDetail[i][9]),
    'report paths, physical slots and source references exactly match the actual CSV plan');
check(reportRows.some(r => r[2] === '/source/A,ไทย.eps') && reportRows.some(r => r[4] === 'Empty' && r[2] === '' && r[3] === ''),
    'Thai and comma-containing paths round-trip correctly and empty slots have no reference');
api.run(1);
check(/Saved: 2/.test(context.alerts.at(-1)) && context.files[reportPath].join('\n') === reportBytes &&
    Object.keys(context.files).filter(p => /\/MiXXX_Plan-\d+\.csv$/.test(p)).length === 1,
    'Mix uses the plan without rewriting or creating a user plan report');
reset(); context.docFactory = () => fixture(false).doc; context.failOpen = true;
api.run(3);
check(!Object.keys(context.files).some(p => /MiXXX_Plan-/.test(p)), 'failed Scan creates no plan report');
reset(); context.docFactory = () => fixture(false).doc; api.autoMix.value = true;
const openBeforePlanFailure = context.File.prototype.open;
context.File.prototype.open = function(mode) {
    if(mode === 'w' && /MiXXX_Plan-.*\.csv\.tmp$/.test(this.fsName)) return false;
    return openBeforePlanFailure.call(this,mode);
};
api.run(3);
context.File.prototype.open = openBeforePlanFailure;
check(/WRITE_PLAN_CSV/.test(context.alerts.at(-1)) && !Object.keys(context.outputs).length &&
    !Object.keys(context.files).some(p => /\/Mix-.*-debug\.txt$/.test(p)),
    'report write failure stops Scan and prevents Auto Mix from starting');
const publicDetail = '/destination/MiXXX_detail.csv';
const publicHeader = ['MIX_filename','slot','OID','status','update_time'];
reset();
context.docFactory = file => {
    const f = fixture(false);
    f.work.pageItems[0].contents = file.name === 'A.eps' ? '00123456789012' : '00123456789013';
    if(file.name === 'B.eps') f.empty.pageItems[0].contents = '00123456789014';
    return f.doc;
};
api.run(3);
const publicRows = api.readReport(new context.File(publicDetail),publicHeader);
const internalRows = api.csvRead(new context.File(detailPath)).filter(r => r[5] === 'output');
check(context.files[publicDetail].join('\n').startsWith('\uFEFF'+publicHeader.join(',')) &&
    publicRows.length === 4 && publicRows.every(r => r.length === 5), 'detail contains only five readable columns and output slots');
check(publicRows.every((r,i) => r[0] === new context.File(internalRows[i][0]).name &&
    r[1] === internalRows[i][1] && r[2] === internalRows[i][2] && r[3] === internalRows[i][3] && r[4] === internalRows[i][4]),
    'detail projects exact filenames, physical slots, OIDs, status and timestamps from state');
check(publicRows.some(r => r[2] === '00123456789012') && publicRows.some(r => r[3] === 'planned_empty' && !r[2]),
    'readable detail preserves leading-zero OIDs and empty frames');
check(api.csvRead(new context.File(detailPath)).every(r => r.length === 15) && context.files[detailPath].join('\n').includes('layer_config'),
    'state retains validation, mapping and template identity fields');
context.files[publicDetail] = ['user-edited view is not a Mix input'];
api.run(1);
check(/Saved: 2/.test(context.alerts.at(-1)) && api.readReport(new context.File(publicDetail),publicHeader)
    .every(r => /^saved/.test(r[3])), 'Mix reads protected state and refreshes the readable detail to saved/saved_empty');

reset(); context.files[publicDetail] = ['legacy 14-column detail'];
api.run(1);
check(/Scan first to create MiXXX_state.csv/.test(context.alerts.at(-1)) && context.files[publicDetail][0] === 'legacy 14-column detail',
    'old detail alone cannot start Mix and remains untouched until a new Scan');

reset(); context.docFactory = () => fixture(false).doc; api.autoMix.value = true;
context.removeBlocked = publicDetail;
context.files[publicDetail] = ['previous readable detail'];
api.run(3);
context.removeBlocked = null;
check(/Close files in Excel/.test(context.alerts.at(-1)) && !Object.keys(context.outputs).length &&
    context.files[publicDetail][0] === 'previous readable detail', 'locked readable detail stops Scan/Auto Mix without destroying the previous view');
check(!context.files[detailPath] && !context.files[publicDetail+'.tmp'] && !context.files[publicDetail+'.bak'],
    'archive lock stops before creating the new state or temporary files');
console.log('PASS '+checks+' checks (Normal)');
