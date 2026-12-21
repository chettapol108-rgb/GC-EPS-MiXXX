# บันทึกปัญหาและวิธีแก้

ค้นจากอาการ ข้อความ error หรือชื่อฟังก์ชันก่อนเริ่มแก้ปัญหา เพิ่มรายการใหม่ไว้บนสุดใต้หัวข้อรายการปัญหา และอัปเดตรายการเดิมเมื่อมีผลเพิ่มเติม

สถานะ: `ยังไม่แก้` = ยังไม่มีวิธีแก้ที่นำไปใช้, `รอยืนยันผล` = ใช้วิธีแก้แล้วแต่ยังตรวจไม่ครบ, `ยืนยันแล้ว` = มีหลักฐานว่าวิธีแก้ได้ผลภายใต้เงื่อนไขที่ระบุ

## รายการปัญหา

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
