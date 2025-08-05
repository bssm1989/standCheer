# คำสั่ง CURL สำหรับทดสอบระบบ

## 1. ทดสอบการอัปโหลดไฟล์ไปยัง Storage

```bash
# อัปโหลดไฟล์ทดสอบ
curl -X POST \
  'https://ndewursoeqkxcuddmtku.supabase.co/storage/v1/object/pattern-images/test.jpg' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY' \
  -H 'Content-Type: image/jpeg' \
  --data-binary '@/path/to/your/image.jpg'
```

## 2. ทดสอบการดึงข้อมูล Patterns

```bash
# ดึงรายการ patterns ทั้งหมด
curl -X GET \
  'https://ndewursoeqkxcuddmtku.supabase.co/rest/v1/patterns?select=*' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY'
```

## 3. ทดสอบการเพิ่ม Pattern ใหม่

```bash
# เพิ่ม pattern ทดสอบ
curl -X POST \
  'https://ndewursoeqkxcuddmtku.supabase.co/rest/v1/patterns' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY' \
  -H 'Content-Type: application/json' \
  -H 'Prefer: return=representation' \
  -d '{
    "name": "Test Pattern CURL",
    "grid_size": {"rows": 3, "cols": 3},
    "image_path": "test.jpg",
    "color_data": [1,0,1,0,1,0,1,0,1]
  }'
```

## 4. ทดสอบการดึง Live State

```bash
# ดึง live state ปัจจุบัน
curl -X GET \
  'https://ndewursoeqkxcuddmtku.supabase.co/rest/v1/live_state?id=eq.1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY'
```

## 5. ทดสอบการอัปเดต Live State

```bash
# อัปเดต live state (แสดงผล pattern)
curl -X PATCH \
  'https://ndewursoeqkxcuddmtku.supabase.co/rest/v1/live_state?id=eq.1' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY' \
  -H 'Content-Type: application/json' \
  -d '{
    "color_data": [1,0,1,0,1,0,1,0,1],
    "grid_size": {"rows": 3, "cols": 3},
    "updated_at": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
  }'
```

## 6. ทดสอบ Edge Function

```bash
# เรียก Edge Function โดยตรง
curl -X POST \
  'https://ndewursoeqkxcuddmtku.supabase.co/functions/v1/process-image-on-upload' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kZXd1cnNvZXFreGN1ZGRtdGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNzA5MDAsImV4cCI6MjA2OTk0NjkwMH0.rKeq5o2f7jiyYtH1eXHvRQ8E_ilcK_Ev-ocr1TV4fuY' \
  -H 'Content-Type: application/json' \
  -d '{
    "record": {
      "name": "test-image.jpg"
    }
  }'
```

## 7. ทดสอบการสร้างตาราง (ถ้ายังไม่มี)

```bash
# สร้างคอลัมน์ grid_size ใน live_state
curl -X POST \
  'https://ndewursoeqkxcuddmtku.supabase.co/rest/v1/rpc/query' \
  -H 'Authorization: Bearer YOUR_SERVICE_ROLE_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "query": "ALTER TABLE live_state ADD COLUMN IF NOT EXISTS grid_size JSONB DEFAULT '{\"rows\": 50, \"cols\": 50}'::jsonb"
  }'
```

## การใช้งาน

1. **แทนที่ Path**: เปลี่ยน `/path/to/your/image.jpg` เป็น path จริงของไฟล์รูป
2. **ทดสอบทีละคำสั่ง**: เริ่มจากคำสั่งที่ 4 (ดึง live state) เพื่อเช็คว่าเชื่อมต่อได้
3. **ดู Response**: ถ้าได้ error 400, 401, หรือ 403 ให้ตรวจสอบ:
   - API Key ถูกต้องหรือไม่
   - Table/Column มีอยู่จริงหรือไม่
   - Policy อนุญาตหรือไม่

## ตัวอย่างการทดสอบแบบง่าย

```bash
# ทดสอบว่า API ทำงานหรือไม่
curl -I https://ndewursoeqkxcuddmtku.supabase.co/rest/v1/

# ควรได้ HTTP/2 200 หรือ HTTP/2 401
```