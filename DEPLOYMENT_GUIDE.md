# การ Deploy Edge Function แบบ Manual

เนื่องจาก Supabase CLI มีปัญหาในสภาพแวดล้อมนี้ ให้ใช้วิธี Deploy แบบ Manual:

## วิธีที่ 1: Deploy ผ่าน Supabase Dashboard (แนะนำ)

1. **ไปที่ Supabase Dashboard** > Edge Functions
2. **คลิก "Create a new function"**
3. **ตั้งชื่อ**: `process-image-on-upload`
4. **คัดลอกโค้ด** จากไฟล์ `supabase/functions/process-image-on-upload/index.ts` ไปวาง
5. **คลิก "Deploy function"**

## วิธีที่ 2: ใช้ Access Token

1. **สร้าง Access Token**:
   - ไปที่ Supabase Dashboard > Settings > Access Tokens
   - คลิก "Generate new token"
   - ตั้งชื่อและ copy token

2. **ตั้งค่า Environment Variable**:
   ```bash
   export SUPABASE_ACCESS_TOKEN=your-access-token
   ```

3. **Link กับ Project**:
   ```bash
   npx supabase link --project-ref your-project-id
   ```

4. **Deploy Function**:
   ```bash
   npx supabase functions deploy process-image-on-upload
   ```

## หมายเหตุ

- วิธีที่ 1 ง่ายกว่าและแนะนำสำหรับการเริ่มต้น
- วิธีที่ 2 เหมาะสำหรับการ deploy แบบ automated
- Project ID หาได้ที่ Settings > General > Project ID