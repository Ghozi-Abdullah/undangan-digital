/**
 * Penyimpan RSVP & ucapan undangan ke Google Sheets.
 * Pasang di: Google Sheets > Extensions > Apps Script, lalu Deploy sebagai Web app.
 * Panduan lengkap ada di README.md.
 */
const SHEET_NAME = 'RSVP';
const HEADER = ['Waktu', 'Nama', 'Kehadiran', 'Jumlah', 'Ucapan', 'Nama di link', 'Kode tiket', 'Tampilkan'];
const COL_SHOW = 8;
const STATUS = ['Hadir', 'Tidak hadir', 'Masih ragu'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADER.length).setFontWeight('bold');
  }
  return sh;
}

// Bersihkan teks: batasi panjang, buang tanda < >, cegah rumus (= + - @)
function clip_(value, max) {
  let s = String(value == null ? '' : value).replace(/[<>]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// GET: daftar ucapan yang dicentang "Tampilkan", terbaru di atas
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const data = rows
    .filter((r) => r[1] && r[COL_SHOW - 1] !== false)
    .map((r) => ({
      waktu: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
      nama: String(r[1]),
      hadir: String(r[2]),
      jumlah: Number(r[3]) || 0,
      pesan: String(r[4] || ''),
    }))
    .reverse()
    .slice(0, 300);
  return json_({ ok: true, data: data });
}

// POST: simpan satu konfirmasi
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const nama = clip_(body.nama, 60);
    const hadir = STATUS.indexOf(body.hadir) >= 0 ? body.hadir : '';
    if (!nama || !hadir) return json_({ ok: false, error: 'Data belum lengkap' });
    const jumlah = hadir === 'Tidak hadir' ? 0 : Math.min(Math.max(parseInt(body.jumlah, 10) || 1, 1), 10);
    const sh = sheet_();
    const kode = hadir === 'Hadir' ? clip_(body.kode, 20) : '';
    sh.appendRow([new Date(), nama, hadir, jumlah, clip_(body.pesan, 500), clip_(body.tamu, 60), kode, true]);
    sh.getRange(sh.getLastRow(), COL_SHOW).insertCheckboxes();
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'Gagal menyimpan' });
  } finally {
    lock.releaseLock();
  }
}
