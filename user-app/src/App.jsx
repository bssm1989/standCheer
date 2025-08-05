import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import DisplayPage from './components/DisplayPage'
import SeatInput from './components/SeatInput'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/:seatId" element={<DisplayPage />} />
        <Route path="/" element={
          <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
            <div className="text-center max-w-md mx-auto p-6">
              <h1 className="text-4xl font-bold mb-6">ระบบแสดงผลแปรอักษร</h1>
              
              <div className="mb-8">
                <p className="text-xl mb-4">เลือกวิธีเข้าใช้งาน:</p>
                
                <div className="space-y-4">
                  <div className="bg-gray-800 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-2">📱 สแกน QR Code</h3>
                    <p className="text-sm text-gray-300">
                      ใช้มือถือสแกน QR Code ที่ได้รับ
                    </p>
                  </div>
                  
                  <div className="bg-gray-800 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-2">⌨️ ใส่หมายเลขที่นั่ง</h3>
                    <SeatInput />
                  </div>
                  
                  <div className="bg-gray-800 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-2">🔗 URL โดยตรง</h3>
                    <p className="text-sm text-gray-300 mb-2">
                      ตัวอย่าง: /A1, /B12, /C5
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        } />
      </Routes>
    </Router>
  )
}

export default App