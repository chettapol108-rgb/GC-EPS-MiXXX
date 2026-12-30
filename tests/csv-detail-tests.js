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
        'api={commit:csvCommit,read:csvRead,text:csvText,header:csvHeader,setLogs:function(a,b){activeDebug=a;activeReport=b;}};'), context);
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
    assert.strictEqual(files[detail.fsName + '.tmp'].join(''), 'interrupted write', 'pre-existing temp is never deleted');
    delete files[detail.fsName + '.tmp'];
    files[detail.fsName + '.bak'] = ['original backup'];
    assert.throws(() => api.commit(store, rows), /CSV recovery required/, 'pre-existing backup blocks writing');
    assert.strictEqual(files[detail.fsName + '.bak'].join(''), 'original backup', 'pre-existing backup is never deleted');
    delete files[detail.fsName + '.bak'];
    files[detail.fsName] = ['invalid detail'];
    assert.throws(() => api.commit(store, rows), /Invalid CSV header/, 'detail validation retained');
    const original = {rename:File.prototype.rename, write:File.prototype.write, remove:File.prototype.remove};
    for (const fault of ['backup locked', 'write failed', 'install failed', 'rollback failed', 'temp cleanup failed', 'backup cleanup failed']) {
        delete files[detail.fsName];
        delete files[detail.fsName + '.tmp'];
        delete files[detail.fsName + '.bak'];
        store.expected = undefined;
        rows[0][3] = 'planned';
        api.commit(store, rows);
        const previous = files[detail.fsName].join(''), expected = store.expected;
        const debug = new File('/destination/debug.txt'), master = new File('/destination/master.txt');
        files[debug.fsName] = []; files[master.fsName] = [];
        api.setLogs(debug, master);
        rows[0][3] = 'mixing';
        File.prototype.rename = function(name) {
            if ((this.fsName === detail.fsName && /backup locked|temp cleanup failed/.test(fault)) ||
                (this.fsName === detail.fsName + '.tmp' && /install failed|rollback failed/.test(fault)) ||
                (this.fsName === detail.fsName + '.bak' && fault === 'rollback failed')) {
                this.error = 'sharing violation'; return false;
            }
            return original.rename.call(this, name);
        };
        File.prototype.write = function(text) {
            if (this.fsName === detail.fsName + '.tmp' && fault === 'write failed') {
                original.write.call(this, 'partial'); this.error = 'write blocked'; return false;
            }
            return original.write.call(this, text);
        };
        File.prototype.remove = function() {
            if ((this.fsName === detail.fsName + '.tmp' && fault === 'temp cleanup failed') ||
                (this.fsName === detail.fsName + '.bak' && fault === 'backup cleanup failed')) {
                this.error = 'delete blocked'; return false;
            }
            return original.remove.call(this);
        };
        try {
            assert.throws(() => api.commit(store, rows), fault === 'write failed' ? /write blocked/ :
                fault === 'backup locked' || fault === 'install failed' ? /Close the CSV/ : /CSV.*backup|CSV recovery required/,
                module + ': ' + fault);
            assert.strictEqual(store.expected, expected, 'failed commit does not advance expected CSV');
            for (const log of [debug, master]) {
                const text = files[log.fsName].join('\n');
                assert(text.includes('START | CSV_COMMIT') && text.includes('FAIL | CSV_COMMIT'), 'CSV failure has its own stage in both logs');
                assert(!text.includes('PASS | CSV_COMMIT'), 'failed commit is not logged as successful');
            }
            if (fault === 'rollback failed') {
                assert(!files[detail.fsName], 'failed rollback does not invent a detail file');
                assert.strictEqual(files[detail.fsName + '.bak'].join(''), previous, 'rollback failure preserves original backup');
                assert(files[detail.fsName + '.tmp'], 'rollback failure preserves pending data for recovery');
            } else if (fault === 'backup cleanup failed') {
                assert.strictEqual(api.read(detail)[0][3], 'mixing', 'committed detail is not deleted when backup cleanup fails');
                assert.strictEqual(files[detail.fsName + '.bak'].join(''), previous, 'failed backup cleanup preserves backup');
                assert(!files[detail.fsName + '.tmp'], 'temp has already become detail');
            } else {
                assert.strictEqual(files[detail.fsName].join(''), previous, 'failed update preserves original CSV bytes');
                assert(!files[detail.fsName + '.bak'], 'safe failure leaves no backup');
                assert.strictEqual(!!files[detail.fsName + '.tmp'], fault === 'temp cleanup failed', 'only failed cleanup leaves temp');
            }
        } finally {
            Object.assign(File.prototype, original);
            api.setLogs(null, null);
        }
        if (['backup locked', 'write failed', 'install failed'].includes(fault)) {
            api.commit(store, rows);
            assert.strictEqual(api.read(detail)[0][3], 'mixing', 'commit succeeds after lock/fault is released');
        }
    }
    console.log(module + ': detail-only CSV checks passed');
}
