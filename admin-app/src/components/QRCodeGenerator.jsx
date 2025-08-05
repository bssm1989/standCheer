import { useState, useRef } from 'react'
import QRCode from 'qrcode'

function QRCodeGenerator() {
  const [qrCodes, setQrCodes] = useState([])
  const [baseUrl, setBaseUrl] = useState('http://192.168.159.13:5174')
  const [startRow, setStartRow] = useState('A')
  const [endRow, setEndRow] = useState('D')
  const [startCol, setStartCol] = useState(1)
  const [endCol, setEndCol] = useState(10)
  const canvasRef = useRef()

  const generateQRCodes = async () => {
    const codes = []
    const startRowNum = startRow.charCodeAt(0) - 65
    const endRowNum = endRow.charCodeAt(0) - 65

    for (let r = startRowNum; r <= endRowNum; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const rowLetter = String.fromCharCode(65 + r)
        const seatId = `${rowLetter}${c}`
        const url = `${baseUrl}/${seatId}`
        
        try {
          const qrDataUrl = await QRCode.toDataURL(url, {
            width: 200,
            margin: 2,
            color: {
              dark: '#000000',
              light: '#FFFFFF'
            }
          })
          
          codes.push({
            seatId,
            url,
            qrCode: qrDataUrl
          })
        } catch (error) {
          console.error('Error generating QR code for', seatId, error)
        }
      }
    }
    
    setQrCodes(codes)
  }

  const downloadAllQRCodes = () => {
    qrCodes.forEach((code, index) => {
      const link = document.createElement('a')
      link.download = `QR-${code.seatId}.png`
      link.href = code.qrCode
      link.click()
    })
  }

  const printQRCodes = () => {
    const printWindow = window.open('', '_blank')
    printWindow.document.write(`
      <html>
        <head>
          <title>QR Codes - Seat IDs</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .qr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
            .qr-item { text-align: center; border: 1px solid #ddd; padding: 10px; }
            .qr-item img { max-width: 150px; height: auto; }
            .seat-id { font-weight: bold; margin: 10px 0; }
            .url { font-size: 12px; color: #666; word-break: break-all; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <h1>QR Codes สำหรับเข้าใช้ระบบ</h1>
          <div class="qr-grid">
            ${qrCodes.map(code => `
              <div class="qr-item">
                <img src="${code.qrCode}" alt="QR Code ${code.seatId}" />
                <div class="seat-id">ที่นั่ง: ${code.seatId}</div>
                <div class="url">${code.url}</div>
              </div>
            `).join('')}
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4">สร้าง QR Code</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">Base URL</label>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
            placeholder="http://192.168.159.13:5174"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">แถวเริ่มต้น</label>
          <select
            value={startRow}
            onChange={(e) => setStartRow(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
          >
            {Array.from({ length: 26 }, (_, i) => {
              const letter = String.fromCharCode(65 + i)
              return <option key={letter} value={letter}>{letter}</option>
            })}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">แถวสิ้นสุด</label>
          <select
            value={endRow}
            onChange={(e) => setEndRow(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
          >
            {Array.from({ length: 26 }, (_, i) => {
              const letter = String.fromCharCode(65 + i)
              return <option key={letter} value={letter}>{letter}</option>
            })}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">คอลัมน์ 1-</label>
          <input
            type="number"
            value={endCol}
            onChange={(e) => setEndCol(parseInt(e.target.value) || 10)}
            min="1"
            max="100"
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
          />
        </div>
      </div>
      
      <div className="flex gap-2 mb-4">
        <button
          onClick={generateQRCodes}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          สร้าง QR Codes
        </button>
        
        {qrCodes.length > 0 && (
          <>
            <button
              onClick={downloadAllQRCodes}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              ดาวน์โหลดทั้งหมด
            </button>
            <button
              onClick={printQRCodes}
              className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
            >
              พิมพ์
            </button>
          </>
        )}
      </div>
      
      {qrCodes.length > 0 && (
        <div>
          <h4 className="font-medium mb-2">
            QR Codes ที่สร้าง: {qrCodes.length} รายการ
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 max-h-96 overflow-y-auto">
            {qrCodes.map((code) => (
              <div key={code.seatId} className="text-center border border-gray-200 rounded p-2">
                <img 
                  src={code.qrCode} 
                  alt={`QR ${code.seatId}`}
                  className="w-full max-w-20 mx-auto mb-2"
                />
                <div className="text-sm font-medium">{code.seatId}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="mt-4 p-3 bg-blue-50 rounded">
        <p className="text-sm text-blue-800">
          📱 วิธีใช้: ผู้เข้าร่วมสแกน QR Code เพื่อเข้าสู่หน้าจอแสดงผลตามที่นั่ง
        </p>
      </div>
    </div>
  )
}

export default QRCodeGenerator