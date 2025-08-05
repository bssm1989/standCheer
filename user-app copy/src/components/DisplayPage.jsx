import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function DisplayPage() {
  const { seatId } = useParams()
  const [currentColor, setCurrentColor] = useState('#000000')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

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
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [seatId])

  const loadInitialState = async () => {
    try {
      const { data, error } = await supabase
        .from('live_state')
        .select('color_data, grid_size')
        .eq('id', 1)
        .single()

      if (error) throw error

      if (data && data.color_data) {
        updateColor(data.color_data, data.grid_size)
      }
      setIsLoading(false)
    } catch (err) {
      console.error('Error loading initial state:', err)
      setError('ไม่สามารถโหลดข้อมูลได้')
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

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center" style={{ color: currentColor === '#000000' ? '#FFFFFF' : '#000000' }}>
        <h1 className="text-6xl font-bold">{seatId}</h1>
      </div>
    </div>
  )
}

export default DisplayPage