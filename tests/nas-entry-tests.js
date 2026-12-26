const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../EPS MiXXX.js'), 'utf8');
assert.match(source, /^#target illustrator\r?\n/);
const mainPath = '//gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX/EPS MiXXX-main.js';
for (const scenario of ['success', 'missing', 'error']) {
    const calls = [], alerts = [];
    vm.runInNewContext(source.replace(/^#target.*\r?\n/, ''), {
        File: function (name) {
            assert.equal(name, mainPath);
            this.fsName = name;
            this.exists = scenario !== 'missing';
        },
        $: { evalFile(file) {
            calls.push(file.fsName);
            if (scenario === 'error') throw new Error('NAS read failed');
        } },
        alert: text => alerts.push(text)
    });
    assert.deepEqual(calls, scenario === 'missing' ? [] : [mainPath]);
    assert.equal(alerts.length, scenario === 'success' ? 0 : 1);
    if (alerts.length) {
        assert.ok(alerts[0].includes(mainPath));
        assert.match(alerts[0], scenario === 'missing' ? /Main script not found/ : /NAS read failed/);
    }
}
console.log('NAS entry: 3 mock scenarios passed');
