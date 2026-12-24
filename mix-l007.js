#target illustrator
// ตั้งค่าการทำงานและเวอร์ชันสคริปต์ก่อนนำไปติดตั้งในเครื่องอื่น
var GC_CONFIG = {
    projectName: "EPS MiXXX | L007",
    version: "0.1.0",
    cutLayer: "CutLine",
    minimumHeightCm: 0.6,
    // ค่าความคลาดเคลื่อน (หน่วย cm)
    toleranceCm: 1,
    rowTolerancePt: 1,
    // First matching rule wins; exact/startsWith/endsWith are case-sensitive; afterMove.opacity is optional (0..100).
    // exact = ตรงตัว
    // startsWith = ขึ้นต้นด้วย
    // endsWith = ลงท้ายด้วย
    transferLayers: 
    [
        {match:"exact", name:"Name", afterMove:{visible:true, locked:false}},
        {match:"startsWith", name:"L007", afterMove:{visible:true, locked:false}},
        {match:"startsWith", name:"FC Frame", afterMove:{visible:true, locked:false}},
        {match:"exact", name:"OID", afterMove:{visible:true, locked:false, opacity: 0}}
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
            if (folder) field.text = folder.fsName;
        };
        return field;
    }
    var source = folderRow("Source EPS"), output = folderRow("Destination");
    var choiceRow=dialog.add("group"), frameChoices=[];
    choiceRow.add("statictext",undefined,"Frame size");
    var frameSizes=[[21,29.7],[14.5,20],[7,12.5]];
    for(var c=0;c<3;c++) {var box=choiceRow.add("checkbox",undefined,[2,3,6][c]+" frames ("+frameSizes[c][0]+" x "+frameSizes[c][1]+" cm)");box.value=true;frameChoices.push(box);}
    function selectionKey(){var a=[];for(var i=0;i<3;i++)if(frameChoices[i].value)a.push(frameSizes[i].join("x"));return "sizes:"+a.join(",");}
    function selectedSize(b){
        for(var i=0;i<3;i++) if(frameChoices[i].value && sameSize(b,[0,cmToPt(frameSizes[i][1]),cmToPt(frameSizes[i][0]),0])) return true;
        return false;
    }
    var buttons = dialog.add("group");
    buttons.add("button", undefined, "Scan").onClick = function () { run(3); };
    buttons.add("button", undefined, "Start [ Mix ]").onClick = function () { run(1); };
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
        return key;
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
    function outputFile(root, sourceFolder, file, sequence) {
        var relative=file.fullName.substring(sourceFolder.fullName.length+1);
        {
            var slash=relative.lastIndexOf("/"), name=relative.substring(slash+1);
            var prefix=name.match(/^(.*?\bL007)(?=[-_.]|$)/i);
            if (!prefix) fail("Filename must contain L007: "+file.name);
            relative=relative.substring(0,slash+1)+prefix[1]+"-Mix-"+pad(sequence)+".eps";
        }
        return new File(root.fullName+"/"+relative);
    }
    function resultFile(root, sourceFolder, file, sequence) {
        var relative = file.fullName.substring(sourceFolder.fullName.length+1);
        var parts = relative.split("/"), parent = root;
        for (var i=0;i<parts.length-1;i++) parent=childFolder(parent,parts[i]);
        return outputFile(root,sourceFolder,file,sequence);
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
    function oidLayerValues(doc,slots) {
        var values=[];
        for(var i=0;i<doc.textFrames.length;i++) {
            var tf=doc.textFrames[i], found=false;
            for(var p=tf.parent;p && p.typename!=="Document";p=p.parent)
                if(p.typename==="Layer" && p.name==="OID") {found=true;break;}
            if(!found) continue;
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
    function inside(item,container) {
        for (var p=item;p && p.typename!=="Document";p=p.parent)
            if (p===container) return true;
        return false;
    }
    function identify(doc,slots,skipOID) {
        var works=[], available=[], i, j, tf, group, work, container=nameLayer(doc);
        if (!container) fail("Missing Name layer");
        var layerOIDs=skipOID?[]:oidLayerValues(doc,slots);
        for(i=0;i<slots.length;i++) available.push(i);
        for (i=0;i<doc.textFrames.length;i++) {
            tf=doc.textFrames[i];
            if(!/(^|[-_])A1$/i.test(tf.name) || !tf.contents.replace(/^\s+|\s+$/g,"")) continue;
            if (!inside(tf,container)) continue;
            group=workGroup(tf);
            if (!group) continue;
            for (j=0;j<works.length && works[j].group!==group;j++) {}
            if (j===works.length) works.push({group:group,texts:[],anchor:tf});
        }
        if(!skipOID) for(i=0;i<doc.textFrames.length;i++) {
            tf=doc.textFrames[i];
            if(!inside(tf,container)) continue;
            group=workGroup(tf);
            for(j=0;j<works.length;j++) if(works[j].group===group) {works[j].texts.push(tf);break;}
        }
        var roots=[];
        for (i=0;i<works.length;i++) {
            work=works[i];
            if (!work.anchor) continue;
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
            trace("PASS","MAP_A1","Group="+work.group.name+" | Slot="+(index+1)+" | Occupied="+slots[index].used,false);
            var root=work.group;
            while (root.parent.typename==="GroupItem") root=root.parent;
            roots.push({item:root,index:index,group:work.group});
        }
        return roots;
    }
    // String escaping helper retained for compatibility.
    function quote(s) {
        return '"'+String(s).replace(/["\\\x00-\x1f]/g,function(c){
            return "\\u"+("0000"+c.charCodeAt(0).toString(16)).slice(-4);
        })+'"';
    }
    function recordFrames(file,event,result,slots,occupied,slotIndex) {
        var line='{"event":'+quote(event)+',"output":'+quote(result.fsName)+
            ',"occupied":'+occupied+',"empty":'+(slots.length-occupied)+',"capacity":'+slots.length;
        if (event==="layout" || event==="verified") {
            var frames=[];
            for (var i=0;i<slots.length;i++)
                frames.push('{"slot":'+(i+1)+',"boundsPt":['+slots[i].b.join(",")+'],"used":'+slots[i].used+'}');
            line+=',"frames":['+frames.join(",")+']';
        } else if (event==="filled") {
            line+=',"slot":'+(slotIndex+1)+',"used":true';
        }
        var previous=currentStep;
        currentStep="WRITE_FRAME_DATA | "+result.fsName;
        writeLines(file,[line+'}']);
        currentStep=previous;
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
    function finalizeBackgrounds(slots){
        var blanks=0;for(var i=0;i<slots.length;i++)if(!slots[i].used)blanks++;
        if(blanks){
            if(!slots.skuLayers.length)fail("No lower L00 SKU layer for empty frames");
            for(var j=0;j<slots.skuLayers.length;j++){
                var l=slots.skuLayers[j];
                for(var p=l;p && p.typename!=="Document";p=p.parent)
                    if(p.locked || (p!==l && !p.visible))fail("Hidden or locked SKU parent: "+l.name);
                l.visible=true;
            }
        }
        return blanks;
    }
    function inspect(doc,collect,skipOID) {
        prepareLayers(doc);
        trace("START","COLLECT_FRAMES","CutLayer="+cfg.cutLayer,false);
        trace("INFO","COLLECT_FRAMES","Read=closed,pathPoints.length,geometricBounds,area | BoundsPt=left,top,right,bottom | MinimumHeightCm="+cfg.minimumHeightCm+" | ToleranceCm="+cfg.toleranceCm+" | RowTolerancePt="+cfg.rowTolerancePt,false);
        var slots=[], i;
        for (i=0;i<doc.pathItems.length;i++) {
            var path=doc.pathItems[i];
            if (!onCut(path)) continue;
            if (!rectangle(path)) {
                trace("INFO","CUTLINE_PATH","Path="+(i+1)+" | Name="+path.name+" | Skipped=not rectangle",false);
                continue;
            }
            var b=path.geometricBounds;
            var accepted=b[1]-b[3]>cmToPt(cfg.minimumHeightCm)+0.000001;
            trace("INFO","CUTLINE_PATH","Path="+(i+1)+" | Name="+path.name+" | BoundsPt="+b.join(",")+" | WidthCm="+ptToCm(b[2]-b[0]).toFixed(4)+" | HeightCm="+ptToCm(b[1]-b[3]).toFixed(4)+" | Accepted="+accepted,false);
            if (accepted) slots.push({b:b,used:false,items:[]});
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
        stage("MAP_BACKGROUNDS","Frames="+slots.length,function(){backgrounds(doc,slots,collect);},false);
        if (!collect) return slots;
        // ไล่เลเยอร์และเลเยอร์ย่อยเพื่อรวบรวมวัตถุของแต่ละช่องพร้อมเส้นทางเลเยอร์
        function walk(layer, names) {
            if(layer.name===cfg.cutLayer || (backgroundKind(layer) && !transferRule(layer)))return;
            var relevant=!!transferRule(layer);
            var tick=new Date().getTime();
            trace("START","COLLECT_LAYER","Layer="+layer.name,false);
            var route=names.concat([layer]);
            for (var n=0;n<layer.pageItems.length;n++) {
                var obj=layer.pageItems[n];
                if(obj.parent!==layer || !relevant)continue;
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
                
                if (index>=0) slots[index].items.push({item:obj,route:route});
                else for (var k=0;k<slots.length;k++) if (overlaps(bounds,slots[k].b)) fail("Artwork crosses slot boundary in " + layer.name+boundaryDetails(obj,bounds,slots[k].b,k));
            }
            for (var l=0;l<layer.layers.length;l++) walk(layer.layers[l],route);
            trace("PASS","COLLECT_LAYER","Layer="+layer.name+" | Elapsed="+seconds(tick),false);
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
    // prepareLayers เปิด/ปลดล็อกวัตถุที่เลือกแล้ว ลบรายการในช่องว่างทั้งกลุ่ม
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
    // Consume later files in source-path order, including files that later become outputs.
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
        var remaining=[], outputs=[], total=0, i,j;
        for (i=0;i<sheets.length;i++) {
            remaining[i]=sheets[i].used.slice(0);
            total+=remaining[i].length;
        }
        if (!total) return outputs;
        for (i=0;i<sheets.length && total>0;i++) {
            if (i>0 && !remaining[i].length) continue;
            var retained=remaining[i].slice(0), occupied=[], moves=[], filled=retained.length, donor=i+1;
            for (j=0;j<retained.length;j++) occupied[j]=true;
            remaining[i]=[];
            for (j=0;j<sheets[i].capacity;j++) {
                if (occupied[j]) continue;
                while(donor<sheets.length && (!remaining[donor].length || !sameSize(sheets[i].slots[0].b,sheets[donor].slots[0].b)))donor++;
                if (donor===sheets.length) break;
                moves.push({source:donor,from:remaining[donor].shift(),to:j});
                occupied[j]=true;
                filled++;
            }
            outputs.push({source:i,retained:retained,moves:moves,filled:filled});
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
    function csvText(rows) {
        var lines=[csvHeader.join(",")];
        for (var i=0;i<rows.length;i++) {
            var cells=[];
            for (var j=0;j<csvHeader.length;j++) cells.push('"'+String(rows[i][j]).replace(/"/g,'""')+'"');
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
    function csvReplace(file,rows) {
        file=new File(file.fullName);
        var temp=new File(file.fullName+".tmp"), backup=new File(file.fullName+".bak"), name=file.name;
        if(temp.exists || backup.exists) fail("CSV recovery required: "+file.fsName+" (.tmp/.bak)");
        temp.encoding="UTF-8";
        if(!temp.open("w")) fail("Cannot write "+temp.fsName);
        try {if(!temp.write(csvText(rows))) fail("Cannot write "+temp.fsName);} finally {temp.close();}
        var existed=file.exists;
        if(existed && !file.rename(name+".bak")) fail("Cannot back up CSV: "+name);
        if(!temp.rename(name)) {
            if(existed && !backup.rename(name)) fail("CSV recovery required: "+backup.fsName);
            fail("Cannot replace CSV: "+name);
        }
        if(existed && !backup.remove()) fail("Cannot remove CSV backup: "+backup.fsName);
    }
    // History is a write-ahead snapshot; detail is authoritative after an interrupted write.
    function csvCommit(store,rows) {
        var current=csvRead(store.detail), history=csvRead(store.history);
        if(current.length && !store.history.exists) fail("Missing MiXXX_L007_history.csv; restore history before continuing");
        if(store.expected!==undefined && csvText(current)!==store.expected) fail("CSV changed; Scan again before Mix");
        var now=timestamp(new Date()).substring(1,20);
        for(var i=0;i<rows.length;i++) {
            var same=current[i] && current[i].slice(0).join("\u0001")===rows[i].slice(0).join("\u0001");
            if(!same) rows[i][4]=now;
        }
        csvReplace(store.history,history.concat(rows));
        csvReplace(store.detail,rows);
        store.expected=csvText(rows);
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
        var root={fullName:dest.fullName+"/EPS-MiXXX-"+id};
        for(i=0;i<plan.length;i++) {
            p=plan[i];s=sheets[p.source];
            var output=outputFile(root,src,s.file,i+1).fsName;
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
        var rows=csvRead(store.detail),found=false;
        for(var i=0;i<rows.length;i++) if(rows[i][5]==="output" && rows[i][0]===file.fsName && (slot===null || (Number(rows[i][1])>=slot+1 && Number(rows[i][1])<=(lastSlot===undefined?slot:lastSlot)+1))) {
            rows[i][3]=status+(rows[i][8]?"":"_empty");found=true;
        }
        if(!found) fail("Output missing from CSV: "+file.fsName);
        csvCommit(store,rows);
    }
    function loadPlan(rows,src,dest,sheets) {
        var id=rows[0][6], root={fullName:dest.fullName+"/EPS-MiXXX-"+id};
        var sources={}, outputs={}, taken={}, plan=[], pieces=0, i;
        function invalid(){fail("Invalid or completed CSV plan; Scan again");}
        if(!/^\d+$/.test(id)) invalid();
        for(i=0;i<rows.length;i++) {
            var r=rows[i];
            if(r[6]!==id || r[7]!==src.fsName || r[13]!==selectionKey()+layerConfigKey()) invalid();
            if(r[5]==="output") continue;
            if(r[5]!=="source" || (r[3]!=="occupied" && r[3]!=="empty")) invalid();
            var file=new File(r[0]), key="$"+file.fsName;
            if(file.fullName.indexOf(src.fullName+"/")!==0 || !/\.eps$/i.test(file.name)) invalid();
            if(sources[key]===undefined) {
                sources[key]=sheets.length;
                sheets.push({file:file,occupied:[],capacity:0,bounds:r[10].split(";")});
            }
            var sheet=sheets[sources[key]];
            if(Number(r[1])!==sheet.capacity+1) invalid();
            sheet.capacity++;
            sheet.occupied.push(r[3]==="occupied");
            if(r[3]==="occupied") pieces++;
        }
        for(i=0;i<sheets.length;i++) if(!selectedSize(sheets[i].bounds)) invalid();
        for(i=0;i<rows.length;i++) {
            r=rows[i];
            if(r[5]!=="output") continue;
            var target=sources["$"+r[14]], origin=sources["$"+r[8]], from=Number(r[9])-1;
            if(target===undefined) invalid();
            if(Number(r[15])!==sheets[target].capacity) invalid();
            var entry=outputs[target];
            if(!entry) {
                if(r[0]!==outputFile(root,src,sheets[target].file,plan.length+1).fsName) invalid();
                entry={source:target,retained:[],moves:[],filled:0,count:0,order:plan.length+1};
                entry.file=r[0];
                outputs[target]=entry;plan.push(entry);
            }
            if(Number(r[18])!==entry.order) invalid();
            if(r[0]!==entry.file) invalid();
            var slot=entry.count++;
            if(Number(r[1])!==slot+1 || slot>=sheets[target].capacity) invalid();
            if(!r[8]) {if(r[3]!=="planned_empty") invalid();continue;}
            var piece=origin+"/"+from;
            if(r[3]!=="planned" || slot!==entry.filled || origin===undefined ||
               !sheets[origin].occupied[from] || taken[piece]) invalid();
            if(!sameSize(sheets[origin].bounds,sheets[target].bounds)) invalid();
            taken[piece]=true;pieces--;entry.filled++;
            if(origin===target) {
                if(entry.moves.length || (entry.retained.length && from<=entry.retained[entry.retained.length-1])) invalid();
                entry.retained.push(from);
            } else entry.moves.push({source:origin,from:from,to:slot});
        }
        for(i=0;i<plan.length;i++) if(plan[i].count!==sheets[plan[i].source].capacity) invalid();
        if(pieces!==0) invalid();
        return plan;
    }
    function run(mode) {
        buttons.enabled = false;
        choiceRow.enabled = false;
        var start=new Date().getTime(), debug, report, openDocs=[], saved=0, message="";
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
            if(selectionKey()==="sizes:")fail("Select at least one frame size");
            var src=new Folder(source.text), dest=new Folder(output.text);
            if (!source.text || !output.text || !src.exists || !dest.exists) fail("Select two existing folders.");
            if (src.fsName.toLowerCase()===dest.fsName.toLowerCase()) fail("Select a separate destination.");
            var store={detail:new File(dest.fullName+"/MiXXX_L007_detail.csv"),history:new File(dest.fullName+"/MiXXX_L007_history.csv")};
            var stored=csvRead(store.detail);
            if(mode===1 && !stored.length) fail("Scan first to create MiXXX_L007_detail.csv");
            if(stored.length && !store.history.exists) fail("Missing MiXXX_L007_history.csv; restore history before continuing");
            csvRead(store.history);
            store.expected=csvText(stored);
            var id=String(start);
            var logs=childFolder(dest,"logs");
            debug=new File(logs.fullName+"/MiXXX"+id+"-debug.txt");
            report=new File(logs.fullName+"/MiXXX"+id+"-Master log.txt");
            var header=cfg.projectName+" | Version="+cfg.version+" | Run="+id+"\nMode: "+(mode===3?"Scan":"Create EPS")+" | Mix: "+selectionKey()+"\nSource: "+src.fsName+"\nDestination: "+dest.fsName;
            log(debug,header); log(report,header);
            activeDebug=debug; activeReport=report;
            app.userInteractionLevel=UserInteractionLevel.DONTDISPLAYALERTS;
            app.coordinateSystem=CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
            var sheets=[], plan, planId=mode===3?id:stored[0][6], j;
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
                    if(!selectedSize(slots[0].b)){closeLast();continue;}
                    width=slots[0].b[2]-slots[0].b[0];height=slots[0].b[1]-slots[0].b[3];
                    currentStep="VALIDATE_SLOTS | "+f.fsName;
                    if (sheets.length && sheets[0].backgroundMode!==slots.backgroundMode)
                        fail("Background mode differs between source files");
                    for (j=0;j<slots.length;j++) {
                        var b=slots[j].b,w=b[2]-b[0],h=b[1]-b[3];
                        if (width===undefined) {width=w;height=h;}
                        if(!sameSize(b,slots[0].b) || Math.abs(b[1]-slots[0].b[1])>cfg.rowTolerancePt)fail("Frames must have equal size in one row: "+f.name);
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
                // Keep source-path order and fill each output before starting the next.
                currentStep="PLAN_CONSOLIDATION";
                trace("START","PLAN_CONSOLIDATION","Pieces="+total,true);
                groupSheets(sheets);
                plan=planConsolidation(sheets);
                csvCommit(store,csvPlan(sheets,plan,src,dest,planId));
            } else {
                currentStep="LOAD_CSV_PLAN";
                plan=loadPlan(stored,src,dest,sheets);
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
                    " | Filled="+planned.filled+"/"+template.capacity,true);
                trace("INFO","OPEN_PLAN","Order="+(++openOrder)+" | Output="+(i+1)+" | Frames="+template.capacity+" | TARGET | "+template.file.fsName,true);
                var previousSource=-1;
                for(var m=0;m<planned.moves.length;m++) if(planned.moves[m].source!==previousSource) {
                    previousSource=planned.moves[m].source;
                    trace("INFO","OPEN_PLAN","Order="+(++openOrder)+" | Output="+(i+1)+" | Frames="+template.capacity+" | DONOR | "+sheets[previousSource].file.fsName,true);
                }
                trace("INFO","OPEN_PLAN","Order="+(++openOrder)+" | Output="+(i+1)+" | VERIFY | "+outputFile({fullName:dest.fullName+"/EPS-MiXXX-"+planId},src,template.file,i+1).fsName,true);
            }
            log(report,"\nPieces: "+total+"\nPlanned EPS files: "+keep);
            trace("PASS","PLAN_CONSOLIDATION","Planned EPS="+keep+" | Capacity="+capacity,true);
            // เติมช่องว่าง บันทึก EPS สำเนา แล้วเปิดกลับมาตรวจจำนวนช่องและชิ้นงาน
            if (mode===1 && keep) {
                var runFolder=childFolder(dest,"EPS-MiXXX-"+planId);
                var frameFile=new File(runFolder.fullName+"/Frame Data.jsonl");
                for (i=0;i<keep;i++) {
                    result=null;
                    var outputPlan=plan[i], target=sheets[outputPlan.source], destDoc=read(target.file);
                    var result=resultFile(runFolder,src,target.file,i+1);
                    if(result.exists) fail("Output already exists; Scan again: "+result.fsName);
                    csvStatus(store,result,null,"mixing");
                    var targetSlots=stage("INSPECT_TARGET",target.file.fsName,function(){return inspect(destDoc,true,true);},true), locked=[];
                    if(targetSlots.length!==target.capacity) fail("Target frame count changed; Scan again");
                    width=targetSlots[0].b[2]-targetSlots[0].b[0];height=targetSlots[0].b[1]-targetSlots[0].b[3];
                    var retainedSlots=[];
                    for (j=0;j<outputPlan.retained.length;j++) retainedSlots[outputPlan.retained[j]]=true;
                    for (j=0;j<targetSlots.length;j++) {
                        if(targetSlots[j].used!==target.occupied[j]) fail("Target occupancy changed; Scan again");
                        if (targetSlots[j].used && !retainedSlots[j]) {
                            trace("INFO","REMOVE_ALREADY_MOVED",target.file.fsName+" #"+(j+1),true);
                            stage("REMOVE_CONSUMED_SLOT",target.file.fsName+" #"+(j+1),function(){removeSourceItems(targetSlots[j]);},true);
                        }
                        targetSlots[j].used=!!retainedSlots[j];
                    }
                    stage("CLEAR_EMPTY_SLOTS",target.file.fsName,function(){clearEmptySlots(targetSlots);},true);
                    stage("VERIFY_CLEARED_SLOTS",target.file.fsName,function(){
                        var cleared=inspect(destDoc,false,true);
                        if(cleared.length!==targetSlots.length) fail("Frame count changed while clearing target");
                        for(var c=0;c<cleared.length;c++) if(cleared[c].used!==!!retainedSlots[c])
                            fail("Target slot not cleared as planned: #"+(c+1));
                    },true);
                    stage("COMPACT_RETAINED",target.file.fsName,function(){compactRetained(targetSlots,outputPlan.retained);},true);
                    unlockLayers(destDoc,locked);
                    var filled=outputPlan.retained.length, activeDonor=null, inputSlots=null, donorUsed=0;
                    mixed+=filled;
                    recordFrames(frameFile,"layout",result,targetSlots,filled);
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
                            unlockLayers(inputDoc,[]);
                            inputSlots=stage("INSPECT_DONOR",origin.file.fsName,function(){return inspect(inputDoc,true,true);},true);
                            activeDonor=origin;
                            donorUsed=0;
                            for (var d=0;d<inputSlots.length;d++) if (inputSlots[d].used) donorUsed++;
                            showStatus("Donor",origin.file,donorUsed,inputSlots.length);
                        }
                        if(!inputSlots[index] || !inputSlots[index].used || inputSlots.backgroundMode!==targetSlots.backgroundMode)
                            fail("Donor slot or background changed; Scan again");
                        var bounds=inputSlots[index].b, destBounds=targetSlots[slot].b;
                        if(!sameSize(bounds,destBounds))
                            fail("Donor slot dimensions changed; Scan again");
                        stage("TRANSFER",origin.file.fsName+" #"+(index+1)+" -> "+target.file.fsName+" #"+(slot+1),function(){
                            transfer(inputSlots[index],targetSlots[slot],destDoc);
                        },true);
                        targetSlots[slot].used=true;
                        targetSlots[slot].info=inputSlots[index].info;
                        filled++;
                        mixed++;
                        donorUsed--;
                        recordFrames(frameFile,"filled",result,targetSlots,filled,slot);
                        if(j+1===outputPlan.moves.length || outputPlan.moves[j+1].source!==move.source)
                            csvStatus(store,result,batchStart,"filled",slot);
                        showStatus("Donor",origin.file,donorUsed,inputSlots.length);
                        log(report,"  "+origin.file.name+" #"+(index+1)+" -> "+target.file.name+" #"+(slot+1));
                    }
                    if (activeDonor) closeLast();
                    showStatus("Mix",result,filled,targetSlots.length);
                    if (filled!==outputPlan.filled) fail("Output differs from consolidation plan: "+target.file.name);
                    var fillers=stage("FINALIZE_BACKGROUNDS",target.file.fsName,function(){return finalizeBackgrounds(targetSlots);},true);
                    log(report,"SKU filler slots: "+fillers);
                    for (var lock=locked.length-1;lock>=0;lock--) {var state=locked[lock];state.layer.visible=state.visible;state.layer.locked=state.locked;}
                    finishLayers(destDoc,false);
                    currentFile=result.fsName;
                    stage("SAVE_EPS",result.fsName,function(){destDoc.saveAs(result,new EPSSaveOptions());},true);
                    closeLast();
                    var verifyDoc=read(result);
                    finishLayers(verifyDoc,true);
                    var verified=stage("INSPECT_OUTPUT",result.fsName,function(){return inspect(verifyDoc,true,true);},true), count=0;
                    currentStep="VERIFY_OUTPUT | "+result.fsName;
                    trace("START","VERIFY_OUTPUT",result.fsName,true);
                    if (verified.backgroundMode!==targetSlots.backgroundMode)
                        fail("Output background profile mismatch: "+result.name);
                    for (j=0;j<verified.length;j++) if (verified[j].used) count++;
                    if(count<verified.length){
                        if(!verified.skuLayers.length)fail("Missing SKU layer after save");
                        for(var sk=0;sk<verified.skuLayers.length;sk++)if(!editable(verified.skuLayers[sk]))fail("SKU layer hidden after save");
                    }
                    showStatus("Verify",result,count,verified.length);
                    if (count!==filled || verified.length!==target.capacity) fail("Output verification failed: "+result.name);
                    for (j=0;j<verified.length;j++) {
                        var expected=targetSlots[j], actual=verified[j];
                        if (actual.used!==expected.used)
                            fail("Output slot mismatch: "+result.name+" #"+(j+1));
                        if(!actual.used && actual.items.length)fail("Artwork remains in empty frame");
                    }
                    trace("PASS","VERIFY_OUTPUT",result.fsName+" | Pieces="+count,true);
                    closeLast(); saved++;
                    recordFrames(frameFile,"verified",result,verified,count);
                    csvStatus(store,result,null,"verified");
                    log(report,"Verified EPS: "+result.fsName+"\n");
                }
            }
            var summary="Pieces: "+total+" | Planned EPS: "+keep+" | Saved: "+saved+"\nElapsed: "+seconds(start);
            log(report,"PASS | PROCESSING | "+summary); log(debug,"PASS | PROCESSING | "+summary); message=summary;
        } catch (e) {
            if(mode===1 && store && result) {
                try {csvStatus(store,result,null,"failed");} catch(csvError) {
                    try {if(debug) log(debug,"CSV failure status: "+csvError.message);} catch(ignored) {}
                }
            }
            var error="Stopped: "+e.message+"\n\nStep: "+currentStep+"\n\nFile: "+currentFile+"\n\nVerified EPS: "+saved+"\nElapsed: "+seconds(start);
            try {if (debug) log(debug,"FAIL | RUN | "+error+"\nLine: "+e.line); if (report) log(report,"FAIL | RUN | "+error);} catch (logError) {error+="\n"+logError.message;}
            message=error;
        } finally {
            // ปิดเอกสารที่สคริปต์เปิดและคืนค่าการทำงานของ Illustrator
            while (openDocs.length) {try {closeLast();} catch (closeError) {
                try {trace("FAIL","CLEANUP",closeError.message,true);} catch (ignored) {}
                message+="\nCleanup failed: "+closeError.message;
                break;
            }}
            app.coordinateSystem=coords; app.userInteractionLevel=interaction;
            buttons.enabled = true;
            choiceRow.enabled = true;
            try {trace("END","RUN","Verified EPS="+saved+" | Elapsed="+seconds(start),true);} catch (ignored) {}
            activeDebug=null; activeReport=null;
        }
        showStatus(message.indexOf("Stopped:")===0 || message.indexOf("Cleanup failed:")>=0 ? "Stopped" : "Done");
        alert(message);
    }
    dialog.show();
})();
