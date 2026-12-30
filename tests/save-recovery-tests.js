// Mock-only: no Illustrator, network, or real file operations.
const fs=require('fs'), path=require('path'), assert=require('assert');
const fixture=fs.readFileSync('tests/resume-tests.js','utf8');
const setup=new Function('require',fixture.slice(0,fixture.indexOf('for (const module of'))+';return setup;')(
    require('module').createRequire(path.resolve('tests/resume-tests.js')));
for(const mode of ['throw','zero','persistent']) {
    const {c,api,state}=setup('mix-normal.js'); c.failSaves=0;
    const originalNext=api.read(new c.File(state)).filter(r=>r[5]==='output' && /MIXED-03/.test(r[0]) && r[8]).map(r=>r.slice());
    const open=c.app.open; let attempts=0;
    c.app.open=function(file){
        const doc=open(file),save=doc.saveAs;
        doc.saveAs=function(result){
            if(file.name[0]==='B' && (attempts++===0 || mode==='persistent')) {
                c.files[result.fsName]=[''];
                if(mode!=='zero') throw Error('simulated failed save');
                return;
            }
            save(result);
        };return doc;
    };
    api.run(1);
    const rows=api.read(new c.File(state)), outputs=rows.filter(r=>r[5]==='output');
    const paths=['A','B','C'].map(letter=>outputs.find(r=>r[14] && new c.File(r[14]).name[0]===letter)[0]);
    assert(rows.every(r=>r[13].endsWith('|recovery')), 'recovery marker persists');
    assert(/MIXED-02/.test(paths[2]) && /MIXED-03/.test(paths[1]), 'successful next output takes 02 and failed receiver retries as 03');
    assert(c.files[paths[2]] && c.files[paths[2]].join('').length>0,'next output is saved');
    assert(outputs.filter(r=>r[0]===paths[2]&&r[8]).length===4,'failed donor fills only the remaining next-output hole');
    originalNext.forEach(before=>{
        const after=outputs.find(r=>r[14]===before[14]&&r[1]===before[1]);
        for(const field of [2,8,9]) assert.strictEqual(after[field],before[field],'next output original Receiver/Donor mapping is preserved');
    });
    const refs=outputs.filter(r=>r[8]).map(r=>r[8]+'#'+r[9]);
    assert.strictEqual(refs.length,11);assert.strictEqual(new Set(refs).size,11);
    const detail=c.files['/destination/MiXXX_detail.csv'].join('\n');
    const reportPath=Object.keys(c.files).find(p=>/MiXXX_Plan-\d+\.csv$/.test(p));
    assert(reportPath && c.files[reportPath].join('\n').includes('E-L007-01.eps'),'Plan has updated references');
    assert(detail.includes('saved'),'readable detail updated');
    // These fixture paths contain no commas or embedded newlines.
    const parse=p=>c.files[p].join('\n').trim().split(/\r?\n/).slice(1).map(line=>line.split(',').map(v=>v.replace(/^"|"$/g,'')));
    const report=parse(reportPath), view=parse('/destination/MiXXX_detail.csv');
    assert.strictEqual(report.length,outputs.length);assert.strictEqual(view.length,outputs.length);
    outputs.forEach((r,i)=>{
        assert.strictEqual(report[i][0],r[0]);assert.strictEqual(report[i][1],r[1]);assert.strictEqual(report[i][2],r[8]);
        assert.strictEqual(report[i][3],r[9],'recovery report keeps the original source frame');
        assert.strictEqual(view[i][0],new c.File(r[0]).name);assert.strictEqual(view[i][2],r[2]);assert.strictEqual(view[i][3],r[3]);
    });
    assert(report.some(r=>r[4]==='Donor' && r[1]!==r[3]),'source frame remains distinct from the new recovery destination');
    assert(report.some(r=>r[4]==='Donor' && r[1]!==r[3]),'source frame remains distinct from the new recovery destination');
    const jobs=[];
    for(const output of paths) if(outputs.filter(r=>r[0]===output).every(r=>/^saved/.test(r[3])))
        for(const tf of c.outputs[output].textFrames) if(tf.contents) jobs.push(tf.contents);
    if(mode==='persistent') {
        assert.strictEqual(attempts,2,'bounded retry');assert(/Pending EPS: 1/.test(c.alerts.at(-1)));
        assert(outputs.filter(r=>r[0]===paths[1]).every(r=>/^failed/.test(r[3])));
        const later=c.outputs[paths[2]], laterMapping=JSON.stringify(outputs.filter(r=>r[0]===paths[2]));
        api.run(1);
        assert.strictEqual(c.outputs[paths[2]],later,'completed later output is never rebuilt during recovery');
        assert.strictEqual(JSON.stringify(api.read(new c.File(state)).filter(r=>r[0]===paths[2])),laterMapping,
            'completed later output mapping remains unchanged');
        c.app.open=open;api.run(1);
        assert(/Saved: 3/.test(c.alerts.at(-1)),'resume rebuilt plan after a repeated failure');
    } else {
        assert(/Saved: 3/.test(c.alerts.at(-1)),c.alerts.at(-1));
        assert.strictEqual(jobs.length,11);assert.strictEqual(new Set(jobs).size,11);
        const first=c.outputs[paths[0]];api.run(1);assert.strictEqual(c.outputs[paths[0]],first);
    }
    assert.strictEqual(c.opened,0);
    console.log('PASS save recovery '+mode);
}

function alternateSetup(text) {
    return new Function('require',text.slice(0,text.indexOf('for (const module of'))+';return setup;')(
        require('module').createRequire(path.resolve('tests/resume-tests.js')));
}
function failSecondOnce(c) {
    c.failSaves=0;
    const open=c.app.open;let failed=false;
    c.app.open=function(file){const doc=open(file),save=doc.saveAs;
        doc.saveAs=function(result){if(!failed && file.name[0]==='B') {
            failed=true;c.files[result.fsName]=[''];throw Error('second output failed');
        }save(result);};return doc;};
}
{
    const eight=fixture.replace('{A:4, B:3, C:2, D:1, E:1}','{A:8, B:5, C:4, D:3, E:2, F:1}').replace('i < 4;','i < 8;');
    const {c,api,state}=alternateSetup(eight)('mix-normal.js');
    const before=api.read(new c.File(state)),original=before.filter(r=>r[5]==='output'&&/MIXED-03/.test(r[0])&&r[8]);
    const donor=before.find(r=>r[5]==='output'&&/MIXED-02/.test(r[0])&&r[8]&&!/B-L007/.test(r[8]));
    failSecondOnce(c);api.run(1);
    const rows=api.read(new c.File(state));
    original.forEach(r=>{const after=rows.find(a=>a[14]===r[14]&&a[1]===r[1]);assert.strictEqual(after[8]+'#'+after[9],r[8]+'#'+r[9]);});
    const added=rows.find(r=>r[5]==='output'&&/C-L007/.test(r[14])&&r[1]==='8');
    assert.strictEqual(added[8]+'#'+added[9],donor[8]+'#'+donor[9],'first failed Donor is used, not the last');
    const retryRows=rows.filter(r=>r[5]==='output'&&/B-L007/.test(r[14]));
    assert(retryRows[5][8].includes('E-L007') && retryRows[5][9]==='2','remaining Donor fills first free frame 6 on retry');
    assert(retryRows[6][8].includes('E-L007') && retryRows[6][9]==='1' && !retryRows[7][8],
        'remaining Donors retain their source frames and leave only trailing empty frames');
    const jobs=Object.values(c.outputs).flatMap(d=>d.textFrames.filter(t=>t.contents).map(t=>t.contents));
    assert.strictEqual(jobs.length,23);assert.strictEqual(new Set(jobs).size,23);
    console.log('PASS original 03 plan before ascending failed Donors');
}
{
    const {c,api,state}=setup('mix-normal.js');c.failSaves=0;
    const rows=api.read(new c.File(state)), header=c.files[state].join('\n').split(/\r?\n/)[0].split(',');
    c.files[state]=[api.text(rows.map(r=>r.slice(0,14)),header.slice(0,14))];
    api.run(1);
    assert(/Saved: 3/.test(c.alerts.at(-1)),'legacy 14-column state remains resumable');
    assert(api.read(new c.File(state)).every(r=>r.length===15),'legacy rows are upgraded without dropping metadata');
}
{
    const {c,api,state}=setup('mix-normal.js');c.failSaves=0;
    const open=c.app.open, failed={};
    c.app.open=function(file){const doc=open(file), save=doc.saveAs;doc.saveAs=function(result){
        const letter=file.name[0];
        if((letter==='B'||letter==='C') && !failed[letter]) {failed[letter]=true;c.files[result.fsName]=[''];throw Error('fail '+letter);}
        save(result);
    };return doc;};
    api.run(1);
    assert(/Saved: 3/.test(c.alerts.at(-1)),'multiple deferred receivers finish in bounded retries');
    assert.deepStrictEqual(Object.keys(c.outputs).map(p=>p.match(/MIXED-(\d+)/)[1]),['01','02','03'],
        'consecutive save failures still produce contiguous successful save ordinals');
    const refs=api.read(new c.File(state)).filter(r=>r[5]==='output'&&r[8]).map(r=>r[8]+'#'+r[9]);
    assert.strictEqual(refs.length,11);assert.strictEqual(new Set(refs).size,11);
}
{
    const own=fixture.replace('{A:4, B:3, C:2, D:1, E:1}','{A:4, B:3, C:2}').replace('return f.doc;',`if(file.name[0]==='C') {
        f.empty.geometricBounds=[305,90,390,10];f.empty.pageItems[0].geometricBounds=[310,90,330,70];
    } return f.doc;`);
    const {c,api,state}=alternateSetup(own)('mix-normal.js');failSecondOnce(c);api.run(1);
    assert(/Saved: 3/.test(c.alerts.at(-1)),c.alerts.at(-1));
    const next=Object.keys(c.outputs).find(p=>/C-L007-MIXED-02/.test(p));
    assert.deepStrictEqual(Array.from(api.inspect(c.outputs[next],false,true),s=>s.used),[true,true,true,true]);
    const rows=api.read(new c.File(state));
    assert(rows.some(r=>r[0]===next&&r[1]==='2'&&/C-L007/.test(r[8])&&r[9]==='4'),'own-source donor keeps ref_slot 4 at MIX_slot 2');
    assert(rows.some(r=>r[0]===next&&r[1]==='3'&&/B-L007/.test(r[8])&&r[9]==='3'),
        'after the failed Donor, the last failed Receiver moves first');
    assert(rows.some(r=>r[0]===next&&r[1]==='4'&&/B-L007/.test(r[8])&&r[9]==='2'),
        'failed Receiver frames continue from last to first');
    const remainingReceiver=rows.filter(r=>r[5]==='output'&&/B-L007/.test(r[14])&&r[8]);
    assert.strictEqual(remainingReceiver.length,1);
    assert.strictEqual(remainingReceiver[0][1],'1');assert.strictEqual(remainingReceiver[0][9],'1',
        'the first Receiver stays in its original frame without compaction');
    const jobs=Object.values(c.outputs).flatMap(d=>d.textFrames.filter(t=>t.contents).map(t=>t.contents));
    assert.strictEqual(jobs.length,9);assert.strictEqual(new Set(jobs).size,9);assert.strictEqual(c.opened,0);
    console.log('PASS returned own-source Donor without duplicate document opens');
}
{
    const profile=fixture.replace('{A:4, B:3, C:2, D:1, E:1}','{A:4, B:3, C:2}');
    const {c,api,state}=alternateSetup(profile)('mix-normal.js');
    const originalFactory=c.docFactory;
    c.docFactory=file=>{
        const doc=originalFactory(file);
        if(file.name[0]==='C') for(let i=4;i<8;i++) doc.pathItems.push(
            Object.assign({},doc.pathItems[0],{geometricBounds:[i*100,100,(i+1)*100,0]}));
        return doc;
    };
    api.newChoice.value=true;api.resumeChoice.value=false;api.run(3);
    failSecondOnce(c);api.run(1);
    const rows=api.read(new c.File(state));
    const absorbed=rows.filter(r=>r[5]==='output'&&/B-L007/.test(r[14]));
    assert(absorbed.length===4 && absorbed.every(r=>r[3]==='absorbed_empty'&&!r[8]),
        'the failed receiver is absorbed after all its Donors and Receivers are sent');
    assert(!Object.keys(c.outputs).some(p=>/B-L007-MIXED/.test(p)), 'fully absorbed receiver is not retried or saved');
    assert(/Saved: 2/.test(c.alerts.at(-1)) && !/Pending EPS:/.test(c.alerts.at(-1)),c.alerts.at(-1));
    const next=rows.filter(r=>r[5]==='output'&&/C-L007/.test(r[14])&&r[8]);
    assert.deepStrictEqual(Array.from(next,r=>r[8].split('/').pop()[0]+':'+r[9]),['C:1','C:2','B:3','B:2','B:1'],
        'original target work stays first, followed by failed Donor then Receiver frames descending');
    const jobs=Object.values(c.outputs).flatMap(d=>d.textFrames.filter(t=>t.contents).map(t=>t.contents));
    assert.strictEqual(jobs.length,9);assert.strictEqual(new Set(jobs).size,9);assert.strictEqual(c.opened,0);
    const refs=rows.filter(r=>r[5]==='output'&&r[8]).map(r=>r[8]+'#'+r[9]);
    assert.strictEqual(refs.length,9);assert.strictEqual(new Set(refs).size,9);
}
