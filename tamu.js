/* =========================================================
   Pembuat link tamu: nama per baris -> link pribadi + WhatsApp
   Daftar disimpan di browser ini saja (localStorage).
   ========================================================= */
(() => {
  const C = window.UNDANGAN;
  const $ = (s) => document.querySelector(s);
  const order = C.urutan === 'wanita-pria' ? [C.wanita, C.pria] : [C.pria, C.wanita];
  const KEY = `undangan.tamu.${C.monogram.join('')}`;

  const DEFAULT_TEMPLATE = [
    'Kepada Yth.',
    '{nama}',
    '',
    'Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari bahagia kami:',
    '',
    `*${order[0].panggilan} & ${order[1].panggilan}*`,
    C.tanggalTeks,
    C.kota,
    '',
    'Undangan lengkap dan konfirmasi kehadiran:',
    '{link}',
    '',
    'Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
    '',
    'Terima kasih.',
  ].join('\n');

  const guestsEl = $('#guests');
  const baseEl = $('#base');
  const tplEl = $('#template');
  const list = $('#list');

  const autoBase = () => {
    const u = new URL(location.href);
    u.search = ''; u.hash = '';
    u.pathname = u.pathname.replace(/tamu\.html$/, '');
    return u.toString();
  };

  // Muat yang tersimpan
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  guestsEl.value = saved.guests ?? 'Bapak Ahmad Fauzi & Keluarga | 081234567890 | 4\nIbu Sri Wahyuningsih | 0857 1122 3344\nSekar Ayu\nBagas Wicaksono | 6281298765432 | 1';
  baseEl.value = saved.base || autoBase();
  tplEl.value = saved.template || DEFAULT_TEMPLATE;
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify({ guests: guestsEl.value, base: baseEl.value, template: tplEl.value })); } catch {}
  };

  // 0812… / +62 812… / 812… -> 62812…
  const toWa = (raw) => {
    let d = String(raw || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.startsWith('0')) d = `62${d.slice(1)}`;
    else if (d.startsWith('8')) d = `62${d}`;
    return d.length >= 9 ? d : '';
  };

  const parse = () => guestsEl.value.split('\n').map((line) => {
    const [nama = '', hp = '', pax = ''] = line.split('|').map((s) => s.trim());
    return { nama: nama.replace(/[<>]/g, '').slice(0, 60), hp: toWa(hp), pax: parseInt(pax, 10) || 0 };
  }).filter((g) => g.nama);

  const linkFor = (g) => {
    let base = baseEl.value.trim() || autoBase();
    const u = new URL(base, location.href);
    u.searchParams.set('to', g.nama);
    if (g.pax) u.searchParams.set('pax', Math.min(g.pax, 10));
    return u.toString().replace(/\+/g, '%20');
  };
  const messageFor = (g) => tplEl.value.replaceAll('{nama}', g.nama).replaceAll('{link}', linkFor(g));

  const toastEl = $('#toast');
  let t;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('is-show'); clearTimeout(t); t = setTimeout(() => toastEl.classList.remove('is-show'), 1800); };
  const copy = async (text, m) => {
    try { await navigator.clipboard.writeText(text); toast(m); }
    catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select();
      document.execCommand('copy'); ta.remove(); toast(m);
    }
  };

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const btn = (label, cls, fn) => { const b = el('button', `btn ${cls || ''}`.trim(), label); b.type = 'button'; b.addEventListener('click', fn); return b; };

  function render() {
    const guests = parse();
    $('#count').textContent = `${guests.length} tamu`;
    list.textContent = '';
    if (!guests.length) { list.append(el('li', 'empty', 'Belum ada tamu. Tulis nama di kotak "Daftar tamu".')); return; }
    guests.forEach((g) => {
      const li = el('li', 'guest');
      const top = el('div', 'guest__top');
      top.append(el('span', 'guest__name', g.nama));
      const meta = [g.hp ? `+${g.hp}` : 'tanpa nomor', g.pax ? `${g.pax} orang` : ''].filter(Boolean).join(' · ');
      top.append(el('span', 'guest__meta', meta));
      const link = linkFor(g);
      const actions = el('div', 'guest__actions');
      const wa = el('a', 'btn btn--wa', 'Kirim WhatsApp');
      wa.href = `https://wa.me/${g.hp}?text=${encodeURIComponent(messageFor(g))}`;
      wa.target = '_blank'; wa.rel = 'noopener';
      const open = el('a', 'btn', 'Buka');
      open.href = link; open.target = '_blank'; open.rel = 'noopener';
      actions.append(wa, btn('Salin pesan', '', () => copy(messageFor(g), 'Pesan disalin')), btn('Salin link', '', () => copy(link, 'Link disalin')), open);
      li.append(top, el('p', 'guest__link', link), actions);
      list.append(li);
    });
  }

  $('#csv').addEventListener('click', () => {
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    const rows = [['Nama', 'WhatsApp', 'Jumlah', 'Link'], ...parse().map((g) => [g.nama, g.hp, g.pax || '', linkFor(g)])];
    const blob = new Blob([`\uFEFF${rows.map((r) => r.map(q).join(',')).join('\n')}`], { type: 'text/csv;charset=utf-8' });
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'link-tamu.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#reset-template').addEventListener('click', () => { tplEl.value = DEFAULT_TEMPLATE; save(); render(); toast('Pesan dikembalikan'); });

  let timer;
  [guestsEl, baseEl, tplEl].forEach((n) => n.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { save(); render(); }, 200); }));
  render();
})();
