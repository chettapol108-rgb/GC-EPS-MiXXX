#target illustrator
// ตั้งค่าการทำงานและเวอร์ชันสคริปต์ก่อนนำไปติดตั้งในเครื่องอื่น
var GC_CONFIG = {
    projectName: "EPS MiXXX  |  Normal ",
    version: "0.3.1",
    cutLayer: "CutLine",
    minimumHeightCm: 0.6,
    // ค่าความคลาดเคลื่อน (หน่วย cm)
    toleranceCm: 1,
    rowTolerancePt: 1,
    // First matching rule wins; names are case-sensitive; missing layers are optional.
    transferLayers: [
        {match:"exact", name:"Name", afterMove:{visible:true, locked:false}},
        {match:"exact", name:"Artwork", afterMove:{visible:true, locked:false}},
        // {match:"startsWith", name:"FC Frame", afterMove:{visible:true, locked:false}},
        // {match:"exact", name:"OID", afterMove:{visible:true, locked:false, opacity:0}}
    ]
};

(function () {
    var cfg = GC_CONFIG, 
        tol = cmToPt(cfg.toleranceCm);
    function cmToPt(value) { return value*72/2.54; }
    function ptToCm(value) { return value*2.54/72; }
    var dialog = new Window("dialog", cfg.projectName + " v" + cfg.version);
    // สร้างช่องเลือกโฟลเดอร์พร้อมปุ่ม Browse สำหรับหน้าต่าง ScriptUI
    function folderRow(label) {
        var row = dialog.add("group");
        row.add("statictext", undefined, label);
        var field = row.add("edittext", undefined, "");
        field.characters = 40;
        row.add("button", undefined, "Browse").onClick = function () {
            var folder = Folder.selectDialog(label);
            if (folder) {field.text = folder.fsName;updatePlanControls();}
        };
        field.onChange=function(){updatePlanControls();};
        return field;
    }
    var source = folderRow("Source EPS"), output = folderRow("Destination");
    var autoMix=dialog.add("checkbox",undefined,"Mix ต่อทันทีเมื่อ Scan สำเร็จ");
    autoMix.value=true;
    autoMix.alignment="left";
    var planChoices=dialog.add("panel",undefined,"แผนงาน");
    var resumeChoice=planChoices.add("radiobutton",undefined,"Continue - ทำต่อจากแผนเดิม");
    var newChoice=planChoices.add("radiobutton",undefined,"Scan และ เริ่มแผนใหม่");
    newChoice.value=true;resumeChoice.value=false;
    resumeChoice.onClick=newChoice.onClick=updatePlanControls;
    var buttons = dialog.add("group");
    var scanButton=buttons.add("button", undefined, "Scan");
    scanButton.onClick = function () { run(3); };
    var mixButton=buttons.add("button", undefined, "Start [ Mix ]");
    mixButton.onClick = function () { run(1); };
    buttons.add("button", undefined, "Close", {name:"cancel"}).onClick = function () { dialog.close(0); };
    var status = dialog.add("panel", undefined, "Status");
    status.alignment = "fill";
    status.alignChildren = "left";
    var progressText = status.add("statictext", undefined, "Frame W x H: - cm | Mix: 0 / -");
    var fileText = status.add("statictext", undefined, "Ready", {truncate:"middle"});
    fileText.characters = 68;
    progressText.characters = 68;
    // หยุดการทำงานและส่งรายละเอียดข้อผิดพลาดไปยังส่วนบันทึก log
    function fail(message) { throw new Error(message); }
    function layerRule(layer) {
        if(layer.name===cfg.cutLayer) return null;
        for(var i=0;i<cfg.transferLayers.length;i++) {
            var r=cfg.transferLayers[i], n=layer.name;
            if((r.match==="exact" && n===r.name) ||
               (r.match==="startsWith" && n.indexOf(r.name)===0) ||
               (r.match==="endsWith" && n.length>=r.name.length && n.substring(n.length-r.name.length)===r.name)) return r;
        }
        return null;
    }
    function transferRule(layer) {
        var rule=null;
        for(var p=layer;p && p.typename!=="Document";p=p.parent) {
            if(p.name===cfg.cutLayer) return null;
            if(!rule) rule=layerRule(p);
        }
        return rule;
    }
    function openLayer(layer) {
        if(layer.parent && layer.parent.typename==="Layer") openLayer(layer.parent);
        layer.locked=false; layer.visible=true;
    }
    function prepareLayers(parent) {
        function openItem(item) {
            item.locked=false; item.hidden=false;
            if(item.typename==="GroupItem") for(var j=0;j<item.pageItems.length;j++)
                if(item.pageItems[j].parent===item) openItem(item.pageItems[j]);
        }
        for(var i=0;i<parent.layers.length;i++) {
            var layer=parent.layers[i];
            if(layer.name===cfg.cutLayer) continue;
            if(transferRule(layer)) {
                openLayer(layer);
                for(var j=0;j<layer.pageItems.length;j++) if(layer.pageItems[j].parent===layer) openItem(layer.pageItems[j]);
            }
            prepareLayers(layer);
        }
    }
    function finishLayers(parent,verify) {
        for(var i=0;i<parent.layers.length;i++) {
            var layer=parent.layers[i], rule=transferRule(layer);
            if(layer.name===cfg.cutLayer) continue;
            finishLayers(layer,verify);
            if(!rule) continue;
            if(verify) {
                if(layer.visible!==rule.afterMove.visible || layer.locked!==rule.afterMove.locked)
                    fail("Output layer state mismatch: "+layer.name);
                if(rule.afterMove.opacity!==undefined && (typeof layer.opacity!=="number" || !isFinite(layer.opacity) || Math.abs(layer.opacity-rule.afterMove.opacity)>0.01))
                    fail("Output layer opacity mismatch: "+layer.name);
            } else {
                layer.locked=false;
                if(rule.afterMove.opacity!==undefined) layer.opacity=rule.afterMove.opacity;
                layer.visible=rule.afterMove.visible; layer.locked=rule.afterMove.locked;
            }
        }
    }
    function layerConfigKey() {
        var key="";
        if(!cfg.transferLayers || !cfg.transferLayers.length) fail("Configure transferLayers");
        for(var i=0;i<cfg.transferLayers.length;i++) {
            var r=cfg.transferLayers[i];
            if(!r || typeof r.name!=="string" || !r.name.length ||
               (r.match!=="exact" && r.match!=="startsWith" && r.match!=="endsWith") ||
               !r.afterMove || typeof r.afterMove.visible!=="boolean" || typeof r.afterMove.locked!=="boolean") fail("Invalid transferLayers rule #"+(i+1));
            if(r.afterMove.opacity!==undefined && (typeof r.afterMove.opacity!=="number" || !isFinite(r.afterMove.opacity) || r.afterMove.opacity<0 || r.afterMove.opacity>100)) fail("Invalid layer opacity in rule #"+(i+1));
            key+="|"+r.match+":"+r.name.length+":"+r.name+":"+r.afterMove.visible+":"+r.afterMove.locked;
            if(r.afterMove.opacity!==undefined) key+=":opacity="+r.afterMove.opacity;
        }
        return key+"|cmyk";
    }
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
    function outputFile(root, sourceFolder, file, order) {
        var relative=file.fullName.substring(sourceFolder.fullName.length+1);
        return new File(root.fullName+"/"+relative.replace(/(?:-\d{2})?\.eps$/i,"-MIXED-"+pad(order)+".eps"));
    }
    function resultFile(root, sourceFolder, file, order) {
        var relative = file.fullName.substring(sourceFolder.fullName.length+1);
        var parts = relative.split("/"), parent = root;
        for (var i=0;i<parts.length-1;i++) parent=childFolder(parent,parts[i]);
        return outputFile(root,sourceFolder,file,order);
    }
    var activeDebug=null, activeReport=null, currentStep="", currentFile="";
    function pad(n) {return n<10?"0"+n:String(n);}
    // Fixed Bangkok time, independent of the workstation timezone.
    function timestamp(date) {
        var d=new Date(date.getTime()+7*60*60*1000);
        return "["+d.getUTCFullYear()+"-"+pad(d.getUTCMonth()+1)+"-"+pad(d.getUTCDate())+
            " "+pad(d.getUTCHours())+":"+pad(d.getUTCMinutes())+":"+pad(d.getUTCSeconds())+"] ";
    }
    function trace(state,name,detail,master) {
        var line=state+" | "+name+(detail?" | "+detail:"");
        if (activeDebug) log(activeDebug,line);
        if (master && activeReport) log(activeReport,line);
    }
    function stage(name,detail,action,master) {
        var previous=currentStep, tick=new Date().getTime();
        currentStep=name+(detail?" | "+detail:"");
        trace("START",name,detail,master);
        try {
            var result=action();
            trace("PASS",name,(detail?detail+" | ":"")+"Elapsed="+seconds(tick),master);
            currentStep=previous;
            return result;
        } catch (e) {
            try {trace("FAIL",name,(detail?detail+" | ":"")+e.message+" | Elapsed="+seconds(tick),true);} catch (ignored) {}
            if(name==="SAVE_EPS") {
                var fields=["name","number","message","description","line","fileName","stack"];
                for(var i=0;i<fields.length;i++) {
                    try {
                        var value=e[fields[i]];
                        if(value!==undefined) trace("INFO","SAVE_EPS_ERROR",fields[i]+"="+value,true);
                    } catch(ignoredField) {}
                }
                try {
                    var output=new File(detail), exists=output.exists;
                    trace("INFO","SAVE_EPS_ERROR","OutputExists="+exists,true);
                    if(exists) trace("INFO","SAVE_EPS_ERROR","OutputBytes="+output.length,true);
                } catch(ignoredOutput) {}
            }
            throw e;
        }
    }
    // Each line is flushed by closing the file before the next Illustrator call.
    function log(file, line) {
        var lines=String(line).split(/\r\n|\r|\n/), prefix=timestamp(new Date()), rows=[];
        for (var i=0;i<lines.length;i++) if (lines[i]) rows.push(prefix+lines[i]);
        writeLines(file,rows);
    }
    function writeLines(file,rows) {
        file.encoding = "UTF-8";
        if (!file.open("a")) fail("Cannot open " + file.fsName);
        try {
            for (var i=0;i<rows.length;i++)
                if (!file.writeln(rows[i])) fail("Cannot write " + file.fsName);
        }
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
    function boundaryDetails(obj, b, s, index) {
        var names=["Left","Top","Right","Bottom"];
        var excess=[s[0]-b[0],b[1]-s[1],b[2]-s[2],s[3]-b[3]];
        var message="\nObject: "+obj.typename+" '"+obj.name+"'\nCompared slot: #"+(index+1)+"\nBounds in pt (Left, Top, Right, Bottom)\nObject: ";
        var objectBounds=[], slotBounds=[];
        for (var i=0;i<4;i++) {
            objectBounds.push(b[i].toFixed(2));
            slotBounds.push(s[i].toFixed(2));
        }
        message+=objectBounds.join(", ")+"\nSlot: "+slotBounds.join(", ")+"\nTolerance: "+cfg.toleranceCm+" cm ("+tol.toFixed(2)+" pt)\n\nOutside compared slot:";
        for (var j=0;j<4;j++) if (excess[j]>tol)
            message+="\n"+names[j]+": "+(ptToCm(excess[j])*10).toFixed(3)+" mm ("+excess[j].toFixed(2)+" pt)";
        return message;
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
                    if (work.group.name.indexOf("N")===0 &&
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
    // Match nonempty A1 text to the nearest N-prefixed group in selected layers.
    function workGroup(tf) {
        for (var p=tf.parent;p && p.typename!=="Layer";p=p.parent) {
            if (p.typename==="GroupItem" && p.name.indexOf("N")===0) return p;
        }
        return null;
    }
    function identify(doc,slots,skipOID) {
        var works=[], available=[], i, j, tf, group, work;
        for(i=0;i<slots.length;i++) available.push(i);
        for (i=0;i<doc.textFrames.length;i++) {
            tf=doc.textFrames[i];
            if(!/(^|[-_])A1$/i.test(tf.name) || !tf.contents.replace(/^\s+|\s+$/g,"")) continue;
            var layer=tf.parent;
            while(layer && layer.typename!=="Layer") layer=layer.parent;
            if(!layer || !transferRule(layer)) continue;
            group=workGroup(tf);
            if (!group) continue;
            for (j=0;j<works.length && works[j].group!==group;j++) {}
            if (j===works.length) works.push({group:group,texts:[],anchor:tf});
        }
        if(!skipOID) for(i=0;i<doc.textFrames.length;i++) {
            tf=doc.textFrames[i];
            group=workGroup(tf);
            for(j=0;j<works.length;j++) if(works[j].group===group) {works[j].texts.push(tf);break;}
        }
        var roots=[];
        for (i=0;i<works.length;i++) {
            work=works[i];
            trace("START","MAP_A1","Group="+work.group.name+" | Anchor="+work.anchor.name,false);
            var b=work.anchor.geometricBounds, index=-1;
            for (j=0;j<4;j++) if (typeof b[j]!=="number" || !isFinite(b[j])) fail("Invalid A1 bounds");
            var x=(b[0]+b[2])/2, y=(b[1]+b[3])/2;
            for (j=0;j<available.length;j++) {
                var s=slots[available[j]].b;
                if (x>=s[0] && x<s[2] && y<=s[1] && y>s[3]) {
                    index=available[j];
                    available.splice(j,1);
                    break;
                }
            }
            var root=work.group;
            while (root.parent.typename==="GroupItem") root=root.parent;
            roots.push({item:root,index:index,group:work.group});
            if(index<0) {
                // shortcut: unmatched A1 is skipped, add duplicate validation if overlapping jobs must be rejected.
                trace("INFO","MAP_A1","Skipped unmatched A1: "+work.anchor.name,false);
                continue;
            }
            slots[index].used=true;
            if (!skipOID) slots[index].info=stage("RESOLVE_OID","Group="+work.group.name,function(){return resolveOID(work);},false);
            trace("PASS","MAP_A1","Group="+work.group.name+" | Slot="+(index+1)+" | Occupied="+slots[index].used,false);
        }
        return roots;
    }
    function record(report,id,phase,eps,slots) {
        var lines=[];
        for (var i=0;i<slots.length;i++) if (slots[i].used) {
            var info=slots[i].info;
            lines.push("  #"+(i+1)+" OID="+(info.oid || "-")+" ("+info.status+")");
        }
        if (lines.length) {
            log(report,phase+" | Run="+id+" | "+eps.fsName+"\n"+lines.join("\n"));
        }
    }
    function inspect(doc,collect,skipOID) {
        prepareLayers(doc);
        trace("START","COLLECT_FRAMES","CutLayer="+cfg.cutLayer,false);
        var slots=[], i;
        for (i=0;i<doc.pathItems.length;i++) {
            var path=doc.pathItems[i];
            if (!onCut(path) || !rectangle(path)) continue;
            var b=path.geometricBounds;
            if (b[1]-b[3]>cmToPt(cfg.minimumHeightCm)+0.000001) slots.push({b:b,used:false,items:[]});
        }
        if (!slots.length) fail("No eligible rectangles in " + cfg.cutLayer);
        trace("PASS","COLLECT_FRAMES","Frames="+slots.length,false);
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
        var roots=stage("IDENTIFY_A1","Frames="+slots.length,function(){return identify(doc,slots,skipOID);},false);
        if (!collect) return slots;
        // ไล่เลเยอร์และเลเยอร์ย่อยเพื่อรวบรวมวัตถุของแต่ละช่องพร้อมเส้นทางเลเยอร์
        function walk(layer, names) {
            if(layer.name===cfg.cutLayer) return;
            var relevant=!!transferRule(layer);
            trace("START","COLLECT_LAYER","Layer="+layer.name,false);
            var route=names.concat([layer]);
            for (var n=0;n<layer.pageItems.length;n++) {
                var obj=layer.pageItems[n];
                if(obj.parent!==layer || !relevant) continue;
                // เก็บ Barcode ที่ยื่นนอกกรอบไปกับกลุ่มงาน ห้ามย้ายกลุ่มครอบหลายงาน
                var assigned=-1, matched=false;
                for (var r=0;r<roots.length;r++) if (roots[r].item===obj) {
                    if (matched) fail("Multiple jobs in one wrapper: "+obj.name);
                    matched=true;
                    assigned=roots[r].index;
                    if (assigned>=0 && roots[r].group!==obj && owner(obj.geometricBounds,slots)!==assigned)
                        fail("Wrapper crosses slot boundary: "+obj.name);
                    roots[r].collected=true;
                }
                if(matched && assigned<0) continue;
                if (assigned>=0) {
                    slots[assigned].items.push({item:obj,route:route});
                    continue;
                }
                var bounds=obj.geometricBounds, index=owner(bounds,slots);
                if (index<0 && obj.typename==="GroupItem") {bounds=clippedBounds(obj);index=owner(bounds,slots);}
                if (index<0 && rectangleLikeBackground(obj,bounds,slots)) continue;
                if (index>=0) slots[index].items.push({item:obj,route:route});
                else for (var k=0;k<slots.length;k++) if (overlaps(bounds,slots[k].b)) fail("Artwork crosses slot boundary in " + layer.name+boundaryDetails(obj,bounds,slots[k].b,k));
            }
            for (var l=0;l<layer.layers.length;l++) walk(layer.layers[l],route);
            trace("PASS","COLLECT_LAYER","Layer="+layer.name,false);
        }
        for (i=0;i<doc.layers.length;i++) walk(doc.layers[i],[]);
        for (i=0;i<roots.length;i++) if (!roots[i].collected)
            fail("A1 job not collected: "+roots[i].group.name);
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
            openLayer(layer);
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
    // Selected objects were opened by prepareLayers; remove empty-slot contents as a whole.
    function clearEmptySlots(slots) {
        for (var s=0;s<slots.length;s++) {
            if (slots[s].used) continue;
            for (var i=slots[s].items.length-1;i>=0;i--) {
                var item=slots[s].items[i].item;
                item.remove();
            }
            slots[s].items=[];
        }
    }
    // Cut semantics without clipboard: prepare every destination object first,
    // then remove the original objects from the open donor document.
    function transfer(from,to,doc) {
        var i;
        for (i=from.items.length-1;i>=0;i--) {
            var entry=from.items[i], original=entry.item.geometricBounds;
            var copy=stage("DUPLICATE_OBJECT","Object="+(i+1)+"/"+from.items.length+" | Name="+entry.item.name,function(){
                return entry.item.duplicate(layerFor(doc,entry.route),ElementPlacement.PLACEATBEGINNING);
            },false);
            var actual=copy.geometricBounds;
            stage("TRANSLATE_OBJECT","Object="+(i+1),function(){
                copy.translate(original[0]+to.b[0]-from.b[0]-actual[0],original[1]+to.b[1]-from.b[1]-actual[1]);
            },false);
        }
        removeSourceItems(from);
    }
    // Consumed jobs were copied with all descendants; remove them as a whole, just like donor cuts.
    function removeSourceItems(from) {
        for (var i=from.items.length-1;i>=0;i--) {
            var sourceItem=from.items[i].item;
            stage("REMOVE_SOURCE_OBJECT","Object="+(i+1)+"/"+from.items.length+" | Name="+sourceItem.name,function(){
                sourceItem.remove();
            },false);
        }
        from.items=[];
        from.used=false;
    }
    // Sort indices only: CSV mappings keep the original source and frame indices.
    function planConsolidation(sheets) {
        var remaining=[], outputs=[], order=[], total=0, i,j;
        for (i=0;i<sheets.length;i++) {
            remaining[i]=sheets[i].used.slice(0);
            if(remaining[i].length===sheets[i].capacity) {
                outputs.push({source:i,retained:remaining[i].slice(0),moves:[],filled:remaining[i].length});
            } else if(remaining[i].length) {
                order.push(i);
                total+=remaining[i].length;
            }
        }
        order.sort(function(a,b){return sheets[b].used.length-sheets[a].used.length || a-b;});
        // shortcut: unequal capacities need not give the fewest outputs, prioritize capacity if required.
        for(var head=0,tail=order.length-1;head<=tail;head++) {
            while(tail>=head && !remaining[order[tail]].length) tail--;
            if(head>tail) break;
            var target=order[head], retained=remaining[target].slice(0), occupied=[], moves=[], filled=retained.length;
            for(j=0;j<retained.length;j++) occupied[retained[j]]=true;
            remaining[target]=[];
            for(j=0;j<sheets[target].capacity;j++) {
                if(occupied[j]) continue;
                while(tail>head && !remaining[order[tail]].length) tail--;
                if(tail<=head) break;
                var donor=order[tail];
                moves.push({source:donor,from:remaining[donor].pop(),to:j});
                filled++;
            }
            outputs.push({source:target,retained:retained,moves:moves,filled:filled});
            total-=filled;
        }
        if(total!==0) fail("Consolidation plan lost pieces");
        return outputs;
    }
    var csvHeader=["filename","slot","OID","status","update_time","kind","plan_id","source_root","source_filename","source_slot","bounds","oid_status","source_signature","layer_config","template_source"];
    function csvText(rows,header) {
        header=header || csvHeader;
        var lines=[header.join(",")];
        for (var i=0;i<rows.length;i++) {
            var cells=[];
            for (var j=0;j<header.length;j++) cells.push('"'+String(rows[i][j]).replace(/"/g,'""')+'"');
            lines.push(cells.join(","));
        }
        return lines.join("\r\n")+"\r\n";
    }
    function csvRead(file) {
        if (!file.exists) return [];
        file.encoding="UTF-8";
        if (!file.open("r")) fail("Cannot read "+file.fsName);
        var text;
        try {text=file.read();if(file.error) fail("Cannot read "+file.fsName);} finally {file.close();}
        text=text.replace(/^\uFEFF/,"");
        var rows=[],row=[],cell="",quoted=false,ended=false;
        for(var i=0;i<text.length;i++) {
            var c=text.charAt(i);
            if(quoted) {
                if(c==='"') {if(text.charAt(i+1)==='"'){cell+='"';i++;}else {quoted=false;ended=true;}}
                else cell+=c;
            } else if(c==='"' && !cell && !ended) quoted=true;
            else if(c==="," || c==="\r" || c==="\n") {
                row.push(cell);cell="";ended=false;
                if(c!==",") {rows.push(row);row=[];if(c==="\r" && text.charAt(i+1)==="\n")i++;}
            } else {if(ended || c==='"') fail("Invalid CSV: "+file.fsName);cell+=c;}
        }
        if(quoted) fail("Unclosed CSV quote: "+file.fsName);
        if(cell || row.length || ended){row.push(cell);rows.push(row);}
        if(!rows.length) fail("Invalid CSV header: "+file.fsName);
        var header=rows.shift().join(","), legacy=csvHeader.length===15 && header===csvHeader.slice(0,14).join(",");
        if(header!==csvHeader.join(",") && !legacy) fail("Invalid CSV header: "+file.fsName);
        for(i=0;i<rows.length;i++) {
            if(rows[i].length!==(legacy?14:csvHeader.length)) fail("Invalid CSV row: "+file.fsName);
            if(legacy) rows[i].push("");
        }
        return rows;
    }
    function csvReplace(file,rows,header) {
        var path=file.fullName;
        file=new File(path);
        var temp=new File(path+".tmp"), backup=new File(path+".bak"), name=file.name;
        if(temp.exists || backup.exists) fail("CSV recovery required: "+file.fsName+" (.tmp/.bak)");
        var existed=file.exists, created=false;
        try {
            temp.encoding="UTF-8";
            if(!temp.open("w")) fail("Cannot write "+temp.fsName+" | "+temp.error);
            created=true;
            try {if(!temp.write((header?"\uFEFF":"")+csvText(rows,header))) fail("Cannot write "+temp.fsName+" | "+temp.error);} finally {temp.close();}
            if(existed && !file.rename(name+".bak"))
                fail("Cannot back up CSV: "+path+" | "+file.error+" | Close the CSV in Excel/other apps before retrying.");
            if(!temp.rename(name)) {
                var reason=temp.error;
                if(existed && !backup.rename(name)) fail("CSV recovery required: "+path+".bak | "+backup.error);
                fail("Cannot replace CSV: "+path+" | "+reason+" | Close the CSV in Excel/other apps before retrying.");
            }
            if(existed && !backup.remove()) fail("Cannot remove CSV backup: "+backup.fsName+" | "+backup.error);
        } catch(e) {
            // Remove only this attempt's temp when no backup needs recovery and the original is safe.
            if(created && !new File(path+".bak").exists && (!existed || new File(path).exists)) {
                try {
                    var pending=new File(path+".tmp");
                    if(pending.exists && !pending.remove()) e.message+="\nCSV recovery required: "+pending.fsName+" | "+pending.error;
                } catch(cleanupError) {e.message+="\nCSV temporary cleanup failed: "+path+".tmp | "+cleanupError.message;}
            }
            throw e;
        }
    }
    function csvCommit(store,rows) {
        stage("CSV_COMMIT",store.detail.fsName+" | Rows="+rows.length,function(){
            var current=csvRead(store.detail);
            if(store.expected!==undefined && csvText(current)!==store.expected) fail("CSV changed; Scan again before Mix");
            var now=timestamp(new Date()).substring(1,20);
            for(var i=0;i<rows.length;i++) {
                var same=current[i] && current[i].slice(0).join("\u0001")===rows[i].slice(0).join("\u0001");
                if(!same) rows[i][4]=now;
            }
            csvReplace(store.detail,rows);
            store.expected=csvText(rows);
            if(store.view) {
                var visible=[];
                for(var r=0;r<rows.length;r++) if(rows[r][5]==="output")
                    visible.push([new File(rows[r][0]).name,rows[r][1],rows[r][2],rows[r][3],rows[r][4]]);
                csvReplace(store.view,visible,["MIX_filename","slot","OID","status","update_time"]);
            }
            if(store.report) csvReplace(store.report,csvPlanReport(rows,store.plan,store.sheets),["MIX_filename","MIX_slot","ref_filename","ref_slot","role"]);
        },true);
    }
    function csvPlan(sheets,plan,src,dest,id) {
        var rows=[],i,j,p,s,origin,index,info;
        function add(file,slot,kind,source,sourceSlot,bounds,status) {
            info=source ? source.slots[sourceSlot].info : null;
            rows.push([file,slot+1,info && info.oid || "",status,"",kind,id,src.fsName,
                source ? source.file.fsName : "",source ? sourceSlot+1 : "",bounds.join(";"),info ? info.status : "",
                source ? String(source.file.length)+":"+String(source.file.modified ? source.file.modified.getTime() : "") : "",layerConfigKey(),""]);
        }
        for(i=0;i<sheets.length;i++) for(j=0;j<sheets[i].slots.length;j++) {
            s=sheets[i].slots[j];add(sheets[i].file.fsName,j,"source",sheets[i],j,s.b,s.used?"occupied":"empty");
        }
        var root={fullName:dest.fullName+"/EPS-MiXXX-"+id};
        for(i=0;i<plan.length;i++) {
            p=plan[i];s=sheets[p.source];
            var output=outputFile(root,src,s.file,i+1).fsName, retainedIndex=0;
            for(j=0;j<s.capacity;j++) {
                origin=null;index=0;
                if(p.retained[retainedIndex]===j){origin=s;index=j;retainedIndex++;}
                else for(var k=0;k<p.moves.length;k++) if(p.moves[k].to===j){origin=sheets[p.moves[k].source];index=p.moves[k].from;break;}
                add(output,j,"output",origin,index,s.slots[j].b,origin?"planned":"planned_empty");
                rows[rows.length-1][14]=s.file.fsName;
            }
        }
        return rows;
    }
    function csvPlanReport(rows,plan,sheets) {
        var report=[], output="", index=-1;
        for(var i=0;i<rows.length;i++) {
            var r=rows[i];
            if(r[5]!=="output") continue;
            if(r[0]!==output) {output=r[0];index++;}
            var role=!r[8]?"Empty":r[8]===sheets[plan[index].source].file.fsName?"Receiver":"Donor";
            report.push([r[0],r[1],r[8],r[9],role]);
        }
        return report;
    }
    function csvStatus(store,file,slot,status,lastSlot) {
        var rows=csvRead(store.detail),found=false;
        for(var i=0;i<rows.length;i++) if(rows[i][5]==="output" && rows[i][0]===file.fsName && (slot===null || (Number(rows[i][1])>=slot+1 && Number(rows[i][1])<=(lastSlot===undefined?slot:lastSlot)+1))) {
            rows[i][3]=status+(rows[i][8]?"":"_empty");found=true;
        }
        if(!found) fail("Output missing from CSV: "+file.fsName);
        csvCommit(store,rows);
    }
    function redistributeFailed(store,plan,sheets,failed,order) {
        var rows=csvRead(store.detail), groups=[], pool=[], i,j,k;
        for(i=0;i<rows.length;i++) if(rows[i][5]==="output") {
            var key=rows[i][0];
            if(!groups.length || groups[groups.length-1].key!==key) groups.push({key:key,rows:[]});
            groups[groups.length-1].rows.push(rows[i]);
        }
        var failedRows=groups[failed].rows, failedReceiver=sheets[plan[failed].source].file.fsName;
        for(i=0;i<failedRows.length;i++) if(failedRows[i][8] && failedRows[i][8]!==failedReceiver) pool.push(failedRows[i]);
        // Exhaust failed Donors first, then release Receiver jobs from the last frame backwards.
        for(i=failedRows.length-1;i>=0;i--) if(failedRows[i][8]===failedReceiver) pool.push(failedRows[i]);
        for(i=0;i<order.length && pool.length;i++) {
            var index=order[i];
            if(index===failed || plan[index].done) continue;
            var slots=groups[index].rows;
            for(j=0;j<slots.length && pool.length;j++) if(!slots[j][8]) {
                var donor=pool.shift(), row=slots[j];
                for(k=0;k<5;k++) {var column=[2,8,9,11,12][k];row[column]=donor[column];donor[column]="";}
                row[3]="planned";donor[3]="failed_empty";
            }
        }
        var donors=[];
        for(i=0;i<failedRows.length;i++) if(failedRows[i][8] && failedRows[i][8]!==failedReceiver) {
            donors.push(failedRows[i].slice(0));
            for(k=0;k<5;k++) failedRows[i][[2,8,9,11,12][k]]="";
            failedRows[i][3]="failed_empty";
        }
        for(i=0,j=0;i<failedRows.length && j<donors.length;i++) if(!failedRows[i][8]) {
            for(k=0;k<5;k++) failedRows[i][[2,8,9,11,12][k]]=donors[j][[2,8,9,11,12][k]];
            failedRows[i][3]="failed";j++;
        }
        var count=0;
        for(i=0;i<failedRows.length;i++) if(failedRows[i][8]) count++;
        if(!count) for(i=0;i<failedRows.length;i++) failedRows[i][3]="absorbed_empty";
        var newOrder=[], seen={}, reordered=[], reportPlan=[];
        function include(index) {if(!seen[index]) {seen[index]=true;newOrder.push(index);}}
        for(i=0;i<plan.length;i++) if(plan[i].done && !plan[i].absorbed) include(i);
        for(i=0;i<order.length;i++) if(!plan[order[i]].done) include(order[i]);
        for(i=0;i<plan.length;i++) if(!plan[i].done) include(i);
        for(i=0;i<plan.length;i++) include(i);
        for(i=0;i<rows.length;i++) if(rows[i][5]==="source") reordered.push(rows[i]);
        var root={fullName:store.detail.parent.fullName+"/EPS-MiXXX-"+rows[0][6]}, sourceFolder=new Folder(rows[0][7]);
        for(i=0;i<newOrder.length;i++) {
            var oldIndex=newOrder[i], template=sheets[plan[oldIndex].source].file;
            var filename=outputFile(root,sourceFolder,template,i+1).fsName;
            if(plan[oldIndex].done && !plan[oldIndex].absorbed && groups[oldIndex].key!==filename)
                fail("Completed output numbering has gaps; keep existing results and Scan a new plan");
            for(j=0;j<groups[oldIndex].rows.length;j++) {
                var renamed=groups[oldIndex].rows[j];renamed[0]=filename;renamed[14]=template.fsName;reordered.push(renamed);
            }
            reportPlan.push(plan[oldIndex]);
        }
        rows=reordered;store.plan=reportPlan;
        for(i=0;i<rows.length;i++) rows[i][13]=layerConfigKey()+"|recovery";
        csvCommit(store,rows);
        return rows;
    }
    function loadPlan(rows,src,dest,sheets) {
        var id=rows[0][6], root={fullName:dest.fullName+"/EPS-MiXXX-"+id};
        var sources={}, targets={}, allowedTargets={}, outputs={}, taken={}, plan=[], pieces=0, i;
        var recovered=rows[0][13]===layerConfigKey()+"|recovery";
        function invalid(){fail("Invalid or completed CSV plan; Scan again");}
        if(!/^\d+$/.test(id)) invalid();
        for(i=0;i<rows.length;i++) {
            var r=rows[i];
            if(r[6]!==id || r[7]!==src.fsName || r[13]!==layerConfigKey()+(recovered?"|recovery":"")) invalid();
            if(r[5]==="output") continue;
            if(r[5]!=="source" || (r[3]!=="occupied" && r[3]!=="empty")) invalid();
            var file=new File(r[0]), key="$"+file.fsName;
            if(file.fullName.indexOf(src.fullName+"/")!==0 || !/\.eps$/i.test(file.name)) invalid();
            if(sources[key]===undefined) {
                sources[key]=sheets.length;
                sheets.push({file:file,signature:r[12],used:[],occupied:[],capacity:0});
            }
            var sheet=sheets[sources[key]];
            if(r[12]!==sheet.signature) invalid();
            if(Number(r[1])!==sheet.capacity+1) invalid();
            sheet.capacity++;
            sheet.occupied.push(r[3]==="occupied");
            if(r[3]==="occupied") {sheet.used.push(sheet.capacity-1);pieces++;}
        }
        var expected=planConsolidation(sheets);
        for(i=0;i<expected.length;i++) {
            var targetIndex=expected[i].source;
            allowedTargets[targetIndex]=true;
            targets["$"+outputFile(root,src,sheets[targetIndex].file,i+1).fsName]=targetIndex;
        }
        for(i=0;i<rows.length;i++) {
            r=rows[i];
            if(r[5]!=="output") continue;
            var target=r[14]?sources["$"+r[14]]:targets["$"+r[0]], origin=sources["$"+r[8]], from=Number(r[9])-1;
            if(target===undefined || !allowedTargets[target]) invalid();
            var entry=outputs[target];
            if(!entry) {
                if(!expected[plan.length] || (!recovered && expected[plan.length].source!==target)) invalid();
                if(r[0]!==outputFile(root,src,sheets[target].file,plan.length+1).fsName) invalid();
                entry={source:target,retained:[],moves:[],done:true,absorbed:true,filled:0,count:0};
                outputs[target]=entry;plan.push(entry);
            }
            if(!/^(?:planned|mixing|filled|failed|saved|absorbed)(?:_empty)?$/.test(r[3]) || /_empty$/.test(r[3])!==!r[8]) invalid();
            entry.done=entry.done && (r[3]===("saved"+(r[8]?"":"_empty")) || r[3]==="absorbed_empty");
            entry.absorbed=entry.absorbed && r[3]==="absorbed_empty";
            if(r[14] && r[14]!==sheets[target].file.fsName) invalid();
            var slot=entry.count++;
            if(Number(r[1])!==slot+1 || slot>=sheets[target].capacity) invalid();
            if(!r[8]) continue;
            var piece=origin+"/"+from;
            if(origin===undefined ||
               !sheets[origin].occupied[from] || taken[piece]) invalid();
            taken[piece]=true;pieces--;entry.filled++;
            if(origin===target && from===slot) {
                entry.retained.push(from);
            } else entry.moves.push({source:origin,from:from,to:slot});
        }
        if(plan.length!==expected.length) invalid();
        for(i=0;i<plan.length;i++) {
            var plannedSheet=sheets[plan[i].source];
            if(plan[i].count!==plannedSheet.capacity) invalid();
            if(!recovered) {
                var actual=plan[i], wanted=expected[i];
                if(actual.filled!==wanted.filled || actual.retained.join(",")!==wanted.retained.join(",") || actual.moves.length!==wanted.moves.length) invalid();
                for(var m=0;m<actual.moves.length;m++) if(actual.moves[m].source!==wanted.moves[m].source || actual.moves[m].from!==wanted.moves[m].from || actual.moves[m].to!==wanted.moves[m].to) invalid();
            }
        }
        if(pieces!==0) invalid();
        return plan;
    }
    function archiveFiles(files,dest,reason,preserve) {
        if(!files.length) return;
        return stage("BACKUP",reason,function(){
            var root=childFolder(dest,"backup");
            if(root.alias) fail("Backup folder must not be an alias: "+root.fsName);
            hideBackup(root);
            var label=String(new Date().getTime())+"-"+reason, folder=new Folder(root.fullName+"/"+label), n=0;
            while(folder.exists) folder=new Folder(root.fullName+"/"+label+"-"+(++n));
            if(!folder.create()) fail("Cannot create "+folder.fsName);
            var copies=[], removed=[], i;
            for(i=0;i<files.length;i++) {
                var file=files[i];
                if(file.alias || file.fullName.indexOf(dest.fullName+"/")!==0) fail("Unsafe backup path: "+file.fsName);
                var relative=file.fullName.substring(dest.fullName.length+1), parts=relative.split("/"), parent=folder;
                for(var p=0;p<parts.length-1;p++) parent=childFolder(parent,parts[p]);
                var copy=new File(parent.fullName+"/"+parts[parts.length-1]);
                if(copy.exists || !file.copy(copy.fsName) || !copy.exists || copy.length!==file.length)
                    fail("Cannot back up: "+file.fsName+" | "+file.error+" | Originals kept; backup: "+folder.fsName);
                copies.push(copy);
            }
            try {
                for(i=0;i<files.length;i++) {
                    if(files[i].fsName===preserve) continue;
                    if(!files[i].remove()) fail("Close files in Excel/other apps: "+files[i].fsName+" | "+files[i].error);
                    removed.push(i);
                }
            } catch(e) {
                for(var r=0;r<removed.length;r++) {
                    var index=removed[r], original=new File(files[index].fullName);
                    if(!original.exists && (!copies[index].copy(original.fsName) || !original.exists || original.length!==copies[index].length))
                        e.message+="\nRestore required: "+copies[index].fsName;
                }
                e.message+="\nBackup: "+folder.fsName;
                throw e;
            }
            trace("INFO","BACKUP","Folder="+folder.fsName+" | Files="+files.length,true);
            return folder;
        },true);
    }
    function hideBackup(folder) {
        // Windows has no Folder.hidden in ExtendScript; run the OS attribute change without a console.
        var token="MiXXX-hide-"+new Date().getTime()+"-"+Math.floor(Math.random()*1000000);
        var script=new File(Folder.temp.fullName+"/"+token+".vbs"), result=new File(Folder.temp.fullName+"/"+token+".txt");
        function quoted(value){return '"'+value.replace(/"/g,'""')+'"';}
        if(script.exists || result.exists) fail("Backup helper path already exists");
        script.encoding="UTF-16";
        if(!script.open("w")) fail("Cannot create backup attribute helper: "+script.error);
        try {
            if(!script.write('On Error Resume Next\r\nSet fs = CreateObject("Scripting.FileSystemObject")\r\nSet d = fs.GetFolder('+quoted(folder.fsName)+')\r\nd.Attributes = d.Attributes Or 2\r\nmessage = CStr(Err.Number) & ": " & Err.Description\r\nSet report = fs.CreateTextFile('+quoted(result.fsName)+', True)\r\nreport.Write message\r\nreport.Close\r\n'))
                fail("Cannot write backup attribute helper: "+script.error);
        } finally {script.close();}
        try {
            if(!script.execute()) fail("Cannot hide backup folder: "+folder.fsName);
            for(var i=0;i<100 && !result.exists;i++) $.sleep(50);
            if(!result.exists) fail("Cannot hide backup folder; Windows Script Host did not respond: "+folder.fsName);
            if(!result.open("r")) fail("Cannot read backup attribute result: "+result.error);
            var status;
            try {status=result.read();} finally {result.close();}
            if(status.indexOf("0:")!==0) fail("Cannot hide backup folder: "+status);
        } finally {script.remove();if(result.exists) result.remove();}
    }
    function readResumePlan(store,src,dest) {
        var rows=[], error;
        try {
            rows=csvRead(store.detail);
            if(!rows.length) fail("Scan first to create "+store.detail.name);
            var sheets=[], plan=loadPlan(rows,src,dest,sheets);
            return {rows:rows,sheets:sheets,plan:plan,restore:false};
        } catch(e) {error=e;}
        try {
            var backup=csvRead(new File(store.detail.fullName+".bak"));
            if(!backup.length) throw error;
            if(rows.length && /^\d+$/.test(rows[0][6]) && rows[0][6]!==backup[0][6]) fail("Backup belongs to a different plan; Scan again");
            var recoveredSheets=[], recoveredPlan=loadPlan(backup,src,dest,recoveredSheets);
            return {rows:backup,sheets:recoveredSheets,plan:recoveredPlan,restore:true};
        } catch(backupError) {fail(error.message+"\nCannot resume automatically; select Scan a new plan. "+backupError.message);}
    }
    function validatePendingSources(plan,sheets) {
        var needed={}, i, j;
        for(i=0;i<plan.length;i++) if(!plan[i].done) {
            needed[plan[i].source]=true;
            for(j=0;j<plan[i].moves.length;j++) needed[plan[i].moves[j].source]=true;
        }
        for(i=0;i<sheets.length;i++) if(needed[i]) {
            var file=new File(sheets[i].file.fullName);
            if(!file.exists || !/^\d+:\d+$/.test(sheets[i].signature) ||
                String(file.length)+":"+String(file.modified?file.modified.getTime():"")!==sheets[i].signature)
                fail("Source changed; Scan again: "+file.fsName);
        }
    }
    function planFiles(store,dest,all) {
        var files=[], entries=dest.getFiles();
        for(var i=0;i<entries.length;i++) if(entries[i] instanceof File && /^(?:MiXXX_(?:state|detail)\.csv|MiXXX_Plan-\d+\.csv)(?:\.(?:tmp|bak))?$/i.test(entries[i].name) &&
            (all || /\.(tmp|bak)$/i.test(entries[i].name))) files.push(entries[i]);
        return files;
    }
    function updatePlanControls() {
        if(!mixButton) return;
        var available=false;
        try {
            var src=new Folder(source.text), dest=new Folder(output.text), store= {detail:new File(dest.fullName+"/MiXXX_state.csv"),view:new File(dest.fullName+"/MiXXX_detail.csv")};
            if(source.text && output.text && src.exists && dest.exists) {
                var found=readResumePlan(store,src,dest);
                validatePendingSources(found.plan,found.sheets);
                for(var i=0;i<found.plan.length;i++) if(!found.plan[i].done) available=true;
            }
        } catch(ignored) {}
        resumeChoice.enabled=available;
        if(!available) {resumeChoice.value=false;newChoice.value=true;}
        scanButton.enabled=!!newChoice.value;
        mixButton.enabled=available && !!resumeChoice.value;
    }
    function run(mode) {
        buttons.enabled = false;
        planChoices.enabled=false;
        autoMix.enabled = false;
        var start=new Date().getTime(), debug, report, openDocs=[], saved=0, message="", completed=false;
        var width, height, total=0, totalKnown=false, mixed=0;
        activeDebug=null; activeReport=null; currentStep="VALIDATE_FOLDERS"; currentFile="";
        var interaction=app.userInteractionLevel, coords=app.coordinateSystem;
        function showStatus(label,file,occupied,capacity) {
            var size=width===undefined ? "-" : ptToCm(width).toFixed(2)+" x "+ptToCm(height).toFixed(2);
            progressText.text="Frame W x H: "+size+" cm | Mix: "+mixed+" / "+(totalKnown?total:"-");
            fileText.text=label+(file?" "+file.name+" | "+(occupied===undefined?"- / -":occupied+" / "+capacity):"");
            fileText.helpTip=file?file.fsName:"";
            dialog.update();
        }
        // เปิดเอกสารและเก็บรายการไว้สำหรับปิดเมื่อเสร็จงานหรือเกิดข้อผิดพลาด
        function read(file) {
            currentFile=file.fsName;
            for (var j=0;j<app.documents.length;j++) {
                var existing=null;
                try { existing=app.documents[j].fullName; } catch (ignored) {}
                if (existing && existing.fsName.toLowerCase()===file.fsName.toLowerCase()) fail("Close the open file first: "+file.name);
            }
            var doc=stage("OPEN_EPS",currentFile,function(){
                var d=app.open(file); openDocs.push(d); return d;
            },true);
            showStatus("Open",file);
            stage("FIT_ARTBOARD",currentFile,function(){
                app.activeDocument=doc;
                app.executeMenuCommand("fitin");
            },true);
            return doc;
        }
        // ปิดเอกสารล่าสุดที่สคริปต์เปิด โดยไม่บันทึกการแก้ไขลงไฟล์นั้น
        function closeLast() {
            var doc=openDocs[openDocs.length-1], path=doc.name;
            stage("CLOSE_EPS",path,function(){doc.close(SaveOptions.DONOTSAVECHANGES); openDocs.pop();},true);
        }
        function convertCMYK(doc) {
            stage("CONVERT_CMYK",doc.name,function(){
                app.activeDocument=doc;
                doc.selection=null;
                app.executeMenuCommand("selectall");
                if(!doc.selection || !doc.selection.length) fail("No selectable objects for CMYK conversion: "+doc.name);
                app.executeMenuCommand("Colors8");
                doc.selection=null;
            },true);
        }
        try {
            layerConfigKey();
            showStatus("Starting");
            var src=new Folder(source.text), dest=new Folder(output.text);
            if (!source.text || !output.text || !src.exists || !dest.exists) fail("Select two existing folders.");
            if (src.fsName.toLowerCase()===dest.fsName.toLowerCase()) fail("Select a separate destination.");
            var store={detail:new File(dest.fullName+"/MiXXX_state.csv"),view:new File(dest.fullName+"/MiXXX_detail.csv")};
            var id=String(start);
            var logs=childFolder(dest,"logs");
            var logPrefix=logs.fullName+"/"+(mode===3?"Scan":"Mix")+"-"+id;
            debug=new File(logPrefix+"-debug.txt");
            report=new File(logPrefix+"-master.txt");
            var header=cfg.projectName+" | Version="+cfg.version+" | Run="+id+"\nMode: "+(mode===3?"Scan":"Create EPS")+"\nSource: "+src.fsName+"\nDestination: "+dest.fsName;
            log(debug,header); log(report,header);
            activeDebug=debug; activeReport=report;
            app.userInteractionLevel=UserInteractionLevel.DONTDISPLAYALERTS;
            app.coordinateSystem=CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
            var sheets=[], plan, stored=[], planId=id, j;
            if(mode===3) {
                archiveFiles(planFiles(store,dest,true),dest,"new-plan");
                store.expected=csvText([]);
            } else {
                currentStep="RECOVER_PLAN";
                var found=readResumePlan(store,src,dest);
                plan=found.plan;sheets=found.sheets;stored=found.rows;
                planId=stored[0][6];
                store.report=new File(dest.fullName+"/MiXXX_Plan-"+planId+".csv");store.plan=plan;store.sheets=sheets;
                validatePendingSources(plan,sheets);
                var recoveryFiles=planFiles(store,dest,false);
                if(found.restore && store.detail.exists) recoveryFiles.push(new File(store.detail.fullName));
                archiveFiles(recoveryFiles,dest,"recovery",found.restore?store.detail.fsName+".bak":null);
                if(found.restore) stage("RESTORE_PLAN",store.detail.fsName,function(){
                    var backup=new File(store.detail.fullName+".bak");
                    if(store.detail.exists || !backup.rename(store.detail.name)) fail("Cannot restore plan; original .bak kept: "+backup.fsName+" | "+backup.error);
                },true);
                store.expected=csvText(stored);
                csvCommit(store,stored);
                planId=stored[0][6];
            }
            if(mode===3) {
                var files=[];
                stage("DISCOVER_EPS",src.fsName,function(){collectEPS(src,dest,files);},true);
                trace("INFO","DISCOVER_EPS","Files="+files.length,true);
                if (!files.length) fail("No EPS files in source folder or its subfolders.");
                files.sort(function(a,b){return a.fullName<b.fullName?-1:a.fullName>b.fullName?1:0;});
                // สแกนไฟล์ทั้งหมดและตรวจว่าขนาดช่องเข้ากันได้ก่อนวางแผนรวมงาน
                
                for (var i=0;i<files.length;i++) {
                    var f=files[i], tick=new Date().getTime();
                    log(debug,"\nScanning "+f.fsName);
                    var scanDoc=read(f);
                    var slots=stage("SCAN_EPS",f.fsName+" | File="+(i+1)+"/"+files.length,function(){return inspect(scanDoc,true);},true), used=[], empty=[];
                    currentStep="VALIDATE_SLOTS | "+f.fsName;
                    for (j=0;j<slots.length;j++) {
                        var b=slots[j].b,w=b[2]-b[0],h=b[1]-b[3];
                        if (width===undefined) {width=w;height=h;}
                        if (!near(w,width)||!near(h,height)) fail("Mixed slot dimensions: "+f.name);
                        (slots[j].used?used:empty).push(j);
                    }
                    record(report,id,"source",f,slots);
                    showStatus("Scan",f,used.length,slots.length);
                    closeLast();
                    total+=used.length;
                    sheets.push({file:f,used:used,empty:empty,capacity:slots.length,slots:slots});
                    log(report,"\n"+f.fsName+"\n  Occupied: "+used.length+"\n  Empty: "+empty.length+"\n  Scan time: "+seconds(tick));
                }
                
                showStatus("Planning");
                // Copy full inputs first, then fill the busiest targets from the lightest inputs.
                currentStep="PLAN_CONSOLIDATION";
                trace("START","PLAN_CONSOLIDATION","Pieces="+total,true);
                plan=planConsolidation(sheets);
                var plannedRows=csvPlan(sheets,plan,src,dest,planId);
                csvCommit(store,plannedRows);
                var planReport=new File(dest.fullName+"/MiXXX_Plan-"+planId+".csv");
                stage("WRITE_PLAN_CSV",planReport.fsName,function(){
                    csvReplace(planReport,csvPlanReport(plannedRows,plan,sheets),["MIX_filename","MIX_slot","ref_filename","ref_slot","role"]);
                },true);
            } else {
                currentStep="LOAD_CSV_PLAN";
                // The complete mapping was validated before recovery or any EPS was opened.
                for(var p=0;p<plan.length;p++) total+=plan[p].filled;
            }
            totalKnown=true;
            var keep=plan.length, capacity=0;
            for (i=0;i<plan.length;i++) {
                var planned=plan[i], template=sheets[planned.source];
                capacity+=template.capacity;
                trace("INFO","OUTPUT_PLAN","Output="+(i+1)+" | "+template.file.fsName+
                    " | Retained="+planned.retained.length+" | Incoming="+planned.moves.length+
                    " | Filled="+planned.filled+"/"+template.capacity+
                    " | Action="+(template.used.length===template.capacity?"CONVERT_FULL":"MIX"),true);
            }
            log(report,"\nPieces: "+total+"\nPlanned EPS files: "+keep);
            trace("PASS","PLAN_CONSOLIDATION","Planned EPS="+keep+" | Capacity="+capacity,true);
            // เติมช่องว่างแล้วบันทึก EPS สำเนา โดยไม่เปิดผลลัพธ์กลับมาตรวจ
            if (mode===1 && keep) {
                var runFolder=childFolder(dest,"EPS-MiXXX-"+planId);
                store.report=new File(dest.fullName+"/MiXXX_Plan-"+planId+".csv");store.plan=plan;store.sheets=sheets;
                var sequence=[], retried=[], saveErrors=[];
                for(i=0;i<keep;i++) sequence.push(i);
                for(var task=0;task<sequence.length;task++) {
                    i=sequence[task];
                    result=null;
                    var outputPlan=plan[i], target=sheets[outputPlan.source];
                    if(outputPlan.done) {
                        if(!outputPlan.absorbed) saved++;
                        mixed+=outputPlan.filled;
                        trace("SKIP","COMPLETED_OUTPUT","Output="+(i+1)+" | Trusted CSV status; EPS not checked",true);
                        continue;
                    }
                    var result=resultFile(runFolder,src,target.file,i+1);
                    if(result.exists) archiveFiles([new File(result.fullName)],dest,"retry-output-"+(i+1));
                    if(target.used.length===target.capacity) {
                        currentStep="VALIDATE_FULL_SOURCE"; currentFile=target.file.fsName;
                        var fullSource=new File(target.file.fullName);
                        // shortcut: size/mtime misses edits preserving both, use a stronger fingerprint if required.
                        // shortcut: size/mtime misses edits preserving both, use a stronger fingerprint if required.
                        if(!fullSource.exists || String(fullSource.length)+":"+
                           String(fullSource.modified?fullSource.modified.getTime():"")!==target.signature)
                            fail("Full source changed; Scan again: "+fullSource.fsName);
                        csvStatus(store,result,null,"mixing");
                        var fullDoc=read(fullSource);
                        convertCMYK(fullDoc);
                        stage("SAVE_EPS",result.fsName,function(){
                            fullDoc.saveAs(result,new EPSSaveOptions());
                            var written=new File(result.fullName);
                            if(!written.exists || written.length<=0) fail("Saved EPS is missing or empty: "+result.fsName);
                            saved++;
                        },true);
                        closeLast();
                        csvStatus(store,result,null,"saved");
                        outputPlan.done=true;
                        mixed+=target.capacity;
                        showStatus("Converted",result,target.capacity,target.capacity);
                        log(report,"Saved EPS: "+result.fsName+"\n");
                        continue;
                    }
                    var destDoc=read(target.file);
                    csvStatus(store,result,null,"mixing");
                    var targetSlots=stage("INSPECT_TARGET",target.file.fsName,function(){return inspect(destDoc,true,true);},true), locked=[];
                    if(targetSlots.length!==target.capacity) fail("Target frame count changed; Scan again");
                    width=targetSlots[0].b[2]-targetSlots[0].b[0];height=targetSlots[0].b[1]-targetSlots[0].b[3];
                    var retainedSlots=[];
                    for (j=0;j<outputPlan.retained.length;j++) retainedSlots[outputPlan.retained[j]]=true;
                    var localSources=[];
                    for(j=0;j<outputPlan.moves.length;j++) if(outputPlan.moves[j].source===outputPlan.source) {
                        var localIndex=outputPlan.moves[j].from, originalSlot=targetSlots[localIndex];
                        localSources[localIndex]={b:originalSlot.b,items:originalSlot.items,used:originalSlot.used,info:originalSlot.info};
                        originalSlot.items=[];
                    }
                    for (j=0;j<targetSlots.length;j++) {
                        if(targetSlots[j].used!==target.occupied[j]) fail("Target occupancy changed; Scan again");
                        if (targetSlots[j].used && !retainedSlots[j] && !localSources[j]) {
                            trace("INFO","REMOVE_ALREADY_MOVED",target.file.fsName+" #"+(j+1),true);
                            stage("REMOVE_CONSUMED_SLOT",target.file.fsName+" #"+(j+1),function(){removeSourceItems(targetSlots[j]);},true);
                        }
                        targetSlots[j].used=!!retainedSlots[j];
                    }
                    stage("CLEAR_EMPTY_SLOTS",target.file.fsName,function(){clearEmptySlots(targetSlots);},true);
                    stage("VERIFY_CLEARED_SLOTS",target.file.fsName,function(){
                        var cleared=inspect(destDoc,false,true);
                        if(cleared.length!==targetSlots.length) fail("Frame count changed while clearing target");
                        for(var c=0;c<cleared.length;c++) if(cleared[c].used!==!!(retainedSlots[c] || localSources[c]))
                            fail("Target slot not cleared as planned: #"+(c+1));
                    },true);
                    unlockLayers(destDoc,locked);
                    var filled=outputPlan.retained.length, activeDonor=null, inputSlots=null, donorUsed=0;
                    mixed+=filled;
                    showStatus("Mix",result,filled,targetSlots.length);
                    for (j=0;j<outputPlan.moves.length;j++) {
                        var move=outputPlan.moves[j], origin=sheets[move.source], index=move.from, slot=move.to;
                        if (!targetSlots[slot] || targetSlots[slot].used)
                            fail("Destination frame differs from consolidation plan: "+result.name+" #"+(slot+1));
                        log(debug,"Transfer "+origin.file.name+" #"+(index+1)+" -> "+target.file.name+" #"+(slot+1));
                        if (origin!==target && activeDonor!==origin) {
                            if (activeDonor) closeLast();
                            var batchStart=slot;
                            var inputDoc=read(origin.file);
                            unlockLayers(inputDoc,[]);
                            inputSlots=stage("INSPECT_DONOR",origin.file.fsName,function(){return inspect(inputDoc,true,true);},true);
                            activeDonor=origin;
                            donorUsed=0;
                            for (var d=0;d<inputSlots.length;d++) if (inputSlots[d].used) donorUsed++;
                            showStatus("Donor",origin.file,donorUsed,inputSlots.length);
                        }
                        if(origin===target) batchStart=slot;
                        var donorSlot=origin===target?localSources[index]:inputSlots[index];
                        if(!donorSlot || !donorSlot.used)
                            fail("Donor slot changed; Scan again");
                        var bounds=donorSlot.b, destBounds=targetSlots[slot].b;
                        if(!near(bounds[2]-bounds[0],destBounds[2]-destBounds[0]) || !near(bounds[1]-bounds[3],destBounds[1]-destBounds[3]))
                            fail("Donor slot dimensions changed; Scan again");
                        stage("TRANSFER",origin.file.fsName+" #"+(index+1)+" -> "+target.file.fsName+" #"+(slot+1),function(){
                            transfer(donorSlot,targetSlots[slot],destDoc);
                        },true);
                        targetSlots[slot].used=true;
                        targetSlots[slot].info=donorSlot.info;
                        filled++;
                        mixed++;
                        if(origin!==target) donorUsed--;
                        if(origin===target || j+1===outputPlan.moves.length || outputPlan.moves[j+1].source!==move.source || outputPlan.moves[j+1].to!==slot+1) {
                            csvStatus(store,result,batchStart,"filled",slot);
                            if(j+1<outputPlan.moves.length) batchStart=outputPlan.moves[j+1].to;
                        }
                        if(origin===target) showStatus("Mix",result,filled,targetSlots.length);
                        else showStatus("Donor",origin.file,donorUsed,inputSlots.length);
                        log(report,"  "+origin.file.name+" #"+(index+1)+" -> "+target.file.name+" #"+(slot+1));
                    }
                    if (activeDonor) closeLast();
                    showStatus("Mix",result,filled,targetSlots.length);
                    if (filled!==outputPlan.filled) fail("Output differs from consolidation plan: "+target.file.name);
                    for (var lock=locked.length-1;lock>=0;lock--) {var state=locked[lock];state.layer.visible=state.visible;state.layer.locked=state.locked;}
                    finishLayers(destDoc,false);
                    convertCMYK(destDoc);
                    currentFile=result.fsName;
                    var saveFailure=null;
                    try {
                        stage("SAVE_EPS",result.fsName,function(){
                            try {
                                destDoc.saveAs(result,new EPSSaveOptions());
                                var written=new File(result.fullName);
                                if(!written.exists || written.length<=0) fail("Saved EPS is missing or empty: "+result.fsName);
                            } catch(saveError) {saveFailure=saveError;throw saveError;}
                        },true);
                    } catch(saveStageError) {
                        var failedFile=new File(result.fullName);
                        if(!saveFailure || (failedFile.exists && failedFile.length>0)) throw saveStageError;
                        closeLast();
                        if(failedFile.exists && !failedFile.remove()) fail("Cannot remove empty output: "+failedFile.fsName);
                        csvStatus(store,result,null,"failed");
                        saveErrors.push(result.name+": "+saveFailure.message);
                        trace("WARN","SAVE_DEFERRED",result.fsName+" | "+saveFailure.message,true);
                        var remainingOrder=[];
                        for(var nextTask=task+1;nextTask<sequence.length;nextTask++)
                            if(!plan[sequence[nextTask]].done) remainingOrder.push(sequence[nextTask]);
                        remainingOrder.push(i);
                        var revised=redistributeFailed(store,plan,sheets,i,remainingOrder);
                        var revisedSheets=[], revisedPlan=loadPlan(revised,src,dest,revisedSheets);
                        plan=revisedPlan;sheets=revisedSheets;store.plan=plan;store.sheets=sheets;
                        validatePendingSources(plan,sheets);
                        var retryKey="$"+target.file.fsName;
                        retried[retryKey]=(retried[retryKey] || 0)+1;
                        sequence=[];
                        for(var queued=0;queued<plan.length;queued++)
                            if(!plan[queued].done && (retried["$"+sheets[plan[queued].source].file.fsName] || 0)<2) sequence.push(queued);
                        task=-1;
                        mixed-=filled;
                        continue;
                    }
                    saved++;
                    closeLast();
                    csvStatus(store,result,null,"saved");
                    outputPlan.done=true;
                    log(report,"Saved EPS: "+result.fsName+"\n");
                }
            }
            var summary="Pieces: "+total+" | Planned EPS: "+keep+" | Saved: "+saved+"\nElapsed: "+seconds(start);
            if(mode===1 && saveErrors && saveErrors.length) summary+="\nSave errors:\n"+saveErrors.join("\n")+"\nSaved EPS: "+saved;
            var pending=0;
            if(mode===1) for(var pendingIndex=0;pendingIndex<plan.length;pendingIndex++) if(!plan[pendingIndex].done) pending++;
            if(pending) summary+="\nPending EPS: "+pending;
            log(report,(pending?"WARN":"PASS")+" | PROCESSING | "+summary); log(debug,(pending?"WARN":"PASS")+" | PROCESSING | "+summary); message=summary;
            completed=true;
            if(mode===3) {resumeChoice.value=true;newChoice.value=false;}
        } catch (e) {
            if(mode===1 && store && result) {
                try {csvStatus(store,result,null,"failed");} catch(csvError) {
                    try {if(debug) log(debug,"CSV failure status: "+csvError.message);} catch(ignored) {}
                }
            }
            var error="Stopped: "+e.message+"\n\nStep: "+currentStep+"\n\nFile: "+currentFile+"\n\nSaved EPS: "+saved+"\nElapsed: "+seconds(start);
            try {if (debug) log(debug,"FAIL | RUN | "+error+"\nLine: "+e.line); if (report) log(report,"FAIL | RUN | "+error);} catch (logError) {error+="\n"+logError.message;}
            message=error;
        } finally {
            // ปิดเอกสารที่สคริปต์เปิดและคืนค่าการทำงานของ Illustrator
            while (openDocs.length) {try {closeLast();} catch (closeError) {
                try {trace("FAIL","CLEANUP",closeError.message,true);} catch (ignored) {}
                message+="\nCleanup failed: "+closeError.message;
                completed=false;
                break;
            }}
            app.coordinateSystem=coords; app.userInteractionLevel=interaction;
            var mixNext=mode===3 && completed && autoMix.value;
            buttons.enabled = !mixNext;
            autoMix.enabled = !mixNext;
            try {trace("END","RUN","Saved EPS="+saved+" | Elapsed="+seconds(start),true);} catch (ignored) {}
            activeDebug=null; activeReport=null;
            planChoices.enabled=true;
            updatePlanControls();
        }
        showStatus(message.indexOf("Stopped:")===0 || message.indexOf("Cleanup failed:")>=0 ? "Stopped" : pending?"Incomplete":"Done");
        if(mixNext) {run(1);return;}
        alert(message);
    }
    updatePlanControls();
    dialog.show();
})();
