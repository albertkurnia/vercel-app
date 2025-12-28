import { useState, useEffect, useRef } from 'react'
import { loadGoogleMapsScript } from '../utils/googleMaps'
import './LocationForm.css'

function LocationForm({ locationData, onLocationChange, fontFamily, onFontChange }) {
  const [formData, setFormData] = useState(locationData)
  const autocompleteInputRef = useRef(null)
  const autocompleteRef = useRef(null)

  useEffect(() => {
    setFormData(locationData)
  }, [locationData])

  useEffect(() => {
    const initAutocomplete = async () => {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
      
      if (!apiKey) {
        console.warn('Google Maps API key tidak ditemukan. Silakan set VITE_GOOGLE_MAPS_API_KEY di .env')
        return
      }

      try {
        await loadGoogleMapsScript(apiKey)
        
        if (autocompleteInputRef.current && window.google && window.google.maps) {
          if (!autocompleteRef.current) {
            autocompleteRef.current = new window.google.maps.places.Autocomplete(
              autocompleteInputRef.current,
              {
                types: ['geocode'],
                componentRestrictions: { country: 'id' },
              }
            )

            autocompleteRef.current.addListener('place_changed', () => {
              const place = autocompleteRef.current.getPlace()
              
              if (place.geometry) {
                const lat = place.geometry.location.lat()
                const lng = place.geometry.location.lng()
                
                // Parse address components
                let street = ''
                let district = ''
                let subDistrict = ''
                let city = ''
                let province = ''

                place.address_components.forEach((component) => {
                  const types = component.types
                  
                  if (types.includes('street_number') || types.includes('route')) {
                    street = component.long_name + (street ? ' ' + street : '')
                  }
                  if (types.includes('sublocality') || types.includes('sublocality_level_1')) {
                    district = component.long_name
                  }
                  if (types.includes('administrative_area_level_3')) {
                    subDistrict = component.long_name
                  }
                  if (types.includes('administrative_area_level_2')) {
                    city = component.long_name
                  }
                  if (types.includes('administrative_area_level_1')) {
                    province = component.long_name
                  }
                })

                setFormData((prevData) => {
                  const newData = {
                    ...prevData,
                    coordinates: {
                      lat: lat.toString(),
                      lng: lng.toString(),
                    },
                    street: street || prevData.street,
                    district: district || prevData.district,
                    subDistrict: subDistrict || prevData.subDistrict,
                    city: city || prevData.city,
                    province: province || prevData.province,
                  }
                  
                  onLocationChange(newData)
                  return newData
                })
              }
            })
          }
        }
      } catch (error) {
        console.error('Error loading Google Maps:', error)
      }
    }

    initAutocomplete()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleInputChange = (field, value) => {
    const newData = { ...formData, [field]: value }
    setFormData(newData)
    onLocationChange(newData)
  }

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
    const seconds = timeParts[2] || (timeParts[2] === '' ? '00' : dateObj.getSeconds().toString().padStart(2, '0'))
    return `${dayName}, ${day} ${month} ${year} ${hours}:${minutes}:${seconds}`
  }

  const getCoordinatesText = () => {
    if (formData.coordinates.lat && formData.coordinates.lng) {
      return `${formData.coordinates.lat}, ${formData.coordinates.lng}`
    }
    return ''
  }

  return (
    <div className="location-form">
      <h2>Informasi Lokasi & Waktu</h2>

      <div className="form-group">
        <label>Pilih Font</label>
        <select
          value={fontFamily}
          onChange={(e) => onFontChange(e.target.value)}
          className="font-select"
        >
          <option value="Roboto">Roboto</option>
          <option value="Open Sans">Open Sans</option>
          <option value="Lato">Lato</option>
          <option value="Montserrat">Montserrat</option>
          <option value="Poppins">Poppins</option>
          <option value="Inter">Inter</option>
          <option value="Raleway">Raleway</option>
          <option value="Source Sans Pro">Source Sans Pro</option>
          <option value="Nunito">Nunito</option>
          <option value="Playfair Display">Playfair Display</option>
        </select>
        <small className="input-hint">Pilih font untuk timestamp</small>
      </div>

      <div className="form-group">
        <label>Tanggal</label>
        <input
          type="date"
          value={formData.date}
          onChange={(e) => handleInputChange('date', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Waktu (HH:MM:SS)</label>
        <input
          type="time"
          value={formData.time}
          onChange={(e) => handleInputChange('time', e.target.value)}
          step="1"
        />
        <small className="input-hint">Format: Jam:Menit:Detik</small>
      </div>

      <div className="form-group">
        <label>Koordinat (Input Manual)</label>
        <div className="coordinates-input-group">
          <div className="coordinate-input">
            <label className="coordinate-label">Latitude</label>
            <input
              type="text"
              placeholder="Contoh: -6.2088"
              value={formData.coordinates.lat}
              onChange={(e) => {
                const newData = {
                  ...formData,
                  coordinates: { ...formData.coordinates, lat: e.target.value },
                }
                setFormData(newData)
                onLocationChange(newData)
              }}
            />
          </div>
          <div className="coordinate-input">
            <label className="coordinate-label">Longitude</label>
            <input
              type="text"
              placeholder="Contoh: 106.8456"
              value={formData.coordinates.lng}
              onChange={(e) => {
                const newData = {
                  ...formData,
                  coordinates: { ...formData.coordinates, lng: e.target.value },
                }
                setFormData(newData)
                onLocationChange(newData)
              }}
            />
          </div>
        </div>
        <div className="coordinates-display">
          {getCoordinatesText() || 'Masukkan koordinat manual'}
        </div>
      </div>

      <div className="form-group">
        <label>Alamat Lengkap</label>
        <input
          type="text"
          placeholder="Contoh: No. 2 Jalan Empu Tantular"
          value={formData.street}
          onChange={(e) => handleInputChange('street', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Kelurahan/Desa</label>
        <input
          type="text"
          placeholder="Contoh: Bandarharjo"
          value={formData.district}
          onChange={(e) => handleInputChange('district', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Kecamatan</label>
        <input
          type="text"
          placeholder="Contoh: Kecamatan Semarang Utara"
          value={formData.subDistrict}
          onChange={(e) => handleInputChange('subDistrict', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Kota/Kabupaten</label>
        <input
          type="text"
          placeholder="Contoh: Kota Semarang"
          value={formData.city}
          onChange={(e) => handleInputChange('city', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Provinsi</label>
        <input
          type="text"
          placeholder="Contoh: Jawa Tengah"
          value={formData.province}
          onChange={(e) => handleInputChange('province', e.target.value)}
        />
      </div>

      <div className="preview-timestamp">
        <h3>Preview Timestamp:</h3>
        <div className="timestamp-preview" style={{ fontFamily: fontFamily }}>
          {formatDateTime(formData.date, formData.time) || 'Masukkan tanggal & waktu'}
          <br />
          {formData.street && `${formData.street}`}
          {formData.district && <><br />{formData.district}</>}
          {formData.subDistrict && <><br />{formData.subDistrict}</>}
          {formData.city && <><br />{formData.city}</>}
          {formData.province && <><br />{formData.province}</>}
          {getCoordinatesText() && (
            <>
              <br />
              <span className="coordinates-text">{getCoordinatesText()}</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default LocationForm
