#target illustrator
// ตั้งค่าการทำงานและเวอร์ชันสคริปต์ก่อนนำไปติดตั้งในเครื่องอื่น
var GC_CONFIG = {
    projectName: "EPS MiXXX  |  L007",
    version: "0.2.5",
    cutLayer: "CutLine",
    // ค่าความคลาดเคลื่อน (หน่วย cm)
    toleranceCm: 0,
    // First matching rule wins; exact/startsWith/endsWith are case-sensitive; afterMove.opacity is optional (0..100).
    // exact = ตรงตัว
    // startsWith = ขึ้นต้นด้วย
    // endsWith = ลงท้ายด้วย
    transferLayers: 
    [
        {match:"exact", name:"Name", afterMove:{visible:true, locked:false}},
        {match:"exact", name:"L007-BG", afterMove:{visible:true, locked:false}},
        {match:"exact", name:"FC Frame Layer1", afterMove:{visible:true, locked:false}},
        {match:"exact", name:"OID", afterMove:{visible:true, locked:false, opacity: 0}}
    ],
    // Exact, case-sensitive names; these states are applied after mixing.
    // type: layer/group
    outputStates: [
        {name:"Border", type:"layer", hidden:true, locked:false},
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
    var frameSet=dialog.add("panel",undefined,"Frame Set"), frameCounts=[6,3,2], frameChoices=[];
    frameSet.orientation="row";
    for(var c=0;c<frameCounts.length;c++) {
        var box=frameSet.add("checkbox",undefined,["set [６] – 3”x5” ","set [３] – A5  ","set [２] – A4  "][c]);
        box.value=false; box.onClick=updatePlanControls; frameChoices.push(box);
    }
    function selectedCount(count) {
        for(var i=0;i<frameCounts.length;i++) if(frameCounts[i]===count) return frameChoices[i].value;
        return false;
    }
    function selectionKey() {
        var selected=[];
        for(var i=0;i<frameCounts.length;i++) if(frameChoices[i].value) selected.push(frameCounts[i]);
        return "sets:"+selected.join(",");
    }
    var autoMix=dialog.add("checkbox",undefined,"Mix ต่อทันทีเมื่อ Scan สำเร็จ");
    autoMix.value=false;
    autoMix.alignment="left";
    var planChoices=dialog.add("panel",undefined,"แผนงาน");
    var resumeChoice=planChoices.add("radiobutton",undefined,"ต่อจากแผนเดิมที่พบ");
    var newChoice=planChoices.add("radiobutton",undefined,"Scan และเริ่มแผนใหม่");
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
        for(var p=layer;p && p.typename!=="Document";p=p.parent) {
            if(p.name===cfg.cutLayer) return null;
            var rule=layerRule(p); if(rule) return rule;
        }
        return null;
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
    function setItemHidden(item,hidden) {
        if(item.typename==="Layer") item.visible=!hidden;
        else item.hidden=hidden;
    }
    function setItemLocked(item,locked) {item.locked=locked;}
    function outputStateKey() {
        if(!(cfg.outputStates instanceof Array)) fail("Configure outputStates as an array");
        var key="";
        for(var i=0;i<cfg.outputStates.length;i++) {
            var rule=cfg.outputStates[i];
            if(!rule || typeof rule.name!=="string" || !rule.name.length ||
               (rule.type!=="layer" && rule.type!=="group") ||
               typeof rule.hidden!=="boolean" || typeof rule.locked!=="boolean") fail("Invalid outputStates rule #"+(i+1));
            key+="|output-state:"+rule.type+":"+rule.name.length+":"+rule.name+":"+rule.hidden+":"+rule.locked;
        }
        return key;
    }
    function applyOutputStates(parent) {
        if(!cfg.outputStates.length) return;
        var isLayer=parent.typename==="Layer", isGroup=parent.typename==="GroupItem";
        var hidden, locked;
        if(isLayer || isGroup) {
            hidden=isLayer?!parent.visible:parent.hidden; locked=parent.locked;
            setItemLocked(parent,false); setItemHidden(parent,false);
        }
        if(parent.typename==="Document" || isLayer)
            for(var l=0;l<parent.layers.length;l++) applyOutputStates(parent.layers[l]);
        if(isLayer || isGroup) {
            for(var g=0;g<parent.groupItems.length;g++)
                if(parent.groupItems[g].parent===parent) applyOutputStates(parent.groupItems[g]);
            for(var r=0;r<cfg.outputStates.length;r++) {
                var rule=cfg.outputStates[r];
                if(rule.name===parent.name && rule.type===(isLayer?"layer":"group")) {
                    hidden=rule.hidden; locked=rule.locked; break;
                }
            }
            setItemHidden(parent,hidden); setItemLocked(parent,locked);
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
        return key+"|receiver-most-donor-least:v1|empty-group-center:v1|full-copy-flat-mix:v1|frame-order-top-left:v1|boundary-center-fallback:v1|named-cutline:v1|a1-suffix:v1|scoped-text-group-center:v1"+outputStateKey();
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
    // Mixed outputs share one run folder; the sequence keeps their names unique.
    function outputFile(root, sourceFolder, file, sequence) {
        var relative=file.fullName.substring(sourceFolder.fullName.length+1);
        {
            var slash=relative.lastIndexOf("/"), name=relative.substring(slash+1);
            var prefix=name.match(/^(.*?\bL007)(?=[-_.]|$)/i);
            if (!prefix) fail("Filename must contain L007: "+file.name);
            relative=prefix[1]+"-Mix-"+pad(sequence)+".eps";
        }
        return new File(root.fullName+"/"+relative);
    }
    function plannedFile(dest,sourceFolder,sheet,sequence,id) {
        if(sheet.used.length===sheet.capacity)
            return new File(dest.fullName+"/"+sheet.file.fullName.substring(sourceFolder.fullName.length+1));
        return outputFile({fullName:dest.fullName+"/EPS-MiXXX-"+id},sourceFolder,sheet.file,sequence);
    }
    function resultFile(dest,sourceFolder,sheet,sequence,id) {
        var file=plannedFile(dest,sourceFolder,sheet,sequence,id);
        var relative=file.fullName.substring(dest.fullName.length+1);
        var parts = relative.split("/"), parent = dest;
        for (var i=0;i<parts.length-1;i++) parent=childFolder(parent,parts[i]);
        return file;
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
    function centerSlot(b,slots) {
        for(var n=0;n<4;n++) if(typeof b[n]!=="number" || !isFinite(b[n])) fail("Invalid group bounds");
        var x=(b[0]+b[2])/2, y=(b[1]+b[3])/2, match=-1;
        for(var i=0;i<slots.length;i++) {
            var s=slots[i].b;
            if(x>=s[0] && x<s[2] && y<=s[1] && y>s[3]) {
                if(match>=0) fail("Overlapping slots at group center");
                match=i;
            }
        }
        return match;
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
                    if (tf.name.slice(0,-3).toUpperCase()===work.group.name.toUpperCase()) bars.push(tf);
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
    function scopedTextFrames(parent,layerName) {
        var texts=[];
        function visit(container,inScope) {
            if(inScope) for(var i=0;i<container.pageItems.length;i++) {
                var item=container.pageItems[i];
                if(item.parent!==container) continue;
                if(item.typename==="TextFrame") texts.push(item);
                else if(item.typename==="GroupItem") visit(item,true);
            }
            if(container.typename==="Document" || container.typename==="Layer")
                for(var j=0;j<container.layers.length;j++) visit(container.layers[j],inScope || container.layers[j].name===layerName);
        }
        visit(parent,layerName===undefined);
        return texts;
    }
    function oidLayerValues(doc,slots) {
        var values=[], texts=scopedTextFrames(doc,"OID");
        for(var i=0;i<texts.length;i++) {
            var tf=texts[i];
            var b=tf.geometricBounds, index=-1;
            for(var k=0;k<4;k++) if(typeof b[k]!=="number" || !isFinite(b[k])) fail("Invalid OID bounds");
            var x=(b[0]+b[2])/2, y=(b[1]+b[3])/2;
            for(var j=0;j<slots.length;j++) {
                var s=slots[j].b;
                if(x>=s[0] && x<s[2] && y<=s[1] && y>s[3]) {
                    if(index>=0) fail("Overlapping slots for OID");
                    index=j;
                }
            }
            if(index<0) continue;
            try {
                var value=tf.contents.replace(/^\s+|\s+$/g,"");
                if(!validOID(value)) continue;
                if(!values[index]) values[index]={status:"oid_layer",oid:value};
                else if(values[index].oid!==value) values[index]={status:"conflict"};
            } catch(e) {values[index]={status:"read_or_barcode_error"};}
        }
        return values;
    }
    // ใช้กลุ่มที่ขึ้นต้นด้วย N ที่ใกล้ที่สุดภายใน Name
    function workGroup(tf) {
        for (var p=tf.parent;p && p.typename!=="Layer";p=p.parent) {
            if (p.typename==="GroupItem" && p.name.indexOf("N")===0) return p;
        }
        return null;
    }
    function nameLayer(parent) {
        for (var i=0;i<parent.layers.length;i++) {
            var layer=parent.layers[i];
            if (layer.name==="Name") return layer;
            var found=nameLayer(layer);
            if (found) return found;
        }
        return null;
    }
    function identify(doc,slots,skipOID) {
        var works=[], available=[], i, j, tf, group, work, container=nameLayer(doc);
        if (!container) fail("Missing Name layer");
        var nameTexts=scopedTextFrames(container);
        var layerOIDs=skipOID?[]:oidLayerValues(doc,slots);
        for(i=0;i<slots.length;i++) available.push(i);
        for (i=0;i<nameTexts.length;i++) {
            tf=nameTexts[i];
            if(!/[-_]A1$/i.test(tf.name) || !tf.contents.replace(/^\s+|\s+$/g,"")) continue;
            group=workGroup(tf);
            if (!group) continue;
            for (j=0;j<works.length && works[j].group!==group;j++) {}
            if (j===works.length) works.push({group:group,texts:[],anchor:tf});
        }
        if(!skipOID) for(i=0;i<nameTexts.length;i++) {
            tf=nameTexts[i];
            group=workGroup(tf);
            for(j=0;j<works.length;j++) if(works[j].group===group) {works[j].texts.push(tf);break;}
        }
        var roots=[];
        for (i=0;i<works.length;i++) {
            work=works[i];
            if (!work.anchor) continue;
            var mapStart=new Date().getTime();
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
            if (index<0) fail("A1 outside unmatched slots: "+work.anchor.name);
            if (slots[index].anchorGroup) fail("Multiple A1 groups in slot #"+(index+1));
            slots[index].anchorGroup=work.group;
            slots[index].used=work.anchor.contents.replace(/^\s+|\s+$/g,"").length>0;
            if (!skipOID && slots[index].used) slots[index].info=stage("RESOLVE_OID","Group="+work.group.name,function(){return layerOIDs[index] || resolveOID(work);},false);
            trace("PASS","MAP_A1","Group="+work.group.name+" | Slot="+(index+1)+" | Occupied="+slots[index].used+" | Elapsed="+seconds(mapStart),false);
            var root=work.group;
            while (root.parent.typename==="GroupItem") root=root.parent;
            roots.push({item:root,index:index,group:work.group});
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
    function backgroundKind(layer){return /^L00/i.test(layer.name) && !/^L007/i.test(layer.name);}
    function editable(item) {
        for (var p=item;p && p.typename!=="Document";p=p.parent)
            if (p.locked || (p.typename==="Layer" ? !p.visible : p.hidden)) return false;
        return true;
    }
    function backgrounds(doc,slots) {
        slots.backgroundMode="L007";slots.skuLayers=[];
        function find(parent){var seen=false;for(var i=0;i<parent.layers.length;i++){
            var l=parent.layers[i];if(/^L007/i.test(l.name))seen=true;
            else if(backgroundKind(l) && seen)slots.skuLayers.push(l);
            find(l);
        }}
        find(doc);
    }
    function finalizeBackgrounds(slots,emptySlots){
        var blanks=0, matched=[];
        for(var i=0;i<slots.length;i++) if(emptySlots[i]) blanks++;
        if(!blanks) return 0;
        if(!slots.skuLayers.length) fail("No lower L00 SKU layer for empty frames");
        function showGroups(layer) {
            if(layer.locked) fail("Locked SKU layer: "+layer.name);
            var visible=layer.visible, hasEmpty=false;
            layer.visible=true;
            for(var n=0;n<layer.pageItems.length;n++) {
                var group=layer.pageItems[n];
                if(group.parent!==layer || group.typename!=="GroupItem") continue;
                var index=centerSlot(group.geometricBounds,slots);
                if(index<0) fail("SKU group outside frames: "+group.name);
                var locked=group.locked;
                group.locked=false; group.hidden=!emptySlots[index]; group.locked=locked;
                if(emptySlots[index]) {matched[index]=true;hasEmpty=true;}
            }
            for(var s=0;s<layer.layers.length;s++) if(showGroups(layer.layers[s])) hasEmpty=true;
            layer.visible=hasEmpty || visible;
            return hasEmpty;
        }
        for(var j=0;j<slots.skuLayers.length;j++) {
            var l=slots.skuLayers[j];
            for(var p=l.parent;p && p.typename!=="Document";p=p.parent)
                if(p.locked || !p.visible) fail("Hidden or locked SKU parent: "+l.name);
            showGroups(l);
        }
        for(var k=0;k<slots.length;k++) if(emptySlots[k] && !matched[k]) fail("Missing SKU group in empty slot #"+(k+1));
        return blanks;
    }
    function preserveEmptyFC(slots,emptySlots,retained) {
        for(var s=0;s<slots.length;s++) if(emptySlots[s]) {
            var willMove=false;
            for(var r=0;r<retained.length;r++) if(retained[r]===s) {willMove=true;break;}
            for(var i=slots[s].items.length-1;i>=0;i--) {
                var entry=slots[s].items[i], isFC=false;
                for(var l=0;l<entry.route.length;l++) if(entry.route[l].name==="FC Frame Layer1") {isFC=true;break;}
                if(!isFC) continue;
                // Keep the original FC at this final empty slot; only its working copy may move.
                if(willMove) entry.item=entry.item.duplicate(entry.item.parent,ElementPlacement.PLACEATBEGINNING);
                else slots[s].items.splice(i,1);
            }
        }
    }
    function inspect(doc,collect,skipOID) {
        stage("PREPARE_LAYERS",doc.name,function(){prepareLayers(doc);},false);
        var frameStart=new Date().getTime(), cutPaths=0, skippedNames=0;
        trace("START","COLLECT_FRAMES","CutLayer="+cfg.cutLayer+" | Scope=CutLine subtree",true);
        trace("INFO","COLLECT_FRAMES","NamePattern=^N[0-9]+_CutLine$ | BoundsPt=left,top,right,bottom",false);
        var slots=[], i;
        function collectFrames(parent,inCut) {
            if(inCut) {
                var items=parent.typename==="CompoundPathItem"?parent.pathItems:parent.pageItems;
                for(var n=0;n<items.length;n++) {
                    var path=items[n];
                    if(path.parent!==parent) continue;
                    if(path.typename==="GroupItem" || path.typename==="CompoundPathItem") {collectFrames(path,true);continue;}
                    if(path.typename!=="PathItem") continue;
                    cutPaths++;
                    if (!/^N[0-9]+_CutLine$/.test(path.name)) {
                        skippedNames++;
                        trace("INFO","CUTLINE_PATH","Path="+cutPaths+" | Name="+path.name+" | Skipped=name",false);
                        continue;
                    }
                    var b=path.geometricBounds;
                    for(var k=0;k<4;k++) if(typeof b[k]!=="number" || !isFinite(b[k])) fail("Invalid frame bounds: "+path.name);
                    if(b[2]<=b[0] || b[1]<=b[3]) fail("Invalid frame bounds: "+path.name);
                    trace("INFO","CUTLINE_PATH","Path="+cutPaths+" | Name="+path.name+" | BoundsPt="+b.join(",")+" | WidthCm="+ptToCm(b[2]-b[0]).toFixed(4)+" | HeightCm="+ptToCm(b[1]-b[3]).toFixed(4)+" | Accepted=true",false);
                    slots.push({b:b,used:false,items:[]});
                }
            }
            if(parent.typename==="Document" || parent.typename==="Layer")
                for(var l=0;l<parent.layers.length;l++) collectFrames(parent.layers[l],inCut || parent.layers[l].name===cfg.cutLayer);
        }
        collectFrames(doc,false);
        if (!slots.length) {
            trace("FAIL","COLLECT_FRAMES","CutPaths="+cutPaths+" | SkippedNames="+skippedNames+" | Frames=0 | Elapsed="+seconds(frameStart),true);
            fail("No N[number]_CutLine frames in " + cfg.cutLayer);
        }
        slots.sort(function(a,b){return b.b[1]-a.b[1] || a.b[0]-b.b[0];});
        for(i=0;i<slots.length;i++) {
            var frame=slots[i].b;
            trace("INFO","COLLECT_FRAMES","Slot="+(i+1)+" | WidthCm="+ptToCm(frame[2]-frame[0]).toFixed(4)+" | HeightCm="+ptToCm(frame[1]-frame[3]).toFixed(4)+" | BoundsPt="+frame.join(","),false);
        }
        trace("PASS","COLLECT_FRAMES","CutPaths="+cutPaths+" | SkippedNames="+skippedNames+" | Frames="+slots.length+" | Elapsed="+seconds(frameStart),true);
        var roots=stage("IDENTIFY_A1","Frames="+slots.length,function(){return identify(doc,slots,skipOID);},false);
        stage("MAP_BACKGROUNDS","Frames="+slots.length,function(){backgrounds(doc,slots,collect);},false);
        if (!collect) return slots;
        // ไล่เลเยอร์และเลเยอร์ย่อยเพื่อรวบรวมวัตถุของแต่ละช่องพร้อมเส้นทางเลเยอร์
        function walk(layer, names) {
            if(layer.name===cfg.cutLayer || (backgroundKind(layer) && !transferRule(layer)))return;
            var relevant=!!transferRule(layer);
            var tick=new Date().getTime();
            trace("START","COLLECT_LAYER","Layer="+layer.name,false);
            var route=names.concat([layer]);
            if(relevant) for (var n=0;n<layer.pageItems.length;n++) {
                var obj=layer.pageItems[n];
                if(obj.parent!==layer || obj.typename!=="GroupItem")continue;
                var index=centerSlot(obj.geometricBounds,slots), assigned=-1;
                for (var r=0;r<roots.length;r++) if (roots[r].item===obj) {
                    if (assigned>=0) fail("Multiple jobs in one wrapper: "+obj.name);
                    assigned=roots[r].index;
                    if(index!==assigned) fail("A1 and group center map to different frames: "+obj.name);
                    roots[r].collected=true;
                }
                if (index>=0) slots[index].items.push({item:obj,route:route});
                else trace("SKIP","UNASSIGNED_OBJECT","Layer="+layer.name+" | Type="+obj.typename+" | Name="+obj.name+" | Center outside frames",true);
            }
            for (var l=0;l<layer.layers.length;l++) walk(layer.layers[l],route);
            trace("PASS","COLLECT_LAYER","Layer="+layer.name+" | Elapsed="+seconds(tick),false);
        }
        for (i=0;i<doc.layers.length;i++) walk(doc.layers[i],[]);
        for (i=0;i<roots.length;i++) if (!roots[i].collected)
            fail("A1 group not collected in transferLayers: "+roots[i].group.name);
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
    // Receiver only: remove empty-frame groups collected by center, including overhanging artwork.
    function clearEmptySlots(slots) {
        for (var s=0;s<slots.length;s++) {
            if (slots[s].used) continue;
            for (var i=slots[s].items.length-1;i>=0;i--) {
                var item=slots[s].items[i].item;
                stage("REMOVE_EMPTY_OBJECT","Slot="+(s+1)+" | Type="+item.typename+" | Name="+item.name,function(){item.remove();},false);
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
    // Slot indices always refer to the untouched source document.
    function sameSize(a,b){return Math.abs((a[2]-a[0])-(b[2]-b[0]))<=0.1 && Math.abs((a[1]-a[3])-(b[1]-b[3]))<=0.1;}
    function groupSheets(sheets) {
        sheets.sort(function(a,b) {
            var x=a.slots[0].b,y=b.slots[0].b;
            return (x[2]-x[0])-(y[2]-y[0]) ||
                (x[1]-x[3])-(y[1]-y[3]) || (a.file.fullName<b.file.fullName?-1:a.file.fullName>b.file.fullName?1:0);
        });
    }
    function planConsolidation(sheets) {
        var remaining=[], outputs=[], total=0, i,j, sequence=0;
        for (i=0;i<sheets.length;i++) {
            remaining[i]=sheets[i].used.slice(0);
            if(remaining[i].length===sheets[i].capacity) {
                outputs.push({source:i,retained:remaining[i].slice(0),moves:[],filled:remaining[i].length,sequence:0});
                remaining[i]=[];
            }
            total+=remaining[i].length;
        }
        if (!total) return outputs;
        // shortcut: mixed capacities may need extra outputs; prioritize capacity if the minimum is required.
        while(total>0) {
            var target=-1;
            for(i=0;i<sheets.length;i++) if(remaining[i].length && (target<0 || remaining[i].length>remaining[target].length)) target=i;
            if(target<0) fail("Consolidation plan lost pieces");
            var retained=remaining[target].slice(0), occupied=[], moves=[], filled=retained.length;
            for (j=0;j<retained.length;j++) occupied[j]=true;
            remaining[target]=[];
            for (j=0;j<sheets[target].capacity;j++) {
                if (occupied[j]) continue;
                var donor=-1;
                for(i=0;i<sheets.length;i++) if(remaining[i].length && sameSize(sheets[target].slots[0].b,sheets[i].slots[0].b) &&
                    (donor<0 || remaining[i].length<remaining[donor].length)) donor=i;
                if(donor<0) break;
                moves.push({source:donor,from:remaining[donor].shift(),to:j});
                occupied[j]=true;
                filled++;
            }
            outputs.push({source:target,retained:retained,moves:moves,filled:filled,sequence:++sequence});
            total-=filled;
        }
        if (total!==0) fail("Consolidation plan lost pieces");
        return outputs;
    }
    // Empty/consumed artwork is cleared first. Moving in ascending source order
    // guarantees that each destination has already been vacated.
    function compactRetained(slots,retained) {
        for (var i=0;i<retained.length;i++) {
            var index=retained[i];
            if (index===i) continue;
            var from=slots[index], to=slots[i];
            if (to.used) fail("Compaction destination is occupied: #"+(i+1));
            stage("COMPACT_SLOT","#"+(index+1)+" -> #"+(i+1),function(){
                var dx=to.b[0]-from.b[0], dy=to.b[1]-from.b[1];
                for (var j=0;j<from.items.length;j++) from.items[j].item.translate(dx,dy);
            },true);
            to.items=from.items; to.info=from.info; to.used=true;
            from.items=[]; from.info=null; from.used=false;
        }
    }
    // เริ่มงานแต่ละรอบภายใน dialog เดิม และคืนปุ่มหลังทำงานเสร็จ
    var csvHeader=["filename","slot","OID","status","update_time","kind","plan_id","source_root","source_filename","source_slot","bounds","oid_status","source_signature","mix_mode","template_source","frame_count","frame_width_cm","frame_height_cm","output_order"];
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
        if(!rows.length || rows.shift().join(",")!==csvHeader.join(",")) fail("Invalid CSV header: "+file.fsName);
        for(i=0;i<rows.length;i++) if(rows[i].length!==csvHeader.length) fail("Invalid CSV row: "+file.fsName);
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
            var current=stage("READ_STATE_CSV",store.detail.fsName,function(){return csvRead(store.detail);},false);
            if(store.expected!==undefined && csvText(current)!==store.expected) fail("CSV changed; Scan again before Mix");
            var now=timestamp(new Date()).substring(1,20);
            for(var i=0;i<rows.length;i++) {
                var same=current[i] && current[i].slice(0).join("\u0001")===rows[i].slice(0).join("\u0001");
                if(!same) rows[i][4]=now;
            }
            stage("WRITE_STATE_CSV",store.detail.fsName,function(){csvReplace(store.detail,rows);},true);
            store.expected=csvText(rows);
            if(store.view) {
                var visible=[];
                for(var r=0;r<rows.length;r++) if(rows[r][5]==="output")
                    visible.push([new File(rows[r][0]).name,rows[r][1],rows[r][2],rows[r][3],rows[r][4]]);
                stage("WRITE_DETAIL_CSV",store.view.fsName,function(){
                    csvReplace(store.view,visible,["MIX_filename","slot","OID","status","update_time"]);
                },true);
            }
            if(store.reportRoot) for(var c=0;c<frameCounts.length;c++) {
                if(!selectedCount(frameCounts[c])) continue;
                var reportRows=csvPlanReport(rows,frameCounts[c]);
                var planReport=new File(store.reportRoot.fullName+"/MiXXX_Plan-set "+frameCounts[c]+"-"+store.planId+".csv");
                stage("WRITE_PLAN_CSV",planReport.fsName,function(){
                    csvReplace(planReport,reportRows,["MIX_filename","MIX_slot","ref_filename","ref_slot","role"]);
                },true);
            }
        },true);
    }
    function csvPlanReport(rows,count) {
        var report=[];
        for(var i=0;i<rows.length;i++) {
            var r=rows[i];
            if(r[5]!=="output" || Number(r[15])!==count) continue;
            report.push([r[0],r[1],r[8],r[9],!r[8]?"Empty":r[8]===r[14]?"Receiver":"Donor"]);
        }
        return report;
    }
    function csvPlan(sheets,plan,src,dest,id) {
        var rows=[],i,j,p,s,origin,index,info;
        function add(file,slot,kind,source,sourceSlot,bounds,status,template) {
            info=source ? source.slots[sourceSlot].info : null;
            var sheet=template || source;
            rows.push([file,slot+1,info && info.oid || "",status,"",kind,id,src.fsName,
                source ? source.file.fsName : "",source ? sourceSlot+1 : "",bounds.join(";"),info ? info.status : "",
                source ? String(source.file.length)+":"+String(source.file.modified ? source.file.modified.getTime() : "") : "",
                selectionKey()+layerConfigKey(),template?template.file.fsName:"",sheet.capacity,
                ptToCm(bounds[2]-bounds[0]).toFixed(4),ptToCm(bounds[1]-bounds[3]).toFixed(4),template?i+1:""]);
        }
        for(i=0;i<sheets.length;i++) for(j=0;j<sheets[i].slots.length;j++) {
            s=sheets[i].slots[j];add(sheets[i].file.fsName,j,"source",sheets[i],j,s.b,s.used?"occupied":"empty");
        }
        for(i=0;i<plan.length;i++) {
            p=plan[i];s=sheets[p.source];
            var output=plannedFile(dest,src,s,p.sequence,id).fsName;
            for(j=0;j<s.capacity;j++) {
                origin=null;index=0;
                if(j<p.retained.length){origin=s;index=p.retained[j];}
                else for(var k=0;k<p.moves.length;k++) if(p.moves[k].to===j){origin=sheets[p.moves[k].source];index=p.moves[k].from;break;}
                add(output,j,"output",origin,index,s.slots[j].b,origin?"planned":"planned_empty",s);
            }
        }
        return rows;
    }
    function csvStatus(store,file,slot,status,lastSlot) {
        stage("UPDATE_CSV_STATUS",file.fsName+" | Status="+status,function(){
            var rows=csvRead(store.detail),found=false;
            for(var i=0;i<rows.length;i++) if(rows[i][5]==="output" && rows[i][0]===file.fsName && (slot===null || (Number(rows[i][1])>=slot+1 && Number(rows[i][1])<=(lastSlot===undefined?slot:lastSlot)+1))) {
                rows[i][3]=status+(rows[i][8]?"":"_empty");found=true;
            }
            if(!found) fail("Output missing from CSV: "+file.fsName);
            csvCommit(store,rows);
        },true);
    }
    function loadPlan(rows,src,dest,sheets) {
        var id=rows[0][6];
        var sources={}, outputs={}, taken={}, plan=[], pieces=0, i, sequence=0;
        function invalid(){fail("Invalid or completed CSV plan; Scan again");}
        if(!/^\d+$/.test(id)) invalid();
        var config=rows[0][13], layerKey=layerConfigKey();
        var savedSelection=config.substring(0,config.length-layerKey.length);
        if((savedSelection!==selectionKey() && !/^sizes:(?:all|(?:21x29\.7|14\.5x20|7x12\.5)(?:,(?:21x29\.7|14\.5x20|7x12\.5))*)$/.test(savedSelection)) || config.substring(config.length-layerKey.length)!==layerKey) invalid();
        for(i=0;i<rows.length;i++) {
            var r=rows[i];
            if(r[6]!==id || r[7]!==src.fsName || r[13]!==config) invalid();
            if(r[5]==="output") continue;
            if(r[5]!=="source" || (r[3]!=="occupied" && r[3]!=="empty")) invalid();
            var file=new File(r[0]), key="$"+file.fsName;
            if(file.fullName.indexOf(src.fullName+"/")!==0 || !/\.eps$/i.test(file.name)) invalid();
            if(sources[key]===undefined) {
                sources[key]=sheets.length;
                sheets.push({file:file,signature:r[12],occupied:[],used:[],capacity:0,bounds:r[10].split(";")});
            }
            var sheet=sheets[sources[key]];
            if(r[12]!==sheet.signature) invalid();
            if(Number(r[1])!==sheet.capacity+1) invalid();
            sheet.capacity++;
            sheet.occupied.push(r[3]==="occupied");
            if(r[3]==="occupied") {pieces++;sheet.used.push(sheet.capacity-1);}
        }
        for(i=0;i<sheets.length;i++) if(!selectedCount(sheets[i].capacity)) invalid();
        for(i=0;i<rows.length;i++) {
            r=rows[i];
            if(r[5]!=="output") continue;
            var target=sources["$"+r[14]], origin=sources["$"+r[8]], from=Number(r[9])-1;
            if(target===undefined) invalid();
            if(Number(r[15])!==sheets[target].capacity) invalid();
            var entry=outputs[target];
            if(!entry) {
                var outputSequence=sheets[target].used.length===sheets[target].capacity?0:++sequence;
                if(r[0]!==plannedFile(dest,src,sheets[target],outputSequence,id).fsName) invalid();
                entry={source:target,retained:[],moves:[],done:true,filled:0,count:0,order:plan.length+1};
                entry.sequence=outputSequence;
                entry.file=r[0];
                outputs[target]=entry;plan.push(entry);
            }
            if(Number(r[18])!==entry.order) invalid();
            if(r[0]!==entry.file) invalid();
            if(!/^(?:planned|mixing|filled|failed|verified|saved|copied)(?:_empty)?$/.test(r[3]) || /_empty$/.test(r[3])!==!r[8]) invalid();
            entry.done=entry.done && /^(?:verified|saved|copied)(?:_empty)?$/.test(r[3]);
            var slot=entry.count++;
            if(Number(r[1])!==slot+1 || slot>=sheets[target].capacity) invalid();
            if(!r[8]) continue;
            if(origin!==target && origin!==undefined && sheets[origin].used.length===sheets[origin].capacity) invalid();
            var piece=origin+"/"+from;
            if(slot!==entry.filled || origin===undefined ||
               !sheets[origin].occupied[from] || taken[piece]) invalid();
            if(!sameSize(sheets[origin].bounds,sheets[target].bounds)) invalid();
            taken[piece]=true;pieces--;entry.filled++;
            if(origin===target) {
                if(entry.moves.length || (entry.retained.length && from<=entry.retained[entry.retained.length-1])) invalid();
                entry.retained.push(from);
            } else entry.moves.push({source:origin,from:from,to:slot});
        }
        for(i=0;i<plan.length;i++) {
            var outputPlan=plan[i], template=sheets[outputPlan.source];
            if(outputPlan.count!==template.capacity) invalid();
            if(template.used.length===template.capacity && (outputPlan.moves.length || outputPlan.retained.length!==template.capacity)) invalid();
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
        var files=[], entries=store.reportRoot.getFiles();
        for(var i=0;i<entries.length;i++) if(entries[i] instanceof File &&
            (/^MiXXX_L007_(?:state|detail)\.csv(?:\.(?:tmp|bak))?$/i.test(entries[i].name) || /^MiXXX_Plan-set [632]-\d+\.csv\.(?:tmp|bak)$/i.test(entries[i].name)) &&
            (all || /\.(tmp|bak)$/i.test(entries[i].name))) files.push(entries[i]);
        return files;
    }
    function updatePlanControls() {
        if(!mixButton) return;
        var available=false;
        try {
            var src=new Folder(source.text), dest=new Folder(output.text), store={detail:new File(dest.fullName+"/MiXXX_L007_state.csv")};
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
        frameSet.enabled=false;
        autoMix.enabled=false;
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
        try {
            showStatus("Starting");
            layerConfigKey();
            if(selectionKey()==="sets:") fail("Select at least one Frame Set");
            var src=new Folder(source.text), dest=new Folder(output.text);
            if (!source.text || !output.text || !src.exists || !dest.exists) fail("Select two existing folders.");
            if (src.fsName.toLowerCase()===dest.fsName.toLowerCase()) fail("Select a separate destination.");
            var id=String(start);
            var store={detail:new File(dest.fullName+"/MiXXX_L007_state.csv"),view:new File(dest.fullName+"/MiXXX_L007_detail.csv"),reportRoot:dest,planId:id};
            var logs=childFolder(dest,"logs");
            var logPrefix=logs.fullName+"/"+(mode===3?"Scan":"Mix")+"-"+id;
            debug=new File(logPrefix+"-debug.txt");
            report=new File(logPrefix+"-master.txt");
            var header=cfg.projectName+" | Version="+cfg.version+" | Run="+id+"\nMode: "+(mode===3?"Scan":"Create EPS")+" | Frame "+selectionKey()+"\nSource: "+src.fsName+"\nDestination: "+dest.fsName;
            log(debug,header); log(report,header);
            activeDebug=debug; activeReport=report;
            app.userInteractionLevel=UserInteractionLevel.DONTDISPLAYALERTS;
            app.coordinateSystem=CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
            var sheets=[], plan, stored=[], planId=id, j, planTick;
            if(mode===3) {
                archiveFiles(planFiles(store,dest,true),dest,"new-plan");
                store.expected=csvText([]);
            } else {
                var found=stage("RECOVER_PLAN",store.detail.fsName,function(){return readResumePlan(store,src,dest);},true);
                plan=found.plan;sheets=found.sheets;stored=found.rows;
                planId=stored[0][6];store.planId=planId;
                stage("VALIDATE_PENDING_SOURCES",src.fsName,function(){validatePendingSources(plan,sheets);},true);
                var recoveryFiles=stage("FIND_RECOVERY_FILES",dest.fsName,function(){return planFiles(store,dest,false);},true);
                if(found.restore && store.detail.exists) recoveryFiles.push(new File(store.detail.fullName));
                archiveFiles(recoveryFiles,dest,"recovery",found.restore?store.detail.fsName+".bak":null);
                if(found.restore) stage("RESTORE_PLAN",store.detail.fsName,function(){
                    var backup=new File(store.detail.fullName+".bak");
                    if(store.detail.exists || !backup.rename(store.detail.name)) fail("Cannot restore plan; original .bak kept: "+backup.fsName+" | "+backup.error);
                },true);
                store.expected=csvText(stored);
                csvCommit(store,stored);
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
                    if(!selectedCount(slots.length)) {trace("SKIP","FRAME_SET",f.fsName+" | Frames="+slots.length,true);closeLast();continue;}
                    width=slots[0].b[2]-slots[0].b[0];height=slots[0].b[1]-slots[0].b[3];
                    currentStep="VALIDATE_SLOTS | "+f.fsName;
                    if (sheets.length && sheets[0].backgroundMode!==slots.backgroundMode)
                        fail("Background mode differs between source files");
                    for (j=0;j<slots.length;j++) {
                        var b=slots[j].b,w=b[2]-b[0],h=b[1]-b[3];
                        if (width===undefined) {width=w;height=h;}
                        if(!sameSize(b,slots[0].b))fail("Frames must have equal size: "+f.name);
                        (slots[j].used?used:empty).push(j);
                    }
                    record(report,id,"source",f,slots);
                    showStatus("Scan",f,used.length,slots.length);
                    closeLast();
                    total+=used.length;
                    sheets.push({file:f,used:used,empty:empty,capacity:slots.length,backgroundMode:slots.backgroundMode,slots:slots});
                    log(report,"\n"+f.fsName+"\n  Occupied: "+used.length+"\n  Empty: "+empty.length+"\n  Scan time: "+seconds(tick));
                }
                
                showStatus("Planning");
                // Fill the busiest receiver from the lightest compatible donors.
                currentStep="PLAN_CONSOLIDATION";
                planTick=new Date().getTime();
                trace("START","PLAN_CONSOLIDATION","Pieces="+total,true);
                groupSheets(sheets);
                plan=planConsolidation(sheets);
                csvCommit(store,csvPlan(sheets,plan,src,dest,planId));
            } else {
                currentStep="LOAD_CSV_PLAN";
                planTick=new Date().getTime();
                trace("START","PLAN_CONSOLIDATION","Loaded plan="+planId,true);
                // The complete mapping was validated before recovery or any EPS was opened.
                for(var p=0;p<plan.length;p++) total+=plan[p].filled;
            }
            totalKnown=true;
            var keep=plan.length, capacity=0;
            var openOrder=0;
            for (i=0;i<plan.length;i++) {
                var planned=plan[i], template=sheets[planned.source];
                capacity+=template.capacity;
                trace("INFO","OUTPUT_PLAN","Output="+(i+1)+" | "+template.file.fsName+
                    " | Retained="+planned.retained.length+" | Incoming="+planned.moves.length+
                    " | Filled="+planned.filled+"/"+template.capacity+
                    " | Action="+(template.used.length===template.capacity?"COPY_FULL":"MIX"),true);
                var plannedResult=plannedFile(dest,src,template,planned.sequence,planId);
                if(template.used.length===template.capacity) {
                    trace("INFO","COPY_PLAN",template.file.fsName+" -> "+plannedResult.fsName,true);
                    continue;
                }
                trace("INFO","OPEN_PLAN","Order="+(++openOrder)+" | Output="+(i+1)+" | Frames="+template.capacity+" | TARGET | "+template.file.fsName,true);
                var previousSource=-1;
                for(var m=0;m<planned.moves.length;m++) if(planned.moves[m].source!==previousSource) {
                    previousSource=planned.moves[m].source;
                    trace("INFO","OPEN_PLAN","Order="+(++openOrder)+" | Output="+(i+1)+" | Frames="+template.capacity+" | DONOR | "+sheets[previousSource].file.fsName,true);
                }
            }
            log(report,"\nPieces: "+total+"\nPlanned EPS files: "+keep);
            trace("PASS","PLAN_CONSOLIDATION","Planned EPS="+keep+" | Capacity="+capacity+" | Elapsed="+seconds(planTick),true);
            // เติมช่องว่างและบันทึก EPS สำเนาตามแผน
            if (mode===1 && keep) {
                for (i=0;i<keep;i++) {
                    result=null;
                    var outputTick=new Date().getTime();
                    var outputPlan=plan[i], target=sheets[outputPlan.source];
                    if(outputPlan.done) {
                        saved++;mixed+=outputPlan.filled;
                        trace("SKIP","COMPLETED_OUTPUT","Output="+(i+1)+" | Trusted CSV status; EPS not checked | Elapsed="+seconds(outputTick),true);
                        outputTick=undefined;
                        continue;
                    }
                    trace("START","OUTPUT","Output="+(i+1)+" | "+target.file.fsName,true);
                    var result=stage("PREPARE_OUTPUT_PATH",target.file.fsName,function(){return resultFile(dest,src,target,outputPlan.sequence,planId);},true);
                    if(result.exists) archiveFiles([new File(result.fullName)],dest,"retry-output-"+(i+1));
                    if(target.used.length===target.capacity) {
                        currentFile=target.file.fsName;
                        var fullSource=stage("VALIDATE_FULL_SOURCE",target.file.fsName,function(){
                            var fullSource=new File(target.file.fullName);
                            if(!fullSource.exists || String(fullSource.length)+":"+
                                String(fullSource.modified?fullSource.modified.getTime():"")!==target.signature)
                                fail("Full source changed; Scan again: "+fullSource.fsName);
                            return fullSource;
                        },true);
                        csvStatus(store,result,null,"mixing");
                        trace("SKIP","OPEN_EPS",fullSource.fsName+" | Full sheet; copy unchanged",true);
                        stage("COPY_EPS",fullSource.fsName+" -> "+result.fsName,function(){
                            if(!fullSource.copy(result.fsName) || !result.exists || result.length!==fullSource.length)
                                fail("Cannot copy EPS: "+result.fsName);
                        },true);
                        csvStatus(store,result,null,"copied");
                        outputPlan.done=true;saved++;mixed+=target.capacity;
                        width=target.bounds[2]-target.bounds[0];height=target.bounds[1]-target.bounds[3];
                        showStatus("Copied",result,target.capacity,target.capacity);
                        log(report,"Copied EPS: "+result.fsName+"\n");
                        trace("PASS","OUTPUT",result.fsName+" | Action=COPY_FULL | Elapsed="+seconds(outputTick),true);
                        outputTick=undefined;
                        continue;
                    }
                    var destDoc=read(target.file);
                    csvStatus(store,result,null,"mixing");
                    var targetSlots=stage("INSPECT_TARGET",target.file.fsName,function(){return inspect(destDoc,true,true);},true), locked=[];
                    var retainedSlots=[], emptySlots=[];
                    stage("PREPARE_TARGET_SLOTS",target.file.fsName,function(){
                        if(targetSlots.length!==target.capacity) fail("Target frame count changed; Scan again");
                        width=targetSlots[0].b[2]-targetSlots[0].b[0];height=targetSlots[0].b[1]-targetSlots[0].b[3];
                        // loadPlan requires all filled rows first; the remaining rows have no ref_filename.
                        for(j=0;j<targetSlots.length;j++) emptySlots[j]=j>=outputPlan.filled;
                        preserveEmptyFC(targetSlots,emptySlots,outputPlan.retained);
                        for (j=0;j<outputPlan.retained.length;j++) retainedSlots[outputPlan.retained[j]]=true;
                        for (j=0;j<targetSlots.length;j++) {
                            if(targetSlots[j].used!==target.occupied[j]) fail("Target occupancy changed; Scan again");
                            if (targetSlots[j].used && !retainedSlots[j]) {
                                trace("INFO","REMOVE_ALREADY_MOVED",target.file.fsName+" #"+(j+1),true);
                                stage("REMOVE_CONSUMED_SLOT",target.file.fsName+" #"+(j+1),function(){removeSourceItems(targetSlots[j]);},true);
                            }
                            targetSlots[j].used=!!retainedSlots[j];
                        }
                    },true);
                    stage("CLEAR_EMPTY_SLOTS",target.file.fsName,function(){clearEmptySlots(targetSlots);},true);
                    stage("COMPACT_RETAINED",target.file.fsName,function(){compactRetained(targetSlots,outputPlan.retained);},true);
                    stage("UNLOCK_TARGET_LAYERS",target.file.fsName,function(){unlockLayers(destDoc,locked);},true);
                    var filled=outputPlan.retained.length, activeDonor=null, inputSlots=null, donorUsed=0;
                    mixed+=filled;
                    showStatus("Mix",result,filled,targetSlots.length);
                    for (j=0;j<outputPlan.moves.length;j++) {
                        var move=outputPlan.moves[j], origin=sheets[move.source], index=move.from, slot=filled;
                        if (slot!==move.to || !targetSlots[slot] || targetSlots[slot].used)
                            fail("Destination frame differs from consolidation plan: "+result.name+" #"+(slot+1));
                        log(debug,"Transfer "+origin.file.name+" #"+(index+1)+" -> "+target.file.name+" #"+(slot+1));
                        if (activeDonor!==origin) {
                            if (activeDonor) closeLast();
                            var batchStart=slot;
                            var inputDoc=read(origin.file);
                            stage("UNLOCK_DONOR_LAYERS",origin.file.fsName,function(){unlockLayers(inputDoc,[]);},true);
                            inputSlots=stage("INSPECT_DONOR",origin.file.fsName,function(){return inspect(inputDoc,true,true);},true);
                            activeDonor=origin;
                            donorUsed=0;
                            for (var d=0;d<inputSlots.length;d++) if (inputSlots[d].used) donorUsed++;
                            showStatus("Donor",origin.file,donorUsed,inputSlots.length);
                        }
                        stage("VALIDATE_DONOR_SLOT",origin.file.fsName+" #"+(index+1),function(){
                            if(!inputSlots[index] || !inputSlots[index].used || inputSlots.backgroundMode!==targetSlots.backgroundMode)
                                fail("Donor slot or background changed; Scan again");
                            var bounds=inputSlots[index].b, destBounds=targetSlots[slot].b;
                            if(!sameSize(bounds,destBounds))
                                fail("Donor slot dimensions changed; Scan again");
                        },true);
                        stage("TRANSFER",origin.file.fsName+" #"+(index+1)+" -> "+target.file.fsName+" #"+(slot+1),function(){
                            transfer(inputSlots[index],targetSlots[slot],destDoc);
                        },true);
                        targetSlots[slot].used=true;
                        targetSlots[slot].info=inputSlots[index].info;
                        filled++;
                        mixed++;
                        donorUsed--;
                        if(j+1===outputPlan.moves.length || outputPlan.moves[j+1].source!==move.source)
                            csvStatus(store,result,batchStart,"filled",slot);
                        showStatus("Donor",origin.file,donorUsed,inputSlots.length);
                        log(report,"  "+origin.file.name+" #"+(index+1)+" -> "+target.file.name+" #"+(slot+1));
                    }
                    if (activeDonor) closeLast();
                    showStatus("Mix",result,filled,targetSlots.length);
                    if (filled!==outputPlan.filled) fail("Output differs from consolidation plan: "+target.file.name);
                    stage("RESTORE_LAYER_STATE",target.file.fsName,function(){
                        for (var lock=locked.length-1;lock>=0;lock--) {var state=locked[lock];state.layer.visible=state.visible;state.layer.locked=state.locked;}
                    },true);
                    stage("FINISH_LAYERS",target.file.fsName,function(){finishLayers(destDoc,false);},true);
                    var fillers=stage("FINALIZE_BACKGROUNDS",target.file.fsName,function(){return finalizeBackgrounds(targetSlots,emptySlots);},true);
                    log(report,"SKU filler slots: "+fillers);
                    stage("APPLY_OUTPUT_STATES",result.fsName,function(){applyOutputStates(destDoc);},true);
                    currentFile=result.fsName;
                    stage("SAVE_EPS",result.fsName,function(){destDoc.saveAs(result,new EPSSaveOptions());},true);
                    closeLast();
                    stage("CHECK_SAVED_EPS",result.fsName,function(){
                        var savedFile=new File(result.fullName);
                        if(!savedFile.exists || !(savedFile.length>0)) fail("Saved EPS missing or empty: "+result.fsName);
                    },true);
                    saved++;
                    csvStatus(store,result,null,"saved");
                    log(report,"Saved EPS: "+result.fsName+"\n");
                    trace("PASS","OUTPUT",result.fsName+" | Action=MIX | Elapsed="+seconds(outputTick),true);
                    outputTick=undefined;
                }
            }
            var summary="Pieces: "+total+" | Planned EPS: "+keep+" | Saved: "+saved+"\nElapsed: "+seconds(start);
            log(report,"PASS | PROCESSING | "+summary); log(debug,"PASS | PROCESSING | "+summary); message=summary;
            completed=true;
            if(mode===3) {resumeChoice.value=true;newChoice.value=false;}
        } catch (e) {
            if(mode===1 && outputTick!==undefined) {
                try {trace("FAIL","OUTPUT",(result?result.fsName:currentFile)+" | "+e.message+" | Elapsed="+seconds(outputTick),true);} catch(ignoredOutputLog) {}
            }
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
            var cleanupTick=new Date().getTime();
            try {trace("START","CLEANUP","OpenDocuments="+openDocs.length,true);} catch(ignoredCleanupStart) {}
            while (openDocs.length) {try {closeLast();} catch (closeError) {
                try {trace("FAIL","CLEANUP",closeError.message+" | Elapsed="+seconds(cleanupTick),true);} catch (ignored) {}
                message+="\nCleanup failed: "+closeError.message;
                completed=false;
                break;
            }}
            app.coordinateSystem=coords; app.userInteractionLevel=interaction;
            try {trace(openDocs.length?"FAIL":"PASS","CLEANUP","OpenDocuments="+openDocs.length+" | Elapsed="+seconds(cleanupTick),true);} catch(ignoredCleanupEnd) {}
            buttons.enabled = true;
            try {trace("END","RUN","Saved EPS="+saved+" | Elapsed="+seconds(start),true);} catch (ignored) {}
            activeDebug=null; activeReport=null;
            planChoices.enabled=true;
            frameSet.enabled=true;
            autoMix.enabled=true;
            updatePlanControls();
        }
        var mixNext=mode===3 && completed && autoMix.value && mixButton.enabled;
        if(mixNext) {buttons.enabled=false;planChoices.enabled=false;frameSet.enabled=false;autoMix.enabled=false;}
        showStatus(message.indexOf("Stopped:")===0 || message.indexOf("Cleanup failed:")>=0 ? "Stopped" : "Done");
        if(mixNext) {run(1);return;}
        alert(message);
    }
    updatePlanControls();
    dialog.show();
})();
