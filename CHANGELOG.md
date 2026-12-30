# Changelog

## 2026-12-30 — Normal ใช้การแปลง CMYK

- ตรวจพบ mix-normal.js version 0.3.1 มีการแปลง CMYK ตรงกับ mix-normal-cmyk.js แล้ว โดยต่างเฉพาะชื่อหน้าต่าง; แผ่นเต็มเปิดและ save แทน copy ตรง
- signature มี |cmyk จึงต้อง Scan ใหม่สำหรับแผน Normal เดิม; Resume ข้ามผลที่บันทึกแล้ว; ไม่แก้สำเนาหรือ L007
- ผู้ใช้แจ้งว่าสำเนาน่าจะใช้งานพอได้แล้ว; agent ตรวจความต่างจากการอ่านเท่านั้น ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ รวมถึงผลสี Illustrator/EPS จริง ไฟล์ที่เกี่ยวข้อง mix-normal.js, HANDOFF.md, CHANGELOG.md

## 2026-12-30 — สำเนา Normal สำหรับแปลง CMYK

- สร้าง mix-normal-cmyk.js จาก Normal โดยสั่ง selectall และ Colors8 ก่อนบันทึกผล Mix และเปิดแผ่นเต็มเพื่อแปลงก่อน save แทนการคัดลอกตรง ต้นฉบับและ L007 ไม่เปลี่ยน
- แยก signature ของแผน ต้อง Scan ใหม่; Resume ข้ามผลที่บันทึกแล้ว ควรใช้ Destination แยกจาก Normal
- เลือกเฉพาะ object ที่ Illustrator เลือกได้ หากไม่มีให้หยุด; ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ รวมถึง Illustrator ผลสีและ EPS จริง

## 2026-12-30 — L007 กำหนด hide/lock ของ layer/group ก่อน save

- เพิ่ม GC_CONFIG.outputStates ระบุ name,type(layer/group),hidden,locked; ค่าเริ่มต้นซ่อนและล็อก Border ทั้งสองชนิด จับชื่อ case-sensitive ตรงตัว กฎแรกที่ตรงชนะ ไม่มีชื่อข้าม ใช้ [] เพื่อไม่ทำงาน
- เพิ่ม setItemHidden/setItemLocked/applyOutputStates ใช้กับ nested layers/groups และคืน hidden/locked เดิมของ container ที่ไม่ตรงกฎหลังเข้าถึงลูก; เรียกหลัง finalize SKU ก่อน save เฉพาะ Mix ไม่เปลี่ยน full-copy/Scan/Donor ตาม default กระทบน้อยที่สุดที่แจ้งผู้ใช้
- outputStateKey validate config และรวม signature ในแผน ต้อง Scan ใหม่เมื่อเปลี่ยน; ไม่เปลี่ยน transferLayers/planner/CSV schema หรือ Normal/shared runtime/tests; รักษา version 0.2.5 เดิม
- ไฟล์ mix-l007.js/HANDOFF.md/CHANGELOG.md/TROUBLESHOOTING.md; ตรวจอ่าน/references/git diff --check เท่านั้น ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime ดู ISSUE-L007-OUTPUT-STATES

## 2026-12-30 — L007 เก็บ FC และแสดง SKU เฉพาะช่องว่างสุดท้ายตาม plan

- mix-l007.js เพิ่ม emptySlots จาก outputPlan.filled ที่ loadPlan validate แล้ว ใช้ร่วมกันโดยไม่เปลี่ยน planner/config/CSV; preserveEmptyFC กัน Group FC Frame Layer1 ใน final-empty slot ก่อนลบ/compact ถ้า retained ต้องย้ายให้ใช้ working duplicate เก็บต้นฉบับอยู่ที่เดิม
- finalizeBackgrounds จับ Group ของ SKU layer/sublayer ด้วย centerSlot: hidden=false เฉพาะช่องว่างและ true เมื่อมีงาน; ทำหลัง FINISH_LAYERS ก่อน save เพื่อไม่ถูกซ่อนกลับ; ไม่แตะ SKU เมื่อไม่มีช่องว่าง/full-copy; คง guard locked layer/hidden ancestor และหยุดเมื่อ Group นอกกรอบหรือขาดในช่องว่าง
- ไม่แก้ผลเก่าที่ Resume ข้าม; ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md เท่านั้น รักษางานเดิม ไม่แก้ Normal/shared runtime/tests
- ตรวจอ่าน/ค้นผู้เรียกและ git diff --check ของโค้ดผ่าน (LF/CRLF warning); ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime ไม่ยืนยัน Illustrator/NAS หรือ CSV จริงบน G: ดู ISSUE-L007-EMPTY-FC-SKU

## 2026-12-30 — L007 อ่านเฉพาะ Name/OID และเลือก Group ด้วยจุดกึ่งกลาง

- เพิ่ม scopedTextFrames ใช้ร่วมใน oidLayerValues/identify: เดิน layer tree แล้วอ่านเฉพาะ OID หรือ Name รวม group/sublayer ไม่อ่าน doc.textFrames; identify ใช้ nameTexts ซ้ำแทนรวบรวมทั้งเอกสารรอบสอง ลบ inside ที่ไม่ใช้แล้ว
- COLLECT_LAYER ย้าย relevant check ก่อน loop pageItems และเก็บเฉพาะ GroupItem ลูกตรง layer ที่ config เลือก; จับด้วย centerSlot อย่างเดียว ไม่ใช้ bounds/clipped fallback/A1 override; คง guard หลายงานใน wrapper และเพิ่มหยุดหาก A1 กับ group center คนละช่อง
- loose objects ไม่ถูกย้าย/ล้าง ส่วน children ภายใน Group ย้ายไปทั้งชุด; อ่าน OID เดี่ยวได้แต่ต้องอยู่ใน Group หากต้องการย้ายไปด้วย; เพิ่ม marker scoped-text-group-center บังคับ Scan ใหม่เพราะขอบเขต collect เปลี่ยน
- ไฟล์ mix-l007.js/HANDOFF.md/CHANGELOG.md/TROUBLESHOOTING.md; ไม่แก้ Normal/shared runtime/tests ไม่ย้อนการแก้เดิม; ตรวจอ่าน/ค้น references และ git diff --check ของ mix-l007.js ผ่าน (LF/CRLF warning) ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime ดู ISSUE-L007-SCOPED-GROUPS

## 2026-12-30 — L007 ค้น PathItem เฉพาะใต้ CutLine

- inspect/COLLECT_FRAMES เปลี่ยนจากวน doc.pathItems แล้ว onCut เป็น collectFrames ที่หา layer ชื่อตรง cfg.cutLayer และอ่านเฉพาะ subtree รวม group/compound path/sublayer; ตรวจ parent เพื่อไม่เก็บลูกซ้ำ ลบ onCut ที่ไม่มีผู้เรียกแล้ว
- คงตัวกรองชื่อ ^N[0-9]+_CutLine$ และ finite/positive bounds/การเรียง slot เดิม; log START เปลี่ยน DocumentPaths เป็น Scope=CutLine subtree และเลข Path อ้างลำดับใน CutLine แทน index ทั้งเอกสาร; ไม่เปลี่ยน config/planner/CSV marker
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ Normal/shared runtime/tests หรือย้อนการแก้เดิมของผู้ใช้
- ตรวจอ่าน/ค้น callers/references และ git diff --check เฉพาะ mix-l007.js ผ่าน (คำเตือน LF/CRLF); ยังไม่ได้ทดสอบตามคำสั่งผู้ใช้ ไม่รัน tests/syntax/runtime ไม่อ้างความเร็วที่วัดแล้ว ดู ISSUE-L007-CUTLINE-SCOPE

## 2026-12-30 — L007 รับเฉพาะ TextFrame ลงท้าย -A1 หรือ _A1

- identify เปลี่ยน regex จากรับชื่อ A1 ล้วนด้วยเป็นรับเฉพาะ suffix -A1/_A1 แบบไม่แยกตัวพิมพ์; คงเงื่อนไขมีข้อความ, layer Name, Group ขึ้นต้น N และการจับกรอบตามจุดกึ่งกลาง
- เพิ่ม marker a1-suffix ใน layerConfigKey เพื่อบังคับ Scan ใหม่ก่อน Mix; คง config/Normal/planner/schema/paths เดิม; fixtures เดิมบางส่วนใช้ชื่อ A1 ล้วนยังไม่ได้ปรับตามขอบเขตผู้ใช้
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่าน/ค้น references/diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS ดู ISSUE-L007-A1-SUFFIX

## 2026-12-30 — L007 รับกรอบตามชื่อ N[ตัวเลข]_CutLine

- inspect เปลี่ยนเกณฑ์ COLLECT_FRAMES ให้รับ PathItem ชื่อตรง `N[0-9]+_CutLine` ภายใต้ layer CutLine รวม sublayers โดยไม่ใช้ minimumHeightCm หรือ rectangle/area tolerance; ตรวจ bounds finite และกว้าง/สูงเป็นบวกก่อนใช้; log แสดงจำนวนชื่อที่ข้ามและขนาด/เวลาเดิม
- ลบ minimumHeightCm จาก config; คง toleranceCm สำหรับ owner, sameSize 0.1 pt สำหรับคู่กรอบ และ rectangle helper ที่ใช้กับ background; เพิ่ม marker named-cutline เพื่อให้ Scan ใหม่ก่อน Mix เพราะรายการกรอบอาจเปลี่ยน
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่าน/ค้น callers/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS ดู ISSUE-L007-NAMED-CUTLINE

## 2026-12-30 — L007 ลดการตรวจซ้ำระหว่าง Mix

- ลบ VERIFY_CLEARED_SLOTS ที่ inspect ซ้ำหลังล้าง และการเปิดผลลัพธ์ซ้ำพร้อม VERIFY_LAYER_STATE/INSPECT_OUTPUT/VERIFY_OUTPUT หลัง save; CHECK_SAVED_EPS ตรวจ existence/ขนาด >0 หลัง save และ close ก่อนเปลี่ยนสถานะ
- mixed output บันทึก saved/saved_empty, full copy บันทึก copied; loadPlan ยอมรับสถานะใหม่และ verified/verified_empty เดิมสำหรับ resume โดยคง schema/Plan ID และไม่บังคับ Scan ใหม่จากรอบนี้; log แจ้ง Saved EPS แทน Verified EPS
- คง validation ต้นทาง/แผน/การรวบรวมวัตถุและตรวจ Donor/copy guards; ไม่เปลี่ยน planner, transfer, CSV schema หรือ Normal; ยังไม่พบ L007 Mix log ใน workspace เพื่อวัด Donor เปิดซ้ำข้ามแผ่น จึงไม่เปลี่ยนลำดับแผนหรือ cache เอกสาร
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่าน/ค้น references/diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS; เสี่ยงไม่พบงานเหลือหลังล้างหรือผล save ผิดแม้ไฟล์ไม่ว่าง ดู ISSUE-L007-LEAN-MIX

## 2026-12-30 — L007 เพิ่มเวลารายขั้นใน Mix

- ใช้ stage()/seconds() เดิมครอบ RECOVER_PLAN/VALIDATE_PENDING_SOURCES/FIND_RECOVERY_FILES/PREPARE_OUTPUT_PATH/VALIDATE_FULL_SOURCE/PREPARE_TARGET_SLOTS, unlock/restore/finish/verify layers, VALIDATE_DONOR_SLOT และ VERIFY_OUTPUT โดยรักษาลำดับ/validation/ผล return/error เดิม
- แยก READ_STATE_CSV/WRITE_STATE_CSV/WRITE_DETAIL_CSV และ UPDATE_CSV_STATUS จาก CSV_COMMIT/WRITE_PLAN_CSV ที่มีเวลาอยู่แล้ว; เติม MAP_A1/PLAN_CONSOLIDATION/REMOVE_EMPTY_OBJECT และเวลา OUTPUT ต่อแผ่นทั้ง Mix/copy/skip/fail รวม cleanup
- ทุกเวลาใช้ Elapsed=… s สองตำแหน่งตามเดิม; debug มีรายละเอียดขั้นย่อย master มีขั้นหลัก; Scan ที่ใช้ inspect/CSV ร่วมกันมีเวลาเพิ่มด้วย; ไม่เปลี่ยน stage/logger/planner/mapping/config marker/schema/options/path หรือเพิ่มเงื่อนไขให้ Scan ใหม่
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่าน callers/โค้ด/diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS; log เพิ่ม I/O และเวลาขั้นแม่รวมขั้นลูก ดู ISSUE-L007-MIX-TIMING

## 2026-12-29 — L007 ยกเลิกการตรวจ crosses slot boundary

- ลบ Wrapper/Artwork boundary rejection และ helper overlaps/boundaryDetails ที่ไม่ใช้แล้ว; คงการตรวจหลายงานใน wrapper เดียวและ A1 mapping
- Artwork ที่ owner/clippedBounds จับไม่ได้ใช้ centerSlot เป็น fallback เพื่อให้ยัง transfer วัตถุยื่นขอบได้; หากศูนย์กลางอยู่นอกทุกกรอบบันทึก SKIP UNASSIGNED_OBJECT แทน error; คง finite bounds/overlapping slot guards
- marker boundary-center-fallback ใหม่ทำให้ต้อง Scan ใหม่ก่อน Mix เพราะการเก็บวัตถุอาจต่างจากแผนเดิม; ไม่แก้ Normal/config ค่าที่ผู้ใช้แก้ค้าง/planner/schema/paths
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่าน/ค้น references/diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS ดู ISSUE-L007-NO-BOUNDARY-CHECK

## 2026-12-29 — L007 ลบ rowTolerancePt และส่วนที่อ้างอิง

- ลบ config, field ใน log COLLECT_FRAMES, loop จัดกลุ่มแถวด้วย tolerance และเงื่อนไขกรอบต้องอยู่แถวเดียว; คง sort top มาก→น้อย/left น้อย→มากเมื่อ top เท่ากัน และการตรวจ sameSize เดิม พร้อมแก้ข้อความ error ให้ตรงเงื่อนไข
- เพิ่ม marker frame-order-top-left ให้ต้อง Scan ใหม่ก่อน Mix เพราะเลขกรอบอาจต่างจากแผนเก่า; คง toleranceCm=0/config อื่นที่ผู้ใช้แก้ค้าง ไม่แก้ Normal/planner/transfer/copy/CSV schema หรือ paths
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่าน/ค้น references/diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS ดู ISSUE-L007-REMOVE-ROW-TOLERANCE

## 2026-12-29 — L007 แยกไฟล์เต็มชื่อเดิมจากผล Mix ตามโครงสร้างที่ผู้ใช้ยืนยัน

- คืน state/detail/Plan และ logs ไป Destination root; ลบ planStore/การค้นแผนในโฟลเดอร์รอบที่ไม่ตรงความต้องการ; state schema/backup/CSV guards เดิม คงผลลัพธ์เก่าบนดิสก์ไว้ ต้อง Scan ใหม่จาก marker layout ใหม่
- planner แยก EPS เต็มตั้งแต่ Scan ออกจาก Donor; copy ทั้งไฟล์ไป Destination ตามโฟลเดอร์ย่อยและชื่อเดิม ตรวจ source signature/ผล copy/exists/size แล้ว verified โดยไม่เปิด Mix/save/ปรับ layer เช่นรูปแบบ Normal
- EPS จากการรวมงานวางตรง EPS-MiXXX-[Scan ID] ใช้เลข Mix เฉพาะงานรวมเริ่ม 01; plannedFile ใช้ path ร่วมใน csvPlan/loadPlan/log/runtime; loadPlan สร้าง used indices และห้าม full sources เป็น Donor/แผน full mapping ไม่ครบ
- Plan สร้างแยกทุก Frame Set ที่เลือก แม้ไม่มี output จะมีเฉพาะ header; Plan ID ของรายงานใช้ Scan ID เดิมเมื่อ resume; mixed source กลายเป็นเต็มหลัง Mix ยังคงเป็น Mix output
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ Normal/ไฟล์ส่วนกลาง/ต้นฉบับ EPS/CSV ตัวอย่าง; ตรวจอ่านและ diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS ดู ISSUE-L007-OUTPUT-LAYOUT

## 2026-12-29 — L007 เก็บ CSV/logs ร่วมกับ EPS ในโฟลเดอร์รอบ

- แผนใหม่เก็บ state/detail/Plan และ logs ใต้ Destination/EPS-MiXXX-[Scan run ID] เดียวกับ EPS; EPS คงโครงสร้างโฟลเดอร์ย่อยจาก Source และชื่อผลลัพธ์เดิม; Mix/resume ใช้โฟลเดอร์ของแผนเดิม ไม่ใช้ Mix run ID สร้างโฟลเดอร์ใหม่
- เพิ่ม planStore สำหรับสร้าง path และค้นโฟลเดอร์รอบล่าสุดที่มี L007 state หรือ .bak; ตรวจ Plan ID ตรงชื่อโฟลเดอร์ทั้ง state/backup ถ้าไม่มีใช้ state ที่ root แบบเดิม โดยยังตรวจแผน/source/config ตามเดิม ไม่เดาย้ายแผนเก่า; planFiles ตรวจเฉพาะ reportRoot ของแผนปัจจุบัน
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่เปลี่ยน planner/transfer/EPS paths/schema/Normal; ตรวจอ่านและ diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS ดู ISSUE-L007-RUN-FOLDER

## 2026-12-29 — L007 ลบ Group ในกรอบว่างของ Receiver ตามจุดกึ่งกลาง

- ตามคำชี้แจงล่าสุด เปลี่ยนจาก hide เป็นลบ: inspect ใช้ centerSlot จับ Group ในเลเยอร์ config เข้ากรอบว่างได้แม้ bounds ยื่นออก; clearEmptySlots เดิมลบทั้ง Group เฉพาะ Receiver พร้อม REMOVE_EMPTY_OBJECT log ก่อน compact/เติม Donor
- centerSlot ตรวจ bounds เป็นตัวเลข finite และไม่จับซ้ำหลายกรอบ; ใช้ขอบ left/top รวม right/bottom ไม่รวมเหมือน A1; คง boundary guards ของงานที่มี A1 และการตรวจกรอบว่างหลัง save/reopen
- เพิ่ม marker empty-group-center ใน layerConfigKey จึงต้อง Scan ใหม่; คงแผน Receiver มาก/Donor น้อยจากรอบก่อน, config/version ที่ผู้ใช้แก้ค้าง, Normal และต้นฉบับ EPS
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่านและ diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS ดู ISSUE-L007-EMPTY-GROUP-CENTER

## 2026-12-29 — L007 เลือก Receiver งานมากและ Donor งานน้อย

- planConsolidation เลือกไฟล์ที่เหลืองานมากสุดเป็น Receiver และรับจากไฟล์ที่เหลืองานน้อยสุดซึ่งขนาดกรอบจริงตรงกัน; tie คง source order เดิม ดึงเลขกรอบน้อย→มากและ compact retained ตามเดิม; marker ใหม่ใน layerConfigKey ป้องกันใช้แผนเก่าจึงต้อง Scan ใหม่
- คำขอ hide Group ตามจุดกึ่งกลางในกรอบว่างของ Receiver ยังรอระบุความหมาย config (ทุก transferLayers หรือเฉพาะ visible=false) จึงยังไม่แก้การซ่อน/ล้าง/verify
- ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่านและ diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้; capacity ต่างกันแต่ขนาดเท่ากันอาจไม่ให้ output ต่ำสุด ดู ISSUE-L007-RECEIVER-ORDER

## 2026-12-29 — L007 แยก CSV อ่านง่ายและเพิ่มเวลา COLLECT_FRAMES

- ศึกษา Normal และ CSV ตัวอย่างที่ผู้ใช้ระบุ: detail เฉพาะ output เป็น MIX_filename/slot/OID/status/update_time; เก็บข้อมูลระบบ schema เดิม 19 คอลัมน์ใน MiXXX_L007_state.csv แยกจาก detail; report มี UTF-8 BOM และยังใช้ writer/lock/rollback เดิม
- เพิ่ม MiXXX_Plan-set 6-[plan ID].csv, set 3 และ set 2 เฉพาะ set ที่มีผลลัพธ์ มี MIX_filename/MIX_slot/ref_filename/ref_slot/role; แยกตามจำนวนกรอบของแผ่นรับ คง full paths ตามตัวอย่างและ ref_slot เดิมแม้ compact; csvCommit sync รายงานและ resume สร้าง reports ซ้ำจาก state ที่ตรวจแล้ว
- ต้อง Scan ใหม่หากมีแต่ detail เก่า โดยสำรองก่อนเขียนตามเดิม; เก็บ state/report .tmp/.bak ใน recovery flow; ไม่เปลี่ยนการจับคู่ขนาด/transfer/save/CSV ตัวอย่าง/Normal
- COLLECT_FRAMES มีจำนวน path ในเอกสาร/ใน CutLine, จำนวนข้ามจากรูปทรงและความสูง, จำนวนรับ และ elapsed วินาที พร้อมกรอบเรียงเลข/ขนาด cm/bounds ใน debug; summary START/PASS และกรณีไม่มีกรอบ FAIL ลง debug/master
- ไฟล์: mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่านและ diff เท่านั้น ไม่รัน tests/syntax/runtime ตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/Excel/NAS; state และ report อาจไม่ตรงกันหากเขียน report ล้ม ดู ISSUE-L007-CSV-REPORTS

## 2026-12-29 — L007 เลือก Mix ต่อหลัง Scan

- เพิ่ม checkbox Auto Mix ค่าเริ่มต้นปิด; เมื่อ Scan เขียนแผนและ cleanup สำเร็จและปุ่ม Mix พร้อมใช้งาน เริ่ม Mix ผ่าน run(1) และ validation เดิมโดยไม่แสดง alert คั่น; Scan ล้ม/cleanup ล้ม/ไม่มีแผนพร้อม Mix ไม่เริ่ม
- ไฟล์: mix-l007.js, HANDOFF.md, CHANGELOG.md; ตรวจอ่านและ diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน Illustrator/NAS; คง Frame Set ที่แก้ค้างเดิม

## 2026-12-29 — L007 เลือก Frame Set ตามจำนวนกรอบ

- เพิ่ม checkbox Frame Set 6 – 3"x5", 3 – A5 และ 2 – A4 ค่าเริ่มต้นเลือกทั้งหมด; Scan เลือกตามจำนวนกรอบจริงหลัง inspect โดยคงแสดงขนาด cm และจับคู่ตามขนาดจริง; บันทึกชุดและไฟล์ที่ข้ามใน log
- บันทึกตัวเลือกใน CSV เดิมเพื่อป้องกันต่อแผนด้วยตัวเลือกใหม่; แผน sizes เดิมใช้ต่อได้หากทุก source มีจำนวนกรอบในชุดที่เลือก ดู ISSUE-L007-FRAME-SET
- ไฟล์: mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ตรวจอ่านและ diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน runtime/Illustrator/NAS

## 2026-12-29 — L007 อ่านขนาดกรอบจริงโดยไม่เลือกก่อน Scan

- เอาตัวเลือกขนาดและตัวกรองสามขนาดออก ให้ Scan รับทุกขนาดที่ผ่านกฎกรอบเดิม พร้อมแสดงขนาดจริงเป็น cm ใน Status และจัดกลุ่มตามขนาดเดิม; แผนใหม่บันทึก sizes:all ส่วน loadPlan ยอมรับ config แผนเดิมพร้อมตรวจ layer config และความสอดคล้องทุกแถว
- ตรวจเปรียบเทียบ Normal: state แยกจาก detail แบบอ่านง่ายและมี Plan CSV ระบุ Receiver/Donor/Empty เป็นตัวเลือกที่นำมาปรับใช้ได้ แต่ต้องออกแบบการย้ายแผนและการ sync; L007 มี CSV commit/backup, stage log และ SAVE_EPS_ERROR อยู่แล้ว จึงยังไม่คัดลอกเพิ่ม
- ไฟล์: mix-l007.js, HANDOFF.md, CHANGELOG.md; ตรวจอ่านโค้ดและ diff เท่านั้น ไม่รันทดสอบตามคำสั่งผู้ใช้ ยังไม่ยืนยัน runtime/Illustrator/NAS และแผนเก่ายังคงมีเฉพาะไฟล์ที่ Scan เดิมเลือกไว้

## 2026-12-29 — Normal เพิ่ม Receiver fallback หลัง failed Donors หมด

- redistributeFailed ต่อ Receiver ของแผ่น fail จากกรอบท้าย→ต้นหลังคิว Donor แรก→ท้าย เพื่อเติมเฉพาะช่องว่างของปลายทางที่คงแผนเดิม; production เพิ่มเฉพาะ queue extension/comment
- งานที่ส่งกลายเป็น Donor ของปลายทางใหม่โดยคง ref_filename/ref_slot; Receiver ที่เหลือไม่เลื่อน หากถูกดึงหมดใช้ absorbed_empty/no retry ตามเดิม; ไม่แก้ planner ปกติ/schema/copy-save/renumber/CSV sync/L007
- ไฟล์: mix-normal.js, tests/save-recovery-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; เพิ่ม/ปรับ tests สำหรับ Receiver จากท้าย/คงกรอบต้น และ fully absorbed ไม่มี retry พร้อม conservation แต่ไม่รันตาม AGENTS.md
- ตรวจอ่าน/formatting เท่านั้น ยังไม่ยืนยัน syntax/runtime/Illustrator/NAS ผลผ่านเก่าไม่ครอบคลุมรอบนี้ ดู ISSUE-NORMAL-RECEIVER-FALLBACK

## 2026-12-29 — Normal เลื่อนเลข MIXED ตามคิว save และเติม Donor ที่เหลือก่อน retry

- recovery คง completed output names แล้วเรียง pending ถัดไปก่อน failed receiver ที่ไปท้ายคิว พร้อมเปลี่ยนชื่อใน state/detail/Plan; run rebuild sequence และจำกัด retry ด้วย source filepath ไม่ใช่ index ที่เปลี่ยนได้
- failed receiver คง Receiver กรอบเดิม แต่ Donor ที่เหลือถูกนำไปลงช่องว่างเลขน้อยสุดตามลำดับเดิม; ref_filename/ref_slot ไม่เปลี่ยน แผนเดิมของ future outputs ไม่ถูกแทนที่
- เพิ่ม template_source ใน internal state เป็นคอลัมน์ที่ 15 และให้ csvRead รับ legacy 14 คอลัมน์แบบชื่อเลขเดิม; loadPlan ใช้ receiver identity จาก metadata ตรวจ allowed templates/ชื่อ MIXED ปัจจุบัน และคง config/signature/conservation/strict normal-plan guards
- completed legacy output ที่มีเลขข้ามช่วงให้หยุดพร้อมคำอธิบาย ไม่ rename/overwrite ผลสำเร็จ; detail/Plan headers เดิม ไม่แก้ L007/planner ปกติ/ตัว copy-save
- ไฟล์: mix-normal.js, tests/normal-tests.js, tests/save-recovery-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ปรับ tests สำหรับชื่อใหม่/Receiver identity/pack donor/legacy reader/multiple failures แต่ยังไม่รันตาม AGENTS.md ไม่อ้างผลเก่าว่าครอบคลุมรอบนี้
- ตรวจอ่าน diff และ git diff --check เฉพาะไฟล์งาน ไม่มี whitespace errors; ยังไม่ทดสอบ syntax/runtime/Illustrator/NAS จริง ดู ISSUE-NORMAL-SAVE-ORDER-NAMES

## 2026-12-29 — Normal recovery คงแผนถัดไปก่อนแล้วเติม Donor ของแผ่น fail จากกรอบแรก

- redistributeFailed ไม่รื้อ future output mappings อีก; คง Receiver/Donor เดิมทุกกรอบ แล้วเติมเฉพาะช่องว่างด้วยแถว Donor ของ failed output ตาม MIX_slot น้อย→มาก; Receiver ของแผ่น fail และ Donor ที่เหลือคงไว้รอ retry เดิม
- รองรับ returned Donor ที่อ้างต้นฉบับเดียวกับ receiver แต่ต่างกรอบ: loadPlan แยกเป็น move, run เก็บ localSources ก่อน clear/consumed removal ตรวจ occupancy รวมชิ้นที่พักไว้ แล้ว transfer ด้วยเอกสารที่เปิดอยู่ ไม่เปิดซ้ำและไม่ compact retained; คง validation/conservation/retry limits/CSV sync เดิม
- ไฟล์: mix-normal.js, tests/save-recovery-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ planner ปกติ/copy/save/CSV schemas หรือ mix-l007.js; hash ของ L007 เปลี่ยนระหว่างทำงานจากนอก scope นี้ คงเนื้อหาที่พบไว้
- ผ่าน Normal 133 checks, recovery 5 scenarios รวม original next-plan preservation, ascending Donor และ same-source different ref_slot, resume-tests/csv-detail-tests/save-eps-log-tests ทั้งสองโมดูล; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/NAS จริง ดู ISSUE-NORMAL-RECOVERY-PLAN-FIRST

## 2026-12-29 — กำหนดให้ agent งดทดสอบจนกว่าผู้ใช้สั่ง

- เพิ่มข้อกำหนดใน AGENTS.md ห้ามรันการทดสอบจนกว่าผู้ใช้สั่งอย่างชัดเจน และให้ทดสอบเฉพาะขอบเขตที่สั่ง เพื่อให้ agent ที่ทำงานต่อปฏิบัติตามความต้องการผู้ใช้
- ไฟล์: AGENTS.md, CHANGELOG.md, HANDOFF.md; ไม่แก้โค้ดหรือไฟล์ทดสอบ และไม่ได้รันการทดสอบตามคำสั่งผู้ใช้

## 2026-12-29 — Normal Plan เพิ่ม ref_slot และเปลี่ยน slot เป็น MIX_slot

- Plan CSV ใช้ MIX_filename/MIX_slot/ref_filename/ref_slot/role; csvPlanReport เพิ่ม source_slot จาก state r[9] โดยตรง ส่วน destination slot ยัง r[1] เดิม; Receiver/Donor มี ref_slot ต้นฉบับ และ Empty ว่าง
- เปลี่ยนเฉพาะ header สองจุด (Scan/CSV sync ระหว่าง Mix/recovery) และ report projection ไม่แก้ planner/state/detail/transfer/copy/save หรือ L007
- ไฟล์: mix-normal.js, tests/normal-tests.js, tests/save-recovery-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ไฟล์งานหรือรายงานเก่าบนดิสก์ผู้ใช้
- Normal ผ่าน 133 checks, save-recovery-tests ผ่าน throw/zero/persistent รวม source frame ตรง state และต่างจาก destination หลัง recovery, csv-detail-tests ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/Excel/NAS จริง ดู ISSUE-NORMAL-PLAN-REF-SLOT

## 2026-12-28 — วิเคราะห์ SAVE_EPS 8700 จาก log รอบ local ทั้งต้นทางและปลายทาง

- Run 1798448821176 ล้มแผ่น 02 เวลา 16:09:42 ที่ saveAs บรรทัด 1124; diagnostics ทำงานจริงได้ number=8700 และ OutputExists=false ขณะเกิดเหตุ; CSV_COMMIT ผ่านก่อน/หลังล้ม แผ่น 01 save ผ่าน และ Saved EPS=1
- ทั้ง Source/Destination เป็น C: แสดงว่าอาการเกิดได้โดยไม่ใช้ NAS; ยังไม่ยืนยันต้นเหตุ Illustrator และรอบนี้ไม่ใช่หลักฐานการ resume/backup ดู ISSUE-NORMAL-SAVE-CANCELLED
- ตรวจรายงาน Adobe เรื่อง background saving ที่แก้ใน 26.1.0 เพื่อใช้ถามเวอร์ชัน/preferences ต่อ ไม่ยืนยันว่าเป็นสาเหตุ; เปลี่ยนเฉพาะ HANDOFF.md/CHANGELOG.md/TROUBLESHOOTING.md ไม่แก้โค้ด ไม่รัน tests หรือเปิด EPS ตามข้อจำกัดผู้ใช้

## 2026-12-28 — ต่อแผนเดิมและ recovery อัตโนมัติทั้ง Normal/L007

- เพิ่ม panel แผนงานใน ScriptUI คง Scan/Mix แยก: ต่อแผนเดิมเปิด Mix เมื่อมีงานค้างที่ตรวจแผนได้; เริ่มแผนใหม่เปิด Scan และสำรอง CSV เก่าของโหมดนั้นก่อน คง Auto Mix ของ Normal
- loadPlan รับสถานะ pending/completed และคำนวณ done รายแผ่น; ข้ามแผ่นสำเร็จโดยไม่ตรวจ EPS ตามผู้ใช้ระบุ ทำ pending ใหม่ทั้งแผ่นจาก mapping/Plan ID/เลข output เดิม; ตรวจ source size/mtime ที่จำเป็นก่อนทำต่อ ถ้าเปลี่ยนหยุด ไม่ Scan ใหม่เอง
- recovery ใช้ authoritative CSV ก่อน แล้ว fallback .bak ที่ตรวจผ่าน; .tmp ไม่เป็นแผน; archive เก็บ state/detail/Plan และ companion files หรือ EPS ที่ล้มใน hidden backup แยกรอบ รักษา subfolder ตรวจสำเนาก่อนลบและพยายาม rollback เมื่อย้ายไม่ครบ; .bak ที่กู้เก็บ root จน rename คืนสำเร็จ ดู ISSUE-RESUME-AUTO
- ใช้ Windows Script Host helper ชั่วคราวเพื่อซ่อน folder; ถ้า helper ล้ม/timeout หยุดก่อนย้ายต้นฉบับ ไม่เปลี่ยน config/version/schema, planner/transfer/saveAs หรือแก้งานค้างอื่น
- ไฟล์: mix-normal.js, mix-l007.js, tests/resume-tests.js, tests/resume-mock.js, tests/normal-tests.js, README.md, HANDOFF.md, TROUBLESHOOTING.md, CHANGELOG.md; คงการแก้ไขเดิมและ version-history.txt
- ก่อนคำสั่งหยุดทดสอบ: resume-tests ผ่านทั้งสองโมดูล, Normal regression ผ่าน 133 checks; ชุด CSV และ SAVE_EPS diagnostics ผ่านทั้งสองโมดูลก่อนเพิ่ม recovery ชุดท้าย; ทดลอง hidden helper จริงใน sandbox ถูก Access denied จาก cscript จากนั้นหยุด tests ตามผู้ใช้ ไม่รันเพิ่ม/ไม่ทดสอบ Illustrator/ScriptUI/NAS จริงและไม่เผยแพร่

## 2026-12-28 — เพิ่มรายละเอียด error เฉพาะ SAVE_EPS

- เพิ่มเงื่อนไขใน stage catch ของ mix-normal.js/mix-l007.js เฉพาะ SAVE_EPS: log SAVE_EPS_ERROR แยก fields name/number/message/description/line/fileName/stack ที่อ่านได้ พร้อม OutputExists และ OutputBytes เมื่อมีไฟล์ ลง debug/master
- แต่ละการอ่าน/เขียน diagnostics มี guard และ throw error object เดิม; ไม่เปลี่ยน saveAs/options/Scan/CSV/cleanup/retry/version หรือแก้งานค้างอื่น ดู ISSUE-NORMAL-SAVE-CANCELLED
- เพิ่ม tests/save-eps-log-tests.js; ผ่านทั้งสองโมดูลรวม inaccessible getters/metadata, log failure, code 0, output 0 ไบต์/ไม่มี output, success/other stages ไม่มี diagnostics; node tests/a1-dev-tests.js --csv-mix ผ่าน 133 checks; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/NAS จริง
- ไฟล์รอบนี้: mix-normal.js, mix-l007.js, tests/save-eps-log-tests.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; คงการแก้ไขเดิมทั้งหมด ไม่เผยแพร่

## 2026-12-28 — วิเคราะห์ log v0.2.2: SAVE_EPS ยังล้มเมื่อ Destination เป็น local

- อ่าน Pasted text.txt ของ Mix run 1798443043203: E-MIXED-01 save ผ่าน แต่ B-MIXED-02 ล้ม the operation was cancelled ที่ saveAs บรรทัด 966 เวลา 14:33:25; CSV_COMMIT ก่อนและหลังล้มผ่านทั้งหมดในข้อความที่แนบ
- ยืนยันว่าอาการเกิดได้เมื่อปลายทางเป็น C: จึงยังแก้ไม่ได้ด้วยการย้าย Destination ออกจาก NAS; source ยังอยู่ V: และยังไม่ทราบเหตุภายใน Illustrator ดู ISSUE-NORMAL-SAVE-CANCELLED
- เปลี่ยนเฉพาะ HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้โค้ด/ไฟล์งาน/งานค้างอื่น ไม่รัน tests/Illustrator หรืออ่าน output รอบใหม่; ตรวจ scoped diff --check

## 2026-12-28 — Normal ย่อ detail เหลือ 5 คอลัมน์และเก็บ mapping ใน state

- run เปลี่ยน internal store.detail ไป MiXXX_state.csv โดยคง schema 14 คอลัมน์และ validation/external-edit/recovery guards เดิม; เพิ่ม store.view ชี้ MiXXX_detail.csv สำหรับอ่านอย่างเดียว ต้อง Scan ใหม่เมื่ออัปเดต ไม่ย้ายหรือลบ CSV ผู้ใช้เอง
- csvCommit หลัง commit state สร้าง view เฉพาะ output rows เป็น MIX_filename/slot/OID/status/update_time ใช้ชื่อ output ไม่รวม path, slot จริง, OID/status/time เดียวกับ state; reuse csvReplace พร้อม header 5 คอลัมน์และ BOM
- ไม่เปลี่ยน planner/transfer/copy/save/Auto Mix/Plan snapshot; public detail ไม่ใช้เป็น input และการแก้ report ไม่แก้แผน; state มีข้อมูลเต็มสำหรับ Mix
- ถ้าเขียน view ไม่สำเร็จให้หยุดและแจ้ง error แบบเดิม state อาจ commit แล้วแต่ view ยังเก่า; lock guard รักษา view เดิมและ cleanup temp ตามเดิม ไม่เพิ่ม transaction/retry
- ไฟล์: mix-normal.js, tests/normal-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ L007/version-history/ไฟล์งานจริง
- node tests/a1-dev-tests.js --csv-mix ผ่าน 133 checks รวม projection/status/leading-zero/legacy Scan requirement/view lock และ regressions; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/Excel/NAS จริง ดู ISSUE-NORMAL-SIMPLE-DETAIL

## 2026-12-28 — Normal เพิ่ม MiXXX_Plan-[Scan run id].csv สำหรับเปิดอ่านแผน

- หลัง Scan วางแผนและ csvCommit สำเร็จ สร้างรายงานใน Destination ชื่อ MiXXX_Plan-[planId].csv มี MIX_filename/slot/ref_filename/role; ใช้ output rows เดียวกับ detail และ target จาก plan ไม่วางแผนซ้ำ
- ใช้ full native paths/slot จริงเริ่ม 1; retained และ full copy เป็น Receiver, incoming เป็น Donor, ช่องว่างเป็น Empty และ ref ว่าง; Mix ไม่อ่านหรือแก้รายงาน
- csvText/csvReplace ใน Normal รับ optional header เพื่อใช้ writer/quoting/temp-backup/lock handling เดิมกับรายงาน 4 คอลัมน์ เพิ่ม BOM เฉพาะรายงานเพื่อเปิดไทยใน Excel; callers เดิมยังใช้ detail header/format เดิม
- WRITE_PLAN_CSV stage เขียน debug/master; report failure หยุด Scan และไม่เริ่ม Auto Mix แต่ detail อาจ commit ไปแล้ว; ไม่เปลี่ยน planner/schema detail/copy/save/config หรือ L007
- ไฟล์: mix-normal.js, tests/normal-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; node tests/a1-dev-tests.js --csv-mix ผ่าน 125 checks และ tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/Excel/NAS จริง ดู ISSUE-NORMAL-READABLE-PLAN

## 2026-12-28 — CSV ถูกล็อกแล้วหยุดอย่างปลอดภัยโดยไม่ทิ้ง temp ที่ cleanup ได้

- แก้ csvReplace ของ Normal/L007 ให้ cleanup เฉพาะ .tmp ที่สร้างใน attempt ปัจจุบันเมื่อ CSV เดิมปลอดภัย/ไม่มี backup รอกู้; คง rollback และ pre-existing .tmp/.bak guards ไม่ลบหลักฐาน recovery หรือ output EPS
- เพิ่ม File.error/คำแนะนำปิด CSV เมื่อ rename ไม่สำเร็จ และ CSV_COMMIT START/PASS/FAIL ผ่าน stage เดิมสำหรับ Scan/Mix; ไม่เพิ่มการห้ามเปิดไฟล์จากภายนอก, retry/resume, dependency หรือเปลี่ยน schema/planner/transfer/save options ดู ISSUE-CSV-LOCK-TEMP
- ไฟล์: mix-normal.js, mix-l007.js, tests/csv-detail-tests.js, tests/normal-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แตะ version-history.txt ที่มีงานเดิม
- node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล ครอบคลุม lock/write/install/rollback/cleanup failures, เก็บไฟล์ recovery เดิมและ log CSV; node tests/a1-dev-tests.js --csv-mix ผ่าน 117 checks รวม lock หลัง EPS save; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/Excel/NAS จริงและไม่เผยแพร่

## 2026-12-28 — Review ช่องว่าง log ของ Scan และ Mix

- ตรวจทั้ง Normal/L007 และ callers/tests เพื่อจัดลำดับ error/save diagnostics, CSV stages, การเปิด log ก่อนอ่าน CSV, layer stages, Scan skip/mismatch และเหตุผลปฏิเสธ CSV plan ดู ISSUE-LOG-DIAGNOSTICS
- เปลี่ยนเฉพาะ HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md เพื่อส่งต่อข้อเสนอ ไม่แก้ production/tests/CSV/EPS/version-history.txt; static review เท่านั้น ไม่รัน tests/Illustrator/NAS รอบนี้
- ตรวจ scoped git diff --check หลังปรับเอกสาร; ปัญหา SAVE_EPS cancelled เดิมยังไม่แก้ และข้อเสนอ log ยังไม่ได้ implement

## 2026-12-28 — วิเคราะห์ Normal SAVE_EPS cancelled จาก log และ CSV จริง

- ตรวจ Scan/Mix runs 1798435899310/1798435929853 และ MiXXX_detail.csv ที่ผู้ใช้ระบุ: Scan สำเร็จ 45 ชิ้น/3 outputs แต่ Mix แผ่น 2 ล้มที่ saveAs ด้วย the operation was cancelled; failed 16 แถวเป็นผลจาก catch ของแผ่นเดียว ไม่ใช่ 16 errors
- อ่านขนาดปลายทางจริง: แผ่น 1 = 12,729,790 ไบต์, แผ่น 2 = 0 ไบต์, ยังไม่มีแผ่น 3; เทียบ mix-normal.js run/csvStatus/loadPlan แล้ว ยังยืนยันสาเหตุภายใน Illustrator ไม่ได้และยังไม่ทดลอง save ซ้ำ
- เปลี่ยนเฉพาะ TROUBLESHOOTING.md, HANDOFF.md, CHANGELOG.md เพื่อเก็บผลวิเคราะห์/ข้อจำกัด/ขั้นต่อไป ดู ISSUE-NORMAL-SAVE-CANCELLED; ไม่แก้ production, CSV, EPS หรือ version-history.txt ที่มีงานเดิม
- การตรวจ: อ่าน log/CSV และ metadata output จริง; ตรวจ scoped git diff --check หลังแก้เอกสาร ไม่มีการรัน tests หรือเปิด EPS ใน Illustrator

## 2026-12-26 — Normal copy ไฟล์เต็มก่อน แล้วเติมไฟล์งานมากจากไฟล์งานน้อย

- เปลี่ยน production เฉพาะ planConsolidation และ comment จุดเรียก: แยก full outputs ไว้ก่อน, เรียง index ของ partial inputs ตาม used count มาก→น้อย แล้วใช้หัวรายการเป็น target/ท้ายรายการเป็นผู้ส่ง; ไม่ sort/mutate sheets หรือ used ของต้นฉบับ
- count เท่ากันใช้ source index เดิมตัดสิน ทำให้ target เลือก path ก่อนและผู้ส่งเลือก path หลัง; ผู้ส่งที่งานหมดถูกข้าม; ดึงกรอบท้ายด้วย pop และคง retained ตำแหน่งจริง/no compact เช่นเดิม
- ไม่แก้ CSV schema/loadPlan/csvPlan/runtime copy/save/Auto Mix/ชื่อ MIXED; ทั้ง Scan และ Mix ใช้ planner เดียวกันและ validate แผนตรงกัน จึงต้อง Scan ใหม่ก่อนใช้ลำดับใหม่นี้
- ปรับผลคาดหวัง tests สำหรับ full-first/tie order และใช้ fixture 6 กรอบในกรณีทดสอบช่องว่าง เพื่อให้แผ่นปลายทางยังมีงานมากกว่าผู้ส่ง; เพิ่ม ranked plan, source immutability/determinism, 64 equal-capacity combinations, Scan→Mix และ stale source-order CSV rejection
- ไฟล์: mix-normal.js, tests/normal-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ mix-l007.js (hash ตรงก่อนเริ่ม), version-history.txt หรือไฟล์อื่นที่มีงานค้าง คง version/config ผู้ใช้
- node tests/a1-dev-tests.js --csv-mix ผ่าน 114 checks; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator/NAS/EPS จริงหรือวัดเวลา; หากจำนวนกรอบต่อแผ่นต่างกันไม่รับรองจำนวน output น้อยที่สุด ดู ISSUE-NORMAL-RANKED-PLAN

## 2026-12-26 — Normal ดึง donor จากกรอบท้ายและเลิก compact งานเดิม

- planConsolidation คง occupied ที่เลขกรอบจริงของ retained และเปลี่ยน shift เป็น pop เพื่อดึงกรอบที่มีงานจากท้าย donor; ลำดับไฟล์ donor ยังตาม source path และยังข้ามไฟล์ที่เต็มตั้งแต่ Scan
- ลบ compactRetained และ COMPACT_RETAINED/COMPACT_SLOT ของ Normal; run วางตาม move.to แทนตัวนับ filled; คง REMOVE_CONSUMED_SLOT และ VERIFY_CLEARED_SLOTS ก่อนเติม/save เพื่อป้องกันงานที่ย้ายไปแล้วค้าง
- csvPlan เก็บ retained ที่เลขกรอบเดิม รองรับช่องว่างก่อน/ระหว่างงาน; loadPlan ยอมรับ occupancy ไม่ติดกัน แต่ retained ต้อง from===slot และ retained/moves ต้องตรง planner ปัจจุบัน จึงปฏิเสธแผนดึงจากต้น/compact แบบเดิม; ไม่เพิ่ม schema/config/dependency ให้ Scan ใหม่ก่อน Mix
- CSV filled batch แยกเมื่อเลขกรอบรับงานไม่ติดกันหรือเปลี่ยน donor เพื่อไม่ทำเครื่องหมายครอบ retained ที่คั่นกลาง; ชื่อ MIXED/full copy/Auto Mix/ไม่เปิด output กลับมาตรวจคงเดิม
- ไฟล์: mix-normal.js, tests/normal-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ L007 (hash ตรงก่อนเริ่ม), main/selector หรือไฟล์งานจริง; คง version 0.1.16 และ config ที่พบไว้
- node tests/a1-dev-tests.js --csv-mix ผ่าน 104 checks รวม actual OID/slot/bounds ผ่าน Scan→Mix, retained translate ต้องไม่ถูกเรียก, donor tail/multiple donors, final leading/internal gaps, CSV filled batches, stale forward/compacted plans และ regression เดิม; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน
- ยังไม่ทดสอบ Illustrator/NAS/EPS จริงหรือจับเวลา ดู ISSUE-NORMAL-TAIL-NO-COMPACT; fixture rejection cases รอบแรกคืน wrapper แทน doc ทำให้ Scan fail จึงแก้เฉพาะ fixture และเพิ่ม assert ว่า Scan สำเร็จก่อนทดสอบการปฏิเสธแผน

## 2026-12-26 — Normal เพิ่ม checkbox ให้ Mix ต่อทันทีหลัง Scan สำเร็จ

- เพิ่ม checkbox ใต้ Destination ชื่อ Mix ต่อทันทีเมื่อ Scan สำเร็จ เริ่มไม่ติ๊ก; ปิด checkbox/ปุ่มขณะทำงานและคงปิดระหว่างเปลี่ยน Scan→Mix ไม่เพิ่ม config หรือการบันทึก preference ข้าม dialog
- run เก็บ completed เมื่อ processing สำเร็จ และยกเลิกหาก cleanup error; mixNext เรียก run(1) เพียงครั้งเดียวหลัง Scan cleanup/คืนค่า app เสร็จ โดยไม่แสดง Scan alert ก่อน; Mix ไม่เรียกต่อซ้ำ และ manual Start [ Mix ] คงเดิม
- tests ครอบคลุม default off/unchecked Scan, auto success/separate logs/one alert, failed Scan, auto full copy (เปิดเฉพาะ Scan), manual Mix แม้ติ๊ก, zero-work และ auto save failure/cleanup/control restore
- ไฟล์: mix-normal.js, tests/normal-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ mix-l007.js (hash ตรงก่อนเริ่ม) หรือ main/selector/ไฟล์งานจริง
- node tests/a1-dev-tests.js --csv-mix ผ่าน 90 checks รวม syntax/regressions; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน ยังไม่ทดสอบหน้าต่าง/flow บน Illustrator/NAS จริง ดู ISSUE-NORMAL-AUTO-MIX

## 2026-12-26 — Normal ข้าม OPEN_EPS และคัดลอกไฟล์ที่เต็มตั้งแต่ Scan

- Scan ยังเปิดตรวจทุก EPS ตามเดิม; OUTPUT_PLAN ทั้ง Scan/Mix เพิ่ม Action=COPY_FULL/MIX จาก source occupancy; planner ยังคงเก็บ full input ทั้งแผ่นและไม่ใช้เป็น donor
- run เลือก full branch ก่อน read(target.file): ตรวจ source size/mtime เทียบ signature ตอน Scan แล้ว File.copy ไปชื่อ MIXED ตามลำดับเดิม ตรวจ exists/ขนาดสำเนา ใช้ CSV mixing→saved และเพิ่ม Saved EPS/Mix progress โดยไม่เปิด/ย้าย/finishLayers/saveAs; debug/master แสดง SKIP OPEN_EPS และ COPY_EPS
- loadPlan เก็บ source_signature และตรวจ source rows ของไฟล์เดียวกันตรงกัน; ปฏิเสธ output plan ของ full input ที่มี incoming หรือ retained ไม่ครบ เพื่อไม่ให้ copy ขัดกับ CSV; ไม่เพิ่มคอลัมน์หรือ dependency
- การ copy คงไบต์/สถานะเลเยอร์ต้นฉบับ จึงไม่ใช้ afterMove กับ full input; partial target/final partial ที่ไม่เต็มตั้งแต่ Scan ยังใช้ workflow เดิม แม้รับ donor จนเต็มภายหลัง
- ไฟล์: mix-normal.js, tests/normal-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; คง config ที่ผู้ใช้คอมเมนต์ FC Frame/OID ไว้ ไม่แก้ L007/main/selector หรือไฟล์งานจริง
- node tests/a1-dev-tests.js --csv-mix ผ่าน 79 checks รวม no-open full/mixed batches, byte copy/layer-state preservation, metadata changes/missing input, existing output, false/short copy และ edited full CSV rejection; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล; scoped diff --check ผ่าน
- ยังไม่ทดสอบ Illustrator/File.copy/NAS จริงหรือจับเวลา; signature size/mtime ไม่ตรวจจับการแก้ที่คงสองค่านี้ และ copy failure อาจเหลือไฟล์ไม่ครบ; ปัญหา cleanup/log จาก review ก่อนหน้ายังอยู่นอก scope ดู ISSUE-NORMAL-FULL-COPY

## 2026-12-26 — ชื่อ log ขึ้นต้น Mode และตัด MiXXX ออก

- ตามรูปแบบที่ผู้ใช้ยืนยัน เปลี่ยนเป็น [Scan หรือ Mix]-[run id]-debug.txt / -master.txt; แก้ logPrefix ใน mix-normal.js/mix-l007.js เพียงโมดูลละ 1 บรรทัด คง suffix/โฟลเดอร์/run id/เนื้อหา/ไฟล์เก่า
- ปรับ expected filenames ใน tests/csv-detail-tests.js และเอกสารปัจจุบัน README.md/HANDOFF.md/TROUBLESHOOTING.md; ไม่เพิ่ม helper/config/dependency และรักษางานค้างอื่น
- node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล รวมชื่อเต็ม Scan/Mix และ syntax/CSV; node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks; ยังไม่ทดสอบ Illustrator/NAS จริง ดู ISSUE-LOG-FILENAMES

## 2026-12-26 — เปลี่ยนชื่อไฟล์เป็น EPS MiXXX-selector.js

- เปลี่ยนชื่อ MiXXX-selector.js เป็น EPS MiXXX-selector.js และแก้ path ใน EPS MiXXX-main.js เพียงจุดเดียว เพื่อให้ชื่อสอดคล้องกัน; เนื้อหา selector มี SHA-256 ตรงก่อนเปลี่ยน ไม่เพิ่ม fallback/config/dependency และรักษางานเดิมที่แก้ค้างไว้
- ปรับชื่อ 5 จุดใน tests/launcher-tests.js พร้อม mock layout/size และชื่อหน้าต่าง/ปุ่มให้ตรงกับ UI ปัจจุบัน; ก่อนแก้ tests เดิมหยุดด้วย TypeError ที่ dialog.layout.layout ดู ISSUE-NAS-LAUNCHER
- ไฟล์: MiXXX-selector.js → EPS MiXXX-selector.js, EPS MiXXX-main.js, tests/launcher-tests.js, NAS-LAUNCHER.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md
- node tests/launcher-tests.js ผ่าน 11 mock checks และ node tests/nas-entry-tests.js ผ่าน 3 mock scenarios; ยังไม่ทดสอบ Illustrator/NAS จริงและไม่เผยแพร่ ต้องวาง selector ชื่อใหม่ก่อนอัปเดต main และเก็บชื่อเก่าระหว่างที่ยังมี main เก่าใช้งาน
- ค้นซ้ำแล้วชื่อเก่าเหลือเฉพาะประวัติ/คำแนะนำย้ายชื่อ; scoped git diff --check พบ trailing whitespace เดิมใน EPS MiXXX-main.js บรรทัด 29 ซึ่งมีอยู่ก่อนรอบนี้ จึงคงไว้

## 2026-12-26 — ชื่อ log เพิ่มขีดหลัง MiXXX และโหมด Scan/Mix

- ตามคำขอผู้ใช้ run ใน mix-normal.js/mix-l007.js ใช้ชื่อ MiXXX-[run id]-[Scan หรือ Mix]-debug.txt และ MiXXX-[run id]-[Scan หรือ Mix]-master.txt แทน MiXXX[run id]-debug.txt / -Master log.txt; ใช้ run id รอบปัจจุบันและคงโฟลเดอร์ logs/เนื้อหา/ไฟล์เก่า
- ใช้ logPrefix ภายใน run ไม่เพิ่ม helper/config/dependency; ตรวจ callers แล้วไม่มี production code อ่านชื่อ log เดิมกลับ; legacy DEV tests คงตามเวอร์ชันเดิม
- ไฟล์: mix-normal.js, mix-l007.js, tests/csv-detail-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md ดู ISSUE-LOG-FILENAMES
- node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล รวมชื่อเต็ม debug/master ทั้ง Scan/Mix และ syntax; node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks; ยังไม่ทดสอบ Illustrator/NAS จริง

## 2026-12-26 — ยกเลิก JSONL ทั้ง Normal และ L007

- ตามคำขอผู้ใช้ ลบ recordFrames, quote ที่ใช้เฉพาะตัวเขียน JSON, frameFile และจุดเขียน layout/filled/saved/verified ออกจาก run ของ mix-normal.js/mix-l007.js เพื่อเลิกสร้าง Frame Data.jsonl; ไม่ลบหรือแก้ JSONL เก่า
- คง EPS, detail CSV, debug/Master log และ checks เดิมของแต่ละโหมด; ไม่มี config/dependency ใหม่
- ปรับ tests/normal-tests.js ตรวจ Scan→Mix ไม่สร้าง JSONL แทนการอ่าน snapshots; tests/csv-detail-tests.js ตรวจทั้งสองโมดูลไม่มี JSONL writer; อัปเดต README.md/HANDOFF.md/CHANGELOG.md/TROUBLESHOOTING.md ดู ISSUE-NO-JSONL
- node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks; node tests/csv-detail-tests.js ผ่านทั้งสองโมดูลรวม syntax; ยังไม่ทดสอบ Illustrator/NAS หรือ workflow L007 เต็ม

## 2026-12-26 — ยกเลิก history CSV ทั้ง Normal และ L007

- ตามคำขอผู้ใช้ ลบการสร้าง/อ่าน/เขียนและเงื่อนไขบังคับ history ใน csvCommit/run ของ mix-normal.js และ mix-l007.js; ใช้ MiXXX_detail.csv / MiXXX_L007_detail.csv ต่อ โดยไม่ลบหรือแก้ history เก่า
- คง schema, timestamps, detail validation, external-edit guard และ temp/backup replacement; ไม่เพิ่ม config/dependency และรักษาการแก้เดิมใน working tree
- ไฟล์: mix-normal.js, mix-l007.js, tests/csv-detail-tests.js, tests/normal-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md
- ตรวจ node tests/csv-detail-tests.js ผ่านทั้งสองโมดูล (ไม่มี history, อัปเดต detail, history เก่าเสียไม่กระทบ, quoting/timestamp และ guards); node tests/a1-dev-tests.js --csv-mix ผ่าน 63 checks รวม Scan→Mix ไม่สร้าง history; ยังไม่ทดสอบ Illustrator/NAS จริง ดู ISSUE-CSV-NO-HISTORY

## 2026-12-25 — Normal ปิด output หลัง save โดยไม่เปิดกลับตรวจ

- ตัด read(result)/INSPECT_OUTPUT/VERIFY_OUTPUT และตรวจ state หลัง reopen ออกจาก run; ทุก output รวม full/final partial ทำ finishLayers → saveAs → นับ saved → close แล้วทำ metadata ต่อ โดยคง checks ก่อน save เช่น VERIFY_CLEARED_SLOTS และจำนวนงานตรงแผน
- CSV ใช้ saved/saved_empty แทน verified; Frame Data event saved เก็บ snapshot พิกัดและ occupancy ทุกช่องจาก targetSlots ในหน่วยความจำ; log/error/END ใช้ Saved EPS ให้ตรงกับการทำงานจริง ไม่อ้างตรวจไฟล์หลัง save
- คง config ที่ผู้ใช้คอมเมนต์ FC Frame/OID ไว้; tests กำหนด optional layer config เองสำหรับกรณีทดสอบ ไม่เปิดสองเลเยอร์กลับใน production
- ไฟล์: mix-normal.js, tests/normal-tests.js, README.md, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ L007/main/selector/ตัวเรียก หรือ EPS/CSV/Frame Data ของผู้ใช้
- node tests/a1-dev-tests.js --csv-mix ผ่าน 62 checks รวม guard ห้ามเปิด output ซ้ำ, saved/saved_empty, saved snapshots, save failure/failed CSV/cleanup และ regression ชื่อ MIXED/full donor/URI; ยังไม่ทดสอบ Illustrator/EPS จริงหรือวัดเวลา ดู ISSUE-NORMAL-NO-REOPEN

## 2026-12-25 — เพิ่ม EPS MiXXX.js สำหรับเรียก main บน NAS

- เพิ่ม `EPS MiXXX.js` เป็น Illustrator entry script โหลด `//gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX/EPS MiXXX-main.js` ด้วย `$.evalFile()` เพื่ออัปเดต main จาก NAS โดยวางตัวเรียกบนเครื่อง; ตรวจไฟล์และแจ้ง error พร้อม path
- เพิ่ม `tests/nas-entry-tests.js`; ปรับ tree/วิธีติดตั้งใน `NAS-LAUNCHER.md` และอัปเดต `HANDOFF.md`/`TROUBLESHOOTING.md` อ้าง ISSUE-NAS-LAUNCHER; ไม่แก้ main/selector หรือไฟล์ Mix และไม่คืน EPS MiXXX.jsx ที่ถูกลบไว้
- `node tests/nas-entry-tests.js` ผ่าน 3 mock scenarios: สำเร็จ, main หาย, evalFile error; scoped diff --check ผ่าน ยังไม่ทดสอบ Illustrator หรือเชื่อมต่อ NAS จริง และไม่ได้รันชุด main/selector เดิม

## 2026-12-25 — Normal ตั้งชื่อ MIXED ตามลำดับบันทึกและคงไฟล์เต็มไว้ทั้งแผ่น

- เปลี่ยน outputFile/resultFile ให้ตัดเฉพาะ -NN.eps ท้ายชื่อ แล้วต่อ -MIXED-01.eps ตามลำดับ output ทั้งรอบ ไม่ reset ตาม SKU/SHOP/folder; คง DATE/SHOP/SKU และ relative subfolders; ลำดับเกิน 99 ไม่ตัดเลข และชื่อไม่มี -NN คงฐานแล้วต่อ suffix
- planConsolidation ข้าม input ที่เต็มทุกกรอบเมื่อหา donor เพื่อไม่ย้ายงานออกจากไฟล์เต็ม; ไฟล์เต็มยังเป็น output ของตัวเองและผ่าน saveAs/สถานะเลเยอร์/reopen verification เช่นเดิม แผ่นสุดท้ายไม่เต็มก็ใช้ MIXED
- csvPlan และ run ใช้ output helper กับลำดับเดียวกัน; loadPlan สร้าง mapping จาก source occupancy ด้วย planner เดียวกันและตรวจลำดับ output เพื่อปฏิเสธชื่อแผนเก่า/ลำดับที่เปลี่ยน โดยไม่เพิ่มคอลัมน์ CSV; ต้อง Scan ใหม่ก่อน Mix
- ปรับ fixture partial donor ให้ทั้งคู่มี 2/3 งาน เพราะ donor 2/2 ต้องถูกเก็บทั้งแผ่นตามกฎใหม่; เพิ่มทดสอบชื่อจริงสาม SHOP, final partial, all-full, subfolder, ลำดับ 100, full-input movement forbidden, CSV verified/old-plan rejection และ URI/native path
- ไฟล์: mix-normal.js, tests/normal-tests.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md; ไม่แก้ mix-l007.js (hash ตรงก่อนเริ่ม), EPS MiXXX-main.js หรือ MiXXX-selector.js ที่ผู้ใช้แก้ค้างอยู่
- ตรวจ node tests/a1-dev-tests.js --csv-mix ผ่าน 58 checks รวม syntax/Scan→Mix; git diff --check เฉพาะ Normal/tests ผ่าน; ยังไม่ทดสอบ Illustrator/NAS/EPS จริงหรือวัดเวลา ดู ISSUE-NORMAL-MIXED-NAMES

## 2026-12-24 — เพิ่มเวลา COLLECT_LAYER และรายละเอียด CutLine ใน L007

- mix-l007.js: PASS COLLECT_LAYER เพิ่ม Elapsed หน่วยวินาทีรวม sublayers; หลัง START COLLECT_FRAMES ระบุ fields/thresholds และ log แต่ละ CutLine path: bounds pt, ขนาด cm, Accepted หรือข้ามเพราะไม่ใช่สี่เหลี่ยม ลง debug log
- Node syntax และ mock 6 assertions ผ่าน รวม log/การคัดกรอบเดิมและ elapsed ทั้ง parent/child; ยังไม่ทดสอบ Illustrator หรือวัดผลกระทบ I/O; ไม่แก้ Normal/tests เดิม อัปเดต HANDOFF.md/TROUBLESHOOTING.md ดู ISSUE-L007-COLLECT-LOG

## 2026-12-24 — Normal เลือกเลเยอร์จาก config และจับ A1 เฉพาะกรอบที่เหลือ

- `mix-normal.js`: เพิ่ม transferLayers/afterMove ตามรูปแบบ L007 ค่าเริ่มต้น Name, Artwork, FC Frame, OID (opacity 0%); matcher exact/startsWith/endsWith แบบ case-sensitive กฎแรกชนะ ลูกสืบทอดกฎแม่ ชื่อที่ไม่มีไม่ error และไม่บังคับ Name
- prepareLayers เปิด/ปลดล็อก selected layers/ancestors และวัตถุ; collect/clear ไม่ตรวจ hidden/locked ซ้ำ; layerFor เปิดทางปลายทาง; finishLayers ตั้งสถานะก่อน save และตรวจหลัง reopen; CutLine ทั้ง subtree ยกเว้นเสมอ
- identify เริ่มจาก A1 หรือ suffix -A1/_A1 ที่มีข้อความ ย้อนหา N-prefix Group และใช้จุดกลางค้นเฉพาะ available slots หยุดเมื่อพบแล้วนำกรอบออก; ไม่พบข้ามกลุ่มพร้อม log (รวม duplicate ที่ไม่มีกรอบเหลือ); OID ยังใช้ group text→Barcode แบบเดิม ไม่เพิ่ม OID-layer lookup จาก L007
- ถอด MAP_BACKGROUNDS/FINALIZE_BACKGROUNDS, helpers และ guards ที่พึ่ง BG ใน Scan/Mix/verify; คงตัวตรวจ artwork คาบช่องทั่วไปและพื้นหลังสี่เหลี่ยมเต็มแผ่นเดิม เพื่อลดผลกระทบส่วนอื่น
- เพิ่มคอลัมน์ layer_config ใน CSV และตรวจ signature ก่อน Mix; CSV schema เดิมต้องใช้ Destination ใหม่หรือเก็บ detail/history คู่เดิมก่อน Scan ใหม่; ไม่ย้าย/ลบ CSV ของผู้ใช้
- เพิ่ม tests/normal-tests.js ใช้ mock fixture/runtime เดิม และเปลี่ยนทางเข้า --csv-mix ใน tests/a1-dev-tests.js ให้เรียกชุด Normal ใหม่แทน BG assertions ที่เลิกใช้; คำสั่งนี้ผ่าน 39 checks รวม syntax และ Scan→Mix/partial donor/state/cleanup/negative cases
- อัปเดต HANDOFF.md/TROUBLESHOOTING.md ดู ISSUE-NORMAL-LAYER-CONFIG; SHA256 mix-l007.js ตรงก่อนแก้ ไม่แก้ไฟล์นั้น; ยังไม่ทดสอบ Illustrator/EPS จริงหรือจับเวลา และไม่เปลี่ยน version/tolerance
- git diff --check เฉพาะ mix-normal.js/tests/a1-dev-tests.js/HANDOFF.md/CHANGELOG.md ผ่าน; ทั้ง working tree พบ whitespace เดิมใน L007 และท้าย TROUBLESHOOTING ไม่แก้ส่วนนั้น

## 2026-12-24 — จับคู่งานจาก A1 และข้ามกรอบที่จับคู่แล้ว

- mix-l007.js: identify เริ่มจากข้อความ A1 ที่ไม่ว่าง ย้อนหากลุ่มแม่ใกล้สุดชื่อขึ้นต้น N รองรับชื่อ A1 ตรงตัวหรือ suffix -A1/_A1; ใช้จุดกลางค้นเฉพาะกรอบที่เหลือและหยุดเมื่อพบ นำกรอบนั้นออกทันที; ไม่พบกรอบว่างตรงกันให้หยุด
- prepareLayers ยังคงเปิด/ปลดล็อกวัตถุโดยตรง ตัด editable/protectedContents ใน COLLECT_LAYER และลบ helper ที่ไม่ใช้; Barcode fallback รองรับชื่อกลุ่ม N-prefix ตามกฎใหม่
- Node syntax และ inline mock 8 assertions ผ่าน: A1 มี/ไม่มีข้อความ, N-prefix, ไม่อ่านกรอบที่จับคู่แล้วซ้ำ, duplicate/outside หยุด, OID fallback และไม่มี protectedContents; ยังไม่ทดสอบ Illustrator/EPS หรือจับเวลา ดู ISSUE-L007-A1-UNMATCHED
- อัปเดต HANDOFF.md/TROUBLESHOOTING.md; ไม่แก้ Normal หรือ shared runtime

## 2026-12-24 — ลดการตรวจซ้ำก่อนล้างช่องว่าง L007

- mix-l007.js: CLEAR_EMPTY_SLOTS ใช้ผลตรวจ hidden/locked ของ inspect โดยไม่ไล่สมาชิกซ้ำ ครอบคลุม Name, L007, FC Frame และ OID; ยังคงลบทีละรายการและตรวจผลช่องหลังล้าง
- Node syntax และ mock 4 assertions ผ่าน; ยังไม่วัดเวลาหรือทดสอบ Illustrator/EPS จริง ดู ISSUE-L007-CLEAR-SPEED; อัปเดต HANDOFF.md และ TROUBLESHOOTING.md

## 2026-12-24 — อ่าน OID layer ก่อน Name/Barcode

- mix-l007.js: เพิ่ม oidLayerValues อ่าน TextFrame ใต้ layer ชื่อตรง OID รวมกลุ่ม/เลเยอร์ย่อย จับคู่ช่องด้วยจุดกลาง; identify ใช้ผลก่อน resolveOID เดิม เฉพาะช่อง used และไม่ skipOID; ไม่เปลี่ยนกฎ occupied หรือ Barcode
- validOID/string คงเดิม, status oid_layer, หลายค่าต่างกันเป็น conflict; ไม่มี/invalid fallback, นอกกรอบข้าม; ต้อง Scan ใหม่เพื่ออัปเดต OID ใน CSV
- unit 14 assertions และ Scan→Mix/CSV/cleanup 4 assertions ผ่าน; integration mock แรกไม่มี duplicate บน TextFrame จึงใช้ Group fixture ที่รองรับแล้วผ่าน ไม่แก้ production transfer; ยังไม่ทดสอบ Illustrator จริง
- ไฟล์ mix-l007.js/HANDOFF.md/CHANGELOG.md/TROUBLESHOOTING.md; ไม่แก้ Normal หรือ shared runtime/tests เดิม ดู ISSUE-L007-OID-LAYER-FIRST

## 2026-12-24 — เพิ่ม opacity ทางเลือกให้สถานะเลเยอร์หลังรวม L007

- mix-l007.js: afterMove.opacity รับตัวเลข finite 0–100 ไม่ระบุคงเดิม; ตั้งก่อนล็อก output ตรวจหลัง reopen tolerance 0.01 และรวม signature ใน CSV เฉพาะเมื่อระบุค่า ต้อง Scan ใหม่เมื่อเปลี่ยน
- กฎที่ไม่มี layer ตรงไม่ทำให้ error; ไม่เปลี่ยนข้อกำหนด Name/SKU ของ workflow; รักษา FC Frame rule ที่ผู้ใช้เพิ่ม ไม่แก้ Normal
- Node syntax และ 13 opacity assertions + missing-layer no-op ผ่าน: omitted/0/45.5/100, invalid values, mismatch และ signature; ยังไม่ทดสอบ Illustrator จริง อัปเดต HANDOFF/TROUBLESHOOTING ดู ISSUE-L007-LAYER-OPACITY

## 2026-12-24 — ตั้งกฎเลือกเลเยอร์และสถานะหลังย้ายใน L007

- เพิ่ม GC_CONFIG.transferLayers จับชื่อ case-sensitive แบบ exact/startsWith/endsWith และ afterMove.visible/locked; ค่าเริ่มต้น Name exact กับ L007 prefix; กฎแรกที่ตรงชนะ ลูกสืบทอดจากแม่ได้ โดยยกเว้น CutLine
- prepareLayers เปิด/ปลดล็อก selected layers/ancestors และ object ภายในก่อน inspect/ย้าย; layerFor เปิดเส้นทางปลายทาง; finishLayers ใช้สถานะหลังรวมก่อน save และตรวจหลัง reopen ก่อน normalize เพื่ออ่านงาน; ไม่ save source
- signature config ลง CSV mix_mode ป้องกันแผนเก่าหลังเปลี่ยนกฎ พร้อม validate config; ต้อง Scan ใหม่; ไฟล์ mix-l007.js, HANDOFF.md, CHANGELOG.md, TROUBLESHOOTING.md ไม่แก้ Normal/shared runtime/tests เดิม
- Node VM syntax + mock 20 checks ผ่าน รวม 3 match modes, case sensitivity, hidden/locked children/ancestors, afterMove/verify mismatch, invalid rules/signature และ Scan→Mix hidden/locked inputs; ยังไม่ทดสอบ Illustrator/NAS จริง ดู ISSUE-L007-LAYER-CONFIG

## 2026-12-23 — ใช้ขนาดจริงเลือกกลุ่ม L007 จำนวนกรอบเป็นเพียงป้าย UI

- mix-l007.js เปลี่ยน selectedCount เป็น selectedSize เทียบ 21×29.7 / 14.5×20 / 7×12.5 cm ภายใน 0.1 pt; checkbox แสดงขนาดพร้อมชื่อ 2/3/6 frames
- groupSheets/planner/loadPlan/runtime เลิกใช้จำนวนกรอบเป็นเงื่อนไขจับคู่; capacity ยังใช้กำหนดช่องว่าง/ความจุและตรวจ target ตรงแผนตามเดิม; CSV selectionKey เป็น sizes: ปฏิเสธแผนเก่าจน Scan ใหม่
- Node syntax และ 10 assertions ผ่าน ครอบคลุมการเลือกขนาดโดยไม่สนจำนวน, รวมต่างจำนวนช่อง, ไม่รวมต่างขนาด, conservation และ CSV roundtrip; ไม่ทดสอบ Illustrator/NAS จริง ไม่แก้ Normal; อัปเดต HANDOFF.md/TROUBLESHOOTING.md ดู ISSUE-L007-SIZE-ONLY

## 2026-12-23 — Scan จัดกลุ่ม 2/3/6 และแสดงลำดับเปิดล่วงหน้า

- mix-l007.js: groupSheets เรียงจำนวนกรอบ/ขนาด/path; planner ไม่รวมต่างจำนวนกรอบแม้ขนาดเท่ากัน และตรวจ count ตอน transfer
- CSV เพิ่ม frame_count/frame_width_cm/frame_height_cm/output_order; loadPlan ตรวจกลุ่ม/ขนาด/ลำดับ; Master log OPEN_PLAN บอก TARGET/DONOR/VERIFY ตั้งแต่ Scan; Mix โหลดแผนเดิม
- planner/CSV 7 checks และ Scan→Mix mixed-path 5 checks ผ่านก่อนเพิ่ม runtime count guard; fixture รอบแรก area ไม่ตรง bounds ที่ขยายจึงแก้ fixture แล้วผ่าน ไม่เปลี่ยน production geometry; ยังไม่ทดสอบ Illustrator/NAS
- อัปเดต HANDOFF.md/TROUBLESHOOTING.md; ไม่แก้ Normal/shared runtime/tests เดิม; schema ใหม่ต้องใช้ Destination ใหม่หรือเก็บ CSV คู่เก่าออกก่อน Scan ดู ISSUE-L007-SCAN-GROUPS

## 2026-12-23 — L007 เลือกจำนวนกรอบและรวมตามขนาด

- mix-l007.js เปลี่ยนเป็น checkbox 2/3/6; รวมข้ามจำนวนกรอบได้เมื่อขนาดเท่ากันภายใน 0.1 pt ข้ามไฟล์ขนาดอื่น กรอบในไฟล์ต้องแถวเดียวกันและขนาดเท่ากัน
- ล้าง/ย้าย Name และ layer ขึ้นต้น L007 ทั้งชุด; เปิด L00 อื่นที่เป็น sibling ใต้ L007 เมื่อยังเหลือช่องว่าง ตั้งชื่อ L007-Mix-ลำดับเหมือนเดิม; CSV เก็บตัวเลือก ต้อง Scan ใหม่
- Node VM syntax และ mock 9 checks ผ่าน ยังไม่ได้รัน full Scan→Mix/Illustrator จริง; ไม่แก้ Normal; อัปเดต HANDOFF/TROUBLESHOOTING ดู ISSUE-L007-FRAMES

## 2026-12-23 — L007 เลือกจัดพื้นหลังหรือรวมงานพร้อมชื่อ Mix

- เพิ่ม dropdown `L007 & L001/2/6`/`L007` ใน mix-l007.js; ตามคำยืนยันผู้ใช้ โหมดแรกยังไม่รวมชิ้นงาน ลบ L007/เปิด SKU เฉพาะช่องว่าง คงชื่อ/ตำแหน่ง/ชิ้นงานเดิม รวมไฟล์ว่างทั้งแผ่น รองรับ L001/L002/L006-BG หรือ -B และปฏิเสธ locked/คู่ผิดโครงสร้าง
- โหมด L007 รวมงานและคงพื้นหลัง L007 ทุกช่องโดยไม่ต้องมี SKU; ชื่อ output ตัดที่ L007 แล้วต่อ `-Mix-01.eps` ตามลำดับทั้งรอบ รวมแผ่นไม่เต็ม คง relative folder; ชื่อใน CSV/โหลดแผน/บันทึก EPS ตรงกัน
- แยก CSV เป็น MiXXX_L007_detail.csv/MiXXX_L007_history.csv เพิ่ม mix_mode/template_source ป้องกันใช้แผนข้ามโหมด และระบุฐานได้แม้หลายไฟล์มี prefix เดียวกัน ต้อง Scan ใหม่ก่อนใช้
- ไฟล์: mix-l007.js, CHANGELOG.md, HANDOFF.md, TROUBLESHOOTING.md; ไม่แก้ mix-normal.js/tests/โค้ดส่วนกลาง รักษาการแก้เดิม
- ตรวจรอบสุดท้าย Node VM syntax และ inline mock 36 checks ผ่าน: ชื่อ/subfolder, hidden SKU 1/2/6, locked/stacking, Scan→Mix รวม 2+1 เทียบไม่รวม 1+1+1, ช่องแรกว่างไม่เลื่อน/ล้าง artwork, ไฟล์ว่างทั้งแผ่น, mode mismatch หยุดก่อน save, cleanup และไม่ save source; hash Normal เดิม ยังไม่ได้ทดสอบ Illustrator/NAS จริง ดู ISSUE-L007-MODES
- รัน self-check ที่บันทึกใน TROUBLESHOOTING.md ผ่านอีก 6 assertions และ git diff --check ผ่าน (คำเตือน LF/CRLF เดิม)

## 2026-12-23 — สร้างฐาน mix-l007.js จาก Normal

- คัดลอก mix-normal.js เป็น mix-l007.js ตามคำขอ เพื่อพัฒนา L007 ต่อ; เนื้อหาเหมือนกันทั้งหมด รวม UI ชื่อ Normal, version 0.1.12 และ toleranceCm: 1
- อัปเดต HANDOFF.md, NAS-LAUNCHER.md และ TROUBLESHOOTING.md; UI และกติกา L007 เพิ่มเติมเป็นงานถัดไป
- Node assert ยืนยันเนื้อหาตรงกัน และ Node VM ตรวจ syntax ผ่านหลังตัด #target; ไม่รัน integration ซ้ำ ข้อจำกัด cross-slot BG rejected จากฐานเดิมยังคงอยู่ ดู ISSUE-NORMAL-RENAME-TEST; ยังไม่ได้ทดสอบ Illustrator/NAS

## 2026-12-23 — เปลี่ยนชื่อ CSV Mix DEV เป็น mix-normal.js

- Rename EPS MiXXX-CSV-Mix-DEV.jsx เป็น mix-normal.js โดยคงเนื้อหา/ค่าที่ผู้ใช้แก้ไว้ และปรับ tests/a1-dev-tests.js ให้ --csv-mix โหลดชื่อใหม่; ใช้ติดตั้ง modules/Normal/v0.1.12/mix-normal.js
- อัปเดต NAS-LAUNCHER.md, HANDOFF.md, TROUBLESHOOTING.md และ CHANGELOG.md; ไม่แก้ประวัติชื่อเก่าในรายการย้อนหลัง
- launcher ผ่าน 11 checks; CSV Mix test หยุดที่ cross-slot BG rejected ขณะ toleranceCm เดิมเป็น 1 ไม่อ้างว่าผ่าน ดู ISSUE-NORMAL-RENAME-TEST; ยังไม่ได้ทดสอบ Illustrator/NAS

## 2026-12-23 — ระบุตำแหน่ง main บนเครื่องและ selector บน NAS

- ปรับ Tree/วิธีติดตั้งใน NAS-LAUNCHER.md ให้ main อยู่โฟลเดอร์ Scripts ของ Illustrator บนเครื่อง ส่วน selector/modules อยู่ NAS ตามที่ผู้ใช้ยืนยัน
- อัปเดต HANDOFF.md และ CHANGELOG.md; ตรวจโค้ด main ใช้ absolute UNC ไม่พึ่งตำแหน่ง main จึงไม่ต้องแก้โค้ด รอบนี้แก้เฉพาะเอกสาร ไม่รัน mock ซ้ำ และยังไม่ได้ทดสอบ Illustrator/NAS จริง

## 2026-12-23 — ตั้ง UNC จริงสำหรับ NAS launcher

- ตั้ง nasPath เป็น //gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX ตาม share ที่ผู้ใช้ยืนยัน; ไม่ใช้ mapped drive และผู้ใช้จัดวางบน NAS เอง
- ปรับ tests/launcher-tests.js ให้ทดสอบค่า path จริงใน main โดยไม่แทนด้วย path ตัวอย่าง; ผ่าน 11 mock checks ยังไม่ได้ทดสอบ Illustrator/NAS จริง
- ไฟล์: EPS MiXXX-main.js, tests/launcher-tests.js, NAS-LAUNCHER.md, HANDOFF.md, TROUBLESHOOTING.md, CHANGELOG.md; ดู ISSUE-NAS-LAUNCHER

## 2026-12-23 — ยืนยันตำแหน่ง NAS และการจัดวางไฟล์

- ผู้ใช้ระบุ G:\004 Program\illustrator-Stuff\EPS MiXXX และจะย้าย .js ขึ้น NAS เอง; โครงสร้างตรงกับตัวโหลดแล้ว ไม่แก้โค้ดหรือแปลงโมดูลจากไฟล์ Mix เดิม
- อัปเดต NAS-LAUNCHER.md, HANDOFF.md, TROUBLESHOOTING.md และ CHANGELOG.md; ยังเว้น nasPath จนทราบ UNC จริง
- Get-PSDrive G / net use G: ไม่พบ mapping และ HKCU\Network\G ไม่คืน RemotePath ใน session นี้ จึงแปลง UNC ไม่ได้ ดู ISSUE-NAS-LAUNCHER; รอบนี้แก้เอกสาร ไม่รัน mock ซ้ำหรือทดสอบ Illustrator/NAS

## 2026-12-23 — เพิ่ม main/selector สำหรับโหลดเวอร์ชันจาก NAS

- เพิ่ม EPS MiXXX-main.js ตั้ง UNC จุดเดียว แสดง Mix-Normal/Mix-L007 แล้วใช้ $.evalFile โหลด MiXXX-selector.js; selector อ่านชื่อ folder vX.Y.Z ที่มี mix-normal.js/mix-l007.js เรียงเวอร์ชันตัวเลขใหม่สุดก่อน และโหลดเฉพาะหลังยืนยันเลือก
- ตรวจ path/ไฟล์/โฟลเดอร์และแจ้ง error, Cancel ไม่โหลดโมดูล; ไม่แก้สคริปต์ Mix เดิมหรือการแก้ไขค้างของผู้ใช้
- ไฟล์: EPS MiXXX-main.js, MiXXX-selector.js, tests/launcher-tests.js, NAS-LAUNCHER.md, CHANGELOG.md, HANDOFF.md, TROUBLESHOOTING.md
- node tests/launcher-tests.js ผ่าน 11 mock checks; git diff --check ผ่าน (มีคำเตือน LF/CRLF) ยังไม่ได้รัน Illustrator/NAS; รอ UNC จริงและไฟล์โมดูลแต่ละโหมด ดู ISSUE-NAS-LAUNCHER

## 2026-12-23 — CSV Mix รับ tolerance เป็น cm และรวมตัวแปลงหน่วย

- เปลี่ยน config เป็น toleranceCm ค่า 0.10583333333333333 cm เทียบเท่า 3 pt เดิม เพิ่ม cmToPt/ptToCm ใช้ร่วมสำหรับ tolerance, minimumHeightCm, ขนาดกรอบ และระยะในข้อความเตือน
- ไฟล์ EPS MiXXX-CSV-Mix-DEV.jsx และ HANDOFF.md; rowTolerancePt ยังใช้หน่วยตามชื่อเดิม
- node tests/a1-dev-tests.js --csv-mix ผ่าน 54 checks; ยังไม่ได้รัน Illustrator จริง

## 2026-12-23 — CSV Mix แสดงรายละเอียด artwork ข้ามกรอบ

- ข้อความเตือนระบุชื่อ/ชนิด object, เลเยอร์, ช่องที่เทียบ, bounds ซ้าย/บน/ขวา/ล่างหน่วย pt, tolerance และระยะล้ำแต่ละด้านหน่วย mm/pt เพื่อให้อ่านสาเหตุได้
- ไฟล์ EPS MiXXX-CSV-Mix-DEV.jsx, tests/a1-dev-tests.js และเอกสารส่งต่องาน; รักษาค่า tolerancePt 3 ที่ผู้ใช้แก้ไว้ก่อนเริ่มงาน
- node tests/a1-dev-tests.js --csv-mix ผ่าน 54 checks รวมตรวจชื่อ ช่อง และระยะล้ำทั้งสี่ด้าน ยังไม่ได้รัน Illustrator กับ EPS ที่แจ้งปัญหา ดู ISSUE-CSV-BOUNDARY-DETAIL

## 2026-12-21 — เพิ่มสำเนา EPS MiXXX-CSV-Mix-DEV.jsx 0.1.12

Mix โหลดแผน CSV โดยตรงเพื่อลดการเปิด EPS และข้าม OID อัปเดต filled ต่อชุด donor เพิ่มโหมด --csv-mix ใน tests/a1-dev-tests.js ผ่าน mock 48 checks และชุดเดิม 111 checks ยังไม่ได้จับเวลา Illustrator ดู ISSUE-CSV-MIX-SPEED ใน TROUBLESHOOTING.md และ HANDOFF.md

บันทึกทุกชุดการเปลี่ยนแปลง โดยเรียงรายการล่าสุดไว้ก่อน รายการก่อนเริ่มเอกสารนี้ยังไม่ได้รวบรวมย้อนหลัง

## 2026-12-21 — DEV 0.1.11 ลบ consumed job ก่อนเลื่อน retained ป้องกันช่อง1ทับ

- ผู้ใช้พบไฟล์ donor ที่กลายเป็น output ถัดไปยังมีงานแรกอยู่และชนงานที่เลื่อนมา; log 1797839424243 ยืนยัน CLEAR ผ่านแต่หลัง compact/save มี Multiple A1 groups in slot #1
- แยก removeSourceItems จาก transfer ใช้ร่วมลบ consumed job ทั้งชุดเหมือน donor cut (รวมลูกที่ถูก copy ไปแล้ว) ก่อน clearEmptySlots; ไม่เปลี่ยนกติกาป้องกัน locked/hidden ของช่องว่างทั่วไป
- VERIFY_CLEARED_SLOTS ตรวจ A1 จริงและจำนวนกรอบตรง retained ก่อน compact เพื่อหยุดก่อนย้าย/บันทึกถ้ายังลบงานไม่สำเร็จ
- ไฟล์: EPS MiXXX-0.1-DEV.jsx, tests/a1-dev-tests.js, README.md, HANDOFF.md, TROUBLESHOOTING.md, version-history.txt; ไฟล์หลัก/ต้นฉบับ EPS/CSV ผู้ใช้ไม่แก้
- Node mock ผ่าน 111 checks; จำลองถอน consumed removal แล้ว regression partial donor ล้มตามคาด; ทดสอบ hidden/locked descendant และ no-op remove หยุดก่อน compact/save; ยังไม่ได้รัน Illustrator จริง ดู ISSUE-CONSUMED-OVERLAP

## 2026-12-21 — DEV 0.1.10 แก้ Output missing from CSV ก่อนเริ่มรวม

- CSV จริงมี output เป็น URI ~/Desktop แต่ Mix ค้นด้วย native Windows path จึงหยุดหลังเปิด target แรก ก่อนล้าง/ย้ายงาน (log 1797837382642, Verified EPS=0)
- เพิ่ม outputFile ใช้สร้าง path ร่วมกันในแผน/โหลด mapping/ผลลัพธ์ และเก็บ output เป็น File.fsName เช่นเดียวกับ source; แก้ update_time ที่มี [ ค้างด้วย substring
- ไฟล์: EPS MiXXX-0.1-DEV.jsx, tests/a1-dev-tests.js, README.md, HANDOFF.md, TROUBLESHOOTING.md, version-history.txt; ไม่แก้ไฟล์หลักและ CSV/log ต้นทางของผู้ใช้
- Node mock ผ่าน 107 checks รวม fullName URI ที่มี ~ และ encoded spaces ต่างจาก fsName, โฟลเดอร์ย่อย, หลาย output, verified CSV และ timestamp; จำลองนำบรรทัดสร้าง path แบบเก่ากลับแล้ว regression จับปัญหาได้
- ยังไม่ได้รัน Illustrator จริง ให้ Scan ใหม่ก่อน Mix เพื่อแทนแผน URI เดิม ดู ISSUE-CSV-PATH ใน TROUBLESHOOTING.md

## 2026-12-21 — DEV 0.1.9 Scan สร้างแผน CSV และ Mix ติดตามสถานะ

- ตามคำขอ Scan สร้าง MiXXX_detail.csv สถานะล่าสุดราย source/output slot และ MiXXX_history.csv สะสม มี filename, slot, OID, status, update_time พร้อม mapping และข้อมูลตรวจแผนเก่า
- Mix ต้องผ่าน Scan และ preflight EPS ตรงแผน จากนั้นโหลด mapping จาก CSV; อ่าน detail/history ก่อนทุก update เก็บ history ก่อน detail และใช้ temp/backup rename ป้องกันไฟล์เดิมเสียหายจาก write failure; บันทึกสถานะเตรียม/เติม/verified/failed
- คง source EPS บนดิสก์, logs, Frame Data และ reopen verification; ไม่เปลี่ยนไฟล์หลักตามที่ตกลง ใช้ชื่อ DEV ปัจจุบันที่ผู้ใช้เปลี่ยนไว้
- ไฟล์: EPS MiXXX-0.1-DEV.jsx, tests/a1-dev-tests.js, README.md, HANDOFF.md, TROUBLESHOOTING.md, version-history.txt
- ตรวจ `node tests/a1-dev-tests.js` ผ่าน 102 mock checks รวม Scan/Mix หลาย output, CSV quotes/newline/Unicode, history, stale input/OID, external edit, missing history และ rename/write failures; ยังไม่ทดสอบ Illustrator จริงหรือ performance
- ข้อจำกัด history เป็น write-ahead และไม่มี transaction ข้ามสอง CSV/EPS หรือ concurrent writer; รายละเอียด ISSUE-CSV-STATE ใน TROUBLESHOOTING.md

## 2026-12-19 — A1 DEV 0.1.8 เพิ่มสถานะและ Frame Data

- เพิ่ม Status ใน ScriptUI สำหรับ W × H หน่วย cm, จำนวนชิ้นที่อยู่ใน Mix เทียบกับยอดทั้งรอบ และชื่อ EPS ที่กำลังทำงานพร้อมจำนวนงาน/ช่อง
- Mix เขียน `Frame Data.jsonl` ข้าง EPS ผลลัพธ์ ระบุ full path, พิกัดและสถานะรายช่องก่อนเติมและหลังเปิดกลับมาตรวจ พร้อมอัปเดตจำนวนช่องว่างหลัง transfer สำเร็จทุกครั้ง
- ใช้สถานะและพิกัดในหน่วยความจำเพื่อเช็กช่องถัดไปโดยตรง ส่วนไฟล์ใช้ติดตามผล
- ไฟล์ที่เกี่ยวข้องคือ OrderAdjustment-A1-DEV.jsx, tests/a1-dev-tests.js, README.md, HANDOFF.md และ version-history.txt
- ผ่าน V8 mock 81 checks รวม Mix หลายไฟล์ สถานะ donor พิกัดและตัวนับใน Frame Data และ Scan ไม่สร้าง Frame Data ยังรอตรวจหน้าต่างและวัดเวลาบน Illustrator จริง

## 2026-12-19 — A1 DEV 0.1.7: ลบต้นทางใน donor หลังส่งงานสำเร็จ

- transfer เดิมคง object ใน donor ที่เปิดอยู่ แม้แผนจะล้างจากผลลัพธ์ถัดไป; ปรับให้ duplicate/translate ครบทั้งชิ้นก่อน remove originals และตั้ง donor slot ว่างตามคำขอ ใช้ semantics แบบ cut โดยไม่ใช้ clipboard
- บันทึก REMOVE_SOURCE_OBJECT; เก็บ info สำหรับรายงาน OID; donor ยังคงปิดแบบไม่ save ต้นฉบับบนดิสก์ไม่เปลี่ยน และแผนยังล้างชิ้น consumed จาก output ถัดไป
- ไฟล์: OrderAdjustment-A1-DEV.jsx, tests/a1-dev-tests.js, README.md, HANDOFF.md, version-history.txt, TROUBLESHOOTING.md
- ผ่าน V8 mock 76 checks รวม successful source removal/destination retained และ copy ล้มเหลวกลางชิ้นแล้วต้นทางยังครบ; ยังไม่ได้ทดสอบ Illustrator จริง

## 2026-12-19 — A1 DEV 0.1.6: Fit Artboard หลังเปิด EPS

- read เปิด/ลงทะเบียนเอกสารแล้ว activate และ executeMenuCommand("fitin") ทุกครั้ง รวม Scan/target/donor/verify; ไม่คืนค่า zoom/view ตามคำขอ
- FIT_ARTBOARD ใช้ stage logger; หากเกิด error เอกสารอยู่ในรายการ cleanup แล้ว
- ไฟล์: OrderAdjustment-A1-DEV.jsx, tests/a1-dev-tests.js, README.md, HANDOFF.md, version-history.txt
- ผ่าน V8 mock 71 checks รวมจำนวนคำสั่ง fit ต่อการเปิด, ไม่มีคำสั่งคืน view และ fit log; ยังไม่ได้ยืนยันภาพใน Illustrator จริง

## 2026-12-19 — A1 DEV 0.1.5: เลื่อนงานคงเหลือมาปิดช่องต้นแผ่น

- เพิ่ม compactRetained หลังล้างชิ้นที่ส่งไปแล้ว: ย้าย artwork รายช่องทั้งหมดในไฟล์เดียวกันให้เรียงจากช่อง1 รักษาลำดับเดิม แล้วเติม incoming ต่อท้าย; items/info/used อัปเดตตามตำแหน่งใหม่
- BG ปลายทางอยู่ที่เดิมและ finalize ตาม occupied หลัง compact; เพิ่ม COMPACT_RETAINED/COMPACT_SLOT ลง log
- ไฟล์: OrderAdjustment-A1-DEV.jsx, tests/a1-dev-tests.js, README.md, HANDOFF.md, version-history.txt, TROUBLESHOOTING.md
- ผ่าน V8 mock 68 checks รวม partial donor output เลื่อนงานช่อง2เข้าช่อง1, chained moves/ข้ามแถว, OID และ BG หลังเลื่อน; ยังไม่ได้ทดสอบ Illustrator จริง

## 2026-12-19 — A1 DEV 0.1.4: เติมไฟล์แรกจากไฟล์ถัดไปทีละชิ้น

- หลักฐานจาก run 1797670637468: 5 inputs มีงาน 2+1+1+3+3; เดิมเลือกแผ่น 3 ชิ้นสองใบเป็นปลายทางและเริ่ม donor หลัง keep จึงได้ 7+3 โดย verification ผ่านตามแผนเดิม
- เปลี่ยนเป็น planConsolidation ตาม full path: เริ่มไฟล์แรก เติมจากไฟล์ถัดไปจนเต็ม แล้วใช้ไฟล์ที่ยังมีงานเหลือเป็น output ถัดไป; ล้างชิ้นที่ส่งออกไปแล้วจากสำเนาของ donor ที่ถูกเลือกเป็น target ภายหลัง
- บันทึก OUTPUT_PLAN และ REMOVE_ALREADY_MOVED; ไม่แตะต้นฉบับ; BG finalize และ verification ใช้สถานะหลังการจัดแผนใหม่
- ไฟล์: OrderAdjustment-A1-DEV.jsx, tests/a1-dev-tests.js, README.md, HANDOFF.md, version-history.txt, TROUBLESHOOTING.md
- ตรวจ V8 mock ผ่าน 61 checks รวม regression 8+2, piece conservation, partial donor, empty first input และ Mix สองผลลัพธ์พร้อม OID; ยังไม่ได้รัน Illustrator จริงสำหรับ 0.1.4 (ISSUE-A1-PACK)

## 2026-12-19 — A1 DEV 0.1.3: progress logs

- เปลี่ยนผลลัพธ์เป็น EPS-MiXXX-<run id> และ logs/MiXXX<run id>-debug.txt กับ MiXXX<run id>-Master log.txt; OID อยู่ Master แทน JSONL แยก
- ทุกบรรทัดใช้ [YYYY-MM-DD HH:mm:ss] เวลาไทยคงที่ GMT+7; header ทั้งคู่มี version/run/mode/folders
- เพิ่ม START/PASS/FAIL/elapsed ก่อน–หลัง discover/open/inspect/clear/transfer/BG/save/verify/close พร้อมรายละเอียดชั้นใน debug และ error current step/file; ปิด log ทุกครั้งก่อนเรียกงานถัดไป และ cleanup ก่อนแสดง alert
- ไฟล์: OrderAdjustment-A1-DEV.jsx, tests/a1-dev-tests.js, README.md, version-history.txt, HANDOFF.md, TROUBLESHOOTING.md
- ตรวจ V8 mock ผ่าน 40 checks รวม Mix/save/reopen coordinator, exact paths/two logs, timestamp rollover, flush-before-action, error และ cleanup; ยังไม่ได้ทดสอบ Illustrator จริง และไม่ได้ยืนยันสาเหตุอาการค้าง

## 2026-12-19 — A1 DEV 0.1.2: content และ BG L007/L002

- ปรับ OrderAdjustment-A1-DEV.jsx ให้ตรวจ content ของ A1 ชื่อตรง N group เฉพาะ Name; BG รายช่องใช้ของปลายทาง ไม่ล้างหรือคัดลอกกับงาน ลบ L007 เฉพาะช่องว่างหลังเติมเสร็จ
- ตรวจคู่ BG -BG/-B, sibling/stacking, groups, locked/hidden, profile และผลหลัง reopen; Scan preflight artwork ด้วย; คงไฟล์หลักและการ rename ของผู้ใช้
- เอกสาร README.md, version-history.txt, HANDOFF.md, TROUBLESHOOTING.md; เพิ่ม tests/a1-dev-tests.js
- V8 ผ่าน mock 20 checks: content, Name, matching group, generic path, BG preservation/final fill และ invalid templates; cscript ใช้ไม่ได้เพราะ settings access denied; ยังไม่ได้ทดสอบ Illustrator จริง (ISSUE-A1-BG)

## 2026-12-18 — เพิ่มสำเนา EPS Adjustment A1

- เพิ่ม OrderAdjustment-A1.jsx เพื่อระบุช่องด้วยจุดกลาง -A1/_A1 และติดตาม OID จากข้อความหรือ Barcode ในรายงานและ JSONL แยก source กับ verified_output โดยรักษาไฟล์หลัก
- ปรับ README.md, HANDOFF.md และ CHANGELOG.md ให้ระบุวิธีใช้และข้อจำกัดของสำเนา
- Node VM ผ่าน syntax และ mock Scan/Mix สองไฟล์เป็นหนึ่ง ตรวจขอบร่วม A1 ทั้งสองแบบ ข้อความทั่วไป OID หาย ศูนย์นำหน้า Code 128 ชุด C และอ่าน JSONL กลับ ยังไม่ได้ทดสอบใน Illustrator จริง

## 2026-12-17 — จัดลำดับช่องตามแถวด้วย tolerance 1 pt

- จัดกลุ่มกรอบที่ขอบบนห่างจากกรอบบนสุดของแถวไม่เกิน 1 pt แล้วเรียงซ้ายไปขวา เพื่อให้นับช่องตามแถวแม้ตำแหน่งคลาดเคลื่อนเล็กน้อย; ตั้งค่าแยกใน `rowTolerancePt`
- ไฟล์: OrderAdjustment.jsx, README.md, HANDOFF.md, CHANGELOG.md
- ตรวจ syntax และกรณีขอบเขต 1 pt และเกิน 1 pt ด้วย Node VM ผ่าน; ยังไม่ได้ทดสอบ Illustrator จริง โดยคำสั่ง node ใน shell ไม่พร้อมใช้งานจึงใช้ Node REPL

## 2026-12-16 — ล้าง artwork ในช่องว่างโดยรักษาเลเยอร์ล็อก

- ตามคำขอผู้ใช้: Create EPS ลบวัตถุในทุกช่องว่างก่อนเติมงาน เฉพาะเลเยอร์ที่มองเห็นและไม่ล็อก รวมการตรวจเลเยอร์แม่; เก็บ CutLine และโครงสร้างเลเยอร์
- เลิกปลดล็อก/เปิดเลเยอร์อัตโนมัติ และหยุดพร้อม error หากปลายทางของงานที่คัดลอกเป็นเลเยอร์ล็อกหรือซ่อน; กลุ่มที่มีวัตถุล็อก/ซ่อนภายในจะเก็บทั้งกลุ่ม
- ไฟล์: OrderAdjustment.jsx, README.md, TROUBLESHOOTING.md, HANDOFF.md, CHANGELOG.md
- ตรวจสอบ: Node VM syntax และ mock ผ่านการลบเฉพาะ artwork ที่แก้ไขได้ในช่องว่าง, เก็บช่องมีงาน, CutLine, locked/hidden layer และลูก, protected group และคงสถานะเลเยอร์ ยังไม่ได้รัน Illustrator จริง
- รายละเอียด: ISSUE-003 ใน TROUBLESHOOTING.md

## 2026-12-16 — ค้น EPS ในโฟลเดอร์ย่อยและคง dialog หลังทำงาน



- เปลี่ยน Source EPS ให้ค้นทุกระดับ รวม `.EPS` ตัวพิมพ์ใหญ่ ข้าม folder alias และ Destination subtree เพื่อไม่อ่านผลลัพธ์เดิมกลับมา
- เก็บโครงสร้างโฟลเดอร์ย่อยในผลลัพธ์ ป้องกันชื่อไฟล์ซ้ำต่างโฟลเดอร์เขียนทับกัน และบันทึก full path ของไฟล์ที่สแกน
- ให้ Scan/Create EPS เรียก `run(mode)` ภายใน dialog เดิม ปิดปุ่มระหว่างทำงานและเปิดอีกครั้งเมื่อเสร็จหรือเกิด error; กด Cancel เพื่อปิด
- เหตุผล: ผู้ใช้ต้องการค้นหา EPS ในโฟลเดอร์ย่อยและใช้งานต่อได้โดย dialog ไม่ปิด
- ไฟล์ที่เปลี่ยน: `OrderAdjustment.jsx`, `README.md`, `TROUBLESHOOTING.md`, `CHANGELOG.md`, `HANDOFF.md`
- การตรวจสอบ: syntax ผ่าน Node VM หลังตัด directive `#target`; ทดสอบด้วย File/Folder, Illustrator และ ScriptUI จำลอง ผ่านกรณีค้น EPS 4 ไฟล์หลายระดับ, ข้าม destination/alias, ชื่อซ้ำไม่ทับ, Scan/Create สำเร็จ, error โฟลเดอร์ว่างแล้วรันใหม่, คืนค่า app/ปิดเอกสาร และ dialog ปิดเมื่อ Cancel เท่านั้น ยังไม่ได้รันใน Illustrator จริง
- ปัญหาที่เกี่ยวข้อง: [ISSUE-001 และ ISSUE-002](TROUBLESHOOTING.md) สถานะรอยืนยันผลใน Illustrator

## 2026-12-16 — เพิ่มบันทึกปัญหาและวิธีแก้ที่ใช้ได้ผล

- เพิ่ม `TROUBLESHOOTING.md` พร้อมแบบบันทึกอาการ สาเหตุ แนวทางที่ลอง วิธีแก้จริง และหลักฐานผลทดสอบ รวมถึงวิธีที่ลองแล้วไม่สำเร็จ
- เพิ่มกติกาใน `AGENTS.md` ให้ค้นบทเรียนเดิมก่อนแก้ปัญหา และบันทึกผลโดยแยกสถานะรอยืนยันออกจากยืนยันแล้ว
- อัปเดต `HANDOFF.md` ให้ชี้ไปยังบันทึกปัญหาสำหรับงานครั้งถัดไป
- เหตุผล: เก็บวิธีแก้ที่ใช้ได้ผลให้กลับมาอ่านและทำซ้ำได้โดยไม่ต้องเริ่มวิเคราะห์ใหม่
- ไฟล์ที่เปลี่ยน: `AGENTS.md`, `TROUBLESHOOTING.md`, `CHANGELOG.md`, `HANDOFF.md`
- การตรวจสอบ: อ่านทวนเอกสารทั้งสี่ไฟล์และตรวจว่าลิงก์ภายในมีไฟล์ปลายทาง; ไม่ได้รัน Illustrator เพราะแก้เฉพาะเอกสาร ยังไม่มีปัญหาสคริปต์ที่ยืนยันผลในรอบนี้

## 2026-12-16 — ตั้งกติกาบันทึกและส่งต่องาน

- เพิ่ม `AGENTS.md` กำหนดให้อ่าน `HANDOFF.md` และรายการล่าสุดของไฟล์นี้ก่อนแก้ไขทุกครั้ง พร้อมอัปเดตทั้งสองไฟล์หลังแก้ไข
- เพิ่ม `HANDOFF.md` สรุปสถานะและจุดเข้าโค้ด เพื่อช่วยลดการอ่านโค้ดซ้ำในงานถัดไป
- เหตุผล: ผู้ใช้ต้องการเก็บประวัติและส่งต่อบริบทให้ทำงานต่อได้โดยใช้ทรัพยากรน้อยลง
- ไฟล์ที่เปลี่ยนในงานนี้: `AGENTS.md`, `CHANGELOG.md`, `HANDOFF.md`
- การตรวจสอบ: ตรวจเอกสารที่เพิ่มและสถานะ Git; ไม่ได้รัน Illustrator เพราะงานนี้แก้เอกสารเท่านั้น
