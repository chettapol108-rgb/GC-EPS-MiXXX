// Run from repository root: node tests/save-eps-log-tests.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
for (const module of ['mix-normal.js', 'mix-l007.js']) {
    const source = fs.readFileSync(module, 'utf8').replace(/^\uFEFF/, '').replace(/^#target[^\r\n]*/, '');
    new vm.Script(source);
    const start = source.indexOf('    var activeDebug='), end = source.indexOf('    // Each line is flushed', start);
    assert(start >= 0 && end > start);
    let lines = [], failLog = false, failOutput = false, outputExists = true;
    const context = vm.createContext({
        seconds:() => '0.01 s',
        log:(file, line) => {if (failLog) throw Error('log blocked'); lines.push([file, line]);},
        File:function(path) {
            assert.strictEqual(path, '/out/test.eps');
            if (failOutput) throw Error('metadata blocked');
            this.exists = outputExists; this.length = 0;
        }
    });
    vm.runInContext(source.slice(start, end) + '\nactiveDebug="debug"; activeReport="master"; api={stage:stage,step:function(){return currentStep;}};', context);
    const error = Object.assign(new Error('the operation was cancelled'), {
        number:0, description:'save cancelled', line:966, fileName:'mix.js', stack:'original stack'
    });
    assert.throws(() => context.api.stage('SAVE_EPS', '/out/test.eps', () => {throw error;}, true), e => e === error);
    for (const log of ['debug', 'master']) {
        const text = lines.filter(l => l[0] === log).map(l => l[1]).join('\n');
        for (const field of ['name=Error', 'number=0', 'message=the operation was cancelled', 'description=save cancelled',
            'line=966', 'fileName=mix.js', 'stack=original stack', 'OutputExists=true', 'OutputBytes=0']) {
            assert(text.includes(field), module + ': ' + log + ': ' + field);
        }
    }
    assert.strictEqual(context.api.step(), 'SAVE_EPS | /out/test.eps');
    lines = []; outputExists = false;
    assert.throws(() => context.api.stage('SAVE_EPS', '/out/test.eps', () => {throw error;}, true), e => e === error);
    assert(lines.some(l => l[1].includes('OutputExists=false')));
    assert(!lines.some(l => l[1].includes('OutputBytes=')), 'missing output has no invented size');
    Object.defineProperty(error, 'number', {get(){throw Error('property unavailable');}});
    lines = []; failOutput = true;
    assert.throws(() => context.api.stage('SAVE_EPS', '/out/test.eps', () => {throw error;}, true), e => e === error);
    assert(lines.some(l => l[1].includes('line=966')), 'one unavailable property does not hide remaining error fields');
    failOutput = false;
    const originalLog = context.log;
    context.log = (file, line) => {if (line.includes('SAVE_EPS_ERROR')) throw Error('diagnostic log blocked'); originalLog(file, line);};
    assert.throws(() => context.api.stage('SAVE_EPS', '/out/test.eps', () => {failLog = true; throw error;}, true), e => e === error);
    failLog = false;
    assert.throws(() => context.api.stage('SAVE_EPS', '/out/test.eps', () => {throw error;}, true), e => e === error);
    context.log = originalLog;
    lines = [];
    assert.strictEqual(context.api.stage('SAVE_EPS', '/out/test.eps', () => 7, true), 7);
    assert(!lines.some(l => l[1].includes('SAVE_EPS_ERROR')), 'successful saves add no diagnostics');
    lines = [];
    assert.throws(() => context.api.stage('OPEN_EPS', '/out/test.eps', () => {throw error;}, true), e => e === error);
    assert(!lines.some(l => l[1].includes('SAVE_EPS_ERROR')), 'other stages are unchanged');
    console.log(module + ': SAVE_EPS error diagnostics passed');
}
