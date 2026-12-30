#target illustrator

(function () {
    // Window width/height in pixels; font size in points.
    var uiConfig = { width: 400, height: 200, fontSize: 50 };
    var nasPath = "//gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX";
    var rootPath = nasPath.replace(/\\/g, "/").replace(/\/+$/, "");
    if (!/^\/\/[^\/]+\/[^\/]+(?:\/.*)?$/.test(rootPath)) {
        alert("Set nasPath to the MiXXX UNC folder in EPS MiXXX-main.js first.");
        return;
    }

    var dialog = new Window("dialog", "EPS MiXXX - Main Menu", undefined, { resizeable: false });
    dialog.alignChildren = ["center", "top"];
    dialog.add("statictext", undefined, "โปรดเลือกโหมดที่ต้องการ");
    var buttons = dialog.add("panel", undefined, "Mode Selection");
    buttons.orientation = "column";
    buttons.alignment = ["fill", "top"];
    buttons.alignChildren = ["fill", "top"];
    var mode = null;
    buttons.add("button", undefined, " MIX | Regular ").onClick = function () {
        mode = { folder: "Normal", script: "mix-normal.js", label: " MIX | Regular " };
        dialog.close(1);
    };
    buttons.add("button", undefined, " 👁 |  L007  |").onClick = function () {
        mode = { folder: "L007", script: "mix-l007.js", label: " 👁 |  L007  |" };
        dialog.close(1);
    };
    
    var exit = dialog.add("button", undefined, " Exit ", { name: "cancel" });
    exit.alignment = "right";

    function applyFont(control) {
        if (control.graphics) {
            var font = control.graphics.font;
            control.graphics.font = ScriptUI.newFont(font.family, font.style, uiConfig.fontSize);
        }
        for (var i = 0; control.children && i < control.children.length; i++) applyFont(control.children[i]);
    }
    applyFont(dialog);
    dialog.layout.layout(true);
    dialog.minimumSize = [dialog.size.width, dialog.size.height];
    dialog.size = [Math.max(uiConfig.width, dialog.size.width), Math.max(uiConfig.height, dialog.size.height)];
    dialog.layout.resize();
    if (dialog.show() !== 1 || !mode) return;

    var selectorFile = new File(rootPath + "/EPS MiXXX-selector.js");
    try {
        if (!selectorFile.exists) throw new Error("Selector not found: " + selectorFile.fsName);
        var selectVersion = $.evalFile(selectorFile);
        if (typeof selectVersion !== "function") throw new Error("Invalid selector: " + selectorFile.fsName);
        var result = selectVersion(new Folder(rootPath + "/modules/" + mode.folder), mode.script, mode.label);
        if (result === "back") {
            var mainFile = new File(rootPath + "/EPS MiXXX-main.js");
            if (!mainFile.exists) throw new Error("Main script not found: " + mainFile.fsName);
            $.evalFile(mainFile);
        }
    } catch (error) {
        alert("MiXXX could not run.\n" + error.message);
    }
}());
