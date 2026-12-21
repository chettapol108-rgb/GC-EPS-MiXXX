# Changelog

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
