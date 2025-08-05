# การตั้งค่า Realtime แบบง่าย

## วิธีที่ 1: ผ่าน SQL Editor (แนะนำ)

ไปที่ SQL Editor ใน Supabase Dashboard และรันคำสั่งนี้:

```sql
-- เปิด Realtime สำหรับตาราง live_state
ALTER PUBLICATION supabase_realtime ADD TABLE live_state;
```

## วิธีที่ 2: ผ่าน Table Editor

1. ไปที่ Table Editor
2. คลิกที่ตาราง `live_state`
3. คลิกปุ่ม "Realtime off" ที่มุมบนขวา
4. เปลี่ยนเป็น "Realtime on"

## ทดสอบ Realtime

หลังจากตั้งค่าแล้ว สามารถทดสอบได้โดย:

1. เปิด User App (http://localhost:5174/A1)
2. เปิด Admin App (http://localhost:5173)
3. กดปุ่ม "แสดงผล" ในหน้า Admin
4. สีในหน้า User ควรเปลี่ยนทันที

## หมายเหตุ

- Realtime พื้นฐานยังทำงานได้ปกติ ไม่ต้องสมัคร Early Access
- หน้า Early Access ที่เห็นเป็นฟีเจอร์ใหม่สำหรับ Data Replication ไม่เกี่ยวกับ Realtime ที่เราใช้