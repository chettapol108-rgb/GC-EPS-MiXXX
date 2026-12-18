# Handoff

อัปเดตล่าสุด: 2026-12-18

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
