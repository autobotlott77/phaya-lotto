# PHAYA เช็กผลหวย 72 รายการ

## วิธีขึ้น GitHub Pages

1. สร้าง repository ชื่อ phaya-lotto บน GitHub เลือก Public ถ้าต้องการให้ทุกคนเห็นโค้ดและโลโก้ ติ๊ก Add README เพื่อสร้างสาขา main
2. เปิด Settings → Pages → Build and deployment → Source แล้วเลือก GitHub Actions
3. แตก ZIP เปิด Add file → Upload files แล้วลากโฟลเดอร์ public พร้อม collect.cjs และ README.md เข้าไปที่ระดับบนสุดของ repository แล้ว Commit changes
4. เพิ่ม .github/workflows/pages.yml ไว้ที่ตำแหน่งเดิม หากหน้าต่างอัปโหลดไม่แสดงโฟลเดอร์ .github ให้ใช้ Add file → Create new file ตั้งชื่อ .github/workflows/pages.yml แล้ววางเนื้อหาจากไฟล์ใน ZIP กด Commit changes บน main
5. เปิด Actions → PHAYA Pages ตรวจให้ขึ้นเครื่องหมายถูก แล้วเปิดลิงก์ใน Settings → Pages ถ้าต้องการรันใหม่ให้เลือก Run workflow

GitHub Desktop สามารถคัดลอกทุกไฟล์รวม .github เข้าโฟลเดอร์ repository แล้ว Commit และ Push ได้ในครั้งเดียว

## การอัปเดตผล

หน้าเว็บตรวจข้อมูลทุก 5 นาทีเมื่อเปิดอยู่ โดยเรียก API จากเบราว์เซอร์และอ่าน results.json ที่สร้างด้วย GitHub Actions ทุกประมาณ 30 นาที งานอาจล่าช้าหรือหยุดตามข้อจำกัดของ GitHub ตรวจโควตา Actions ของบัญชีก่อนใช้งาน โดยเฉพาะ repository ส่วนตัว หากต้องการปิดรอบอัตโนมัติให้ลบ schedule และบรรทัด cron ใต้ schedule ใน pages.yml

ระบบรวมแหล่งข้อมูลได้สูงสุด 58 รายการ ผลของแต่ละวันขึ้นกับผู้ให้บริการ การเข้าถึงข้ามโดเมน และโครงสร้างตาราง แสดงผลที่ขัดกันแยกกัน โปรดตรวจสอบกับผู้ประกาศผล ไฟล์ CSV ที่ผู้ใช้เลือกเก็บในเบราว์เซอร์ของผู้ใช้เท่านั้น ไม่อัปโหลดลง GitHub

ทดสอบในเครื่องด้วย Node.js 22 โดยรัน node collect.cjs จากโฟลเดอร์นี้ และเปิดเว็บผ่าน python -m http.server 8080 --directory public แล้วเข้า http://localhost:8080/
