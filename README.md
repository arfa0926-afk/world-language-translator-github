# World Language Translator

Website penerjemah berbasis HTML, CSS, dan JavaScript. Bisa di-host dengan GitHub Pages.

## Cara memasang di GitHub

1. Buat repository baru di GitHub, misalnya `world-language-translator`.
2. Upload `index.html`, `style.css`, dan `script.js` ke halaman utama repository.
3. Buka **Settings → Pages**.
4. Pada bagian Build and deployment, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu tekan **Save**.
6. Tunggu GitHub Pages menerbitkan alamat website.

## API dan dukungan bahasa

Aplikasi menggunakan API yang kompatibel dengan LibreTranslate. Daftar bahasa dimuat dari endpoint `/languages`, dan terjemahan dikirim ke endpoint `/translate`.

Alamat server awal yang dicoba: `https://translate.argosopentech.com`. Jika tidak bisa digunakan, buka **Pengaturan layanan terjemahan** di website dan masukkan alamat instance LibreTranslate lain yang masih aktif. Beberapa server memerlukan API key.

**Penting:**
- Tidak ada layanan yang benar-benar mendukung seluruh bahasa di dunia.
- Daftar bahasa bergantung pada model yang tersedia di server.
- Bahasa daerah seperti Bali/Jawa mungkin tidak tersedia pada server yang dipakai.
- Server publik bisa lambat, membatasi permintaan, atau berhenti sewaktu-waktu.
- Jangan memasukkan API key rahasia/berbayar ke repository publik. Website statis mengirim key dari browser sehingga pengunjung dapat melihatnya.

Dokumentasi API: https://docs.libretranslate.com/guides/api_usage/
