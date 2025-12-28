# Photo with Location Timestamp

Aplikasi web untuk menambahkan timestamp lokasi pada foto dengan fitur drag & drop untuk memindahkan posisi timestamp.

## Fitur

- ✅ Upload foto (drag & drop atau klik)
- ✅ Pilih lokasi via Google Maps Places Autocomplete (koordinat otomatis terisi)
- ✅ Timestamp overlay tanpa background (transparent dengan text shadow)
- ✅ Icon lokasi (thumbnail) yang dapat dipindahkan (draggable)
- ✅ Preview real-time
- ✅ Font Roboto

## Teknologi

- React 18
- Vite
- react-draggable
- Google Maps Places API
- CSS3

## Setup Google Maps API Key

1. Dapatkan API key dari [Google Cloud Console](https://console.cloud.google.com/)
2. Aktifkan **Places API** dan **Maps JavaScript API**
3. Buat file `.env` di root project:
   ```
   VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
   ```
4. Untuk Vercel, tambahkan environment variable `VITE_GOOGLE_MAPS_API_KEY` di dashboard Vercel

## Instalasi

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build untuk Production

```bash
npm run build
```

## Deploy ke Vercel

### Cara 1: Via Vercel Dashboard (Recommended)

1. **Push code ke GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Import project di Vercel**
   - Buka [vercel.com](https://vercel.com)
   - Klik "New Project"
   - Import repository dari GitHub
   - Vercel akan otomatis detect Vite framework

3. **Tambahkan Environment Variable**
   - Di Vercel project settings, buka "Environment Variables"
   - Tambahkan: `VITE_GOOGLE_MAPS_API_KEY` = `your_google_maps_api_key`
   - Pilih environment: Production, Preview, Development (atau semua)

4. **Deploy**
   - Klik "Deploy"
   - Tunggu proses build selesai
   - Aplikasi akan live di URL yang diberikan Vercel

### Cara 2: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login ke Vercel
vercel login

# Deploy (dari root project)
cd photo-with-location
vercel

# Set environment variable
vercel env add VITE_GOOGLE_MAPS_API_KEY

# Deploy ke production
vercel --prod
```

### Catatan Penting

- ✅ Aplikasi sudah Vercel-ready dengan konfigurasi lengkap
- ✅ `vercel.json` sudah dikonfigurasi dengan benar
- ✅ Build command dan output directory sudah sesuai
- ✅ SPA routing sudah dikonfigurasi (rewrites untuk semua route ke index.html)
- ⚠️ **Jangan lupa set environment variable `VITE_GOOGLE_MAPS_API_KEY` di Vercel dashboard**

## Cara Menggunakan

1. Upload foto dengan klik area upload atau drag & drop
2. Isi informasi lokasi dan waktu:
   - Tanggal dan waktu (dengan detik)
   - **Pilih lokasi via Google Maps**: Ketik alamat atau nama tempat, koordinat akan otomatis terisi
   - Edit manual alamat lengkap jika perlu (jalan, kelurahan, kecamatan, kota, provinsi)
3. Drag timestamp overlay pada preview untuk memindahkan posisinya
4. Drag icon lokasi (pin merah) untuk memindahkan posisinya
5. Gunakan "Reset Semua" untuk memulai dari awal

## Catatan

- Format timestamp mengikuti contoh: "21 Okt 2022 12.49.51"
- Timestamp dan icon lokasi dapat dipindahkan dengan drag & drop pada preview
- Timestamp tidak memiliki background, hanya text dengan shadow untuk visibility
- Koordinat otomatis terisi saat memilih lokasi via Google Maps

