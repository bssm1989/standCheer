# การตั้งค่า Supabase สำหรับโครงการ

## 1. สร้างตาราง

ไปที่ Table Editor ใน Supabase Dashboard และสร้าง 2 ตาราง:

### ตาราง `patterns`
```sql
CREATE TABLE patterns (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  grid_size JSONB NOT NULL,
  image_path TEXT NOT NULL,
  color_data JSONB NOT NULL
);
```

### ตาราง `live_state`
```sql
CREATE TABLE live_state (
  id BIGINT PRIMARY KEY DEFAULT 1,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  color_data JSONB
);

-- Insert default row
INSERT INTO live_state (id) VALUES (1);
```

## 2. ตั้งค่า Storage

1. ไปที่ Storage ใน Supabase Dashboard
2. สร้าง Bucket ใหม่ชื่อ `pattern-images`
3. ตั้งค่าเป็น Public Bucket

## 3. ตั้งค่า Realtime

**วิธีที่ 1: ผ่าน SQL Editor (แนะนำ)**
1. ไปที่ SQL Editor
2. รันคำสั่ง: `ALTER PUBLICATION supabase_realtime ADD TABLE live_state;`

**วิธีที่ 2: ผ่าน Table Editor**
1. ไปที่ Table Editor > ตาราง `live_state`
2. คลิกปุ่ม "Realtime off" เปลี่ยนเป็น "Realtime on"

## 4. ตั้งค่า Policies

ไปที่ Authentication > Policies และสร้าง:

### Policy สำหรับ `patterns` (SELECT)
```sql
CREATE POLICY "Allow public read" ON patterns
FOR SELECT USING (true);
```

### Policy สำหรับ `live_state` (SELECT)
```sql
CREATE POLICY "Allow public read" ON live_state
FOR SELECT USING (true);
```

## 5. Deploy Edge Function

```bash
supabase functions deploy process-image-on-upload
```

## 6. ตั้งค่า Webhook

ไปที่ Database > Webhooks และสร้าง webhook ใหม่:
- Name: `process-uploaded-image`
- Table: `storage.objects`
- Events: INSERT
- URL: URL ของ Edge Function `process-image-on-upload`
- Conditions: `bucket_id = 'pattern-images'`

## 7. Environment Variables

สร้างไฟล์ `.env` ในแต่ละ app:

```
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```