โปรเจกต์: ระบบแปรอักษรดิจิทัล Real-time ความเร็วสูง
เป้าหมายสูงสุด (Core Objective): สร้างเว็บแอปพลิเคชันที่สามารถแสดงผลภาพแปรอักษรบนหน้าจอของผู้เข้าร่วมนับร้อยพร้อมกันแบบ Real-time โดยให้ความสำคัญกับ ความเร็วสูงสุด (Maximum Speed) และ ความเรียบง่ายของสถาปัตยกรรม (Simplicity)

หลักการสำคัญ (Guiding Principles):

Supabase-Centric: ใช้ Supabase เป็นศูนย์กลางของทุกอย่าง ทั้งฐานข้อมูล, การเก็บไฟล์, ระบบ Real-time, และ Logic ฝั่งเซิร์ฟเวอร์

No Login Required: ระบบทั้งหมดเป็นแบบสาธารณะ ไม่มีการยืนยันตัวตน เพื่อให้ผู้เข้าร่วมและแอดมินเข้าใช้งานได้ง่ายที่สุด

Single Source of Truth: การเปลี่ยนแปลงทั้งหมดจะเกิดขึ้นที่ "จุดเดียว" และกระจายออกไปหาผู้ใช้ทุกคนพร้อมกัน เพื่อความพร้อมเพรียง

Optimized for Speed: ลดการทำงานที่ไม่จำเป็นในทุกขั้นตอน โดยเฉพาะตอนที่แอดมินกดส่งภาพ

Phase 1: การวางรากฐาน (Supabase Infrastructure Setup)
เป้าหมาย: เตรียมสภาพแวดล้อมบน Supabase ให้พร้อมสำหรับโปรเจกต์

Task 1.1: สร้างตารางข้อมูล (Database Schema)

คำสั่ง: สร้างตาราง 2 ตารางใน Supabase Table Editor ด้วยโครงสร้างต่อไปนี้:

patterns: เก็บข้อมูลต้นฉบับของแต่ละรูปแบบภาพ

id (int8, primary key, generated always as identity)

created_at (timestamptz, default: now())

name (text)

grid_size (jsonb) - ตัวอย่าง: { "rows": 50, "cols": 50 }

image_path (text) - เส้นทางของไฟล์ภาพใน Storage

color_data (jsonb) - สำคัญ: เก็บ Array ของสี [0, 1, ...] ที่คำนวณเสร็จแล้ว

live_state: ตารางสำหรับสถานะปัจจุบัน (มีข้อมูลแค่ 1 แถว เสมอ)

id (int8, primary key, ตั้งค่า Default เป็น 1)

updated_at (timestamptz)

color_data (jsonb) - เก็บ Array สีที่กำลังแสดงผลอยู่

Task 1.2: ตั้งค่าการเข้าถึงและ Real-time

คำสั่ง: ไปที่ Authentication > Policies และสร้าง Policy สำหรับตาราง patterns และ live_state ให้ ทุกคนสามารถอ่าน (SELECT) ข้อมูลได้ โดยไม่ต้อง Login (Anonymous access)

คำสั่ง: ไปที่ Database > Replication และเปิดใช้งาน Realtime สำหรับตาราง live_state

Task 1.3: ตั้งค่า Storage

คำสั่ง: ไปที่ Storage สร้าง Bucket ใหม่ชื่อ pattern-images และตั้งค่า Policy ให้เป็น Public Bucket เพื่อให้ทุกคนสามารถอัปโหลดและอ่านไฟล์ได้

Phase 2: การสร้างสมองของระบบ (Backend Logic - Edge Function)
เป้าหมาย: สร้าง Logic อัตโนมัติสำหรับประมวลผลรูปภาพทันทีที่ถูกอัปโหลด

Task 2.1: สร้าง Edge Function

คำสั่ง: สร้าง Supabase Edge Function ใหม่ชื่อ process-image-on-upload โดยใช้ Deno/TypeScript

คำสั่ง: ตั้งค่าให้ Function นี้ทำงาน (Trigger) ทุกครั้งที่มีการอัปโหลดไฟล์ใหม่เข้ามาใน Bucket pattern-images

Task 2.2: เขียน Logic การประมวลผลภาพ

คำสั่ง: ใน Function process-image-on-upload, เขียนโค้ดให้ทำงานตามลำดับดังนี้:

รับข้อมูลไฟล์ภาพ (image_path) ที่เพิ่งอัปโหลดเข้ามา

ดาวน์โหลดไฟล์ภาพจาก Supabase Storage

ใช้ไลบรารีจัดการรูปภาพของ Deno (เช่น image-ts) เพื่อ:
a. ปรับขนาด (Resize) ภาพตาม grid_size ที่กำหนด (เช่น 50x50 pixels)
b. แปลงเป็น Grayscale
c. แปลงเป็นขาว-ดำ (Thresholding) เพื่อให้ได้พิกเซลที่เป็นสีดำหรือขาวเท่านั้น

แปลงผลลัพธ์เป็น Array ของตัวเลข 0 (ดำ) และ 1 (ขาว) ที่เรียกว่า colorData

Insert ข้อมูลทั้งหมด (name, grid_size, image_path, และ color_data) ลงในตาราง patterns

Phase 3: การสร้างแผงควบคุม (Admin Frontend - React)
เป้าหมาย: สร้างเว็บแอปพลิเคชันสำหรับแอดมินเพื่อจัดการและส่งรูปแบบภาพ

Task 3.1: ตั้งค่าโปรเจกต์

คำสั่ง: สร้างโปรเจกต์ React ด้วย Vite และติดตั้ง supabase-js, tailwindcss

Task 3.2: สร้าง Component สำหรับอัปโหลด

คำสั่ง: สร้าง UI ที่มีปุ่มให้เลือกไฟล์ และช่องกรอกชื่อ Pattern

คำสั่ง: เขียน Logic ให้ใช้ supabase-js client เพื่ออัปโหลดไฟล์รูปภาพที่ผู้ใช้เลือก ตรงไปยัง Bucket pattern-images

Task 3.3: สร้างแกลเลอรีแสดงผล

คำสั่ง: สร้าง UI ที่ดึงข้อมูลทั้งหมดจากตาราง patterns มาแสดงผลเป็นการ์ด (Card)

คำสั่ง: ในการ์ดแต่ละใบ ให้มีชื่อ Pattern และปุ่ม "แสดงผล (Display)"

Task 3.4: เขียน Logic การส่งภาพ (หัวใจของฝั่งแอดมิน)

คำสั่ง: เมื่อแอดมินกดปุ่ม "แสดงผล" บนการ์ดใดๆ ให้...

ดึงข้อมูล color_data ของ Pattern นั้นจากตาราง patterns (ซึ่งถูกคำนวณไว้ล่วงหน้าแล้ว)

ใช้คำสั่ง UPDATE ข้อมูลในตาราง live_state ที่แถว id=1 โดยการ เขียนทับ color_data ทั้งหมด ด้วยข้อมูลใหม่ที่ดึงมา

Phase 4: การสร้างจอแสดงผล (User Frontend - React)
เป้าหมาย: สร้างเว็บแอปพลิเคชันสำหรับผู้เข้าร่วมที่แสดงผลสีได้รวดเร็วและแม่นยำ

Task 4.1: ตั้งค่าโปรเจกต์และ Dynamic Routing

คำสั่ง: สร้างโปรเจกต์ React ด้วย Vite และติดตั้ง supabase-js, react-router-dom

คำสั่ง: ใน App.js, ตั้งค่า react-router-dom ให้มี Dynamic Route เป็น path="/:seatId" ซึ่งจะไปเรียก Component DisplayPage

Task 4.2: สร้างหน้าแสดงผล (DisplayPage.js)

คำสั่ง: เขียนโค้ดใน Component DisplayPage ให้ทำงานดังนี้:

ใช้ Hook useParams เพื่อดึงค่า seatId จาก URL (เช่น "A1", "B12")

Initial Load: ทันทีที่หน้าเว็บโหลด, ให้ SELECT ข้อมูล color_data ปัจจุบันจากแถว id=1 ในตาราง live_state มาแสดงผลก่อน 1 ครั้ง

Real-time Subscription: ใช้ supabase-js client เพื่อ Subscribe การเปลี่ยนแปลงของตาราง live_state โดยเฉพาะ Event UPDATE ที่แถว id=1

เมื่อได้รับ payload ใหม่จากการ Subscribe:
a. ดึง color_data ที่เป็น Array [0, 1, ...] ออกมาจาก payload.new
b. แปลง seatId (เช่น 'C12') ให้เป็นตำแหน่ง row และ column
c. คำนวณหา index ที่ถูกต้องใน color_data (สูตร: index = (row - 1) * total_cols + (col - 1))
d. สร้าง Array สีไว้ล่วงหน้า: const colors = ['#000000', '#FFFFFF'];
e. เปลี่ยนสีพื้นหลังของหน้าจอ (document.body.style.backgroundColor) ตามสีที่คำนวณได้ (colors[color_data[index]])