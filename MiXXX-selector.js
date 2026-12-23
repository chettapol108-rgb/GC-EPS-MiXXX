// $.evalFile returns this function to the main script; no shared global state.
(function () {
    return function (moduleFolder, scriptName, label) {
        if (!moduleFolder.exists) throw new Error("Module folder not found: " + moduleFolder.fsName);
        var entries = moduleFolder.getFiles();
        var versions = [];
        var i;
        for (i = 0; i < entries.length; i++) {
            var folder = entries[i];
            if (!(folder instanceof Folder) || folder.alias) continue;
            var name = Folder.decode(folder.name);
            var match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(name);
            if (!match) continue;
            var script = new File(folder.fullName + "/" + scriptName);
            if (!script.exists || script.alias) continue;
            versions.push({ name: name, parts: [Number(match[1]), Number(match[2]), Number(match[3])], file: script });
        }
        versions.sort(function (a, b) {
            for (var part = 0; part < 3; part++) {
                if (a.parts[part] !== b.parts[part]) return b.parts[part] - a.parts[part];
            }
            return a.name < b.name ? -1 : (a.name > b.name ? 1 : 0);
        });
        if (!versions.length) throw new Error("No vX.Y.Z folder containing " + scriptName + " in " + moduleFolder.fsName);

        var dialog = new Window("dialog", label + " - Version");
        dialog.add("statictext", undefined, "Choose version");
        var names = [];
        for (i = 0; i < versions.length; i++) names.push(versions[i].name);
        var list = dialog.add("dropdownlist", undefined, names);
        list.selection = 0;
        var buttons = dialog.add("group");
        buttons.add("button", undefined, "Open", { name: "ok" });
        buttons.add("button", undefined, "Cancel", { name: "cancel" });
        if (dialog.show() !== 1 || !list.selection) return;

        var selectedFile = versions[list.selection.index].file;
        if (!selectedFile.exists) throw new Error("Script no longer available: " + selectedFile.fsName);
        try {
            $.evalFile(selectedFile);
        } catch (error) {
            throw new Error(selectedFile.fsName + "\n" + error.message);
        }
    };
}());
