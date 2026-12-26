const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const main = fs.readFileSync(path.join(__dirname, '../EPS MiXXX-main.js'), 'utf8').replace(/^#target.*\r?\n/, '');
const selector = fs.readFileSync(path.join(__dirname, '../EPS MiXXX-selector.js'), 'utf8');
const root = '//gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX';
let checks = 0;

function run(options = {}) {
    const files = new Set([root + '/EPS MiXXX-selector.js']);
    const folders = new Map();
    const calls = [], alerts = [], windows = [], lists = [];
    function Folder(name) { this.fullName = this.fsName = name; this.name = name.split('/').pop(); }
    Folder.decode = decodeURIComponent;
    Object.defineProperty(Folder.prototype, 'exists', { get() { return folders.has(this.fullName); } });
    Folder.prototype.getFiles = function () { return folders.get(this.fullName); };
    function File(name) { this.fullName = this.fsName = name; }
    Object.defineProperty(File.prototype, 'exists', { get() { return files.has(this.fullName); } });
    for (const [mode, script] of [['Normal', 'mix-normal.js'], ['L007', 'mix-l007.js']]) {
        const base = root + '/modules/' + mode;
        const entries = [];
        for (const name of ['v1.2.0', 'v0.0.1', 'v1.10.0', 'draft', 'v9.0.0', 'v8.0.0']) {
            const folder = new Folder(base + '/' + name);
            folder.alias = name === 'v8.0.0';
            entries.push(folder);
            if (name !== 'v9.0.0' && !options.empty) files.add(folder.fullName + '/' + script);
        }
        entries.push(new File(base + '/v99.0.0'));
        folders.set(base, entries);
    }
    if (options.missingFolder) folders.clear();
    if (options.missingSelector) files.delete(root + '/EPS MiXXX-selector.js');
    function Window(type, title) {
        windows.push(title);
        const controls = [];
        this.layout = { layout() {}, resize() {} };
        this.size = { width: 400, height: 200 };
        this.add = function add(kind, bounds, text) {
            const control = { text, add };
            if (kind === 'dropdownlist') {
                lists.push(Array.from(text));
                let selection;
                Object.defineProperty(control, 'selection', {
                    get() { return selection; },
                    set(index) { selection = { index }; }
                });
            }
            controls.push(control);
            return control;
        };
        this.close = result => { this.result = result; };
        this.show = () => {
            if (title === 'EPS MiXXX - Main Menu') {
                if (options.cancelMode) return 0;
                controls.find(c => c.text === (options.mode || ' MIX งานปกติ ')).onClick();
                return this.result;
            }
            if (options.cancelVersion) return 0;
            if (options.index !== undefined) controls.find(c => c.selection).selection = options.index;
            if (options.disappear) files.delete(root + '/modules/Normal/v1.10.0/mix-normal.js');
            return 1;
        };
    }
    const context = vm.createContext({ File, Folder, Window, alert: text => alerts.push(text), $: {
        evalFile(file) {
            calls.push(file.fullName);
            if (file.fullName.endsWith('/EPS MiXXX-selector.js')) {
                return options.invalidSelector ? undefined : vm.runInContext(selector, context);
            }
            if (options.moduleError) throw new Error('module failed');
        }
    } });
    const source = options.unconfigured ? main.replace(/var nasPath = "[^"]*";/, 'var nasPath = "";') : main;
    vm.runInContext(source, context);
    return { calls, alerts, windows, lists };
}
function check(test) { test(); checks++; }
check(() => {
    const result = run();
    assert.deepEqual(result.lists, [['v1.10.0', 'v1.2.0', 'v0.0.1']]);
    assert.deepEqual(result.calls, [root + '/EPS MiXXX-selector.js', root + '/modules/Normal/v1.10.0/mix-normal.js']);
    assert.equal(result.alerts.length, 0);
});
check(() => assert.equal(run({ mode: ' 👁 |  L007  |', index: 2 }).calls[1], root + '/modules/L007/v0.0.1/mix-l007.js'));
check(() => assert.deepEqual(run({ cancelMode: true }).calls, []));
check(() => assert.equal(run({ cancelVersion: true }).calls.length, 1));
for (const [option, message] of [
    ['unconfigured', /Set nasPath/], ['missingSelector', /Selector not found/],
    ['invalidSelector', /Invalid selector/], ['missingFolder', /Module folder not found/],
    ['empty', /No vX.Y.Z/], ['disappear', /Script no longer available/],
    ['moduleError', /mix-normal.js\nmodule failed/]
]) check(() => {
    const result = run({ [option]: true });
    assert.equal(result.alerts.length, 1);
    assert.match(result.alerts[0], message);
    if (option !== 'moduleError') assert.ok(result.calls.length <= 1);
});
console.log('Launcher: ' + checks + ' mock checks passed');
