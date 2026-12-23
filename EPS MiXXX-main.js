#target illustrator

(function () {
    var nasPath = "//gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX";
    var rootPath = nasPath.replace(/\\/g, "/").replace(/\/+$/, "");
    if (!/^\/\/[^\/]+\/[^\/]+(?:\/.*)?$/.test(rootPath)) {
        alert("Set nasPath to the MiXXX UNC folder in EPS MiXXX-main.js first.");
        return;
    }

    var dialog = new Window("dialog", "EPS MiXXX");
    dialog.add("statictext", undefined, "Choose Mix mode");
    var buttons = dialog.add("group");
    var mode = null;
    buttons.add("button", undefined, "Mix-Normal").onClick = function () {
        mode = { folder: "Normal", script: "mix-normal.js", label: "Mix-Normal" };
        dialog.close(1);
    };
    buttons.add("button", undefined, "Mix-L007").onClick = function () {
        mode = { folder: "L007", script: "mix-l007.js", label: "Mix-L007" };
        dialog.close(1);
    };
    dialog.add("button", undefined, "Cancel", { name: "cancel" });
    if (dialog.show() !== 1 || !mode) return;

    var selectorFile = new File(rootPath + "/MiXXX-selector.js");
    try {
        if (!selectorFile.exists) throw new Error("Selector not found: " + selectorFile.fsName);
        var selectVersion = $.evalFile(selectorFile);
        if (typeof selectVersion !== "function") throw new Error("Invalid selector: " + selectorFile.fsName);
        selectVersion(new Folder(rootPath + "/modules/" + mode.folder), mode.script, mode.label);
    } catch (error) {
        alert("MiXXX could not run.\n" + error.message);
    }
}());
