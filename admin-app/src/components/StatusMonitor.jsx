import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { toast } from 'react-hot-toast'

function StatusMonitor() {
  const [connectedClients, setConnectedClients] = useState(new Set())
  const [testRunning, setTestRunning] = useState(false)
  const [testResults, setTestResults] = useState([])

  useEffect(() => {
    // สร้าง channel สำหรับ monitor การเชื่อมต่อ
    const channel = supabase.channel('client-monitor')
    
    // Listen for presence changes
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        const clients = new Set()
        
        Object.keys(state).forEach(key => {
          state[key].forEach(presence => {
            if (presence.seat_id) {
              clients.add(presence.seat_id)
            }
          })
        })
        
        setConnectedClients(clients)
      })
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [])

  const runStatusTest = async () => {
    setTestRunning(true)
    setTestResults([])
    toast.loading('กำลังทดสอบสถานะ A-Z...', { id: 'status-test' })

    const results = []
    
    // ทดสอบแถว A-Z
    for (let i = 0; i < 26; i++) {
      const row = String.fromCharCode(65 + i) // A, B, C, ...
      
      // ทดสอบ 10 คอลัมน์แรก
      for (let col = 1; col <= 10; col++) {
        const seatId = `${row}${col}`
        const isConnected = connectedClients.has(seatId)
        
        results.push({
          seatId,
          isConnected,
          status: isConnected ? 'เชื่อมต่อ' : 'ไม่เชื่อมต่อ'
        })
      }
      
      // หน่วงเวลาเล็กน้อยเพื่อไม่ให้ system ล้น
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    setTestResults(results)
    setTestRunning(false)
    
    const connectedCount = results.filter(r => r.isConnected).length
    toast.success(`ทดสอบเสร็จ: ${connectedCount}/${results.length} เชื่อมต่อ`, { id: 'status-test' })
  }

  const sendTestPattern = async () => {
    toast.loading('กำลังส่งสัญญาณทดสอบ...', { id: 'test-pattern' })
    
    try {
      // สร้าง pattern ทดสอบ (หมากรุก)
      const testPattern = []
      for (let i = 0; i < 260; i++) { // 26x10 = 260
        testPattern.push(i % 2)
      }
      
      const { error } = await supabase
        .from('live_state')
        .update({
          color_data: testPattern,
          grid_size: { rows: 26, cols: 10 },
          updated_at: new Date().toISOString()
        })
        .eq('id', 1)

      if (error) throw error
      
      toast.success('ส่งสัญญาณทดสอบสำเร็จ!', { id: 'test-pattern' })
    } catch (error) {
      console.error('Error sending test pattern:', error)
      toast.error('เกิดข้อผิดพลาดในการส่งสัญญาณ', { id: 'test-pattern' })
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4">ตรวจสอบสถานะการเชื่อมต่อ</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">{connectedClients.size}</div>
          <div className="text-sm text-green-800">เชื่อมต่อแล้ว</div>
        </div>
        
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-600">
            {testResults.length > 0 ? testResults.length : '-'}
          </div>
          <div className="text-sm text-blue-800">ทดสอบทั้งหมด</div>
        </div>
        
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {testResults.length > 0 ? 
              `${((connectedClients.size / testResults.length) * 100).toFixed(1)}%` : 
              '-'
            }
          </div>
          <div className="text-sm text-yellow-800">อัตราการเชื่อมต่อ</div>
        </div>
      </div>
      
      <div className="flex gap-3 mb-4">
        <button
          onClick={runStatusTest}
          disabled={testRunning}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
        >
          {testRunning ? 'กำลังทดสอบ...' : 'ทดสอบสถานะ A-Z'}
        </button>
        
        <button
          onClick={sendTestPattern}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          ส่งสัญญาณทดสอบ
        </button>
      </div>
      
      {/* แสดงรายการที่เชื่อมต่อ */}
      {connectedClients.size > 0 && (
        <div className="mb-4">
          <h4 className="font-medium mb-2">ที่นั่งที่เชื่อมต่อ:</h4>
          <div className="flex flex-wrap gap-1">
            {Array.from(connectedClients).sort().map(seatId => (
              <span
                key={seatId}
                className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs"
              >
                {seatId}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* แสดงผลการทดสอบ */}
      {testResults.length > 0 && (
        <div>
          <h4 className="font-medium mb-2">ผลการทดสอบ:</h4>
          <div className="max-h-40 overflow-y-auto">
            <div className="grid grid-cols-10 gap-1 text-xs">
              {testResults.map((result) => (
                <div
                  key={result.seatId}
                  className={`
                    p-1 text-center rounded border
                    ${result.isConnected 
                      ? 'bg-green-100 text-green-800 border-green-300' 
                      : 'bg-red-100 text-red-800 border-red-300'
                    }
                  `}
                  title={`${result.seatId}: ${result.status}`}
                >
                  {result.seatId}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <div className="mt-4 p-3 bg-gray-50 rounded">
        <p className="text-sm text-gray-700">
          💡 วิธีใช้: คลิก "ทดสอบสถานะ A-Z" เพื่อตรวจสอบการเชื่อมต่อของที่นั่ง A1-Z10
        </p>
        <p className="text-sm text-gray-700">
          📡 ส่งสัญญาณทดสอบเพื่อให้ทุกหน้าจอแสดงลายหมากรุก
        </p>
      </div>
    </div>
  )
}

export default StatusMonitor