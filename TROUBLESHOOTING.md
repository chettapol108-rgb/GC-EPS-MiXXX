# บันทึกปัญหาและวิธีแก้

## ISSUE-NORMAL-LAYER-CONFIG — Normal เปลี่ยนกฎเลือกเลเยอร์/A1 และเลิก workflow BG

- วันที่ 2026-12-24; สถานะ: `รอยืนยันผล`
- อาการ/เงื่อนไขเดิม: Normal หยุดจาก A1 นอกช่องหรือกฎพื้นหลัง และข้ามวัตถุที่ซ่อน/ล็อก; ผู้ใช้ขอเลือกเลเยอร์จาก config และไม่ตรวจ hidden/locked ซ้ำ
- สาเหตุยืนยันจากโค้ด: identify บังคับ Name/N-number และตรวจทุกกรอบ; inspect เรียก backgrounds และ walk กรองสถานะ; clear ใช้ protectedContents; run มี BG guards/finalize/verify
- วิธีที่ใช้จริง: transferLayers/prepareLayers/layerFor/finishLayers จากรูปแบบ L007, default Name/Artwork/FC Frame/OID ตามผู้ใช้เลือก; identify หา A1 มีข้อความใน selected layers ย้อนหา N-prefix Group จับจุดกลางกับกรอบที่เหลือแล้ว splice; unmatched ข้ามทั้ง root พร้อม log ไม่ error; ถอด background stages/guards และ protectedContents
- ข้อจำกัด: unmatched รวม A1 นอกช่องและ duplicate ที่กรอบถูกใช้แล้ว จึงไม่นับ/ไม่ย้ายกลุ่มนั้นและอาจคงอยู่ใน template; งานทั่วไปยังตรวจ artwork/wrapper คาบช่อง; selected layers เปิด ancestors และ descendants ด้วย; BG ใน selected layer เป็น artwork ทั่วไป
- CSV เพิ่ม layer_config เพื่อป้องกัน Mix ด้วยแผนคนละกฎ; ใช้ Destination ใหม่หรือเก็บ MiXXX_detail.csv/MiXXX_history.csv คู่เดิมออกก่อน Scan ใหม่ (Scan อ่าน header เดิมก่อนเขียนจึงทับ schema เก่าไม่ได้); เปลี่ยน config แล้วต้อง Scan ใหม่
- ไฟล์/จุดเข้า: mix-normal.js — layerConfigKey, identify, inspect/walk, clearEmptySlots, layerFor, run/finishLayers, csvPlan/loadPlan; tests/normal-tests.js; tests/a1-dev-tests.js เปลี่ยนทางเข้า --csv-mix เท่านั้น
- หลักฐาน: node tests/a1-dev-tests.js --csv-mix ผ่าน 39 checks รวม Node VM syntax, A1 unmatched/available-only/N-prefix, selected hidden objects, optional names, inheritance/CutLine, opacity/state, Scan→Mix/partial donor/compaction, CSV mismatch, open error/failed consumed removal และ cleanup
- แนวทางเดิมที่ใช้ต่อไม่ได้: BG assertions ในชุด CSV Mix เดิมอิง workflow ที่เลิกใช้แล้ว จึงให้ --csv-mix เรียกชุด Normal ใหม่ ไม่ปรับ tolerance เพื่อให้ผ่าน; สคริปต์แก้ไฟล์รอบแรกเรียก Python ไม่ได้และ pipe ภาษาไทยเสีย encoding จึงไม่เขียนไฟล์ ใช้ Node กับ ASCII markers แล้วสำเร็จ
- ยังไม่ทดสอบ Illustrator/EPS จริงหรือวัดเวลา; ตรวจ output จริงโดยเฉพาะ unmatched A1 และ selected layers ก่อนใช้งานจริง; ไม่แก้ mix-l007.js หรือ CSV/EPS ของผู้ใช้

## ISSUE-L007-OID-LAYER-FIRST — OID layer ไม่ถูกใช้เป็นแหล่งรหัส

- สถานะ: `รอยืนยันผล`
- สาเหตุยืนยัน: identify ส่งเฉพาะข้อความกลุ่ม N ภายใน Name ให้ resolveOID; config OID เดิมเลือกย้าย object อย่างเดียว
- แก้จริง: oidLayerValues อ่าน TextFrame ใต้ layer ชื่อตรง OID (case-sensitive รวมกลุ่ม/เลเยอร์ย่อย) จับจุดกลางเข้าช่องด้วยกติกาขอบเดียวกับ A1; identify ใช้ก่อน Name text→Barcode; status oid_layer, validOID เดิมและศูนย์นำหน้าคงไว้
- แหล่ง OID ไม่มี/ไม่มีค่าผ่าน validation จึง fallback; ค่าต่างกันในช่องเดียว conflict ไม่เลือกค่าใด; read error เก็บสถานะ; นอกช่องข้าม; used ยังอิง Name A1 ไม่ใช้ OID นับงาน; Mix skipOID เดิม ต้อง Scan ใหม่เพื่อได้ข้อมูลใหม่
- หลักฐาน: unit 14 assertions ผ่าน (priority, leading zero, fallback text/Barcode, duplicates/conflict, case, second slot, nested, outside, blank, read error, skipOID); Scan→Mix/CSV/cleanup 4 assertions ผ่าน; รอบแรก mock TextFrame ไม่ implement duplicate ทำให้ integration หยุด จึงเปลี่ยน fixture OID ให้อยู่ Group ที่ mock ย้ายได้แล้วผ่าน ไม่แก้ transfer จริง; ยังไม่ทดสอบ Illustrator/EPS จริง
- Self-check (PowerShell จาก root):

```powershell
@'
const fs=require('fs'),vm=require('vm'),assert=require('assert');
function Window(){this.add=function(){return new Window();};}
let c={Window};vm.createContext(c);vm.runInContext(fs.readFileSync('mix-l007.js','utf8').replace(/^#target[^\r\n]*/,'').replace('    dialog.show();','api=oidLayerValues;'),c);
let d={typename:'Document',textFrames:[]},l={typename:'Layer',name:'OID',parent:d};
let t={parent:l,contents:' 00123456789012 ',geometricBounds:[10,90,70,70]};d.textFrames.push(t);let slots=[{b:[0,100,100,0]}];
assert.equal(c.api(d,slots)[0].oid,'00123456789012');assert.equal(c.api(d,slots)[0].status,'oid_layer');
d.textFrames.push({parent:l,contents:'00999999999999',geometricBounds:[10,80,70,60]});assert.equal(c.api(d,slots)[0].status,'conflict');
l.name='oid';assert.equal(c.api(d,slots)[0],undefined);
console.log('PASS 4 OID layer assertions; syntax passed');
'@ | node
```

## ISSUE-L007-LAYER-OPACITY — ตั้งความทึบหลังรวมจาก config

- สถานะ: `รอยืนยันผล`
- สาเหตุ: finishLayers เดิมใช้เฉพาะ visible/locked; layerFor คัดลอก opacity ตอนได้สร้าง layer ใหม่ แต่กำหนดค่าผลลัพธ์จาก config ไม่ได้
- เพิ่ม afterMove.opacity ทางเลือก 0–100 ใน finishLayers/layerConfigKey: validate finite number, คงเดิมเมื่อไม่ระบุ, ตั้งก่อนล็อก, verify หลัง reopen ภายใน 0.01 และใส่ signature ในแผนเมื่อระบุ; เปลี่ยนแล้ว Scan ใหม่
- matcher ไม่มีข้อบังคับว่าทุกกฎต้องพบ layer; Name ยังต้องมีเพื่อ identify และ SKU ต้องมีหาก output เหลือช่องว่างตาม workflow เดิม
- หลักฐาน: Node syntax/13 assertions + missing-layer no-op ผ่าน (omitted, 0, 45.5, 100, invalid, mismatch, signature) ยังไม่ทดสอบ Illustrator/EPS จริง ไม่มีแนวทางที่ลองแล้วล้มเหลว
- Self-check (PowerShell จาก root):

```powershell
@'
const fs=require('fs'),vm=require('vm'),assert=require('assert');
function Window(){this.add=function(){return new Window();};}
let c={Window};vm.createContext(c);vm.runInContext(fs.readFileSync('mix-l007.js','utf8').replace(/^#target[^\r\n]*/,'').replace('    dialog.show();','api={finish:finishLayers,key:layerConfigKey};'),c);
let d={typename:'Document',layers:[]},l={typename:'Layer',name:'Name',parent:d,layers:[],visible:true,locked:false,opacity:25};d.layers.push(l);
c.api.finish(d,false);assert.equal(l.opacity,25);c.api.finish({layers:[]},false);
let r=c.GC_CONFIG.transferLayers[0];r.afterMove.opacity=60;c.api.finish(d,false);assert.equal(l.opacity,60);c.api.finish(d,true);
r.afterMove.opacity=101;assert.throws(()=>c.api.key());
console.log('PASS 3 opacity assertions + missing-layer no-op; syntax passed');
'@ | node
```

## ISSUE-L007-LAYER-CONFIG — สถานะเลเยอร์ต้นทางต่างกันทำให้ย้ายไม่ได้

- สถานะ: `รอยืนยันผล`
- สาเหตุยืนยัน: inspect/protectedContents/layerFor เดิมปฏิเสธ selected layer/object ที่ hidden/locked จึงขึ้นกับสถานะตอนเปิด EPS
- แก้ mix-l007.js: GC_CONFIG.transferLayers กำหนด match (exact/startsWith/endsWith), name และ afterMove:{visible:boolean,locked:boolean}; exact Name และ startsWith L007 เปิดใช้เริ่มต้น; ตัวอย่างกฎเพิ่ม {match:"endsWith",name:"-Artwork",afterMove:{visible:true,locked:false}}
- ชื่อตรงตามตัวพิมพ์ กฎแรกที่ตรงชนะ; sublayer รับกฎแม่เว้นมีกฎตัวเอง; CutLine ยกเว้น; prepareLayers เปิด ancestors/selected layers และ unhide/unlock selected objects ก่อน inspect; SKU ไม่ถูกเลือก default; ancestor ที่เปิดเพื่อเข้าถึงลูกคงสถานะทำงานหากไม่มีกฎ afterMove ของตัวเอง
- finishLayers ใช้สถานะเลเยอร์หลัง finalize ก่อน save แล้วตรวจหลัง reopen ก่อน normalize เพื่อ inspect; hidden/locked afterMove รองรับ ส่วน objects ที่นำมาย้ายคง visible/unlocked; Name ยังเป็น anchor ตามระบบเดิม
- layerConfigKey validate และลง signature CSV เปลี่ยนกฎ/สถานะต้อง Scan ใหม่; 20 mock checks ผ่านรวม Scan→Mix กับ hidden/locked inputs, suffix/exact/prefix, final state/mismatch, ancestors, validation/signature; ยังไม่ทดสอบ Illustrator/NAS จริง ไม่มีแนวทางแก้ที่ทดสอบล้มเหลวในรอบนี้
- Self-check ปัจจุบัน (PowerShell จาก root):

```powershell
@'
const fs=require('fs'),vm=require('vm'),assert=require('assert');
function Window(){this.add=function(){return new Window();};}
let c={Window};vm.createContext(c);
let s=fs.readFileSync('mix-l007.js','utf8').replace(/^#target[^\r\n]*/,'').replace('    dialog.show();','api={rule:layerRule,prepare:prepareLayers,finish:finishLayers};');vm.runInContext(s,c);
assert(c.api.rule({name:'Name'}));assert(!c.api.rule({name:'name'}));assert(c.api.rule({name:'L007-Art'}));
let doc={typename:'Document',layers:[]},l={typename:'Layer',name:'Name',parent:doc,layers:[],pageItems:[],visible:false,locked:true};doc.layers.push(l);
c.api.prepare(doc);assert(l.visible&&!l.locked);
c.GC_CONFIG.transferLayers[0].afterMove={visible:false,locked:true};c.api.finish(doc,false);assert(!l.visible&&l.locked);c.api.finish(doc,true);
console.log('PASS 5 layer assertions; syntax passed');
'@ | node
```

## ISSUE-L007-SIZE-ONLY — จำนวนกรอบถูกใช้เป็นเงื่อนไขแทนป้าย UI

- สถานะ: `รอยืนยันผล`
- สาเหตุ: selectedCount/planner/loadPlan/runtime ของรอบก่อนผูก count เข้ากับการเลือก/จับคู่ ซึ่งไม่ตรงคำชี้แจงล่าสุด
- แก้จริง: selectedSize เทียบขนาด 21×29.7 / 14.5×20 / 7×12.5 cm, เรียง/จับคู่ด้วยขนาดจริง 0.1 pt; จำนวน 2/3/6 ใช้อธิบาย checkbox; จำนวนช่องจริงยังใช้เป็น capacity และตรวจ target ตรงแผน ปลดเงื่อนไข count เท่ากันเฉพาะการเลือก/จับคู่ donor
- selectionKey เป็น sizes: ต้อง Scan ใหม่; CSV schema ไม่เปลี่ยนรอบนี้; 10 assertions ผ่านทั้ง size selection, mixed capacity, conservation และ CSV reload; ยังไม่ได้ทดสอบ Illustrator/NAS จริง
- วิธีเก่าที่ใช้ count ถูกแทนตามคำชี้แจง ไม่ใช้ self-check เก่าของ ISSUE-L007-SCAN-GROUPS เป็นเกณฑ์ปัจจุบัน
- Self-check ปัจจุบัน (PowerShell จาก root):

```powershell
@'
const fs=require('fs'),vm=require('vm'),assert=require('assert');
function Window(){this.add=function(){return new Window();};}
let c={Window};vm.createContext(c);
let s=fs.readFileSync('mix-l007.js','utf8').replace(/^#target[^\r\n]*/,'').replace('    dialog.show();','api={plan:planConsolidation,selected:selectedSize};');vm.runInContext(s,c);
let w=7*72/2.54,h=12.5*72/2.54,b=[0,h,w,0];
assert(c.api.selected(b));assert(!c.api.selected([0,100,100,0]));
let a=[{capacity:2,used:[0],slots:[{b}]},{capacity:6,used:[0,1],slots:[{b}]}];
let p=c.api.plan(a);assert.equal(p[0].moves[0].source,1);assert.equal(p.reduce((n,x)=>n+x.filled,0),3);
console.log('PASS 4 size-only assertions; syntax passed');
'@ | node
```

## ISSUE-L007-SCAN-GROUPS — ไฟล์ต่างกลุ่มสลับใน path

- สถานะ: `รอยืนยันผล`
- สาเหตุ: planner เดิมข้ามขนาดระหว่างหา donor แต่ยังรวมต่างจำนวนกรอบได้เมื่อขนาดเท่ากัน และแผนไม่แสดงกลุ่ม/ลำดับเปิดชัดเจน
- แก้ groupSheets/planConsolidation/csvPlan/loadPlan/run ใน mix-l007.js: เรียง 2/3/6 แล้วขนาด/path แยก count และขนาดจริง; เพิ่มคอลัมน์ CSV และ OPEN_PLAN TARGET/DONOR/VERIFY ใน Master log; runtime ตรวจ count ก่อน transfer
- planner/CSV roundtrip/reject order ผ่าน 7 checks; Scan→Mix mock ขนาดสลับ path ผ่าน 5 checks ก่อนเพิ่ม guard; รอบแรก fixture ขยาย bounds แต่ไม่ขยาย area ทำให้ No eligible rectangles จึงแก้ area ของ fixture แล้วผ่าน
- schema เปลี่ยน ให้เก็บ detail/history คู่เก่าออกก่อนหรือใช้ Destination ใหม่แล้ว Scan; ไม่แก้ CSV ผู้ใช้ให้อัตโนมัติ; ยังไม่ทดสอบ Illustrator/NAS
- Self-check planner รันซ้ำด้วย PowerShell จาก root:

```powershell
@'
const fs=require('fs'),vm=require('vm'),assert=require('assert');
function Window(){this.add=function(){return new Window();};}
let c={Window};vm.createContext(c);
let s=fs.readFileSync('mix-l007.js','utf8').replace(/^#target[^\r\n]*/,'');
s=s.replace('    dialog.show();','api={group:groupSheets,plan:planConsolidation};');vm.runInContext(s,c);
function sheet(name,n,w){return {file:{fullName:name},capacity:n,used:[0],slots:[{b:[0,100,w,0]}]};}
let a=[sheet('A',6,100),sheet('B',2,200),sheet('C',3,150),sheet('D',6,100),sheet('E',2,200),sheet('F',3,150),sheet('G',2,250)];
c.api.group(a);assert.equal(a.map(x=>x.capacity).join(','),'2,2,2,3,3,6,6');
let p=c.api.plan(a);assert.equal(p.length,4);assert.equal(p.reduce((n,x)=>n+x.filled,0),7);
assert(p.every(x=>x.moves.every(m=>a[m.source].capacity===a[x.source].capacity && a[m.source].slots[0].b[2]===a[x.source].slots[0].b[2])));
console.log('PASS 4 planner assertions; syntax passed');
'@ | node
```

## ISSUE-L007-FRAMES — รวมตามขนาดและย้าย artwork L007 ทั้งชุด

- สถานะ: `รอยืนยันผล`
- สาเหตุ: ฐานก่อนหน้าแยก BG จาก artwork และมีสองโหมด ไม่ตรงข้อกำหนดใหม่ที่ต้องล้าง/ย้าย Name และ L007 ด้วยกัน
- วิธีแก้: checkbox 2/3/6, planConsolidation ข้ามขนาดอื่นโดย sameSize ใช้ 0.1 pt; inspect เก็บ Name/L007 รวม BG เป็น artwork; finalizeBackgrounds เปิด L00 อื่นที่เป็น sibling อยู่ใต้ L007 เมื่อยังว่าง; CSV ต้อง Scan ใหม่
- mock 9 checks ผ่าน: ข้ามขนาด/ชิ้นงานคงครบในตัวอย่าง 2/3/6, ล้าง Name/L007 และเปิด SKU เฉพาะไม่เต็ม; syntax ตรวจผ่านก่อนเพิ่มตรวจ SKU หลัง reopen; ยังไม่ได้ทดสอบ full coordinator/Illustrator จริง
- ข้อจำกัด: เปิดระดับ layer ไม่เปลี่ยน hidden object ภายใน; artwork ล็อก/ซ่อนจะหยุด; self-check สองโหมดด้านล่างเป็นประวัติ ไม่ใช้กับโค้ดปัจจุบัน; ถัดไปทดสอบ EPS จริง 2/3/6 และหลายขนาด

## ISSUE-L007-MODES — L007 ต้องเลือกจัดพื้นหลังหรือรวมงาน

- สถานะ: `รอยืนยันผล`
- อาการ/เงื่อนไข: ฐาน L007 ไม่มี choice, รับเฉพาะ L002 และปฏิเสธ SKU ที่ซ่อน ชื่อ output ตาม source และรวมงานทุกครั้ง
- สาเหตุยืนยันจากโค้ด: backgroundKind จำกัด L002, backgrounds ใช้ editable ตรวจ hidden ด้วย, outputFile ไม่แปลงชื่อ และ run ใช้ consolidation เสมอ
- วิธีแก้จริง: `L007 & L001/2/6` ลบ L007/เปิด SKU เฉพาะช่องว่าง ไม่รวม/เลื่อน/ล้างชิ้นงานตามผู้ใช้ยืนยัน; `L007` รวมงาน คง L007 ทุกช่องและตั้งชื่อถึง L007 + -Mix-ลำดับสองหลัก โดยไม่ต้องมี SKU; BG ใช้ -BG หรือ -B มี Group รายช่อง คู่ต้องเป็น sibling และ L007 อยู่เหนือ SKU
- จุดเกี่ยวข้องใน mix-l007.js: backgrounds/checkBackground/finalizeBackgrounds, outputFile/resultFile, csvPlan/loadPlan/run; แผนแยก MiXXX_L007_detail.csv/MiXXX_L007_history.csv ต้อง Scan ใหม่เมื่อเปลี่ยนโหมด ไม่กระทบ Normal
- หลักฐาน: Node VM syntax และ inline mock รอบสุดท้าย 36 checks ผ่าน รวม Scan→Mix สองโหมด (2+1 เทียบ 1+1+1), ชื่อ prefix เดียวกันหลายฐาน/เลขต่อเนื่อง, hidden SKU 1/2/6, locked BG, stacking, mode mismatch หยุดก่อน save, ช่องแรกว่างไม่เลื่อน/ล้างชิ้นงาน, ไฟล์ว่างทั้งแผ่น, source ไม่ save และ cleanup ครบ
- แนวทางก่อนคำยืนยัน: เคยทดสอบสองโหมดแบบรวมงานผ่าน 35 checks แล้วผู้ใช้ชี้แจงว่าโหมดแรกยังไม่รวม จึงเปลี่ยนเป็นแผนคงตำแหน่งและตรวจใหม่ ไม่ใช่ผลทดสอบของพฤติกรรมสุดท้าย
- ยังไม่ได้รัน Illustrator/NAS/EPS จริง ไม่แก้ toleranceCm: 1 หรือ regression เดิม ISSUE-NORMAL-RENAME-TEST; ถัดไปตรวจ ScriptUI, hidden descendants และผล reopen ด้วยสำเนา EPS จริง
- Self-check ขนาดเล็กรันซ้ำได้จาก root ด้วย PowerShell (ไม่เขียนไฟล์):

```powershell
@'
const fs=require('fs'), vm=require('vm'), assert=require('assert');
let code=fs.readFileSync('mix-l007.js','utf8').replace(/^#target[^\r\n]*/,'');
new vm.Script(code);
function Window(){this.add=function(){return new Window();};}
function File(path){this.fullName=path;this.name=path.split('/').pop();}
code=code.replace('    dialog.show();', 'api={name:outputFile,finish:finalizeBackgrounds,mode:function(n){mixChoice.selection={index:n};}};');
let c={Window,File};vm.createContext(c);vm.runInContext(code,c);
c.api.mode(1);
assert.equal(c.api.name({fullName:'/out'},{fullName:'/src'},new File('/src/1221-ALL-L007-A-01.eps'),1).name,'1221-ALL-L007-Mix-01.eps');
assert.equal(c.api.name({fullName:'/out'},{fullName:'/src'},new File('/src/1221-ALL-L007-B-02.eps'),2).name,'1221-ALL-L007-Mix-02.eps');
let removed=false,lower={typename:'GroupItem',hidden:true,pageItems:[],parent:{typename:'Layer',visible:false,parent:{typename:'Document'}}};
let upper={remove(){removed=true;}};
assert.equal(c.api.finish([{used:false,upperBG:upper,lowerBG:lower}]),0);
assert(!removed && lower.hidden);
c.api.mode(0);
assert.equal(c.api.finish([{used:false,upperBG:upper,lowerBG:lower}]),1);
assert(removed && !lower.hidden && lower.parent.visible);
console.log('PASS 6 L007 self-checks; syntax passed');
'@ | node
```

## ISSUE-NORMAL-RENAME-TEST — CSV Mix mock หยุดที่ cross-slot BG rejected

- อัปเดต 2026-12-24: Normal เลิก workflow BG ตามคำขอแล้ว ข้อทดสอบ cross-slot BG เดิมไม่ใช่เกณฑ์ปัจจุบัน; --csv-mix ใช้ชุด Normal ใหม่ผ่าน 39 checks ดู ISSUE-NORMAL-LAYER-CONFIG; ผล/สถานะด้านล่างเก็บเป็นหลักฐานก่อนเปลี่ยน workflow
- 2026-12-23 คัดลอกฐานเดียวกันเป็น mix-l007.js โดยตรวจเนื้อหาตรงกันด้วย Node assert; ข้อจำกัดนี้จึงต้องตรวจต่อใน L007 ด้วย ยังไม่ได้แก้หรือรัน integration ของ L007
- สถานะ: `ยังไม่แก้`
- เงื่อนไข: หลัง rename CSV Mix DEV เป็น mix-normal.js รัน node tests/a1-dev-tests.js --csv-mix แล้วหยุดที่ cross-slot BG rejected
- ยืนยันได้: rename คงเนื้อหาเดิม โดย toleranceCm เป็น 1 อยู่ก่อนเริ่มงาน ซึ่งต่างจากค่าในบันทึกรอบที่เคยผ่าน; ยังไม่ได้แยกพิสูจน์ว่าค่านี้เป็นสาเหตุทั้งหมด
- สิ่งที่ทำ: ปรับ test loader เป็นชื่อใหม่แล้ว รัน CSV Mix พบ error ข้างต้น และ launcher ผ่าน 11 checks; ไม่ปรับ tolerance หรือ logic เพื่อให้ test ผ่าน เพราะงานนี้เปลี่ยนชื่อเท่านั้น
- ไฟล์: mix-normal.js, tests/a1-dev-tests.js; ถัดไปตรวจความตั้งใจของ tolerance และ fixture ก่อนแก้พฤติกรรม ไม่มีการทดสอบ Illustrator จริง

## ISSUE-NAS-LAUNCHER — ตัวโหลด NAS รอตรวจสภาพแวดล้อมจริง

- สถานะ: `รอยืนยันผล`
- อาการ/เงื่อนไข: main แจ้ง Set nasPath เมื่อยังไม่ตั้ง UNC; หาก share/selector/โฟลเดอร์โหมด/ไฟล์เวอร์ชันไม่พร้อม จะหยุดพร้อมข้อความ ไม่สลับไปโมดูลอื่น
- สาเหตุที่ยืนยันได้ตอนเริ่ม: ยังไม่ได้ตั้ง UNC และ repo ไม่มี mix-normal.js/mix-l007.js สำหรับแต่ละเวอร์ชัน; ไม่ได้ยืนยันปัญหาการเชื่อมต่อ NAS จริง
- วิธีที่ใช้: main ตรวจ UNC และโหลด selector หลังเลือกโหมด; selector คัดโฟลเดอร์ vX.Y.Z ที่มีไฟล์ เรียงเลขเวอร์ชัน ตรวจไฟล์อีกครั้งก่อน evalFile และส่ง error ให้ main แจ้งพร้อม path
- หลักฐาน: node tests/launcher-tests.js ผ่าน 11 mock checks รวม Normal/L007, numeric sort, Cancel, config ว่าง, selector หาย/ผิดรูปแบบ, folder หาย, ไม่มีเวอร์ชัน, ไฟล์หายหลังเลือก และ module error; ไม่มีแนวทางที่ลองแล้วไม่สำเร็จในรอบนี้
- ไฟล์: EPS MiXXX-main.js, MiXXX-selector.js, tests/launcher-tests.js; วิธีติดตั้ง/Tree อยู่ NAS-LAUNCHER.md
- ผู้ใช้ยืนยัน root `G:\004 Program\illustrator-Stuff\EPS MiXXX` และจะวางโมดูลเอง; Get-PSDrive G / net use G: ไม่พบ drive/connection และ HKCU\Network\G ไม่คืน RemotePath ใน session นี้ จึงแปลง UNC ไม่สำเร็จ ไม่ใช่หลักฐานว่า NAS ของผู้ใช้ใช้งานไม่ได้
- ล่าสุดผู้ใช้ยืนยัน UNC ของ G: เป็น `\\gc-artwork\GC-Design`; ตั้ง nasPath เต็มใน main แล้ว ปรับ mock ให้ใช้ค่าตั้งต้นจริง ผ่าน 11 checks
- งานค้าง: ผู้ใช้จัดวางและทดสอบ ScriptUI/evalFile/สิทธิ์ share ใน Illustrator; ตัวโหลดไม่ rollback ผลของโมดูลที่รันแล้ว error

ค้นจากอาการ ข้อความ error หรือชื่อฟังก์ชันก่อนเริ่มแก้ปัญหา เพิ่มรายการใหม่ไว้บนสุดใต้หัวข้อรายการปัญหา และอัปเดตรายการเดิมเมื่อมีผลเพิ่มเติม

สถานะ: `ยังไม่แก้` = ยังไม่มีวิธีแก้ที่นำไปใช้, `รอยืนยันผล` = ใช้วิธีแก้แล้วแต่ยังตรวจไม่ครบ, `ยืนยันแล้ว` = มีหลักฐานว่าวิธีแก้ได้ผลภายใต้เงื่อนไขที่ระบุ

## รายการปัญหา

### ISSUE-CSV-BOUNDARY-DETAIL — ข้อความ artwork ข้ามกรอบอ่านสาเหตุไม่ได้

- วันที่ 2026-12-23 สถานะ รอยืนยันผล
- อาการ Scan EPS 9999-ALL-N017-10-MIX-01.eps หยุดที่ GroupItem N1 ใน Artwork แสดง bounds ยาวโดยไม่บอกค่าช่องหรือด้านที่ล้ำ
- สาเหตุที่ยืนยันจากโค้ด ข้อความเดิมต่อ array bounds ของ object อย่างเดียว หลัง owner หาช่องครอบไม่ได้และ overlaps พบช่องซ้อนทับ; ยังไม่ยืนยันเรขาคณิตของ N1 ใน Illustrator
- วิธีที่ใช้ เพิ่ม boundaryDetails ใน EPS MiXXX-CSV-Mix-DEV.jsx แสดงช่องแรกที่ overlaps พบ พร้อม bounds, tolerance และระยะนอกช่องด้านที่เกิน tolerance; ช่องที่เทียบเป็นช่องซ้อนทับที่พบก่อน ไม่ได้อนุมานว่าเป็นช่องที่ผู้ใช้ต้องการวาง
- ผลตรวจ node tests/a1-dev-tests.js --csv-mix ผ่าน 54 checks รวม fixture ล้ำทั้งสี่ด้าน 10 pt แสดง 3.528 mm; ไม่มีแนวทางที่ลองแล้วล้มเหลวในรอบนี้
- งานค้าง รัน Scan ใน Illustrator ด้วย EPS จริงเพื่อตรวจด้านและระยะที่ล้ำจากข้อความใหม่; ต้นทาง EPS อ่านเฉพาะ header เพื่อยืนยันเข้าถึงไฟล์ได้

### ISSUE-CSV-MIX-SPEED — Mix เปิด EPS ตรวจซ้ำบนแผ่น 16 ช่อง

สถานะ รอยืนยันผล ผู้ใช้รายงานว่าแผ่น 2 × 8 ช้า โค้ดเดิมเปิดทุก input เพื่อสร้างแผนซ้ำและอ่าน OID สำเนา EPS MiXXX-CSV-Mix-DEV.jsx ใช้ loadPlan อ่าน mapping จาก CSV แล้วเปิดเฉพาะ target/donor ที่ต้องใช้ รวมสถานะ filled ต่อชุดและตรวจผลหลัง save โดยข้าม OID ผล mock ยืนยันจำนวนเปิดและจำนวนชิ้นกรณีรับได้หมดหรือบางส่วน ยังไม่มีเวลาจาก Illustrator จริง

### ISSUE-CONSUMED-OVERLAP — งานที่ส่งไปแล้วค้างช่อง1 แล้ว retained เลื่อนมาทับ

- วันที่: 2026-12-21; สถานะ: รอยืนยันผล
- อาการ/เงื่อนไข: donor ส่งชิ้นแรกไป output ก่อนแล้วถูกเปิดจาก EPS เดิมเป็น output ถัดไป จึงต้องลบ consumed ก่อนเลื่อนชิ้นที่เหลือ
- หลักฐานจริง log 1797839424243: target 1219-20-ALL-N017-04-L-01.eps REMOVE_ALREADY_MOVED #1 → CLEAR ผ่าน → COMPACT #2→#1 ถึง #7→#6 → save/reopen แล้ว Multiple A1 groups in slot #1; Verified EPS=2
- สาเหตุที่ยืนยันในโค้ด/mock: clearEmptySlots ข้ามทั้งกลุ่มถ้ามี hidden/locked descendant แต่ทิ้ง items และใช้ used=false ต่อ ทำให้ compact ถือว่าช่องว่างแม้ A1 ยังอยู่; mock เพิ่ม hidden child ใน donor แล้วทำอาการซ้ำได้ ยังไม่ได้ตรวจ DOM ยืนยันชนิด protected child ของ EPS จริง
- วิธีแก้ DEV 0.1.11: shared removeSourceItems ลบ consumed ทั้งชุดเหมือนการลบต้นทางหลัง transfer เพราะงานทั้งชุดรวม descendants ส่งไป output ก่อนแล้ว; ช่องว่างทั่วไปยังเก็บ protected objects ตามเดิม; VERIFY_CLEARED_SLOTS อ่าน A1/จำนวนกรอบเทียบ retained ก่อน compact
- แนวทางเดิมที่ไม่สำเร็จ: ตั้ง used=false แล้วใช้ clearEmptySlots อย่างเดียวไม่ได้รับประกันว่า artwork ถูกลบ โดยเฉพาะ protected group; ไม่ใช้ metadata แทนการตรวจเอกสารจริงก่อน compact อีก
- หลักฐานทดสอบ: Node mock 111 checks ผ่าน รวม partial donor มี hidden child, consumed locked child, ordinary blank protection, no-op remove ต้องหยุดก่อนเลื่อน/บันทึก; จำลองปิด consumed removal แล้ว regression ล้มตามคาด
- ไฟล์/ฟังก์ชัน: EPS MiXXX-0.1-DEV.jsx — transfer/removeSourceItems/run; tests/a1-dev-tests.js
- ข้อจำกัด/ขั้นถัดไป: ยังรอยืนยัน Illustrator; รัน DEV ใหม่ Scan → Mix ตรวจ output สุดท้าย ไม่มีการแก้ผลลัพธ์เก่าหรือต้นฉบับผู้ใช้; ไม่ย้ายเข้าไฟล์หลัก ดู CHANGELOG/HANDOFF

### ISSUE-CSV-PATH — Output missing from CSV ตั้งแต่ output แรก

- วันที่: 2026-12-21; สถานะ: รอยืนยันผล
- อาการ: Scan ผ่าน แต่ Mix หยุดหลังเปิด target แรก แจ้ง Output missing from CSV, Step PLAN_CONSOLIDATION, Verified EPS=0 ทั้งที่ยังไม่ย้ายงาน
- เงื่อนไข/สาเหตุยืนยัน: detail/history จริงมี filename ของ output เป็น `~/Desktop/...` จาก Folder.fullName แต่ csvStatus เทียบกับ File.fsName ซึ่งเป็น `C:\Users\...`; String ไม่เท่ากันแม้ชี้ไฟล์เดียวกัน
- หลักฐาน log ปัจจุบัน 1797837382642: วางแผน 15 ชิ้นเป็น 8+7 เปิด/Fit target แล้ว CSV ล้มเหลว ไม่มี CLEAR_EMPTY_SLOTS หรือ TRANSFER ก่อนหยุด; ชุดเลข log เดิมที่ระบุในข้อความไม่มีในโฟลเดอร์ตอนอ่าน
- แนวทางเดิมที่ไม่พอ: mock ให้ fullName=fsName จึงผ่าน 102 checks แต่ไม่ครอบคลุม URI/native path ต่างกัน; ไม่ใช้ mock สมมติฐานนี้อย่างเดียวอีก
- วิธีแก้จริง DEV 0.1.10: outputFile คืน File จาก URI แล้ว csvPlan และตัวโหลด mapping ใช้ fsName; resultFile ใช้ helper เดียวกัน ไม่แก้เทียบ string เฉพาะตอน error; update_time ใช้ substring ลบวงเล็บด้วย
- ผลตรวจ: Node mock 107 checks ผ่าน รวม URI ~ และ encoded spaces, โฟลเดอร์ย่อย, 2 outputs และ verified CSV; จำลองบรรทัดสร้าง path เดิมกลับโดยไม่แก้ไฟล์บนดิสก์แล้ว regression ล้มตามคาด
- ไฟล์/ฟังก์ชัน: EPS MiXXX-0.1-DEV.jsx — outputFile/resultFile/csvPlan/csvCommit/run; tests/a1-dev-tests.js
- ข้อจำกัด/ขั้นถัดไป: ยังไม่ยืนยัน Illustrator จริง; อัปเดต DEV แล้ว Scan ใหม่ก่อน Mix เพราะ CSV เก่าเป็น URI อยู่ เก็บ history เดิมไว้ ไม่แตะ source EPS หรือไฟล์หลัก ดู CHANGELOG/HANDOFF

### ISSUE-CSV-STATE — Scan/Mix ไม่มีแผนและสถานะล่าสุดที่ใช้ต่อข้ามรอบ

- วันที่: 2026-12-21; สถานะ: รอยืนยันผล
- อาการ/เงื่อนไข: รุ่นก่อน Scan เขียน logs แต่ไม่เก็บแผนที่ Mix โหลดต่อได้ Mix สแกน/วางแผนใหม่ทุกครั้ง ไม่มี detail/history CSV ตามคำขอ
- สาเหตุยืนยัน: plan เป็นตัวแปรภายใน run และไม่มี CSV persistence ใน DEV 0.1.8
- วิธีแก้: DEV 0.1.9 เพิ่ม CSV รายช่อง source/output พร้อม plan mapping, preflight ตรวจแผนเก่า, อ่านสอง CSV ก่อนทุก update, ตรวจ unexpected detail edit และเก็บ history ก่อน replace detail ด้วย temp/backup
- แนวทางที่ลองและผล: mock พบ File.rename เปลี่ยน path ของ File object จน store ชี้ .bak และ verification update หา output ไม่เจอ; แก้ csvReplace ให้ใช้ File object ใหม่สำหรับ rename โดยคง path ใน store ผล regression ผ่าน ไม่มีการใช้วิธี rename object ของ store ต่อ
- หลักฐาน: `node tests/a1-dev-tests.js` ผ่าน 102 mock checks รวม original behavior, CSV quoting/Unicode, stale plan, history preservation, corruption, missing history, external edit, history write failure และ detail replacement rollback
- ข้อจำกัด: history เป็น write-ahead อาจมี snapshot ที่ยังไม่ commit ลง detail หากขัดจังหวะ; ไม่มี transaction ข้าม CSV/EPS ไม่มี multi-writer lock และไม่ resume; .tmp/.bak ค้างหยุดให้ตรวจ recovery; source rows ยังสะท้อนต้นฉบับที่ไม่ได้ save
- ไฟล์/ฟังก์ชัน: EPS MiXXX-0.1-DEV.jsx — csvRead/csvReplace/csvCommit/csvPlan/csvStatus/run; tests/a1-dev-tests.js
- ถัดไป: ทดสอบ Scan/Mix และไฟล์ recovery ใน Illustrator จริงก่อนยืนยัน/นำเข้าไฟล์หลัก ดู CHANGELOG.md และ HANDOFF.md

### ISSUE-003 — ลบ artwork ช่องว่างโดยไม่แตะเลเยอร์ล็อก

- วันที่: 2026-12-16; สถานะ: รอยืนยันผล
- อาการ/เงื่อนไข: การเติมช่องเดิมลบทุก item ที่รวบรวมไว้หลังปลดล็อกเลเยอร์; ช่องที่ไม่ได้เติมไม่ได้ล้าง
- สาเหตุยืนยันจากโค้ด: transfer ลบ to.items ทั้งหมด; unlockLayers ปลดล็อกและเปิดทุกเลเยอร์
- วิธีแก้: inspect ข้าม locked/hidden layer และลูก, clearEmptySlots ล้างทุกช่องว่างก่อนเติมงาน, transfer ไม่ลบซ้ำ, unlockLayers คงสถานะ และ layerFor ปฏิเสธปลายทางล็อก/ซ่อน
- ขอบเขต: ลบวัตถุภายในกรอบ ไม่ลบ layer container หรือ CutLine; กลุ่มที่มีสมาชิกล็อก/ซ่อนเก็บทั้งกลุ่ม; เกณฑ์ช่องว่างยังเป็นไม่มี TextFrame
- ผลลอง: mock และ syntax ผ่าน ไม่มีแนวทางที่ทดลองแล้วล้มเหลว; ยังไม่ยืนยัน Illustrator จริง
- หลักฐาน: Node VM ตรวจ visible unlocked artwork ถูกลบ; locked/hidden layer และลูก, CutLine, occupied slot และ protected group คงอยู่ และสถานะ layer ไม่เปลี่ยน
- งานค้าง: ทดสอบ Create EPS จริงและตรวจกลุ่ม/เลเยอร์ซ้อน; ดู [Changelog](CHANGELOG.md) และ [Handoff](HANDOFF.md)

### ISSUE-001 — Source EPS ไม่พบ EPS ในโฟลเดอร์ย่อย / subfolder

- วันที่พบ / อัปเดต: 2026-12-16
- สถานะ: รอยืนยันผล
- อาการ / เงื่อนไข: EPS อยู่ใต้ Source หลายระดับจะไม่ถูกนำมาสแกน; ถ้าไม่มี EPS ชั้นแรกจะพบ `No EPS files directly in source folder.`
- ผลที่คาดหวัง: พบ EPS ใน Source และโฟลเดอร์ย่อยทุกระดับ
- สาเหตุที่ยืนยันจากโค้ด: `src.getFiles` เดิมกรองเฉพาะ File โดยไม่เดินเข้า Folder
- แนวทางที่ลองและผล / วิธีแก้จริง: เพิ่ม `collectEPS` ให้เดินโฟลเดอร์ย่อย ข้าม alias และ Destination subtree; เพิ่ม `resultFile` คง relative path เพื่อป้องกันชื่อซ้ำเขียนทับ เรียงตาม full path และ log path ของไฟล์ที่สแกน ไม่มีแนวทางที่ลองแล้วล้มเหลวในรอบนี้
- ไฟล์ / ฟังก์ชัน: `OrderAdjustment.jsx` — `collectEPS`, `resultFile`, `run`
- หลักฐาน: Node VM พร้อม File/Folder จำลองพบ EPS 4 ไฟล์รวม `.EPS` ในหลายระดับ ข้ามไฟล์ที่ไม่ใช่ EPS, alias และ Destination; Create บันทึกชื่อซ้ำในคนละ subfolder ได้ 4 path ไม่ซ้ำ
- ข้อจำกัด / งานค้าง: ยังไม่ได้ทดสอบ filesystem และ EPS จริงใน Illustrator; folder alias ถูกข้ามโดยตั้งใจ
- เอกสารที่เกี่ยวข้อง: [Changelog](CHANGELOG.md), [Handoff](HANDOFF.md)

### ISSUE-002 — Dialog ปิดหลัง Scan / Create EPS

- วันที่พบ / อัปเดต: 2026-12-16
- สถานะ: รอยืนยันผล
- อาการ / เงื่อนไข: กด Scan หรือ Create EPS แล้วหน้าต่างเลือกโฟลเดอร์ปิด และไม่กลับมาหลังทำงาน
- ผลที่คาดหวัง: dialog เปิดค้างพร้อมค่าโฟลเดอร์เดิม สามารถรันใหม่หรือกด Cancel
- สาเหตุที่ยืนยันจากโค้ด: handler เดิมเรียก `dialog.close(3/1)` แล้วใช้ค่าคืนจาก `dialog.show()` เพื่อเริ่มงานภายนอก dialog
- แนวทางที่ลองและผล / วิธีแก้จริง: ย้ายงานเข้า `run(mode)` เรียกจาก onClick โดยไม่ close; ตัวแปรรายรอบและการคืนค่า app อยู่ภายใน run; ปิดปุ่มระหว่างทำงาน เปิดคืนใน finally ไม่มีแนวทางที่ลองแล้วล้มเหลวในรอบนี้
- ไฟล์ / ฟังก์ชัน: `OrderAdjustment.jsx` — button handlers, `run`, `dialog.show`
- หลักฐาน: Node VM พร้อม Illustrator/ScriptUI จำลองผ่าน Scan/Create, error โฟลเดอร์ว่างแล้วรันซ้ำ, คืนค่า app และปิดเอกสาร; ไม่มี close จนกด Cancel
- ข้อจำกัด / งานค้าง: ยังต้องยืนยัน modal ScriptUI และการเปิด/บันทึก EPS ใน Illustrator จริง
- เอกสารที่เกี่ยวข้อง: [Changelog](CHANGELOG.md), [Handoff](HANDOFF.md)

## แบบบันทึกสำหรับแต่ละปัญหา

คัดลอกหัวข้อต่อไปนี้ไปเพิ่มใต้รายการปัญหาเมื่อตรวจพบปัญหาจริง

### ISSUE-XXX — ชื่อปัญหา / คำค้น

- วันที่พบ / อัปเดต:
- สถานะ: ยังไม่แก้ / รอยืนยันผล / ยืนยันแล้ว
- อาการและข้อความ error: เก็บข้อความตรงตามที่พบเมื่อมี
- เงื่อนไขและวิธีทำให้เกิดซ้ำ: เวอร์ชันสคริปต์, เวอร์ชัน Illustrator ถ้าทราบ, ชุด EPS/ไฟล์ตัวอย่าง, การตั้งค่า และขั้นตอน
- ผลที่คาดหวัง / ผลที่เกิดจริง:
- สาเหตุ: แยกข้อเท็จจริงที่ยืนยันแล้วออกจากข้อสันนิษฐาน
- แนวทางที่ลองและผล: รวมวิธีที่ไม่สำเร็จและเหตุผลหรือข้อจำกัดที่พบ
- วิธีแก้ที่ใช้จริง: ขั้นตอนที่ทำตามซ้ำได้ พร้อมไฟล์/ฟังก์ชัน/ค่าที่แก้
- หลักฐานว่าวิธีแก้ได้ผล: วิธีทดสอบ, ผลที่ได้, ไฟล์รายงานหรือ log ถ้ามี; ถ้ายังไม่ทดสอบให้ระบุตรง ๆ
- ขอบเขตที่ยืนยันและข้อจำกัด: ระบุเงื่อนไขที่ยังไม่ได้ทดสอบ
- งานค้าง / ลิงก์ที่เกี่ยวข้อง: เชื่อม changelog และงานส่งต่อเมื่อมี

## ISSUE-A1-PACK — ผลลัพธ์แรก 7/8 แต่งาน 3 ชิ้นยังอยู่ไฟล์ที่สอง

- เพิ่มเติม 0.1.7: ต้นทางใน donor ที่เปิดอยู่เดิมยังเห็นงานเพราะ duplicate อย่างเดียว ไม่ใช่หลักฐานว่าผลลัพธ์มีงานซ้ำ; เปลี่ยน transfer ให้ remove ต้นทางหลัง duplicate/translate ครบทุก object ตามคำขอ ผ่าน V8 mock76 checks ยังรอ Illustrator; ต้นฉบับบนดิสก์คงเดิมเพราะปิดไม่ save

- เพิ่มเติม 0.1.5: ผู้ใช้ต้องการปิดช่อง1ที่ถูกส่งออกด้วย จึงเพิ่ม compactRetained ให้ขยับงานเดิมมาช่องต้นก่อนรับ incoming; BG ไม่ขยับตาม ผ่าน mock รวม68 checks ทั้ง local chained/ข้ามแถว/partial donor/OID/BG แต่ยังรอยืนยัน Illustrator

- สถานะ: รอยืนยันผลใน Illustrator สำหรับวิธีแก้ 0.1.4
- หลักฐานจริง: Master/debug run 1797670637468 ของผู้ใช้ มีงาน 10 ชิ้นจาก input 2+1+1+3+3, capacity8 ทุกไฟล์; output 09 มี7 และ10 มี3 ทั้งคู่ verify ผ่าน
- สาเหตุยืนยันจากโค้ด: sort เลือก 09/10 ที่มี3ชิ้นเป็น keep แล้วเริ่ม donor=keep จึงห้ามนำงานใน10มาเติม09; verification ตรวจตามแผนจึงไม่พบว่าแผนเหลือช่องโดยไม่จำเป็น
- วิธีแก้: planConsolidation ตามลำดับ full path เติมทีละชิ้นจากไฟล์ถัดไป รวมงานจากไฟล์ที่จะเป็น output ภายหลังได้ และ clear ชิ้นที่ถูกส่งไปแล้วจากสำเนานั้นก่อนเติม/บันทึก
- แนวทางเดิมที่ไม่ตอบโจทย์: กันงานในทุก keep sheet ไว้เพื่อย้ายน้อย ทำให้ 7+3 แม้จัดเป็น8+2ได้; ไม่ใช้กฎนี้ต่อ
- หลักฐานตรวจ: V8 mock 61 checks รวม exact regression8+2, identity conservation, partial donor cleanup/OID, zero jobs และ empty first template; ยังไม่ได้รัน EPS จริงใน Illustrator ด้วย0.1.4
- จุดเข้า: planConsolidation, outputPlan.retained/moves ใน run; tests/a1-dev-tests.js; รายละเอียด CHANGELOG.md/HANDOFF.md

## ISSUE-A1-LOG — ค้างแล้วไม่ทราบขั้นตอน

- สถานะ: รอยืนยันผล; ยังไม่ได้วินิจฉัยสาเหตุค้างใน Illustrator
- อาการ: ผู้ใช้รายงานค้างและ log เดิมไม่บอก START/PASS ของแต่ละขั้น
- สาเหตุที่ยืนยันได้เฉพาะช่องว่างการวินิจฉัย: log เดิมไม่ครอบ app.open, inspect, saveAs และ verification
- วิธีแก้การบันทึก: A1 DEV 0.1.3 ใช้ stage/trace ก่อนและหลังงาน; ทุกบรรทัดมีเวลาไทยและปิด log ทันที; error ระบุ current step/file; debug/master ใน logs/ ตามชื่อที่กำหนด
- หลักฐาน: V8 mock 40 checks รวม START ก่อน action, FAIL เมื่อเปิดไฟล์ล้มเหลว, exact paths, save/reopen/verify และ restore app; ยังไม่ได้ยืนยันกับ Illustrator จริง
- วิธีอ่าน: ดู START สุดท้ายที่ไม่มี PASS/FAIL ชื่อขั้นเดียวกัน; หาก Illustrator บล็อกจะไม่มี heartbeat ระหว่าง call นั้น ไม่ถือว่าเพิ่ม log แล้วแก้อาการค้างสำเร็จ

## ISSUE-A1-BG — A1 ว่างถูกนับเป็นงาน และ BG ถูกล้าง/ย้ายตาม artwork

- สถานะ: รอยืนยันผลใน Illustrator
- เงื่อนไข/อาการ: A1 มี object แต่ contents ว่าง; template L007/L002 มี BG รายช่อง
- สาเหตุที่ยืนยันจากโค้ด: identify เดิมตั้ง used=true โดยไม่ตรวจ content และ inspect รวบรวม BG เป็น artwork ทั่วไป
- วิธีแก้ใน OrderAdjustment-A1-DEV.jsx: จำกัด Name/N/matching A1 content; backgrounds แยก BG ปลายทาง; finalizeBackgrounds ลบ L007 หลังเติมงานเสร็จ; ตรวจ template ก่อนสร้างผลลัพธ์
- แนวทางที่ลอง: cscript รันไม่ได้ (Loading your settings failed: Access is denied); ใช้ V8 runtime ของเครื่องมือรันชุด mock เดียวกันแทน
- หลักฐาน: tests/a1-dev-tests.js ผ่าน 20 checks ใน V8; ยังไม่ยืนยัน EPS จริงและ hidden child ใน Illustrator รายละเอียดใช้/ข้อจำกัดใน README.md และ CHANGELOG.md
### ISSUE-L007-CLEAR-SPEED — ล้างช่องว่างช้า

- สถานะ: รอยืนยันผล; ผู้ใช้แจ้ง CLEAR_EMPTY_SLOTS ใช้เวลานาน ยังไม่มีเวลาแยกขั้นจริง
- เงื่อนไข: Mix ช่องว่าง; inspect ตรวจ hidden/locked ก่อนเก็บ แล้ว clearEmptySlots ตรวจซ้ำก่อน remove ทีละรายการ สาเหตุความช้าจริงยังไม่ยืนยัน
- วิธีแก้: ใช้ผลตรวจของ inspect ตัดการตรวจซ้ำใน clearEmptySlots ยังคง remove ทีละรายการ และ VERIFY_CLEARED_SLOTS; ไม่มีวิธีอื่นที่ลองแล้วไม่สำเร็จในรอบนี้
- หลักฐาน: Node syntax และ mock 4 assertions ผ่าน ตรวจลบกลุ่ม/วัตถุ เก็บช่องใช้งาน และตรวจ protection ใน inspect; รอจับเวลาและตรวจผล Illustrator/EPS จริง

### ISSUE-L007-A1-UNMATCHED — ลดการตรวจซ้ำและค้นหากรอบจาก A1

- สถานะ: รอยืนยันผล; ผู้ใช้ขอเปิด/ปลดล็อกกลุ่มโดยตรง และค้นกรอบที่ยังไม่จับคู่เท่านั้น; ยังไม่ยืนยันคอขวดจากเวลาจริง
- สาเหตุจากโค้ด: COLLECT_LAYER ตรวจ hidden/locked หลัง prepareLayers เปิดให้แล้ว; identify เดิมรวบรวมกลุ่มจากทุกข้อความและเทียบทุกกรอบต่อ A1 รวม A1 ว่าง
- วิธีใช้จริง: ตัดการตรวจสถานะซ้ำ คง prepareLayers; identify เลือก A1 มี content ย้อนหา Group ใกล้สุดชื่อขึ้นต้น N แล้วจับจุดกลางกับ available slots และ splice เมื่อพบ; ถ้าไม่ตรงกรอบที่เหลือให้หยุด; OID fallback เก็บข้อความของกลุ่มที่เลือกและ Barcode รองรับ N-prefix
- Node syntax และ inline mock 8 assertions ผ่าน ครอบคลุมการข้าม A1 ว่าง, ชื่อ N-prefix, การอ่าน bounds กรอบที่จับคู่แล้วครั้งเดียว, duplicate/outside fail และ OID fallback; ไม่มีวิธีที่ลองล้มเหลวในรอบนี้ ยังไม่ทดสอบ Illustrator จริง/จับเวลา
- หมายเหตุ: การจับคู่ A1 หยุดเมื่อพบกรอบแรกที่เหลือ จึงไม่มีการตรวจ overlap ทุกกรอบซ้ำแบบเดิม; ใช้ Scan ใหม่ก่อน Mix; รายการ ISSUE-L007-CLEAR-SPEED ก่อนหน้าเป็นผลก่อนนำ protectedContents ออก

### ISSUE-L007-COLLECT-LOG — ต้องการเวลา collect และค่าที่อ่านจาก CutLine

- สถานะ: รอยืนยันผล; log เดิม COLLECT_LAYER ไม่มี elapsed และ COLLECT_FRAMES รายงานเพียงจำนวนกรอบ ทำให้ระบุเวลาแต่ละเลเยอร์และผลคัดกรอบไม่ได้
- วิธีแก้ใน mix-l007.js/inspect: จับเวลาตั้งแต่ START ถึง PASS ของ walk รวมลูก; log fields/config หลัง START COLLECT_FRAMES และแต่ละ CutLine path พร้อม bounds pt/ขนาด cm/Accepted หรือ not rectangle โดยคงเกณฑ์เดิม
- หลักฐาน: Node syntax + mock 6 assertions ผ่าน ตรวจรับ/ข้ามกรอบและ log elapsed ทั้ง parent/child; ไม่มีแนวทางที่ลองล้มเหลว ยังไม่ทดสอบ Illustrator จริง; การเขียน log ราย path เพิ่ม I/O และเวลา parent รวม sublayers ไม่ควรนำมาบวกซ้ำ

