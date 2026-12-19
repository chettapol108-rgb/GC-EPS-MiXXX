# Handoff

อัปเดตล่าสุด: 2026-12-19

## A1 DEV ปัจจุบัน — 0.1.8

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
