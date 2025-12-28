import { useRef, useState, useEffect } from 'react'
import Draggable from 'react-draggable'
import './PhotoPreview.css'

function PhotoPreview({
  photo,
  locationData,
  timestampPosition,
  onPositionChange,
  timestampSize,
  onSizeChange,
  fontFamily,
  onDownload,
}) {
  const containerRef = useRef(null)
  const timestampRef = useRef(null)
  const resizeStartRef = useRef({ x: 0, width: 0 })
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [imageUrl, setImageUrl] = useState('')
  const [isResizing, setIsResizing] = useState(false)

  useEffect(() => {
    if (photo) {
      const url = URL.createObjectURL(photo)
      setImageUrl(url)

      const img = new Image()
      img.onload = () => {
        setImageSize({ width: img.width, height: img.height })
      }
      img.src = url

      return () => {
        URL.revokeObjectURL(url)
      }
    }
  }, [photo])

  const formatDateTime = (date, time) => {
    if (!date || !time) return ''
    const dateObj = new Date(`${date}T${time}`)
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des',
    ]
    const dayName = days[dateObj.getDay()]
    const day = dateObj.getDate()
    const month = months[dateObj.getMonth()]
    const year = dateObj.getFullYear()
    const timeParts = time.split(':')
    const hours = timeParts[0] || '00'
    const minutes = timeParts[1] || '00'
    const seconds = timeParts[2] || (timeParts[2] === '' ? '00' : '00')
    return `${dayName}, ${day} ${month} ${year} ${hours}:${minutes}:${seconds}`
  }

  const handleTimestampDrag = (e, data) => {
    onPositionChange({ x: data.x, y: data.y })
  }

  const handleResizeStart = (e) => {
    e.stopPropagation()
    e.preventDefault()
    
    if (!timestampRef.current || !containerRef.current) return
    
    const containerRect = containerRef.current.getBoundingClientRect()
    const timestampRect = timestampRef.current.getBoundingClientRect()
    
    resizeStartRef.current = {
      x: e.clientX,
      width: timestampSize.width,
      startX: timestampRect.left - containerRect.left,
    }
    
    setIsResizing(true)
  }

  useEffect(() => {
    if (!isResizing) return

    const handleMouseMove = (e) => {
      if (!containerRef.current) return

      const containerRect = containerRef.current.getBoundingClientRect()
      const deltaX = e.clientX - resizeStartRef.current.x
      const newWidth = Math.max(150, Math.min(600, resizeStartRef.current.width + deltaX))
      
      // Calculate font size based on width (base: 300px = 14px font)
      const scale = newWidth / 300
      const newFontSize = Math.max(10, Math.min(24, 14 * scale))

      onSizeChange({
        width: newWidth,
        fontSize: newFontSize,
      })
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }
    
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing, onSizeChange])

  const getAddressLines = () => {
    const lines = []
    if (locationData.street) lines.push(locationData.street)
    if (locationData.district) lines.push(locationData.district)
    if (locationData.subDistrict) lines.push(locationData.subDistrict)
    if (locationData.city) lines.push(locationData.city)
    if (locationData.province) lines.push(locationData.province)
    return lines
  }

  const getCoordinatesText = () => {
    if (locationData.coordinates.lat && locationData.coordinates.lng) {
      return `${locationData.coordinates.lat}, ${locationData.coordinates.lng}`
    }
    return ''
  }

  const handleDownloadClick = async () => {
    if (!photo || !containerRef.current) return

    try {
      // Create canvas
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      // Load image
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
        img.src = imageUrl
      })

      // Set canvas size to image size
      canvas.width = img.width
      canvas.height = img.height

      // Draw image
      ctx.drawImage(img, 0, 0)

      // Get preview elements
      const previewContainer = containerRef.current
      const previewImg = previewContainer.querySelector('.preview-photo')
      if (!previewImg) return

      // Wait a bit for layout to settle
      await new Promise(resolve => setTimeout(resolve, 50))

      // Get bounding rectangles
      const containerRect = previewContainer.getBoundingClientRect()
      const imgRect = previewImg.getBoundingClientRect()
      
      // Get displayed image dimensions (what user sees)
      const displayedImgWidth = imgRect.width
      const displayedImgHeight = imgRect.height
      
      // Get actual image dimensions (from loaded image)
      const actualImgWidth = img.width
      const actualImgHeight = img.height

      // Calculate scale factors
      const scaleX = actualImgWidth / displayedImgWidth
      const scaleY = actualImgHeight / displayedImgHeight

      // Get timestamp overlay element to get its actual rendered position
      const timestampOverlay = timestampRef.current
      if (!timestampOverlay) return
      
      // Force a reflow to ensure layout is calculated
      void timestampOverlay.offsetHeight
      
      const timestampRect = timestampOverlay.getBoundingClientRect()
      
      // Calculate timestamp position relative to image
      // Both rects are relative to viewport, so we can directly subtract
      const timestampRelativeToImgX = timestampRect.left - imgRect.left
      const timestampRelativeToImgY = timestampRect.top - imgRect.top

      // Ensure position is within image bounds
      const clampedX = Math.max(0, Math.min(displayedImgWidth, timestampRelativeToImgX))
      const clampedY = Math.max(0, Math.min(displayedImgHeight, timestampRelativeToImgY))

      // Calculate actual position on canvas
      // For right alignment: X position is the right edge of the timestamp box
      const actualX = (clampedX + timestampSize.width) * scaleX
      const actualY = clampedY * scaleY
      const actualFontSize = timestampSize.fontSize * scaleX

      // Prepare text content
      const dateTimeText = formatDateTime(locationData.date, locationData.time) || 'Masukkan tanggal & waktu'
      const addressLines = getAddressLines()
      const coordinatesText = getCoordinatesText()

      // Wait for all fonts to be loaded
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready
      }

      // Format font name for canvas (add quotes if contains space)
      const fontName = fontFamily.includes(' ') ? `"${fontFamily}"` : fontFamily
      
      // Wait for the specific font to be available
      const waitForFont = async () => {
        if (!document.fonts) return
        
        // Wait for fonts API to be ready
        if (document.fonts.ready) {
          await document.fonts.ready
        }
        
        // Check if font is available with retry
        const fontSpec = `600 ${actualFontSize}px ${fontName}, sans-serif`
        let attempts = 0
        const maxAttempts = 30 // Wait up to 3 seconds
        
        while (attempts < maxAttempts) {
          if (document.fonts.check(fontSpec)) {
            return true
          }
          await new Promise(resolve => setTimeout(resolve, 100))
          attempts++
        }
        
        // If still not available, try loading it
        if (document.fonts.load) {
          try {
            await document.fonts.load(fontSpec)
          } catch (e) {
            console.warn('Font loading failed:', e)
          }
        }
        
        return true // Continue anyway
      }

      // Wait for font to be available
      await waitForFont()

      // Set font with proper format for canvas
      ctx.font = `600 ${actualFontSize}px ${fontName}, sans-serif`
      ctx.fillStyle = 'white'
      ctx.textAlign = 'right'
      ctx.textBaseline = 'top'

      // Add text shadow effect
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
      ctx.shadowBlur = 4
      ctx.shadowOffsetX = 2
      ctx.shadowOffsetY = 2

      // Draw date/time
      let currentY = actualY
      ctx.fillText(dateTimeText, actualX, currentY)
      currentY += actualFontSize * 1.5

      // Draw address lines
      ctx.font = `${actualFontSize * 0.85}px ${fontName}, sans-serif`
      addressLines.forEach((line) => {
        ctx.fillText(line, actualX, currentY)
        currentY += actualFontSize * 1.3
      })

      // Draw coordinates if available (use same font family, not Courier New)
      if (coordinatesText) {
        ctx.font = `${actualFontSize * 0.8}px ${fontName}, sans-serif`
        ctx.fillText(coordinatesText, actualX, currentY)
      }

      // Convert to blob and trigger download
      canvas.toBlob((blob) => {
        if (blob && onDownload) {
          const url = URL.createObjectURL(blob)
          onDownload(url)
          // Clean up will be handled in App.jsx after download completes
        }
      }, 'image/png')
    } catch (error) {
      console.error('Error generating download:', error)
      alert('Terjadi error saat mengunduh foto. Silakan coba lagi.')
    }
  }

  return (
    <div className="photo-preview">
      <h2>Preview Foto dengan Timestamp</h2>
      <div className="preview-container" ref={containerRef}>
        {photo && (
          <>
            <img src={imageUrl} alt="Preview" className="preview-photo" />
            
            {/* Timestamp Overlay - No Background, Resizable */}
            <Draggable
              key={`timestamp-${fontFamily}`}
              nodeRef={timestampRef}
              position={timestampPosition}
              onDrag={handleTimestampDrag}
              bounds="parent"
              handle=".timestamp-handle"
              disabled={isResizing}
            >
              <div
                className="timestamp-overlay"
                ref={timestampRef}
                style={{
                  width: `${timestampSize.width}px`,
                }}
              >
                <div className="timestamp-handle">
                  <div
                    className="timestamp-content"
                    style={{
                      fontSize: `${timestampSize.fontSize}px`,
                      fontFamily: `${fontFamily}, sans-serif`,
                    }}
                  >
                    <div className="timestamp-date">
                      {formatDateTime(locationData.date, locationData.time) ||
                        'Masukkan tanggal & waktu'}
                    </div>
                    {getAddressLines().map((line, index) => (
                      <div key={index} className="timestamp-address">
                        {line}
                      </div>
                    ))}
                    {getCoordinatesText() && (
                      <div className="timestamp-coordinates">
                        {getCoordinatesText()}
                      </div>
                    )}
                  </div>
                </div>
                <div
                  className="resize-handle"
                  onMouseDown={handleResizeStart}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="white"
                    style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))' }}
                  >
                    <path d="M13 13H3V3h10v10zM4 4v8h8V4H4zm6 6H6v-1h4v1zm0-2H6V7h4v1zm0-2H6V5h4v1z" />
                  </svg>
                </div>
              </div>
            </Draggable>
          </>
        )}
      </div>
      <div className="preview-actions">
        {photo && (
          <button onClick={handleDownloadClick} className="download-btn">
            📥 Download Foto dengan Timestamp
          </button>
        )}
      </div>
      <div className="preview-instructions">
        <p>💡 Drag timestamp untuk memindahkan, drag handle di pojok kanan bawah untuk resize</p>
      </div>
    </div>
  )
}

export default PhotoPreview
