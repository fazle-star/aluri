# aluri

Telusuri kode Python selangkah demi selangkah. Paket ini memuat proyek yang bisa diedit dan hasil build yang bisa langsung diunggah. Semua perintah di bawah dijalankan dari folder `aluri` yang berisi `package.json`.

## Mulai di komputer sendiri

**Untuk mengedit** gunakan Node.js 22.12 atau lebih baru beserta npm. Instalasi pertama perlu internet. Buka folder proyek di VS Code, buka terminal, lalu jalankan

```sh
npm ci
npm run dev
```

Buka alamat lokal yang dicetak Vite. Setelah mengubah struktur komponen atau animasi, muat ulang halaman jika tampilan belum sesuai. Hentikan server dengan Ctrl+C.

**Untuk melihat paket yang sudah jadi** cukup gunakan salah satu perintah berikut jika Python tersedia. Cara ini tidak memerlukan npm.

```sh
# Windows
py -m http.server 8000 --bind 127.0.0.1 --directory dist

# macOS atau Linux
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Buka [aluri lokal](http://127.0.0.1:8000/). Gunakan server HTTP agar modul JavaScript, font dan berkas WebAssembly bisa dimuat. Membuka `index.html` dengan klik ganda tidak didukung.

## Coba satu program

1. Klik **Explore**. Ikuti tur atau pilih **Lewati tur**.
2. Buka **Edit Kode**, lalu ganti contoh dengan kode ini.

```python
def ganda(n):
    return n * 2

print(ganda(21))
```

3. Klik **Visualisasikan Kode**. Lanjutkan sampai pemanggilan fungsi dan lihat nilai lokal `n`. Output menjadi `42` saat `print` berjalan.
4. Gunakan **Kembali** atau geser timeline untuk melihat langkah sebelumnya. Buka **Riwayat** untuk mengedit kode yang sudah dijalankan.

## Hosting sendiri

Jika belum mengedit proyek, folder `dist/` sudah siap. Setelah ada perubahan, buat ulang dengan

```sh
npm run build
npm run preview
```

Uji URL yang ditampilkan sebelum mengunggah. Server preview hanya untuk pengujian lokal.

- **Hosting berkas statis atau cPanel** — unggah seluruh isi `dist/` ke direktori situs, misalnya `public_html/aluri/`. Pastikan `index.html`, `assets/`, `fonts/` dan `runtime/` berada pada tingkat yang sama. Gunakan alamat berakhiran garis miring jika dipasang di subfolder.
- **Hosting dengan build dari Git** — jadikan folder yang berisi `package.json` sebagai root proyek. Gunakan Node.js 22.12+ dengan perintah instalasi `npm ci`, perintah build `npm run build` dan direktori keluaran `dist`. Folder hasil build diabaikan Git karena bisa dibangun ulang. Sertakan `public/runtime/` saat mengunggah sumber.
- Aktifkan HTTPS. Sajikan `.wasm` sebagai `application/wasm`. Jika Python gagal dimuat, periksa apakah `runtime/pyodide.asm.wasm`, `runtime/python_stdlib.zip` dan `runtime/pyodide-lock.json` bisa diambil tanpa dialihkan ke HTML. Hosting harus mendukung ukuran berkas WASM sekitar 10 MB.
- Bila host memakai Content Security Policy ketat, verifikasi dukungan iframe sandbox, Worker berbasis blob dan WebAssembly. Periksa pesan konsol sebelum menyesuaikan kebijakan. Pertahankan isolasi iframe dan pembatasan jaringan pada mesin Python.
- Jalankan kembali contoh di atas di alamat akhir. Cek juga Panduan, logo, tombol Riwayat dan tampilan ponsel. Mengunggah paket tidak mengubah versi aluri di alamat sebelumnya.

## Riwayat dan privasi

Riwayat aktif secara default. Buka **Riwayat → Simpan riwayat** untuk mengatur penyimpanan. Gunakan **Hapus riwayat** lalu konfirmasi untuk menghapus daftar lama. Mematikan sakelar hanya menghentikan penambahan kode baru. Kode yang sedang terlihat di editor tetap ada sampai diganti atau halaman dimuat ulang.

- Aplikasi menyimpan hingga 18 kode unik terbaru, beserta label dan waktu, dalam `localStorage` dengan kunci `jejak.history`. Kode yang sama pindah ke urutan teratas. Draf yang belum dijalankan tidak disimpan otomatis.
- Preferensi ada di `aluri.history.enabled`. Tema, tur, kecepatan dan ukuran teks memakai kunci terpisah. Tombol hapus riwayat tidak mereset preferensi.
- Data berlaku per profil browser dan origin, yaitu gabungan protokol, host dan port. Tab dengan origin yang sama memakai penyimpanan yang sama. Dua subfolder di origin yang sama juga berbagi data jika kuncinya sama. Gunakan subdomain terpisah untuk membedakan dua instalasi.
- Pengunjung yang memakai browser atau profil berbeda memiliki riwayat sendiri. Pemilik situs tidak menerima daftar kode lewat aplikasi ini. Tidak ada login atau sinkronisasi lintas perangkat. Riwayat di alamat lama tidak tersalin saat situs pindah domain atau dijalankan di localhost.
- Kode tersimpan sebagai teks biasa. Hindari kata sandi, token dan data pribadi. Orang lain yang memakai profil browser yang sama dapat melihat riwayat. Untuk perangkat bersama, matikan penyimpanan sebelum menjalankan kode, hapus riwayat yang tak lagi dibutuhkan dan muat ulang halaman setelah selesai.
- Jika browser menolak penyimpanan atau kuota penuh, aplikasi memberi pemberitahuan dan dapat memakai memori halaman. Perubahan sementara dapat hilang begitu halaman dimuat ulang. Data juga dapat hilang jika data situs dibersihkan atau sesi privat berakhir.

Bacaan lebih lanjut ada di [MDN tentang localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).

## Peta proyek

| Lokasi | Fungsi |
| --- | --- |
| `index.html` dan `src/main.jsx` | Metadata HTML, pemuatan CSS dan pemasangan aplikasi React |
| `src/App.jsx` dan `src/components/` | Navbar, logo, intro, editor, Panduan, tur dan panel pilihan kode |
| `src/styles/` | CSS antarmuka, tema dan animasi. Tailwind CSS 4 memakai awalan `tw:` agar gaya lama tetap konsisten |
| `src/controller.jsx` | Pengendali editor, timeline, prediksi, perbandingan dan dialog |
| `src/intro.js` dan `src/guide.js` | Gerakan logo, animasi saat menggulir, navigasi dan tur |
| `src/history.js` | Penyimpanan lokal, sakelar, sinkronisasi antartab dan batas riwayat |
| `src/engine/trace.py` | Kode Python untuk melacak baris, cakupan variabel, output dan error |
| `src/engine/runner.js`, `frame.js`, `worker.js` | Penyiapan runtime dan eksekusi Python di browser |
| `src/data/examples.json` | Contoh dan rekaman langkah demo. Gunakan daftar langkah kosong untuk contoh baru yang harus dibuka di editor |
| `public/` | Runtime Pyodide, font lokal, ikon dan lisensi |
| `tests/` | Tes riwayat dengan Node dan tes mesin dengan Python |

React menyusun tampilan dan mengelola menu. Pengendali JavaScript memperbarui elemen secara langsung untuk penyorotan, timeline dan animasi. Pertahankan ID elemen ketika mengubah struktur, atau sesuaikan juga pengendalinya.

## Cara kerja dan batasan

- Python berjalan di browser melalui Pyodide 0.27.7 dan WebAssembly. Pengunjung tidak perlu memasang Python. Hosting hanya menyajikan berkas statis. Tidak diperlukan server Python, API key, atau database.
- Kode editor berjalan dalam Web Worker di iframe sandbox. Aplikasi tidak mengunggah kode, jawaban input, output, atau riwayat ke server. Gunakan mesin ini untuk pembelajaran. Hindari menjalankan `trace_code` langsung pada server yang menerima kode pengunjung.
- Mesin menyimpan cuplikan keadaan untuk setiap langkah. Tombol Kembali menampilkan cuplikan lama. Contoh berlabel Demo memakai langkah yang sudah direkam. Visualisasi dari editor memakai runtime Python sesungguhnya.
- Batas bawaan mencakup 18.000 karakter sumber, sekitar 600 langkah, 40 tingkat pemanggilan, 20 masukan, 16.000 karakter output dan batas waktu. Paket ini menyediakan pustaka standar bawaan Pyodide. Pemasangan paket tambahan dan akses jaringan dari kode pengguna tidak didukung.
- Saat `input()` membutuhkan jawaban, program dijalankan ulang dari awal dengan daftar jawaban sebelumnya. Kode acak atau berbasis waktu dapat memberi hasil berbeda. Batas waktu dan langkah tidak menjamin batas penggunaan memori. Hindari alokasi data besar.
- Aset Python berukuran sekitar 13 MB sebelum kompresi. Pemuatan pertama dapat lebih lama. Semua aset runtime diambil dari lokasi hosting aplikasi sendiri.

## Pengujian pengembang

Jalankan `npm test` untuk menguji perilaku penyimpanan. Tes Python berikut opsional dan memakai Python 3.12 dengan pustaka standar, tanpa paket pip tambahan. Hanya gunakan contoh yang kamu percayai untuk pengujian lokal.

```sh
python3 -m unittest discover -s tests -v
```

Pada Windows gunakan `py` sebagai pengganti `python3`. Perintah `npm run format` merapikan berkas web dengan Prettier. Edit sumber lalu jalankan build kembali setiap selesai mengubah proyek.

Informasi atribusi tersedia di `public/licenses/`, `public/fonts/`, `public/icons-LICENSE.txt` serta `public/runtime/NOTICE.txt`. Pertahankan berkas ini saat menerbitkan situs.

