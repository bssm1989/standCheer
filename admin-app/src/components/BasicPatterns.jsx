import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { toast } from 'react-hot-toast'

function BasicPatterns({ onPatternCreated }) {
  const [creating, setCreating] = useState(false)

  const basicPatterns = [
    {
      name: 'หมากรุก',
      description: 'ลายหมากรุกขาว-ดำสลับ',
      generator: (rows, cols) => {
        const pattern = []
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            pattern.push((r + c) % 2)
          }
        }
        return pattern
      }
    },
    {
      name: 'แถบนอน',
      description: 'แถบสีขาว-ดำสลับในแนวนอน',
      generator: (rows, cols) => {
        const pattern = []
        for (let r = 0; r < rows; r++) {
          const color = r % 2
          for (let c = 0; c < cols; c++) {
            pattern.push(color)
          }
        }
        return pattern
      }
    },
    {
      name: 'แถบตั้ง',
      description: 'แถบสีขาว-ดำสลับในแนวตั้ง',
      generator: (rows, cols) => {
        const pattern = []
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            pattern.push(c % 2)
          }
        }
        return pattern
      }
    },
    {
      name: 'กรอบ',
      description: 'กรอบสีขาว พื้นสีดำ',
      generator: (rows, cols) => {
        const pattern = []
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const isEdge = r === 0 || r === rows - 1 || c === 0 || c === cols - 1
            pattern.push(isEdge ? 1 : 0)
          }
        }
        return pattern
      }
    },
    {
      name: 'กากบาท (X)',
      description: 'รูป X สีขาว พื้นสีดำ',
      generator: (rows, cols) => {
        const pattern = []
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const isDiagonal = r === c || r === cols - 1 - c
            pattern.push(isDiagonal ? 1 : 0)
          }
        }
        return pattern
      }
    },
    {
      name: 'เครื่องหมายบวก (+)',
      description: 'รูป + สีขาว พื้นสีดำ',
      generator: (rows, cols) => {
        const pattern = []
        const centerRow = Math.floor(rows / 2)
        const centerCol = Math.floor(cols / 2)
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const isCross = r === centerRow || c === centerCol
            pattern.push(isCross ? 1 : 0)
          }
        }
        return pattern
      }
    },
    {
      name: 'จุดตรงกลาง',
      description: 'จุดสีขาวตรงกลาง',
      generator: (rows, cols) => {
        const pattern = []
        const centerRow = Math.floor(rows / 2)
        const centerCol = Math.floor(cols / 2)
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const isCenter = r === centerRow && c === centerCol
            pattern.push(isCenter ? 1 : 0)
          }
        }
        return pattern
      }
    },
    {
      name: 'สุ่ม',
      description: 'สีสุ่มขาว-ดำ',
      generator: (rows, cols) => {
        const pattern = []
        for (let i = 0; i < rows * cols; i++) {
          pattern.push(Math.random() > 0.5 ? 1 : 0)
        }
        return pattern
      }
    }
  ]

  const createBasicPattern = async (patternInfo, gridSize) => {
    setCreating(true)
    toast.loading('กำลังสร้าง pattern...', { id: 'creating' })

    try {
      const colorData = patternInfo.generator(gridSize.rows, gridSize.cols)
      
      const { error } = await supabase
        .from('patterns')
        .insert({
          name: patternInfo.name,
          grid_size: gridSize,
          image_path: `generated-${Date.now()}.pattern`,
          color_data: colorData
        })

      if (error) throw error

      toast.success(`สร้าง pattern "${patternInfo.name}" สำเร็จ!`, { id: 'creating' })
      if (onPatternCreated) onPatternCreated()
      
    } catch (error) {
      console.error('Error creating pattern:', error)
      toast.error('เกิดข้อผิดพลาดในการสร้าง pattern', { id: 'creating' })
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4">รูปแบบพื้นฐาน</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {basicPatterns.map((pattern, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-3">
            <h4 className="font-medium text-sm mb-1">{pattern.name}</h4>
            <p className="text-xs text-gray-600 mb-3">{pattern.description}</p>
            
            <button
              onClick={() => {
                const gridSize = { rows: 10, cols: 10 } // Default size
                createBasicPattern(pattern, gridSize)
              }}
              disabled={creating}
              className="w-full bg-blue-500 text-white py-1 px-2 rounded text-xs hover:bg-blue-600 disabled:bg-gray-400"
            >
              สร้าง (10x10)
            </button>
          </div>
        ))}
      </div>
      
      <div className="mt-4 p-3 bg-gray-50 rounded">
        <p className="text-sm text-gray-700">
          💡 เคล็ดลับ: คลิกเพื่อสร้าง pattern พื้นฐานในขนาด 10x10 
          หรือใช้ฟอร์มด้านบนเพื่อกำหนดขนาดเอง
        </p>
      </div>
    </div>
  )
}

export default BasicPatterns