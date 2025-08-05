import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function DisplayPage() {
  const { seatId } = useParams()
  const [currentColor, setCurrentColor] = useState('#000000')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdate, setLastUpdate] = useState(Date.now())
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // Initial load
    loadInitialState()

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('live_state_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'live_state',
          filter: 'id=eq.1'
        },
        (payload) => {
          updateColor(payload.new.color_data, payload.new.grid_size)
          setLastUpdate(Date.now())
          setIsConnected(true)
        }
      )
      .subscribe()

    // Connection status check
    const connectionCheck = setInterval(() => {
      const timeSinceLastUpdate = Date.now() - lastUpdate
      setIsConnected(timeSinceLastUpdate < 5000) // ถือว่าออฟไลน์ถ้าไม่มีอัปเดต 5 วินาที
    }, 1000)

    return () => {
      subscription.unsubscribe()
      clearInterval(connectionCheck)
    }
  }, [seatId, lastUpdate])

  const loadInitialState = async () => {
    try {
      const { data, error } = await supabase
        .from('live_state')
        .select('color_data, grid_size')
        .eq('id', 1)
        .single()

      if (error) {
        throw error
      }

      if (data && data.color_data) {
        updateColor(data.color_data, data.grid_size)
        setLastUpdate(Date.now())
        setIsConnected(true)
      }
      
      if (isLoading) {
        setIsLoading(false)
      }
    } catch (err) {
      console.error('Error loading initial state:', err)
      setError('ไม่สามารถโหลดข้อมูลได้')
      setIsConnected(false)
      setIsLoading(false)
    }
  }

  const updateColor = (colorData, gridSize) => {
    if (!colorData || !Array.isArray(colorData)) return

    // Parse seat ID (e.g., 'A1' -> row 1, col 1)
    const match = seatId.match(/([A-Z])(\d+)/i)
    if (!match) {
      setError('รูปแบบที่นั่งไม่ถูกต้อง')
      return
    }

    const row = match[1].toUpperCase().charCodeAt(0) - 64 // A=1, B=2, etc.
    const col = parseInt(match[2])

    // Use grid size from data or default to 50x50
    const totalCols = gridSize?.cols || 50
    const index = (row - 1) * totalCols + (col - 1)

    // Define colors
    const colors = ['#000000', '#FFFFFF'] // black, white

    // Get color value
    if (index >= 0 && index < colorData.length) {
      const colorValue = colorData[index]
      setCurrentColor(colors[colorValue] || '#000000')
    }
  }

  // Set background color
  useEffect(() => {
    document.body.style.backgroundColor = currentColor
    return () => {
      document.body.style.backgroundColor = ''
    }
  }, [currentColor])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-2xl">กำลังโหลด...</h1>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-2xl text-red-500">{error}</h1>
          <p className="mt-2">ที่นั่ง: {seatId}</p>
        </div>
      </div>
    )
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('th-TH', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      {/* Connection Status */}
      <div className="absolute top-4 right-4 flex items-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
        <span className="text-sm" style={{ color: currentColor === '#000000' ? '#FFFFFF' : '#000000' }}>
          {isConnected ? 'เชื่อมต่อ' : 'ออฟไลน์'}
        </span>
      </div>

      {/* Debug Info */}
      <div className="absolute top-4 left-4 text-xs" style={{ color: currentColor === '#000000' ? '#FFFFFF' : '#000000' }}>
        <div>อัปเดตล่าสุด: {formatTime(lastUpdate)}</div>
        <div>สี: {currentColor}</div>
      </div>

      {/* Main Content */}
      <div className="text-center" style={{ color: currentColor === '#000000' ? '#FFFFFF' : '#000000' }}>
        <h1 className="text-6xl font-bold mb-4">{seatId}</h1>
      </div>

      {/* Real-time Info */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-xs" style={{ color: currentColor === '#000000' ? '#FFFFFF' : '#000000' }}>
        <div>⚡ Real-time updates</div>
      </div>
    </div>
  )
}

export default DisplayPage