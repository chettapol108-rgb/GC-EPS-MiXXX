# บันทึกปัญหาและวิธีแก้

## ISSUE-L007-OUTPUT-STATES — ต้องซ่อน/ล็อกชื่อที่กำหนดได้ทั้ง layer และ group

- วันที่ 2026-12-30; สถานะ: `รอยืนยันผล`
- สาเหตุ/ข้อจำกัดเดิม: transferLayers.afterMove ใช้เฉพาะ Layer และผูกกับการเลือกงานไปย้าย จึงใช้กำหนด Group Border โดยไม่เปลี่ยนชุด artwork ที่ย้ายไม่ได้
- เพิ่ม outputStates แยกจาก transferLayers: name ตรง case-sensitive, type เป็น layer/group, hidden/locked boolean; default Border สองชนิด hidden=true/locked=true; [] ข้าม; ไม่พบชื่อข้าม ไม่เลือกงานไปย้ายเพิ่ม
- setItemHidden ใช้ visible กลับค่าบน Layer หรือ hidden บน Group; setItemLocked ตั้ง locked; applyOutputStates เดิน layers/groupItems ลูกตรงรวม nested group โดยเปิด/ปลดล็อกชั่วคราว เข้าถึงลูกก่อนแล้ว apply/คืนค่าเดิมให้ container ไม่ตรงกฎ; หากผิดพลาด throw ตาม flow เดิม ปิดเอกสารโดยไม่ save ไม่มีการเขียน source
- เรียก APPLY_OUTPUT_STATES หลัง FINISH_LAYERS/FINALIZE_BACKGROUNDS ก่อน SAVE_EPS เฉพาะ Mix; default คง COPY_FULL เดิมเพื่อลดผลกระทบตามที่แจ้งระหว่างรอคำตอบ lifecycle; outputStates จึงเป็นสถานะสุดท้ายสำหรับชื่อที่ตรง หากตั้งกฎให้ SKU/FC เองจะ override visible/locked ของขั้นก่อน
- outputStateKey ตรวจ array/nonempty name/type/boolean และรวม signature แผน เปลี่ยนแล้ว Scan ใหม่; กฎแรกที่ตรงชนะ หากแสดง Group ใต้แม่ที่ยังซ่อนอยู่ แม่ที่ไม่ตรงกฎจะคืน hidden เดิมจึงไม่รับประกันมองเห็นจริง ต้องกำหนดแม่ด้วยเมื่อต้องการเปิดทั้งเส้นทาง
- หลักฐาน: ตรวจอ่าน/references/ผู้เรียกและ git diff --check เท่านั้น ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime ไม่อ้างผลเก่า ไม่มีแนวทางทดลองในรอบนี้
- รอตรวจเมื่อผู้ใช้สั่งทดสอบ: Border layer/group ซ้อนใต้ hidden/locked parent, name case/duplicate rules, ไม่พบชื่อ, []/invalid config, hidden=false/locked=false, container อื่นคงเดิม, Scan→Mix/signature เปลี่ยน, full-copy ยังไม่เปลี่ยน และ DOM groupItems จริงใน Illustrator

## ISSUE-L007-EMPTY-FC-SKU — FC หายและ SKU เปิดทุกช่อง

- วันที่ 2026-12-30; สถานะ: `รอยืนยันผล`
- เงื่อนไข: Receiver มี ref_filename ว่างในแผนสุดท้าย ต้องเก็บ FC Frame Layer1 และเปิด Group SKU ของ slot นั้น; สาเหตุยืนยัน: FC อยู่ใน items ที่ถูก remove/compact ตามงานทั่วไป และ finalizeBackgrounds เดิมเปิด layer ทั้งชั้นไม่ตั้ง Group.hidden
- วิธีจริง: emptySlots จาก outputPlan.filled ที่ loadPlan ตรวจ filled-prefix/แถวว่างแล้ว; preserveEmptyFC นำ FC ใน final-empty slot ออกจาก items ก่อน REMOVE_CONSUMED/CLEAR/COMPACT หาก retained ต้องเลื่อนใช้สำเนาแทน เก็บต้นฉบับที่เดิม ไม่แก้ generic transfer/remove/compact
- finalizeBackgrounds(slots,emptySlots) ใช้ Group center จับช่อง: เปิด Group ของ final-empty เท่านั้น ซ่อนของช่องมีงาน รวม sublayer แล้วเปิด layer แม่; ย้ายไปหลัง RESTORE_LAYER_STATE/FINISH_LAYERS ก่อน save ไม่ให้ afterMove ซ่อนกลับ; ไม่แตะ L007/เกณฑ์เลือก SKU sibling ใต้ L007; ไม่มีช่องว่าง/full-copy คงเดิม
- ปลด group.locked ชั่วคราวเพื่อตั้ง hidden แล้วคืนค่า; locked SKU layer/ancestor หรือ hidden ancestor ยังหยุด; Group นอกกรอบหรือไม่มีรองช่องว่างหยุด ไม่ save; hidden ของลูกภายใน Group ไม่ถูกเปลี่ยน
- หลักฐาน: ตรวจอ่าน callers/loadPlan/clear/removeSourceItems/compact/transfer/finish และ git diff --check เท่านั้น ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime ไม่มีแนวทางทดลองอื่นในรอบนี้; ยังอ่าน CSV บน G: ไม่ได้
- ข้อจำกัด: Resume ไม่ทำ output done ซ้ำ ต้องเริ่มรอบใหม่เพื่อแก้ EPS เก่า; ไม่เปลี่ยน planner/config/schema/Normal/tests; ยังไม่ยืนยัน duplicate และ Group.hidden ใน Illustrator DOM จริง
- รอตรวจเมื่อผู้ใช้สั่งทดสอบ: 3 slots ว่างสุดท้ายช่อง3 ให้ FC อยู่เดิม/SKU เฉพาะ3; retained จาก3ไป1 ต้องมี FC ทั้งตำแหน่งเดิมและชิ้นงานที่ย้าย; consumed ใน final-empty ห้ามลบ FC; SKU หลายชั้น/locks/hidden; แผน6ช่อง; full-copy/no-empty/Resume คงเดิม

## ISSUE-L007-SCOPED-GROUPS — ยังวนข้อความทั้งเอกสารและ collect มากกว่า Group

- วันที่ 2026-12-30; สถานะ: `รอยืนยันผล`
- อาการ/เงื่อนไข: oidLayerValues และ identify วน doc.textFrames รวม 3 รอบใน Scan; COLLECT_LAYER วน pageItems ก่อนตรวจ relevant และจับทั้ง loose objects/Group ด้วยหลาย fallback ไม่ตรงคำขอให้ใช้ Group center
- สาเหตุยืนยัน: ตัวกรอง inside/ancestor ถูกใช้หลังอ่าน collection ทั้งเอกสาร; inspect มี A1 override และ owner/clippedBounds/center fallback ผสมกัน
- วิธีแก้จริง: scopedTextFrames อ่าน subtree ที่ระบุรวม group/sublayer กรอง direct parent กันซ้ำ; oidLayerValues เฉพาะ layer OID, identify เฉพาะ Name และ reuse nameTexts สำหรับ fallback; COLLECT_LAYER วน objects เฉพาะ layer ที่ transferRule เลือก เก็บ GroupItem ลูกตรง และใช้ centerSlot ของ geometricBounds อย่างเดียว
- คง finite/overlap center guards และหลายงานใน wrapper guard; เพิ่ม A1/group center ต้องช่องเดียวกันก่อน collect Name root เพื่อไม่ย้ายงานไปผิดช่องที่ used อ้าง A1; center นอกกรอบของกลุ่มทั่วไปข้าม/log; Name root เก็บไม่ได้จะหยุด
- ข้อจำกัด: loose TextFrame/Path/CompoundPath ไม่ถูกย้าย/ล้าง ต้องอยู่ใน Group หากต้องการย้าย รวม OID เดี่ยวที่ยังอ่านค่าได้; nested groups ไปพร้อม wrapper ไม่แยกซ้ำ; เพิ่ม marker scoped-text-group-center ให้ Scan ใหม่ ไม่เปลี่ยน planner/schema/Normal
- หลักฐาน: ตรวจอ่านการไหล Scan/Receiver/Donor และ references ไม่เหลือ doc.textFrames/inside ใน mix-l007.js; git diff --check ของไฟล์ผ่าน (warning LF/CRLF); ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime ไม่อ้างผลเก่าหรือเวลาใหม่ ไม่มีแนวทางทดลองอื่นในรอบนี้
- ขั้นถัดไปเมื่อผู้ใช้สั่งทดสอบ: scope Name/OID กับข้อความนอกเลเยอร์และ grouped/sublayer text, duplicates, A1/group center ไม่ตรง, wrapper หลายงาน, Group ยื่นขอบ/center บนเส้น/นอกกรอบ และย้าย OID ที่ grouped พร้อมงาน

## ISSUE-L007-CUTLINE-SCOPE — COLLECT_FRAMES วน artwork นอก CutLine

- วันที่ 2026-12-30; สถานะ: `รอยืนยันผล`
- อาการ/เงื่อนไข: log แสดง DocumentPaths ทั้งเอกสาร แม้ผู้ใช้ระบุให้ใช้กรอบชื่อตรง N[ตัวเลข]_CutLine ภายใน CutLine; ไฟล์ artwork path มากมีรายการที่ไม่เกี่ยวกับกรอบถูกไล่ตรวจ
- สาเหตุยืนยันจากโค้ด: inspect วน doc.pathItems และเรียก onCut เดินย้อน parent ทุก path ก่อนกรองชื่อ
- วิธีแก้จริง: inspect→collectFrames เดิน layer tree เพื่อหา cfg.cutLayer แล้วอ่านเฉพาะ pageItems ใต้ CutLine รวม GroupItem, CompoundPathItem.pathItems และ sublayer; กรอง parent ตรงแต่ละ container เพื่อป้องกัน collection ลูกซ้ำ; ลบ onCut ที่ไม่ใช้แล้ว คงชื่อ/bounds/sort/error เดิม
- START ใช้ Scope=CutLine subtree แทน DocumentPaths; CutPaths/SkippedNames/Frames/elapsed เดิม แต่เลข Path ใน debug เป็นลำดับภายในขอบเขต CutLine; พบ CutLine ซ้อนกันจะเดินเป็น subtree ต่อไม่เริ่มซ้ำ
- หลักฐาน: ตรวจอ่านผู้เรียก inspect ใน Scan/Receiver/Donor และค้นไม่เหลือ doc.pathItems/onCut ใน mix-l007.js; git diff --check ของไฟล์นี้ผ่าน มีคำเตือน LF/CRLF; ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime ไม่มีแนวทางทดลองอื่นหรือผลจับเวลารอบนี้
- ข้อจำกัด/ขั้นถัดไป: ยังไม่ยืนยัน Illustrator DOM จริง โดยเฉพาะกรอบใน group/compound/sublayer; เมื่อผู้ใช้สั่งทดสอบให้ตรวจกรอบในแต่ละ container ถูกเก็บครั้งเดียว, ชื่อผิด/อยู่นอก CutLine ถูกข้าม, bounds ผิด/ไม่พบกรอบหยุดเดิม; ไม่เปลี่ยนเกณฑ์ชื่อและไม่กลับไปใช้ rectangle() เป็นตัวรับกรอบ

## ISSUE-L007-A1-SUFFIX — นับงานเฉพาะ TextFrame ลงท้าย -A1/_A1

- วันที่ 2026-12-30; สถานะ: `รอยืนยันผล`; ผู้ใช้ต้องการเฉพาะชื่อที่ลงท้าย -A1 หรือ _A1 พร้อมข้อความ ภายใน Name และ Group ที่ชื่อขึ้นต้น N
- โค้ดเดิม identify ใช้ `(^|[-_])A1$` จึงรับชื่อ A1 ล้วนด้วย; เปลี่ยนเป็น `[-_]A1$` โดยคง case-insensitive และเงื่อนไข contents/Name/workGroup/จุดกึ่งกลางเดิม; layerConfigKey เพิ่ม marker a1-suffix บังคับ Scan ใหม่
- ข้อจำกัด: ชื่อ A1 ล้วนหรือชื่ออื่นที่ไม่ตรงจะไม่ถูกนับ กรอบอาจถูกมองว่าว่างและล้าง artwork ในสำเนา Receiver; fixtures บางส่วนเดิมใช้ A1 ล้วน ต้องปรับก่อนทดสอบ L007; ไม่เปลี่ยน Normal/ไฟล์ทดสอบตามขอบเขตผู้ใช้
- หลักฐาน: ตรวจอ่าน callers/ค้น references/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ไม่มีแนวทางทดลองอื่นในรอบนี้ ยังไม่ยืนยัน Illustrator/NAS ดู HANDOFF/CHANGELOG

## ISSUE-L007-NAMED-CUTLINE — กำหนดกรอบด้วยชื่อแทนขั้นต่ำและ area tolerance

- วันที่ 2026-12-30; สถานะ: `รอยืนยันผล`; ผู้ใช้ระบุว่ากรอบจริงชื่อ N[ตัวเลข]_CutLine อยู่ใต้ layer CutLine และขอยกเลิกขั้นต่ำ/ค่าคลาดเคลื่อนในการรับกรอบ
- โค้ดเดิม inspect ตรวจ rectangle() ด้วย closed/สี่จุดและความต่างพื้นที่กับ bounds รวมขั้นต่ำความสูง จึงอาจข้าม Path ชื่อกรอบจริง; rectangle() ยังมี caller rectangleLikeBackground จึงคง helper ไว้สำหรับงานนั้น
- วิธีจริง: COLLECT_FRAMES ใช้ path.name ตรง regex `^N[0-9]+_CutLine$` และ onCut เดิมที่รองรับ layer ย่อย; bounds ต้องเป็นตัวเลข finite และมีความกว้าง/สูงเป็นบวกเพื่อใช้ mapping; log แสดง SkippedNames และเวลาเดิม; marker named-cutline บังคับ Scan ใหม่
- ขอบเขต/ข้อจำกัด: ไม่ตรวจรูปทรงหรือความเป็นสี่เหลี่ยมของ Path ที่ชื่อถูก ใช้ geometricBounds เป็นกรอบ; ชื่อ case-sensitive และไม่มีช่องว่าง; toleranceCm ของ owner และ sameSize 0.1 pt ในการจับคู่ขนาดยังอยู่เพราะเป็นคนละเงื่อนไข; ไม่มีผลกับ Normal
- หลักฐาน: ตรวจอ่าน callers/ค้น references/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้; fixtures เดิมไม่มีชื่อกรอบตามเกณฑ์ใหม่ ต้องปรับเมื่อผู้ใช้สั่งทดสอบ; ยังไม่ยืนยัน EPS/Illustrator/NAS จริง ดู HANDOFF/CHANGELOG ล่าสุด

Self-check เตรียมไว้ ยังไม่ได้รัน ต้องรอคำสั่งผู้ใช้:

```javascript
const assert=require('assert');
const name=/^N[0-9]+_CutLine$/;
for(const s of ['N1_CutLine','N20_CutLine','N001_CutLine']) assert(name.test(s));
for(const s of ['N_CutLine','N1_CutLine2','n1_CutLine','N1_CutLine ']) assert(!name.test(s));
```

## ISSUE-L007-LEAN-MIX — ลดการตรวจซ้ำและการเปิด EPS ผลลัพธ์

- วันที่ 2026-12-30; สถานะ: `รอยืนยันผล`; ผู้ใช้เห็นว่าการเปิดตรวจซ้ำหลัง Scan และหลัง save ใช้เวลามาก ขอทำข้อเสนอจาก audit โดยกระทบส่วนอื่นน้อยที่สุด
- สาเหตุจากโค้ด: VERIFY_CLEARED_SLOTS เรียก inspect ซ้ำหลัง CLEAR_EMPTY_SLOTS; หลัง SAVE_EPS/close เปิด output อีกครั้งเพื่อตรวจเลเยอร์ กรอบ และสถานะชิ้นงาน แม้ได้วางแผนจาก Scan แล้ว
- วิธีจริง: ลบ VERIFY_CLEARED_SLOTS และ output reopen/VERIFY_LAYER_STATE/INSPECT_OUTPUT/VERIFY_OUTPUT; CHECK_SAVED_EPS ตรวจ File ใหม่ exists และ length >0 หลัง close ก่อนบันทึก saved/saved_empty; copy เต็มใช้ copied; loadPlan ยอมรับ saved/copied และ verified legacy ตาม empty suffix เดิม
- ความเสี่ยงที่ผู้ใช้ยอมรับ: ไม่ตรวจซ้ำว่าล้าง/ย้ายแล้วไม่มีงานซ้อน หรือไฟล์หลัง save มีเลเยอร์/ตำแหน่งงานถูกต้อง; >0 ไบต์ไม่รับประกันเนื้อหาสมบูรณ์; คง validation source size/mtime, A1/target/donor mapping, transfer error และ copy checks; size/mtime ยังตรวจไม่พบการเปลี่ยนที่คงสองค่านี้
- ข้อ 3 audit: ค้นชื่อ Mix log ใน workspace ไม่พบ จึงไม่มีหลักฐานวัดเวลา Donor; planner เลือกน้อยสุดซ้ำจนหมดหรือ Receiver เต็ม จึงไม่มีการสลับ Donor ซ้ำภายในแผ่นตามลำดับปัจจุบัน แต่ Donor อาจเปิดใหม่ข้ามแผ่น; ยังไม่เพิ่ม cache หรือเปลี่ยนลำดับแผนเพราะไม่มีหลักฐานเวลา/เสี่ยงกระทบ workflow
- หลักฐาน: ตรวจอ่าน callers/ค้น references/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้; ยังไม่ยืนยัน Illustrator/NAS; tests เดิมที่คาดหวัง VERIFY_CLEARED_SLOTS/verified ต้องปรับเมื่อได้รับคำสั่งทดสอบ ดู HANDOFF/CHANGELOG ล่าสุด

Self-check stage CHECK_SAVED_EPS เตรียมไว้ ยังไม่ได้รัน ต้องรอคำสั่งผู้ใช้:

```javascript
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('mix-l007.js','utf8');
const start=source.indexOf('                    stage("CHECK_SAVED_EPS"');
const end=source.indexOf('                    saved++;',start);
assert(start>=0&&end>start);
let exists=true,length=1;
const c=vm.createContext({result:{fullName:'/out.eps',fsName:'/out.eps'},
    File:function(){this.exists=exists;this.length=length;},
    stage:(_,__,action)=>action(),fail:m=>{throw Error(m);}});
const code=source.slice(start,end);
vm.runInContext(code,c);
length=0;assert.throws(()=>vm.runInContext(code,c),/missing or empty/);
exists=false;length=1;assert.throws(()=>vm.runInContext(code,c),/missing or empty/);
```

## ISSUE-L007-MIX-TIMING — Mix ยังไม่มีเวลาแยกครบขั้นหลัก

- วันที่ 2026-12-30; สถานะ: `รอยืนยันผล`; ผู้ใช้ขอเวลารายขั้นทั้งหมดของ Mix หน่วยวินาทีโดยลดผลต่อส่วนอื่น
- สาเหตุจากโค้ด: stage() มี Elapsed แล้ว แต่ recover/source checks/path/slot preparation/layer state/VERIFY_OUTPUT บางส่วนเรียกตรงหรือ trace เองโดยไม่มีเวลา; CSV_COMMIT ครอบหลาย I/O จึงไม่รู้เวลาอ่าน/เขียนแต่ละรายงาน
- วิธีจริง: ใช้ stage()/seconds() เดิมครอบงานที่ขาดเวลาโดยไม่แก้ตัว logger; CSV แยก read state/write state/write detail/update status และคง WRITE_PLAN_CSV; MAP_A1 และ PLAN_CONSOLIDATION เติม timer ใน trace เดิม; ลบวัตถุช่องว่างใช้ stage รายวัตถุเหมือน duplicate/translate/remove เดิม
- OUTPUT มี START/PASS/FAIL พร้อมเวลาตั้งแต่เตรียมแผ่นจน CSV/status/log จบ รองรับ copy/full/skip; ล้าง timer หลังสำเร็จ/skip เพื่อไม่ให้ error ตอนสรุปรอบถูกบันทึกเป็น OUTPUT fail ซ้ำ; cleanup มี START/PASS/FAIL และ Elapsed รวมการคืนค่าแอป
- ไม่เปลี่ยน workflow/planner/mapping/validation/options/schema/paths/config marker; ไม่ต้อง Scan ใหม่จากงาน log; shared inspect/CSV ช่วยเพิ่มรายละเอียด Scan ด้วย; debug รายละเอียดย่อย master ขั้นหลัก
- ข้อจำกัด: เวลารวม UI/log I/O ภายในแต่ละขั้น และขั้นแม่รวมขั้นลูก ห้ามบวกเวลาซ้อนกัน; log รายวัตถุเพิ่ม I/O; error ก่อนเปิด log ยังรายงานทางข้อความและเวลารวมตามเดิม; หาก Illustrator ค้างใน call จะมี START แต่ยังไม่มีเวลาจบจน call คืนค่า
- หลักฐาน: ตรวจอ่าน callers/โค้ด/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ไม่มีแนวทางทดลองอื่นในรอบนี้ ยังไม่ยืนยัน Illustrator/NAS ดู CHANGELOG/HANDOFF

Self-check UPDATE_CSV_STATUS เตรียมไว้ ยังไม่ได้รัน ต้องรอคำสั่งผู้ใช้:

```javascript
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('mix-l007.js','utf8'),lines=[];
const row=Array(19).fill('');Object.assign(row,{0:'/out.eps',1:'1',5:'output',8:'/source.eps'});
const c=vm.createContext({seconds:()=> '0.01 s',log:(_,line)=>lines.push(line),
    csvRead:()=>[row],csvCommit:()=>{},fail:m=>{throw Error(m);}});
vm.runInContext(source.slice(source.indexOf('    var activeDebug='),source.indexOf('    // Each line is flushed')),c);
vm.runInContext(source.slice(source.indexOf('    function csvStatus('),source.indexOf('    function loadPlan(')),c);
vm.runInContext('activeDebug="debug";',c);
c.csvStatus({}, {fsName:'/out.eps'}, null, 'filled');
assert.strictEqual(row[3],'filled');
assert(lines.some(line=>line.includes('PASS | UPDATE_CSV_STATUS')&&line.includes('Elapsed=0.01 s')));
const error=Error('commit failed');c.csvCommit=()=>{throw error;};
assert.throws(()=>c.csvStatus({}, {fsName:'/out.eps'}, null, 'verified'),e=>e===error);
assert(lines.some(line=>line.includes('FAIL | UPDATE_CSV_STATUS')&&line.includes('Elapsed=0.01 s')));
```

## ISSUE-L007-NO-BOUNDARY-CHECK — ยกเลิกหยุดเมื่อวัตถุข้ามกรอบ

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`; ผู้ใช้ขอยกเลิกการตรวจ crosses slot boundary
- เดิม inspect ตรวจขอบ wrapper ของงาน A1 และ artwork ที่ owner/clippedBounds จับไม่ได้แต่ overlap กรอบแล้ว fail; helper overlaps/boundaryDetails มี caller เฉพาะ rejection นี้
- วิธีจริง: ลบสอง rejection และ helpers; wrapper ยังคง A1 mapping/ห้ามหลายงานใน wrapper เดียว; artwork ใช้ owner/clippedBounds เดิมก่อน หากไม่ได้ใช้ centerSlot ของ geometricBounds; นอกทุกกรอบเขียน SKIP UNASSIGNED_OBJECT และไม่ transfer ไม่เดาจับจากพื้นที่ overlap
- ข้อจำกัด: artwork ที่ยื่นกรอบจะย้ายทั้งก้อนและอาจทับกรอบข้างเคียง; วัตถุที่ center อยู่นอกทุกกรอบและ bounds จับไม่ได้ไม่ถูกเก็บไป transfer; finite/overlapping-slot guards ยังทำงาน; marker ใหม่ต้อง Scan ใหม่ ไม่มีการแก้ Normal/planner/schema/paths
- หลักฐาน: ตรวจอ่าน callers/ค้น references/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS ไม่มีแนวทางทดลองที่ล้มเหลวในรอบนี้ ดู CHANGELOG/HANDOFF

Self-check เตรียมไว้ ยังไม่ได้รัน ต้องรอคำสั่งผู้ใช้:

```javascript
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('mix-l007.js','utf8');
const c=vm.createContext({tol:0,fail:m=>{throw Error(m);}});
const first=source.indexOf('    function centerSlot('),last=source.indexOf('    function clippedBounds(',first);
vm.runInContext(source.slice(first,last),c);
const slots=[{b:[0,100,100,0]},{b:[100,100,200,0]}],crossing=[50,100,170,0];
assert.strictEqual(c.owner(crossing,slots),-1);
assert.strictEqual(c.centerSlot(crossing,slots),1);
assert.strictEqual(c.centerSlot([220,100,240,0],slots),-1);
assert.throws(()=>c.centerSlot([NaN,100,170,0],slots),/Invalid group bounds/);
```

## ISSUE-L007-REMOVE-ROW-TOLERANCE — เลิกใช้ rowTolerancePt

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`; ผู้ใช้ขอลบ config และส่วนที่เกี่ยวข้องโดยกระทบโค้ดอื่นน้อยที่สุด
- จากโค้ดเดิม rowTolerancePt ใช้จัดกลุ่มแถวใน inspect และบังคับทุกกรอบอยู่แถวเดียวตอน Scan รวมทั้งถูกเขียนใน log; การลบแค่ config จะทำให้การเทียบกับ undefined ไม่ทำงานตามเดิม
- วิธีจริง: ลบ config/log reference/row grouping loop และ single-row guard; ใช้ sort top มาก→น้อย แล้ว left น้อย→มากเมื่อ top เท่ากันที่มีอยู่เดิม คง sameSize และข้อความ error เฉพาะขนาด; marker frame-order-top-left บังคับ Scan ใหม่เพื่อป้องกัน mapping/source_slot เดิมคลาดจากการเรียงใหม่
- ข้อจำกัด: top ต่างกันแม้เล็กน้อยจะได้ลำดับต่างกันตามพิกัดจริง ไม่มีการรวมเป็นแถวใกล้เคียงอีก; ไม่เปลี่ยน toleranceCm ที่ผู้ใช้แก้, การย้าย/คัดลอก/cleanup/planner/CSV schema หรือ paths
- หลักฐาน: ตรวจอ่าน callers/ค้น references/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ยังไม่ยืนยันกรอบหลายแถว/พิกัดใกล้กันใน Illustrator/NAS ไม่มีแนวทางทดลองที่ล้มเหลวในรอบนี้ ดู CHANGELOG/HANDOFF ล่าสุด

## ISSUE-L007-OUTPUT-LAYOUT — โครงสร้างผลลัพธ์และไฟล์เต็มตามคำยืนยันล่าสุด

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`; ผู้ใช้ยืนยัน CSV/logs ที่ Destination root, EPS ที่เต็มแต่ต้นคงชื่อ/โฟลเดอร์ย่อย และ Mix outputs วางตรง EPS-MiXXX-[Scan ID]
- แนวทางก่อนหน้า: ย้าย CSV/logs เข้าโฟลเดอร์รอบและคง EPS subfolders ทั้งหมด ไม่ตรงผังที่ผู้ใช้ชี้แจง จึงคืน root state/view/report/logs และลบ planStore/ค้นแผนย่อย; ไม่ได้ทดลองย้ายไฟล์งานจริงและไม่ย้ายผลลัพธ์เก่าให้เอง
- วิธีจริง: planner แยก full sources เป็น full-copy outputs ก่อนและไม่นำเป็น Donor; partial ใช้ receiver-most/donor-least ตามขนาดจริงเดิม; full File.copy คงไบต์/ชื่อ/relative subfolders ตรวจ size/mtime ก่อน copy และ return/exists/size หลัง copy ใช้สถานะ verified เดิม; ไม่เปิด Mix/save/ปรับ config layers ของ full copy
- plannedFile กำหนด path เดียวกันสำหรับ CSV/loadPlan/log/resultFile; partial outputs flat ใน EPS-MiXXX-[Scan ID] และเลข Mix เฉพาะงานรวม; loadPlan เก็บ used indices เพิ่มภายในและห้าม full เป็น Donor/แผน copy ไม่ครบ; state schema 19 คอลัมน์เดิม output_order ยังรวม full+mixed
- Plan ทุก set ที่เลือกอยู่ root แม้ไม่มี output มี header อย่างเดียว; ไฟล์เต็มที่มี output เดิมจะสำรองก่อน copy ซ้ำตาม retry เดิม; copy fail/CSV fail หยุดและอาจมีไฟล์ปลายทางค้าง ใช้ backup/resume หลังแก้เหตุล้ม; การตรวจ size/mtime ไม่ตรวจพบการแก้ที่คงสองค่านี้
- marker layout ใหม่ต้อง Scan ใหม่เพื่อป้องกันอ่านแผนเก่าที่ path/Donor ต่างกัน; ต้นฉบับ EPS ไม่เขียนทับ; ตรวจอ่าน callers/diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS ดู CHANGELOG/HANDOFF ล่าสุด

Self-check เส้นทางและ full exclusion เตรียมไว้ ยังไม่ได้รัน ต้องรอคำสั่งผู้ใช้:

```javascript
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('mix-l007.js','utf8');
function File(path){this.fullName=path;this.fsName=path;}
const c=vm.createContext({File,pad:n=>String(n).padStart(2,'0'),fail:m=>{throw Error(m);}});
vm.runInContext(source.slice(source.indexOf('    function outputFile('),source.indexOf('    var activeDebug=')),c);
vm.runInContext(source.slice(source.indexOf('    function sameSize('),source.indexOf('    // Empty/consumed artwork')),c);
const sheets=[6,5,1].map((n,i)=>({file:new File('/src/sub'+i+'/job-L007-01.eps'),capacity:6,
    used:Array.from({length:n},(_,j)=>j),slots:[{b:[0,100,100,0]}]}));
const before=JSON.stringify(sheets),plan=c.planConsolidation(sheets),src={fullName:'/src'},dest={fullName:'/dest'};
assert.strictEqual(plan.length,2);
assert.strictEqual(plan[0].source,0);assert.strictEqual(plan[0].moves.length,0);
assert.strictEqual(plan[1].source,1);assert.strictEqual(plan[1].moves[0].source,2);
assert.strictEqual(plan[1].sequence,1);
assert.strictEqual(c.plannedFile(dest,src,sheets[0],0,'123').fullName,'/dest/sub0/job-L007-01.eps');
assert.strictEqual(c.plannedFile(dest,src,sheets[1],1,'123').fullName,'/dest/EPS-MiXXX-123/job-L007-Mix-01.eps');
assert.strictEqual(c.plannedFile(dest,src,sheets[2],2,'123').fullName,'/dest/EPS-MiXXX-123/job-L007-Mix-02.eps');
assert.strictEqual(JSON.stringify(sheets),before);
```

## ISSUE-L007-RUN-FOLDER — ผลลัพธ์กระจายอยู่ที่ Destination root

รายการนี้เป็นประวัติของแนวทางก่อนผู้ใช้ยืนยันผังล่าสุด ไม่ใช่พฤติกรรมปัจจุบัน; planStore และ self-check ด้านล่างถูกแทนด้วย ISSUE-L007-OUTPUT-LAYOUT แล้ว

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`; เดิม EPS อยู่ใน EPS-MiXXX-[plan ID] แต่ CSV และ logs อยู่ที่ Destination root ผู้ใช้ต้องการรวมผลลัพธ์ในโฟลเดอร์รอบและรักษาโฟลเดอร์เดิมของ EPS
- วิธีจริง: planStore คืน state/view/reportRoot ของ Scan ใหม่ใต้ EPS-MiXXX-[Scan run ID]; logs ใช้ reportRoot; EPS ใช้ outputFile/resultFile เดิมโดยคง relative subfolders เทียบ Source; ไม่มีการเปลี่ยน basename/path EPS หรือ schema
- Mix/updatePlanControls ใช้ planStore ค้นรอบล่าสุดจากเลข ID ซึ่งมี L007 state หรือ .bak; readResumePlan ตรวจ ID ตรงชื่อโฟลเดอร์ทั้ง state/backup และใช้ signature/config guards เดิม; state เสียของรอบล่าสุดจะหยุด ไม่ไล่ลองแผนเก่าเอง; ถ้าไม่มีโฟลเดอร์แบบใหม่ fallback root state แบบเดิม จึงคงใช้งานแผนเดิมได้ใน layout เดิม
- planFiles อ่าน companion files จาก reportRoot ของแผน; archiveFiles ยังใช้ Destination/backup และคง relative paths; แผนใหม่ไม่ทับ CSV รอบเก่าและไม่ได้ย้ายผลลัพธ์ที่มีอยู่จริง; หากเปลี่ยน Source ให้ Scan ใหม่ใน Destination เดิมเพื่อเริ่มแผนใหม่ (ไม่มีตัวเลือกค้นประวัติแผนตาม Source)
- หลักฐาน: ตรวจอ่าน callers/paths/diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ไม่มีแนวทางทดลองอื่นในรอบนี้ ยังไม่ยืนยัน Illustrator/NAS; ขั้นถัดไปรอคำสั่งทดสอบ Scan→Mix/resume/legacy/.bak ดู CHANGELOG/HANDOFF

Self-check เตรียมไว้ ยังไม่ได้รัน ต้องรอคำสั่งผู้ใช้:

```javascript
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('mix-l007.js','utf8'), files=new Set();
function Folder(path){this.fullName=path;this.name=path.split('/').pop();this.getFiles=()=>entries;}
function File(path){this.fullName=path;this.exists=files.has(path);}
let entries=[];
const c=vm.createContext({Folder,File});
const first=source.indexOf('    function planStore('),last=source.indexOf('    function updatePlanControls(',first);
vm.runInContext(source.slice(first,last),c);
const dest=new Folder('/dest');
assert.strictEqual(c.planStore(dest,'100').reportRoot.fullName,'/dest/EPS-MiXXX-100');
assert.strictEqual(c.planStore(dest).detail.fullName,'/dest/MiXXX_L007_state.csv');
entries=[new Folder('/dest/EPS-MiXXX-200'),new Folder('/dest/EPS-MiXXX-100'),new Folder('/dest/EPS-MiXXX-300')];
files.add('/dest/EPS-MiXXX-100/MiXXX_L007_state.csv');
files.add('/dest/EPS-MiXXX-200/MiXXX_L007_state.csv.bak');
assert.strictEqual(c.planStore(dest).reportRoot.fullName,'/dest/EPS-MiXXX-200');
assert.strictEqual(c.planStore(dest).planId,'200');
assert.strictEqual(c.planStore(dest).view.fullName,'/dest/EPS-MiXXX-200/MiXXX_L007_detail.csv');
```

## ISSUE-L007-EMPTY-GROUP-CENTER — ลบ Group ในกรอบว่างของ Receiver

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`; ผู้ใช้ชี้แจง Group แยกต่อกรอบในเลเยอร์ config ให้ตัดสินด้วยจุดกึ่งกลาง และเปลี่ยนคำขอ hide เป็นลบ
- สาเหตุจากโค้ด: inspect เดิมจัดกลุ่มที่ไม่มี A1 ด้วย bounds ทั้งก้อนและ tolerance ทำให้ Group ในกรอบว่างที่ยื่นขอบอาจหยุดจาก boundary error ก่อนถึงการลบ; clearEmptySlots ลบเป็น Group อยู่แล้วและเรียกเฉพาะ Receiver
- วิธีจริง: centerSlot จับจุดกึ่งกลาง geometricBounds ของ Group กับกรอบว่างก่อนใช้ owner เดิม ตรวจ bounds finite/กรอบทับซ้อน; ลบผ่าน clearEmptySlots และ log slot/type/name; ไม่ใช้ visible config เป็นเงื่อนไขลบ เลเยอร์ที่พิจารณายังเป็น transferLayers; คง Name/A1 wrapper guards และ empty-output verification
- ขอบเขต: ใช้ Group ที่เป็นลูกตรงของแต่ละเลเยอร์เหมือน collection เดิม ไม่แยกลูกใน wrapper หลายงาน; ล้าง Receiver ก่อน compact/เติมงาน ไม่ล้างกรอบว่างของ Donor; ต้นฉบับปิดโดยไม่ save; marker ใหม่ต้อง Scan ใหม่
- หลักฐาน: ตรวจอ่าน callers/โค้ด/diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ไม่มีแนวทางทดลองที่ล้มเหลวในรอบนี้; ยังต้องยืนยัน Illustrator/NAS รวม Group ยื่นขอบและจุดบนเส้นกรอบ ดู CHANGELOG/HANDOFF ล่าสุด

Self-check เตรียมไว้ ยังไม่ได้รัน ต้องรอคำสั่งผู้ใช้:

```javascript
const fs=require('fs'), vm=require('vm'), assert=require('assert');
const source=fs.readFileSync('mix-l007.js','utf8'), c=vm.createContext({fail:m=>{throw Error(m);},trace:()=>{}});
const first=source.indexOf('    function centerSlot('), last=source.indexOf('    function owner(',first);
vm.runInContext(source.slice(first,last),c);
const clear=source.indexOf('    function clearEmptySlots('), transfer=source.indexOf('    function transfer(',clear);
vm.runInContext(source.slice(clear,transfer),c);
const removed=[], group=name=>({typename:'GroupItem',name,remove(){removed.push(name);}});
const slots=[{b:[0,100,100,0],used:true,items:[{item:group('keep')}]},
    {b:[100,100,200,0],used:false,items:[{item:group('remove')}]}];
assert.strictEqual(c.centerSlot([80,120,220,-20],slots),1);
assert.strictEqual(c.centerSlot([90,100,110,80],slots),1);
assert.strictEqual(c.centerSlot([200,100,220,80],slots),-1);
assert.throws(()=>c.centerSlot([NaN,100,100,0],slots),/Invalid group bounds/);
assert.throws(()=>c.centerSlot([120,100,140,80],[slots[1],slots[1]]),/Overlapping slots/);
c.clearEmptySlots(slots);
assert.deepStrictEqual(removed,['remove']);
assert.strictEqual(slots[0].items.length,1);
assert.strictEqual(slots[1].items.length,0);
```

## ISSUE-L007-RECEIVER-ORDER — เลือก Receiver งานมาก/Donor งานน้อย

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`; เดิมเลือก Receiver/Donor ตามขนาดและ path ไม่ได้เรียงจำนวนงานตามคำขอล่าสุด
- วิธีใช้จริง planConsolidation เลือก remaining มากสุดเป็น Receiver และ remaining น้อยสุดที่ sameSize เป็น Donor จน Receiver เต็ม; เลขกรอบ Donor น้อย→มาก คง compact retained และ tie source order; layerConfigKey เปลี่ยน marker ให้ Scan ใหม่
- หาก capacity เท่ากัน การเติมแต่ละ Receiver จนเต็มยังให้จำนวนแผ่นตามจำนวนงาน; กรอบขนาดเท่ากันแต่ capacity ต่างกันอาจไม่ให้จำนวน output ต่ำสุด มี shortcut comment; ไม่เปลี่ยน copy/save/schema/Normal
- ตรวจอ่าน/diff เท่านั้น ยังไม่รันการทดสอบตามคำสั่งผู้ใช้ ไม่มีแนวทางทดลองอื่นในรอบนี้; ผู้ใช้เปลี่ยน hide Group เป็นลบแล้ว ดู ISSUE-L007-EMPTY-GROUP-CENTER และ HANDOFF ล่าสุด

Self-check เตรียมไว้ ยังไม่ได้รัน ต้องรอคำสั่งผู้ใช้:

```javascript
const fs=require('fs'), vm=require('vm'), assert=require('assert');
const source=fs.readFileSync('mix-l007.js','utf8');
const start=source.indexOf('    function sameSize(');
const end=source.indexOf('    // Empty/consumed artwork',start);
const c=vm.createContext({fail:message=>{throw Error(message);}});
vm.runInContext(source.slice(start,end),c);
const sheets=[1,4,2,5].map(n=>({capacity:6,used:Array.from({length:n},(_,i)=>i),slots:[{b:[0,100,100,0]}]}));
const before=JSON.stringify(sheets), plan=c.planConsolidation(sheets);
assert.strictEqual(plan.length,2);
assert.strictEqual(plan[0].source,3);
assert.strictEqual(plan[0].moves[0].source,0);
assert.strictEqual(plan[1].source,1);
assert.strictEqual(plan[1].moves[0].source,2);
assert.strictEqual(JSON.stringify(sheets),before);
const pieces=plan.flatMap(p=>p.retained.map(slot=>p.source+'/'+slot).concat(p.moves.map(m=>m.source+'/'+m.from)));
assert.strictEqual(pieces.length,12); assert.strictEqual(new Set(pieces).size,12);
```

## ISSUE-L007-CSV-REPORTS — CSV อ่านยากและต้องแยก Plan ตาม set

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`; detail เดิมรวม source/output และ metadata 19 คอลัมน์ อ่านแผนยาก ผู้ใช้ให้เทียบ detail/Plan/state ของ Normal
- สาเหตุจากโค้ด: loadPlan/csvStatus/resume ใช้ detail เป็น internal state จึงตัด metadata ทิ้งไม่ได้; ย้าย internal store.detail ไป MiXXX_L007_state.csv โดยคง schema/guards แล้วใช้ detail เป็น projection ผลลัพธ์ 5 คอลัมน์พร้อม BOM
- วิธีใช้จริง: csvCommit เขียน state ก่อน detail และ Plan 5 คอลัมน์ตามตัวอย่าง แยก MiXXX_Plan-set 6/3/2-[plan ID].csv ตาม capacity ของแผ่นรับ; ref_slot อิงแหล่งจริง ไม่ใช่ตำแหน่งหลัง compact; Receiver/Donor ตัดสินจาก source กับ template_source ส่วน Empty ไม่มี ref; แผนยังจับคู่ขนาดจริง
- updatePlanControls/run อ่านเฉพาะ state; ต้อง Scan ใหม่เมื่อมีเพียง detail รุ่นเก่า Scan สำรอง state/detail เดิมก่อนเขียน; planFiles ครอบ report companions .tmp/.bak ด้วย; resume sync reports จาก state ที่ตรวจผ่าน ใช้ lock/temp/rollback เดิม
- ข้อจำกัด: state และ reports ไม่ใช่ transaction เดียว ถ้า report เขียนไม่สำเร็จ state อาจใหม่กว่า report รอบหยุดและไม่ Auto Mix; ปิด Excel/ปลด lock แล้ว resume เพื่อ sync ใหม่ ห้ามแก้ state เพื่อบังคับรันต่อ; รายงานแต่ละ set ใช้ set ของแผ่นรับ แม้ Donor ต่างจำนวนกรอบเมื่อขนาดจริงเท่ากัน
- หลักฐาน: อ่านไฟล์ตัวอย่างที่ผู้ใช้ระบุและเทียบ Normal กับ L007 ตรวจอ่าน/diff เท่านั้น ไม่รันการทดสอบตามคำสั่งผู้ใช้; ยังไม่ยืนยัน Illustrator/Excel/NAS ไม่มีแนวทางทดลองที่ล้มเหลวในรอบนี้ ดู CHANGELOG/HANDOFF ล่าสุด

Self-check projection ด้านล่างเตรียมไว้ แต่ยังไม่ได้รัน ต้องรอคำสั่งผู้ใช้ก่อน:

```javascript
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const source = fs.readFileSync('mix-l007.js', 'utf8');
const start = source.indexOf('    function csvPlanReport(');
const end = source.indexOf('    function csvPlan(', start);
const context = vm.createContext({});
vm.runInContext(source.slice(start, end), context);
function row(kind, count, origin, template, slot) {
    const r = Array(19).fill('');
    Object.assign(r, {0:'output.eps',1:'1',5:kind,8:origin,9:slot,14:template,15:String(count)});
    return r;
}
const rows = [row('source',6,'A','A','4'), row('output',6,'A','A','4'),
    row('output',6,'B','A','2'), row('output',3,'','',''), row('output',2,'C','C','1')];
const six = JSON.parse(JSON.stringify(context.csvPlanReport(rows,6)));
assert.deepStrictEqual(six,[['output.eps','1','A','4','Receiver'],['output.eps','1','B','2','Donor']]);
assert.strictEqual(context.csvPlanReport(rows,3)[0][4],'Empty');
assert.strictEqual(context.csvPlanReport(rows,2).length,1);
assert.strictEqual(context.csvPlanReport(rows,4).length,0);
```

## ISSUE-L007-COLLECT-TIMING — COLLECT_FRAMES ต้องมีรายละเอียดและเวลาเป็นวินาที

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`; log เดิมมีข้อมูลราย path แต่ PASS มีเพียงจำนวนกรอบและไม่มีเวลาเฉพาะขั้น
- inspect เพิ่ม timer หลัง prepareLayers จนเรียงกรอบและบันทึกรายละเอียดเสร็จ แสดง Elapsed ผ่าน seconds() เป็น s, CutPaths/NotRectangle/BelowMinimumHeight/Frames ใน debug/master; debug เพิ่ม slot จริง/ขนาด cm/bounds หลังเรียง และกรณีไม่มีกรอบมี FAIL พร้อมเวลา
- ไม่รวมเวลา prepareLayers/IDENTIFY_A1; มี I/O เพิ่มต่อกรอบ เวลาเป็น wall clock รวมการเขียนรายละเอียด; ตรวจอ่าน/diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ไม่มีแนวทางทดลองอื่นในรอบนี้ ขั้นถัดไปรอคำสั่งทดสอบด้วย EPS จริง ดู CHANGELOG/HANDOFF

## ISSUE-L007-FRAME-SET — เลือก EPS ตามจำนวนกรอบ

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`; ผู้ใช้ต้องการเลือก 6, 3 หรือ 2 กรอบ โดยยังแสดงขนาดจริงเป็น cm
- ก่อนเปลี่ยน Scan รับทุกจำนวนกรอบ ไม่มีตัวเลือกตามจำนวน; วิธีที่ใช้คือเพิ่ม checkbox ใน mix-l007.js และกรอง slots.length หลัง inspect, บันทึกชุดใน CSV/log และตรวจชุดเมื่อ resume; planner ยังคงจับคู่ตามขนาดจริง
- แผน sizes เดิมใช้ต่อได้เมื่อจำนวนกรอบทุก source ถูกเลือก; แผนที่มีจำนวนอื่นต้อง Scan ใหม่; ไฟล์ที่ไม่เลือกยังถูกเปิดและ inspect ก่อนข้าม จึงอาจหยุดจากข้อผิดพลาดในไฟล์นั้น ไม่มีแนวทางทดลองอื่นในรอบนี้
- หลักฐาน: ตรวจอ่านโค้ดและ diff เท่านั้น ไม่รันการทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS; ขั้นถัดไปรอคำสั่งทดสอบ ดู CHANGELOG และ HANDOFF ล่าสุด

## ISSUE-NORMAL-RECEIVER-FALLBACK — Donor หมดแต่ปลายทางยังว่าง

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`
- อาการ/สาเหตุยืนยัน: redistributeFailed เดิมเลือกเฉพาะ ref_filename ต่างจาก failedReceiver จึงหยุดเติมเมื่อ Donor หมดทั้งที่ปลายทางยังว่าง
- วิธีใช้จริง: ต่อ Receiver rows จาก failed output ท้าย→ต้นหลัง Donor แรก→ท้าย; คง occupied future rows และใช้ allocation/clear-origin/CSV sync/role/retry/renumber เดิมทั้งหมด
- Receiver ที่ถูกส่งเปลี่ยนเป็น Donor ของปลายทางโดย ref_filename/ref_slot ไม่เปลี่ยน; Receiver ที่เหลือคงกรอบเดิม/no compact; ถ้าถูกดึงหมดใช้ absorbed_empty และไม่สร้าง/retry EPS นั้น
- ไฟล์/จุดเข้า: mix-normal.js — redistributeFailed queue; tests/save-recovery-tests.js และเอกสารสถานะ; ไม่แก้ L007/planner ปกติ/schema หรือไฟล์งานจริง
- เตรียม tests สำหรับ Donor ก่อน Receiver 3→2/Receiver 1 คงที่ และ Receiver ถูกดึงหมด 3→2→1/no retry/conservation; ไม่รันทดสอบใด ๆ ตาม AGENTS.md ตรวจอ่าน/formatting เท่านั้น ไม่มีการทดลองรันแนวทางแก้ในรอบนี้
- ยังไม่ยืนยัน syntax/runtime/Illustrator/NAS หรือแก้ native save cancelled; ขั้นถัดไปรอผู้ใช้ระบุขอบเขตทดสอบก่อนรัน ดู CHANGELOG/HANDOFF ล่าสุด

## ISSUE-NORMAL-SAVE-ORDER-NAMES — ชื่อ MIXED ต้องตามคิวบันทึกหลังเลื่อนแผ่น fail

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`
- ความต้องการ: เมื่อ 02 fail แล้วแผ่นเดิม 03/04/... ทำก่อน ให้ใช้เลขที่ต่อจากผลสำเร็จ ส่วนแผ่น fail retry ท้ายรอบด้วยชื่อใหม่และ Donor ที่เหลือลงช่องว่างเลขน้อยสุด
- สาเหตุในโค้ดเดิม:ชื่อ/ตัวแปร retry ผูก index แผนเดิม และไม่มี receiver identity แยกจากชื่อ output; คงช่องว่างของ Donor หลังส่งออกโดยไม่ pack ก่อน retry
- แก้ที่ redistributeFailed/loadPlan/csvPlan/csvRead/run: pack เฉพาะ failed Donors คง Receiver ตำแหน่งเดิม, reorder pending groups, renumber filenames ก่อน commit พร้อม template_source; runtime rebuild queue ใช้ source filepath เป็น retry key
- template_source เพิ่มเฉพาะ state schema 15 columns รองรับ legacy 14-column fixed-number state ผ่าน padding/fallback mapping; recovered outputs ตรวจ template อยู่ใน expected set และชื่อเป็นลำดับปัจจุบัน; config/signature/slot/unique-piece/conservation ยังอยู่
- ไม่ rename completed EPS; หาก completed legacy numbering มี gap จะหยุดให้เก็บผล/Scan แผนใหม่แทนการเดา ไม่แก้ไฟล์งานจริงหรือ L007; state/detail/Plan ไม่ใช่ transaction เดียวและ CSV error ยังหยุด
- เตรียม tests สำหรับ success 03→เลข02/failed receiver→เลข03, remaining Donors ลงช่องว่างแรก, Receiver identity หลัง rename, legacy state และหลาย save failures แต่ไม่รันตาม AGENTS.md; ตรวจอ่านและ diff formatting เท่านั้น ยังไม่ยืนยัน syntax/runtime/Illustrator/NAS
- ไฟล์: mix-normal.js, tests/normal-tests.js, tests/save-recovery-tests.js และเอกสารสถานะ; ไม่มีการทดลองรันแก้ปัญหาในรอบนี้

## ISSUE-NORMAL-RECOVERY-PLAN-FIRST — 03 ต้องทำแผนเดิมก่อนรับ Donor จาก 02 ที่ fail

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`
- อาการ/ความต้องการ: recovery เดิมรวมงาน failed กับงานของ future outputs ใน pool แล้วจัดใหม่ ทำให้ Donor เดิมของ 03 อาจถูกเปลี่ยน; ผู้ใช้ต้องการคงแผน 03 ทั้งหมดก่อน แล้วรับเฉพาะ Donor ของ 02 จาก MIX_slot น้อย→มาก
- วิธีใช้จริง: redistributeFailed เก็บเฉพาะ Donor rows (ref_filename ต่างจาก template ของ failed output) ตามลำดับแถวเดิม เติม future unfinished rows ที่ ref ว่างเท่านั้น ย้าย fields OID/source/source_slot/status ตามเดิม; ไม่ดึง Receiver ของ failed outputและไม่เปลี่ยน occupied future slots
- กรณี ref_filename เป็นต้นฉบับเดียวกับ receiver และ ref_slot ต่างจาก MIX_slot: เก็บ localSources จาก inspect ก่อนล้างช่อง ยกเว้น consumed removal ของชิ้นที่พัก ตรวจ cleared occupancy รวม local sources แล้ว transfer ลงปลายทางโดยไม่เปิด source ซ้ำ; retained เดิมไม่ถูกเลื่อนและ source references ไม่เปลี่ยน
- หลักฐาน: save-recovery-tests 5 scenarios ผ่าน รวม 8-frame case ที่ first Donor ต่างจาก last, original Receiver/Donor ของ 03 ต้องมี ref เดิม, own-source C ref_slot4→MIX_slot2 และ conservation 23/9 งานไม่มีซ้ำ/หาย; Normal 133 checks และ resume/CSV/save-diagnostics suites ผ่านทั้งสองโมดูล
- แนวทางที่ลอง/ผล: เปลี่ยน helper อย่างเดียวไม่พอ เพราะ loadPlan เดิมปฏิเสธ own-source ต่างกรอบและ runtime จะเปิดไฟล์เดิมซ้ำ; เพิ่ม local-source path เฉพาะกรณีนี้ Test ครั้งแรกพบ old loadPlan guard ยังอยู่หลัง scripted replacement ไม่ตรง CRLF จึงใช้ patch แก้แล้วผ่าน
- ไฟล์/จุดเข้า: mix-normal.js — redistributeFailed/loadPlan/run localSources/TRANSFER; tests/save-recovery-tests.js และเอกสารสถานะ; state/detail/Plan schemas และ normal planner ไม่เปลี่ยน
- ข้อจำกัด: retry/error guards เดิมยังมีผล ไม่แก้สาเหตุ native save cancelled/8700; ยังไม่ทดสอบ Illustrator/NAS จริง ไม่แตะ mix-l007.js หรือไฟล์งานผู้ใช้

## ISSUE-NORMAL-PLAN-REF-SLOT — Plan ไม่แสดงเลขกรอบต้นทาง

- วันที่ 2026-12-29; สถานะ: `รอยืนยันผล`
- ความต้องการ: เปลี่ยน header slot เดิมเป็น MIX_slot และเพิ่ม ref_slot เพื่อแยกกรอบปลายทางกับกรอบต้นฉบับชัดเจน
- วิธีจริง: csvPlanReport เพิ่ม r[9] (source_slot เดิมใน state) และแก้ header ทั้ง Scan WRITE_PLAN_CSV กับ csvCommit report sync เป็น MIX_filename/MIX_slot/ref_filename/ref_slot/role; ไม่แก้ mapping หรือคำนวณกรอบใหม่
- ref_slot เป็น 1-based ของไฟล์ใน ref_filename รวม Receiver และ Donor; Empty เป็นค่าว่าง; recovery คง source frame แม้ย้าย destination ใหม่
- หลักฐาน: Normal 133 checks ผ่านรวม header/role/empty/projection ตรง state, recovery throw/zero/persistent ผ่านพร้อม assert source frame ตรง state และ donor มี source/destination ต่างกัน, CSV helpers ทั้งสองโมดูลผ่าน; ไม่มีแนวทางแก้ที่ลองแล้วล้มเหลว
- ไฟล์: mix-normal.js, tests/normal-tests.js, tests/save-recovery-tests.js และเอกสารสถานะ; ยังไม่ทดสอบ Illustrator/Excel/NAS จริง ไม่แก้ L007/state/detail หรือ CSV เก่าของผู้ใช้โดยตรง

## ISSUE-RESUME-AUTO — ทำต่อจากแผนเดิมและกู้ state อัตโนมัติ

- วันที่ 2026-12-28; สถานะ: `รอยืนยันผล`; ผู้ใช้เลือกทั้ง Normal/L007, คงปุ่ม Scan/Mix แยก, ต้นฉบับเปลี่ยนให้หยุด, ไม่ตรวจ EPS ที่สำเร็จแล้ว และให้ recovery อัตโนมัติ
- สาเหตุยืนยัน: loadPlan เดิมรับเฉพาะ planned/planned_empty และ run ปฏิเสธ output ที่มีอยู่ จึงเริ่มใหม่เฉพาะ MIXED-02 ตามแผนเดิมไม่ได้; ไม่ใช่การแก้ต้นเหตุ Illustrator SAVE_EPS cancelled
- วิธีที่ใช้: loadPlan ตรวจ mapping เดิมพร้อมสถานะระหว่างทำงานและคำนวณ done ราย output (Normal saved/saved_empty; L007 verified/verified_empty); run ข้าม done โดยไม่แตะ EPS, คง Plan ID/ลำดับ/ชื่อเดิม และทำ pending ใหม่ทั้งแผ่นจาก source/donor บนดิสก์ ตรวจ size/mtime เฉพาะ sources ที่จำเป็นก่อนสำรองหรือเปิด EPS; L007 ตรวจ signature ของ source rows ให้สอดคล้องกันด้วย
- recovery: readResumePlan ใช้ CSV หลักที่ตรวจผ่านก่อน ถ้าเสีย/หายลอง .bak ที่ตรวจแผนผ่านและไม่ขัด Plan ID ที่อ่านได้; ไม่ใช้ .tmp เป็นแผน หากไม่มี candidate ใช้ได้จะหยุดให้เลือก Scan ใหม่ ไม่มีการเดากู้ EPS
- archiveFiles: สำรองเข้า Destination/backup/<เวลา-เหตุผล[-เลขกันชน]>/ รักษา relative paths ตรวจ copy/size ของทุกไฟล์ก่อน remove; remove บางไฟล์ไม่ได้พยายามคืน originals ที่ลบไปแล้วจากสำเนา และเก็บ backup ทั้งหมด; restore .bak จะเก็บ .bak ที่ root จน rename เป็น CSV หลักสำเร็จ จึงลอง recovery ใหม่ได้เมื่อปลด lock
- Scan ใหม่ย้ายเฉพาะ CSV plan/detail/state และ .tmp/.bak ของโหมดนั้น เก็บ output EPS เก่า/CSV อีกโหมด; resume ย้าย EPS pending ที่มีอยู่ก่อนสร้างใหม่; runtime copy/save/transfer/finish/verification เดิมยังอยู่ ไม่เปลี่ยน config/schema/version
- hidden folder: Folder ไม่มี hidden API ตามเอกสารที่ตรวจ จึงใช้ temporary .vbs ผ่าน File.execute ตั้ง FSO Folder.Attributes Or 2 และอ่านผลตอบกลับแบบมี timeout; path escape ด้วย VBS quoting ไม่ใช้ shell; helper ไม่สำเร็จหยุดก่อนย้าย originals ดูแหล่งอ้างอิงใน README
- ผลก่อนผู้ใช้สั่งหยุด tests: node tests/resume-tests.js ผ่านทั้งสองโมดูล ครอบคลุม fail02/resume, จำนวนงาน/identity ครบหลัง donor กลายเป็น target, stale tmp, missing state→bak, recovery เสีย, source changed, archive copy/remove failures+rollback, repeated fail backup ไม่ทับ, restore lock→retry และ external edit ระหว่าง backup; Normal regression ผ่าน 133 checks; csv-detail/save-eps-log tests ผ่านทั้งสองโมดูลก่อนเพิ่ม recovery ชุดท้าย
- การลองตัวช่วย hideBackup จริงผ่าน cscript ใน sandbox ไม่ผ่าน `Loading your settings failed (Access is denied)`; หยุด tests ตามคำสั่งผู้ใช้ ไม่ขอสิทธิ์หรือรันทดสอบเพิ่ม ไม่ได้ยืนยัน Windows Script Host บนเครื่องที่รัน Illustrator ว่าเสีย/ปิดอยู่; ไม่ได้ทดสอบ ScriptUI/Illustrator/NAS จริง
- ข้อจำกัด: เชื่อสถานะ done แม้ output ถูกลบ/แก้; size/mtime ไม่ตรวจการแก้ที่คงสองค่าเดิม; ไม่มีหลายผู้เขียนหรือ transaction ทนไฟดับข้าม CSV/EPS; หาก rollback ถูกล็อกด้วย สำเนายังอยู่ใน backup และต้องหยุด; recovery ไม่ค้นเลือกแผนย้อนหลังจากทุก backup folder
- จุดเข้า: folderRow/updatePlanControls, loadPlan, readResumePlan, validatePendingSources, archiveFiles/hideBackup/planFiles และ run ทั้งสองโมดูล; tests/resume-tests.js, tests/resume-mock.js และปรับ tests/normal-tests.js ตาม behavior ใหม่
- ขั้นถัดไป: ผู้ใช้ทดสอบด้วยสำเนางานทั้งสองโหมด โดยเฉพาะ Windows Script Host/hidden folder, เปิด Excel ค้าง, fail02 แล้ว resume และ Scan ใหม่; ไม่เผยแพร่ขึ้น NAS

## ISSUE-NORMAL-SIMPLE-DETAIL — detail อ่านยากจาก source rows และ metadata ภายใน

- วันที่ 2026-12-28; สถานะ: `รอยืนยันผล`
- อาการ/ความต้องการ: detail 14 คอลัมน์รวม source/output อ่านยาก ผู้ใช้อนุมัติแบบ 5 คอลัมน์เฉพาะผลลัพธ์ โดยให้กระทบโค้ดอื่นน้อยที่สุด
- สาเหตุยืนยัน: Mix อ่าน mapping/validation และสถานะจาก detail เดียวกัน จึงตัดคอลัมน์ใน input ตรง ๆ ไม่ได้โดยไม่รื้อ loadPlan/csvStatus
- วิธีใช้จริง: internal store.detail ใช้ MiXXX_state.csv รูปแบบเดิม; csvCommit เพิ่ม optional store.view เขียน MiXXX_detail.csv จาก output rows หลัง state commit เป็น MIX_filename/slot/OID/status/update_time ผ่าน writer เดิม; ชื่อย่อเป็น basename และมี BOM
- ต้อง Scan ใหม่เพื่อสร้าง state; Mix ที่มีแต่ legacy detail แจ้ง Scan first โดยไม่แตะไฟล์เก่า; public detail เป็น report ไม่รับ edits เป็น input และ Plan snapshot คงเดิม; ไม่เปลี่ยน L007
- หลักฐาน: Normal ผ่าน 133 mock checks รวม header/5 columns/output-only, projection ตรง state, OID ศูนย์นำหน้า/ช่องว่าง, state 14 คอลัมน์ครบ, Mix saved/saved_empty, legacy guard และ view lock ต้องไม่ทับ report เดิม/ไม่ Auto Mix/cleanup temp; csv-detail-tests ผ่านทั้งสองโมดูลยืนยัน helpers/lock/recovery เดิม
- ไฟล์/จุดเข้า: mix-normal.js — run store, csvCommit projection; tests/normal-tests.js; README/HANDOFF/CHANGELOG
- ข้อจำกัด: state และ report ไม่ใช่ transaction เดียว หาก view เขียนไม่ได้ state อาจใหม่กว่า report และรอบหยุด ต้องปิด Excel/เก็บผล/Scan ใหม่ตามสถานะ ห้ามแก้ state เพื่อบังคับรันต่อ; ยังไม่ทดสอบ Illustrator/Excel/NAS จริง ไม่มีแนวทางแก้ที่ลองแล้วล้มเหลวในรอบนี้

## ISSUE-NORMAL-READABLE-PLAN — รายงานแผน Scan สำหรับผู้ใช้

- วันที่ 2026-12-28; สถานะ: `รอยืนยันผล`
- ความต้องการ: เปิดอ่าน MIX_filename/slot/ref_filename/role หลัง Scan และวางแผนสำเร็จ โดยไม่ต้องแปล mapping ใน detail CSV เอง
- โค้ดเดิมมี csvPlan output mapping ครบแล้ว; ใช้ csvPlanReport แปลงเฉพาะ output rows ตามลำดับแผน เป็น Receiver/Donor/Empty ไม่สร้าง planner หรือ schema ใหม่
- เขียน Destination/MiXXX_Plan-[Scan id].csv หลัง detail commit ด้วย csvReplace optional header; UTF-8 BOM/quotes รองรับไทย/คอมมาและ full paths; WRITE_PLAN_CSV log ทั้งสองไฟล์; หากเขียนไม่สำเร็จ Scan หยุด ไม่ Auto Mix (detail อาจเขียนสำเร็จแล้ว)
- Mix ใช้ detail เช่นเดิม ไม่อ่านรายงานและไม่แก้ snapshot; retained/full copies เป็น Receiver, transferred เป็น Donor และ empty ref ว่าง; ทุกแถวใช้เลขกรอบปลายทางจริง 1-based
- หลักฐาน: Normal ผ่าน 125 mock checks รวม header/BOM, full/partial/empty roles, จำนวนแถวและ mapping ตรง detail, ไทย/คอมมา round-trip, Mix ไม่เขียนรายงานซ้ำ, Scan เปิดไฟล์ไม่สำเร็จต้องไม่มีรายงาน และ report write failure ต้องไม่เริ่ม Auto Mix; csv-detail-tests ผ่านทั้งสองโมดูลยืนยัน detail/lock/recovery เดิม
- ไฟล์/จุดเข้า: mix-normal.js — csvText/csvReplace optional header, csvPlanReport และ Scan WRITE_PLAN_CSV; tests/normal-tests.js; README/HANDOFF/CHANGELOG
- ไม่มีแนวทางแก้ที่ลองแล้วล้มเหลวในรอบนี้; ยังไม่ทดสอบ Excel/Illustrator/NAS จริง ไม่แตะ mix-l007.js, CSV/EPS/JSONL ของผู้ใช้ หรือเปลี่ยนพฤติกรรม copy/save

## ISSUE-CSV-LOCK-TEMP — CSV ถูกล็อกแล้วทิ้ง .tmp ขวางรอบถัดไป

- วันที่ 2026-12-28; สถานะ: `รอยืนยันผล`; ผู้ใช้เคยพบเปิด CSV ระหว่าง Mix แล้ว error จัดการ tmp ไม่ได้ ยังไม่มี log ของเหตุการณ์นั้นเพื่อยืนยันว่าเกิดจาก file lock จริง
- สาเหตุยืนยันจากโค้ดเดิม: csvReplace เขียน .tmp ก่อน rename detail→.bak ถ้า rename ล้มจะ throw ทันทีโดยไม่ลบ .tmp รอบถัดไปหยุด CSV recovery required; ไม่ใช่หลักฐานว่าสาเหตุ SAVE_EPS cancelled ใน ISSUE-NORMAL-SAVE-CANCELLED มาจาก CSV
- วิธีที่ใช้: ทั้ง mix-normal.js/mix-l007.js แก้เฉพาะ csvReplace/csvCommit ใช้ try/catch เก็บ original path เพราะ File.rename เปลี่ยน path ของ object; cleanup เฉพาะ temp ของ attempt นี้เมื่อไม่มี backup รอกู้และ original ยังอยู่ (หรือเป็นการสร้าง CSV ใหม่) ไม่ลบ recovery files ที่มีตั้งแต่เริ่ม; rollback ล้มเก็บ .bak/.tmp และหยุด
- เพิ่มข้อความ Close the CSV in Excel/other apps ก่อน retry และ File.error สำหรับ write/rename/remove; เพิ่ม stage CSV_COMMIT ใน debug/master ใช้ logger เดิม ไม่เพิ่ม dependency/schema/retry loop หรือเปลี่ยน planner/transfer/save EPS
- ข้อจำกัด: ป้องกันโปรแกรมอื่นเปิด CSV ไม่ได้ บางโปรแกรมเปิดอ่านโดยไม่ล็อกจึงไม่เกิด error; ถ้าติด lock จะหยุด ไม่ resume Mix อัตโนมัติ; EPS ที่ save แล้วคงอยู่และ CSV อาจยังไม่สะท้อนสถานะ ต้องเก็บหลักฐานแล้ว Scan ใหม่ก่อน Mix; หาก tmp ลบไม่ได้หรือ rollback ไม่สำเร็จยังต้องกู้ด้วยมือ ไม่ลบ .tmp/.bak เก่าเอง
- ตรวจ: node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล รวม backup lock, partial temp write, install fail/rollback สำเร็จ, rollback fail, temp cleanup fail, backup cleanup fail, retry helper หลังปลด lock, เก็บ recovery files เดิม และ CSV_COMMIT FAIL ในสอง log; node tests/a1-dev-tests.js --csv-mix ผ่าน 117 checks รวม lock หลัง EPS save เก็บ output/ปิดเอกสาร/ไม่ทิ้ง temp; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/Excel/NAS จริง
- แนวทางที่ลอง: คง transaction temp→backup เดิม ไม่เปิด detail แบบ write เพื่อ probe เพราะเสี่ยง truncate; Python runtime ใช้ไม่ได้ จึงใช้ Node แก้ไฟล์โดยคง line endings เดิม ไม่ได้ทดสอบ OS file lock จาก runtime เหล่านี้
- จุดเข้า: csvReplace, csvCommit ทั้งสองโมดูล; callers Scan csvPlan และ Mix csvStatus คง interface เดิม; tests/csv-detail-tests.js, tests/normal-tests.js; ขั้นถัดไปทดสอบปิด/เปิด CSV ด้วย Excel ระหว่าง Mix บน NAS โดยใช้สำเนางานและ Destination ใหม่

## ISSUE-LOG-DIAGNOSTICS — Review จุดเพิ่ม log ของ Scan/Mix

- วันที่ 2026-12-28; สถานะ: `ยังไม่แก้`; ตรวจ static code ทั้ง mix-normal.js/mix-l007.js ภายใต้การใช้งาน Illustrator หนึ่ง instance อ่าน/เขียน NAS ไม่ได้ทดสอบหลายผู้เขียนพร้อมกัน
- ช่องว่างที่ยืนยัน: stage/run เก็บ error หลักเป็น message และ line; SAVE_EPS ไม่มี metadata ปลายทางก่อน/หลังล้ม จึงต้องอ่านขนาดไฟล์เองใน ISSUE-NORMAL-SAVE-CANCELLED
- csvRead ตอนเริ่มทำงานอยู่ก่อนเปิด log; csvCommit/csvStatus/csvReplace ไม่มี stage แยก ทำให้การอ่าน CSV เสียก่อนเริ่มไม่มี log รอบใหม่ และ commit หลัง save ล้มอาจแสดง currentStep เป็น LOAD_CSV_PLAN แทน CSV
- prepareLayers/finishLayers/unlockLayers ไม่มี stage ของตน; หากตั้งสถานะ layer ไม่สำเร็จจะระบุได้เพียง inspect หรือขั้นก่อนหน้า ควรเพิ่ม stage ที่ caller พร้อม layer path เฉพาะเมื่อเกิด error
- Scan Normal ไม่เก็บ actual/expected ของขนาดที่ไม่ตรง; L007 selectedSize ไม่ตรงแล้ว close/continue โดยไม่ระบุเหตุผล ควร log SKIP พร้อมขนาดจริง/ขนาดที่เลือกและสรุปจำนวนรับ/ข้าม; ไม่ต้องเพิ่มทุกวัตถุ
- loadPlan ทั้งสองโมดูลใช้ข้อความ invalid เดียวหลายเงื่อนไข ควรเพิ่ม reason/row/output/slot และ expected/actual เฉพาะค่าที่ตรวจ พร้อม PlanId เชื่อม Scan→Mix; ไม่ dump OID/ข้อความชิ้นงานเพิ่ม
- แนวทางที่ลอง/ผล: อ่าน README, diff, callers และ tests/normal-tests.js, tests/csv-detail-tests.js, tests/a1-dev-tests.js; ไม่แก้ production หรือทดลองรัน ปัจจุบัน save failure test ตรวจ stop/cleanup/status แต่ยังไม่ตรวจรายละเอียด error ที่เสนอ
- ขั้นถัดไป: เพิ่ม error/save diagnostics และ CSV stages ก่อน แล้ว bootstrap/ชั้น layer/Scan rejection/plan rejection; ใช้ stage/trace เดิมภายในแต่ละโมดูล เก็บ original error หาก diagnostics อ่าน property หรือเขียน log ไม่สำเร็จ ทดสอบจำลอง save cancelled, CSV commit failure และ log-write failure โดยไม่ต้องเพิ่ม dependency

## ISSUE-NORMAL-SAVE-CANCELLED — Mix แผ่นที่ 2 บันทึกไม่สำเร็จและเหลือ EPS 0 ไบต์

- วันที่ตรวจ 2026-12-28; สถานะ: `ยังไม่แก้`
- Log เพิ่ม run 1798448821176 (plan 1798448797928) จาก attachment 70e49f3c-a1fd-4ad4-bd1e-fa27258bdc8e/Pasted text.txt: source และ Destination เป็น C: ทั้งคู่ แผ่น 01 save ผ่าน 16:08:14; แผ่น 02 `1226-27-ALL-6-N006-B-MIXED-02.eps` ล้ม 16:09:42 ที่ saveAs บรรทัด 1124, number=8700, message/description=the operation was cancelled, OutputExists=false ณ เวลา diagnostics; CSV_COMMIT ก่อน/หลังล้มผ่าน, cleanup ผ่าน Saved EPS=1 ไม่ได้ตรวจ output จริงเพิ่มเติม
- รอบนี้ยืนยันว่าอาการเกิดได้โดยไม่ใช้ NAS ทั้งต้นทาง/ปลายทาง และไม่มี CSV_COMMIT error ใน log; ยังไม่ได้ยืนยันต้นเหตุภายใน Illustrator หรือทดสอบเส้นทาง resume/backup เพราะรอบที่แนบเริ่ม output 01 และไม่มี SKIP COMPLETED_OUTPUT/BACKUP/RESTORE_PLAN
- ค้นข้อมูลเพิ่มพบรายงานเก่าเรื่อง Save in Background+script/custom dialog ที่ให้ข้อความเดียวกัน ทีม Adobe ระบุแก้ใน Illustrator 26.1.0: https://illustrator.uservoice.com/forums/601447-illustrator-desktop-bugs/suggestions/39115213-saving-operation-get-cancelled-when-save-in-backgr — เป็นเพียงเงื่อนไขให้ตรวจเทียบ ยังไม่ทราบ Illustrator version/preferences ของผู้ใช้ และไม่สรุปว่าเป็นสาเหตุรอบนี้
- รอบวิเคราะห์นี้แก้เฉพาะเอกสาร ไม่แก้ production/รัน tests ตามผู้ใช้สั่งหยุด; ถัดไปสอบถามเวอร์ชัน Illustrator/Save in Background และแยกการ save ด้วยมือจากเอกสารที่ผสมแล้วเมื่อพร้อม ไม่เปลี่ยน EPS options โดยเดา
- เพิ่ม diagnostics แล้ว: stage catch ของทั้ง Normal/L007 เฉพาะ name===SAVE_EPS เขียน INFO | SAVE_EPS_ERROR ลง debug/master สำหรับ name/number/message/description/line/fileName/stack ที่อ่านได้ และ OutputExists/OutputBytes (เฉพาะเมื่อไฟล์มีอยู่) ด้วย File ใหม่; ไม่เปลี่ยน saveAs/EPS options/retry/cleanup และยังไม่ทราบต้นเหตุ cancellation
- ตรวจ diagnostics: node tests/save-eps-log-tests.js ผ่านทั้งสองโมดูล รวม error object เดิม, code 0, output 0 ไบต์/ไม่มี output, getter อ่านไม่ได้, metadata/log เขียนไม่ได้, save สำเร็จและ stage อื่นไม่มี diagnostics; node tests/a1-dev-tests.js --csv-mix ผ่าน 133 checks และ node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; ยังไม่ทดสอบ Illustrator/NAS จริง ขั้นถัดไปเก็บ SAVE_EPS_ERROR จากรอบที่ล้ม
- หลักฐานเพิ่ม: ผู้ใช้แนบ Pasted text.txt ของ Normal v0.2.2, Mix run 1798443043203, plan 1798443019928; เปลี่ยน Destination เป็น C:\Users\GC-DESIGN-42\Desktop\!!! testing_Area\. test-MiXXX\N003\output-1226-27 แต่ source ยังอยู่ V: เดิม
- รอบใหม่นี้ log บรรทัด 685–697: SAVE_EPS แผ่น B-MIXED-02 ล้มเวลา 14:33:25 ด้วย the operation was cancelled (0.82 s), Line 966 ตรง destDoc.saveAs ในโค้ดปัจจุบัน; Saved EPS=1 และ cleanup ปิดเอกสารผ่าน แผ่น E-MIXED-01 save ผ่านเวลา 14:31:57
- CSV_COMMIT ก่อน save และหลัง catch ผ่าน ไม่มี FAIL CSV_COMMIT ในข้อความที่แนบ จึงไม่มีหลักฐานว่า CSV lock/tmp เป็นเหตุของการหยุดรอบนี้; เปลี่ยนปลายทางเป็น local แล้วยังเกิดอาการเดิม แสดงว่า NAS ปลายทางไม่ใช่เงื่อนไขจำเป็น แต่ยังไม่ตัด source บน NAS/ข้อมูลในเอกสาร/สภาพ Illustrator
- ข้อจำกัดรอบใหม่: อ่านเฉพาะ log ที่แนบและเทียบโค้ด ไม่ได้ตรวจไฟล์ output บน Desktop จึงยังไม่ยืนยันว่าแผ่น 02 รอบใหม่นี้มีขนาด 0 ไบต์; ยังไม่ทราบเหตุภายใน Illustrator และยังไม่ได้เพิ่ม save diagnostics/ทดลอง save ซ้ำ
- หลักฐาน: MiXXX_detail.csv และ logs/Scan-1798435899310-debug.txt, logs/Mix-1798435929853-debug.txt ใต้ V:\002 GC Design\062 Sticker Shopee\N\NAME-N003-N004-N006\20261226-27; log ระบุ Normal v0.2.0
- Scan สำเร็จ 13 inputs/45 ชิ้น วางแผน 3 outputs (16/16/13 ชิ้น); Mix log บรรทัด 659–665 ระบุ SAVE_EPS แผ่นที่ 2 เริ่ม 12:34:59 แล้วล้มเวลา 12:35:00 ด้วย `the operation was cancelled`, Line: 926, Saved EPS: 1; TRANSFER ก่อนหน้านั้น PASS และ cleanup CLOSE_EPS PASS
- ยืนยันจุดล้ม: mix-normal.js run เรียก destDoc.saveAs(result,new EPSSaveOptions()) ที่บรรทัด 926; ยังไม่ทราบสาเหตุภายใน Illustrator ที่ยกเลิก ไม่อาจสรุปว่าเกิดจากผู้ใช้กด Cancel, EPS content หรือ NAS จากข้อความนี้เพียงอย่างเดียว
- failed 16 แถวเป็น output เดียว: catch เรียก csvStatus(store,result,null,"failed") เพื่อเปลี่ยนทุกช่องของแผ่น ไม่ใช่ 16 errors; CSV มีแผ่น E-MIXED-01 saved 16 แถว, B-MIXED-02 failed 16 แถว, C-MIXED-03 planned 13/planned_empty 3 แถว
- ตรวจไฟล์ปลายทางจริง: 1226-27-ALL-N006-E-MIXED-01.eps = 12,729,790 ไบต์; 1226-27-ALL-N006-B-MIXED-02.eps = 0 ไบต์; ไม่พบแผ่น 03 ณ เวลาตรวจ แผ่นแรกยังไม่ได้เปิดตรวจเนื้อหา
- ผลต่อการรันซ้ำ: loadPlan รับเฉพาะ planned/planned_empty จึงไม่ resume CSV นี้; ต้องเก็บหลักฐานเดิมและ Scan ใหม่ก่อน Mix (ใช้ Destination ใหม่ช่วยแยกรอบ) ห้ามถือไฟล์ 0 ไบต์เป็นงานสำเร็จ
- แนวทางที่ลอง/ผล: session sandbox ไม่เห็น V: และ UNC ถูกปฏิเสธ; อ่านไฟล์ที่ผู้ใช้ระบุผ่านสิทธิ์นอก sandbox สำเร็จ แล้วเทียบ log/CSV/ขนาด output กับโค้ดจริง ไม่มีการแก้ EPS/CSV หรือ production และยังไม่ได้ทดลอง save ซ้ำ
- ขั้นถัดไป: ทำสำเนา inputs/ใช้ Destination ใหม่ แล้วทดสอบแผ่นที่ล้มใน Illustrator พร้อมเก็บข้อความ/รายละเอียดข้อผิดพลาดการ save; เปรียบเทียบการบันทึกบน local disk กับ NAS เพื่อแยกสาเหตุ โดยคงไฟล์หลักฐานเดิม

## ISSUE-NORMAL-RANKED-PLAN — เปลี่ยนจากลำดับไฟล์เป็น full-first/งานมากรับจากงานน้อย

- วันที่ 2026-12-26; สถานะ: `รอยืนยันผล`
- ความต้องการ: copy full inputs ก่อนทั้งหมด แล้วเลือกแผ่นงานมากเป็นปลายทาง รับงานจากแผ่นงานน้อย โดยคงกรอบท้าย→ต้น/no compact และลดผลกระทบส่วนอื่น
- สาเหตุยืนยัน: planner เดิมวนตาม source path และใช้ไฟล์ถัดไปเป็นผู้ส่ง จึงไม่เลือกตาม occupancy แม้ runtime/CSV รองรับ source indices อิสระอยู่แล้ว
- วิธีใช้จริง: แยก full outputs ก่อนตามลำดับ source; เก็บรายการ partial source indices เรียง used count มาก→น้อย/tie index เดิม ใช้ head เป็น target/tail เป็นผู้ส่งและ pop กรอบท้าย; ไม่ mutate sheets/used และไม่เปลี่ยน CSV schema หรือ runtime
- Scan/csvPlan และ loadPlan เรียก planner เดียวกัน ลำดับ/ชื่อ MIXED จึงตรงกัน และแผนเก่าที่ไม่ตรงถูกปฏิเสธก่อน copy/save; ให้ Scan ใหม่ก่อน Mix
- หลักฐาน: Normal ผ่าน 114 mock checks รวม full-first, ตัวอย่าง occupancy 2/8/5/1/8/6 ได้ outputs 8/8/8/6, source immutability/determinism และ 64 ชุดจำนวนงานในแผ่นละ 4 กรอบได้ ceil(total/4) พร้อมไม่มีชิ้นงานซ้ำ/หาย; Scan→Mix 5 inputs ตรวจ D-full copy ก่อน B-target แล้ว C-final partial, ผู้ส่ง F/A และ OID/ตำแหน่งจริง; stale order CSV ต้องหยุดก่อน output
- node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; tests เดิมล้มตามคาดที่ลำดับ full-first/receiver และ donor tie เปลี่ยน จึงปรับ expected order และปรับ gap fixture ให้ target มีงานมากกว่าโดยคงการทดสอบ tail-first/CSV gap batches/no compact; ไม่มีการเปลี่ยน copy/save เพื่อทำให้ tests ผ่าน
- ไฟล์/จุดเข้า: mix-normal.js — planConsolidation และ comment จุดเรียก; tests/normal-tests.js; README/HANDOFF/CHANGELOG
- ข้อจำกัด: ใช้จำนวนงานเป็นลำดับความสำคัญ จำนวน output ต่ำสุดรับรองเฉพาะ capacity เท่ากัน; ไม่มีการแบ่งกลุ่มขนาด/เพิ่ม config; full copies คง afterMove เดิมไม่ใช้ และปัญหา cleanup/log ก่อนหน้ายังไม่แก้; ไม่แตะ L007/ไฟล์งานจริง
- ถัดไป: Scan ใหม่และตรวจ full-first/ลำดับ MIXED/จำนวนงานและตำแหน่งใน Illustrator/NAS จริง พร้อมวัดเวลา ซึ่งยังไม่ได้รันในรอบนี้

## ISSUE-NORMAL-TAIL-NO-COMPACT — ดึงงานจากท้าย donor โดยไม่เลื่อนงาน retained

- วันที่ 2026-12-26; สถานะ: `รอยืนยันผล`
- เงื่อนไข/ความต้องการ: ผู้ใช้ต้องการดึงกรอบที่มีงานจากเลขมากไปน้อยภายใน donor แต่คงลำดับไฟล์เดิม และยกเลิกการ compact งานที่เหลือไปทางซ้าย
- สาเหตุยืนยันจากโค้ดเดิม: planner ใช้ shift และจอง retained ที่ 0..count-1; csvPlan/loadPlan บังคับ mapping เรียงติดกัน; run เรียก compactRetained และใช้ filled เป็นเลขช่องรับงาน จึงเปลี่ยน pop อย่างเดียวไม่ได้
- วิธีใช้จริง: occupied[retained[j]], donor pop, CSV retained ใช้เลขกรอบเดิม, loadPlan ตรวจ from===slot และ retained/moves ตรง expected plan; run ใช้ move.to และลบ compact helper/stage; filled คงเป็นจำนวนชิ้น ไม่ใช่เลขกรอบ; CSV batches แยกเมื่อกรอบรับงานไม่ต่อกัน
- คงการลบ consumed และ VERIFY_CLEARED_SLOTS ก่อนเติม/save (บทเรียน ISSUE-CONSUMED-OVERLAP ยังมีผลแม้ไม่ compact); คง full input copy/no-open, MIXED order, Auto Mix และ no JSONL/history/output reopen
- หลักฐาน: node tests/a1-dev-tests.js --csv-mix ผ่าน 104 checks; A งานกรอบ 1/3 รับ B กรอบ 4→2 และ 2→4, B เหลือกรอบ 1; อีกกรณี B เหลือกรอบ 2 ต้องคงกรอบ 2; แผ่นเดียวกรอบ 2/4 คงช่องว่าง 1/3; mock translate ของ retained โยน error หากถูกเรียกแต่ Scan→Mix ยังผ่าน; ตรวจ OID จริงรายกรอบและ saved_empty ตามตำแหน่ง
- ตรวจเพิ่มเติม: donor หลายไฟล์ยังเรียงไฟล์เดิมแต่ดึงท้ายแต่ละไฟล์, CSV filled ไม่ครอบ retained คั่นกลาง, แผนดึงจากต้น/compact เดิมหยุดก่อนเปิด/save output; failed consumed removal ยังหยุดก่อน save ถัดไป; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล
- แนวทางที่ลอง/ผล: ใช้ planner/CSV/runtime เดิม ไม่เพิ่ม abstraction/schema/config; rejection fixtures ครั้งแรกคืน wrapper แทน Document จึง Scan fail และไม่มี rows ให้ทดสอบ แก้ .doc และเพิ่ม assert ว่า Scan สำเร็จก่อนแก้ CSV แล้วผ่าน
- ไฟล์/จุดเข้า: mix-normal.js — planConsolidation, csvPlan/loadPlan, run TRANSFER/CSV batch; tests/normal-tests.js; README/HANDOFF/CHANGELOG
- ข้อจำกัด/ขั้นถัดไป: ต้อง Scan ใหม่ก่อน Mix เมื่อเปลี่ยนกติกานี้; final partial อาจมีช่องว่างต้นแผ่น/ระหว่างงานตามที่คงตำแหน่งเดิม; ยังไม่ทดสอบ EPS/Illustrator/NAS จริงหรือวัดเวลา ไม่แก้ mix-l007.js และไม่แก้ปัญหา log/cleanup เดิมในรอบนี้

## ISSUE-NORMAL-AUTO-MIX — ตัวเลือกเริ่ม Mix ต่อจาก Scan โดยไม่ต้องกดอีกครั้ง

- วันที่ 2026-12-26; สถานะ: `รอยืนยันผล`
- เงื่อนไข/ความต้องการ: ผู้ใช้ต้องการ checkbox ใน Normal ให้สร้าง EPS ต่อทันทีเมื่อ Scan สำเร็จ; default ต้องยังจบที่ Scan เพื่อไม่เริ่มเขียน output โดยไม่ได้เลือก
- โค้ดเดิม: ปุ่ม Scan เรียก run(3) แล้ว alert ทุกครั้ง ต้องปิด alert และกด Start [ Mix ] เอง
- วิธีใช้จริง: autoMix checkbox ใต้ Destination เริ่ม false; run ใช้ completed/mixNext ให้ mode 3 ที่สำเร็จและ cleanup ไม่ error เรียก run(1) หลังคืนค่า app โดยข้าม Scan alert; mode 1 ไม่ chain ต่อ จึงไม่มี recursive loop ไม่จำกัด; ปุ่มและ checkbox ยังปิดระหว่างสอง phase
- หลักฐาน: node tests/a1-dev-tests.js --csv-mix ผ่าน 90 checks รวม Node VM syntax, ค่าเริ่มต้น off, unchecked/checked flow, alert เดียวตอนจบ, Scan/Mix logs แยก, Scan fail ไม่สร้าง Mix log, auto full input เปิดเพียง Scan แล้ว copy, manual Mix, zero-work และ save failure คืน controls/cleanup; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล
- แนวทางที่ลอง/ผล: ใช้ run เดิมต่อกันเพียงสอง phase ไม่เพิ่ม wrapper/task queue/config; ไม่มีแนวทางแก้ที่ลองแล้วล้มเหลวในรอบนี้
- ไฟล์/จุดเข้า: mix-normal.js — dialog autoMix, run completed/mixNext และ finally; tests/normal-tests.js; README/HANDOFF/CHANGELOG
- ข้อจำกัด: ตัวเลือกคงเฉพาะ dialog ที่เปิดอยู่ ไม่บันทึกข้ามการเปิดสคริปต์; ยังไม่มี Stop ระหว่างรันและไม่แก้ native calls ที่ไม่คืนค่า หรือปัญหา cleanup/log จาก review ก่อนหน้า
- ถัดไป: ทดสอบ checkbox/ข้อความไทย/layout และ Scan→Mix/full copy/error บน Illustrator/NAS จริง; ภาพหน้าต่างที่ให้ผู้ใช้เป็นภาพร่างข้อความ ไม่ใช่ screenshot จาก Illustrator

## ISSUE-NORMAL-FULL-COPY — ไฟล์เต็มยังถูกเปิดซ้ำใน Mix เพื่อบันทึกชื่อใหม่

- วันที่ 2026-12-26; สถานะ: `รอยืนยันผล`
- อาการ/เงื่อนไข: source เต็มทุกกรอบจาก Scan และไม่มีการย้ายงาน แต่ Create EPS เดิมยัง OPEN/FIT/INSPECT/clear/finish/saveAs; ผู้ใช้ต้องการคัดลอกเป็นชื่อใหม่ตรง ๆ
- สาเหตุยืนยัน: run เดิม read(target.file) ก่อนแยกเงื่อนไข full แม้ planner ข้าม full donor แล้ว; source_signature ถูกเขียนใน CSV แต่ loadPlan ยังไม่ใช้ตรวจไฟล์สำหรับ fast path
- วิธีใช้จริง: OUTPUT_PLAN ระบุ COPY_FULL/MIX ร่วมกันทั้งสองโหมด; full branch อยู่ก่อน read ใช้ File.copy หลังเช็ก exists/size/mtime เทียบ Scan และป้องกัน output เดิม; ตรวจ copy return/exists/size แล้วนับ saved, CSV saved และ status Copied; log SKIP OPEN_EPS/COPY_EPS ทั้ง debug/master
- Scan ยังเปิดทุกไฟล์เพื่อยืนยัน occupancy; partial inputs ที่ Mix จนเต็มยังต้องเปิด/ย้าย/save ตามเดิม; ไฟล์เต็มคัดลอกไบต์ตรงและไม่เปลี่ยนสถานะเลเยอร์ตาม afterMove
- loadPlan เก็บ signature จาก source rows ตรวจให้ตรงกัน และ full output ต้อง retained ครบ/no moves; schema เดิมและชื่อ MIXED เดิม แผน planned ที่มี signature/config/ชื่อถูกต้องยังใช้ได้ ไม่สร้าง JSONL/history
- หลักฐาน: Node VM syntax + node tests/a1-dev-tests.js --csv-mix ผ่าน 79 checks; ตั้ง app.open ให้ throw หากเปิด full input ใน Mix แล้วยังผ่านทั้ง mixed/all-full batches, ตรวจสำเนาตรงไบต์และคง layer state, saved/progress/ชื่อ/ลำดับ/CSV; source size/mtime/missing, existing output, copy false/short และ full-plan tampering ต้องหยุด; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล
- แนวทางที่ลอง/ผล: ใช้ข้อมูล occupancy/signature ที่มีอยู่และ File.copy ไม่เพิ่ม schema/config/dependency; mock File เติม metadata/source bytes/copy เฉพาะชุด Normal เพื่อทดสอบ I/O ที่ไม่เปิด Illustrator; ไม่มีแนวทางแก้ที่ลองแล้วล้มเหลวในรอบนี้
- ไฟล์/จุดเข้า: mix-normal.js — loadPlan, OUTPUT_PLAN ใน run, VALIDATE_FULL_SOURCE/COPY_EPS; tests/normal-tests.js; README/HANDOFF/CHANGELOG
- ข้อจำกัด: size/mtime ไม่ยืนยันเนื้อหาหากถูกแก้โดยคงสองค่าเดิม; copy ล้มเหลวอาจทิ้ง output ไม่ครบและต้องตรวจเองก่อนลองใหม่; ใช้งานผู้ใช้เดียว/ไม่แก้ต้นฉบับพร้อมกัน ปัญหา log/cleanup จาก review ก่อนหน้ายังไม่แก้; ไม่แตะ mix-l007.js หรือ NAS/EPS ของผู้ใช้
- ขั้นถัดไป: ทดสอบ Scan→Mix ใน Illustrator/NAS จริงทั้ง full/partial และวัดเวลา; ยืนยันว่าต้องการคงต้นฉบับเต็มทั้งไบต์ตามวิธี copy ไม่มีการใช้ afterMove กับสำเนาเหล่านั้น

## ISSUE-LOG-FILENAMES — ชื่อ log ต้องระบุโหมด Scan/Mix

- วันที่ 2026-12-26; สถานะ: `รอยืนยันผล` (Node ผ่าน ยังไม่ทดสอบ Illustrator/NAS)
- อาการ/เงื่อนไข: ชื่อเดิม MiXXX[run id]-debug.txt และ MiXXX[run id]-Master log.txt ไม่ระบุโหมด ผู้ใช้ขอขีดหลัง MiXXX, โหมด Scan/Mix และท้าย master ตัวพิมพ์เล็ก
- สาเหตุยืนยัน: run ของทั้งสองโมดูลต่อชื่อจาก id โดยตรง ไม่มี mode ใน filename
- วิธีใช้จริงล่าสุด: logPrefix=logs.fullName+"/"+(mode===3?"Scan":"Mix")+"-"+id; debug ต่อ -debug.txt, report ต่อ -master.txt; ตามคำขอเพิ่มเติมย้าย Mode หน้าสุดและตัด MiXXX ออก คง run id ของแต่ละรอบ/เนื้อหา/ไฟล์เก่า
- แนวทางที่ลอง: แก้เฉพาะจุดประกอบชื่อ ไม่เพิ่ม config/helper; ไม่มีแนวทางแก้โค้ดที่ลองแล้วล้มเหลว; legacy DEV test ที่อิงชื่อเวอร์ชันเก่าไม่เปลี่ยน
- ไฟล์/ฟังก์ชัน: mix-normal.js/mix-l007.js — run; tests/csv-detail-tests.js ตรวจชื่อเต็มทั้งสองโหมดโดยรันบล็อกประกอบชื่อจาก source จริง
- หลักฐาน: node tests/csv-detail-tests.js ผ่านทั้งสองโมดูลรวม syntax/CSV และชื่อ debug/master ทั้ง Scan/Mix; node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks
- ข้อจำกัด/ขั้นถัดไป: ตรวจชื่อจาก Scan→Mix ใน Illustrator/NAS จริง; เครื่องมือภายนอกที่ค้นชื่อเก่าต้องปรับ pattern เอง ไม่เปลี่ยนชื่อ log เก่าย้อนหลัง

## ISSUE-NO-JSONL — ยกเลิก Frame Data.jsonl ทั้งสองโหมด

- วันที่ 2026-12-26; สถานะ: `รอยืนยันผล` (ผ่าน Node mocks ยังไม่ทดสอบ Illustrator/NAS)
- อาการ/เงื่อนไข: Mix สร้าง Frame Data.jsonl ภายใต้โฟลเดอร์ EPS-MiXXX; ผู้ใช้ขอเลิกสร้างทั้ง Normal และ L007
- สาเหตุยืนยัน: run สร้าง frameFile และเรียก recordFrames ตอน layout/filled/saved หรือ verified; recordFrames ใช้ quote และ writeLines บันทึก JSON
- วิธีที่ใช้จริง: ลบ frameFile/ทุกจุดเรียก recordFrames และ helper recordFrames/quote ที่ไม่มี caller อื่นในทั้งสองโมดูล; คง writeLines สำหรับ debug/Master log และไม่แก้การสร้าง EPS/detail CSV หรือ checks เดิม
- แนวทางที่ลอง: ลบตัวเขียนที่ไม่ใช้โดยตรง ไม่เพิ่ม flag/config; ไม่มีแนวทางแก้โค้ดที่ลองแล้วล้มเหลว
- หลักฐาน: node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks รวม Scan→Mix/full/partial ไม่สร้าง JSONL, EPS/CSV/cleanup ยังผ่าน; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูลพร้อม syntax และ assert ว่าไม่มี .jsonl/recordFrames/WRITE_FRAME_DATA ใน source
- ข้อจำกัด/ขั้นถัดไป: ไม่มี JSONL snapshots ใหม่สำหรับตรวจพิกัด/occupancy ย้อนหลัง; ไฟล์ JSONL เก่าไม่ถูกแตะ; ตรวจ Illustrator/NAS จริงทั้งสองโหมด โดย L007 รอบนี้ยังไม่รัน Scan→Mix เต็ม

## ISSUE-CSV-NO-HISTORY — ยกเลิก history CSV ทั้งสองโหมด

- วันที่ 2026-12-26; สถานะ: `รอยืนยันผล` (ผ่าน Node mocks ยังไม่ทดสอบ Illustrator/NAS)
- อาการ/เงื่อนไข: Scan/Mix สร้าง history สะสมทุกครั้งที่บันทึก detail; ผู้ใช้ขอเลิกสร้างในทั้งสองโหมด และเดิม Mix หยุดเมื่อ history หาย
- สาเหตุยืนยัน: csvCommit อ่าน/concat/เขียน store.history ก่อน detail; run ตรวจ existence และอ่าน history อีกครั้ง
- วิธีใช้จริง: ลบ history ออกจาก store, csvCommit และ preflight ใน run ของ mix-normal.js/mix-l007.js; detail ยังคง validation, timestamp, expected guard และ csvReplace temp/backup ตามเดิม; history เก่าไม่ถูกอ่านหรือแก้ไข
- แนวทางที่ลอง: ตัด dependency ตรงจุดเดิม ไม่เพิ่ม flag หรือเปลี่ยน schema; ไม่มีแนวทางแก้โค้ดที่ลองแล้วล้มเหลว
- หลักฐาน: node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล รวมสร้าง/อัปเดต detail โดยไม่มี history, history เก่าเสียไม่กระทบ/ไม่ถูกแก้, quoting/timestamp, external edit, corrupt detail และ .tmp recovery guards; node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks รวม Scan→Mix ไม่สร้าง history
- ข้อจำกัด/ขั้นถัดไป: ไม่มี snapshot history ใหม่ให้ย้อนดู; ตรวจ Scan→Mix ใน Illustrator/NAS จริง โดย L007 รอบนี้ทดสอบ CSV helpers/syntax ยังไม่รัน workflow เต็ม; แผน detail ต้องผ่านกฎเดิมและแผน completed ยังต้อง Scan ใหม่

## ISSUE-NORMAL-NO-REOPEN — เลิกเปิด output กลับมาตรวจหลัง save

- วันที่ 2026-12-25; สถานะ: `รอยืนยันผล`
- เงื่อนไข/ความต้องการ: ผู้ใช้ไม่ต้องการเปิด EPS กลับมาตรวจเมื่อถึงขั้น save แล้ว เพื่อลดขั้นตอน; ยังไม่ได้วัดเวลาที่ประหยัดได้
- สาเหตุยืนยันจากโค้ด: หลัง saveAs/close เดิมเรียก read(result), finishLayers verify และ inspect ซ้ำทุก output แล้วจึงลง verified
- วิธีที่ใช้จริง: run saveAs สำเร็จแล้วเพิ่ม saved, ปิดเอกสารและเขียน saved metadata โดยไม่ read output; คง pre-save inspection/VERIFY_CLEARED_SLOTS/จำนวนงานตรงแผน/afterMove; ใช้กับทุก output รวมไฟล์เต็มและแผ่นสุดท้ายไม่เต็ม
- CSV saved/saved_empty แทน verified; recordFrames event saved มี frame bounds/used ทั้งหมดจาก targetSlots ในหน่วยความจำ; log/error/END ใช้ Saved EPS; schema ไม่เปลี่ยน แผนที่ยัง planned และ config/ชื่อเข้ากันยังใช้ได้ แผน completed ต้อง Scan ใหม่เช่นเดิม
- หลักฐาน: node tests/a1-dev-tests.js --csv-mix ผ่าน 62 checks; mock app.open ปฏิเสธ output ทุกไฟล์หากถูกเปิดกลับและนับได้ 0 ครั้ง, ตรวจ saved snapshots/CSV, saveAs error ต้อง Saved EPS: 0 พร้อม failed CSV และ cleanup; regression ชื่อ/partial/full/URI ยังผ่าน
- แนวทางที่ลอง/ผล: tests รอบแรกก่อนแก้ production หยุด only configured layers เพราะผู้ใช้ปิด FC Frame/OID แล้ว แต่ fixture สมมติว่าเปิดอยู่; แก้เฉพาะ test config สำหรับ optional layers ไม่คืน production config; สคริปต์แทนข้อความครั้งแรกไม่พบ block เพราะ CRLF และไม่เขียนไฟล์ จึงใช้ patch ลบ block แล้วสำเร็จ
- ไฟล์/จุดเข้า: mix-normal.js — run ช่วง SAVE_EPS, recordFrames; tests/normal-tests.js; README.md/HANDOFF.md/CHANGELOG.md
- ข้อจำกัด: saved หมายถึง saveAs คืนค่าสำเร็จ ไม่ได้รับรองข้อมูลบนดิสก์หลังบันทึก; ไม่มี post-save count/slot/state validation แล้ว; ไม่แก้ไฟล์ผลลัพธ์หรือสถานะเก่าของผู้ใช้ และไม่แก้ mix-l007.js
- ถัดไป: รัน Illustrator ด้วย EPS จริง ตรวจการปิด/ชื่อ/CSV saved และเปิดผลลัพธ์ตรวจเองตามต้องการ พร้อมจับเวลา; ยังไม่ทดสอบ Illustrator/NAS จริง

## ISSUE-NORMAL-MIXED-NAMES — ชื่อ output ตามลำดับรอบและไฟล์เต็มถูกใช้เป็น donor

- วันที่ 2026-12-25; สถานะ: `รอยืนยันผล`
- เงื่อนไข/ความต้องการ: ชื่อ input เป็น DATE-SHOP-SKU-NN.eps; ผู้ใช้ต้องการตัดลำดับท้ายและต่อ MIXED-ลำดับบันทึกทั้งรอบ รวมไฟล์เต็มที่ต้องไม่ย้ายชิ้นงาน
- สาเหตุยืนยันจากโค้ดเดิม: outputFile คงชื่อเดิมทุกตัว; planner ดึงงานจาก donor ถัดไปโดยไม่ยกเว้นแผ่นเต็ม จึงสามารถแยกงานจากไฟล์เต็มไปเติมไฟล์ก่อนหน้า
- วิธีใช้จริง: outputFile(root,source,file,order) แทน -NN.eps ท้ายชื่อด้วย -MIXED-XX.eps คงส่วน DATE/SHOP/SKU/subfolder; csvPlan/resultFile/run ส่งลำดับ i+1 ร่วมกัน; planner ข้าม donor ที่ occupied เท่ากับ capacity แต่ยังเก็บเป็น output ของตัวเอง
- loadPlan สร้าง mapping ชื่อจาก source rows ด้วย planConsolidation และตรวจลำดับตรงแผน; schema ไม่เปลี่ยน แผนชื่อเก่าจะ Invalid or completed CSV plan; ให้ Scan ใหม่ก่อน Mix ไม่แก้ CSV ของผู้ใช้โดยตรง
- หลักฐาน: node tests/a1-dev-tests.js --csv-mix ผ่าน 58 checks รวม Node VM syntax, ชื่อจริง SP/TT/ALL, DATE มีวงเล็บ, SKU สองส่วน, ลำดับ 100, uppercase EPS, subfolder, all-full planner, Scan→Mix 5 ชิ้นเป็น 2/2/1 โดย full input ห้าม duplicate/translate/remove, CSV verified และ URI/native path regression
- แนวทางที่ลอง: ใช้ helper เดิมร่วมกับ planner เดิม ไม่เพิ่ม parser/config/dependency หรือคอลัมน์ใหม่; ไม่มีแนวทางแก้ที่ลองแล้วล้มเหลวในรอบนี้; ปรับ partial-donor fixture เป็น 2/3+2/3 แทนการใช้ full donor ตามกฎใหม่
- ไฟล์/ฟังก์ชัน: mix-normal.js — outputFile/resultFile, planConsolidation, csvPlan/loadPlan, run; tests/normal-tests.js
- ข้อจำกัด: ไฟล์เต็มยังเปิด/save สำเนา/ตั้งสถานะ selected layers/verify แต่ไม่ย้ายวัตถุ; ไม่เพิ่มเงื่อนไขแบ่งกลุ่มตาม SHOP/SKU; ชื่อไม่มี suffix -NN คงฐานแล้วต่อ MIXED; ตัวนับเริ่ม 01 แต่เกิน 99 ใช้ 100 ขึ้นไป ไม่เปลี่ยน version/tolerance
- ขั้นถัดไป: Scan ใหม่และตรวจชื่อ/งานเต็ม/แผ่นสุดท้ายใน Illustrator ด้วย EPS จริง; ยังไม่วัดเวลา/ทดสอบ NAS ไม่แก้ mix-l007.js หรือ main/selector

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
- 2026-12-26: เปลี่ยนชื่อเป็น EPS MiXXX-selector.js พร้อม path ใน main และ tests; เนื้อหา selector ไม่เปลี่ยน (SHA-256 ตรงก่อนเปลี่ยน) หาก main เรียกชื่อใหม่แต่ NAS ยังมีเฉพาะชื่อเก่าจะเกิด Selector not found ตามเงื่อนไข exists ใน main; วางชื่อใหม่ก่อนอัปเดต main และเก็บชื่อเก่าไว้จนเลิกใช้ main เก่าทุกชุด ดู NAS-LAUNCHER.md
- ตรวจรอบนี้: tests/launcher-tests.js เดิมรันไม่ผ่านก่อนแก้ โดย TypeError ที่ dialog.layout.layout เพราะ mock ไม่มี layout/size และยังใช้ชื่อหน้าต่าง/ปุ่มเก่า; แก้เฉพาะ mock ให้ตรง production ไม่แก้ UI จริง แล้ว node tests/launcher-tests.js ผ่าน 11 checks (รวมชื่อใหม่ทั้งสองโหมดและ selector หาย) และ node tests/nas-entry-tests.js ผ่าน 3 scenarios; ยังไม่ทดสอบ Illustrator/NAS หรือเผยแพร่
- 2026-12-25: เพิ่ม entry `EPS MiXXX.js` บนเครื่อง เรียก main บน UNC เดียวกับ selector; หาก main หายจะแจ้ง `Main script not found` พร้อม path และหาก evalFile error จะแจ้งข้อความ error; ไม่ได้ยืนยันว่า NAS จริงมีปัญหา `node tests/nas-entry-tests.js` ผ่าน 3 mock scenarios (สำเร็จ/ไฟล์หาย/evalFile error) ยังต้องตรวจ Illustrator/สิทธิ์ NAS จริง ไม่มีวิธีที่ลองแล้วล้มเหลวรอบนี้ ดูวิธีติดตั้งล่าสุดใน NAS-LAUNCHER.md
- อาการ/เงื่อนไข: main แจ้ง Set nasPath เมื่อยังไม่ตั้ง UNC; หาก share/selector/โฟลเดอร์โหมด/ไฟล์เวอร์ชันไม่พร้อม จะหยุดพร้อมข้อความ ไม่สลับไปโมดูลอื่น
- สาเหตุที่ยืนยันได้ตอนเริ่ม: ยังไม่ได้ตั้ง UNC และ repo ไม่มี mix-normal.js/mix-l007.js สำหรับแต่ละเวอร์ชัน; ไม่ได้ยืนยันปัญหาการเชื่อมต่อ NAS จริง
- วิธีที่ใช้: main ตรวจ UNC และโหลด selector หลังเลือกโหมด; selector คัดโฟลเดอร์ vX.Y.Z ที่มีไฟล์ เรียงเลขเวอร์ชัน ตรวจไฟล์อีกครั้งก่อน evalFile และส่ง error ให้ main แจ้งพร้อม path
- หลักฐาน: node tests/launcher-tests.js ผ่าน 11 mock checks รวม Normal/L007, numeric sort, Cancel, config ว่าง, selector หาย/ผิดรูปแบบ, folder หาย, ไม่มีเวอร์ชัน, ไฟล์หายหลังเลือก และ module error; ไม่มีแนวทางที่ลองแล้วไม่สำเร็จในรอบนี้
- ไฟล์: EPS MiXXX-main.js, EPS MiXXX-selector.js (เดิม MiXXX-selector.js), tests/launcher-tests.js; วิธีติดตั้ง/Tree อยู่ NAS-LAUNCHER.md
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

- อัปเดต 2026-12-26: Normal เลิก compact แล้ว แต่ยังต้องลบ consumed และตรวจ VERIFY_CLEARED_SLOTS ก่อนเติม/save เพื่อไม่ให้ชิ้นงานที่ส่งแล้วติด output อีก ดู ISSUE-NORMAL-TAIL-NO-COMPACT; รายละเอียดด้านล่างเป็นประวัติก่อนเปลี่ยนกติกา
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

