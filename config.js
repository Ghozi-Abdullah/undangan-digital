/* =========================================================
   PENGATURAN UNDANGAN
   Ubah semua isi undangan di file ini saja.
   ========================================================= */
window.UNDANGAN = {
  // Nama panggilan (tampil besar) dan nama lengkap
  // tentang: tampil di balik polaroid saat diketuk. instagram: tanpa @, kosongkan bila tidak ingin ditampilkan.
  pria: {
    panggilan: 'Alfi', lengkap: 'Alfi Ramadhan',
    keterangan: 'Putra kedua dari Bapak Agus Santoso & Ibu Ratna Dewi',
    tentang: 'Penyuka laut, kopi tubruk, dan foto senja di tepi tebing.',
    instagram: '', foto: '',
  },
  wanita: {
    panggilan: 'Cheryn', lengkap: 'Cheryn Anastasya',
    keterangan: 'Putri pertama dari Bapak Hendra Wijaya & Ibu Sri Lestari',
    tentang: 'Pecinta pantai, buku, dan perjalanan kapal antarpulau.',
    instagram: '', foto: '',
  },
  urutan: 'pria-wanita',           // 'pria-wanita' atau 'wanita-pria'
  monogram: ['A', 'C'],

  // Tanggal & jam mulai (untuk hitung mundur dan kalender).
  // Bali memakai WITA (+08:00). WIB = +07:00, WIT = +09:00.
  tanggalISO: '2027-04-17T15:00:00+08:00',
  zonaWaktu: 'Asia/Makassar',
  tanggalTeks: 'Sabtu, 17 April 2027',
  kota: 'Uluwatu, Bali',

  // Foto pemandangan. Kosongkan untuk memakai ilustrasi laut.
  // Isi dengan 'assets/foto/nama.jpg' atau { src: '...', posisi: '50% 30%' } untuk mengatur bagian yang tampil.
  foto: {
    sampul:   { src: 'assets/foto/pura-tebing.webp', posisi: '50% 42%' },   // polaroid di sampul
    perangko: { src: 'assets/foto/laut-tebing.webp', posisi: '88% 72%' },   // perangko kecil di sampul
    pembuka:  { src: 'assets/foto/laut-tebing.webp', posisi: '50% 0%' },    // latar halaman pembuka
    samping:  { src: 'assets/foto/pura-tebing.webp', posisi: '50% 50%' },   // panel kiri di laptop/monitor
    lokasi:   { src: 'assets/foto/laut-tebing.webp', posisi: '50% 66%' },   // bingkai oval di detail acara
    kanan:    { src: 'assets/foto/laut-tebing.webp', posisi: '50% 80%' },   // panel kanan di laptop/monitor
    latar:    { src: 'assets/foto/laut-blur.webp' },                        // latar buram di tablet (sisi kiri-kanan)
    latarHitung: { src: 'assets/foto/pura-tebing.webp', posisi: '50% 2%' },  // latar "Save the date"
    latarKisah:  { src: 'assets/foto/laut-tebing.webp', posisi: '50% 84%' }, // latar "Our Story"
    penutup:  { src: 'assets/foto/pura-tebing.webp', posisi: '50% 8%' },    // foto di bagian penutup
    mempelai: [                                                            // latar polaroid mempelai
      { src: 'assets/foto/laut-tebing.webp', posisi: '50% 64%' },
      { src: 'assets/foto/pura-tebing.webp', posisi: '50% 6%' },
    ],
  },

  catatan: 'Ada kisah cinta yang tertulis di bintang. Kisah kami tertulis di tepi laut.',

  acara: [
    { nama: 'Akad Nikah', jam: '15.00 – 16.00 WITA', ikon: 'rings' },
    { nama: 'Resepsi',    jam: '17.30 – 21.00 WITA', ikon: 'dinner' },
  ],
  tempat: {
    nama: 'Samudra Cliff Garden',
    alamat: 'Jl. Pantai Suluban, Pecatu, Kuta Selatan, Badung, Bali',
    peta: 'https://www.google.com/maps/search/?api=1&query=Pecatu%2C+Uluwatu%2C+Bali',
    cariPeta: 'Pecatu, Uluwatu, Bali',   // kata kunci untuk peta & petunjuk arah
  },

  // [jam, acara, ikon] — ikon: rings, sun, dinner, music, camera, shell
  rangkaian: [
    ['15.00', 'Akad nikah', 'rings'],
    ['16.30', 'Sunset & foto bersama', 'sun'],
    ['17.30', 'Resepsi & makan malam', 'dinner'],
    ['19.30', 'Musik akustik di tepi laut', 'music'],
  ],

  dresscode: {
    teks: 'Nuansa pantai: biru laut, pasir, dan putih. Pilih alas kaki yang nyaman untuk rumput dan pasir.',
    warna: ['#2C3E5E', '#7F9CBB', '#BFD0E0', '#E8DCC8', '#FFFFFF'],
  },

  kisah: [
    ['2019', 'Pertama bertemu', 'Di perjalanan kapal menuju Nusa Penida, kami berbagi bangku dan satu bungkus kacang.'],
    ['2023', 'Lamaran', 'Alfi datang bersama keluarganya. Sederhana, hangat, dan penuh tawa.'],
    ['2027', 'Hari bahagia', 'Kami memulai babak baru di tepi laut, dan ingin merayakannya bersama Anda.'],
  ],

  // Kosongkan daftar ini bila tidak ingin menampilkan galeri.
  // Contoh: galeri: ['assets/foto/1.jpg', 'assets/foto/2.jpg'],
  galeri: [],

  hadiah: {
    teks: 'Doa restu Anda adalah hadiah terindah bagi kami. Bila ingin memberi tanda kasih, dapat melalui:',
    rekening: [
      { bank: 'Bank Contoh', nomor: '1234 5678 90', atasNama: 'Cheryn Anastasya' },
    ],
    alamatKado: 'Jl. Contoh Bahari No. 7, Denpasar, Bali 80361',
  },

  batasRSVP: '3 April 2027',

  // Pilihan ucapan yang bisa diketuk tamu
  ucapanCepat: [
    'Selamat menempuh hidup baru!',
    'Barakallahu lakuma wa baraka alaikuma wa jama\'a bainakuma fi khair.',
    'Semoga sakinah, mawaddah, warahmah.',
    'Bahagia selalu, sampai jumpa di Uluwatu!',
  ],

  // Suara: true = suara ombak lembut saat undangan dibuka (tamu bisa mematikannya).
  // Isi musik dengan 'assets/musik.mp3' untuk memutar lagu sendiri.
  suaraOmbak: true,
  musik: '',

  // Isi dengan URL Web App Google Apps Script (lihat README) agar RSVP & ucapan
  // tersimpan di Google Sheets. Bila kosong, undangan berjalan dalam mode demo
  // dan ucapan hanya tersimpan di browser masing-masing.
  sheetURL: '',
};
