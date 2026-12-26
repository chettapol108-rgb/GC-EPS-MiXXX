// Run from repository root: node tests/csv-detail-tests.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const shared = fs.readFileSync('tests/a1-dev-tests.js', 'utf8');
function section(start, end) {
    const first = shared.indexOf(start), last = shared.indexOf(end, first);
    assert(first >= 0 && last > first, 'shared mock section exists');
    return shared.slice(first, last);
}
for (const [module, prefix] of [['mix-normal.js', 'MiXXX'], ['mix-l007.js', 'MiXXX_L007']]) {
    const context = vm.createContext({console});
    vm.runInContext(section('var statusUpdates=', 'var api;') +
        section('function layer(', 'var f=fixture(false)') +
        section('var files={},outputs=', 'if(csvMix)'), context);
    const source = fs.readFileSync(module, 'utf8').replace(/^\uFEFF/, '').replace(/^#target[^\r\n]*/, '');
    assert(!/store\.history|_history\.csv/.test(source), module + ' has no history dependency');
    assert(!/\.jsonl|recordFrames|WRITE_FRAME_DATA/.test(source), module + ' has no JSONL writer');
    const logStart = source.indexOf('            var logPrefix=');
    const logEnd = source.indexOf('            var header=', logStart);
    assert(logStart >= 0 && logEnd > logStart, 'log filename block exists');
    for (const [mode, label] of [[3, 'Scan'], [1, 'Mix']]) {
        Object.assign(context, {logs:{fullName:'/destination/logs'}, id:'12345', mode});
        vm.runInContext(source.slice(logStart, logEnd), context);
        assert.strictEqual(context.debug.fsName, '/destination/logs/' + label + '-12345-debug.txt');
        assert.strictEqual(context.report.fsName, '/destination/logs/' + label + '-12345-master.txt');
    }
    vm.runInContext(source.replace('    dialog.show();',
        'api={commit:csvCommit,read:csvRead,text:csvText,header:csvHeader};'), context);
    const {api, File, files} = context;
    const detail = new File('/destination/' + prefix + '_detail.csv');
    const history = '/destination/' + prefix + '_history.csv';
    const store = {detail};
    const rows = [Array(api.header.length).fill('')];
    rows[0][0] = 'ไทย,"quoted"\nfile.eps';
    rows[0][3] = 'planned';
    api.commit(store, rows);
    assert(!files[history], module + ' does not create history');
    assert.strictEqual(api.read(detail)[0][0], rows[0][0], 'CSV quoting preserved');
    assert(rows[0][4], 'update timestamp retained');
    rows[0][3] = 'mixing';
    api.commit(store, rows);
    assert.strictEqual(api.read(detail)[0][3], 'mixing', 'updates without history');
    files[history] = ['invalid legacy history'];
    rows[0][3] = 'failed';
    api.commit(store, rows);
    assert.strictEqual(files[history].join(''), 'invalid legacy history', 'existing history untouched');
    files[detail.fsName] = [api.text([Array(api.header.length).fill('external')])];
    assert.throws(() => api.commit(store, rows), /CSV changed/, 'external edit guard retained');
    store.expected = api.text(api.read(detail));
    files[detail.fsName + '.tmp'] = ['interrupted write'];
    const before = files[detail.fsName].join('');
    assert.throws(() => api.commit(store, rows), /CSV recovery required/, 'recovery guard retained');
    assert.strictEqual(files[detail.fsName].join(''), before, 'recovery leaves detail unchanged');
    delete files[detail.fsName + '.tmp'];
    files[detail.fsName] = ['invalid detail'];
    assert.throws(() => api.commit(store, rows), /Invalid CSV header/, 'detail validation retained');
    console.log(module + ': detail-only CSV checks passed');
}
