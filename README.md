# ระบบแปรอักษรดิจิทัล Real-time

ระบบแสดงผลภาพแปรอักษรบนหน้าจอของผู้เข้าร่วมหลายร้อยคนพร้อมกันแบบ Real-time

## โครงสร้างโครงการ

```
standCheer/
├── admin-app/        # เว็บแอปสำหรับแอดมิน (React + Vite)
├── user-app/         # เว็บแอปสำหรับผู้เข้าร่วม (React + Vite)
├── supabase/         # Edge Functions
└── SUPABASE_SETUP.md # คำแนะนำการตั้งค่า Supabase
```

## การเริ่มต้นใช้งาน

### 1. ตั้งค่า Supabase
อ่านไฟล์ `SUPABASE_SETUP.md` สำหรับขั้นตอนการตั้งค่า Supabase ทั้งหมด

### 2. ตั้งค่า Environment Variables

สร้างไฟล์ `.env` ในทั้ง `admin-app` และ `user-app`:

```bash
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. รัน Admin App

```bash
cd admin-app
npm install
npm run dev
```

เข้าใช้งานที่ http://localhost:5173

### 4. รัน User App

```bash
cd user-app
npm install
npm run dev
```

เข้าใช้งานที่ http://localhost:5174/A1 (เปลี่ยน A1 เป็นหมายเลขที่นั่ง)

## การใช้งาน

### สำหรับแอดมิน
1. เข้าหน้า Admin App
2. อัปโหลดรูปภาพพร้อมตั้งชื่อ pattern
3. รอให้ระบบประมวลผล (Edge Function จะแปลงเป็น array ของสีขาว-ดำ)
4. กดปุ่ม "แสดงผล" เพื่อส่งภาพไปยังผู้เข้าร่วมทุกคน

### สำหรับผู้เข้าร่วม
1. เข้า URL ตามหมายเลขที่นั่ง เช่น:
   - `/A1` สำหรับที่นั่ง A1
   - `/B12` สำหรับที่นั่ง B12
   - `/C5` สำหรับที่นั่ง C5
2. หน้าจอจะแสดงสีตามตำแหน่งในภาพแปรอักษร
3. สีจะเปลี่ยนแบบ real-time เมื่อแอดมินส่งภาพใหม่

## สถาปัตยกรรม

- **Supabase Database**: เก็บข้อมูล patterns และ live state
- **Supabase Storage**: เก็บไฟล์รูปภาพต้นฉบับ
- **Supabase Realtime**: ส่งข้อมูลแบบ real-time ไปยังผู้เข้าร่วม
- **Edge Function**: ประมวลผลรูปภาพเป็น array ของสีอัตโนมัติ
- **React Apps**: UI สำหรับแอดมินและผู้เข้าร่วม

## หมายเหตุ

- ระบบถูกออกแบบให้รองรับผู้ใช้หลายร้อยคนพร้อมกัน
- ไม่ต้องล็อกอินเพื่อความรวดเร็ว
- การประมวลผลภาพทำครั้งเดียวตอนอัปโหลด เพื่อประสิทธิภาพสูงสุด