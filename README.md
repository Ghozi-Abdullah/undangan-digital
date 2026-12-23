# Undangan Digital · Tema Laut

Undangan pernikahan online bertema pantai: kertas krem, biru laut pudar, polaroid, perangko, dan cap pos. Setiap tamu menerima link dengan namanya sendiri, lalu bisa mengisi konfirmasi kehadiran dan menulis ucapan untuk kedua mempelai.

Contoh di repo ini memakai data fiktif (Alfi & Cheryn, Uluwatu, Bali).

## Fitur

- **Nama tamu di link.** `?to=Nama Tamu` tampil di sampul. `&pax=4` membatasi pilihan jumlah tamu.
- **RSVP & ucapan.** Status hadir, jumlah orang, dan ucapan tersimpan di Google Sheets. Mempelai bisa menyembunyikan ucapan dari Sheets.
- **Pembuat link tamu** (`tamu.html`). Tulis daftar nama, lalu kirim lewat WhatsApp atau unduh CSV.
- **Hitung mundur, simpan ke Google Calendar, dan tombol peta lokasi.**
- **Hadiah digital.** Nomor rekening dan alamat kado, dengan tombol salin.
- **Responsif.**
  - HP: satu kolom penuh. Posisi miring dan layar pendek juga sudah disesuaikan.
  - Tablet: kolom di tengah dengan latar motif laut.
  - Laptop/monitor: panel pemandangan di kiri, undangan di kanan.
- **Tanpa framework.** HTML, CSS, dan JavaScript biasa. Ilustrasi berupa SVG, jadi tetap ringan tanpa foto.

## Mengubah isi undangan

Semua teks ada di **`config.js`**:

- nama dan orang tua mempelai
- tanggal dan zona waktu (WIB / WITA / WIT)
- acara, lokasi, dan link Google Maps
- rangkaian acara, dress code, dan kisah
- rekening, batas RSVP, dan `sheetURL`

### Memakai foto asli

1. Simpan foto di `assets/foto/`.
2. Isi di `config.js`:

```js
foto: { sampul: 'assets/foto/sampul.jpg', lokasi: 'assets/foto/lokasi.jpg' },
pria:   { ..., foto: 'assets/foto/alfi.jpg' },
wanita: { ..., foto: 'assets/foto/cheryn.jpg' },
galeri: ['assets/foto/1.jpg', 'assets/foto/2.jpg'],
```

Bila kosong, undangan memakai ilustrasi laut.

## Menyimpan RSVP ke Google Sheets

1. Buat Google Sheets baru, lalu buka **Extensions > Apps Script**.
2. Hapus isi editor. Tempel seluruh isi `apps-script/Code.gs`, lalu simpan.
3. Klik **Deploy > New deployment**, lalu pilih jenis **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Klik **Deploy** dan izinkan akses. Salin URL yang berakhiran `/exec`.
5. Tempel URL itu ke `sheetURL` di `config.js`.

Setiap konfirmasi masuk sebagai satu baris di sheet **RSVP**. Untuk menyembunyikan sebuah ucapan dari undangan, hapus centang di kolom **Tampilkan**.

Selama `sheetURL` kosong, undangan berjalan dalam **mode demo**: ucapan hanya tersimpan di browser pengunjung.

## Mengirim undangan

1. Buka `https://<username>.github.io/undangan-digital/tamu.html`.
2. Tulis tamu satu per baris. Contohnya:

```
Bapak Ahmad & Keluarga | 081234567890 | 4
Ibu Sri Wahyuningsih | 085711223344
Sekar Ayu
```

3. Klik **Kirim WhatsApp** di tiap nama. Pesan dan link pribadinya sudah terisi.

Nomor yang diawali 0 otomatis diubah ke format 62. Daftar tamu hanya tersimpan di browser Anda.

## Publikasi dengan GitHub Pages

Buka **Settings > Pages**. Pilih **Deploy from a branch**, branch **main**, folder **/ (root)**. Undangan akan tersedia di `https://<username>.github.io/undangan-digital/`.

## Struktur

```
index.html        halaman undangan
style.css         tampilan dan semua ukuran layar
app.js            nama tamu, hitung mundur, RSVP, ucapan
config.js         isi undangan
tamu.html/js      pembuat link tamu
apps-script/      kode Google Apps Script untuk Sheets
assets/           ikon dan foto
```
