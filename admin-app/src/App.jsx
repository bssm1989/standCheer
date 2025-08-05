import { useState, useEffect } from 'react'
import { Toaster, toast } from 'react-hot-toast'
import { supabase } from './lib/supabase'
import GridDisplay from './components/GridDisplay'
import BasicPatterns from './components/BasicPatterns'
import QRCodeGenerator from './components/QRCodeGenerator'
import StatusMonitor from './components/StatusMonitor'

function App() {
  const [patterns, setPatterns] = useState([])
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [patternName, setPatternName] = useState('')
  const [gridRows, setGridRows] = useState(10)
  const [gridCols, setGridCols] = useState(10)
  const [testMode, setTestMode] = useState(false)
  const [activeTab, setActiveTab] = useState('upload')

  useEffect(() => {
    fetchPatterns()
  }, [])

  const fetchPatterns = async () => {
    const { data, error } = await supabase
      .from('patterns')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error) {
      setPatterns(data || [])
    }
  }

  const handleFileSelect = (event) => {
    const file = event.target.files[0]
    setSelectedFile(file)
  }

  const handleUpload = async () => {
    if (!selectedFile || !patternName) {
      alert('กรุณาเลือกไฟล์และใส่ชื่อ pattern')
      return
    }

    setUploading(true)
    
    const fileExt = selectedFile.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('pattern-images')
      .upload(fileName, selectedFile)

    if (uploadError) {
      toast.error('เกิดข้อผิดพลาดในการอัปโหลด: ' + uploadError.message)
      console.error(uploadError)
    } else {
      // บันทึกข้อมูลพร้อม grid size
      const { error: insertError } = await supabase
        .from('patterns')
        .insert({
          name: patternName,
          grid_size: { rows: gridRows, cols: gridCols },
          image_path: fileName,
          color_data: generateTestPattern(gridRows, gridCols)
        })

      if (insertError) {
        console.error('Error inserting pattern:', insertError)
        toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล')
      } else {
        toast.success(`สร้าง pattern "${patternName}" สำเร็จ!`)
        setSelectedFile(null)
        setPatternName('')
        fetchPatterns()
      }
    }

    setUploading(false)
  }

  const generateTestPattern = (rows, cols) => {
    const totalPixels = rows * cols
    const pattern = []
    
    if (testMode) {
      // สร้างลายทดสอบแบบหมากรุก
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          pattern.push((r + c) % 2)
        }
      }
    } else {
      // สร้างลายแบบสุ่ม
      for (let i = 0; i < totalPixels; i++) {
        pattern.push(Math.random() > 0.5 ? 1 : 0)
      }
    }
    
    return pattern
  }

  const displayPattern = async (pattern) => {
    const { error } = await supabase
      .from('live_state')
      .update({ 
        color_data: pattern.color_data,
        grid_size: pattern.grid_size,
        updated_at: new Date().toISOString()
      })
      .eq('id', 1)

    if (error) {
      console.error('Error updating live state:', error)
      toast.error('เกิดข้อผิดพลาดในการแสดงผล')
    } else {
      toast.success(`กำลังแสดง pattern: ${pattern.name}`)
    }
  }

  const tabs = [
    { id: 'upload', name: 'อัปโหลด Pattern', icon: '📁' },
    { id: 'basic', name: 'รูปแบบพื้นฐาน', icon: '🎨' },
    { id: 'grid', name: 'แสดง Grid', icon: '🎯' },
    { id: 'status', name: 'สถานะ', icon: '📊' },
    { id: 'qr', name: 'QR Code', icon: '📱' },
    { id: 'patterns', name: 'จัดการ Pattern', icon: '📋' }
  ]

  return (
    <div className="min-h-screen bg-gray-100">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800">
            ระบบควบคุมการแสดงผลแปรอักษร
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${activeTab === tab.id 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              {tab.icon} {tab.name}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'upload' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">อัปโหลด Pattern ใหม่</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ชื่อ Pattern
                  </label>
                  <input
                    type="text"
                    value={patternName}
                    onChange={(e) => setPatternName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="ใส่ชื่อ pattern"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      จำนวนแถว (Rows)
                    </label>
                    <input
                      type="number"
                      value={gridRows}
                      onChange={(e) => setGridRows(parseInt(e.target.value) || 10)}
                      min="1"
                      max="100"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      จำนวนคอลัมน์ (Columns)
                    </label>
                    <input
                      type="number"
                      value={gridCols}
                      onChange={(e) => setGridCols(parseInt(e.target.value) || 10)}
                      min="1"
                      max="100"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="testMode"
                    checked={testMode}
                    onChange={(e) => setTestMode(e.target.checked)}
                    className="mr-2"
                  />
                  <label htmlFor="testMode" className="text-sm font-medium text-gray-700">
                    โหมดทดสอบ (ลายหมากรุก)
                  </label>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เลือกไฟล์รูปภาพ (หรือไม่เลือกสำหรับ pattern ทดสอบ)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="w-full"
                  />
                </div>
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-gray-400"
                >
                  {uploading ? 'กำลังอัปโหลด...' : 'อัปโหลด'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'basic' && (
            <BasicPatterns onPatternCreated={fetchPatterns} />
          )}

          {activeTab === 'grid' && (
            <GridDisplay />
          )}

          {activeTab === 'status' && (
            <StatusMonitor />
          )}

          {activeTab === 'qr' && (
            <QRCodeGenerator />
          )}

          {activeTab === 'patterns' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">จัดการ Pattern ทั้งหมด</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {patterns.map((pattern) => (
                  <div
                    key={pattern.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
                  >
                    <h3 className="font-semibold text-lg mb-2">{pattern.name}</h3>
                    <div className="text-sm text-gray-600 mb-3">
                      ขนาด: {pattern.grid_size?.rows} x {pattern.grid_size?.cols}
                    </div>
                    
                    {/* Pattern Preview Grid */}
                    <div className="mb-3 bg-gray-100 p-2 rounded">
                      <div className="text-xs text-gray-500 mb-1">ตัวอย่าง:</div>
                      <div 
                        className="grid gap-px bg-gray-300 inline-block"
                        style={{
                          gridTemplateColumns: `repeat(${Math.min(pattern.grid_size?.cols || 10, 16)}, 1fr)`,
                          maxWidth: '120px'
                        }}
                      >
                        {pattern.color_data && pattern.color_data.slice(0, Math.min(256, pattern.color_data.length)).map((color, index) => (
                          <div
                            key={index}
                            className="w-2 h-2"
                            style={{
                              backgroundColor: color === 0 ? '#000000' : '#FFFFFF'
                            }}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => displayPattern(pattern)}
                      className="w-full bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600"
                    >
                      แสดงผล
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App