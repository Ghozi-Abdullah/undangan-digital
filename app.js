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

  // Mempelai: polaroid yang bisa dibalik
  const couple = $('#couple');
  const hint = el('p', 'flip-hint reveal');
  hint.append(icon('flip'), document.createTextNode('Ketuk foto untuk mengenal mereka'));
  couple.before(hint);
  order.forEach((p, i) => {
    const card = el('article', 'person reveal');
    const flip = el('div', 'flip');
    const inner = el('div', 'flip__inner');
    const pol = el('figure', 'polaroid flip__front');
    const box = el('div', 'polaroid__img');
    const latar = (C.foto && C.foto.mempelai) || [];
    if (p.foto) box.append(fotoImg(p.foto, p.lengkap));
    else if (latar[i]) box.append(fotoImg(latar[i], ''));
    else box.append(scene(), el('span', 'person__initial', p.panggilan[0]));
    pol.append(el('span', 'tape'), box, el('figcaption', '', p.panggilan));

    const back = el('div', 'flip__back');
    back.setAttribute('aria-hidden', 'true');
    back.append(el('p', 'flip__name', p.panggilan), el('p', 'flip__text', p.tentang || p.keterangan));
    const ig = String(p.instagram || '').replace(/^@/, '').replace(/[^\w.]/g, '');
    if (ig) {
      const a = el('a', 'flip__ig', `@${ig}`);
      a.href = `https://instagram.com/${ig}`; a.target = '_blank'; a.rel = 'noopener';
      back.append(a);
    }
    back.append(el('p', 'flip__small', 'Ketuk untuk kembali'));
    inner.append(pol, back);

    const btn = el('button', 'flip__btn');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Balik foto ${p.panggilan}`);
    btn.setAttribute('aria-pressed', 'false');
    btn.append(icon('flip'));
    flip.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const on = flip.classList.toggle('is-flipped');
      btn.setAttribute('aria-pressed', String(on));
      back.setAttribute('aria-hidden', String(!on));
    });
    flip.append(inner, btn);
    card.append(flip, el('h3', 'person__full', p.lengkap), el('p', 'person__info', p.keterangan));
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
  const cariPeta = C.tempat.cariPeta || `${C.tempat.nama}, ${C.tempat.alamat}`;
  $('#venue-map').href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(cariPeta)}`;
  const mapBox = $('#map');
  const mapBtn = $('#map-toggle');
  mapBtn.addEventListener('click', () => {
    const open = mapBox.hidden;
    if (open && !mapBox.firstChild) {
      const f = el('iframe');
      f.src = `https://www.google.com/maps?q=${encodeURIComponent(cariPeta)}&z=15&output=embed`;
      f.title = `Peta ${C.tempat.nama}`;
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      mapBox.append(f);
    }
    mapBox.hidden = !open;
    mapBtn.setAttribute('aria-expanded', String(open));
    mapBtn.querySelector('span').textContent = open ? 'Tutup Peta' : 'Lihat Peta';
  });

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

      f.append(img);
      g.append(f);
    });
  }

  // Hadiah
  $('#gift-text').textContent = C.hadiah.teks;
  const gc = $('#gift-cards');
  const wax = () => {
    const w = el('span', 'wax');
    w.append(el('i', '', C.monogram[0]), el('i', '', C.monogram[1]));
    return w;
  };
  const giftCard = (title, lines, copyText, copyLabel, toastMsg, ic) => {
    const wrap = el('div', 'gift-env reveal');
    const env = el('button', 'env');
    env.type = 'button';
    env.setAttribute('aria-expanded', 'false');
    env.setAttribute('aria-label', `Buka amplop: ${title}`);
    const label = el('span', 'env__label');
    label.append(el('b', '', title), document.createTextNode('Ketuk untuk membuka'));
    env.append(el('span', 'env__back'), el('span', 'env__flap'), el('span', 'env__pocket'), wax(), label);
    const c = el('div', 'gift-card');
    const st = el('div', 'stamp');
    const si = el('div', 'stamp__in');
    si.append(icon(ic));
    st.append(si);
    const btn = el('button', 'btn btn--line');
    btn.type = 'button';
    btn.append(icon('copy'), document.createTextNode(copyLabel));
    btn.addEventListener('click', () => copy(copyText, toastMsg));
    c.append(st, el('p', 'gift-card__bank', title), ...lines, btn);
    env.addEventListener('click', () => {
      wrap.classList.add('is-open');
      env.setAttribute('aria-expanded', 'true');
      setTimeout(() => btn.focus({ preventScroll: true }), reduce ? 0 : 1000);
    });
    wrap.append(env, c);
    gc.append(wrap);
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
  const ht = $('.hero__title');
  const word = ht.textContent.trim();
  ht.setAttribute('aria-label', word);
  ht.textContent = '';
  [...word].forEach((ch, i) => {
    const sp = el('span', '', ch);
    sp.style.setProperty('--i', i);
    sp.setAttribute('aria-hidden', 'true');
    ht.append(sp);
  });
  $('#open-invite').addEventListener('click', () => {
    if (document.body.classList.contains('is-opening')) return;
    document.body.classList.add('is-opening');
    if (navigator.vibrate) navigator.vibrate(15);
    sound.start();
    setTimeout(() => {
      document.body.classList.add('is-open');
      document.body.classList.remove('is-locked');
      window.scrollTo(0, 0);
      const sb = $('#sound');
      if (sb) sb.hidden = false;
      placePill();
      onScroll();
    }, reduce ? 0 : 300);
    setTimeout(() => $('#beranda').focus({ preventScroll: true }), reduce ? 50 : 1800);
  });

  /* ---------- Penanda navigasi bawah ---------- */
  const pill = $('.dock__pill');
  function placePill() {
    const a = $('.dock a.is-active');
    if (!a || !pill) return;
    pill.style.setProperty('--x', `${a.offsetLeft}px`);
    pill.style.setProperty('--w', `${a.offsetWidth}px`);
  }

  /* ---------- Efek saat menggulir: perahu, foto pembuka, garis kisah ---------- */
  const heroBox = $('#beranda');
  const heroScene = $('.hero__scene');
  const voyage = $('.voyage');
  const boat = $('.voyage__boat');
  const tlWrap = $('.timeline-wrap');
  const tlFill = $('.timeline__fill');
  let tlItems = [];
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const vh = innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const prog = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      boat.style.transform = `translateX(${(prog * Math.max(0, voyage.clientWidth - 30)).toFixed(1)}px)`;
      if (!reduce) {
        const hb = heroBox.getBoundingClientRect();
        if (hb.bottom > 0) heroScene.style.transform = `translate3d(0, ${(-hb.top * 0.3).toFixed(1)}px, 0)`;
      }
      if (!tlItems.length) tlItems = $$('#timeline li');
      const r = tlWrap.getBoundingClientRect();
      const line = vh * 0.62;
      tlFill.style.setProperty('--fill', Math.min(1, Math.max(0, (line - r.top) / r.height)).toFixed(3));
      tlItems.forEach((li) => li.classList.toggle('is-reached', li.getBoundingClientRect().top + 12 < line));
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------- Suara ombak (dibuat langsung di browser) atau musik ---------- */
  const sound = (() => {
    const btn = $('#sound');
    const KEY = 'undangan.suara';
    let ctx, master, timer, audio;
    let playing = false;
    const wanted = () => { try { return sessionStorage.getItem(KEY) !== 'off'; } catch { return true; } };
    const remember = (on) => { try { sessionStorage.setItem(KEY, on ? 'on' : 'off'); } catch {} };
    const label = () => {
      btn.setAttribute('aria-pressed', String(playing));
      const what = C.musik ? 'musik' : 'suara ombak';
      btn.setAttribute('aria-label', playing ? `Matikan ${what}` : `Nyalakan ${what}`);
    };
    function noise(sec, brown) {
      const len = Math.floor(ctx.sampleRate * sec);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } else d[i] = w;
        }
        // sambungan loop dihaluskan supaya tidak terdengar klik
        const fade = Math.floor(ctx.sampleRate * 0.25);
        for (let i = 0; i < fade; i++) { const k = i / fade; d[i] = d[i] * k + d[len - fade + i] * (1 - k); }
      }
      return buf;
    }
    function buildOcean() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      const rumble = ctx.createBufferSource(); rumble.buffer = noise(9, true); rumble.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400; lp.Q.value = 0.3;
      const swell = ctx.createGain(); swell.gain.value = 0.3;
      rumble.connect(lp); lp.connect(swell); swell.connect(master);
      const hiss = ctx.createBufferSource(); hiss.buffer = noise(5, false); hiss.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.3;
      const foam = ctx.createGain(); foam.gain.value = 0.0001;
      hiss.connect(bp); bp.connect(foam); foam.connect(master);
      rumble.start(); hiss.start();
      const wave = () => {
        const t = ctx.currentTime;
        const dur = 5.5 + Math.random() * 4;
        const peak = 0.7 + Math.random() * 0.3;
        [[swell.gain, peak, 0.22], [lp.frequency, 850 + Math.random() * 350, 380]].forEach(([prm, hi, lo]) => {
          prm.cancelScheduledValues(t);
          prm.setValueAtTime(prm.value, t);
          prm.linearRampToValueAtTime(hi, t + dur * 0.42);
          prm.linearRampToValueAtTime(lo, t + dur);
        });
        foam.gain.cancelScheduledValues(t);
        foam.gain.setValueAtTime(0.0001, t);
        foam.gain.setValueAtTime(0.0001, t + dur * 0.36);
        foam.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.04, t + dur * 0.5);
        foam.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.96);
        timer = setTimeout(wave, dur * 970);
      };
      wave();
      return true;
    }
    function play() {
      if (C.musik) {
        if (!audio) { audio = new Audio(C.musik); audio.loop = true; audio.volume = 0.6; }
        audio.play().catch(() => { playing = false; label(); });
      } else {
        if (!ctx && !buildOcean()) { btn.hidden = true; return; }
        ctx.resume();
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(0.55, t + 2.5);
      }
      playing = true;
      label();
    }
    function stop() {
      if (audio) audio.pause();
      if (ctx) {
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(0, t + 0.6);
        setTimeout(() => { if (!playing) ctx.suspend(); }, 700);
      }
      playing = false;
      label();
    }
    btn.addEventListener('click', () => { if (playing) { stop(); remember(false); } else { play(); remember(true); } });
    document.addEventListener('visibilitychange', () => {
      if (!playing) return;
      if (document.hidden) { if (audio) audio.pause(); if (ctx) ctx.suspend(); }
      else { if (audio) audio.play().catch(() => {}); if (ctx) ctx.resume(); }
    });
    return {
      start() {
        if (C.suaraOmbak === false && !C.musik) { btn.remove(); return; }
        if (wanted()) play(); else label();
      },
    };
  })();

  /* ---------- Hitung mundur ---------- */
  const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  const tick = () => {
    let t = Math.max(0, date - Date.now()) / 1000;
    const d = Math.floor(t / 86400); t -= d * 86400;
    const h = Math.floor(t / 3600); t -= h * 3600;
    const m = Math.floor(t / 60);
    const s = Math.floor(t - m * 60);
    [[cd.d, d], [cd.h, h], [cd.m, m], [cd.s, s]].forEach(([node, v]) => {
      const txt = String(v);
      if (node.textContent === txt) return;
      node.textContent = txt;
      if (!reduce && document.body.classList.contains('is-open')) {
        node.classList.remove('tick');
        void node.offsetWidth;
        node.classList.add('tick');
      }
    });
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
  $('#cal-google').href = cal.toString();
  const icsText = (v) => String(v).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
  const title = `Pernikahan ${order[0].panggilan} & ${order[1].panggilan}`;
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Undangan Digital//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${fmt(date)}-${C.monogram.join('')}@undangan-digital`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(date)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${icsText(title)}`,
    `LOCATION:${icsText(`${C.tempat.nama}, ${C.tempat.alamat}`)}`,
    `DESCRIPTION:${icsText(C.acara.map((a) => `${a.nama}: ${a.jam}`).join('\n'))}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(`Besok: ${title}`)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  $('#cal-ics').href = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
  const calBtn = $('#calendar');
  const calPop = $('#cal-pop');
  const setCal = (open) => { calPop.hidden = !open; calBtn.setAttribute('aria-expanded', String(open)); };
  calBtn.addEventListener('click', (e) => { e.stopPropagation(); setCal(calPop.hidden); });
  calPop.addEventListener('click', () => setCal(false));
  document.addEventListener('click', (e) => { if (!calPop.hidden && !e.target.closest('.cal-menu')) setCal(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !calPop.hidden) { setCal(false); calBtn.focus(); } });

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
  let justSent = null;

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
      if (justSent && w.nama === justSent.nama && w.pesan === justSent.pesan) { li.classList.add('is-new'); justSent = null; }
      const initials = String(w.nama).split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
      const body = el('div', 'wish__body');
      const head = el('div', 'wish__head');
      const tagCls = w.hadir === 'Tidak hadir' ? ' wish__tag--no' : w.hadir === 'Masih ragu' ? ' wish__tag--maybe' : '';
      head.append(el('span', 'wish__name', w.nama), el('span', `wish__tag${tagCls}`, w.hadir));
      body.append(head, el('p', 'wish__msg', w.pesan), el('p', 'wish__time', ago(w.waktu)));
      li.append(el('span', 'wish__avatar', initials || '?'), body);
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

  const pesanIn = $('#f-pesan');
  const count = $('#f-count');
  const updCount = () => {
    const n = pesanIn.value.length;
    count.textContent = `${n}/500`;
    count.classList.toggle('is-near', n > 450);
  };
  pesanIn.addEventListener('input', updCount);
  const chips = $('#chips');
  (C.ucapanCepat || []).forEach((t) => {
    const b = el('button', 'chip', t);
    b.type = 'button';
    b.addEventListener('click', () => {
      const cur = pesanIn.value.trim();
      pesanIn.value = `${cur ? `${cur} ` : ''}${t}`.slice(0, 500);
      updCount();
      pesanIn.focus();
    });
    chips.append(b);
  });
  if (!chips.childElementCount) chips.hidden = true;

  function burst(from) {
    if (reduce) return;
    const r = from.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const box = el('div', 'burst');
    const colors = ['#7F9CBB', '#B7C8D9', '#E8DCC8', '#2C3E5E', '#F2C6B4', '#FFFFFF', '#5F82C4'];
    for (let i = 0; i < 40; i++) {
      const pt = el('i');
      const a = Math.random() * Math.PI * 2;
      const v = 80 + Math.random() * 180;
      pt.style.cssText = `left:${cx}px;top:${cy}px;--c:${colors[i % colors.length]};`
        + `--x:${(Math.cos(a) * v).toFixed(0)}px;--y:${(Math.sin(a) * v * 0.7 + 60 + Math.random() * 120).toFixed(0)}px;`
        + `--r:${(Math.random() * 600 - 300).toFixed(0)}deg;--s:${(6 + Math.random() * 7).toFixed(0)}px;`
        + `--br:${Math.random() < 0.4 ? '2px' : '50%'};--d:${(1.1 + Math.random() * 0.8).toFixed(2)}s`;
      box.append(pt);
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 2300);
  }

  /* ---------- Tiket masuk dengan kode QR ---------- */
  const TICKET_KEY = `undangan.tiket.${C.monogram.join('')}`;
  const names = `${order[0].panggilan} & ${order[1].panggilan}`;
  const makeCode = (seed) => {
    let h = 2166136261;
    for (const ch of seed) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    h >>>= 0;
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 5; i++) { out += A[h % 32]; h = Math.floor(h / 32); }
    return `${C.monogram.join('')}-${out}`;
  };
  let qrReady;
  const loadQR = () => qrReady || (qrReady = new Promise((ok, fail) => {
    if (window.qrcode) { ok(window.qrcode); return; }
    const sc = el('script');
    sc.src = 'vendor/qrcode.min.js';
    sc.onload = () => ok(window.qrcode);
    sc.onerror = fail;
    document.head.append(sc);
  }));
  const qrText = (t) => `UNDANGAN ${names}\nNama: ${t.nama}\nJumlah: ${t.jumlah} orang\nKode: ${t.kode}\n${C.tanggalTeks}`;
  function drawQR(qrcode, canvas, text, x0 = 0, y0 = 0, size = canvas.width) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const q = qrcode(0, 'M');
    q.addData(text, 'Byte');
    q.make();
    const n = q.getModuleCount();
    const cell = Math.floor(size / (n + 4));
    const off = Math.floor((size - cell * n) / 2);
    const g = canvas.getContext('2d');
    g.fillStyle = '#FFFFFF';
    g.fillRect(x0, y0, size, size);
    g.fillStyle = '#2C3E5E';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(x0 + off + c * cell, y0 + off + r * cell, cell, cell);
  }
  const acaraJam = (i) => (C.acara[i] ? C.acara[i].jam.split(/[–-]/)[0].trim() + (zoneOf(C.acara[i].jam) ? ` ${zoneOf(C.acara[i].jam)}` : '') : '-');

  async function showTicket(t) {
    const box = $('#ticket');
    box.textContent = '';
    const card = el('div', 'ticket__card');
    const head = el('div', 'ticket__head');
    head.append(el('p', 'eyebrow', 'Boarding pass · Wedding'), el('b', 'ticket__names', names), icon('boat'));
    const grid = el('dl', 'ticket__grid');
    const row = (k, v, wide) => { const d = el('div', wide ? 'is-wide' : ''); d.append(el('dt', '', k), el('dd', '', v)); grid.append(d); };
    row('Nama tamu', t.nama, true);
    row('Jumlah', `${t.jumlah} orang`);
    row('Tanggal', `${dd}.${mm}.${yyyy}`);
    row(C.acara[0] ? C.acara[0].nama : 'Acara', acaraJam(0));
    row(C.acara[1] ? C.acara[1].nama : 'Resepsi', acaraJam(1));
    row('Lokasi', `${C.tempat.nama}, ${C.kota}`, true);
    const stub = el('div', 'ticket__stub');
    const cv = el('canvas');
    cv.width = 336; cv.height = 336;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', `Kode QR tiket ${t.kode}`);
    stub.append(cv, el('p', 'ticket__code', t.kode));
    card.append(head, grid, stub);
    const dl = el('button', 'btn btn--solid');
    dl.type = 'button';
    dl.append(icon('download'), document.createTextNode('Simpan Tiket'));
    dl.addEventListener('click', () => saveTicket(t).catch(() => toast('Tiket belum bisa disimpan')));
    box.append(card, el('p', 'ticket__note', 'Tunjukkan tiket ini kepada penerima tamu saat tiba di lokasi.'), dl);
    box.hidden = false;
    try { drawQR(await loadQR(), cv, qrText(t)); } catch { stub.firstChild.remove(); }
  }

  function spaced(g, text, x, y, gap) {
    let cx = x;
    for (const ch of text) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + gap; }
  }
  async function saveTicket(t) {
    const qrcode = await loadQR();
    try { await Promise.all([document.fonts.load('110px "Mrs Saint Delafield"'), document.fonts.load('700 40px "Cormorant Garamond"'), document.fonts.load('italic 500 28px "Cormorant Garamond"')]); } catch {}
    const W = 900, H = 1500;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const serif = '"Cormorant Garamond", Georgia, serif';
    g.fillStyle = '#F4EFE7'; g.fillRect(0, 0, W, H);
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.save(); g.shadowColor = 'rgba(20,30,50,.18)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
    rr(50, 50, W - 100, H - 100, 36); g.fillStyle = '#FFFDF9'; g.fill(); g.restore();
    g.save(); rr(50, 50, W - 100, H - 100, 36); g.clip();
    g.fillStyle = '#2C3E5E'; g.fillRect(50, 50, W - 100, 330); g.restore();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `700 22px ${serif}`;
    spaced(g, 'BOARDING PASS · WEDDING', 100, 130, 5);
    g.fillStyle = '#FFFFFF'; g.font = '110px "Mrs Saint Delafield", cursive';
    g.fillText(names, 96, 265);
    g.fillStyle = '#DCE6EF'; g.font = `600 28px ${serif}`;
    spaced(g, `${C.tanggalTeks.toUpperCase()} · ${C.kota.toUpperCase()}`, 100, 335, 3);
    const field = (k, v, x, y, maxW) => {
      g.fillStyle = '#5D6B82'; g.font = `700 20px ${serif}`; spaced(g, k.toUpperCase(), x, y, 4);
      g.fillStyle = '#2C3E5E';
      let size = 44;
      do { g.font = `700 ${size}px ${serif}`; size -= 2; } while (g.measureText(v).width > maxW && size > 22);
      g.fillText(v, x, y + 50);
    };
    field('Nama tamu', t.nama, 100, 450, 700);
    field('Jumlah', `${t.jumlah} orang`, 100, 580, 320);
    field('Tanggal', `${dd}.${mm}.${yyyy}`, 480, 580, 320);
    field(C.acara[0] ? C.acara[0].nama : 'Acara', acaraJam(0), 100, 710, 320);
    field(C.acara[1] ? C.acara[1].nama : 'Resepsi', acaraJam(1), 480, 710, 320);
    g.strokeStyle = 'rgba(44,62,94,.3)'; g.lineWidth = 3; g.setLineDash([14, 12]);
    g.beginPath(); g.moveTo(90, 850); g.lineTo(W - 90, 850); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#F4EFE7';
    g.beginPath(); g.arc(50, 850, 26, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(W - 50, 850, 26, 0, Math.PI * 2); g.fill();
    drawQR(qrcode, cv, qrText(t), (W - 420) / 2, 900, 420);
    g.fillStyle = '#2C3E5E'; g.font = `700 34px ${serif}`;
    const codeW = [...t.kode].reduce((w, ch) => w + g.measureText(ch).width + 10, -10);
    spaced(g, t.kode, (W - codeW) / 2, 1375, 10);
    g.fillStyle = '#5D6B82'; g.font = `italic 500 28px ${serif}`; g.textAlign = 'center';
    g.fillText('Tunjukkan tiket ini kepada penerima tamu.', W / 2, 1420);
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
    const a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tiket-${t.kode}.png`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Tiket disimpan');
  }
  try {
    const saved = JSON.parse(localStorage.getItem(TICKET_KEY));
    if (saved && saved.kode && (!guest || saved.nama === guest)) showTicket(saved);
  } catch {}

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nama = clean(nameIn.value, 60);
    const hadir = (form.querySelector('input[name="hadir"]:checked') || {}).value;
    const pesan = String($('#f-pesan').value || '').replace(/[<>]/g, '').trim().slice(0, 500);
    if (!nama) { setMsg('Tulis nama Anda terlebih dahulu.', 'error'); nameIn.focus(); return; }
    if (!hadir) { setMsg('Pilih status kehadiran Anda.', 'error'); form.querySelector('input[name="hadir"]').focus(); return; }
    const entry = { nama, hadir, jumlah: hadir === 'Tidak hadir' ? 0 : Number(paxSel.value || 1), pesan, tamu: guest || '' };
    entry.kode = hadir === 'Hadir' ? makeCode(`${nama}|${Date.now()}`) : '';

    const btn = $('#f-submit');
    btn.disabled = true; btn.textContent = 'Mengirim…';
    setMsg('');
    try {
      await sendWish(entry);
      setMsg(hadir === 'Tidak hadir' ? 'Terima kasih atas doa dan ucapannya.' : 'Terima kasih! Konfirmasi Anda sudah kami terima.', 'ok');
      burst(btn);
      justSent = pesan ? { nama, pesan } : null;
      pesanIn.value = '';
      updCount();
      shown = PAGE;
      if (entry.kode) {
        const t = { nama, jumlah: entry.jumlah, kode: entry.kode };
        try { localStorage.setItem(TICKET_KEY, JSON.stringify(t)); } catch {}
        await showTicket(t);
        setTimeout(() => $('#ticket').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 400);
      }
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
        placePill();
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach((t) => spy.observe(t));
  }
  addEventListener('resize', () => placePill());

  /* ---------- Lightbox foto ---------- */
  const lb = $('#lightbox');
  const lbImg = $('img', lb);
  const openLb = (src, alt) => {
    if (typeof lb.showModal !== 'function') { window.open(src, '_blank', 'noopener'); return; }
    lbImg.src = src; lbImg.alt = alt || '';
    lb.showModal();
  };
  lb.addEventListener('click', (e) => { if (e.target !== lbImg) lb.close(); });
  $('.lightbox__close').addEventListener('click', () => lb.close());
  $$('.oval img, .gallery__grid img').forEach((img) => {
    img.addEventListener('click', () => openLb(img.currentSrc || img.src, img.alt));
  });

  /* ---------- Bagikan ---------- */
  $('#share').addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}`;
    const data = { title: `Undangan Pernikahan ${names}`, text: `${names} · ${C.tanggalTeks} · ${C.kota}`, url };
    if (navigator.share) { try { await navigator.share(data); } catch {} return; }
    copy(url, 'Link undangan disalin');
  });
})();
