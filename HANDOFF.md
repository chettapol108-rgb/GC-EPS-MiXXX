# Handoff

อัปเดตล่าสุด: 2026-12-26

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
