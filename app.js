/* =========================================================
   Undangan Pernikahan — logika halaman
   - nama tamu dari link (?to=Nama Tamu, opsional &pax=2)
   - hitung mundur, kalender, peta
   - RSVP & ucapan: Google Sheets (bila sheetURL diisi) atau mode demo
   ========================================================= */
(() => {
  const C = window.UNDANGAN;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG = 'http://www.w3.org/2000/svg';
  document.documentElement.classList.add('js');

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const icon = (name, cls = '') => {
    const s = document.createElementNS(SVG, 'svg');
    s.setAttribute('class', `ic ${cls}`.trim());
    s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS(SVG, 'use');
    u.setAttribute('href', `#i-${name}`);
    s.append(u);
    return s;
  };
  const scene = () => {
    const s = document.createElementNS(SVG, 'svg');
    s.setAttribute('class', 'scene');
    s.setAttribute('viewBox', '0 0 400 300');
    s.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS(SVG, 'use');
    u.setAttribute('href', '#scene');
    s.append(u);
    return s;
  };
  const photo = (src, alt) => {
    const img = el('img');
    img.src = src; img.alt = alt || ''; img.loading = 'lazy'; img.decoding = 'async';
    return img;
  };

  /* ---------- Nama tamu dari link ---------- */
  const params = new URLSearchParams(location.search);
  const clean = (s, max) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  const guest = clean(params.get('to') || params.get('kepada'), 60);
  const pax = Math.min(Math.max(parseInt(params.get('pax'), 10) || 2, 1), 10);
  if (guest) {
    $$('.js-guest').forEach((n) => { n.textContent = guest; });
    document.title = `${guest}, Anda diundang · ${document.title}`;
  }

  /* ---------- Isi dari config ---------- */
  const order = C.urutan === 'wanita-pria' ? [C.wanita, C.pria] : [C.pria, C.wanita];
  const tz = C.zonaWaktu || 'Asia/Jakarta';
  const date = new Date(C.tanggalISO);
  const part = (opt) => date.toLocaleDateString('id-ID', { ...opt, timeZone: tz });
  const dd = part({ day: '2-digit' });
  const mm = part({ month: '2-digit' });
  const yyyy = part({ year: 'numeric' });

  $$('[data-nama="1"]').forEach((n) => { n.textContent = order[0].panggilan; });
  $$('[data-nama="2"]').forEach((n) => { n.textContent = order[1].panggilan; });
  $$('[data-mono="1"]').forEach((n) => { n.textContent = C.monogram[0]; });
  $$('[data-mono="2"]').forEach((n) => { n.textContent = C.monogram[1]; });
  $$('[data-tanggal]').forEach((n) => { n.textContent = C.tanggalTeks; });
  $$('[data-kota]').forEach((n) => { n.textContent = C.kota; });
  $('#catatan').textContent = C.catatan;

  // Foto asli (bila diisi) menggantikan ilustrasi laut.
  // Isi bisa berupa 'path.jpg' atau { src: 'path.jpg', posisi: '50% 30%' }
  const fotoImg = (v, alt, eager) => {
    if (!v) return null;
    const img = photo(typeof v === 'string' ? v : v.src, alt);
    if (v.posisi) img.style.objectPosition = v.posisi;
    if (eager) { img.loading = 'eager'; img.fetchPriority = 'high'; }
    return img;
  };
  $$('[data-foto]').forEach((box) => {
    const img = fotoImg(C.foto && C.foto[box.dataset.foto], '', box.hasAttribute('data-eager'));
    if (img) box.replaceChildren(img);
  });

  // Cap pos
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  $$('.postmark').forEach((box, i) => {
    const id = `pm-path-${i}`;
    const ring = `${C.kota} · Indonesia · `.toUpperCase();
    box.innerHTML = `<svg viewBox="0 0 200 120" aria-hidden="true">
      <defs><path id="${id}" d="M60 60 m-39 0 a39 39 0 1 1 78 0 a39 39 0 1 1 -78 0"/></defs>
      <g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="50" stroke-width="2"/><circle cx="60" cy="60" r="29" stroke-width="1.2"/>
      <path stroke-width="1.6" d="M116 36 q10 -6 20 0 t20 0 t20 0 t20 0M116 52 q10 -6 20 0 t20 0 t20 0 t20 0M116 68 q10 -6 20 0 t20 0 t20 0 t20 0M116 84 q10 -6 20 0 t20 0 t20 0 t20 0"/></g>
      <g fill="currentColor" font-family="Cormorant Garamond, Georgia, serif" font-weight="700">
        <text font-size="10.5" letter-spacing="1.5"><textPath href="#${id}" textLength="238" lengthAdjust="spacing">${esc(ring)}</textPath></text>
        <text x="60" y="57" font-size="14" text-anchor="middle" letter-spacing="1">${esc(`${dd} · ${mm}`)}</text>
        <text x="60" y="74" font-size="13" text-anchor="middle" letter-spacing="2">${esc(yyyy)}</text>
      </g></svg>`;
  });

  // Tiga kolom di pembuka: tanggal, akad, resepsi
  const trio = $('#trio');
  const startOf = (jam) => String(jam).split(/[–-]/)[0].trim();
  const zoneOf = (jam) => (String(jam).match(/\b(WIB|WITA|WIT)\b/) || [''])[0];
  const items = [
    { ic: 'cal', label: part({ weekday: 'long' }), value: `${dd}.${mm}.${yyyy}`, sub: 'Save the date' },
    ...C.acara.slice(0, 2).map((a) => ({ ic: a.ikon || 'rings', label: a.nama, value: startOf(a.jam), sub: zoneOf(a.jam) })),
  ];
  items.forEach((t) => {
    const li = el('li');
    li.append(icon(t.ic), el('span', 'trio__label', t.label), el('span', 'trio__value', t.value), el('span', 'trio__sub', t.sub));
    trio.append(li);
  });

  // Mempelai
  const couple = $('#couple');
  order.forEach((p, i) => {
    const card = el('article', 'person reveal');
    const pol = el('figure', 'polaroid');
    const box = el('div', 'polaroid__img');
    const latar = (C.foto && C.foto.mempelai) || [];
    if (p.foto) box.append(fotoImg(p.foto, p.lengkap));
    else if (latar[i]) box.append(fotoImg(latar[i], ''));
    else box.append(scene(), el('span', 'person__initial', p.panggilan[0]));
    pol.append(el('span', 'tape'), box, el('figcaption', '', p.panggilan));
    card.append(pol, el('h3', 'person__full', p.lengkap), el('p', 'person__info', p.keterangan));
    couple.append(card);
    if (i === 0) couple.append(el('p', 'couple__and reveal', '&'));
  });

  // Acara (kartu perangko)
  const events = $('#events');
  C.acara.forEach((a) => {
    const st = el('div', 'stamp event reveal');
    const inner = el('div', 'stamp__in');
    inner.append(icon(a.ikon || 'rings'), el('p', 'event__name', a.nama), el('p', 'event__date', C.tanggalTeks), el('p', 'event__time', a.jam));
    st.append(inner);
    events.append(st);
  });
  $('#venue-name').textContent = C.tempat.nama;
  $('#venue-addr').textContent = C.tempat.alamat;
  $('#venue-map').href = C.tempat.peta;

  // Rangkaian
  const prog = $('#program');
  C.rangkaian.forEach(([jam, nama, ic]) => {
    const li = el('li');
    li.append(icon(ic || 'shell'), el('b', '', jam), el('span', '', nama));
    prog.append(li);
  });

  // Dress code
  $('#dress-text').textContent = C.dresscode.teks;
  const sw = $('#swatches');
  C.dresscode.warna.forEach((w) => { const s = el('span'); s.style.background = w; s.title = w; sw.append(s); });

  // Kisah
  const tl = $('#timeline');
  C.kisah.forEach(([th, judul, isi]) => {
    const li = el('li', 'reveal');
    li.append(icon('shell', 'timeline__ic'), el('p', 'timeline__year', th), el('h3', 'timeline__title', judul), el('p', 'timeline__text', isi));
    tl.append(li);
  });

  // Galeri
  if (C.galeri && C.galeri.length) {
    $('#galeri').hidden = false;
    const g = $('#gallery');
    C.galeri.forEach((src, i) => {
      const f = el('figure', 'polaroid reveal');
      const img = photo(src, `Foto ${i + 1}`);
      img.addEventListener('click', () => window.open(src, '_blank', 'noopener'));
      f.append(img);
      g.append(f);
    });
  }

  // Hadiah
  $('#gift-text').textContent = C.hadiah.teks;
  const gc = $('#gift-cards');
  const giftCard = (title, lines, copyText, copyLabel, toastMsg, ic) => {
    const c = el('div', 'gift-card reveal');
    const st = el('div', 'stamp');
    const si = el('div', 'stamp__in');
    si.append(icon(ic));
    st.append(si);
    const btn = el('button', 'btn btn--line');
    btn.type = 'button';
    btn.append(icon('copy'), document.createTextNode(copyLabel));
    btn.addEventListener('click', () => copy(copyText, toastMsg));
    c.append(st, el('p', 'gift-card__bank', title), ...lines, btn);
    gc.append(c);
  };
  C.hadiah.rekening.forEach((r) => {
    giftCard(r.bank, [el('p', 'gift-card__no', r.nomor), el('p', 'gift-card__name', `a.n. ${r.atasNama}`)],
      r.nomor.replace(/\s/g, ''), 'Salin nomor', 'Nomor rekening disalin', 'shell');
  });
  if (C.hadiah.alamatKado) {
    giftCard('Kirim kado', [el('p', 'gift-card__name', C.hadiah.alamatKado)], C.hadiah.alamatKado, 'Salin alamat', 'Alamat disalin', 'gift');
  }
  $('#rsvp-deadline').textContent = C.batasRSVP;

  /* ---------- Buka undangan ---------- */
  $('#beranda').tabIndex = -1;
  $('#open-invite').addEventListener('click', () => {
    document.body.classList.add('is-open');
    document.body.classList.remove('is-locked');
    window.scrollTo(0, 0);
    setTimeout(() => $('#beranda').focus({ preventScroll: true }), 900);
  });

  /* ---------- Hitung mundur ---------- */
  const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  const tick = () => {
    let t = Math.max(0, date - Date.now()) / 1000;
    const d = Math.floor(t / 86400); t -= d * 86400;
    const h = Math.floor(t / 3600); t -= h * 3600;
    const m = Math.floor(t / 60);
    const s = Math.floor(t - m * 60);
    cd.d.textContent = d; cd.h.textContent = h; cd.m.textContent = m; cd.s.textContent = s;
  };
  tick(); setInterval(tick, 1000);

  /* ---------- Simpan ke Google Calendar ---------- */
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = new Date(date.getTime() + 6 * 3600 * 1000);
  const cal = new URL('https://calendar.google.com/calendar/render');
  cal.searchParams.set('action', 'TEMPLATE');
  cal.searchParams.set('text', `Pernikahan ${order[0].panggilan} & ${order[1].panggilan}`);
  cal.searchParams.set('dates', `${fmt(date)}/${fmt(end)}`);
  cal.searchParams.set('location', `${C.tempat.nama}, ${C.tempat.alamat}`);
  cal.searchParams.set('details', C.acara.map((a) => `${a.nama}: ${a.jam}`).join('\n'));
  $('#calendar').href = cal.toString();

  /* ---------- Salin & toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch {
      const ta = el('textarea'); ta.value = text; document.body.append(ta); ta.select();
      try { document.execCommand('copy'); toast(msg); } catch { toast(text); }
      ta.remove();
    }
  }

  /* =========================================================
     RSVP & UCAPAN
     ========================================================= */
  const LS_KEY = `undangan.ucapan.${C.monogram.join('')}`;
  const SAMPLE = [
    { nama: 'Sekar Ayu', hadir: 'Hadir', pesan: `Selamat ${order[0].panggilan} & ${order[1].panggilan}! Semoga menjadi keluarga yang sakinah, penuh tawa, dan selalu saling menguatkan.`, waktu: '2026-12-20T09:12:00+07:00' },
    { nama: 'Bagas Wicaksono', hadir: 'Hadir', pesan: 'Sampai jumpa di Uluwatu! Bahagia selalu untuk kalian berdua.', waktu: '2026-12-19T19:40:00+07:00' },
    { nama: 'Keluarga Pak Hartono', hadir: 'Tidak hadir', pesan: 'Mohon maaf belum bisa hadir. Doa terbaik kami untuk kedua mempelai dan keluarga.', waktu: '2026-12-18T15:05:00+07:00' },
    { nama: 'Nadia & Rafi', hadir: 'Masih ragu', pesan: 'Semoga lancar sampai hari H ya. Kami usahakan datang!', waktu: '2026-12-17T21:30:00+07:00' },
  ];
  const useSheet = !!C.sheetURL;

  const readLocal = () => { try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; } };
  const writeLocal = (arr) => { try { localStorage.setItem(LS_KEY, JSON.stringify(arr)); } catch {} };

  async function loadWishes() {
    if (useSheet) {
      const res = await fetch(C.sheetURL, { cache: 'no-store' });
      const json = await res.json();
      if (!json.ok) throw new Error('gagal');
      return json.data;
    }
    return [...readLocal(), ...SAMPLE];
  }
  async function sendWish(entry) {
    if (useSheet) {
      // text/plain supaya tidak memicu preflight CORS di Apps Script
      const res = await fetch(C.sheetURL, { method: 'POST', body: JSON.stringify(entry) });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || 'gagal');
      return;
    }
    writeLocal([{ ...entry, waktu: new Date().toISOString() }, ...readLocal()]);
  }

  const ago = (iso) => {
    const t = new Date(iso);
    if (isNaN(t)) return '';
    const s = (Date.now() - t) / 1000;
    if (s < 60) return 'baru saja';
    if (s < 3600) return `${Math.floor(s / 60)} menit lalu`;
    if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
    if (s < 86400 * 30) return `${Math.floor(s / 86400)} hari lalu`;
    return t.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const list = $('#wish-list');
  const more = $('#wish-more');
  const PAGE = 6;
  let all = [];
  let shown = PAGE;

  function renderWishes() {
    const stats = { Hadir: 0, 'Tidak hadir': 0, 'Masih ragu': 0 };
    all.forEach((w) => { if (w.hadir in stats) stats[w.hadir] += 1; });
    const st = $('#wish-stats');
    st.textContent = '';
    Object.entries(stats).forEach(([k, v]) => {
      const d = el('div'); d.append(el('b', '', v), el('span', '', k)); st.append(d);
    });

    list.textContent = '';
    const withMsg = all.filter((w) => w.pesan);
    if (!withMsg.length) list.append(el('li', 'wishes__empty', 'Belum ada ucapan. Jadilah yang pertama!'));
    withMsg.slice(0, shown).forEach((w) => {
      const li = el('li', 'wish');
      const head = el('div', 'wish__head');
      const tagCls = w.hadir === 'Tidak hadir' ? ' wish__tag--no' : w.hadir === 'Masih ragu' ? ' wish__tag--maybe' : '';
      head.append(el('span', 'wish__name', w.nama), el('span', `wish__tag${tagCls}`, w.hadir));
      li.append(head, el('p', 'wish__msg', w.pesan), el('p', 'wish__time', ago(w.waktu)));
      list.append(li);
    });
    more.hidden = withMsg.length <= shown;
  }
  more.addEventListener('click', () => { shown += PAGE; renderWishes(); });

  async function refresh() {
    try { all = await loadWishes(); }
    catch {
      all = [];
      list.replaceChildren(el('li', 'wishes__empty', 'Ucapan belum bisa dimuat. Coba muat ulang halaman.'));
      return;
    }
    renderWishes();
  }
  refresh();

  // Form
  const form = $('#rsvp-form');
  const msg = $('#form-msg');
  const nameIn = $('#f-nama');
  const paxSel = $('#f-jumlah');
  if (guest) nameIn.value = guest;
  for (let i = 1; i <= pax; i++) {
    const o = el('option', '', `${i} orang`); o.value = i; paxSel.append(o);
  }
  const paxField = $('#pax-field');
  const syncPax = () => {
    const v = (form.querySelector('input[name="hadir"]:checked') || {}).value;
    paxField.hidden = v === 'Tidak hadir';
  };
  $$('input[name="hadir"]', form).forEach((r) => r.addEventListener('change', syncPax));

  const setMsg = (t, type) => { msg.textContent = t; msg.className = `form-msg${type ? ` is-${type}` : ''}`; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nama = clean(nameIn.value, 60);
    const hadir = (form.querySelector('input[name="hadir"]:checked') || {}).value;
    const pesan = String($('#f-pesan').value || '').replace(/[<>]/g, '').trim().slice(0, 500);
    if (!nama) { setMsg('Tulis nama Anda terlebih dahulu.', 'error'); nameIn.focus(); return; }
    if (!hadir) { setMsg('Pilih status kehadiran Anda.', 'error'); form.querySelector('input[name="hadir"]').focus(); return; }
    const entry = { nama, hadir, jumlah: hadir === 'Tidak hadir' ? 0 : Number(paxSel.value || 1), pesan, tamu: guest || '' };

    const btn = $('#f-submit');
    btn.disabled = true; btn.textContent = 'Mengirim…';
    setMsg('');
    try {
      await sendWish(entry);
      setMsg(hadir === 'Tidak hadir' ? 'Terima kasih atas doa dan ucapannya.' : 'Terima kasih! Konfirmasi Anda sudah kami terima.', 'ok');
      $('#f-pesan').value = '';
      shown = PAGE;
      await refresh();
    } catch {
      setMsg('Gagal mengirim. Periksa koneksi internet lalu coba lagi.', 'error');
    } finally {
      btn.disabled = false; btn.textContent = 'Kirim Konfirmasi';
    }
  });

  /* ---------- Muncul saat scroll ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    $$('.reveal').forEach((n) => io.observe(n));
  } else {
    $$('.reveal').forEach((n) => n.classList.add('is-in'));
  }

  /* ---------- Navigasi bawah: tandai bagian yang dibaca ---------- */
  const dockLinks = $$('.dock a');
  const targets = dockLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        dockLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${en.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach((t) => spy.observe(t));
  }
})();
