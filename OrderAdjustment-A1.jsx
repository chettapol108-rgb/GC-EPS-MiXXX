#target illustrator
// ตั้งค่าการทำงานและเวอร์ชันสคริปต์ก่อนนำไปติดตั้งในเครื่องอื่น
var GC_CONFIG = {
    projectName: "EPS Adjustment A1",
    version: "0.1.1",
    cutLayer: "CutLine",
    minimumHeightCm: 0.6,
    // ค่าความคลาดเคลื่อน (หน่วย pt)
    tolerancePt: 0.1,
    rowTolerancePt: 1
};

(function () {
    var cfg = GC_CONFIG, 
        tol = cfg.tolerancePt;
    var dialog = new Window("dialog", cfg.projectName + " v" + cfg.version);
    // สร้างช่องเลือกโฟลเดอร์พร้อมปุ่ม Browse สำหรับหน้าต่าง ScriptUI
    function folderRow(label) {
        var row = dialog.add("group");
        row.add("statictext", undefined, label);
        var field = row.add("edittext", undefined, "");
        field.characters = 40;
        row.add("button", undefined, "Browse").onClick = function () {
            var folder = Folder.selectDialog(label);
            if (folder) field.text = folder.fsName;
        };
        return field;
    }
    var source = folderRow("Source EPS"), output = folderRow("Destination");
    var buttons = dialog.add("group");
    buttons.add("button", undefined, "Scan").onClick = function () { run(3); };
    buttons.add("button", undefined, "Start [ Mix ]").onClick = function () { run(1); };
    buttons.add("button", undefined, "Close", {name:"cancel"}).onClick = function () { dialog.close(0); };
    // หยุดการทำงานและส่งรายละเอียดข้อผิดพลาดไปยังส่วนบันทึก log
    function fail(message) { throw new Error(message); }
    // เตรียมโฟลเดอร์ย่อยสำหรับเก็บผลลัพธ์หรือไฟล์ log
    function childFolder(parent, name) {
        var folder = new Folder(parent.fullName + "/" + name);
        if (!folder.exists && !folder.create()) fail("Cannot create " + folder.fsName);
        return folder;
    }
    // ค้นทุกระดับ โดยข้าม Destination และ folder alias เพื่อไม่วนซ้ำหรืออ่านผลลัพธ์เก่า
    function collectEPS(folder, destination, files) {
        if (folder.fsName.toLowerCase() === destination.fsName.toLowerCase()) return;
        var entries = folder.getFiles();
        for (var i=0;i<entries.length;i++) {
            var entry = entries[i];
            if (entry instanceof Folder) {
                if (!entry.alias) collectEPS(entry,destination,files);
            } else if (entry instanceof File && /\.eps$/i.test(entry.name)) files.push(entry);
        }
    }
    // คงโครงสร้างโฟลเดอร์ต้นทางเพื่อให้ EPS ชื่อซ้ำต่างโฟลเดอร์ไม่เขียนทับกัน
    function resultFile(root, sourceFolder, file) {
        var relative = file.fullName.substring(sourceFolder.fullName.length+1);
        var parts = relative.split("/"), parent = root;
        for (var i=0;i<parts.length-1;i++) parent=childFolder(parent,parts[i]);
        return new File(parent.fullName+"/"+parts[parts.length-1]);
    }
    // เขียนข้อความต่อท้าย log แบบ UTF-8 และปิดไฟล์หลังเขียนทุกครั้ง
    function log(file, line) {
        file.encoding = "UTF-8";
        if (!file.open("a")) fail("Cannot open " + file.fsName);
        try { if (!file.writeln(line)) fail("Cannot write " + file.fsName); }
        finally { file.close(); }
    }
    // แปลงเวลาที่ผ่านไปเป็นวินาที โดยแสดงทศนิยมสองตำแหน่ง
    function seconds(start) { return ((new Date().getTime()-start)/1000).toFixed(2) + " s"; }
    // เทียบค่าพิกัดหรือขนาดโดยยอมให้คลาดเคลื่อนตาม config
    function near(a,b) { return Math.abs(a-b) <= tol; }
    // ตรวจเส้นปิดสี่จุดที่มีพื้นที่เท่ากับกรอบขอบเขต เพื่อคัดรูปสี่เหลี่ยม
    function rectangle(p) {
        if (!p.closed || p.pathPoints.length !== 4) return false;
        var b=p.geometricBounds;
        var area=(b[2]-b[0])*(b[1]-b[3]);
        return area>0 && Math.abs(Math.abs(p.area)-area)<=Math.max(0.001,area*0.000001);

    }
    // ตรวจว่าวัตถุอยู่ภายในเลเยอร์ CutLine ตามชื่อที่ตั้งไว้ใน config
    function onCut(item) {
        for (var p=item.parent;p && p.typename!=="Document";p=p.parent)
            if (p.typename==="Layer" && p.name===cfg.cutLayer) return true;
        return false;
    }
    // หาช่องที่ครอบขอบเขตวัตถุทั้งหมด และแจ้งข้อผิดพลาดเมื่อจับคู่ได้หลายช่อง
    function owner(b, slots) {
        var match=-1;
        for (var i=0;i<slots.length;i++) {
            var s=slots[i].b;
            if (b[0]>=s[0]-tol && b[2]<=s[2]+tol && b[1]<=s[1]+tol && b[3]>=s[3]-tol) {
                if (match!==-1) fail("Overlapping slots");
                match=i;
            }
        }
        return match;
    }
    // ตรวจว่าขอบเขตวัตถุซ้อนทับพื้นที่ช่องเกินค่าคลาดเคลื่อนหรือไม่
    function overlaps(b,s) {
        return Math.min(b[2],s[2])-Math.max(b[0],s[0])>tol &&
               Math.min(b[1],s[1])-Math.max(b[3],s[3])>tol;
    }
    // หาขอบเขตกลุ่มโดยใช้กรอบ clipping mask และรวมขอบเขตของกลุ่มย่อย
    function clippedBounds(item) {
        if (item.typename!=="GroupItem") return item.geometricBounds;
        var union=null;
        for (var i=0;i<item.pageItems.length;i++) {
            var child=item.pageItems[i];
            if (item.clipped) {
                if (child.clipping || (child.typename==="CompoundPathItem" && child.pathItems.length && child.pathItems[0].clipping)) return child.geometricBounds;
                continue;
            }
            var b=clippedBounds(child);
            union=union ? [Math.min(union[0],b[0]),Math.max(union[1],b[1]),Math.max(union[2],b[2]),Math.min(union[3],b[3])] : b;
        }
        return union || item.geometricBounds;
    }
    // OID เป็นข้อมูลประกอบเท่านั้น เก็บเป็น string เพื่อรักษาศูนย์นำหน้า
    function validOID(s) {
        return s.length>=14 && s.length<=19 && /^[a-z0-9]*[0-9][a-z0-9]*$/i.test(s);
    }
    function decodeBC(tf) {
        var raw=tf.contents, a=[], i, v, sum, result="", shift=false;
        for (i=0;i<tf.characters.length;i++) {
            var font=tf.characters[i].characterAttributes.textFont;
            if (font.family!=="Libre Barcode 128 Text" || font.style!=="Regular") fail("font");
        }
        for (i=0;i<raw.length;i++) {
            v=raw.charCodeAt(i);
            if (v>=32 && v<=126) a.push(v-32);
            else if (v===194) a.push(0);
            else if (v>=195 && v<=206) a.push(v-100);
            else fail("symbol");
        }
        var end=a.length-2, set=a[0]-103;
        if (end<2 || set<0 || set>2 || a[end+1]!==106) fail("format");
        sum=a[0];
        for (i=1;i<end;i++) {
            v=a[i];
            sum+=i*v;
            if (v>102 || (shift && v>95)) fail("code");
            if (set===2 && v<100) result+=(v<10?"0":"")+v;
            else if (v<=95) {
                var effective=shift?1-set:set;
                result+=String.fromCharCode(effective===0 && v>=64?v-64:v+32);
                shift=false;
            } else if (v===98) shift=true;
            else if (v===99) set=2;
            else if (v===100 && set!==1) set=1;
            else if (v===101 && set!==0) set=0;
            else fail("unsupported control");
        }
        if (shift || sum%103!==a[end] || !validOID(result)) fail("invalid barcode");
        return result;
    }
    function resolveOID(work) {
        var value="", bars=[], i, tf, s;
        try {
            for (i=0;i<work.texts.length;i++) {
                tf=work.texts[i];
                if (/[-_]BC$/i.test(tf.name)) {
                    if (/^N[0-9]+$/.test(work.group.name) &&
                        tf.name.slice(0,-3).toUpperCase()===work.group.name) bars.push(tf);
                    continue;
                }
                s=tf.contents.replace(/^\s+|\s+$/g,"");
                if (!validOID(s)) continue;
                if (value && value!==s) return {status:"conflict"};
                value=s;
            }
            if (value) return {status:"text",oid:value};
            for (i=0;i<bars.length;i++) {
                s=decodeBC(bars[i]);
                if (value && value!==s) return {status:"conflict"};
                value=s;
            }
            return value?{status:"barcode",oid:value}:{status:"missing"};
        } catch (e) {return {status:"read_or_barcode_error"};}
    }
    // ใช้กลุ่ม N ที่ใกล้ที่สุด หรือกลุ่มแม่โดยตรง หรือ A1 เดี่ยว
    function workGroup(tf) {
        var nearest=null;
        for (var p=tf.parent;p && p.typename==="GroupItem";p=p.parent) {
            if (!nearest) nearest=p;
            if (/^N[0-9]+$/.test(p.name)) return p;
        }
        return nearest || tf;
    }
    function identify(doc,slots) {
        var works=[], i, j, tf, group, work;
        for (i=0;i<doc.textFrames.length;i++) {
            tf=doc.textFrames[i];
            if (onCut(tf)) continue;
            group=workGroup(tf);
            for (j=0;j<works.length && works[j].group!==group;j++) {}
            if (j===works.length) works.push({group:group,texts:[],anchor:null});
            work=works[j];
            work.texts.push(tf);
            if (/[-_]A1$/i.test(tf.name)) {
                if (work.anchor && (!/^N[0-9]+$/.test(group.name) ||
                    tf.name.slice(0,-3).toUpperCase()!==work.anchor.name.slice(0,-3).toUpperCase()))
                    fail("Ambiguous A1 anchors in group: "+group.name);
                if (!work.anchor) work.anchor=tf;
            }
        }
        var roots=[];
        for (i=0;i<works.length;i++) {
            work=works[i];
            if (!work.anchor) continue;
            var b=work.anchor.geometricBounds, index=-1;
            for (j=0;j<4;j++) if (typeof b[j]!=="number" || !isFinite(b[j])) fail("Invalid A1 bounds");
            var x=(b[0]+b[2])/2, y=(b[1]+b[3])/2;
            for (j=0;j<slots.length;j++) {
                var s=slots[j].b;
                if (x>=s[0] && x<s[2] && y<=s[1] && y>s[3]) {
                    if (index>=0) fail("Overlapping slots for "+work.anchor.name);
                    index=j;
                }
            }
            if (index<0) fail("A1 outside slots: "+work.anchor.name);
            if (slots[index].used) fail("Multiple A1 groups in slot #"+(index+1));
            slots[index].used=true;
            slots[index].info=resolveOID(work);
            var root=work.group;
            while (root.parent.typename==="GroupItem") root=root.parent;
            roots.push({item:root,index:index,group:work.group});
        }
        return roots;
    }
    // JSON Lines สำหรับนำเข้าฐานข้อมูล หนึ่งรายการต่อช่องที่มีงาน
    function quote(s) {
        return '"'+String(s).replace(/["\\\x00-\x1f]/g,function(c){
            return "\\u"+("0000"+c.charCodeAt(0).toString(16)).slice(-4);
        })+'"';
    }
    function record(file,report,id,stage,eps,slots) {
        var rows=[], lines=[];
        for (var i=0;i<slots.length;i++) if (slots[i].used) {
            var info=slots[i].info;
            lines.push("  #"+(i+1)+" OID="+(info.oid || "-")+" ("+info.status+")");
            rows.push('{"run_id":'+quote(id)+',"stage":'+quote(stage)+',"eps_path":'+quote(eps.fsName)+
                ',"slot":'+(i+1)+',"oid":'+(info.oid?quote(info.oid):"null")+',"oid_status":'+quote(info.status)+'}');
        }
        if (rows.length) {
            log(file,rows.join("\n"));
            log(report,stage+" "+eps.fsName+"\n"+lines.join("\n"));
        }
    }
    function inspect(doc,collect) {
        var slots=[], i;
        for (i=0;i<doc.pathItems.length;i++) {
            var path=doc.pathItems[i];
            if (!onCut(path) || !rectangle(path)) continue;
            var b=path.geometricBounds;
            if (b[1]-b[3]>cfg.minimumHeightCm*72/2.54+0.000001) slots.push({b:b,used:false,items:[]});
        }
        if (!slots.length) fail("No eligible rectangles in " + cfg.cutLayer);
        // Group rows against their topmost edge before sorting each row left to right.
        slots.sort(function(a,b){return b.b[1]-a.b[1] || a.b[0]-b.b[0];});
        var ordered=[], rowStart=0;
        while (rowStart<slots.length) {
            var rowEnd=rowStart+1, top=slots[rowStart].b[1];
            while (rowEnd<slots.length && top-slots[rowEnd].b[1]<=cfg.rowTolerancePt) rowEnd++;
            var row=slots.slice(rowStart,rowEnd);
            row.sort(function(a,b){return a.b[0]-b.b[0] || b.b[1]-a.b[1];});
            ordered=ordered.concat(row);
            rowStart=rowEnd;
        }
        slots=ordered;
        var roots=identify(doc,slots);
        if (!collect) return slots;
        // ไล่เลเยอร์และเลเยอร์ย่อยเพื่อรวบรวมวัตถุของแต่ละช่องพร้อมเส้นทางเลเยอร์
        function walk(layer, names) {
            if (layer.name===cfg.cutLayer || layer.locked || !layer.visible) return;
            var route=names.concat([layer]);
            for (var n=0;n<layer.pageItems.length;n++) {
                var obj=layer.pageItems[n];
                if (obj.parent!==layer || obj.locked || obj.hidden) continue;
                // เก็บ Barcode ที่ยื่นนอกกรอบไปกับกลุ่มงาน ห้ามย้ายกลุ่มครอบหลายงาน
                var assigned=-1;
                for (var r=0;r<roots.length;r++) if (roots[r].item===obj) {
                    if (assigned>=0) fail("Multiple jobs in one wrapper: "+obj.name);
                    assigned=roots[r].index;
                    if (roots[r].group!==obj && owner(obj.geometricBounds,slots)!==assigned)
                        fail("Wrapper crosses slot boundary: "+obj.name);
                    roots[r].collected=true;
                }
                if (assigned>=0) {
                    slots[assigned].items.push({item:obj,route:route});
                    continue;
                }
                var bounds=obj.geometricBounds, index=owner(bounds,slots);
                if (index<0 && obj.typename==="GroupItem") {bounds=clippedBounds(obj);index=owner(bounds,slots);}
                if (index<0 && rectangleLikeBackground(obj,bounds,slots)) continue;
                if (index>=0) slots[index].items.push({item:obj,route:route});
                else for (var k=0;k<slots.length;k++) if (overlaps(bounds,slots[k].b)) fail("Artwork crosses slot boundary in " + layer.name+" ("+obj.typename+" "+obj.name+" "+bounds+")");
            }
            for (var l=0;l<layer.layers.length;l++) walk(layer.layers[l],route);
        }
        for (i=0;i<doc.layers.length;i++) walk(doc.layers[i],[]);
        for (i=0;i<roots.length;i++) if (!roots[i].collected)
            fail("Locked or hidden A1 job: "+roots[i].group.name);
        return slots;
    }
    // ตรวจพื้นหลังสี่เหลี่ยมที่ครอบทุกช่อง เพื่อใช้เป็นพื้นหลังของแผ่นปลายทาง
    function rectangleLikeBackground(obj,b,slots) {
        if (obj.typename!=="PathItem" || !rectangle(obj) || slots.length<2) return false;
        for (var i=0;i<slots.length;i++) if (owner(slots[i].b,[{b:b}])<0) return false;
        return true;
    }
    // ค้นหาหรือสร้างเลเยอร์ปลายทางตามเส้นทางและคุณสมบัติของเลเยอร์ต้นทาง
    function layerFor(doc,route) {
        var parent=doc;
        for (var i=0;i<route.length;i++) {
            var layer=null;
            for (var j=0;j<parent.layers.length;j++) if (parent.layers[j].name===route[i].name) {
                if (layer) fail("Duplicate layer name: "+route[i].name);
                layer=parent.layers[j];
            }
            if (!layer) {
                var sourceLayer=route[i], siblings=sourceLayer.parent.layers;
                layer=parent.layers.add();
                layer.name=sourceLayer.name;
                layer.opacity=sourceLayer.opacity;
                layer.blendingMode=sourceLayer.blendingMode;
                layer.printable=sourceLayer.printable;
                var above=null;
                for (var n=0;n<siblings.length && siblings[n]!==sourceLayer;n++) {
                    try {above=parent.layers.getByName(siblings[n].name);} catch (missing) {}
                }
                if (above) layer.move(above,ElementPlacement.PLACEAFTER);
            }
            if (layer.locked || !layer.visible) fail("Destination layer is locked or hidden: "+layer.name);
            parent=layer;
        }
        return parent;
    }
    // เก็บสถานะเฉพาะเลเยอร์ที่แก้ไขได้ โดยไม่ปลดล็อกหรือเปิดเลเยอร์ที่ซ่อน
    function unlockLayers(parent,locked) {
        for (var i=0;i<parent.layers.length;i++) {
            var l=parent.layers[i];
            if (l.locked || !l.visible) continue;
            locked.push({layer:l,locked:l.locked,visible:l.visible});
            unlockLayers(l,locked);
        }
    }
    // ลบเฉพาะองค์ประกอบที่มองเห็นและไม่ล็อกในช่องว่าง เก็บ CutLine และโครงสร้างเลเยอร์
    function clearEmptySlots(slots) {
        for (var s=0;s<slots.length;s++) {
            if (slots[s].used) continue;
            for (var i=slots[s].items.length-1;i>=0;i--) {
                var item=slots[s].items[i].item;
                if (!protectedContents(item)) item.remove();
            }
            slots[s].items=[];
        }
    }
    function protectedContents(item) {
        if (item.locked || item.hidden) return true;
        if (item.typename==="GroupItem") {
            for (var i=0;i<item.pageItems.length;i++)
                if (protectedContents(item.pageItems[i])) return true;
        }
        return false;
    }
    // คัดลอกงานที่แก้ไขได้ไปยังช่องปลายทางที่ล้างแล้ว
    function transfer(from,to,doc) {
        var i;
        for (i=from.items.length-1;i>=0;i--) {
            var entry=from.items[i], original=entry.item.geometricBounds;
            var copy=entry.item.duplicate(layerFor(doc,entry.route),ElementPlacement.PLACEATBEGINNING);
            var actual=copy.geometricBounds;
            copy.translate(original[0]+to.b[0]-from.b[0]-actual[0],original[1]+to.b[1]-from.b[1]-actual[1]);
        }
    }
    // เริ่มงานแต่ละรอบภายใน dialog เดิม และคืนปุ่มหลังทำงานเสร็จ
    function run(mode) {
        buttons.enabled = false;
        var start=new Date().getTime(), debug, report, openDocs=[], saved=0;
        var interaction=app.userInteractionLevel, coords=app.coordinateSystem;
        // เปิดเอกสารและเก็บรายการไว้สำหรับปิดเมื่อเสร็จงานหรือเกิดข้อผิดพลาด
        function read(file) {
            var d=app.open(file); openDocs.push(d); return d;
        }
        // ปิดเอกสารล่าสุดที่สคริปต์เปิด โดยไม่บันทึกการแก้ไขลงไฟล์นั้น
        function closeLast() {
            openDocs[openDocs.length-1].close(SaveOptions.DONOTSAVECHANGES); openDocs.pop();
        }
        try {
            var src=new Folder(source.text), dest=new Folder(output.text);
            if (!source.text || !output.text || !src.exists || !dest.exists) fail("Select two existing folders.");
            if (src.fsName.toLowerCase()===dest.fsName.toLowerCase()) fail("Select a separate destination.");
            var id=String(start);
            debug=new File(childFolder(dest,"debug logs").fullName+"/"+id+".txt");
            report=new File(childFolder(dest,"Order Adjustment logs").fullName+"/"+id+".txt");
            var mapping=new File(report.parent.fullName+"/"+id+"-oid.jsonl");
            var header="Script version "+cfg.version+"\n"+new Date()+"\nMode: "+(mode===3?"Scan":"Create EPS")+"\nSource: "+src.fsName+"\nDestination: "+dest.fsName;
            log(debug,header); log(report,header);
            var files=[];
            collectEPS(src,dest,files);
            if (!files.length) fail("No EPS files in source folder or its subfolders.");
            files.sort(function(a,b){return a.fullName<b.fullName?-1:a.fullName>b.fullName?1:0;});
            app.userInteractionLevel=UserInteractionLevel.DONTDISPLAYALERTS;
            app.coordinateSystem=CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
            // สแกนไฟล์ทั้งหมดและตรวจว่าขนาดช่องเข้ากันได้ก่อนวางแผนรวมงาน
            var sheets=[], width, height, total=0;
            for (var i=0;i<files.length;i++) {
                var f=files[i], tick=new Date().getTime();
                log(debug,"\nScanning "+f.fsName);
                for (var j=0;j<app.documents.length;j++) {
                    var existing=null;
                    try { existing=app.documents[j].fullName; } catch (ignored) {}
                    if (existing && existing.fsName.toLowerCase()===f.fsName.toLowerCase()) fail("Close the open source file first: "+f.name);
                }
                var slots=inspect(read(f)), used=[], empty=[];
                for (j=0;j<slots.length;j++) {
                    var b=slots[j].b,w=b[2]-b[0],h=b[1]-b[3];
                    if (width===undefined) {width=w;height=h;}
                    if (!near(w,width)||!near(h,height)) fail("Mixed slot dimensions: "+f.name);
                    (slots[j].used?used:empty).push(j);
                }
                record(mapping,report,id,"source",f,slots);
                closeLast();
                total+=used.length;
                sheets.push({file:f,used:used,empty:empty,capacity:slots.length});
                log(report,"\n"+f.fsName+"\n  Occupied: "+used.length+"\n  Empty: "+empty.length+"\n  Scan time: "+seconds(tick));
            }
            // เลือกแผ่นที่มีความจุสูงก่อน แล้วคำนวณจำนวนแผ่นที่รองรับงานทั้งหมด
            sheets.sort(function(a,b){return b.capacity-a.capacity || b.used.length-a.used.length;});
            var keep=0, capacity=0;
            while (capacity<total) capacity+=sheets[keep++].capacity;
            log(report,"\nPieces: "+total+"\nPlanned EPS files: "+keep);
            // เติมช่องว่าง บันทึก EPS สำเนา แล้วเปิดกลับมาตรวจจำนวนช่องและชิ้นงาน
            if (mode===1 && keep) {
                var runFolder=childFolder(dest,"EPS-"+id), donor=keep, cursor=0;
                for (i=0;i<keep;i++) {
                    var target=sheets[i], destDoc=read(target.file), targetSlots=inspect(destDoc,true), locked=[];
                    clearEmptySlots(targetSlots);
                    unlockLayers(destDoc,locked);
                    var filled=target.used.length, activeDonor=null, inputSlots=null;
                    for (j=0;j<target.empty.length;j++) {
                        while (donor<sheets.length && cursor===sheets[donor].used.length) {donor++;cursor=0;}
                        if (donor===sheets.length) break;
                        var origin=sheets[donor], index=origin.used[cursor++], slot=target.empty[j];
                        log(debug,"Transfer "+origin.file.name+" #"+(index+1)+" -> "+target.file.name+" #"+(slot+1));
                        if (activeDonor!==origin) {
                            if (activeDonor) closeLast();
                            var inputDoc=read(origin.file);
                            unlockLayers(inputDoc,[]);
                            inputSlots=inspect(inputDoc,true);
                            activeDonor=origin;
                        }
                        transfer(inputSlots[index],targetSlots[slot],destDoc);
                        targetSlots[slot].used=true;
                        targetSlots[slot].info=inputSlots[index].info;
                        filled++;
                        log(report,"  "+origin.file.name+" #"+(index+1)+" -> "+target.file.name+" #"+(slot+1));
                    }
                    if (activeDonor) closeLast();
                    var result=resultFile(runFolder,src,target.file);
                    for (var lock=locked.length-1;lock>=0;lock--) {var state=locked[lock];state.layer.visible=state.visible;state.layer.locked=state.locked;}
                    destDoc.saveAs(result,new EPSSaveOptions());
                    closeLast();
                    var verified=inspect(read(result)), count=0;
                    for (j=0;j<verified.length;j++) if (verified[j].used) count++;
                    if (count!==filled || verified.length!==target.capacity) fail("Output verification failed: "+result.name);
                    for (j=0;j<verified.length;j++) {
                        var expected=targetSlots[j], actual=verified[j];
                        if (actual.used!==expected.used || (actual.used && expected.info.oid && actual.info.oid!==expected.info.oid))
                            fail("Output slot or OID mismatch: "+result.name+" #"+(j+1));
                    }
                    record(mapping,report,id,"verified_output",result,verified);
                    closeLast(); saved++;
                    log(report,"Verified EPS: "+result.fsName+"\n");
                }
            }
            var summary="Pieces: "+total+" | Planned EPS: "+keep+" | Saved: "+saved+"\nElapsed: "+seconds(start);
            log(report,summary); log(debug,summary); alert(summary);
        } catch (e) {
            var error="Stopped: "+e.message+"\nVerified EPS: "+saved+"\nElapsed: "+seconds(start);
            try {if (debug) log(debug,error+"\nLine: "+e.line); if (report) log(report,error);} catch (logError) {error+="\n"+logError.message;}
            alert(error);
        } finally {
            // ปิดเอกสารที่สคริปต์เปิดและคืนค่าการทำงานของ Illustrator
            while (openDocs.length) {try {closeLast();} catch (closeError) {break;}}
            app.coordinateSystem=coords; app.userInteractionLevel=interaction;
            buttons.enabled = true;
        }
    }
    dialog.show();
})();







