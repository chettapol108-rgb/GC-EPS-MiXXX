#target illustrator

(function () {
    var mainFile = new File("//gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX/EPS MiXXX-main.js");
    try {
        if (!mainFile.exists) throw new Error("Main script not found: " + mainFile.fsName);
        $.evalFile(mainFile);
    } catch (error) {
        alert("MiXXX could not run.\n" + mainFile.fsName + "\n" + error.message);
    }
}());
