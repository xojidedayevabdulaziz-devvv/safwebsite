(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const inOut = t => t * t * t * (t * (t * 6 - 15) + 10);
  const out = t => 1 - Math.pow(1 - t, 4);
  const uid = () => Math.random().toString(36).slice(2, 10);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const EASE = 'cubic-bezier(.19,.85,.22,1)';

  const PRI = ['Past', 'O‘rta', 'Yuqori', 'Shoshilinch'];
  const ST = [['todo', 'Rejada'], ['doing', 'Jarayonda'], ['done', 'Tayyor']];
  const PAL = ['#27e0ff', '#7c5cff', '#ffb23d', '#c6ff3d', '#ff4d8d', '#ff7a45', '#3dffb0', '#9fb0cc'];
  const CATS = [['ish', 'Ish', 0], ['shaxsiy', 'Shaxsiy', 1], ['oqish', 'O‘qish', 2], ['sogliq', 'Sog‘liq', 3], ['moliya', 'Moliya', 4]].map(([id, n, c]) => ({ id, n, c: PAL[c] }));
  const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const DAY = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const when = s => {
    if (s === plus(0)) return 'Bugun';
    if (s === plus(1)) return 'Ertaga';
    if (s === plus(-1)) return 'Kecha';
    const [y, m, d] = s.split('-').map(Number);
    return `${d}-${MON[m - 1]}${y === new Date().getFullYear() ? '' : ' ' + y}`;
  };
  const bars = p => `<span class="pb" data-p="${p}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
  const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const icon = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const PEN = icon('<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>');
  const BIN = icon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>');

  const KEY = 'saf.v1';
  const mk = (t, cat, pri, due, x = {}) => ({ id: uid(), t, note: '', cat, pri, due, st: 'todo', sub: [], at: Date.now(), ...x });
  const seed = () => {
    const steps = (...a) => a.map(([t, x]) => ({ id: uid(), t, x: !!x }));
    const list = [
      mk('Choraklik hisobotni topshirish', 'ish', 3, plus(0), { st: 'doing', sub: steps(['Raqamlarni yig‘ish', 1], ['Grafiklarni chizish', 1], ['Xulosa yozish']) }),
      mk('Elektr uchun to‘lov', 'moliya', 3, plus(-1)),
      mk('Ingliz tili: 20 ta yangi so‘z', 'oqish', 1, plus(0)),
      mk('5 km yugurish', 'sogliq', 1, plus(0)),
      mk('Onamga qo‘ng‘iroq qilish', 'shaxsiy', 2, plus(0)),
      mk('Mijoz bilan uchrashuvga tayyorlanish', 'ish', 2, plus(1), { note: 'Taqdimot va narxlar ro‘yxatini olib borish' }),
      mk('Imtihon uchun konspekt', 'oqish', 2, plus(3), { st: 'doing', sub: steps(['1-bob', 1], ['2-bob'], ['3-bob'], ['Savollar']) }),
      mk('Tish shifokoriga yozilish', 'sogliq', 2, plus(2)),
      mk('Oylik byudjetni tuzish', 'moliya', 1, plus(5)),
      mk('Saytning yangi sahifasini ko‘rib chiqish', 'ish', 1, plus(4)),
      mk('Do‘stimga sovg‘a tanlash', 'shaxsiy', 1, plus(6)),
      mk('Eski fayllarni tartiblash', 'ish', 0, ''),
      mk('Velosipedni ta’mirlash', 'shaxsiy', 0, ''),
      mk('«Atomic Habits» kitobini tugatish', 'oqish', 0, plus(12)),
      mk('Suv ichish odatini boshlash', 'sogliq', 1, plus(-2), { st: 'done' }),
      mk('Internet uchun to‘lov', 'moliya', 2, plus(-1), { st: 'done' }),
      mk('Jamoa uchun reja yuborish', 'ish', 2, plus(-1), { st: 'done' })
    ];
    list.forEach((t, i) => t.at -= i * 6e4);
    return { tasks: list, cats: CATS.map(c => ({ ...c })) };
  };
  const valid = d => {
    if (!d || !Array.isArray(d.tasks) || !Array.isArray(d.cats)) return null;
    const s = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
    const cats = d.cats.filter(c => c && c.id && c.n).map(c => ({ id: s(String(c.id), 40).replace(/[^\w-]/g, '') || uid(), n: s(String(c.n), 24), c: /^#[0-9a-f]{6}$/i.test(c.c) ? c.c : PAL[7] }));
    const tasks = d.tasks.filter(t => t && typeof t.t === 'string' && t.t.trim()).map(t => ({
      id: s(String(t.id || ''), 40).replace(/[^\w-]/g, '') || uid(), t: s(t.t, 160), note: s(t.note, 1000),
      cat: cats.some(c => c.id === t.cat) ? t.cat : '', pri: clamp(t.pri | 0, 0, 3), due: /^\d{4}-\d\d-\d\d$/.test(t.due) ? t.due : '',
      st: ST.some(x => x[0] === t.st) ? t.st : 'todo', at: +t.at || 0,
      sub: Array.isArray(t.sub) ? t.sub.filter(x => x && typeof x.t === 'string').map(x => ({ id: uid(), t: s(x.t, 120), x: !!x.x })) : []
    }));
    return { tasks, cats };
  };
  let db;
  try { db = valid(JSON.parse(localStorage.getItem(KEY))); } catch (e) { db = null; }
  db = db || seed();
  const ui = { list: 'all', pri: new Set(), q: '', sort: 'pri', view: 'list' };
  const past = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('Brauzer xotirasi to‘la, o‘zgarish saqlanmadi'); } };
  const change = fn => { past.push(JSON.stringify(db)); if (past.length > 40) past.shift(); $('#ts').classList.remove('on'); fn(); save(); render(); };
  const undo = () => { if (!past.length) return toast('Qaytaradigan o‘zgarish yo‘q'); db = JSON.parse(past.pop()); save(); render(); toast('Oxirgi o‘zgarish qaytarildi'); };
  const cat = id => db.cats.find(c => c.id === id) || { id: '', n: 'Toifasiz', c: '#9fb0cc' };
  const task = id => db.tasks.find(t => t.id === id);
  const late = t => t.due && t.st !== 'done' && t.due < plus(0);
  const LISTS = [
    ['all', 'Hammasi', () => true, '<path d="M4 6h16M4 12h16M4 18h10"/>'],
    ['today', 'Bugun', t => t.due && t.due <= plus(0) && t.st !== 'done', '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>'],
    ['week', 'Yetti kun', t => t.due && t.due <= plus(7) && t.st !== 'done', '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>'],
    ['late', 'Muddati o‘tgan', late, '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'],
    ['done', 'Bajarilgan', t => t.st === 'done', '<path d="M4 12.5l5 5L20 6.5"/>']
  ];

  const norm = s => s.toLowerCase().replace(/[‘’ʻʼ'`´]/g, '');
  const parse = src => {
    const w = [];
    src.replace(/\S+/g, (m, i) => w.push({ s: m, i, e: i + m.length, n: norm(m).replace(/[.,;:!?]+$/, '') }));
    const r = { cat: '', pri: null, due: '', marks: [] };
    const take = (a, b, c) => { for (let k = a; k <= b; k++) w[k].x = 1; r.marks.push([w[a].i, w[b].e, c]); };
    for (let k = 0; k < w.length; k++) {
      const o = w[k], m = norm(o.s).replace(/[.,;:?]+$/, '');
      if (o.x) continue;
      if (m[0] === '#' && m.length > 1 && !r.cat) {
        const c = db.cats.find(c => norm(c.n).replace(/\s+/g, '').startsWith(m.slice(1)));
        if (c) { r.cat = c.id; take(k, k, c.c); }
      } else if (m[0] === '!' && m.length > 1 && r.pri === null) {
        const p = /^![1-4]$/.test(m) ? 4 - m[1] : [3, 2, 1, 0].find(p => norm(PRI[p]).startsWith(m.slice(1)));
        if (p !== undefined) { r.pri = p; take(k, k, p === 3 ? '#ff5d5d' : p === 2 ? '#ffb23d' : '#9fb0cc'); }
      } else if (!r.due) {
        const base = o.n.replace(/(gacha|ga|kuni|da)$/, '');
        const near = { bugun: 0, erta: 1, ertaga: 1, indin: 2 }[o.n] ?? { bugun: 0, indin: 2, erta: 1 }[base];
        const dw = DAY.indexOf(base);
        const num = o.n.match(/^(\d{1,2})[.\/](\d{1,2})$/);
        const nx = w[k + 1], mo = /^\d{1,2}$/.test(o.n) && nx ? MON.findIndex(x => nx.n.startsWith(x)) : -1;
        const dash = o.n.match(/^(\d{1,2})-([a-z]+)$/), dm = dash ? MON.findIndex(x => dash[2].startsWith(x)) : -1;
        const fix = (d, m) => {
          const y = new Date().getFullYear(), t = new Date(y, m, d);
          if (t.getMonth() !== m || t.getDate() !== d) return '';
          return iso(t) < plus(0) ? iso(new Date(y + 1, m, d)) : iso(t);
        };
        if (near !== undefined) { r.due = plus(near); take(k, k, '#c6ff3d'); }
        else if (dw >= 0) { r.due = plus(((dw - new Date().getDay() + 7) % 7) || 7); take(k, w[k + 1] && /^kuni/.test(w[k + 1].n) ? k + 1 : k, '#c6ff3d'); }
        else if (num && (r.due = fix(+num[1], num[2] - 1))) take(k, k, '#c6ff3d');
        else if (mo >= 0 && (r.due = fix(+o.n, mo))) take(k, k + 1, '#c6ff3d');
        else if (dm >= 0 && (r.due = fix(+dash[1], dm))) take(k, k, '#c6ff3d');
        else if (/^\d{1,3}$/.test(o.n) && nx && nx.n === 'kundan' && w[k + 2] && w[k + 2].n === 'keyin') { r.due = plus(+o.n); take(k, k + 2, '#c6ff3d'); }
      }
    }
    const t = w.filter(o => !o.x).map(o => o.s).join(' ');
    r.t = t ? t[0].toUpperCase() + t.slice(1) : '';
    r.marks.sort((a, b) => a[0] - b[0]);
    return r;
  };
  const chips = r => (r.due ? `<span class="tg" style="--c:#c6ff3d">${when(r.due)}</span>` : '') + (r.cat ? `<span class="tg" style="--c:${cat(r.cat).c}">${esc(cat(r.cat).n)}</span>` : '') + (r.pri !== null ? `<span class="tg">${bars(r.pri)}${PRI[r.pri]}</span>` : '');
  const create = src => {
    const r = parse(src);
    if (!r.t) { toast('Vazifaning o‘zini ham yozing'); return false; }
    const inCat = db.cats.some(c => c.id === ui.list) ? ui.list : '';
    const t = mk(r.t, r.cat || inCat || (db.cats[0] ? db.cats[0].id : ''), r.pri === null ? 1 : r.pri, r.due || (ui.list === 'today' ? plus(0) : ''));
    change(() => db.tasks.unshift(t));
    fresh(t.id);
    return true;
  };

  const ls = $('#ls'), rows = new Map();
  let hold = 0;
  const pick = () => {
    const f = LISTS.find(l => l[0] === ui.list), q = norm(ui.q.trim());
    const key = { pri: (a, b) => b.pri - a.pri || (a.due || '9').localeCompare(b.due || '9'), due: (a, b) => (a.due || '9').localeCompare(b.due || '9') || b.pri - a.pri, new: (a, b) => b.at - a.at, az: (a, b) => a.t.localeCompare(b.t) }[ui.sort];
    return db.tasks.filter(t => (f ? f[2](t) : t.cat === ui.list) && (!ui.pri.size || ui.pri.has(t.pri)) && (!q || norm(t.t + ' ' + t.note + ' ' + cat(t.cat).n).includes(q)))
      .sort((a, b) => (a.st === 'done') - (b.st === 'done') || key(a, b));
  };
  const meta = t => {
    const c = cat(t.cat), d = t.sub.filter(x => x.x).length;
    return `<b>${esc(c.n)}</b>${t.due ? `<span${late(t) ? ' class="ov"' : ''}>${when(t.due)}</span>` : ''}${t.sub.length ? `<span>${d}/${t.sub.length} qadam</span>` : ''}${t.note ? '<span>Izoh bor</span>' : ''}`;
  };
  const rowHTML = t => `<button class="ck" data-a="ck" aria-label="Bajarildi deb belgilash">${tick}</button><div class="tk__b"><span class="tk__t">${esc(t.t)}</span><div class="tk__m">${meta(t)}</div></div><button class="pr" data-a="pr" title="Muhimlikni o‘zgartirish" aria-label="Muhimlik: ${PRI[t.pri]}. O‘zgartirish">${bars(t.pri)}</button><div class="tk__a"><button class="ic" data-a="ed" aria-label="Tahrirlash" title="Tahrirlash">${PEN}</button><button class="ic" data-a="rm" aria-label="O‘chirish" title="O‘chirish">${BIN}</button></div>`;
  const row = t => {
    let el = rows.get(t.id);
    if (!el) { el = document.createElement('div'); el.className = 'tk'; el.dataset.id = t.id; rows.set(t.id, el); }
    const sig = JSON.stringify([t.t, t.note, t.cat, t.pri, t.due, t.sub, cat(t.cat), late(t), plus(0)]);
    if (el._s !== sig) {
      const f = el.contains(document.activeElement) && document.activeElement.dataset.a;
      el.innerHTML = rowHTML(t); el._s = sig; el.style.setProperty('--c', cat(t.cat).c);
      if (f) $(`[data-a=${f}]`, el)?.focus({ preventScroll: true });
    }
    el.classList.toggle('dn', t.st === 'done');
    $('.ck', el).setAttribute('aria-pressed', t.st === 'done');
    return el;
  };
  const boxes = () => new Map($$('[data-id]', ls).map(e => [e.dataset.id, e.getBoundingClientRect()]));
  const flip = (old, kind) => {
    if (still) return;
    let n = 0;
    const view = ls.getBoundingClientRect();
    $$('[data-id]', ls).forEach(e => {
      const b = e.getBoundingClientRect(), a = old.get(e.dataset.id);
      if (b.top > view.bottom && (!a || a.top > view.bottom)) return;
      if (!a) e.animate([{ opacity: 0, transform: 'translateY(26px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(n++ * 45, 420), easing: EASE, fill: 'backwards' });
      else if (Math.abs(a.top - b.top) + Math.abs(a.left - b.left) > 1) e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 950, easing: EASE });
    });
  };
  const none = () => {
    if (ui.q || ui.pri.size) return ['Mos vazifa topilmadi', 'Boshqa so‘z yozing yoki filtrni olib tashlang.', '<button class="btn btn--g btn--s" data-a="clr">Filtrni tozalash</button>'];
    if (ui.list === 'done') return ['Hali bajarilgan ish yo‘q', 'Vazifa yonidagi katakchani bossangiz, u shu yerga tushadi.', ''];
    if (ui.list === 'late') return ['Kechikkan ish yo‘q', 'Hamma muddatlar joyida.', ''];
    if (ui.list === 'today') return ['Bugun bo‘sh', 'Yangi vazifaga «bugun» deb yozsangiz, shu yerda chiqadi.', ''];
    return ['Bu yer hozircha bo‘sh', 'Yuqoridagi maydonga birinchi vazifani yozing.', ''];
  };
  function renderList() {
    const list = pick(), old = boxes();
    const want = new Set(list.map(t => t.id));
    if (ui.view === 'board') {
      ls.innerHTML = `<div class="bd">${ST.map(([k, n]) => {
        const a = list.filter(t => t.st === k);
        return `<section class="bc" data-st="${k}"><h4>${n}<span>${a.length}</span></h4>${a.map(t => `<article class="kd${k === 'done' ? ' dn' : ''}" data-id="${t.id}" tabindex="0" role="button" aria-label="${esc(t.t)}. Tahrirlash" style="--c:${cat(t.cat).c}"><span class="tk__t">${esc(t.t)}</span><div class="kd__f"><div class="tk__m">${meta(t)}</div>${bars(t.pri)}</div></article>`).join('')}</section>`;
      }).join('')}</div>`;
    } else if (!list.length) {
      const [a, b, c] = none();
      ls.innerHTML = `<div class="em"><b>${a}</b><span>${b}</span>${c}</div>`;
    } else {
      [...ls.children].forEach(e => { if (!want.has(e.dataset.id) || !e.classList.contains('tk')) e.remove(); });
      list.forEach((t, i) => { const el = row(t); if (ls.children[i] !== el) ls.insertBefore(el, ls.children[i] || null); });
    }
    for (const id of rows.keys()) if (!task(id)) rows.delete(id);
    flip(old);
    return list;
  }
  const fresh = id => {
    const e = $(`[data-id="${id}"]`, ls);
    if (!e) return;
    e.scrollIntoView({ block: 'nearest' });
    if (!still) e.animate([{ background: 'rgba(198,255,61,.3)' }, { background: 'rgba(198,255,61,0)' }], { duration: 2200, easing: 'ease-out' });
  };
  const count = (el, to) => {
    const a = +el.textContent || 0;
    if (a === to) return;
    if (still) { el.textContent = to; return; }
    const t0 = performance.now(), run = t => { const k = span(t, t0, t0 + 900); el.textContent = Math.round(lerp(a, to, out(k))); if (k < 1 && el._t === t0) requestAnimationFrame(run); };
    el._t = t0; requestAnimationFrame(run);
  };
  let shape = [0, 0, 0, 0, 0];
  function render() {
    if (!LISTS.some(l => l[0] === ui.list) && !db.cats.some(c => c.id === ui.list)) ui.list = 'all';
    const open = db.tasks.filter(t => t.st !== 'done'), done = db.tasks.length - open.length;
    $('#lists').innerHTML = LISTS.map(([k, n, f, i]) => `<div class="it${ui.list === k ? ' on' : ''}"><button data-l="${k}" aria-pressed="${ui.list === k}">${icon(i)}<span>${n}</span><u>${k === 'all' ? open.length : db.tasks.filter(f).length}</u></button></div>`).join('');
    $('#cats').innerHTML = db.cats.map(c => `<div class="it${ui.list === c.id ? ' on' : ''}" style="--c:${c.c}"><button data-l="${c.id}" aria-pressed="${ui.list === c.id}"><s></s><span>${esc(c.n)}</span><u>${open.filter(t => t.cat === c.id).length}</u></button><button class="ic ed" data-ec="${c.id}" aria-label="${esc(c.n)} toifasini tahrirlash">${PEN}</button></div>`).join('');
    $('#pf').innerHTML = [3, 2, 1, 0].map(p => `<button type="button" data-p="${p}" aria-pressed="${ui.pri.has(p)}">${bars(p)}${PRI[p]}</button>`).join('');
    $('#fx').hidden = !(ui.pri.size || ui.q);
    const li = LISTS.find(l => l[0] === ui.list);
    $('#vt').textContent = li ? li[1] : cat(ui.list).n;
    const list = renderList();
    $('#vc').textContent = `${list.length} ta vazifa`;
    const pc = db.tasks.length ? Math.round(done / db.tasks.length * 100) : 0;
    $('#pct').textContent = pc + '%'; $('#ring').style.setProperty('--p', pc);
    $('#sdbar').style.transform = `scaleX(${pc / 100})`;
    $('#sdtxt').textContent = `${db.tasks.length} tadan ${done} tasi bajarildi`;
    const td = db.tasks.filter(LISTS[1][2]).length;
    $('#today').textContent = td ? `Bugun ${td} ta ish kutmoqda` : 'Bugungi ishlar tugadi';
    $$('[data-count]').forEach(e => count(e, open.filter(t => t.cat === e.dataset.count).length));
    const per = db.cats.map(c => open.filter(t => t.cat === c.id).length), mx = Math.max(1, ...per);
    const lg = $('#lg');
    if (lg.children.length !== db.cats.length) lg.innerHTML = db.cats.map(() => '<li><span></span><div><i style="transform:scaleX(0)"></i></div><b>0</b></li>').join('');
    db.cats.forEach((c, i) => { const e = lg.children[i]; e.style.setProperty('--c', c.c); $('span', e).textContent = c.n; count($('b', e), per[i]); $('i', e).style.transform = `scaleX(${per[i] / mx})`; });
    shape = [0, 1, 2, 3, 4].map(i => per[i] ? Math.max(1, Math.round(per[i] / Math.max(mx, 10) * 10)) : 0);
    count($('#n1'), open.length); count($('#n2'), done); count($('#n3'), open.filter(late).length);
  }

  let tt;
  function toast(s, back) { const e = $('#ts'); $('#tst').textContent = s; $('#tsb').hidden = !back; e.style.paddingRight = back ? '' : '22px'; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), back ? 6500 : 3600); }
  $('#tsb').onclick = undo;
  const remove = id => {
    const t = task(id), el = ls.querySelector(`[data-id="${id}"]`);
    const go = () => { change(() => db.tasks = db.tasks.filter(x => x.id !== id)); toast(`«${t.t.slice(0, 34)}${t.t.length > 34 ? '…' : ''}» o‘chirildi`, 1); };
    if (!el || still) return go();
    el.style.pointerEvents = 'none';
    el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(70px) scale(.96)' }], { duration: 420, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' }).onfinish = go;
  };
  const toggle = id => {
    const t = task(id), el = rows.get(id), dn = t.st !== 'done';
    past.push(JSON.stringify(db)); if (past.length > 40) past.shift();
    t.st = dn ? 'done' : 'todo'; save();
    if (el) { el.classList.toggle('dn', dn); $('.ck', el).setAttribute('aria-pressed', dn); }
    if (dn) { wave.v = 1; toast('Bajarildi', 1); }
    clearTimeout(hold); hold = setTimeout(render, still ? 0 : 850);
  };
  ls.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'), r = e.target.closest('[data-id]');
    if (a && a.dataset.a === 'clr') return clear();
    if (!r || drag.just) return;
    const id = r.dataset.id, k = a && a.dataset.a;
    if (!task(id)) return;
    if (k === 'ck') toggle(id);
    else if (k === 'rm') remove(id);
    else if (k === 'pr') change(() => { const t = task(id); t.pri = (t.pri + 1) % 4; });
    else edit(id);
  });
  ls.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('kd')) { e.preventDefault(); edit(e.target.dataset.id); } });
  const clear = () => { ui.q = ''; $('#q').value = ''; ui.pri.clear(); render(); };
  $('#fx').onclick = clear;
  $('.sd').addEventListener('click', e => {
    const l = e.target.closest('[data-l]'), c = e.target.closest('[data-ec]');
    if (c) return catEdit(c.dataset.ec);
    if (l) { ui.list = l.dataset.l; ls.scrollTop = 0; render(); $(`[data-l="${ui.list}"]`).focus({ preventScroll: true }); }
  });
  $('#addcat').onclick = () => catEdit();
  $('#pf').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const p = +b.dataset.p; ui.pri.has(p) ? ui.pri.delete(p) : ui.pri.add(p); render(); $(`#pf [data-p="${p}"]`).focus({ preventScroll: true }); };
  $('#so').onchange = e => { ui.sort = e.target.value; render(); };
  $('#q').oninput = e => { ui.q = e.target.value; render(); };
  $('#view').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; ui.view = b.dataset.v; $$('#view button').forEach(x => x.setAttribute('aria-pressed', x === b)); ls.innerHTML = ''; render(); };
  const qi = $('#qi');
  qi.oninput = () => $('#qc').innerHTML = chips(parse(qi.value));
  $('#qa').onsubmit = e => { e.preventDefault(); if (!qi.value.trim()) return qi.focus(); if (create(qi.value)) { qi.value = ''; $('#qc').innerHTML = ''; } };

  const show = d => { d.showModal(); d.getBoundingClientRect(); d.classList.add('in'); };
  const hide = d => { d.classList.remove('in'); setTimeout(() => { if (!d.classList.contains('in')) d.close(); }, still ? 0 : 520); };
  $$('dialog').forEach(d => {
    d.addEventListener('cancel', e => { e.preventDefault(); hide(d); });
    d.addEventListener('click', e => { if (e.target === d) hide(d); });
  });
  const dr = $('#dr');
  let cur = null, subs = [];
  const radio = (n, v, sel, h) => `<label><input type="radio" name="${n}" value="${v}"${sel ? ' checked' : ''}>${h}</label>`;
  const drawSubs = () => $('#dsb').innerHTML = subs.map(s => `<div class="sb${s.x ? ' dn' : ''}" data-s="${s.id}"><button type="button" class="ck" data-k="x" aria-pressed="${s.x}" aria-label="Qadam bajarildi">${tick}</button><span>${esc(s.t)}</span><button type="button" class="ic" data-k="d" aria-label="Qadamni o‘chirish">${BIN}</button></div>`).join('');
  function edit(id) {
    const t = task(id); cur = id; subs = t.sub.map(s => ({ ...s }));
    $('#dt1').value = t.t; $('#dn').value = t.note; $('#dd').value = t.due; $('#dsi').value = '';
    $('#dc').innerHTML = db.cats.map(c => radio('c', c.id, c.id === t.cat, `<span style="--c:${c.c}"><s></s>${esc(c.n)}</span>`)).join('');
    $('#dp').innerHTML = [3, 2, 1, 0].map(p => radio('p', p, p === t.pri, `<span>${bars(p)}${PRI[p]}</span>`)).join('');
    $('#dst').innerHTML = ST.map(([k, n]) => radio('s', k, k === t.st, `<span>${n}</span>`)).join('');
    drawSubs(); show(dr); $('.dr__b').scrollTop = 0;
  }
  $('#dx').onclick = () => hide(dr);
  $('#dl').onclick = () => { hide(dr); remove(cur); };
  $('#dsb').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const id = b.closest('[data-s]').dataset.s; if (b.dataset.k === 'x') subs.find(s => s.id === id).x ^= 1; else subs = subs.filter(s => s.id !== id); subs.forEach(s => s.x = !!s.x); drawSubs(); };
  const addSub = () => { const i = $('#dsi'), v = i.value.trim(); if (v) { subs.push({ id: uid(), t: v, x: false }); i.value = ''; drawSubs(); i.scrollIntoView({ block: 'nearest' }); } };
  $('#dsi').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addSub(); } };
  $('#dt1').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#df').requestSubmit(); } };
  $('#df .dd').onclick = e => { const b = e.target.closest('[data-d]'); if (b) $('#dd').value = b.dataset.d === 'x' ? '' : plus(+b.dataset.d); };
  $('#df').onsubmit = e => {
    e.preventDefault(); addSub();
    const f = new FormData($('#df')), v = $('#dt1').value.trim();
    if (!v) return $('#dt1').focus();
    hide(dr);
    change(() => Object.assign(task(cur), { t: v, note: $('#dn').value.trim(), due: $('#dd').value, cat: f.get('c') || '', pri: +f.get('p'), st: f.get('s'), sub: subs }));
    toast('Saqlandi', 1);
  };
  const cd = $('#cd');
  let cc = null;
  function catEdit(id) {
    cc = id || null; const c = id ? cat(id) : { n: '', c: PAL.find(p => !db.cats.some(x => x.c === p)) || PAL[0] };
    $('#cdh').textContent = id ? 'Toifani tahrirlash' : 'Yangi toifa'; $('#cn').value = c.n; $('#cx').hidden = !id;
    $('#cc').innerHTML = PAL.map((p, i) => `<label style="--c:${p}"><input type="radio" name="k" value="${p}" aria-label="${i + 1}-rang"${p === c.c ? ' checked' : ''}><span></span></label>`).join('');
    show(cd); $('#cn').focus();
  }
  $('#cq').onclick = () => hide(cd);
  $('#cx').onclick = () => { const n = db.tasks.filter(t => t.cat === cc).length, nm = cat(cc).n; hide(cd); change(() => { db.cats = db.cats.filter(c => c.id !== cc); db.tasks.forEach(t => { if (t.cat === cc) t.cat = ''; }); }); toast(`«${nm}» o‘chirildi${n ? `, ${n} ta vazifa toifasiz qoldi` : ''}`, 1); };
  $('#cf').onsubmit = e => {
    e.preventDefault(); const n = $('#cn').value.trim(), c = new FormData($('#cf')).get('k') || PAL[0];
    if (!n) return $('#cn').focus();
    hide(cd); const id = uid();
    change(() => { if (cc) Object.assign(cat(cc), { n, c }); else { db.cats.push({ id, n, c }); ui.list = id; } });
    toast(cc ? 'Toifa saqlandi' : `«${n}» toifasi qo‘shildi`, 1);
  };

  const drag = { on: false, just: false };
  ls.addEventListener('pointerdown', e => {
    const k = e.target.closest('.kd');
    if (!k || e.button) return;
    const r = k.getBoundingClientRect(), d = Object.assign(drag, { el: k, id: k.dataset.id, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, on: false });
    const start = () => {
      d.on = true; d.cx = d.x; d.tx = 0;
      d.f = k.cloneNode(true); d.f.classList.add('fly'); d.f.style.width = d.w + 'px'; document.body.append(d.f); k.classList.add('gh');
      d.px = r.left; d.py = r.top; d.a = 0; loop();
    };
    const loop = () => {
      if (!d.on) return;
      const nx = lerp(d.px, d.mx - d.dx, .2); d.a = lerp(d.a, clamp((nx - d.px) * .5, -9, 9), .12); d.px = nx; d.py = lerp(d.py, d.my - d.dy, .2);
      d.f.style.transform = `translate(${d.px}px,${d.py}px) rotate(${d.a + 1.5}deg) scale(1.04)`; d.r = requestAnimationFrame(loop);
    };
    d.mx = d.x; d.my = d.y;
    const tm = e.pointerType === 'touch' ? setTimeout(start, 280) : 0;
    const move = v => {
      d.mx = v.clientX; d.my = v.clientY;
      const far = Math.hypot(d.mx - d.x, d.my - d.y);
      if (!d.on) { if (tm) { if (far > 10) end(v, 1); return; } if (far < 6) return; start(); }
      const c = document.elementFromPoint(d.mx, d.my)?.closest('.bc');
      $$('.bc', ls).forEach(b => b.classList.toggle('ov', b === c)); d.c = c;
      const b = $('.bd', ls);
      if (b && b.scrollWidth > b.clientWidth) { if (d.mx > innerWidth - 50) b.scrollLeft += 12; else if (d.mx < 50) b.scrollLeft -= 12; }
    };
    const stop = v => { if (d.on) v.preventDefault(); };
    const end = (v, no) => {
      clearTimeout(tm); removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', cancel); removeEventListener('touchmove', stop); removeEventListener('keydown', key, true);
      if (!d.on) return;
      d.on = false; cancelAnimationFrame(d.r); d.just = true; setTimeout(() => d.just = false, 60);
      const c = no === 1 ? null : d.c, box = d.f.getBoundingClientRect(); d.f.remove(); d.c = null;
      const t = task(d.id);
      if (c && t && c.dataset.st !== t.st) { if (c.dataset.st === 'done') wave.v = 1; change(() => t.st = c.dataset.st); }
      else render();
      const n = $(`[data-id="${d.id}"]`, ls);
      if (n && !still) { n.getAnimations().forEach(a => a.cancel()); const b = n.getBoundingClientRect(); n.animate([{ transform: `translate(${box.left - b.left}px,${box.top - b.top}px)` }, { transform: 'none' }], { duration: 800, easing: EASE }); }
    };
    const cancel = v => end(v, 1), key = v => { if (v.key === 'Escape') { v.stopPropagation(); end(v, 1); } };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', cancel); addEventListener('touchmove', stop, { passive: false }); addEventListener('keydown', key, true);
  });

  const bx = $('#bx'), bh = $('#bh');
  const paint = () => {
    const r = parse(bx.value); let h = '', p = 0;
    r.marks.forEach(([a, b, c]) => { h += esc(bx.value.slice(p, a)) + `<mark style="--c:${c}">${esc(bx.value.slice(a, b))}</mark>`; p = b; });
    bh.innerHTML = h + esc(bx.value.slice(p)); bh.scrollLeft = bx.scrollLeft;
    const s = chips(r); if ($('#bo')._s !== s) { $('#bo').innerHTML = s; $('#bo')._s = s; }
  };
  let demo = 0;
  bx.addEventListener('input', () => { demo = 2; paint(); });
  bx.addEventListener('scroll', () => bh.scrollLeft = bx.scrollLeft);
  bx.addEventListener('focus', () => { if (demo === 1) { demo = 2; bx.value = DEMO; paint(); bx.select(); } });
  const DEMO = 'ertaga hisobotni topshirish #ish !yuqori';
  const typing = () => {
    if (demo) return; demo = 1; let i = 0;
    if (still) { bx.value = DEMO; return paint(); }
    const step = () => { if (demo !== 1) return; bx.value = DEMO.slice(0, ++i); paint(); if (i < DEMO.length) setTimeout(step, DEMO[i - 1] === ' ' ? 170 : 78); };
    setTimeout(step, 500);
  };
  $('#bi').onsubmit = e => { e.preventDefault(); if (!bx.value.trim()) return bx.focus(); demo = 2; if (create(bx.value)) { bx.value = ''; paint(); wave.v = 1; toast('Ilovaga qo‘shildi', 1); } };

  $$('.fq').forEach(d => {
    const s = $('summary', d), b = $('.fq__a', d);
    s.onclick = e => {
      e.preventDefault(); const op = !d.classList.contains('op'); d.classList.toggle('op', op);
      if (still) { d.open = op; return; }
      const h0 = d.open ? b.offsetHeight : 0; d.open = true; b.getAnimations().forEach(a => a.cancel());
      const a = b.animate([{ height: h0 + 'px', opacity: op ? 0 : 1 }, { height: (op ? b.scrollHeight : 0) + 'px', opacity: op ? 1 : 0 }], { duration: 850, easing: EASE, fill: op ? 'none' : 'forwards' });
      a.onfinish = () => { if (!op) { d.open = false; a.cancel(); } };
    };
  });
  $('#ex').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })); a.download = `saf-${plus(0)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Nusxa yuklab olindi'); };
  $('#im').onclick = () => $('#imf').click();
  $('#imf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let d = null; try { d = valid(JSON.parse(await f.text())); } catch (x) { d = null; } if (!d) return toast('Bu Saf nusxasi emas. «saf-…json» faylini tanlang'); change(() => db = d); toast(`${d.tasks.length} ta vazifa tiklandi`, 1); };
  $('#rs').onclick = () => { change(() => db = seed()); toast('Namunaviy ro‘yxat qaytarildi', 1); };
  $$('[data-open]').forEach(b => b.onclick = () => {
    const id = b.dataset.open;
    if (!db.cats.some(c => c.id === id)) change(() => db.cats.push({ ...CATS.find(c => c.id === id) }));
    clear(); ui.list = id; render(); glide(aim('ilova'));
  });

  const wave = { v: 0 };
  let load = still ? 1 : 0;
  const root = document.documentElement;
  let vw = 1, vh = 1, small = false, L = {}, stops = [], sc = scrollY, tgt = sc, ss = sc, vel = 0, fly = null;
  const topOf = e => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; };
  const el = { hl: $('#hl'), l1: $('#l1'), l2: $('#l2'), hu: $('#hu'), cue: $('#cue'), app: $('#app'), track: $('#track'), glb: $('#glb'), nav: $('#nav'), navu: $('#navu'), st: $('.st__s'), dt: $('#dt') };
  const caps = $$('.cp').map(e => ({ e, a: +e.dataset.a, b: +e.dataset.b })), lvs = $$('.lv'), bls = $$('.bl'), pns = $$('.pn').map(e => ({ e, i: $('img', e) })), fw = $$('#ftw span'), links = $$('#links a'), fti = $('.ft__m img');
  const aim = id => {
    if (id === 'top') return 0;
    if (id === 'ilova') return L.app - Math.max(86, (vh - L.appH) / 2 + 20);
    return L[id] ?? 0;
  };
  function measure() {
    const w = root.clientWidth, h = innerHeight;
    if (small && w === vw && Math.abs(h - vh) < 140 && L.end) return;
    vw = w; vh = h; small = vw <= 760;
    const g = $('#toifalar'); el.track.style.transform = 'none';
    const tw = el.track.scrollWidth; g.style.height = tw - vw + vh + 'px';
    $$('main>section').forEach(s => { L[s.id] = topOf(s); L[s.id + 'H'] = s.offsetHeight; });
    L.app = topOf(el.app); L.appH = el.app.offsetHeight; L.tx = tw - vw; L.end = root.scrollHeight - vh; L.ft = topOf($('.ft')); L.ftH = $('.ft').offsetHeight;
    pns.forEach(p => { p.x = p.e.offsetLeft; p.w = p.e.offsetWidth; });
    links.forEach(a => { a._x = a.offsetLeft; a._w = a.offsetWidth; });
    const H = L.topH - vh, at = (a, b, f) => ({ a: a * H, b: b * H, f }), en = (id, f, k = 0) => ({ a: L[id] - vh * .9, b: L[id] - vh * .06 + k, f });
    stops = [{ a: -2, b: -1, f: 'scatter' }, at(.02, .225, 'vortex'), at(.325, .485, 'cols'), at(.555, .685, 'tiers'), at(.74, .865, 'today'), { a: H * .935, b: H + vh * .55, f: 'floor' }, en('toifalar', 'ribbon'), { a: L.muhimlik - vh * 1.3, b: L.muhimlik - vh * .3, f: 'drum' }, en('tezkor', 'ring'), en('statistika', 'piles'), en('savollar', 'drift'), en('boshlash', 'mark')];
    if (GL) GL.size();
  }
  const glide = (y, f) => {
    y = clamp(y, 0, L.end);
    if (still) { scrollTo(0, y); if (f) f(); return; }
    const a = scrollY, d = Math.abs(y - a); fly = { a, b: y, t: performance.now(), d: clamp(1000 + Math.sqrt(d) * 24, 1300, 4600), f };
  };
  const halt = () => { fly = null; tgt = sc = scrollY; };
  const inner = (e, dy) => {
    for (let n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) { if (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true; }
    }
    return false;
  };
  addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) return;
    if ($('dialog[open]')) { if (!inner(e, e.deltaY)) e.preventDefault(); return; }
    if (document.body.classList.contains('boot') || still || Math.abs(e.deltaX) > Math.abs(e.deltaY) || inner(e, e.deltaY)) return;
    e.preventDefault(); if (fly) halt();
    const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? vh : 1);
    if (Math.abs(tgt - sc) < 1) { sc = tgt = scrollY; }
    tgt = clamp(tgt + clamp(d, -220, 220), 0, L.end);
  }, { passive: false });
  addEventListener('touchstart', () => { if (fly) halt(); }, { passive: true });
  addEventListener('pointerdown', () => { if (fly) halt(); tgt = sc = scrollY; });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault(); menu(false); const id = a.getAttribute('href').slice(1), fc = a.dataset.focus || a.classList.contains('skip'); glide(aim(id), fc ? () => qi.focus({ preventScroll: true }) : null); history.replaceState(null, '', id === 'top' ? location.pathname + location.search : '#' + id);
  });
  $('#how').onclick = () => glide((L.topH - vh) * .29);
  const menu = on => { document.body.classList.toggle('mo', on); $('#bgb').setAttribute('aria-expanded', on); };
  $('#bgb').onclick = () => menu(!document.body.classList.contains('mo'));
  addEventListener('keydown', e => {
    const ty = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName), dg = $('dialog[open]');
    if (e.key === 'Escape') { menu(false); if (ty && !dg) document.activeElement.blur(); }
    if (ty || dg) return;
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ' && !e.shiftKey) { e.preventDefault(); return undo(); }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyN' || e.key === '/') { e.preventDefault(); glide(aim('ilova')); (e.key === '/' ? $('#q') : qi).focus({ preventScroll: true }); }
  });

  const ptr = { x: 0, y: 0, sx: 0, sy: 0, on: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; ptr.x = e.clientX / vw * 2 - 1; ptr.y = 1 - e.clientY / vh * 2; ptr.on = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => ptr.on = 0);

  const TITLES = [
    ['Hisobot topshirish', 'Mijozga javob yozish', 'Jamoa yig‘ilishi', 'Shartnoma imzolash', 'Taqdimot tayyorlash', 'Sayt dizayni', 'Pochtani tozalash', 'Intervyu o‘tkazish', 'Smeta tuzish', 'Yangi loyiha rejasi', 'Hujjatlarni skanerlash'],
    ['Onamga qo‘ng‘iroq', 'Sovg‘a tanlash', 'Uyni yig‘ishtirish', 'Safar chiptasi', 'Velosiped ta’miri', 'Gullarga suv quyish', 'Rasmlarni saralash', 'Do‘stlar bilan kechki ovqat', 'Kiyim almashtirish', 'Pasportni yangilash', 'Mushukka ovqat'],
    ['Ingliz tili, 12-dars', 'Imtihon konspekti', 'Kitob: 30 sahifa', 'Kurs ishi', 'Python mashqlari', 'Kutubxonaga borish', 'Seminar savollari', 'Diplom mavzusi', 'Testni takrorlash', 'Ma’ruza yozuvlari', 'Lug‘at yodlash'],
    ['5 km yugurish', 'Tish shifokori', 'Dori ichish', '8 soat uyqu', 'Suv: 2 litr', 'Yoga, 20 daqiqa', 'Qon tahlili', 'Suzish', 'Sog‘lom nonushta', 'Ko‘z tekshiruvi', 'Piyoda yurish'],
    ['Elektr to‘lovi', 'Oylik byudjet', 'Ijara puli', 'Internet to‘lovi', 'Qarzni qaytarish', 'Jamg‘arma', 'Soliq hisoboti', 'Sug‘urta', 'Karta muddati', 'Xarajatlar ro‘yxati', 'Kommunal']
  ];
  const CZ = 14, TAN = Math.tan(20 * Math.PI / 180), CW = 3, CH = 1.32, TAU = Math.PI * 2;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  const GL = (() => {
    const cv = $('#gl'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const few = innerWidth <= 760, N = few ? 36 : 54, LAY = 5;
    const VS = `#version 300 es
layout(location=0) in vec2 q;layout(location=1) in vec4 a0;layout(location=2) in vec4 a1;layout(location=3) in vec4 a2;layout(location=4) in vec4 a3;layout(location=5) in vec4 a4;
uniform vec2 P;uniform vec3 F;out vec2 p;out vec3 wp,N;flat out vec4 C;flat out vec4 M;flat out vec3 X;
void main(){vec3 R=a1.xyz,U=a2.xyz;N=cross(R,U);float s=a0.w;p=q*(vec2(1.5,.66)+.55);
vec3 w=a0.xyz+(R*p.x+U*p.y)*s-N*a4.w*.034*s;wp=w;float d=14.-w.z;
X=vec3(clamp(F.y*(abs(d-F.x)-F.z)/F.x,0.,.42),a1.w,a2.w);C=a3;M=a4;
gl_Position=vec4(w.x*P.x,w.y*P.y,d*.96-.6,d);}`;
    const FS = `#version 300 es
precision highp float;in vec2 p;in vec3 wp,N;flat in vec4 C;flat in vec4 M;flat in vec3 X;uniform sampler2D T;uniform vec2 G;out vec4 o;
float bx(vec2 v,vec2 b,float r){vec2 k=abs(v)-b+r;return length(max(k,0.))+min(max(k.x,k.y),0.)-r;}
vec3 env(vec3 r){vec3 c=vec3(.32,.2,.95)*pow(max(dot(r,normalize(vec3(-.75,.45,.45))),0.),5.)*.75;c+=vec3(.05,.75,1.)*pow(max(dot(r,normalize(vec3(.85,.12,.45))),0.),6.)*.65;c+=vec3(.7,1.,.2)*pow(max(dot(r,normalize(vec3(.1,-.85,.4))),0.),7.)*.4;
float b=r.y*1.2+r.x*.5;c+=vec3(.85,.92,1.)*(smoothstep(.13,.0,abs(b-.5))*.38+smoothstep(.03,.0,abs(b-.72))*.3);return c;}
void main(){float coc=X.x,al=X.y,gw=X.z,kd=M.x,tn=M.y;vec3 c=C.rgb;float d=bx(p,vec2(1.5,.66),.2);float w=max(fwidth(d)*.8,coc);float m=smoothstep(w,-w,d);
if(kd<.5){if(m<.004)discard;vec3 e=mix(vec3(.03,.04,.07),c,.5+.3*gw);o=vec4(e,1.)*m*al;return;}
vec3 n=normalize(N),v=normalize(vec3(0,0,14)-wp);if(dot(n,v)<0.)n=-n;n=normalize(n+vec3(p.x*.05,p.y*.07,0.));
float g=clamp((p.y+.66)/1.32*.6+(p.x+1.5)/3.*.4,0.,1.);vec3 b=mix(vec3(.052,.068,.115),vec3(.105,.138,.23),g);b=mix(b,c*(.62+.38*g),tn);
float rim=exp(min(d,0.)*13.);b+=c*rim*(.34+.8*gw)*(1.-tn*.6);b+=vec3(.6,.7,.9)*smoothstep(.035+w,.0,abs(d+.012))*.13;
vec3 r=reflect(-v,n);float fr=.3+.7*pow(1.-max(dot(n,v),0.),3.);b+=env(r)*fr*(1.-tn*.5);
if(kd<1.5&&abs(p.x)<1.5&&abs(p.y)<.66){vec2 u=vec2(p.x/3.+.5,.5-p.y/1.32);vec2 z=1./G;vec2 id=vec2(mod(C.a,G.x),floor(C.a/G.x));vec2 t=(id+clamp(u,.01,.99))*z;vec4 s=texture(T,t);
if(coc>.006){float lod=log2(max(coc*190.,1.));vec2 k=coc*.5*z/vec2(3.,1.32);s=(textureLod(T,t+k,lod)+textureLod(T,t-k,lod)+textureLod(T,t+vec2(k.x,-k.y),lod)+textureLod(T,t+vec2(-k.x,k.y),lod))*.25;}
s*=1.-tn*.82;b=b*(1.-s.a)+s.rgb;}
if(kd>1.5)b*=.82;
float sh=exp(-max(d+.02,0.)*7.)*.42*(1.-m);vec3 gl=c*exp(-max(d,0.)*6.5)*gw*.55*(1.-m);float edge=smoothstep(.55,.3,d);
o=vec4(b*m+gl*edge,m*.985+sh*edge*(1.-gw*.6))*al;}`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
    const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg);
    const u = n => gl.getUniformLocation(pg, n), uP = u('P'), uF = u('F');
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const data = new Float32Array(N * LAY * 20), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 80, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const RGB = CATS.map(c => hex(c.c)), LIME = hex('#c6ff3d'), CYAN = hex('#27e0ff'), VIO = hex('#7c5cff');
    const nc = [0, 0, 0, 0, 0], np = [0, 0, 0, 0], quota = few ? [10, 12, 10, 4] : [18, 20, 12, 4];
    const bag = []; quota.forEach((n, p) => { for (let i = 0; i < n; i++) bag.push(p); });
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[bag[i], bag[j]] = [bag[j], bag[i]]; }
    const day = few ? [1, 8, 15, 22, 29] : [1, 13, 25, 32, 49];
    const K = Array.from({ length: N }, (_, i) => { const c = i % 5, p = bag[i]; return { i, c, p, ci: nc[c]++, pi: np[p]++, td: day.indexOf(i), r: rnd(), r2: rnd(), r3: rnd(), r4: rnd() }; });

    const GX = 6, GY = Math.ceil(N / 6), tw = 640, th = 282;
    const tex = gl.createTexture();
    const atlas = () => {
      const c = document.createElement('canvas'); c.width = GX * tw; c.height = GY * th; const g = c.getContext('2d');
      K.forEach(k => {
        const x = (k.i % GX) * tw, y = Math.floor(k.i / GX) * th, col = CATS[k.c].c, dn = k.r3 > .8 && k.p < 3 && k.td < 0; g.save(); g.translate(x, y);
        g.fillStyle = col; g.beginPath(); g.roundRect(42, 41, 24, 24, 8); g.fill();
        g.font = '600 27px Onest,sans-serif'; g.textBaseline = 'middle'; g.fillText(CATS[k.c].n, 80, 54);
        for (let b = 0; b < 4; b++) { const h = [10, 17, 24, 31][b]; g.fillStyle = b <= k.p ? (k.p === 3 ? '#ff5d5d' : '#dfe6f2') : 'rgba(255,255,255,.2)'; g.beginPath(); g.roundRect(552 + b * 13, 70 - h, 8, h, 4); g.fill(); }
        const s = TITLES[k.c][k.ci % 11]; let f = 47; do { g.font = `600 ${f}px Onest,sans-serif`; f -= 2; } while (g.measureText(s).width > 548 && f > 26);
        g.fillStyle = dn ? '#8c97ab' : '#f2f5fa'; g.fillText(s, 42, 136); if (dn) g.fillRect(40, 138, g.measureText(s).width + 5, 3.5);
        g.font = '500 27px Onest,sans-serif'; g.fillStyle = k.p === 3 ? '#ff8a8a' : '#98a2b5'; const d = dn ? 'Bajarildi' : k.td >= 0 || k.p === 3 ? 'Bugun' : ['Ertaga', 'Shu hafta', 'Juma', 'Dushanba', 'Muddatsiz'][Math.floor(k.r4 * 5)]; g.fillText(d, 42, 222);
        if (k.r2 > .45) { const n = 3 + Math.floor(k.r * 3), m = dn ? n : Math.floor(k.r3 * n); for (let j = 0; j < n; j++) { g.fillStyle = j < m ? col : 'rgba(255,255,255,.16)'; g.beginPath(); g.roundRect(600 - (n - j) * 43, 217, 35, 9, 5); g.fill(); } }
        else { g.lineWidth = 4; g.strokeStyle = col; g.fillStyle = col; g.beginPath(); g.roundRect(560, 202, 38, 38, 12); if (dn) { g.fill(); g.strokeStyle = '#06080d'; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(570, 222); g.lineTo(577, 229); g.lineTo(589, 214); } g.stroke(); }
        g.restore();
      });
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 6);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      gl.uniform2f(u('G'), GX, GY);
    };

    let hh = CZ * TAN, hw = hh, q = 1, focus = 14, sp = 0, gp = 0, lv = 0, rp = 0, pp = 0, cp = 0, T = 0, spot = [];
    const place = () => {
      sd = 99; const near = few ? 9 : 14, pts = []; spot = [];
      K.forEach((k, i) => {
        const nr = i < near, z = nr ? (i < 2 ? 5.6 + i : lerp(few ? -7 : -3.5, few ? -1 : 2.2, rnd())) : lerp(-28, -9, rnd()); let best = null, bd = -1;
        for (let j = 0; j < 60; j++) {
          const x = rnd() * 2.3 - 1.15, y = rnd() * 2.2 - 1.1;
          if (few ? (y > -.5 && y < .62) : (Math.abs(x) < (nr ? .78 : .7) && y > -.66 && y < .62) && !(y > -1 && y < -.2 && Math.abs(x) > .62)) continue;
          if (nr && !few && Math.abs(x) < .3 && y < 0) continue;
          if (nr && !few && y > -.44 && y < .62 && Math.abs(x) < .93) continue;
          if (nr && (y > .7 && y < 1.02 || y > .5 && Math.abs(x) < .42)) continue;
          if (i < 2 && (Math.abs(x) < .85 || Math.abs(y) < .55)) continue;
          let d = 9; for (const p of pts) if (p[2] === nr) d = Math.min(d, Math.hypot((p[0] - x) * hw / hh, p[1] - y)); if (d > bd) { bd = d; best = [x, y, nr]; }
        }
        best = best || [1.1, .9, nr]; pts.push(best); const s = (CZ - z) / CZ; spot.push([best[0] * hw * s, best[1] * hh * s, z]);
      });
    };
    const mk = () => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, a: 1, g: 0, t: 0, f: 1, r: 0, gg: 0, b: 0 });
    const base = (k, o) => { const c = RGB[k.c]; o.rx = o.ry = o.rz = o.g = o.t = 0; o.s = o.a = o.f = 1; o.r = c[0]; o.gg = c[1]; o.b = c[2]; };
    const tint = (o, c) => { o.r = c[0]; o.gg = c[1]; o.b = c[2]; };
    const ROW = few ? [4, 3, 2] : [8, 6, 4], HI = few ? 4 : 3;
    const mark = (k, o, cy, s, spin) => {
      let n = k.i, r = 0; while (n >= ROW[r] * HI) { n -= ROW[r] * HI; r++; } const cx = n % ROW[r], ry = Math.floor(n / ROW[r]);
      const gx = CW * s * 1.04, gy = CH * s * 1.07, bh = gy * HI, y = (1 - r) * (bh + gy * .62) + (1 - ry + (HI - 3) * .5) * gy, x = (cx - (ROW[0] - 1) / 2) * gx + y * .2, c = Math.cos(spin), q = Math.sin(spin);
      o.x = x * c; o.z = -x * q + 1; o.y = y + cy; o.ry = spin; o.s = s; o.t = 1; o.f = .12; o.g = .12; tint(o, [LIME, CYAN, VIO][r]);
    };
    const F = {
      intro(k, o) { mark(k, o, .3, few ? .25 : .31, 0); const u = out(span(load * 1.7 - (k.i / N) * .7, 0, .9)); o.a = u; o.s *= lerp(.4, 1, u); o.y += (1 - u) * -1.6; o.rx = (1 - u) * -1.5; },
      scatter(k, o) { const p = spot[k.i]; o.x = p[0]; o.y = p[1]; o.z = p[2]; o.rz = (k.r - .5) * .62; o.ry = -Math.sign(p[0]) * (.15 + k.r2 * .45); o.rx = (k.r3 - .5) * .6; o.f = 1.5; o.a = p[2] < -8 ? .82 : 1; if (few) o.s = .68; },
      vortex(k, o) { const t = k.i / N, a = t * TAU * 3.3 + sp * 5.5, R = few ? 2.9 : lerp(4.1, 5.6, k.r); o.x = Math.cos(a) * R * (few ? .78 : Math.min(1.45, hw / hh * .85)); o.y = Math.sin(a) * R * (few ? 1.25 : .92); o.z = lerp(-52, 7, t) + smooth(span(sp, .0, .48)) * 36; o.rz = a + Math.PI / 2; o.rx = 0; o.ry = 0; const c = .85; o.rz = Math.sin(a) * .5; o.ry = -Math.cos(a) * c; o.rx = Math.sin(a) * c; o.s = few ? .75 : 1.12; },
      cols(k, o) {
        const j = k.ci;
        if (few) { o.y = 3.35 - k.c * 1.12; o.x = -.72 + j * .62; o.z = 1.2 - j * 1.15; o.ry = -.42; o.s = .72; }
        else { const g = Math.min(3.35, hw * 2 * .168); o.s = g / 3.2; o.x = (k.c - 2) * g; o.y = -1.15 + j * .6 * o.s; o.z = 1.6 - j * 1.05; o.rx = -.2; o.ry = -(k.c - 2) * .07; }
        o.a = 1 - j * .055; o.f = .3; o.g = j ? 0 : .25;
      },
      tiers(k, o) {
        const l = 3 - k.p;
        if (few) { const n = [0, 4, 14, 26][l] + k.pi, r = Math.floor(n / 2); o.x = (n % 2 - .5) * 2.12; o.y = 3.4 - r * .92; o.z = (l ? -.6 : 1) - l * 1.4; o.s = l ? .64 : .66; o.a = clamp(1.25 - r * .13); }
        else { o.x = (k.pi - (quota[k.p] - 1) / 2) * 3.35; o.y = -.3 + l * 1.78; o.z = 2.9 - l * 4.4; o.rx = -.06 * l; o.a = [1, .94, .66, .4][l]; }
        o.g = l ? 0 : .95; o.f = .35;
      },
      today(k, o) {
        if (k.td >= 0) { const j = k.td; o.s = few ? .78 : .78; o.x = few ? 0 : hw * .3 + (j - 2) * .3; o.y = (few ? 3.1 : 2.5) - j * (few ? 1.12 : .97); o.z = few ? 1 : 2.4; o.ry = few ? 0 : -.2; o.rx = -.05; o.g = .42; o.f = .25; }
        else { const a = k.r * TAU; o.x = Math.cos(a) * hw * lerp(.9, 2.2, k.r2); o.y = Math.sin(a) * hh * lerp(.6, 1.9, k.r3); o.z = lerp(-26, -11, k.r4); o.rz = (k.r - .5) * 2; o.ry = (k.r2 - .5) * 1.5; o.a = .3; }
      },
      floor(k, o) { const C = few ? 4 : 9, x = k.i % C, r = Math.floor(k.i / C); o.x = (x - (C - 1) / 2) * 3.3; o.z = 6.5 - r * 2.5; o.y = -4.9 + Math.sin(x * .7 + r * .6 + T * .5) * .16 + wave.v * Math.sin(Math.hypot(x - C / 2, r) * 1.3 - (1 - wave.v) * 11) * 1.1; o.rx = -1.36; o.a = .85; o.g = .12 + wave.v * .8; o.f = 0; },
      ribbon(k, o) { const t = k.i / N, x = (t * 3.4 - .7 - gp * 1.5) * 2 * hw, w = x * (few ? .8 : .36); o.x = x; o.y = Math.sin(w) * .95 - (few ? 3.1 : 2.9); o.z = -1.5 + Math.cos(w) * 2.4; o.rz = Math.cos(w) * .42; o.ry = -.5 * Math.sin(w); o.rx = .35 * Math.cos(w * 1.3); o.s = few ? .8 : .95; o.a = .9; },
      drum(k, o) {
        const d = 3 - k.p - lv, n = few ? 4 : 6, v = k.pi < n, th = clamp(d, -2.5, 2.5) * 1.02, cy = few ? 2.1 : .15, s = few ? .66 : 1.02, j = k.pi % n, rows = Math.ceil(Math.min(quota[k.p], n) / 2);
        const ly = ((rows - 1) / 2 - Math.floor(j / 2)) * 1.62 * s, R = few ? 5 : 7.4; o.s = s; o.rx = -th;
        o.y = cy + Math.sin(-th) * R + ly * Math.cos(th); o.z = (Math.cos(th) - 1) * R + (few ? 0 : 1) + ly * Math.sin(-th); o.x = (few ? 0 : hw * .46) + (j % 2 - .5) * 3.2 * s + (few ? 0 : (Math.floor(j / 2) - 1) * .34);
        if (!v) { const a = k.r * TAU; o.x += Math.cos(a) * 5; o.y += Math.sin(a) * 3.4; o.z -= 9 + k.r2 * 9; o.a = .22; } else o.a = 1 - smooth(span(Math.abs(d), .35, 1.1)) * .8;
        o.ry = few ? 0 : -.3; o.g = v ? (1 - span(Math.abs(d), 0, .6)) * .6 : 0; o.f = .35;
      },
      ring(k, o) { const n = k.i % 2, a = k.i / N * TAU * 1 + T * .035 + rp * 1.7, e = n ? 1.02 : 1.42; o.x = Math.cos(a) * hw * (few ? 1.3 : .98) * e; o.y = Math.sin(a) * hh * (few ? .98 : 1.02) * e; o.z = (n ? -1 : -6) + Math.sin(a * 2) * 1.6; o.ry = -Math.cos(a) * .7; o.rx = Math.sin(a) * .65; o.rz = Math.sin(a * 2) * .2; o.s = few ? .62 : .8; o.a = n ? .95 : .6; },
      piles(k, o) {
        const n = shape[k.c], on = k.ci < n, s = few ? .232 : Math.min(.56, hw * .053), g = CW * s * 1.13; o.s = s; o.x = (few ? 0 : hw * .4) + (k.c - 2) * g; o.y = (few ? .9 : -1.5) + k.ci * (few ? .36 : .62);
        o.z = 1.5; o.rx = -1.12; o.ry = 0; o.f = .08; o.t = .88; o.g = k.ci === n - 1 ? .5 : .08; const c = db.cats[k.c]; if (c) tint(o, hex(c.c));
        if (!on) { o.y = (few ? .35 : -2.7) - 4; o.z = -6; o.a = 0; }
        const r = clamp(pp * 1.35 - k.ci * .03 + .35); o.y += (1 - r) * 3;
      },
      drift(k, o) { const a = k.r * TAU, d = lerp(.35, 1.5, k.r2), z = lerp(-20, -5, k.r3), s = (CZ - z) / CZ; o.x = Math.cos(a) * hw * d * s; o.y = Math.sin(a) * hh * d * s; o.z = z; o.rz = (k.r4 - .5) * 1.1; o.ry = (k.r - .5) * 1.2; o.rx = (k.r2 - .5); o.a = .6; o.f = 1.5; },
      mark(k, o) { mark(k, o, few ? 1.15 : 1.35, few ? .25 : .3, (1 - smooth(cp)) * -.75 + Math.sin(T * .35) * .13); }
    };
    const A = mk(), B = mk(), O = Array.from({ length: N }, mk), V = Array.from({ length: N }, mk); let warm = 0;
    const ord = K.map(k => k.i), KEYS = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'a', 'g', 't', 'f', 'r', 'gg', 'b'];
    const state = (s, intro) => {
      if (intro < 1) return ['intro', 'scatter', intro, 1];
      let k = 0; while (k + 1 < stops.length && s >= stops[k + 1].a) k++;
      return k ? [stops[k - 1].f, stops[k].f, span(s, stops[k].a, stops[k].b), 0] : ['scatter', 'scatter', 1, 0];
    };
    const size = () => { const w = Math.round(vw * q), h = Math.round(vh * q); if (cv.width === w && cv.height === h) return; cv.width = w; cv.height = h; hh = CZ * TAN; hw = hh * vw / vh; gl.viewport(0, 0, cv.width, cv.height); place(); };
    const draw = (time, s, intro, dt) => {
      T = still ? 0 : time; sp = s / Math.max(1, L.topH - vh); gp = span(s, L.toifalar - vh, L.toifalar + L.toifalarH); rp = (s - L.tezkor) / vh; pp = span(s, L.statistika - vh * .6, L.statistika + vh * .2); cp = span(s, L.boshlash - vh * .5, L.boshlash + vh);
      const l = clamp((s - L.muhimlik) / Math.max(1, L.muhimlikH - vh)) * 3.999, f = Math.floor(l); lv = Math.min(3, f + (f < 3 ? smooth(span(l - f, .62, 1)) : 0));
      const [a, b, t, first] = state(s, intro), busy = t > 0 && t < 1;
      const mx = ptr.sx * hw, my = ptr.sy * hh;
      for (let i = 0; i < N; i++) {
        const k = K[i], o = O[i]; base(k, B); F[b](k, B);
        if (busy || (t === 0 && a !== b)) {
          base(k, A); F[a](k, A); const lag = first ? .5 : .34, w = clamp(t * (1 + lag) - lag * (first ? k.r2 : k.r)), e = inOut(w), h = Math.pow(Math.sin(e * Math.PI), 2);
          for (const c of KEYS) o[c] = lerp(A[c], B[c], e);
          const an = k.r3 * TAU; o.x += Math.cos(an) * h * (first ? .6 : 1.3); o.y += Math.sin(an) * h * (first ? .6 : 1); o.z += h * (k.r4 - .35) * (first ? 9 : 5);
          if (!still) { if (k.r > .62) o.ry += TAU * e * (k.r4 > .5 ? 1 : -1); else if (k.r < .22) o.rx += TAU * e * (k.r4 > .5 ? 1 : -1); }
        } else for (const c of KEYS) o[c] = B[c];
        if (!still) { o.y += Math.sin(T * .55 + k.r * 20) * .16 * o.f; o.rz += Math.sin(T * .4 + k.r2 * 20) * .035 * o.f; o.ry += Math.sin(T * .33 + k.r3 * 20) * .09 * o.f; }
        o.x -= ptr.sx * (o.z - 1) * .05; o.y -= ptr.sy * (o.z - 1) * .035; o.rx += clamp(vel * .00011, -.16, .16) * o.f;
        if (ptr.on && o.f > .1) { const d = (CZ - o.z) / CZ, dx = mx * d - o.x, dy = my * d - o.y, n = Math.exp(-(dx * dx + dy * dy) / 5) * Math.min(1, o.f); o.ry += dx * n * .28; o.rx -= dy * n * .4; o.z += n * .9; o.g += n * .5; }
        const v = V[i];
        if (!warm || still) Object.assign(v, o);
        else {
          const m = 1 - Math.exp(-dt * (4.6 + k.r2 * 2.6)), mr = 1 - Math.exp(-dt * (3.8 + k.r3 * 1.8));
          for (const c of KEYS) {
            const d = o[c] - v[c];
            v[c] += c === 'rx' || c === 'ry' || c === 'rz' ? (d - TAU * Math.round(d / TAU)) * mr : d * m;
          }
        }
      }
      warm = 1;
      ord.sort((i, j) => V[i].z - V[j].z);
      let c = 0;
      for (const i of ord) {
        const o = V[i], d = CZ - o.z; if (d < 1.2) continue;
        const al = o.a * smooth(span(d, 1.6, 5)) * (1 - smooth(span(d, 34, 58))); if (al < .004) continue;
        const cx = Math.cos(o.rx), sx = Math.sin(o.rx), cy = Math.cos(o.ry), sy = Math.sin(o.ry), cz = Math.cos(o.rz), sz = Math.sin(o.rz);
        const rx = cz * cy, ry = sz * cy, rz = -sy, ux = cz * sy * sx - sz * cx, uy = sz * sy * sx + cz * cx, uz = cy * sx;
        const nx = ry * uz - rz * uy, ny = rz * ux - rx * uz, nz = rx * uy - ry * ux, front = nx * -o.x + ny * -o.y + nz * d > 0, far = d > 24;
        for (let j = 0; j < LAY; j++) {
          if (far && j < LAY - 1) continue;
          const last = j === LAY - 1, ly = front ? LAY - 1 - j : j, p = c++ * 20;
          data[p] = o.x; data[p + 1] = o.y; data[p + 2] = o.z; data[p + 3] = o.s; data[p + 4] = rx; data[p + 5] = ry; data[p + 6] = rz; data[p + 7] = al; data[p + 8] = ux; data[p + 9] = uy; data[p + 10] = uz; data[p + 11] = o.g;
          data[p + 12] = o.r; data[p + 13] = o.gg; data[p + 14] = o.b; data[p + 15] = i; data[p + 16] = last ? (front ? 1 : 2) : 0; data[p + 17] = o.t; data[p + 18] = 0; data[p + 19] = ly;
        }
      }
      focus = lerp(focus, { tiers: 11, today: 11.6, drum: 13, floor: 12, piles: 12.5, mark: 13 }[b] || 14, 1 - Math.exp(-dt * 2));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(uP, CZ / hw, CZ / hh); gl.uniform3f(uF, focus, .34, b === 'cols' || b === 'tiers' || b === 'ribbon' ? 4.5 : 2.6);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, c * 20); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, c);
    };
    q = Math.min(devicePixelRatio || 1, few ? 1.75 : 1.6);
    let slow = 0;
    const pace = dt => { slow = lerp(slow, dt > .024 ? 1 : 0, .02); if (slow > .6 && q > .8) { q = Math.max(.8, q * .82); slow = 0; cv.width = Math.round(vw * q); cv.height = Math.round(vh * q); gl.viewport(0, 0, cv.width, cv.height); } };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.style.display = 'none'; });
    return { size, draw, atlas, pace };
  })();

  const dom = s => {
    const H = L.topH - vh, p = s / H;
    if (p < 1.2) {
      const t = span(p, .006, .13), e = t * t * t * (1.9 - .9 * t);
      el.hl.style.visibility = t >= 1 ? 'hidden' : 'visible';
      if (t < 1) {
        el.l1.style.transform = `translate3d(${-e * 62}vw,${-e * 6}vh,0) scale(${1 + e * .9})`; el.l2.style.transform = `translate3d(${e * 62}vw,${e * 6}vh,0) scale(${1 + e * .9})`;
        el.l1.style.opacity = el.l2.style.opacity = 1 - smooth(span(t, .4, 1));
      }
      const h = smooth(span(p, .002, .05)); el.hu.style.opacity = 1 - h; el.hu.style.transform = `translate3d(0,${h * 70}px,0)`; el.hu.style.visibility = h >= 1 ? 'hidden' : 'visible';
      let m = 0;
      caps.forEach(c => {
        const i = inOut(span(p, c.a - .012, c.a + .042)), o = inOut(span(p, c.b - .045, c.b)), v = i * (1 - o); m = Math.max(m, v);
        c.e.style.visibility = v > .005 ? 'visible' : 'hidden'; c.e.style.opacity = v; c.e.style.transform = `translate3d(0,${(1 - i) * 110 - o * 90}px,0)`;
      });
      el.st.style.setProperty('--sc', m.toFixed(3));
    }
    if (s > L.ilova - vh && s < L.ilova + L.ilovaH) {
      const k = still ? 1 : 1 - Math.pow(1 - span(s, L.app - vh * 1.04, L.app - vh * .1), 3);
      el.app.style.transform = k >= .999 ? 'none' : `translate3d(0,${(1 - k) * 90}px,0) rotateX(${(1 - k) * 48}deg) scale(${lerp(.8, 1, k)})`;
    }
    if (s > L.toifalar - vh && s < L.toifalar + L.toifalarH) {
      const x = clamp(s - L.toifalar, 0, L.tx); el.track.style.transform = `translate3d(${-x}px,0,0)`; el.glb.style.transform = `scaleX(${x / L.tx})`;
      pns.forEach(n => { const r = (n.x - x + n.w / 2 - vw / 2) / vw; if (Math.abs(r) < 1.4) n.i.style.transform = `translate3d(${-r * 8.5}%,0,0) scale(${1.02 + Math.abs(r) * .05})`; });
    }
    if (s > L.muhimlik - vh && s < L.muhimlik + L.muhimlikH) { const i = Math.min(3, Math.floor(clamp((s - L.muhimlik) / (L.muhimlikH - vh)) * 3.999 + .2)); lvs.forEach((e, j) => e.classList.toggle('on', i === j)); }
    if (s > L.tezkor - vh * .35 && s < L.tezkor + L.tezkorH) typing();
    if (s > L.ft - vh) {
      const k = span(s, L.ft - vh, L.end), w = still ? 1 : out(span(k, .12, 1));
      fw.forEach((e, i) => e.style.transform = `translate3d(0,${(1 - w) * (34 + i * 26)}%,0)`); fti.style.transform = `translate3d(0,${(1 - k) * -9}%,0)`;
    }
    const r = s / vh; bls[0].style.transform = `translate3d(${Math.sin(r * .3) * 34}vw,${(1 - Math.cos(r * .22)) * 26}vh,0)`; bls[1].style.transform = `translate3d(${(Math.cos(r * .26) - 1) * 32}vw,${Math.sin(r * .31) * 30}vh,0)`; bls[2].style.transform = `translate3d(${Math.sin(r * .21) * -30}vw,${Math.sin(r * .37) * -24}vh,0)`;
    el.dt.style.transform = `translate3d(${-ptr.sx * 12}px,${ptr.sy * 12 - (s * .06) % 44}px,0)`;
    el.nav.classList.toggle('sc', s > vh * .35);
    const at = s + vh * .5; let on = null;
    links.forEach(a => { const id = a.hash.slice(1); if (at >= L[id] && at < L[id] + L[id + 'H'] + (id === 'savollar' ? -vh * .2 : 0)) on = a; });
    if (dom.on !== on || dom.w !== vw) { dom.on = on; dom.w = vw; links.forEach(a => a.classList.toggle('on', a === on)); el.navu.style.opacity = on ? 1 : 0; if (on) el.navu.style.transform = `translateX(${on._x + 16}px) scaleX(${(on._w - 32) / 100})`; }
  };

  let last = performance.now(), t0 = 0, prev = -1, pmx = 0;
  const frame = now => {
    const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now;
    if (fly) { const k = span(now, fly.t, fly.t + fly.d); sc = tgt = lerp(fly.a, fly.b, inOut(k)); scrollTo(0, sc); if (k >= 1) { const f = fly.f; fly = null; if (f) f(); } }
    else if (Math.abs(tgt - sc) > .4) { sc = lerp(sc, tgt, 1 - Math.exp(-dt * 3.9)); if (Math.abs(tgt - sc) <= .4) sc = tgt; scrollTo(0, sc); }
    else if (Math.abs(scrollY - sc) > 1.5) sc = tgt = scrollY;
    const y = Math.abs(scrollY - sc) < 1.5 ? sc : scrollY, b = ss; ss = still ? y : lerp(ss, y, 1 - Math.exp(-dt * 8.5)); if (Math.abs(ss - y) < .05) ss = y;
    vel = lerp(vel, dt ? (ss - b) / dt : 0, 1 - Math.exp(-dt * 3)); ptr.sx = lerp(ptr.sx, ptr.x, 1 - Math.exp(-dt * 2.6)); ptr.sy = lerp(ptr.sy, ptr.y, 1 - Math.exp(-dt * 2.6));
    wave.v = Math.max(0, wave.v - dt * .42);
    const mv = Math.abs(ptr.sx - pmx) > .0008;
    if (ss !== prev || mv) { dom(ss); prev = ss; pmx = ptr.sx; }
    if (GL && ss < L.ft + vh * .3) { GL.draw(now / 1000, ss, t0 && !still ? span(now, t0, t0 + 4200) : still ? 1 : 0, dt); if (t0 && raw < .2 && now - t0 > 5000) GL.pace(raw); }
    requestAnimationFrame(frame);
  };

  const noise = () => { const c = document.createElement('canvas'); c.width = c.height = 180; const g = c.getContext('2d'), d = g.createImageData(180, 180); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); $('#gr').style.background = `url(${c.toDataURL()})`; };
  const boot = async () => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const go = location.hash.slice(1); scrollTo(0, 0); noise(); render(); measure();
    const n = $('#ldn'), s = performance.now(), dur = still ? 100 : 2000; let ok = false;
    const meter = t => { const k = span(t, s, s + dur); load = smooth(k); n.textContent = Math.round(load * 100); if (k < 1 || !ok) requestAnimationFrame(meter); else open(go); };
    requestAnimationFrame(meter);
    if (GL) { $('#ld').classList.add('g'); GL.atlas(); }
    last = performance.now(); requestAnimationFrame(frame);
    const fonts = Promise.all(['600 40px Onest', '500 27px Onest', '700 80px Unbounded', '600 40px Unbounded'].map(f => document.fonts.load(f, 'Ish o‘g‘')));
    await Promise.race([fonts.catch(() => 0), new Promise(r => setTimeout(r, 2600))]);
    if (GL) GL.atlas();
    measure(); ok = true;
  };
  const open = go => {
    $('#ld').classList.add('out'); t0 = performance.now() + 450;
    setTimeout(() => { document.body.classList.remove('boot'); measure(); if (go && L[go] !== undefined) glide(aim(go)); }, still ? 0 : 1150);
  };
  new ResizeObserver(() => { clearTimeout(measure.t); measure.t = setTimeout(() => { measure(); prev = -1; }, 120); }).observe(document.body);
  addEventListener('resize', () => { measure(); prev = -1; });
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { const d = valid(JSON.parse(e.newValue)); if (d) { db = d; render(); } } catch (x) { return; } } });
  boot();
})();
