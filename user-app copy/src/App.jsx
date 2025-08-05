import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import DisplayPage from './components/DisplayPage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/:seatId" element={<DisplayPage />} />
        <Route path="/" element={
          <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold mb-4">ระบบแสดงผลแปรอักษร</h1>
              <p className="text-xl">กรุณาเข้า URL พร้อมหมายเลขที่นั่ง</p>
              <p className="text-lg mt-2">ตัวอย่าง: /A1, /B12, /C5</p>
            </div>
          </div>
        } />
      </Routes>
    </Router>
  )
}

export default App