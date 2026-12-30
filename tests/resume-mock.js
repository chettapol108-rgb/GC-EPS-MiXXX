// Filesystem additions for archive/recovery tests; no real files or processes are used.
module.exports = function(context) {
    const OriginalFolder = context.Folder;
    context.folders = {'/source':true, '/destination':true, '/tmp':true};
    context.hiddenFolders = {};
    function Folder(path) {
        OriginalFolder.call(this, path);
        delete this.exists;
        Object.defineProperty(this, 'exists', {get:() => !!context.folders[this.fsName]});
    }
    Folder.prototype = OriginalFolder.prototype;
    Folder.temp = new Folder('/tmp');
    context.Folder = Folder;
    context.$ = {sleep() {}};
    Folder.prototype.create = function() {context.folders[this.fsName] = true; return true;};
    Folder.prototype.getFiles = function() {
        if (this.fsName === '/source') return context.inputNames.map(n => new context.File('/source/' + n));
        const prefix = this.fsName + '/', paths = new Set([...Object.keys(context.files), ...Object.keys(context.outputs)]);
        const entries = [...paths].filter(p => p.startsWith(prefix) && !p.slice(prefix.length).includes('/'))
            .map(p => new context.File(p));
        return entries.concat(Object.keys(context.folders).filter(p => p.startsWith(prefix) &&
            !p.slice(prefix.length).includes('/')).map(p => new Folder(p)));
    };
    const copy = context.File.prototype.copy;
    context.File.prototype.copy = function(path) {
        if (path.includes('/backup/') || this.fsName.includes('/backup/')) {
            if (!this.exists || context.backupCopyBlocked) {this.error = 'copy blocked'; return false;}
            if (context.files[this.fsName]) context.files[path] = context.files[this.fsName].slice();
            if (context.outputs[this.fsName]) context.outputs[path] = context.outputs[this.fsName];
            return true;
        }
        return copy.call(this, path);
    };
    context.File.prototype.remove = function() {
        if (context.removeBlocked === this.fsName) {this.error = 'sharing violation'; return false;}
        delete context.files[this.fsName]; delete context.outputs[this.fsName]; return true;
    };
    context.File.prototype.execute = function() {
        if (context.hideBlocked) return false;
        const script = context.files[this.fsName].join('');
        const folder = script.match(/fs.GetFolder\("((?:[^"]|"")*)"\)/);
        const report = script.match(/fs.CreateTextFile\("((?:[^"]|"")*)", True\)/);
        if (!folder || !report || !script.includes('d.Attributes Or 2')) throw Error('Invalid hidden-folder helper');
        context.hiddenFolders[folder[1].replace(/""/g, '"')] = true;
        context.files[report[1].replace(/""/g, '"')] = ['0: '];
        return true;
    };
};
