# Changelog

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
