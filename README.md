<p align="center">
  <img src="public/favicon.svg" width="84" height="84" alt="">
</p>

<h1 align="center">aluri</h1>

<p align="center">
  <strong>Ikuti alur kode, pahami setiap langkah.</strong><br>
  Visualisasi Python interaktif di browser, dalam bahasa Indonesia.
</p>

<p align="center">
  <a href="https://aluri.web.id/"><strong>Buka aluri</strong></a> ·
  <a href="https://aluri.web.id/panduan/">Panduan</a> ·
  <a href="#coba-demo">Coba demo</a> ·
  <a href="#jelajahi-fitur">Jelajahi fitur</a> ·
  <a href="#riwayat-dan-privasi">Riwayat dan privasi</a> ·
  <a href="#di-balik-aluri">Di balik aluri</a>
</p>

---

## Kalau `x = 5`, kok keluar `15`?

```python
def mesin(angka):
    print(angka)

x = 5
mesin(x + 10)
mesin(x)
```

Fungsi `mesin` dipanggil dua kali. Panggilan pertama mencetak `15`. **Menurutmu, panggilan kedua mencetak berapa?**

<details>
<summary><strong>Buka jawaban dan ikuti alurnya</strong></summary>

Panggilan kedua mencetak **5**. Ekspresi `x + 10` menghasilkan nilai baru untuk parameter `angka`. Nilai `x` sendiri tetap `5`.

| Langkah demo | Yang terjadi | Output sejauh ini |
| :--- | :--- | :--- |
| 02 | Python menyimpan `x = 5`. | Kosong |
| 03 | Python menghitung `x + 10`. | Kosong |
| 04 | Di dalam `mesin`, parameter `angka` menerima `15`. | Kosong |
| 05 | `print(angka)` mencetak nilai pertama. | `15` |
| 06 | Fungsi selesai. Variabel lokal `angka` hilang dari tabel. | `15` |
| 07–09 | `mesin(x)` menerima `5`, lalu mencetaknya di baris baru. | `15` lalu `5` |

Coba ubah `mesin(x + 10)` menjadi dua baris berikut.

```python
x = x + 10
mesin(x)
```

Pertahankan `mesin(x)` di baris terakhir. Kali ini kedua panggilan mencetak `15` karena hasil penjumlahan disimpan kembali ke `x`.

</details>

## Coba demo

1. Pilih **Explore**, lalu buka **Contoh → Fungsi dan parameter**.
2. Tekan **Lanjut** sampai **Langkah 04**. Sorotan berpindah dari baris 5 ke baris 1. Di tabel, `x` berada di lingkup **Global** dan `angka` berada di dalam **mesin()**.
3. Perhatikan **Output**. Tekan **Lanjut** sekali, lalu **Kembali**. Nilai `15` sudah ada di tabel pada kedua langkah. Di Output, angka itu baru muncul saat `print(angka)` berjalan.

> **Mau menguji tebakanmu?** Aktifkan **Mode Prediksi** sebelum menekan **Lanjut**. aluri akan berhenti sebelum `print()` menampilkan hasil baru. Masukkan tebakanmu dan pilih **Cek Jawaban**.

### Eksperimen di editor

Pilih **Edit Kode**, tempel program berikut, lalu klik **Visualisasikan Kode**.

```python
def ganda(n):
    return n * 2

print(ganda(21))
```

Ikuti sorotan sampai masuk ke `ganda`. Di sana, `n` bernilai `21`. Setelah fungsi mengembalikan `42`, Python melanjutkan ke `print` dan menampilkan hasilnya.

## Jelajahi fitur

| Yang ingin kamu tahu | Coba di aluri |
| :--- | :--- |
| Kenapa baris yang sama disorot lagi? | Buka **Contoh → Perulangan**, lalu geser penanda di garis waktu. Setiap iterasi punya langkah sendiri. |
| Kenapa satu cabang dilewati? | Buka **Percabangan** dan lihat hasil pengujian kondisi. |
| Variabel ini milik fungsi yang mana? | Baca kolom **Scope** untuk melihat di mana variabel tersedia. **Call Stack** menunjukkan urutan fungsi yang masih aktif. |
| Di mana dua program mulai berbeda? | Pilih **Pengaturan → Bandingkan Kode** untuk menelusuri dua versi berdampingan pada nomor langkah yang sama. |
| Apa yang terjadi sebelum program gagal? | Buka **Contoh → Telusuri error**. Dari baris yang gagal, mundur untuk memeriksa nilai sebelumnya. |

Menu **Contoh** berisi delapan program. Coba **Rekursi** untuk melihat fungsi memanggil dirinya sendiri, atau **Input pengguna** untuk memasukkan jawaban saat program berjalan. Buka **Panduan** untuk melihat cara membaca setiap panel.

### Pintasan keyboard

| Tombol | Fungsi |
| :--- | :--- |
| <kbd>←</kbd> / <kbd>→</kbd> | Mundur atau maju satu langkah |
| <kbd>Spasi</kbd> | Putar atau jeda penelusuran |
| <kbd>Ctrl</kbd> + <kbd>Enter</kbd> atau <kbd>⌘</kbd> + <kbd>Enter</kbd> | Jalankan kode saat mengedit |

Saat kursor berada di editor, tombol panah dan spasi tetap berfungsi untuk mengetik.

## Riwayat dan privasi

aluri menyimpan hingga **18 program unik terbaru** di profil browser yang kamu pakai. Riwayat aktif secara bawaan. Kode yang sama kembali ke urutan teratas. Draf yang belum dijalankan tidak disimpan otomatis.

- **Hentikan penyimpanan** dengan mematikan **Riwayat → Simpan riwayat**. Daftar lama tetap ada.
- **Bersihkan daftar** lewat **Riwayat → Hapus riwayat**, lalu konfirmasi. Kode di editor tetap terlihat sampai diganti atau halaman dimuat ulang.
- **Di komputer bersama**, matikan penyimpanan sebelum menjalankan kode. Hapus riwayat yang sudah tidak diperlukan dan muat ulang halaman setelah selesai. Siapa pun yang memakai profil browser itu bisa membaca kode yang tersimpan sebagai teks biasa.

Hindari memasukkan kata sandi, token, atau data pribadi. Eksekusi Python, hint lokal, prediksi, dan riwayat berlangsung di browser; riwayat tidak disinkronkan antarperangkat. Fitur **Tanya aluri (AI)** bersifat opsional: setelah pengguna menekan tombol kirim dengan persetujuan, pertanyaan dan cakupan kode serta data langkah yang ditampilkan dikirim ke Cloudflare Workers AI. Riwayat dan seluruh input/output eksekusi tidak otomatis dikirim. Cloudflare Turnstile melakukan verifikasi anti-bot; counter kuota menyimpan tanggal dan pengenal jaringan yang di-hash, bukan kode atau jawaban. Lihat [Privasi Cloudflare](https://www.cloudflare.com/privacypolicy/). Jawaban AI dapat keliru; jika fitur AI atau kuota tidak tersedia, gunakan hint lokal.

<details>
<summary><strong>Di mana data disimpan?</strong></summary>

aluri menggunakan [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage). Kunci `jejak.history` berisi kode, label, dan waktu. Kunci `aluri.history.enabled` menyimpan pilihan untuk mengaktifkan riwayat. Menghapus riwayat mempertahankan pilihan tema, tur, kecepatan, dan ukuran teks.

Tab dan subfolder dengan protokol, nama host, dan port yang sama berbagi penyimpanan dalam satu profil browser. Jika salah satu dari ketiganya berubah atau kamu berganti profil, daftar lama tidak ikut berpindah.

Jika penyimpanan diblokir atau penuh, aluri memberi tahu pengguna dan dapat menyimpan perubahan sementara di memori halaman. Perubahan itu bisa hilang saat halaman dimuat ulang. Membersihkan data situs atau mengakhiri sesi privat juga dapat menghapus riwayat.

</details>

## Di balik aluri

**React** menyusun tampilan dan menu. **Vite** mengemas aplikasi. **JavaScript** mengatur sorotan kode, garis waktu, dan animasi. **Pyodide** menjalankan Python di browser melalui WebAssembly.

Contoh berlabel **Demo** memakai rekaman langkah yang sudah disiapkan. Kode dari editor dijalankan langsung. Setiap langkah menyimpan keadaan program saat itu, termasuk variabel dan output. Saat kamu menekan **Kembali**, aluri membuka kembali keadaan tersebut tanpa menjalankan ulang program.

<details>
<summary><strong>Mesin Python dan batas eksekusi</strong></summary>

Python berjalan melalui Pyodide 0.27.7 dalam Web Worker di iframe dengan sandbox. Aset runtime lokal berukuran sekitar 13 MB sebelum kompresi, sehingga pemuatan pertama bisa memakan waktu lebih lama.

| Sumber daya | Batas bawaan |
| :--- | ---: |
| Karakter kode | 18.000 |
| Langkah penelusuran | sekitar 600 |
| Panggilan bertingkat | 40 |
| Jawaban `input()` | 20 |
| Karakter output | 16.000 |

Ada batas waktu eksekusi. Batas waktu dan jumlah langkah tidak membatasi penggunaan memori secara menyeluruh. Hindari alokasi data besar. Pustaka standar yang tersedia mengikuti paket Pyodide. Pemasangan paket tambahan dan akses jaringan dari kode pengguna tidak didukung.

Saat program meminta `input()`, aluri menjalankannya kembali dari awal dengan jawaban yang sudah diberikan. Kode yang memakai angka acak atau waktu saat ini bisa menghasilkan nilai berbeda.

</details>

<details>
<summary><strong>Peta proyek</strong></summary>

| Lokasi | Isi |
| :--- | :--- |
| `index.html` dan `src/main.jsx` | Metadata, pemuatan CSS, dan titik masuk React |
| `src/App.jsx` dan `src/components/` | Navigasi, logo, intro, editor, panduan, tur, dan menu |
| `src/styles/` | Tampilan, tema, dan animasi. Tailwind CSS 4 memakai awalan `tw:` |
| `src/controller.jsx` | Kontrol editor, garis waktu, prediksi, perbandingan, dan dialog |
| `src/intro.js` dan `src/guide.js` | Gerakan logo, animasi saat menggulir, navigasi, dan tur |
| `src/history.js` | Riwayat lokal, preferensi, dan pembaruan antartab |
| `src/engine/trace.py` | Pelacakan baris, variabel, output, dan error |
| `src/engine/runner.js`, `frame.js`, `worker.js` | Penyiapan dan eksekusi Python di browser |
| `src/data/examples.json` | Program contoh dan rekaman langkah demo |
| `public/` | Runtime Pyodide, font, ikon, dan lisensi |
| `tests/` | Pengujian riwayat dan mesin Python |

Pengendali JavaScript memakai ID elemen untuk menyorot baris dan memperbarui tampilan. Jika ID berubah, sesuaikan juga pengendalinya. Gunakan daftar langkah kosong untuk contoh yang ingin langsung dibuka di editor.

</details>

<details>
<summary><strong>Pengujian dan atribusi</strong></summary>

Jalankan `npm test` untuk memeriksa riwayat. Pengujian mesin memakai Python 3.12 dan pustaka standar. Gunakan contoh tepercaya saat menguji mesin secara langsung.

```sh
python3 -m unittest discover -s tests -v
```

Di Windows, ganti `python3` dengan `py`. Perintah `npm run format` merapikan kode antarmuka dengan Prettier.

Lisensi dan atribusi tersedia di `public/licenses/`, `public/fonts/`, `public/icons-LICENSE.txt`, dan `public/runtime/NOTICE.txt`.

</details>
