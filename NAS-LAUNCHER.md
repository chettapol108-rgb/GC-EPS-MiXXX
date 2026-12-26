# MiXXX NAS launcher

ฐานพัฒนา L007 ใน repo คือ `mix-l007.js` คัดลอกจาก `mix-normal.js` version 0.1.12 ตรงกันทั้งหมด สำหรับโครงสร้าง `modules/L007/v0.1.12/mix-l007.js` ตอนนี้ UI ยังชื่อ Normal และรอปรับกติกา L007 เพิ่มเติม; ยังมีข้อจำกัดการทดสอบฐานเดิมตาม ISSUE-NORMAL-RENAME-TEST ใน TROUBLESHOOTING.md ยังไม่ได้วางบน NAS

โมดูล Normal ปัจจุบันใน repo คือ `mix-normal.js` (เดิม EPS MiXXX-CSV-Mix-DEV.jsx) version 0.1.12 ให้นำไปวาง `modules/Normal/v0.1.12/mix-normal.js` บน NAS ด้วยตนเอง

ตำแหน่งที่ผู้ใช้ยืนยัน: `G:\004 Program\illustrator-Stuff\EPS MiXXX` โดยผู้ใช้จะย้ายไฟล์ขึ้น NAS เอง พัฒนาไฟล์สคริปต์เป็น `.js` เท่านั้น ตัวโหลดใช้โครงสร้างด้านล่างอยู่แล้ว

ผู้ใช้ยืนยันว่า `G:` เชื่อมกับ `\\gc-artwork\GC-Design` ตั้ง `nasPath` ใน main เป็น UNC เต็มแล้ว โดยใช้ `/` ในสตริงเพื่อไม่ต้อง escape backslash:

```text
เครื่องผู้ใช้: โฟลเดอร์ Scripts ของ Adobe Illustrator
└── EPS MiXXX.js

NAS:
\\gc-artwork\GC-Design\004 Program\illustrator-Stuff\EPS MiXXX\
├── EPS MiXXX-main.js
├── EPS MiXXX-selector.js
└── modules\
    ├── L007\
    │   ├── v0.0.1\mix-l007.js
    │   └── v0.0.2\mix-l007.js
    └── Normal\
        ├── v0.0.1\mix-normal.js
        ├── v1.0.0\mix-normal.js
        └── v1.2.0\mix-normal.js
```

1. วาง `EPS MiXXX.js` ในโฟลเดอร์ Scripts ของ Adobe Illustrator บนเครื่องผู้ใช้ และวาง `EPS MiXXX-main.js` กับ `EPS MiXXX-selector.js` ที่ root บน NAS ตาม Tree
2. `nasPath` ต้น `EPS MiXXX-main.js` ตั้งไว้เป็น `//gc-artwork/GC-Design/004 Program/illustrator-Stuff/EPS MiXXX` แล้ว ไม่ต้อง map ไดรฟ์ G: บนเครื่องอื่น
3. วางสคริปต์ที่รันเดี่ยวได้ในโฟลเดอร์เวอร์ชัน ใช้ชื่อ `mix-normal.js` / `mix-l007.js` ตามโหมด หากโมดูลมีไฟล์ประกอบ ให้โมดูลอ้างจากตำแหน่งไฟล์ของตัวเอง ไม่พึ่ง working directory
4. เปิด `EPS MiXXX.js` ใน Illustrator → เลือกโหมด → เลือกเวอร์ชัน → Open

`EPS MiXXX.js` ตรวจไฟล์ main บน UNC แล้วเรียกด้วย `$.evalFile()`; หากไฟล์หายหรือโหลดเกิด error จะแจ้งพร้อม path ตรวจ mock ด้วย `node tests/nas-entry-tests.js` ส่วนการเชื่อมต่อ NAS จริงต้องตรวจใน Illustrator

main โหลด selector ด้วย `$.evalFile()` หลังเลือกโหมดเท่านั้น; selector คืน function ให้ main เรียกด้วยโฟลเดอร์โมดูล ชื่อสคริปต์ และชื่อโหมด จากนั้น selector โหลดไฟล์ที่เลือกด้วย `$.evalFile()` หลังปิดหน้าต่างเลือกเวอร์ชัน

เมื่ออัปเดตจากชื่อเดิม `MiXXX-selector.js`: วาง `EPS MiXXX-selector.js` ให้พร้อมบน NAS ก่อนอัปเดต main ที่เรียกชื่อใหม่ เก็บไฟล์ชื่อเก่าไว้จนเลิกใช้ main เก่าทุกชุด เพื่อไม่ให้ระหว่างเปลี่ยนเกิด `Selector not found`; ไม่ต้องเปลี่ยน `EPS MiXXX.js` บนเครื่อง

รายการเวอร์ชันอ่านจากชื่อโฟลเดอร์ชั้นเดียวรูปแบบ `vX.Y.Z` ที่มีสคริปต์ถูกชื่อ ข้าม alias และเรียงตัวเลขใหม่สุดก่อน โดยเลือกตัวแรกไว้แต่ไม่รันจนกด Open; Cancel หรือปิดหน้าต่างจะไม่โหลดโมดูล ไม่มีการจำตัวเลือกข้ามรอบ

เพิ่มเวอร์ชันได้โดยเพิ่มโฟลเดอร์และสคริปต์โดยไม่แก้ selector ควรเตรียมไฟล์ให้ครบก่อนเปิดใช้บน share หาก NAS ใช้ไม่ได้/ไม่มีไฟล์/โมดูลเกิด error จะแสดงข้อความและหยุด ไม่มี fallback ไปเวอร์ชันอื่น หากโมดูลรันไปบางส่วนแล้ว error ตัวโหลดไม่สามารถย้อนการเปลี่ยนเอกสารของโมดูลได้

ผู้ใช้จัดวาง `modules/Normal/vX.Y.Z/mix-normal.js` และ `modules/L007/vX.Y.Z/mix-l007.js` บน NAS เอง ไม่ต้องคัดลอกหรือแปลงสคริปต์ Mix เดิมใน repo เพื่อทำตัวโหลดนี้ โฟลเดอร์เวอร์ชันในภาพเป็นตัวอย่าง ไม่ได้สร้างโมดูลจำลองให้ผู้ใช้รัน

ตรวจด้วย `node tests/launcher-tests.js` ผ่าน 11 mock checks; ยังต้องทดสอบ ScriptUI, `$.evalFile()` และสิทธิ์อ่าน UNC ใน Illustrator บนเครื่องใช้งานจริง ให้สิทธิ์เขียน share เฉพาะผู้ดูแลสคริปต์ เพราะไฟล์บน share จะถูกเรียกเป็นโค้ดโดยตรง ดู `ISSUE-NAS-LAUNCHER` ใน TROUBLESHOOTING.md
