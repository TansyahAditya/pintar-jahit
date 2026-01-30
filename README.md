# PintarJahit - AI Assistant for Garment Industry

![PintarJahit Demo](https://img.shields.io/badge/Status-Live-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue)

**PintarJahit** adalah platform asisten virtual berbasis AI untuk ekosistem konfeksi dan garmen Indonesia. Aplikasi ini membantu pemilik konfeksi, penjahit, dan desainer fashion dalam mengelola produksi dengan lebih efisien.

## ✨ Fitur Utama

### 🤖 Chat AI
- Konsultasi AI seputar industri garmen
- Hitung kebutuhan bahan kain (consumption)
- Generate Lembar Perintah Kerja (LPK) digital
- Panduan teknis menjahit
- Input suara (voice-to-text)

### 📋 Manajemen Tugas
- Smart Card Tasks dengan status visual
- Progress tracking real-time
- Statistik pending, proses, dan selesai

### 🧵 Katalog Kain
- Database jenis kain dengan gambar
- Filter berdasarkan kategori
- Informasi lengkap (GSM, lebar, harga)

### 📦 Manajemen Pesanan
- Tracking status pesanan
- Timeline deadline
- Riwayat order

## 🚀 Demo

Buka aplikasi: [Live Demo](https://tansyahaditya.github.io/pintar-jahit/)

## 🛠️ Teknologi

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **AI**: OpenAI GPT-4 / Google Gemini API
- **Design**: Modern Dark Theme, Glassmorphism

## 📦 Instalasi

1. Clone repository:
```bash
git clone https://github.com/TansyahAditya/pintar-jahit.git
cd pintar-jahit
```

2. Jalankan server lokal:
```bash
python -m http.server 3000
```

3. Buka browser: `http://localhost:3000`

## ⚙️ Konfigurasi API

Aplikasi ini mendukung 3 mode:

| Mode | Deskripsi | Biaya |
|------|-----------|-------|
| **Demo** | Respons simulasi | Gratis |
| **Google Gemini** | AI gratis dari Google | Gratis* |
| **OpenAI GPT-4** | AI premium | Berbayar |

### Cara Aktivasi:
1. Klik ⚙️ Settings di sidebar
2. Pilih provider AI
3. Masukkan API Key (jika diperlukan)
4. Klik Simpan

**Dapatkan API Key Gratis:**
- Google Gemini: [aistudio.google.com](https://aistudio.google.com/app/apikey)
- OpenAI: [platform.openai.com](https://platform.openai.com/api-keys)

## 📁 Struktur Folder

```
pintar-jahit/
├── index.html      # Halaman utama
├── styles.css      # Styling & animasi
├── app.js          # Logic aplikasi
├── images/         # Gambar kain
└── README.md
```

## 👨‍💻 Kontributor

- **Tansyah Aditya** - Developer

## 📄 Lisensi

MIT License - Bebas digunakan untuk keperluan pribadi dan komersial.

---

Made with ❤️ for Indonesian Garment Industry
