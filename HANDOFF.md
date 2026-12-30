# Handoff

อัปเดตล่าสุด: 2026-12-30

## Normal CMYK — ยังไม่ได้ทดสอบโดย agent

- mix-normal.js version 0.3.1 มี CMYK ตรงกับสำเนา: convertCMYK หลัง finishLayers ก่อน save และเปิด/แปลง/save แผ่นเต็มแทน copy; selectall เลือกเฉพาะ object ที่เลือกได้ หากไม่มีให้หยุด
- layerConfigKey เติม |cmyk ต้อง Scan ใหม่ก่อน Mix สำหรับแผน Normal เดิม; Resume ข้ามผลที่บันทึกแล้ว
- ผู้ใช้แจ้งว่าสำเนาน่าจะใช้งานพอได้แล้ว; agent ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ผลสี object ซ่อน/ล็อกและ spot colors ยังไม่ยืนยัน ดู CHANGELOG รายการ Normal CMYK

## L007 config ซ่อน/ล็อก Border layer/group — ยังไม่ได้ทดสอบ

- GC_CONFIG.outputStates เพิ่ม [{name:"Border",type:"layer",hidden:true,locked:true},{name:"Border",type:"group",hidden:true,locked:true}]; ชื่อตรง case-sensitive กฎแรกที่ตรง name/type ชนะ ไม่พบข้าม; [] ปิดฟีเจอร์
- setItemHidden ใช้ Layer.visible=!hidden หรือ GroupItem.hidden; setItemLocked ตั้ง locked; applyOutputStates เดิน layer/group รวม nested groups แบบ direct-parent กันซ้ำ เปิด/ปลดล็อก container ชั่วคราวเพื่อเข้าถึงลูกแล้วคืนสถานะเดิมเมื่อไม่ตรงกฎ ไม่แก้ opacity/วัตถุอื่น
- เรียก APPLY_OUTPUT_STATES หลัง FINALIZE_BACKGROUNDS ก่อน SAVE_EPS ของ Mix เท่านั้น คง COPY_FULL/Scan/Donor เดิมตามตัวเลือกกระทบน้อยที่สุดที่แจ้งไว้ระหว่างรอคำตอบ; หากผู้ใช้ต้องการใช้ full-copy ด้วยต้องเปลี่ยนเส้นทางเปิด/save เพิ่ม ไม่ได้ทำรอบนี้
- outputStateKey validate types และรวม signature ใน layerConfigKey เปลี่ยนกฎ/default ใหม่ต้อง Scan ใหม่; outputStates เป็นขั้นสุดท้ายจึงมีสิทธิ์ทับ visible/locked จาก transferLayers ของชื่อที่ตั้งเอง; ไม่เพิ่มชื่อเข้า transferLayers อัตโนมัติ
- ตรวจอ่าน/ค้น callers และ git diff --check เท่านั้น ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime; รักษา version 0.2.5 ที่พบและ Normal/tests เดิม ดู ISSUE-L007-OUTPUT-STATES

## L007 เก็บ FC/แสดง SKU รายช่องว่างสุดท้าย — ยังไม่ได้ทดสอบ

- Receiver สร้าง emptySlots จาก outputPlan.filled (loadPlan ตรวจ filled prefix แล้ว จึงตรงแถว ref_filename ว่าง); preserveEmptyFC กัน Group ของ FC Frame Layer1 ในช่องเหล่านั้นก่อน consumed removal/clear/compact ถ้า retained เดิมต้องเลื่อน ให้สำเนาไปกับงานโดยเก็บต้นฉบับที่เดิม
- finalizeBackgrounds รับ mask เดียวกัน จับ Group SKU ด้วย centerSlot รวม sublayer; เปิด Group เฉพาะช่องว่าง ซ่อนของช่องมีงาน แล้วเปิด layer แม่ หลัง FINISH_LAYERS ก่อน save; locked layer/hidden ancestor หรือ Group นอกกรอบ/ขาดในช่องว่างหยุด; ไม่เปลี่ยน hidden ลูกใน Group
- ไม่มีช่องว่าง/full-copy คงเดิม ไม่เปลี่ยน planner/config/schema หรือ Normal/tests; Resume ยังข้ามผลที่ทำเสร็จแล้ว หากต้องการสร้าง EPS เก่าด้วยกฎใหม่ต้องเริ่มรอบใหม่
- ตรวจอ่าน/ค้น callers และ git diff --check เท่านั้น ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime; ยังไม่ยืนยัน Illustrator DOM/duplicate และอ่าน plan บน G: ไม่ได้ ดู ISSUE-L007-EMPTY-FC-SKU

## L007 อ่านข้อความตามเลเยอร์/ย้ายเฉพาะ Group ด้วย center — ยังไม่ได้ทดสอบ

- scopedTextFrames เดินหา layer ก่อนอ่าน pageItems เฉพาะ subtree ที่เลือก (รวม Group/sublayer กรอง parent กันซ้ำ); oidLayerValues ใช้เฉพาะ OID ชื่อตรง, identify ใช้เฉพาะ Name ที่พบเดิมและนำรายการข้อความมาใช้ซ้ำใน fallback; ไม่วน doc.textFrames แล้ว ลบ inside ที่ไม่ใช้
- COLLECT_LAYER วน pageItems เฉพาะ transferRule ที่ตรง config/inherited; เก็บเฉพาะ GroupItem ลูกตรงของ layer รวมลูกใน Group ไปทั้งก้อน ไม่เลือก nested groups ซ้ำ; ใช้ centerSlot(geometricBounds) อย่างเดียวทั้งช่องเต็ม/ว่าง ไม่ใช้ owner/clipping fallback หรือ A1 override
- คง guard หลายงานใน wrapper เดียว และหยุดเมื่อ A1 กับ group center คนละช่อง/Name root ไม่ถูกเก็บ; กลุ่ม center นอกกรอบข้ามและ log; loose TextFrame/Path/CompoundPath ที่ไม่ได้อยู่ใน Group ไม่ย้าย/ล้าง (รวม OID เดี่ยว แม้ยังอ่านค่าได้)
- marker scoped-text-group-center บังคับ Scan ใหม่; คง planner/schema/config/Normal/tests เดิม; ตรวจอ่าน/ค้น references/ผู้เรียกและ git diff --check เท่านั้น ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime; ถัดไปเมื่อสั่งทดสอบให้ตรวจ scope OID/Name, Group ยื่นขอบ, nested wrapper, boundary center และ OID ที่ต้องย้ายต้องอยู่ใน Group ดู ISSUE-L007-SCOPED-GROUPS

## L007 ค้นกรอบเฉพาะใต้ CutLine — ยังไม่ได้ทดสอบ

- inspect→collectFrames เดินหา layer ชื่อตรง cfg.cutLayer ก่อนอ่าน pageItems เฉพาะ subtree นั้น รวม GroupItem/CompoundPathItem/sublayer; กรอง direct parent ป้องกันนับซ้ำจาก collection ที่รวมลูก; ไม่อ่าน doc.pathItems และลบ onCut ที่ไม่ใช้แล้ว
- คง regex ^N[0-9]+_CutLine$, finite/positive bounds, sort/slot และผู้เรียก Scan/Receiver/Donor เดิม; START เปลี่ยน DocumentPaths เป็น Scope=CutLine subtree, Path ใน debug เป็นลำดับที่ตรวจใต้ CutLine และ CutPaths เป็นจำนวน path ในขอบเขตนี้
- ตรวจอ่าน/ค้น references และ git diff --check เฉพาะ mix-l007.js เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้; ยังไม่ยืนยัน traversal ของ Illustrator DOM หรือเวลาจริง; ขั้นถัดไปเมื่อผู้ใช้สั่งทดสอบให้ตรวจกรอบตรง layer/group/compound/sublayer และไม่รับกรอบชื่อเดียวกันนอก CutLine ดู ISSUE-L007-CUTLINE-SCOPE
- ไม่เปลี่ยนเกณฑ์รับกรอบ/config/แผน จึงไม่เพิ่ม marker บังคับ Scan ใหม่; ไม่แก้ mix-normal.js หรือไฟล์ส่วนกลาง runtime/tests และรักษาการแก้เดิมทั้งหมด

## L007 ใช้เฉพาะ TextFrame ลงท้าย -A1/_A1 — ยังไม่ได้ทดสอบ

- identify รับ TextFrame ชื่อลงท้าย -A1 หรือ _A1 แบบไม่แยกตัวพิมพ์ มีข้อความ อยู่ใน layer Name และมี Group ชื่อขึ้นต้น N ตามเดิม; ชื่อ A1 ล้วนไม่ถูกนับ; จับกรอบจากจุดกึ่งกลางเดิม
- layerConfigKey เพิ่ม marker a1-suffix บังคับ Scan ใหม่ก่อน Mix เพราะจำนวนงาน/แผนอาจเปลี่ยน; fixtures เดิมบางส่วนใช้ชื่อ A1 ต้องปรับก่อนใช้ทดสอบ L007; ไม่แก้ Normal/ไฟล์ทดสอบตามขอบเขตผู้ใช้
- ตรวจอ่าน/ค้น references/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้; หาก EPS ใช้ชื่อ A1 ล้วน กรอบนั้นจะถูกมองว่าว่างและอาจถูกล้างใน Receiver ดู ISSUE-L007-A1-SUFFIX

## L007 กรอบตามชื่อ CutLine — ยังไม่ได้ทดสอบ

- inspect/COLLECT_FRAMES รับ PathItem ภายใต้ layer CutLine (รวม sublayers) เมื่อชื่อตรง `N[0-9]+_CutLine` แบบตรงตัว; ไม่ใช้ขั้นต่ำความสูงหรือ rectangle area tolerance แล้ว แต่หยุดหาก bounds ไม่ finite หรือกว้าง/สูงไม่เป็นบวก; log แสดง SkippedNames และเวลาเดิม
- คง toleranceCm สำหรับจับ artwork ใน owner และ sameSize 0.1 pt สำหรับจับคู่ขนาด เพราะไม่ใช่เกณฑ์รับกรอบ; rectangle() ยังใช้กับ rectangleLikeBackground; marker named-cutline บังคับ Scan ใหม่
- ตรวจอ่าน/ค้น callers/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้; ชื่อผิดตัวพิมพ์/เว้นวรรคไม่ถูกนับ และ Path ชื่อถูกแต่ไม่ใช่สี่เหลี่ยมยังถูกใช้เป็นกรอบ bounds ดู ISSUE-L007-NAMED-CUTLINE

## L007 ลดการตรวจซ้ำใน Mix — ยังไม่ได้ทดสอบ

- ลบ VERIFY_CLEARED_SLOTS และการเปิด output ซ้ำ/VERIFY_LAYER_STATE/INSPECT_OUTPUT/VERIFY_OUTPUT; SAVE_EPS ตามด้วย close และ CHECK_SAVED_EPS ตรวจไฟล์มีอยู่/ขนาดมากกว่า 0 ก่อน CSV saved/saved_empty; ไฟล์เต็มคัดลอกเป็น copied; loadPlan รองรับ verified เก่าเพื่อ resume
- คง source size/mtime, การอ่านแผน, INSPECT_TARGET/DONOR ที่ใช้รวบรวมวัตถุ, การลบ/compact/transfer/ตรวจ output ในหน่วยความจำและ COPY_EPS guards; ไม่มีการเปลี่ยน planner/ลำดับ Donor หรือ schema/paths; ไม่ต้อง Scan ใหม่จากรอบนี้
- ยังไม่มี L007 Mix log ใน workspace ให้วัดการเปิด Donor ซ้ำ; planner เลือก donor น้อยสุดต่อจนหมดหรือแผ่นเต็ม แต่ยังอาจเปิดซ้ำข้าม output รอ log จริงก่อนตัดสินใจ ดู ISSUE-L007-LEAN-MIX
- ตรวจอ่าน/ค้น references/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้; ไม่มีการตรวจหลังล้างหรือเนื้อหา/เลเยอร์หลัง save, ไฟล์ >0 ไบต์ไม่รับประกันสมบูรณ์; ต้องตรวจ Illustrator/NAS ตามขอบเขตที่ผู้ใช้สั่ง

## L007 เวลาใน Mix ทุกขั้นหลัก — ยังไม่ได้ทดสอบ

- ใช้ stage()/seconds() เดิม เติมเวลาการ recover/ตรวจ source/หา recovery files, เตรียม path/กรอบ/เลเยอร์, ตรวจ full source/Donor, restore/finish/verify layer และ VERIFY_OUTPUT; CSV แยกอ่าน state/เขียน state/detail/update status จาก commit/Plan เดิม
- เติม MAP_A1/PLAN_CONSOLIDATION ที่ PASS ยังไม่มี Elapsed, REMOVE_EMPTY_OBJECT รายวัตถุ และ OUTPUT START/PASS/FAIL ต่อแผ่น (รวม COPY_FULL) พร้อมเวลา SKIP completed; cleanup มีเวลารวมและสถานะตามเอกสารที่ปิดได้
- ไม่แก้ stage/logger/options/schema/mapping/config marker; ไม่ต้อง Scan ใหม่จากงานเพิ่ม log นี้; inspect/CSV helper ที่ Scan ใช้ร่วมกันจะมีเวลาเพิ่มด้วย รายละเอียดระดับย่อยอยู่ debug ขั้นหลักอยู่ master
- เวลาเป็น wall clock สองตำแหน่งหน่วย s รวม UI/log I/O ภายในขั้น เวลาขั้นแม่รวมขั้นลูกห้ามบวกซ้ำ; ตรวจอ่าน/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ดู ISSUE-L007-MIX-TIMING และ self-check ที่ยังไม่รันใน TROUBLESHOOTING

## L007 ยกเลิก crosses slot boundary — ยังไม่ได้ทดสอบ

- inspect ยกเลิก Wrapper/Artwork crosses slot boundary และลบ overlaps/boundaryDetails ที่ไม่มี caller; งาน Name/A1 ยังจับตาม anchor และห้ามหลายงานใน wrapper เดียว
- owner/clippedBounds เดิมยังใช้ก่อน แล้ว fallback centerSlot ของ geometricBounds เมื่อจับไม่ได้; นอกทุกกรอบบันทึก SKIP UNASSIGNED_OBJECT และไม่เก็บไป transfer; finite/overlapping-slot guards เดิมยังอยู่
- marker boundary-center-fallback ใหม่บังคับ Scan ใหม่; Normal/planner/schema/paths/transfer เดิม ตรวจอ่าน/ค้น references/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ดู ISSUE-L007-NO-BOUNDARY-CHECK และ self-check ที่ยังไม่รันใน TROUBLESHOOTING

## L007 ลบ rowTolerancePt — ยังไม่ได้ทดสอบ

- ลบ config/log/การจัดกลุ่มแถวและเงื่อนไขบังคับแถวเดียว; inspect ใช้ sort เดิมตาม top มาก→น้อย แล้ว left น้อย→มากเฉพาะ top เท่ากัน; Scan ยังคง sameSize/ขนาดกรอบเท่ากัน ไม่เปลี่ยน toleranceCm=0 ที่ผู้ใช้แก้ค้าง
- marker frame-order-top-left ใหม่ใน layerConfigKey บังคับ Scan ใหม่เพื่อป้องกันเลข source_slot จากแผนเก่าที่เรียงต่างกัน; planner/copy/Mix/CSV schema/paths เดิม
- ตรวจอ่าน/ค้น references/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้; top ต่างกันเล็กน้อยก็มีผลต่อเลขกรอบตามพิกัดจริง ดู ISSUE-L007-REMOVE-ROW-TOLERANCE ใน TROUBLESHOOTING

## L007 โครงสร้างผลลัพธ์ที่ผู้ใช้ยืนยัน — ยังไม่ได้ทดสอบ

- CSV state/detail/Plan และ logs อยู่ Destination root; Plan สร้างทุก set ที่เลือก (ไม่มี output ก็มี header); เลิก planStore/ค้นโฟลเดอร์รอบล่าสุด ใช้ root state/.bak เดิม ต้อง Scan ใหม่เพราะ marker layout เปลี่ยน ไม่ย้ายผลลัพธ์เก่า
- EPS ต้นทางเต็มทุกกรอบ: planner แยกออก ไม่เป็น Donor; File.copy ไป Destination/<relative subfolders เดิม>/<ชื่อเดิม>.eps ตรวจ signature และผล copy/exists/size ก่อน verified ไม่เปิด Mix/save/ปรับ layer; Scan ยังเปิดตรวจตามปกติ
- EPS รวมงาน: วางตรง EPS-MiXXX-[Scan ID]/…L007-Mix-01.eps ไม่แยก subfolders; เลข Mix นับเฉพาะงานรวม ส่วน output_order ใน state คงลำดับทุก output; plannedFile ใช้ร่วมกันใน csvPlan/loadPlan/log/runtime ให้ paths ตรงกัน
- loadPlan มี used indices เพื่อแยก full copy และปฏิเสธ full Donor/แผ่น full ที่ mapping ไม่ครบ; retry output ที่มีอยู่ยัง backup ตามเดิม; schema/receiver-most/donor-least/group cleanup เดิมยังอยู่
- ตรวจอ่าน/diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้; รอคำสั่งทดสอบ full+partial/all-full/selected-empty-set/resume/copy fail และ Illustrator/NAS ดู ISSUE-L007-OUTPUT-LAYOUT และ self-check ที่ยังไม่รันใน TROUBLESHOOTING

## L007 ลบ Group ในกรอบว่างและเรียง Receiver/Donor — ยังไม่ได้ทดสอบ

- planConsolidation เลือก remaining งานมากสุดเป็น Receiver แล้วดึง remaining งานน้อยสุดที่ sameSize จากกรอบน้อย→มาก; จำนวนเท่ากันใช้ source order เดิม ยัง compact retained เดิม; layerConfigKey เพิ่ม marker จึงต้อง Scan ใหม่
- หากขนาดเท่ากันแต่ capacity ต่างกัน การให้งานมากเป็น Receiver ไม่รับประกันจำนวน output ต่ำสุด; ไม่แก้ Normal/schema/CSV ตัวอย่าง
- ผู้ใช้เปลี่ยน hide เป็นลบ: inspect เก็บ Group ใน transferLayers ที่จุดกึ่งกลางอยู่ในกรอบว่างตามกติกาขอบแบบ A1 แม้ bounds ยื่นออก; centerSlot ตรวจ finite/overlap และ clearEmptySlots ลบเฉพาะเอกสาร Receiver ก่อน compact/เติมงาน พร้อม log รายชิ้น; donor ไม่มีขั้นล้างกรอบว่าง ต้นฉบับไม่ save
- VERIFY_CLEARED_SLOTS และหลัง save/reopen ยังตรวจกรอบ/งาน/ไม่มี items ในกรอบว่างตามเดิม; ไม่ต้องคง hidden หรือเพิ่มขั้น hide; marker empty-group-center ใหม่จึงต้อง Scan ใหม่
- ตรวจอ่าน/diff เท่านั้น ยังไม่รันทดสอบตามคำสั่งผู้ใช้; ดู ISSUE-L007-EMPTY-GROUP-CENTER/ISSUE-L007-RECEIVER-ORDER และ self-check ที่ยังไม่รันใน TROUBLESHOOTING

## L007 CSV แยก state/detail/Plan และเวลา COLLECT_FRAMES — ยังไม่ได้ทดสอบ

- runtime ใช้ MiXXX_L007_state.csv schema 19 คอลัมน์เดิม; MiXXX_L007_detail.csv เป็น report ผลลัพธ์ 5 คอลัมน์แบบ Normal พร้อม BOM; ต้อง Scan ใหม่หากมีเพียง detail รุ่นเก่า (Scan สำรองก่อนเขียน) ห้ามแก้ state เอง
- csvCommit sync detail และ MiXXX_Plan-set 6/3/2-[plan ID].csv เฉพาะ set ที่มี output; Plan 5 คอลัมน์ตาม Normal จัด set ตามจำนวนกรอบแผ่นรับ แหล่ง Donor ยังจับคู่ขนาดจริง; resume สร้าง reports ซ้ำจาก state ที่ตรวจผ่าน
- inspect/COLLECT_FRAMES เพิ่ม CutPaths/NotRectangle/BelowMinimumHeight/Frames/Elapsed เป็นวินาทีใน debug+master; debug มีลำดับกรอบ/ขนาด cm/bounds หลังเรียง; เวลาไม่รวม prepareLayers/IDENTIFY_A1
- จุดเข้า csvText/csvReplace/csvCommit/csvPlanReport/run/updatePlanControls/planFiles; การเขียน state และ reports ไม่ใช่ transaction เดียว ถ้า report ล้มจะหยุดและไม่ Auto Mix ต้องปิด Excel/ปลด lock แล้ว resume; ยังไม่รันทดสอบตามคำสั่งผู้ใช้ ตรวจอ่าน/diff เท่านั้น ดู ISSUE-L007-CSV-REPORTS ใน TROUBLESHOOTING

## L007 Auto Mix — ยังไม่ได้ทดสอบ

- เพิ่ม checkbox Mix ต่อเมื่อ Scan สำเร็จ ค่าเริ่มต้นปิด; หลัง commit แผนและ cleanup สำเร็จ เรียก run(1) เฉพาะเมื่อแผนพร้อม Mix; Scan ล้มหรือไม่มีแผนให้แสดงผลโดยไม่ Mix
- จุดเข้า mix-l007.js — autoMix/run/updatePlanControls; ใช้ resume validation เดิมและไม่แก้ Normal; ตรวจอ่านและ diff เท่านั้น ไม่รัน tests ตามคำสั่งผู้ใช้ รอคำสั่งทดสอบ Scan สำเร็จ/ล้ม/ไม่มีงานและ Illustrator/NAS

## L007 Frame Set — ยังไม่ได้ทดสอบ

- ScriptUI เลือกหลายชุด 6/3/2 กรอบได้ ปัจจุบันค่าเริ่มต้นไม่เลือก; Scan กรองจำนวน CutLine จริงหลัง inspect แสดงขนาดจริง cm และยังจับคู่ตามขนาดเดิม; log บันทึกชุดและไฟล์ที่ข้าม
- csvPlan/loadPlan บันทึกชุดและตรวจตรงกับตัวเลือก; แผน sizes เดิมต่อได้เมื่อจำนวนกรอบทุก source อยู่ในชุดที่เลือก ส่วนแผนที่มีจำนวนอื่นต้อง Scan ใหม่ ดู ISSUE-L007-FRAME-SET
- ตรวจอ่านและ diff เท่านั้น ไม่รัน tests ตามคำสั่งผู้ใช้; รอคำสั่งทดสอบ Scan/Mix/resume ใน Illustrator/NAS

## L007 ขนาดกรอบอัตโนมัติ — ยังไม่ได้ทดสอบ

- เอาตัวเลือกขนาดออก; Scan รับทุกขนาดที่ผ่านกฎ CutLine และกรอบเท่ากันในแถวเดียว แสดงขนาดจริงเป็น cm ใน Status และจัดกลุ่มขนาดเดิม; loadPlan รองรับ config ของแผนเดิมและแผน sizes:all โดยยังตรวจ layer config/ความสอดคล้องของแผน
- จุดเข้า: mix-l007.js — csvPlan/loadPlan/run/showStatus; เปรียบเทียบ CSV/log กับ Normal แล้ว ดู CHANGELOG ล่าสุด ข้อมูลแผนเดิมยังคงจำกัดเฉพาะขนาดที่ Scan ไว้
- ตรวจอ่านโค้ดและ diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้; ต้องรอคำสั่งทดสอบก่อนตรวจ resume และ Scan/Mix หลายขนาดใน Illustrator/NAS

## Normal Receiver fallback ล่าสุด — ยังไม่ได้ทดสอบ

- redistributeFailed ต่อ Receiver ของแผ่น fail จาก MIX_slot ท้าย→ต้น หลัง Donor น้อย→มาก เพื่อเติมช่องว่างปลายทางที่คงแผนเดิม; ref_filename/ref_slot คงต้นฉบับและ Receiver ที่เหลือไม่เลื่อน
- ใช้ role/CSV sync/renumber/retry/absorbed เดิม: งานที่ส่งเป็น Donor ของปลายทางใหม่ หากถูกดึงหมดไม่สร้าง/retry EPS นั้น; ไม่แก้ planner ปกติ/schema/L007 ดู ISSUE-NORMAL-RECEIVER-FALLBACK
- เพิ่ม/ปรับ save-recovery-tests แต่ไม่รันใด ๆ ตาม AGENTS.md; ตรวจอ่าน/formatting เท่านั้น ผลผ่านเก่าไม่ครอบคลุมรอบนี้ ต้องรอคำสั่งผู้ใช้ก่อนทดสอบ runtime/Illustrator/NAS

## Normal save-order names ล่าสุด — ยังไม่ได้ทดสอบ

- recovery เลื่อน pending ถัดไปมาทำก่อนและ failed receiver ไปท้ายคิว พร้อม renumber MIXED ใน state/detail/Plan; completed names ไม่เปลี่ยน; remaining Donors ของ failed sheet ลงช่องว่างเลขน้อยสุด คง Receiver เดิม
- state เพิ่ม template_source คอลัมน์15เพื่อระบุ receiver หลังrename; reader รองรับ legacy14แบบชื่อเดิม; loadPlan ตรวจ allowed templates/ชื่อปัจจุบัน คง conservation/config/signature; retry key เป็น source filepath ไม่ใช่ index ดู ISSUE-NORMAL-SAVE-ORDER-NAMES
- ถ้า completed แผนเก่ามีเลขข้ามช่วงให้หยุด ไม่เปลี่ยนไฟล์สำเร็จเอง; ไม่แก้ L007/plannerปกติ/detail-Plan headers/ตัว save
- เพิ่ม/ปรับ tests แล้วแต่ไม่รันใด ๆ ตามข้อกำหนด AGENTS.md; ผลผ่านเก่าด้านล่างไม่ใช่ผลของการเปลี่ยนล่าสุด ตรวจ diff/formatting เท่านั้น ขั้นถัดไปผู้ใช้สั่งขอบเขตทดสอบก่อนรัน และตรวจ Illustrator/NAS จริง

## Normal recovery plan-first ล่าสุด

- คงแผน Receiver/Donor ของ future outputs เดิมทุกกรอบ แล้วเติมเฉพาะช่องว่างด้วย Donor ของ failed output ตาม MIX_slot น้อย→มาก; Receiver ของ failed output และงานที่ยังเหลือคง retry/resume เดิม ดู ISSUE-NORMAL-RECOVERY-PLAN-FIRST
- จุดเข้า redistributeFailed + loadPlan/run localSources รองรับ ref เป็นต้นฉบับเดียวกับ receiver แต่ต่างกรอบโดยไม่เปิดซ้ำ/ไม่ compact retained; state/detail/Plan sync และ schema เดิม
- ผ่าน Normal 133 checks, recovery 5 scenarios และ resume/CSV/save diagnostics ทั้งสองโมดูล; scoped diff --check ผ่าน ไม่แก้ L007 แต่ hash เปลี่ยนระหว่างรอบจากนอก scope จึงคงไว้ ยังไม่ทดสอบ Illustrator/NAS จริงหรือแก้สาเหตุ 8700

## ข้อกำหนด agent ล่าสุด

- AGENTS.md กำหนดให้งดการทดสอบทั้งหมดจนกว่าผู้ใช้จะสั่งอย่างชัดเจน; คำสั่งแก้ไขงานไม่ใช่คำสั่งทดสอบ และเมื่อสั่งให้ทดสอบให้ทำเฉพาะขอบเขตที่ระบุ
- รอบนี้แก้เฉพาะ AGENTS.md/CHANGELOG.md/HANDOFF.md ไม่รันการทดสอบ; ผลทดสอบด้านล่างเป็นประวัติงานก่อนหน้า ไม่ใช่ผลตรวจของรอบนี้ งานโค้ดและข้อจำกัดเดิมยังคงอยู่

## Normal Plan ref_slot ล่าสุด

- Plan header ใหม่ MIX_filename/MIX_slot/ref_filename/ref_slot/role ทั้งหลัง Scan และ sync/recovery; ref_slot = source_slot ใน state ของไฟล์ ref_filename รวม Receiver/Donor ส่วน Empty ว่าง; ไม่แก้ planner/state/detail/movement หรือ L007 ดู ISSUE-NORMAL-PLAN-REF-SLOT
- Normal 133 checks, save-recovery-tests 3 scenarios และ csv-detail-tests ทั้งสองโมดูลผ่าน; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/Excel/NAS จริง รายงานเก่าคงไว้จน Scan/Mix เขียนใหม่

## Log 16:07 ล่าสุด

- Run 1798448821176, Source/Destination C: ทั้งคู่ ยังล้ม saveAs แผ่น 02 เวลา 16:09:42, number=8700, OutputExists=false ณ log, Line 1124; แผ่น 01 ผ่าน Saved EPS=1 และ CSV_COMMIT ก่อน/หลัง error ผ่าน ดู ISSUE-NORMAL-SAVE-CANCELLED
- diagnostics ใหม่ใช้ได้จริง แต่ยังไม่ทราบเหตุภายใน Illustrator; log นี้เริ่ม output 01 ไม่มี SKIP/BACKUP/RESTORE จึงยังไม่ยืนยัน resume/hidden folder; รอบนี้อ่าน log/โค้ดและอัปเดตเอกสารเท่านั้น ไม่แก้ production/เปิด EPS/รัน tests ตามผู้ใช้สั่ง
- ถัดไปถามเวอร์ชัน Illustrator และ Save in Background (มีรายงานเก่าทีม Adobe ระบุแก้ใน 26.1.0 ลิงก์ใน troubleshooting แต่ยังไม่ยืนยันตรงกรณีนี้); หากต้องแยก Save As ด้วยมือ ต้องคงเอกสารหลัง Mix ที่ล้มไว้ ซึ่งยังไม่ได้เปลี่ยน cleanup

## ต่อแผนเดิม/recovery ล่าสุด

- ทั้ง Normal/L007 เพิ่มตัวเลือกต่อแผนเดิม/Scan แผนใหม่ คงปุ่ม Scan/Mix แยก; refresh ปุ่มตามโฟลเดอร์/ขนาดกรอบ/หลังจบรอบ และ Normal คง Auto Mix; loadPlan รับสถานะระหว่างทำงานและ done รายแผ่น
- Resume เชื่อ saved/saved_empty (Normal) หรือ verified/verified_empty (L007) โดยไม่ตรวจ output EPS; pending สร้างใหม่ทั้งแผ่นคง Plan ID/เลขเดิม ตรวจ size/mtime sources ที่ต้องใช้ก่อน ถ้าเปลี่ยนหยุด; readResumePlan ใช้ CSV หลักก่อนแล้ว .bak ที่ตรวจผ่าน ไม่ใช้ .tmp เป็นแผน
- archiveFiles สำรอง hidden Destination/backup/แยกรอบ รักษา relative paths ตรวจ copy+size ก่อนลบ rollback originals เมื่อ remove บางไฟล์ล้ม; recovery เก็บ .bak ที่ root จน rename คืนสำเร็จ; Scan ใหม่ย้าย CSV ของโหมดนั้น/companion files เก็บ output เก่าและอีกโหมด ดู ISSUE-RESUME-AUTO
- จุดเข้า: updatePlanControls/loadPlan/readResumePlan/validatePendingSources/archiveFiles/hideBackup/planFiles/run ในทั้งสองโมดูล; tests/resume-tests.js+resume-mock.js และ normal-tests ที่ปรับตาม behavior ใหม่; คงงานเดิม/config/version ทั้งหมด
- ก่อนผู้ใช้สั่งหยุด tests: resume integration ผ่านทั้งสองโมดูลและ Normal regression 133 checks; CSV/SAVE_EPS tests ผ่านก่อน recovery ชุดท้าย การลอง helper hidden จริงผ่าน cscript ใน sandbox ถูก Access denied; หยุด tests แล้วตามคำขอ ไม่รันเพิ่ม ไม่เผยแพร่/ไม่ยืนยัน Illustrator/ScriptUI/NAS จริง
- ถัดไปผู้ใช้ทดสอบเองด้วยสำเนางาน โดยเฉพาะ Windows Script Host/hidden folder (helper fail จะหยุดก่อนย้าย), Excel lock, fail02→resume และ new Scan; SAVE_EPS cancelled ต้นเหตุยังไม่แก้ ข้อมูล handoff ด้านล่างที่บอกไม่ resume เป็นสถานะก่อนเปลี่ยนครั้งนี้

## SAVE_EPS diagnostics ล่าสุด

- ทั้ง Normal/L007 เพิ่มเฉพาะ stage catch เมื่อ SAVE_EPS ล้ม: INFO | SAVE_EPS_ERROR ใน debug/master มี name/number/message/description/line/fileName/stack ที่อ่านได้ และ OutputExists/OutputBytes เมื่อมีไฟล์; ไม่เปลี่ยน saveAs/options/CSV/cleanup/version ดู ISSUE-NORMAL-SAVE-CANCELLED
- diagnostics อ่าน property/metadata หรือเขียน log ไม่ได้ยัง throw error object เดิม; tests/save-eps-log-tests.js ผ่านทั้งสองโมดูล; Normal regression ผ่าน 133 checks และ csv-detail-tests ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน
- ยังไม่ทดสอบ Illustrator/NAS จริง/ไม่เผยแพร่ และยังไม่แก้ต้นเหตุ cancelled; ขั้นถัดไปทดลองด้วยสำเนางาน/Destination ใหม่แล้วเก็บ SAVE_EPS_ERROR จากรอบที่ล้ม รักษางานค้างเดิมทั้งหมด

## ผล log v0.2.2 ล่าสุด

- ผู้ใช้แนบ Mix run 1798443043203: เปลี่ยน Destination เป็น Desktop C: แต่ยัง SAVE_EPS B-MIXED-02 cancelled เวลา 14:33:25, Line 966 ตรง saveAs; E-MIXED-01 save ผ่าน Saved EPS=1 ดู ISSUE-NORMAL-SAVE-CANCELLED ใน TROUBLESHOOTING.md
- CSV_COMMIT ก่อน/หลัง save ล้มผ่าน ไม่มี CSV_COMMIT FAIL ใน log แนบ จึงไม่มีหลักฐานว่าเป็น CSV lock/tmp รอบนี้; source ยังเป็น V: ไม่ได้ตัดปัญหาข้อมูลเอกสารหรือ Illustrator
- รอบนี้อ่าน log/เทียบโค้ดและแก้เฉพาะเอกสาร ไม่ตรวจขนาด output รอบใหม่/ไม่รัน tests/Illustrator; ขั้นถัดไปเพิ่ม error number/save diagnostics เฉพาะจุด และแยกทดลอง Save As เอกสารที่ล้มด้วยสำเนางาน ข้อเสนอ log อื่น/งานค้างเดิมยังอยู่

## Normal detail ล่าสุด

- MiXXX_detail.csv เหลือ 5 คอลัมน์เฉพาะ output: MIX_filename (basename), slot, OID, status, update_time; view มี BOM และอัปเดตหลัง state commit
- Mix ใช้ MiXXX_state.csv schema เดิม 14 คอลัมน์พร้อม mapping/validation/external-edit guards; ต้อง Scan ใหม่หลังอัปเดต ไม่อ่าน legacy detail เป็นแผน และไม่แก้ state เอง; Plan snapshot คงเดิม ดู ISSUE-NORMAL-SIMPLE-DETAIL
- ปิด Excel ที่ล็อก detail ก่อน Scan/Mix; ถ้า view เขียนไม่ได้รอบจะหยุดและ state อาจใหม่กว่า view; ไม่เพิ่ม retry/transaction และไม่แก้ L007
- Normal ล่าสุดผ่าน 133 checks และ csv-detail-tests ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน ยังไม่ทดสอบ Excel/Illustrator/NAS จริง ข้อมูล detail-only รุ่นเดิมด้านล่างเป็นก่อนแยก state/view

## CSV lock/temp ล่าสุด

- แก้เฉพาะ csvReplace/csvCommit ของ Normal/L007: CSV lock/rename fail แจ้ง File.error และให้ปิด Excel/โปรแกรมที่เปิด CSV; cleanup เฉพาะ temp ที่สร้างเองเมื่อ original ปลอดภัยและไม่มี backup รอกู้; rollback ล้มเก็บ .bak/.tmp ไม่ลบ recovery files เดิม ดู ISSUE-CSV-LOCK-TEMP ใน TROUBLESHOOTING.md
- Scan/Mix มี CSV_COMMIT START/PASS/FAIL ใน debug/master แล้ว ส่วนข้อเสนอ log อื่นด้านล่างยังไม่ทำ; ไม่เปลี่ยน planner/transfer/EPS save/schema หรือเพิ่ม retry/resume; ห้ามโปรแกรมอื่นเปิด CSV ไม่ได้ ถ้า Mix หยุดต้องเก็บผลแล้ว Scan ใหม่ ไม่ใช่กด Mix ต่อ
- node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล รวม lock/write/rename/rollback/cleanup failure และ recovery guards; node tests/a1-dev-tests.js --csv-mix ผ่าน 117 checks รวม lock หลัง EPS save/เก็บ EPS/cleanup เอกสาร; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/Excel/NAS จริงหรือเผยแพร่
- ขั้นถัดไปใช้สำเนางาน/Destination ใหม่ทดสอบ Excel ล็อก CSV บน NAS; ถ้า cleanup ไม่ได้ให้เก็บ .tmp/.bak เพื่อกู้เอง งาน SAVE_EPS cancelled ยังไม่แก้ และคง version-history.txt/งานเดิมทั้งหมด

## Review log Scan/Mix ล่าสุด

- ตรวจ Normal/L007 แล้ว เสนอเพิ่มตามลำดับ: error/save metadata → CSV stages → เปิด log ก่อนอ่าน CSV → layer stages → Scan skip/mismatch → เหตุผล loadPlan rejection ดู ISSUE-LOG-DIAGNOSTICS ใน TROUBLESHOOTING.md
- ใช้ stage/trace เดิม ไม่เพิ่ม log ทุกวัตถุหรือ dependency; diagnostics ต้องไม่กลบ original error; tests ถัดไปเน้น cancelled save/CSV commit fail/log fail
- รอบนี้ static review พร้อมอ่าน callers/README/tests เท่านั้น ไม่แก้ production/tests หรือรัน Illustrator/NAS/tests; อัปเดตเอกสารและตรวจ scoped diff --check งาน SAVE_EPS cancelled และงานค้างเดิมยังอยู่

## ผลวิเคราะห์ error ล่าสุด

- ตรวจไฟล์จริงใต้ V:\002 GC Design\062 Sticker Shopee\N\NAME-N003-N004-N006\20261226-27: Scan 1798435899310 สำเร็จ 45 ชิ้น/3 outputs; Mix 1798435929853 (Normal v0.2.0) ล้ม SAVE_EPS แผ่น 2 เวลา 12:35:00 ด้วย `the operation was cancelled` ดู ISSUE-NORMAL-SAVE-CANCELLED ใน TROUBLESHOOTING.md
- แผ่น E-MIXED-01 saved/12,729,790 ไบต์; B-MIXED-02 failed ทั้ง 16 แถว/ไฟล์ 0 ไบต์; C-MIXED-03 ยัง planned และไม่มี output; failed เป็นสถานะทั้งแผ่นจาก catch ไม่ใช่ error รายชิ้น
- จุดเข้า: mix-normal.js run SAVE_EPS บรรทัด 926, catch→csvStatus, loadPlan ปฏิเสธแผนที่ไม่ใช่ planned จึงกด Mix ต่อจาก CSV นี้ไม่ได้; ยังยืนยันเหตุภายใน Illustrator ไม่ได้
- รอบนี้แก้เฉพาะเอกสาร ไม่แก้ production/CSV/EPS/version-history.txt ที่แก้ค้าง; ตรวจ log/CSV/ขนาดไฟล์จริง ยังไม่เปิด EPS หรือทดสอบ save ซ้ำ ขั้นถัดไปเก็บหลักฐานเดิมและทดสอบใน Destination ใหม่ แยก local/NAS พร้อมเก็บรายละเอียด save error; รักษางานค้างด้านล่าง

## เปลี่ยนชื่อ selector ล่าสุด

- เปลี่ยน `MiXXX-selector.js` เป็น `EPS MiXXX-selector.js`; main โหลดชื่อใหม่ที่บรรทัด selectorFile โดยคงเนื้อหา selector ทุกไบต์ (SHA-256 ตรงก่อนเปลี่ยน) และไม่แตะโมดูล Mix/ตัวเรียกบนเครื่อง
- ปรับ tests/launcher-tests.js ให้ใช้ชื่อใหม่และ mock ตรงกับ UI ปัจจุบัน; node tests/launcher-tests.js ผ่าน 11 checks และ node tests/nas-entry-tests.js ผ่าน 3 scenarios ดู ISSUE-NAS-LAUNCHER
- ค้นชื่อเก่าแล้วเหลือเฉพาะประวัติ/คำแนะนำย้ายชื่อ; scoped diff --check พบ trailing whitespace เดิมใน main บรรทัด 29 คงไว้
- ยังไม่ทดสอบ Illustrator/NAS จริงหรือเผยแพร่; ขั้นถัดไปวาง selector ชื่อใหม่บน NAS ก่อนอัปเดต main เก็บ selector ชื่อเก่าจนเลิกใช้ main เก่าทุกชุด ดู NAS-LAUNCHER.md; รักษางานค้างเดิมทั้งหมด

## ชื่อ log ล่าสุด

- mix-normal.js/mix-l007.js ใน run ใช้ logPrefix เดียวกันสำหรับ debug/report: logs/[Scan หรือ Mix]-[run id]-debug.txt และ -master.txt; ย้าย Mode มาหน้าสุดและตัด MiXXX ออกโดยแก้ production เพียงโมดูลละ 1 บรรทัด; mode 3=Scan, mode 1=Mix ใช้ run id รอบปัจจุบัน คงไฟล์เก่าและเนื้อหา log เดิม ดู ISSUE-LOG-FILENAMES
- node tests/csv-detail-tests.js ผ่านทั้งสองโมดูลรวมตรวจชื่อเต็มทั้ง Scan/Mix และ syntax; node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks; ยังไม่ทดสอบ Illustrator/NAS จริง ขั้นถัดไปตรวจชื่อ log จาก Scan→Mix จริง ไม่เผยแพร่ NAS/ไม่แก้งานค้างอื่น

## JSONL ล่าสุด

- ทั้ง mix-normal.js และ mix-l007.js เลิกสร้าง/เขียน Frame Data.jsonl; ลบ recordFrames, quote ที่ใช้เฉพาะ JSON และ frameFile/จุดเรียกใน run ไม่แตะไฟล์ JSONL เก่า; รายละเอียด Frame Data ด้านล่างเป็นพฤติกรรมก่อนการเปลี่ยนนี้ ดู ISSUE-NO-JSONL
- EPS/detail CSV/debug/Master log และการตรวจ output เดิมของแต่ละโหมดคงเดิม; ไม่มี frame snapshots JSONL ใหม่
- node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks รวม Scan→Mix ไม่สร้าง JSONL; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูลพร้อม syntax/guard ว่าไม่มี JSONL writer; ยังไม่ทดสอบ Illustrator/NAS และ workflow L007 เต็มรอบนี้
- ขั้นถัดไปตรวจ Scan→Mix ด้วย Illustrator/EPS จริงทั้งสองโหมดและยืนยันว่าไม่มี JSONL ใหม่; ไม่เผยแพร่ขึ้น NAS และรักษางานค้างอื่นทั้งหมด

## CSV ล่าสุด

- ทั้งสองโมดูลเลิกใช้ history CSV แล้ว: Normal ใช้ MiXXX_detail.csv, L007 ใช้ MiXXX_L007_detail.csv; csvCommit/run ไม่สร้าง/อ่าน/เขียนหรือบังคับ history และไม่แตะ history เก่า ข้อความ CSV คู่ด้านล่างเป็นข้อมูลก่อนการเปลี่ยนนี้
- schema/timestamps/detail validation/external-edit guard/temp-backup guards คงเดิม; ไม่มี snapshot history ใหม่แล้ว ดู ISSUE-CSV-NO-HISTORY
- node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks รวม Scan→Mix ไม่มี history; ขั้นถัดไปตรวจ Scan→Mix ใน Illustrator/NAS จริง โดยเฉพาะ L007 ซึ่งรอบนี้ตรวจเฉพาะ CSV helpers และ syntax
- รักษางานค้าง main/selector/Normal/tests/ตัวเรียกและการลบ EPS MiXXX.jsx เดิม ไม่เผยแพร่ขึ้น NAS

## ตัวเรียก NAS ล่าสุด

- เพิ่ม `EPS MiXXX.js` วางใน Illustrator Scripts บนเครื่อง เพื่อ evalFile `EPS MiXXX-main.js` จาก UNC `//gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX`; main/selector/modules อยู่ NAS ดู `NAS-LAUNCHER.md`
- `node tests/nas-entry-tests.js` ผ่าน 3 mock scenarios (สำเร็จ/ไฟล์หาย/evalFile error); scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/NAS จริงและไม่รันชุด main/selector เดิม; ขั้นถัดไปวางไฟล์และเปิดตัวเรียกใน Illustrator ดู ISSUE-NAS-LAUNCHER
- รักษางานค้าง main/selector/Normal/tests และการลบ EPS MiXXX.jsx เดิม ไม่ได้เผยแพร่ไฟล์ขึ้น NAS

- L007 ล่าสุด: PASS COLLECT_LAYER มี Elapsed รวม sublayers; หลัง START COLLECT_FRAMES/CutLine เพิ่ม fields/thresholds และรายละเอียดแต่ละ path ใน debug log; Node syntax + mock 6 assertions ผ่าน ยังไม่ทดสอบ Illustrator/I/O ดู ISSUE-L007-COLLECT-LOG; รักษางาน Normal/tests ที่แก้ค้างไว้

## Normal ล่าสุด

- รายงาน Scan ใหม่: Destination/MiXXX_Plan-[Scan id].csv หลังวางแผนและ commit detail; 4 คอลัมน์ MIX_filename/slot/ref_filename/role (Receiver/Donor/Empty), full paths/physical slots, UTF-8 BOM; Mix ไม่แก้ snapshot ดู ISSUE-NORMAL-READABLE-PLAN
- จุดเข้า csvPlanReport และ Scan WRITE_PLAN_CSV; reuse csvText/csvReplace ด้วย optional header ไม่เปลี่ยน detail schema/format; report fail หยุด Scan/Auto Mix แม้ detail อาจ commit แล้ว; Normal ล่าสุดผ่าน 125 checks และ csv-detail-tests ผ่านทั้งสองโมดูล ยังไม่ทดสอบ Excel/Illustrator/NAS จริง
- planner ล่าสุด: full inputs อยู่ต้นแผนเพื่อ copy ก่อนตาม source เดิม; partial เรียง index ตามจำนวนงานมาก→น้อย ใช้หัวเป็นปลายทาง/ท้ายเป็นผู้ส่ง (tie target path ก่อน/ผู้ส่ง path หลัง); ไม่สลับ sheets/used และไม่เปลี่ยน CSV schema/runtime copy/save ดู ISSUE-NORMAL-RANKED-PLAN
- Scan ใหม่ก่อน Mix เพราะ loadPlan เทียบกับลำดับแผนใหม่; จำนวน output น้อยสุดรับรองเมื่อ capacity เท่ากันเท่านั้น หาก capacity ต่างกันใช้ occupancy priority ตามที่ตกลง ไม่เพิ่มการแบ่งกลุ่ม
- ผู้ส่งยังดึงกรอบที่มีงานเลขมากสุดย้อนลงมา แต่ลำดับไฟล์เลือกจากจำนวนงานน้อยก่อนตาม planner ใหม่; retained อยู่เลขกรอบจริงและ run ใช้ move.to ไม่มี compact แม้ final partial มีช่องว่างต้น/กลาง
- csvPlan/loadPlan รองรับช่องไม่ติดกันและเทียบ physical retained/moves ตรง planner; CSV filled batch แยกที่ gap ไม่ครอบ retained; แผนดึงจากต้น/compact เก่าถูกปฏิเสธ ต้อง Scan ใหม่ก่อน Mix ดู ISSUE-NORMAL-TAIL-NO-COMPACT; consumed removal/VERIFY_CLEARED_SLOTS คงอยู่
- UI ล่าสุด: checkbox ใต้ Destination `Mix ต่อทันทีเมื่อ Scan สำเร็จ` เริ่มไม่ติ๊ก; run(3) สำเร็จและ cleanup ผ่านจึง run(1) ต่อครั้งเดียวโดยไม่แสดง Scan alert; error หยุดตามเดิม ปุ่ม/checkbox ปิดตลอดสอง phase และแสดงเฉพาะผล Mix สุดท้าย; manual Mix ไม่ chain ดู ISSUE-NORMAL-AUTO-MIX
- ล่าสุด full input: Scan ยังเปิดตรวจทุกไฟล์; OUTPUT_PLAN ทั้ง Scan/Mix ระบุ Action=COPY_FULL/MIX; Mix ตรวจ source size/mtime จาก CSV แล้ว File.copy เป็นชื่อ MIXED โดยไม่ OPEN/FIT/INSPECT/saveAs หรือใช้ afterMove กับ full input; log SKIP OPEN_EPS/COPY_EPS ทั้ง debug/master ดู ISSUE-NORMAL-FULL-COPY
- full copy ต้องมี retained ครบ/no moves และ source signature เดิม ปลายทางต้องไม่อยู่ก่อน; copy false/ขนาดไม่ตรงหยุด failed; copy สำเร็จนับ saved และ CSV saved คงไบต์/สถานะเลเยอร์ต้นฉบับ
- partial input ยังใช้ pre-save checks (VERIFY_CLEARED_SLOTS/จำนวนงานตรงแผน/afterMove) และ finishLayers→saveAs→close แม้รับ donor จนเต็ม; ไม่มี reopen output, JSONL หรือ history แล้ว; CSV saved/saved_empty และ log Saved EPS ดู ISSUE-NORMAL-NO-REOPEN
- ชื่อ `DATE-SHOP-SKU-MIXED-01.eps` นับทั้งรอบรวม full/แผ่นสุดท้าย คง subfolders; ไฟล์เต็มไม่เป็น donor และไม่ย้ายวัตถุ ดู ISSUE-NORMAL-MIXED-NAMES
- config ที่พบล่าสุด: Name/Artwork เปิดใช้งาน ส่วน FC Frame/OID ถูกผู้ใช้คอมเมนต์ไว้ คงตามนั้น; helper รองรับ exact/prefix/suffix และ optional opacity เช่นเดิม; ชื่อไม่พบข้ามได้
- จุดเข้า prepareLayers/inspect/identify/walk เปิด selected objects โดยตรง; A1 มี content ย้อนหา N-prefix Group จับจุดกลางเฉพาะกรอบที่เหลือ; unmatched รวม outside/duplicate ข้ามทั้งกลุ่มพร้อม log; ไม่มี workflow BG ดู ISSUE-NORMAL-LAYER-CONFIG
- CSV มี layer_config ตรวจตรง config และ mapping ชื่อ/ลำดับตรง planner; schema รอบนี้ไม่เปลี่ยน แผน planned เดิมที่ config/ชื่อเข้ากันใช้ได้ แต่แผน completed ต้อง Scan ใหม่; schema เก่าก่อน layer_config ต้องใช้ Destination ใหม่หรือเก็บ CSV detail/history คู่เดิมก่อน Scan
- node tests/a1-dev-tests.js --csv-mix ล่าสุดผ่าน 114 checks รวม ranked/full-first/immutable source, 64 equal-capacity combinations, Scan→Mix และ tail-first/no compact/CSV/auto/error regressions; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน
- ยังไม่ทดสอบ Illustrator/File.copy/NAS จริงหรือจับเวลา; version 0.1.16 และ toleranceCm 1 คงค่าที่พบ; size/mtime ไม่ตรวจการแก้ที่คงสองค่าเดิมและ copy fail อาจเหลือ output ไม่ครบ; ปัญหา cleanup/log review ก่อนหน้ายังไม่แก้; ถัดไปทดสอบจริง ไม่แก้ L007/main/selector/ตัวเรียกที่ค้างอยู่

## NAS launcher ล่าสุด

- ล่าสุด identify เริ่มจาก A1 มีข้อความ → parent Group ชื่อขึ้นต้น N → จุดกลางจับคู่เฉพาะกรอบที่ยังว่าง แล้วนำกรอบออกจากรายการ; duplicate/outside หยุดด้วย A1 outside unmatched slots; ตรวจจาก Name ตามเดิม และต้อง Scan ใหม่หลังเปลี่ยนกฎจับคู่
- COLLECT_LAYER ไม่ตรวจ locked/hidden ซ้ำแล้ว ใช้ prepareLayers เปิด/ปลดล็อกโดยตรง; protectedContents ถูกลบ จึงแทนแนวทาง clear speed รายการก่อนหน้า; Node syntax + mock 8 assertions ผ่าน ยังรอ EPS/Illustrator จริง ดู ISSUE-L007-A1-UNMATCHED

- CLEAR_EMPTY_SLOTS ใช้ผลตรวจ hidden/locked จาก inspect แล้วลบวัตถุในช่องว่างโดยไม่ตรวจสมาชิกซ้ำ; ยังลบทีละรายการและ VERIFY_CLEARED_SLOTS ตามเดิม; Node syntax + mock 4 assertions ผ่าน ยังไม่วัดเวลา Illustrator จริง ดู ISSUE-L007-CLEAR-SPEED

- OID ล่าสุด: identify เรียก oidLayerValues ครั้งเดียวต่อ Scan อ่าน TextFrame ภายใน layer ชื่อตรง OID (รวม group/sublayer) จับคู่ด้วยจุดกลางเทียบช่องแบบเดียวกับ A1; ใช้ก่อน resolveOID เดิม (Name text→Barcode), status oid_layer; validOID 14–19 alphanumeric มีตัวเลขยังคงเดิม รักษาศูนย์นำหน้า
- OID layer ไม่เปลี่ยน used (ยังอิง Name A1), ต่างค่าช่องเดียวเป็น conflict, ไม่มี/invalid จึง fallback, นอกช่องข้าม, read error เก็บสถานะไม่เลือกค่าเดา; Mix skipOID เหมือนเดิม ต้อง Scan ใหม่เพื่อได้ค่าแบบใหม่
- ตรวจ unit 14 assertions และ Scan→Mix/CSV/cleanup 4 assertions ผ่าน; mock รอบแรก TextFrame ไม่มี duplicate จึงแก้ fixture integration ให้ห่อ Group ที่มี mock duplicate แล้วผ่าน ไม่เปลี่ยน transfer จริง; ยังไม่ทดสอบ Illustrator/EPS จริง ดู ISSUE-L007-OID-LAYER-FIRST; ไม่แก้ Normal

- afterMove.opacity เป็น optional number 0–100 (ไม่ระบุคง opacity เดิม), finishLayers ใช้ก่อนล็อกและ verify หลัง reopen tolerance 0.01; layerConfigKey validate/signature ค่า opacity เปลี่ยนแล้วต้อง Scan ใหม่ กฎที่หา layer ไม่พบข้ามได้ แต่ Name anchor และ SKU เมื่อมีช่องว่างยังจำเป็นตาม workflow
- รักษากฎ FC Frame ที่ผู้ใช้เพิ่มไว้ก่อนเริ่มรอบนี้; Node syntax/13 opacity assertions + missing-layer no-op ผ่าน ยังไม่ทดสอบ EPS/Illustrator จริง ดู ISSUE-L007-LAYER-OPACITY

- L007 เพิ่ม GC_CONFIG.transferLayers: [{match:"exact",name:"Name",afterMove:{visible:true,locked:false}},{match:"startsWith",name:"L007",afterMove:{visible:true,locked:false}}]; รองรับ endsWith ด้วย แยกตัวพิมพ์ กฎแรกที่ตรงชนะ sublayer รับกฎแม่เว้นแต่มีกฎตัวเอง; CutLine ยกเว้นเสมอ
- inspect→prepareLayers เปิด/ปลดล็อก selected layers/ancestors และ unhide/unlock objects ใน selected subtree; layerFor เปิดเส้นทางปลายทางด้วย; finishLayers ใช้ afterMove หลัง finalization ก่อน save และตรวจสถานะหลัง reopen ก่อน inspect เตรียมใหม่ ต้นฉบับปิดไม่ save
- layerConfigKey ตรวจ config และรวม signature ใน CSV mix_mode เปลี่ยนกฎ/afterMove ต้อง Scan ใหม่; anchor ยังใช้ Name ตามระบบเดิม; ไม่เลือก SKU มา transfer โดย default; หาก ancestor เดิมซ่อน/ล็อกจะถูกเปิดเพื่อเข้าถึง selected child
- Node syntax + 20 mock checks ผ่าน รวม matcher/precedence พื้นฐาน, hidden/locked objects, ancestors, afterMove hidden+locked, verify mismatch, invalid config, signature และ Scan→Mix hidden/locked inputs; ยังไม่ทดสอบ Illustrator/NAS จริง ดู ISSUE-L007-LAYER-CONFIG; ไม่แก้ mix-normal.js

- Scan ล่าสุดใช้ขนาดจริงเท่านั้น: checkbox แสดง 2 frames (21×29.7 cm), 3 frames (14.5×20 cm), 6 frames (7×12.5 cm); จำนวนเป็นชื่อ UI ไม่ใช่เงื่อนไข ไฟล์จำนวนช่องต่างกันรวมได้เมื่อขนาดตรงภายใน 0.1 pt; groupSheets เรียงขนาดจริง/path
- selectionKey เปลี่ยนเป็น sizes: ต้อง Scan ใหม่; selectedSize แทน selectedCount ทั้ง Scan/loadPlan; planner/runtime ไม่บังคับ donor count เท่ากับ target แต่ยังตรวจจำนวนช่องของ target ตรงแผน; Node syntax + 10 size-selection/planner/CSV assertions ผ่าน ดู ISSUE-L007-SIZE-ONLY
- CSV เพิ่ม frame_count/frame_width_cm/frame_height_cm/output_order; Mix โหลดลำดับจาก CSV; Master log OPEN_PLAN ระบุ TARGET→DONOR→VERIFY ล่วงหน้าตั้งแต่ Scan
- planner/CSV reload/reject changed order 7 checks และ Scan→Mix mixed-path 5 checks ผ่านก่อนเพิ่ม runtime count guard; ยังไม่ทดสอบ Illustrator/NAS; schema ใหม่ต้องใช้ Destination ใหม่หรือเก็บ CSV detail/history คู่เก่าออกก่อน Scan ดู ISSUE-L007-SCAN-GROUPS

- สถานะใหม่แทนสองโหมดด้านล่าง: mix-l007.js เลือก checkbox 2/3/6 รวมเฉพาะขนาดกรอบเท่ากัน 0.1 pt ทุกกรอบแถวเดียวกัน; Name/L007 ล้างและย้ายด้วยกัน เปิด SKU layer L00 อื่นที่เป็น sibling ใต้ L007 เฉพาะผลลัพธ์ยังว่าง; ชื่อ Mix ตามเดิม
- จุดเข้า selectionKey/selectedCount, sameSize/planConsolidation, inspect/backgrounds/finalizeBackgrounds/run; Scan ใหม่เพื่อเก็บ selection ใน CSV; mock 9 checks ผ่าน ยังไม่ตรวจ full Scan→Mix หรือ Illustrator/NAS จริง ดู ISSUE-L007-FRAMES; ไม่แก้ Normal

- `mix-l007.js` มี choice `L007 & L001/2/6` (default): ลบ L007 เฉพาะช่องว่างและ unhide SKU ด้านล่าง ไม่รวม/ย้าย/ล้างชิ้นงาน คงแต่ละไฟล์และตำแหน่งช่องเดิมตามคำยืนยันผู้ใช้; BG รองรับ L001/L002/L006-BG หรือ -B มี Group รายช่อง
- choice `L007`: รวมงานตามแผนเดิม คงพื้นหลัง L007 ทุกช่อง ไม่ต้องมีคู่ SKU; ชื่อผลลัพธ์ถึง L007 + `-Mix-01.eps`, `-Mix-02.eps` ตามลำดับ output ทั้งรอบ รวมแผ่นสุดท้ายไม่เต็ม คงโฟลเดอร์ย่อย
- จุดเข้า: mixChoice/l007Only, backgrounds/checkBackground/finalizeBackgrounds, outputFile/resultFile, csvPlan/loadPlan/run; CSV แยก MiXXX_L007_detail.csv/MiXXX_L007_history.csv เพิ่ม mix_mode/template_source ต้อง Scan ใหม่เมื่อเปลี่ยนโหมด ไม่ใช้แผน Normal
- Node VM syntax และ inline mock 36 checks ผ่าน รวมสองโหมด, hidden SKU ทั้งสามแบบ, locked/stacking, Scan→Mix, mode mismatch, รวม 2+1 เทียบไม่รวม 1+1+1, ช่องแรกว่างไม่เลื่อนงาน และไฟล์ว่างทั้งแผ่น; self-check รันซ้ำใน ISSUE-L007-MODES (TROUBLESHOOTING.md)
- ไม่แก้ mix-normal.js (hash เดิม), tests หรือ shared runtime; version 0.0.0 และ toleranceCm: 1 คงค่าที่พบก่อนเริ่มงาน ยังไม่ได้ทดสอบ Illustrator/NAS/EPS จริง; ขั้นถัดไปตรวจ ScriptUI และผล reopen ทั้งสองโหมด ดู ISSUE-L007-MODES และข้อจำกัด mock ฐานเดิม ISSUE-NORMAL-RENAME-TEST
- เปลี่ยนชื่อ `EPS MiXXX-CSV-Mix-DEV.jsx` เป็น `mix-normal.js` version 0.1.12 สำหรับวาง `modules/Normal/v0.1.12/mix-normal.js`; คงเนื้อหารวม toleranceCm: 1 ที่มีอยู่ก่อน rename และปรับ test loader แล้ว
- ผลล่าสุด: launcher ผ่าน 11 checks; CSV Mix test หยุดที่ cross-slot BG rejected ดู ISSUE-NORMAL-RENAME-TEST ใน TROUBLESHOOTING.md ยังไม่ได้ทดสอบ Illustrator
- ติดตั้ง main ในโฟลเดอร์ Scripts ของ Illustrator บนเครื่อง; selector และ modules อยู่ NAS ตาม Tree ใน NAS-LAUNCHER.md โค้ดใช้ absolute UNC รองรับแล้ว ไม่ต้องแก้ logic
- เพิ่ม `EPS MiXXX-main.js` → `EPS MiXXX-selector.js` → `modules/{Normal|L007}/vX.Y.Z/mix-{normal|l007}.js` ด้วย `$.evalFile()`; Tree และวิธีติดตั้งอยู่ [NAS-LAUNCHER.md](NAS-LAUNCHER.md)
- ผู้ใช้ยืนยัน root `G:\004 Program\illustrator-Stuff\EPS MiXXX` และจะวาง `.js` บน NAS เอง; โครงสร้างโมดูลตรงกับ selector แล้ว ไม่ต้องแปลงไฟล์ Mix เดิมเพื่อทำตัวโหลด
- ตั้ง `nasPath` เป็น `//gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX` ตาม UNC ที่ผู้ใช้ยืนยันแล้ว
- `node tests/launcher-tests.js` ผ่าน 11 mock checks ด้วยค่า path ใน main จริง; ขั้นถัดไปผู้ใช้จัดวางแล้วตรวจ ScriptUI และ evalFile บน Illustrator/NAS จริง ดู ISSUE-NAS-LAUNCHER ใน TROUBLESHOOTING.md
- รักษาการแก้ไขค้างใน CSV Mix/tests และเอกสารเดิมไว้ สถานะ DEV ก่อนหน้านี้อยู่ด้านล่าง

- CSV Mix เพิ่ม boundaryDetails ที่จุด Artwork crosses slot boundary แสดง object/ช่อง/bounds/tolerance และระยะล้ำแต่ละด้าน mm/pt; node tests/a1-dev-tests.js --csv-mix ผ่าน 54 checks
- CSV Mix ตั้ง toleranceCm เป็น 0.10583333333333333 cm เทียบเท่า 3 pt เดิม ใช้ cmToPt/ptToCm ร่วมกับ minimumHeightCm/ขนาดกรอบ/ข้อความเตือน; rowTolerancePt ยังเป็น pt; mock ผ่าน 54 checks
- ยังรอ Scan EPS 9999-ALL-N017-10-MIX-01.eps ใน Illustrator เพื่ออ่านค่ากรอบจริง ดู ISSUE-CSV-BOUNDARY-DETAIL ใน TROUBLESHOOTING.md

## DEV ปัจจุบัน — 0.1.11

สำเนาแยก EPS MiXXX-CSV-Mix-DEV.jsx 0.1.12 ใช้ CSV ที่ Scan แล้วและยังเป็น planned จุดเข้า run → loadPlan → transfer อ่าน mapping ตามช่องและอัปเดต filled ต่อ donor ตรวจผลหลัง save โดยข้าม OID ผ่าน mock CSV Mix 48 checks ยังรอวัดเวลา Illustrator กับแผ่น 2 × 8 ดู ISSUE-CSV-MIX-SPEED

- แก้ ISSUE-CONSUMED-OVERLAP: ลบงาน consumed ด้วย removeSourceItems ร่วมกับ donor transfer ก่อน clear/compact; ไม่ใช้ clearEmptySlots ที่เก็บ protected group สำหรับงานที่ส่งแล้ว
- เพิ่ม VERIFY_CLEARED_SLOTS อ่าน A1 จริงเทียบ retained ก่อนเริ่มเลื่อน ถ้าช่องยังมีงานค้างหยุดก่อน compact/save; ช่องว่างทั่วไปยังรักษา locked/hidden เดิม
- Log ผู้ใช้ 1797839424243 ยืนยัน slot1 ค้างหลัง clear แล้วหลัง compact/save เจอ Multiple A1 groups in slot #1; mock กลุ่มที่มี hidden child ทำให้เกิดอาการได้ ยังไม่ได้ยืนยันชนิด child ใน EPS จริง
- Node mock ผ่าน 111 checks รวม partial donor/hidden child, consumed locked child, ordinary protected blank และ remove ไม่สำเร็จต้องหยุดก่อนเลื่อน; ยังรอยืนยัน Illustrator ให้ Scan ใหม่ → Mix และตรวจ output สุดท้าย ไม่แตะไฟล์หลักหรือผลลัพธ์เก่าผู้ใช้

## ก่อนหน้า — 0.1.10

- แก้ ISSUE-CSV-PATH: CSV output ใช้ URI `~/Desktop/...` แต่ csvStatus หา native `C:\Users\...`; outputFile สร้าง File แล้วใช้ fsName ทั้ง csvPlan/โหลด mapping และ resultFile ใช้ helper เดียวกัน
- หลักฐานผู้ใช้: detail/history และ log จริง 1797837382642 พบหยุดก่อน CLEAR/TRANSFER, Verified EPS=0; log หมายเลขเดิมในข้อความไม่อยู่แล้ว จึงอ่านชุดปัจจุบันแทน
- ผ่าน Node mock 107 checks และ regression ย้อนจำลองโค้ดเดิมแล้วเกิดบั๊ก; timestamp เปลี่ยนเป็น substring ลบวงเล็บให้แน่นอน ยังต้องยืนยัน Illustrator จริง
- หลังอัปเดต DEV ให้ Scan ใหม่ก่อน Mix เพื่อสร้าง native path แทน URI ใน detail เดิม; ไม่แก้ CSV/log ของผู้ใช้ ไม่ย้ายเข้าไฟล์หลัก

- แก้เฉพาะ `EPS MiXXX-0.1-DEV.jsx`; ชื่อไฟล์เปลี่ยนโดยผู้ใช้แล้ว ห้ามส่งเข้า `EPS MiXXX.jsx` จนยืนยันว่าเวิร์ก
- Scan ตรวจช่องและวางแผน สร้าง Destination/MiXXX_detail.csv (ล่าสุด) และ MiXXX_history.csv (สะสม); แยก kind source/output ด้วย full path + slot, มี OID/status/update_time และ mapping/ขอบเขต/file signature
- Mix ต้องมี Scan ก่อน preflight เทียบแผนทั้งหมด แล้วโหลด source/slot mappings จาก CSV; ทุก update อ่านสอง CSV ใหม่ เทียบ detail ป้องกันทับการแก้ภายนอก เก็บ history ก่อนเปลี่ยน detail ผ่าน temp/backup rename
- จุดเข้า: csvRead/csvText/csvReplace/csvCommit/csvPlan/csvStatus และ run; status output planned → mixing → filled → verified (ช่องว่าง suffix _empty), error พยายาม failed; source disk ไม่เปลี่ยน
- ผ่าน `node tests/a1-dev-tests.js` 107 mock checks; แก้ test loader ตามชื่อ DEV จริงแล้ว ยังไม่ได้ทดสอบ Illustrator หรือวัดความเร็ว
- ข้อจำกัด: history เป็น write-ahead อาจมี attempted snapshot เมื่อ detail เขียนไม่สำเร็จ, ไม่มี resume/transaction ข้าม EPS+CSV หรือหลาย writer; .tmp/.bak ค้างให้ตรวจ recovery ก่อนรันต่อ ดู README และ ISSUE-CSV-STATE ใน TROUBLESHOOTING
- ถัดไป: Scan → ปิด/เปิดสคริปต์ → Mix ด้วย EPS จริง ตรวจ leading-zero OID, CSV ภาษาไทย, รายช่อง/history, failure และ EPS reopen; ยังไม่ย้ายเข้าไฟล์หลัก

## ก่อนหน้า — A1 DEV 0.1.8

- `run → showStatus` อัปเดต ScriptUI ด้วยขนาดกรอบ cm, ความคืบหน้า Mix ทั้งรอบ และ occupancy ของไฟล์ปัจจุบัน
- `run → recordFrames` เขียน `EPS-MiXXX-<id>/Frame Data.jsonl` เป็น layout, filled ต่อชิ้น และ verified จาก EPS ที่เปิดกลับมา คีย์เป็น full path ของผลลัพธ์
- การเติมใช้ `targetSlots` กับตัวนับ `filled` ในหน่วยความจำเพื่อเช็กช่องถัดไป Scan เขียนเฉพาะ logs
- V8 mock 81 checks ผ่าน ขั้นถัดไปให้ดูการ refresh ใน Illustrator จริงและจับเวลา Mix ด้วยชุด EPS เดียวกัน

## A1 DEV 0.1.7 และก่อนหน้า

- transfer ใช้ duplicate/translate ครบทุก object ก่อน แล้ว remove originals จาก donor ที่เปิดอยู่ (cut semantics ไม่ใช้ clipboard); debug REMOVE_SOURCE_OBJECT; from.used=false/items=[] แต่เก็บ info ให้ run อ่าน OID
- ไม่ save donor: EPS ต้นฉบับบนดิสก์ยังเดิม; plan consumed/removal จาก output ภายหลังยังจำเป็น
- V8 mock 76 checks ผ่าน รวม donor originals หาย/ปลายทางคงอยู่ และ failed copy ไม่ลบต้นทาง; ยังต้องยืนยัน Illustrator จริง

- read เรียก FIT_ARTBOARD หลัง app.open โดย activate เอกสารแล้ว executeMenuCommand("fitin"); ไม่คืน zoom/view; log ก่อน/หลังและเอกสารถูกลงทะเบียน cleanup ก่อน fit
- V8 mock 71 checks ผ่าน รวม fit ทุก open และ log; ยังไม่ได้ดูผลใน Illustrator จริง

- compactRetained หลัง clear และก่อนรับ donor: ย้าย retained เดิมตามลำดับไปช่อง0..N-1 ด้วย translate ของ artwork ทั้งชุด แล้วอัปเดต items/info/used; BG อยู่ตำแหน่งเดิม
- planner จอง retained ไว้ต้นแผ่นและจัด incoming ต่อท้าย; ไฟล์สุดท้ายจึงไม่มีช่องว่างก่อน/ระหว่างงาน; log COMPACT_RETAINED/COMPACT_SLOT
- ผ่าน V8 mock 68 checks รวม Mix partial donor แล้วงานเหลือย้ายเข้าช่อง1, chained local moves ข้ามแถว และ BG finalize หลัง compact; ยังต้องทดสอบ Illustrator จริง

- planConsolidation แทน sorting capacity/occupied: ใช้ full path จาก scan เริ่มไฟล์แรก ดึงงานจากถัดไปทีละช่องจนเต็ม แล้วเริ่ม output ถัดไปจากไฟล์ที่ยังเหลืองาน
- outputPlan.retained ระบุชิ้นที่ต้องคงใน target; ก่อน clear ทำเครื่องหมายชิ้นที่ย้ายไป output ก่อนหน้าเป็น empty เพื่อล้างจากสำเนา target; moves ใช้ slot index ของต้นฉบับเสมอ
- log OUTPUT_PLAN แสดง retained/incoming/filled และ REMOVE_ALREADY_MOVED; BG finalization หลังเติมเหมือนเดิม
- run 1797670637468 ของผู้ใช้ยืนยันอาการเก่า 7+3 จากแผนเลือก keep; mock regression ใหม่ 2+1+1+3+3 ที่ capacity8 ได้ 8+2; รวมผ่าน V8 mock 61 checks ยังต้องทดสอบ Illustrator จริง (ISSUE-A1-PACK)
- ถ้าความจุแต่ละไฟล์ต่างกัน ให้ลำดับ source สำคัญกว่าจำนวนแผ่นต่ำสุด

- รอบล่าสุด: logs/ มี MiXXX<id>-debug.txt และ MiXXX<id>-Master log.txt เท่านั้น; EPS-MiXXX-<id> คง relative paths; ไม่มี JSONL ใหม่ OID source/output อยู่ Master
- log ทุกบรรทัด [YYYY-MM-DD HH:mm:ss] เวลาไทย; stage/trace บันทึก START/PASS/FAIL/elapsed และ debug ภายใน inspect/transfer; อ่าน START สุดท้ายที่ยังไม่มีผลจบเพื่อระบุขั้นค้าง
- ผ่าน V8 mock 40 checks รวม run Mix และ failure path; cleanup ก่อน alert; ยังไม่รัน Illustrator จริงหรือยืนยันสาเหตุค้าง (ISSUE-A1-LOG ใน TROUBLESHOOTING.md)

- ไฟล์พัฒนา rename โดยผู้ใช้เป็น OrderAdjustment-A1-DEV.jsx; ไฟล์หลักไม่แก้ รายการสำเนา A1 ด้านล่างเป็นข้อมูลก่อนรอบนี้
- identify อ่าน Name exact ตัวแรก/nearest N/matching A1 ตัวแรก มี content หลัง trim จึง used
- backgrounds แยก BG -BG/-B รายช่องของปลายทาง; finalizeBackgrounds ลบ L007 เฉพาะช่องว่างหลังเติมครบ; ไม่ส่ง BG ไปกับ donor
- ต้องมี BG ครบทั้งสองชุดใน input; อยู่ parent เดียวกันและ L007 อยู่เหนือ L002; ไม่รับ locked/hidden BG; ordinary และคู่ BG ต้องแยกรอบ ขนาดช่องต้องเท่ากันและ template ต้องเข้ากันเอง
- Scan preflight artwork ด้วย; output ตรวจ occupied/OID และ BG; output ที่ถูกลบ BG แล้วต้องคืน BG ก่อนใช้เป็น Mix input
- ผ่าน V8 mock 20 checks ใน tests/a1-dev-tests.js; cscript ถูกปฏิเสธ settings; ยังไม่ทดสอบ Illustrator จริง (ISSUE-A1-BG ใน TROUBLESHOOTING.md)
- ถัดไป: ทดสอบ EPS จริงสองไฟล์ ทั้งเติมเต็ม/เหลือช่อง, SKU ทั่วไป, hidden child, bounds BG/clipping และชื่อ A1 หลัง save/reopen

## สำเนา A1

- OrderAdjustment-A1.jsx แยกจากไฟล์หลักที่มีการแก้ UI เดิมอยู่แล้ว ใช้ identify จับจุดกลาง A1 ทุกเลเยอร์ยกเว้น CutLine, resolveOID/decodeBC อ่านรหัส และ record เขียนรายงานกับ JSONL สำหรับนำเข้า ยังไม่ได้เชื่อมฐานข้อมูล
- ผ่าน Node VM syntax และ mock Scan/Mix 2 EPS เป็น 1 พร้อม JSONL ดู CHANGELOG.md ยังต้องลอง Illustrator จริง โดยเฉพาะชื่อ TextFrame หลังเปิด EPS กลับ ฟอนต์ BC และกลุ่มครอบหลายงานที่ Mix จะหยุด
- ตรวจ Scan ก่อน Mix เพราะช่องไม่มี A1 จะถูกล้างแม้มีข้อความอื่น ใช้ README.md สำหรับรูปแบบข้อมูล รายการด้านล่างอ้างถึงไฟล์หลัก

## งานล่าสุด

- จัดลำดับช่องเป็นแถวบนลงล่าง ซ้ายไปขวา โดยขอบบนต่างจากขอบบนสุดของแถวไม่เกิน `rowTolerancePt` 1 pt; ตรวจ syntax และกรณีขอบเขตด้วย Node VM แล้ว ยังไม่ได้ทดสอบ Illustrator จริง

- รอบล่าสุด: เพิ่ม clearEmptySlots ล้าง artwork ทุกช่องว่างในไฟล์ผลลัพธ์ก่อนเติมงาน โดยข้าม locked/hidden layer และลูก; เก็บ CutLine, layer container และกลุ่มที่มีสมาชิกล็อก/ซ่อน
- inspect ข้ามเลเยอร์ที่แก้ไขไม่ได้; unlockLayers ไม่ปลดล็อก/เปิดเลเยอร์; layerFor แจ้ง error เมื่อปลายทางล็อก/ซ่อน; transfer ไม่ลบ artwork อีก
- ตรวจ syntax และ mock ผ่าน: ล้างเฉพาะ visible unlocked artwork ในช่องว่าง เก็บ occupied slot/locked/hidden/child/CutLine/protected group และสถานะ layer; ยังต้องทดสอบ Illustrator จริง (ISSUE-003 ใน TROUBLESHOOTING.md)

- `OrderAdjustment.jsx` ค้น EPS ใน Source และโฟลเดอร์ย่อยทุกระดับ ข้าม folder alias และ Destination subtree
- ผลลัพธ์ใน `EPS-<run ID>` คง relative path จาก Source เพื่อไม่ทับไฟล์ชื่อซ้ำต่างโฟลเดอร์; scan log ระบุ full path
- Scan/Create EPS เรียก `run(mode)` ภายใน dialog เดิม ปิดปุ่มระหว่างทำงาน แล้วเปิดคืนเมื่อสำเร็จหรือเกิด error; dialog คงค่าโฟลเดอร์เดิมจนกด Cancel
- README อธิบายพฤติกรรมใหม่; รายละเอียดปัญหาและหลักฐานอยู่ที่ [ISSUE-001 และ ISSUE-002](TROUBLESHOOTING.md) และ [Changelog](CHANGELOG.md)

## จุดเข้าโค้ด

- `GC_CONFIG` ต้นไฟล์: version `0.1.1`, cut layer `CutLine`, minimum height `0.6` cm, geometry tolerance `0.1` pt, row tolerance `1` pt
- `collectEPS`: recursive discovery; `resultFile`: สร้าง path ผลลัพธ์และโฟลเดอร์ย่อย
- `run(mode)`: state ต่อรอบ, สแกน/สร้าง EPS, cleanup และคืนปุ่ม; handlers ต้นไฟล์, `dialog.show()` ท้ายไฟล์
- `inspect`, `owner`/`overlaps`, `transfer`, `layerFor`: ตรวจช่องและย้ายงานเดิม
- config อยู่ใน JSX; ไม่พบ `adjustment-config.jsxinc` ใน working directory ในการตรวจรอบก่อน

## ผลตรวจสอบ / ข้อจำกัด

- ผ่าน syntax ด้วย Node VM หลังตัด BOM และ Illustrator directive `#target`
- ผ่าน mock integration: EPS 4 ไฟล์หลายระดับรวม uppercase extension, ข้าม non-EPS/destination/alias, Create เก็บไฟล์ชื่อซ้ำได้คนละ path, Scan/Create/error แล้วรันใหม่, cleanup app/เอกสาร และ dialog ปิดเมื่อ Cancel เท่านั้น
- ยังไม่ได้รัน Illustrator จริงหรือใช้ `sample-EPS/` จึงตั้งสถานะปัญหาทั้งสองเป็นรอยืนยันผล
- ก่อนเริ่มงาน: README มีการแก้ไขอยู่แล้ว; JSX, sample-EPS และเอกสารกติกา/ประวัติยัง untracked คงงานเดิมไว้ แก้ README เฉพาะวิธีใช้ที่เกี่ยวกับงานนี้

## งานค้าง / ขั้นถัดไป

- เปิด JSX ใน Illustrator เลือก Source ที่มี EPS หลายระดับและชื่อซ้ำต่างโฟลเดอร์ ทดสอบ Scan/Create EPS ตรวจ path ผลลัพธ์และ EPS จริง
- ยืนยัน dialog คงเปิดหลังปิด alert ทั้งสำเร็จและ error รันซ้ำได้ และ Cancel ปิดได้; อัปเดตสถานะใน TROUBLESHOOTING ตามหลักฐานจริง
