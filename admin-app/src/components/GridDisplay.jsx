import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function GridDisplay() {
  const [gridData, setGridData] = useState([])
  const [gridSize, setGridSize] = useState({ rows: 10, cols: 10 })
  const [connectedClients, setConnectedClients] = useState(new Set())

  useEffect(() => {
    loadGridData()
    
    // Subscribe to real-time updates
    const subscription = supabase
      .channel('grid_display')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'live_state',
          filter: 'id=eq.1'
        },
        (payload) => {
          updateGrid(payload.new.color_data, payload.new.grid_size)
        }
      )
      .subscribe()

    return () => subscription.unsubscribe()
  }, [])

  const loadGridData = async () => {
    try {
      const { data, error } = await supabase
        .from('live_state')
        .select('color_data, grid_size')
        .eq('id', 1)
        .single()

      if (!error && data) {
        updateGrid(data.color_data, data.grid_size)
      }
    } catch (err) {
      console.error('Error loading grid data:', err)
    }
  }

  const updateGrid = (colorData, newGridSize) => {
    if (colorData && newGridSize) {
      setGridData(colorData)
      setGridSize(newGridSize)
    }
  }

  const generateRowLabels = (rows) => {
    return Array.from({ length: rows }, (_, i) => 
      String.fromCharCode(65 + i) // A, B, C, ...
    )
  }

  const getPositionId = (row, col) => {
    const rowLabel = String.fromCharCode(65 + row)
    return `${rowLabel}${col + 1}`
  }

  const getCellColor = (index) => {
    if (!gridData || index >= gridData.length) return '#f0f0f0'
    return gridData[index] === 1 ? '#ffffff' : '#000000'
  }

  const getCellTextColor = (index) => {
    if (!gridData || index >= gridData.length) return '#000000'
    return gridData[index] === 1 ? '#000000' : '#ffffff'
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4">
        Grid Display - {gridSize.rows}x{gridSize.cols}
      </h3>
      
      <div className="overflow-auto max-h-96">
        <div 
          className="grid gap-1 mx-auto w-fit"
          style={{ 
            gridTemplateColumns: `repeat(${gridSize.cols}, minmax(40px, 1fr))`,
            gridTemplateRows: `repeat(${gridSize.rows}, minmax(40px, 1fr))`
          }}
        >
          {Array.from({ length: gridSize.rows }, (_, row) =>
            Array.from({ length: gridSize.cols }, (_, col) => {
              const index = row * gridSize.cols + col
              const positionId = getPositionId(row, col)
              const isConnected = connectedClients.has(positionId)
              
              return (
                <div
                  key={`${row}-${col}`}
                  className={`
                    border border-gray-300 flex items-center justify-center text-xs font-medium
                    transition-all duration-200 min-h-10 min-w-10
                    ${isConnected ? 'ring-2 ring-green-500' : ''}
                  `}
                  style={{
                    backgroundColor: getCellColor(index),
                    color: getCellTextColor(index)
                  }}
                  title={`Position: ${positionId}, Connected: ${isConnected ? 'Yes' : 'No'}`}
                >
                  {positionId}
                  {isConnected && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
      
      <div className="mt-4 text-sm text-gray-600">
        <p>🟢 เชื่อมต่อแล้ว: {connectedClients.size} ตำแหน่ง</p>
        <p>⚪ สีขาว: {gridData.filter(x => x === 1).length} ตำแหน่ง</p>
        <p>⚫ สีดำ: {gridData.filter(x => x === 0).length} ตำแหน่ง</p>
      </div>
    </div>
  )
}

export default GridDisplay