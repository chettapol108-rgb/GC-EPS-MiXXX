// Run from repository root: node tests/resume-tests.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const shared = fs.readFileSync('tests/a1-dev-tests.js', 'utf8');
function section(start, end) {return shared.slice(shared.indexOf(start), shared.indexOf(end, shared.indexOf(start)));}
function setup(module) {
    const context = vm.createContext({console});
    vm.runInContext(section('var statusUpdates=', 'var api;') + section('function layer(', 'var f=fixture(false)') +
        section('var files={},outputs=', 'if(csvMix)').replace("'exists',{get", "'exists',{configurable:true,get"), context);
    context.times = {}; context.opens = []; context.failSaves = 1;
    Object.defineProperty(context.File.prototype, 'length', {get(){return (context.files[this.fsName] || []).join('\n').length;}});
    Object.defineProperty(context.File.prototype, 'modified', {get(){return new Date(context.times[this.fsName] || 1000);}});
    context.File.prototype.copy = function(path) {
        if (!this.exists) return false;
        context.files[path] = context.files[this.fsName].slice(); context.outputs[path] = context.docFactory(this); return true;
    };
    require('./resume-mock')(context);
    const normal = module === 'mix-normal.js';
    const source = fs.readFileSync(module, 'utf8').replace(/^\uFEFF/, '').replace(/^#target[^\r\n]*/, '');
    vm.runInContext(source.replace('    dialog.show();', `api={run:function(mode){source.text='/source';output.text='/destination';run(mode);},
        read:csvRead,text:csvText,inspect:inspect,resume:readResumePlan,archive:archiveFiles,
        refresh:updatePlanControls,resumeChoice:resumeChoice,newChoice:newChoice,mix:mixButton,scan:scanButton};`), context);
    const occupancy = {A:4, B:3, C:2, D:1, E:1};
    context.inputNames = Object.keys(occupancy).map(n => n + '-L007-01.eps');
    for (const name of context.inputNames) context.files['/source/' + name] = ['original EPS ' + name];
    context.docFactory = file => {
        const f = context.fixture(false), count = occupancy[file.name[0]];
        f.work.pageItems[0].contents = file.name + ':1'; f.empty.pageItems[0].contents = count > 1 ? file.name + ':2' : '';
        for (let i = 2; i < 4; i++) {
            f.doc.pathItems.push(Object.assign({}, f.doc.pathItems[0], {geometricBounds:[i*100,100,(i+1)*100,0]}));
            const group = context.group('N' + (i+1), f.name, [i*100+5,90,i*100+90,10]);
            context.text('A1', i < count ? file.name + ':' + (i+1) : '', group, [i*100+10,90,i*100+30,70], f.doc);
        }
        if (!normal) {
            context.layer('L007', f.doc); context.layer('L002', f.doc);
            const sx = 7*72/2.54/100, sy = 12.5*72/2.54/100;
            function scale(item) {
                if(item.geometricBounds) item.geometricBounds = item.geometricBounds.map((n,i) => n*(i%2 ? sy : sx));
                if(item.pageItems) item.pageItems.forEach(scale);
                if(item.layers) item.layers.forEach(scale);
            }
            scale(f.doc);
            for(const path of f.doc.pathItems) {scale(path); path.area = 10000*sx*sy;}
        }
        return f.doc;
    };
    const open = context.app.open;
    context.app.open = function(file) {
        context.opens.push(file.fsName);
        const doc = open(file), save = doc.saveAs;
        doc.saveAs = function(result) {
            if (/(?:MIXED|Mix)-02/.test(result.name) && context.failSaves-- > 0) {
                context.files[result.fsName] = ['partial EPS']; throw Error('the operation was cancelled');
            }
            save(result); context.files[result.fsName] = ['saved EPS ' + result.name];
        };
        return doc;
    };
    const state = '/destination/' + (normal ? 'MiXXX_state.csv' : 'MiXXX_L007_detail.csv');
    context.api.run(3);
    assert(/Saved: 0/.test(context.alerts.at(-1)), module + ': Scan succeeded: ' + context.alerts.at(-1));
    return {c:context, api:context.api, state, normal};
}
for (const module of ['mix-normal.js', 'mix-l007.js']) {
    let {c, api, state, normal} = setup(module);
    assert(api.resumeChoice.value && api.mix.enabled && !api.scan.enabled, 'successful Scan selects the resumable plan');
    api.run(1);
    assert(/operation was cancelled/.test(c.alerts.at(-1)), 'second output fails');
    const read = () => api.read(new c.File(state));
    let rows = read(), outputRows = rows.filter(r => r[5] === 'output');
    const paths = [...new Set(outputRows.map(r => r[0]))], originalPlan = rows[0][6], originalFirst = c.outputs[paths[0]];
    const completed = normal ? 'saved' : 'verified';
    assert(outputRows.filter(r => r[0] === paths[0]).every(r => r[3] === completed));
    c.files[state + '.tmp'] = ['incomplete write'];
    c.opens = []; api.run(1);
    assert(/Saved: 3/.test(c.alerts.at(-1)), module + ': resume completed: ' + c.alerts.at(-1));
    assert.strictEqual(c.outputs[paths[0]], originalFirst, 'completed output is not replaced');
    assert(!c.opens.some(p => /A-L007-01\.eps$|(?:MIXED|Mix)-01\.eps$/.test(p)), 'completed target and output are not opened again');
    rows = read(); outputRows = rows.filter(r => r[5] === 'output');
    assert.strictEqual(rows[0][6], originalPlan, 'resume keeps the Plan ID');
    assert(outputRows.every(r => r[3] === completed || r[3] === completed + '_empty'));
    assert(!c.files[state + '.tmp'], 'stale temp is archived automatically');
    assert(Object.keys(c.files).some(p => p.includes('/backup/') && c.files[p][0] === 'partial EPS'));
    assert(Object.keys(c.files).some(p => p.includes('/backup/') && c.files[p][0] === 'incomplete write'));
    assert(c.hiddenFolders['/destination/backup'], 'backup root receives the hidden attribute');
    const jobs = [];
    for(const path of paths) for(const tf of c.outputs[path].textFrames) if(tf.contents) jobs.push(tf.contents);
    assert.strictEqual(jobs.length, 11, 'all original jobs survive resumed transfers');
    assert.strictEqual(new Set(jobs).size, 11, 'no duplicated jobs after partially consumed donor becomes a target');
    const exists = Object.getOwnPropertyDescriptor(c.File.prototype, 'exists');
    Object.defineProperty(c.File.prototype, 'exists', {configurable:true, get(){
        if(paths.includes(this.fsName)) throw Error('completed EPS must not be checked');
        return exists.get.call(this);
    }});
    c.opens = []; api.run(1);
    assert(/Saved: 3/.test(c.alerts.at(-1)) && !c.opens.length && !api.mix.enabled, 'completed plan performs no EPS I/O');
    Object.defineProperty(c.File.prototype, 'exists', exists);

    // Missing/invalid primary falls back to a complete validated .bak, never to .tmp.
    ({c, api, state} = setup(module));
    const previous = c.files[state].slice();
    c.files[state + '.bak'] = previous.slice(); delete c.files[state]; c.files[state + '.tmp'] = ['partial'];
    c.failSaves = 0; c.opens = []; api.run(1);
    assert(/Saved: 3/.test(c.alerts.at(-1)), module + ': automatic .bak recovery: ' + c.alerts.at(-1));
    assert(!c.files[state + '.bak'] && !c.files[state + '.tmp']);
    assert(Object.keys(c.files).some(p => p.includes('/backup/') && p.endsWith('.bak')));
    c.files[state] = ['broken']; c.files[state + '.bak'] = ['also broken']; c.files[state + '.tmp'] = previous;
    c.opens = []; api.run(1);
    assert(/Cannot resume automatically/.test(c.alerts.at(-1)) && !c.opens.length, 'invalid recovery stops without opening EPS');
    assert.deepStrictEqual(c.files[state], ['broken']); assert(c.files[state + '.tmp'], 'temp is never promoted');

    ({c, api, state} = setup(module));
    const before = c.files[state].join('');
    c.files[state + '.tmp'] = ['keep']; c.times['/source/B-L007-01.eps'] = 2000; c.opens = [];
    api.run(1);
    assert(/Source changed; Scan again/.test(c.alerts.at(-1)) && !c.opens.length);
    assert.strictEqual(c.files[state].join(''), before); assert.deepStrictEqual(c.files[state + '.tmp'], ['keep']);

    // New Scan archives only this mode's CSVs, leaving outputs and the other mode untouched.
    c.times = {}; c.files['/destination/unrelated.csv'] = ['keep'];
    const other = '/destination/' + (normal ? 'MiXXX_L007_detail.csv' : 'MiXXX_state.csv');
    c.files[other] = ['other mode'];
    c.hideBlocked = true; api.run(3);
    assert(/Cannot hide backup/.test(c.alerts.at(-1)) && c.files[state].join('') === before, 'hide failure keeps originals');
    c.hideBlocked = false; c.backupCopyBlocked = true; api.run(3);
    assert(/Cannot back up/.test(c.alerts.at(-1)) && c.files[state].join('') === before, 'copy failure keeps originals');
    c.backupCopyBlocked = false; c.removeBlocked = state + '.tmp'; api.run(3);
    assert(/Close files in Excel/.test(c.alerts.at(-1)) && c.files[state].join('') === before,
        'partial archive removal failure restores deleted originals');
    c.removeBlocked = null; api.run(3);
    assert(/Saved: 0/.test(c.alerts.at(-1)), 'new Scan succeeds after lock released');
    assert(!c.files[state + '.tmp'] && c.files[other][0] === 'other mode' && c.files['/destination/unrelated.csv'][0] === 'keep');
    assert(Object.keys(c.files).some(p => p.includes('/backup/') && p.endsWith('/' + state.split('/').pop())));

    ({c, api, state} = setup(module));
    api.newChoice.value=true; api.resumeChoice.value=false; api.newChoice.onClick();
    assert(api.scan.enabled && !api.mix.enabled, 'new-plan choice enables only Scan');
    api.resumeChoice.value=true; api.newChoice.value=false; api.resumeChoice.onClick();
    assert(!api.scan.enabled && api.mix.enabled, 'resume choice enables only Mix');
    c.failSaves=2;
    api.run(1); api.run(1); api.run(1);
    assert(/Saved: 3/.test(c.alerts.at(-1)), 'repeated failure can still resume');
    assert.strictEqual(Object.keys(c.files).filter(p => p.includes('/backup/') && /(?:MIXED|Mix)-02\.eps$/.test(p) &&
        c.files[p][0] === 'partial EPS').length, 2, 'repeated failures keep separate EPS backups');

    ({c, api, state} = setup(module));
    c.files[state + '.bak']=c.files[state].slice(); delete c.files[state];
    const rename=c.File.prototype.rename;
    c.File.prototype.rename=function(name) {
        if(this.fsName===state+'.bak') {this.error='restore locked';return false;}
        return rename.call(this,name);
    };
    c.opens=[];api.run(1);
    assert(/Cannot restore plan/.test(c.alerts.at(-1)) && !c.opens.length && c.files[state+'.bak'],
        'failed restore keeps the original root backup available for automatic retry');
    c.File.prototype.rename=rename;c.failSaves=0;api.run(1);
    assert(/Saved: 3/.test(c.alerts.at(-1)), 'restoring can be retried without manual file changes');

    ({c, api, state} = setup(module));
    c.files[state+'.tmp']=['pending'];
    const execute=c.File.prototype.execute;
    c.File.prototype.execute=function() {
        const result=execute.call(this), changed=api.read(new c.File(state));
        changed[0][2]='external edit';c.files[state]=[api.text(changed)];return result;
    };
    c.opens=[];api.run(1);
    assert(/CSV changed/.test(c.alerts.at(-1)) && !c.opens.length && api.read(new c.File(state))[0][2]==='external edit',
        'external edit during backup is rejected instead of adopted or overwritten');
    console.log(module + ': resume, automatic recovery, archive safety and controls passed');
}
