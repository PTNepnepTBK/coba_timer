# Countdown Timer Website

Website countdown timer dengan fitur lengkap untuk streaming dan OBS.

## Fitur

✅ Input menit dan detik (menit bisa kosong)
✅ Countdown otomatis dimulai saat Enter
✅ Bisa di-stop dan di-reset di tengah countdown
✅ Membuka tab baru otomatis untuk display countdown
✅ Play alarm sound ketika countdown selesai
✅ Cocok untuk ditampilkan di OBS
✅ Responsive dan clean design

## Cara Menggunakan

1. **Tambahkan File Suara**
   - Letakkan file audio bernama `alarm.mp3` di folder project ini
   - Atau ganti nama file di `countdown.html` sesuai file audio Anda

2. **Jalankan Website**
   - Buka file `index.html` di browser
   - Atau gunakan live server jika tersedia

3. **Gunakan Timer**
   - Masukkan menit dan/atau detik
   - Tekan Enter atau klik Start
   - Tab baru akan otomatis terbuka untuk menampilkan countdown
   - Gunakan tab baru tersebut untuk ditampilkan di OBS

4. **Setup di OBS**
   - Di OBS, tambahkan source "Browser"
   - Arahkan ke `countdown.html` (gunakan full path atau local server)
   - Set dimensi sesuai kebutuhan (misal: 1920x1080)
   - Countdown akan terlihat di stream Anda

## File yang Diperlukan

- `index.html` - Halaman kontrol utama
- `countdown.html` - Halaman display countdown (untuk OBS)
- `style.css` - Styling halaman kontrol
- `script.js` - Logic halaman kontrol
- `countdown.js` - Logic halaman countdown
- `alarm.mp3` - File audio alarm (Anda harus menyediakan)

## Tips

- Untuk OBS, gunakan halaman `countdown.html` sebagai Browser Source
- Gunakan Chroma Key di OBS jika ingin background transparan
- Tab countdown dan tab kontrol akan sinkron otomatis
- Alarm akan berbunyi 5 kali ketika countdown selesai

## Troubleshooting

**Suara tidak keluar?**
- Pastikan file `alarm.mp3` ada di folder project
- Pastikan browser mengizinkan autoplay audio
- Cek volume browser dan sistem

**Tab baru tidak terbuka?**
- Pastikan browser tidak memblokir popup
- Izinkan popup untuk website ini

**OBS tidak menampilkan countdown?**
- Gunakan file path lengkap (C:\path\to\countdown.html)
- Atau jalankan dengan local server dan gunakan URL (http://localhost:...)
