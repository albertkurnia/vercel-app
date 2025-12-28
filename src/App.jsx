import { useState } from 'react'
import PhotoUploader from './components/PhotoUploader'
import LocationForm from './components/LocationForm'
import PhotoPreview from './components/PhotoPreview'
import './App.css'

function App() {
  const [photo, setPhoto] = useState(null)
  const [locationData, setLocationData] = useState({
    address: '',
    street: '',
    district: '',
    subDistrict: '',
    city: '',
    province: '',
    coordinates: { lat: '', lng: '' },
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 8),
  })
  const [timestampPosition, setTimestampPosition] = useState({
    x: 20,
    y: 20,
  })
  const [timestampSize, setTimestampSize] = useState({
    width: 300,
    fontSize: 14,
  })
  const [fontFamily, setFontFamily] = useState('Roboto')

  const handlePhotoUpload = (file) => {
    setPhoto(file)
  }

  const handleLocationChange = (data) => {
    setLocationData(data)
  }

  const handlePositionChange = (position) => {
    setTimestampPosition(position)
  }

  const handleSizeChange = (size) => {
    setTimestampSize(size)
  }

  const handleFontChange = (font) => {
    setFontFamily(font)
  }

  const handleDownload = async (canvasData) => {
    // This will be called from PhotoPreview with the canvas data
    const link = document.createElement('a')
    link.download = `photo-with-timestamp-${Date.now()}.png`
    link.href = canvasData
    link.style.display = 'none'
    document.body.appendChild(link)
    
    // Trigger download
    link.click()
    
    // Clean up after download completes
    setTimeout(() => {
      document.body.removeChild(link)
      // Revoke blob URL to free memory
      URL.revokeObjectURL(canvasData)
    }, 200)
  }

  const handleReset = () => {
    setPhoto(null)
    setLocationData({
      address: '',
      street: '',
      district: '',
      subDistrict: '',
      city: '',
      province: '',
      coordinates: { lat: '', lng: '' },
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 8),
    })
    setTimestampPosition({ x: 20, y: 20 })
    setTimestampSize({ width: 300, fontSize: 14 })
    setFontFamily('Roboto')
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>📸 Photo with Location Timestamp</h1>
        <p>Upload foto dan tambahkan timestamp lokasi yang dapat dipindahkan</p>
      </header>

      <div className="app-content">
        <div className="left-panel">
          <PhotoUploader onPhotoUpload={handlePhotoUpload} photo={photo} />
          <LocationForm
            locationData={locationData}
            onLocationChange={handleLocationChange}
            fontFamily={fontFamily}
            onFontChange={handleFontChange}
          />
        </div>

        <div className="right-panel">
          {photo ? (
            <PhotoPreview
              photo={photo}
              locationData={locationData}
              timestampPosition={timestampPosition}
              onPositionChange={handlePositionChange}
              timestampSize={timestampSize}
              onSizeChange={handleSizeChange}
              fontFamily={fontFamily}
              onDownload={handleDownload}
            />
          ) : (
            <div className="placeholder">
              <p>Upload foto untuk melihat preview</p>
            </div>
          )}
        </div>
      </div>

      {photo && (
        <div className="app-footer">
          <button onClick={handleReset} className="reset-btn">
            Reset Semua
          </button>
        </div>
      )}
    </div>
  )
}

export default App

