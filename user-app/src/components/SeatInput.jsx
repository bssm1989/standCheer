import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function SeatInput() {
  const [seatId, setSeatId] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (seatId.trim()) {
      navigate(`/${seatId.trim().toUpperCase()}`)
    }
  }

  const validateSeatId = (value) => {
    // อนุญาตให้ใส่ได้แค่ตัวอักษรและตัวเลข
    const cleanValue = value.replace(/[^A-Za-z0-9]/g, '').toUpperCase()
    
    // ตรวจสอบรูปแบบ (ตัวอักษร + ตัวเลข)
    const match = cleanValue.match(/^([A-Z])(\d+)$/)
    return match ? cleanValue : cleanValue.slice(0, -1) // ถ้าไม่ถูกต้อง ตัดตัวสุดท้ายออก
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        value={seatId}
        onChange={(e) => setSeatId(validateSeatId(e.target.value))}
        placeholder="เช่น A1, B12, C5"
        className="w-full px-4 py-2 text-black rounded-md text-center text-lg font-mono"
        maxLength="4"
      />
      <button
        type="submit"
        disabled={!seatId.trim()}
        className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-gray-600"
      >
        เข้าใช้งาน
      </button>
      
      <div className="text-xs text-gray-400 mt-2">
        <p>รูปแบบ: ตัวอักษร + ตัวเลข</p>
        <p>ตัวอย่าง: A1, B12, Z99</p>
      </div>
    </form>
  )
}

export default SeatInput