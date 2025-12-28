import { useRef } from 'react'
import './PhotoUploader.css'

function PhotoUploader({ onPhotoUpload, photo }) {
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file && file.type.startsWith('image/')) {
      onPhotoUpload(file)
    } else {
      alert('Silakan pilih file gambar yang valid')
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      onPhotoUpload(file)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  return (
    <div className="photo-uploader">
      <h2>Upload Foto</h2>
      <div
        className="upload-area"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => fileInputRef.current?.click()}
      >
        {photo ? (
          <div className="upload-preview">
            <img
              src={URL.createObjectURL(photo)}
              alt="Preview"
              className="preview-image"
            />
            <p className="file-name">{photo.name}</p>
            <button
              className="change-photo-btn"
              onClick={(e) => {
                e.stopPropagation()
                fileInputRef.current?.click()
              }}
            >
              Ganti Foto
            </button>
          </div>
        ) : (
          <div className="upload-placeholder">
            <div className="upload-icon">📷</div>
            <p>Klik atau drag & drop foto di sini</p>
            <p className="upload-hint">Format: JPG, PNG, atau GIF</p>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  )
}

export default PhotoUploader

