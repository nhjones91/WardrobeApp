'use strict';
/* Wardrobe — a tiny on-device app. Data lives in IndexedDB in this browser. */

const DEFAULT_CATS = ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Shoes', 'Bags', 'Accessories', 'Jewellery', 'Activewear', 'Other'];
let CATS = (() => {
  try { const c = JSON.parse(localStorage.getItem('wardrobe.cats')); if (Array.isArray(c) && c.length) return c; } catch {}
  return DEFAULT_CATS.slice();
})();
const saveCats = () => { try { localStorage.setItem('wardrobe.cats', JSON.stringify(CATS)); } catch {} };
const DEFAULT_SUBS = {
  Tops: ['Long sleeve', 'Short sleeve', 'T-shirts', 'Tank tops', 'Crop tops'],
  Bottoms: ['Pants', 'Jeans', 'Skirts', 'Shorts', 'Leggings'],
};
const DEFAULT_STYLES = { Bottoms: ['High-waisted', 'Mid-rise', 'Low-rise', 'Linen', 'Baggy', 'Wide-leg'] };
let SUBS = (() => {
  try { const x = JSON.parse(localStorage.getItem('wardrobe.subs')); if (x && typeof x === 'object' && !Array.isArray(x)) return x; } catch {}
  return JSON.parse(JSON.stringify(DEFAULT_SUBS));
})();
// one-off: make sure Bottoms offers Pants as a type
try { if (!localStorage.getItem('wardrobe.mig.pants')) { const l = SUBS.Bottoms; if (Array.isArray(l) && !l.some(x => /^pants$/i.test(x))) { l.unshift('Pants'); localStorage.setItem('wardrobe.subs', JSON.stringify(SUBS)); } localStorage.setItem('wardrobe.mig.pants', '1'); } } catch {}
let STYLES = (() => {
  try { const x = JSON.parse(localStorage.getItem('wardrobe.styles')); if (x && typeof x === 'object' && !Array.isArray(x)) return x; } catch {}
  return JSON.parse(JSON.stringify(DEFAULT_STYLES));
})();
const saveStyles = () => { try { localStorage.setItem('wardrobe.styles', JSON.stringify(STYLES)); } catch {} };
const saveSubs = () => { try { localStorage.setItem('wardrobe.subs', JSON.stringify(SUBS)); } catch {} };
let COLLS = (() => {
  try { const x = JSON.parse(localStorage.getItem('wardrobe.colls')); if (Array.isArray(x)) return x; } catch {}
  return ['Going out'];
})();
let LOCS = (() => { try { const x = JSON.parse(localStorage.getItem('wardrobe.locs')); if (Array.isArray(x)) return x; } catch {} return ['Bedroom', 'Dressing room']; })();
let LOCSUBS = (() => { try { const x = JSON.parse(localStorage.getItem('wardrobe.locsubs')); if (x && typeof x === 'object' && !Array.isArray(x)) return x; } catch {} return { 'Dressing room': ['Work rail', 'Spare rail', 'Wardrobe'] }; })();
const saveLocs = () => { try { localStorage.setItem('wardrobe.locs', JSON.stringify(LOCS)); } catch {} };
const saveLocSubs = () => { try { localStorage.setItem('wardrobe.locsubs', JSON.stringify(LOCSUBS)); } catch {} };
const saveColls = () => { try { localStorage.setItem('wardrobe.colls', JSON.stringify(COLLS)); } catch {} };
const P = (...d) => d.map(x => `<path d="${x}"/>`).join('');
const IC = {
  hanger: P('M12 8.2V7.4a2.2 2.2 0 1 0-2.2-2.2', 'M12 8.2 3.3 14.6c-.9.7-.4 2.1.7 2.1h16c1.1 0 1.6-1.4.7-2.1Z'),
  top: P('M8.5 3.5 3.2 6.4l1.9 4 2.4-1.1V20h9V9.3l2.4 1.1 1.9-4-5.3-2.9c-.7 1.3-1.9 2-3.5 2s-2.8-.7-3.5-2Z'),
  bottoms: P('M7 3.5h10l1.3 17h-4.5L12 9.5l-1.8 11H5.7Z'),
  dress: P('M9.3 3.5 8.6 9 5 20.5h14L15.4 9l-.7-5.5', 'M8.6 9h6.8', 'M9.3 3.5c.4 1.5 1.3 2.3 2.7 2.3s2.3-.8 2.7-2.3'),
  coat: P('M9.2 3.5 6.2 5 3.6 18.4l3 .8L8 11.6V21h8v-9.4l1.4 7.6 3-.8L17.8 5l-3-1.5L12 9.5Z', 'M12 9.5V21'),
  shoe: P('M3 16.5V11l3.2 1.2c1.6.6 3.2.4 4.5-.6L13 10l1.2 1.4c.9 1.1 2.1 1.8 3.5 2.1l2.8.6c.8.2 1.5.9 1.5 1.8v.6c0 .5-.4.9-.9.9H3.9c-.5 0-.9-.4-.9-.9Z', 'M3 19.2h18'),
  bag: P('M5.2 8.5h13.6l1 11.8H4.2Z', 'M9 8.5V7a3 3 0 0 1 6 0v1.5'),
  shades: P('M2.8 9.5h18.4', 'M4.4 9.5v3.2a3 3 0 0 0 6 0V9.5', 'M13.6 9.5v3.2a3 3 0 0 0 6 0V9.5', 'M10.4 10.8h3.2'),
  gem: P('M7.2 4h9.6l3.7 5.3L12 20.3 3.5 9.3Z', 'M3.5 9.3h17', 'M9.7 4 8.3 9.3 12 20.3l3.7-11L14.3 4'),
  active: P('M5.5 4h13l1.4 6-1 9.5h-5.3L12 12.5l-1.6 7H5.1l-1-9.5Z'),
  hat: P('M5 14.5a7 7 0 0 1 14 0', 'M2.8 14.5h18.4V17H2.8Z'),
  tag: P('M3.5 12.7V4.5h8.2l8.8 8.8-8.2 8.2Z', 'M8 8.5h.01'),
  bed: P('M3 19V6', 'M3 15h18v4', 'M21 15v-3a3 3 0 0 0-3-3h-7v6', 'M6.8 12.2h.01'),
  mirror: P('M12 2.8c3.2 0 5.4 3.5 5.4 7.8S15.2 18.4 12 18.4s-5.4-3.5-5.4-7.8S8.8 2.8 12 2.8Z', 'M12 18.4v3', 'M8.5 21.4h7'),
  pin: P('M12 21s6.3-5.4 6.3-10.8a6.3 6.3 0 1 0-12.6 0C5.7 15.6 12 21 12 21Z') + '<circle cx="12" cy="10.2" r="2.2"/>',
  spark: P('M11.5 3c.6 4.2 2.6 6.2 6.8 6.8-4.2.6-6.2 2.6-6.8 6.8-.6-4.2-2.6-6.2-6.8-6.8C8.9 9.2 10.9 7.2 11.5 3Z', 'M18.5 15.5c.2 1.3.8 1.9 2.1 2.1-1.3.2-1.9.8-2.1 2.1-.2-1.3-.8-1.9-2.1-2.1 1.3-.2 1.9-.8 2.1-2.1Z'),
  camera: P('M3.5 8.5h3.2L8.2 6h7.6l1.5 2.5h3.2v11h-17Z') + '<circle cx="12" cy="13.5" r="3.4"/>',
};
const ico = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || IC.tag}</svg>`;
const ICONS = { Tops: 'top', Bottoms: 'bottoms', Dresses: 'dress', Outerwear: 'coat', Shoes: 'shoe', Bags: 'bag', Accessories: 'shades', Jewellery: 'gem', Activewear: 'active', Other: 'tag' };

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const fmtDate = s => s ? new Date(s + 'T00:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/* ---------- storage ---------- */
const db = (() => {
  let p;
  const open = () => p ||= new Promise((res, rej) => {
    const r = indexedDB.open('wardrobe', 2);
    r.onupgradeneeded = () => { for (const n of ['items', 'outfits', 'bodies']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const tx = async (store, mode, fn) => {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode);
      const req = fn(t.objectStore(store));
      t.oncomplete = () => res(req && req.result);
      t.onerror = t.onabort = () => rej(t.error);
    });
  };
  return {
    all: s => tx(s, 'readonly', o => o.getAll()),
    put: (s, v) => tx(s, 'readwrite', o => o.put(v)),
    del: (s, id) => tx(s, 'readwrite', o => o.delete(id)),
    clear: s => tx(s, 'readwrite', o => o.clear()),
  };
})();

/* ---------- state ---------- */
const ALL = '__all__', NONE = '__none__';
const state = { items: [], outfits: [], bodies: [], tab: 'wardrobe', q: '', cat: null, sub: 'All', fcat: 'All', style: 'All' };
const itemById = id => state.items.find(i => i.id === id);

async function load() {
  state.items = (await db.all('items')).sort((a, b) => b.createdAt - a.createdAt);
  state.outfits = (await db.all('outfits')).sort((a, b) => b.createdAt - a.createdAt);
  state.bodies = (await db.all('bodies')).sort((a, b) => b.createdAt - a.createdAt);
  for (const i of state.items) {
    if (!Array.isArray(i.subs)) i.subs = i.sub ? [i.sub] : [];
    delete i.sub;
    if (!Array.isArray(i.tags)) i.tags = [];
    if (!Array.isArray(i.styles)) i.styles = [];
    if (typeof i.loc !== 'string') i.loc = '';
    if (typeof i.locSub !== 'string') i.locSub = '';
    if (!Array.isArray(i.photos)) i.photos = i.photo ? [i.photo] : [];
    delete i.photo;
    if (typeof i.qty !== 'number' || i.qty < 1) i.qty = 1;
  }
}
const isColl = () => typeof state.cat === 'string' && state.cat.startsWith('coll:');
const collName = () => state.cat.slice(5);
const isLoc = () => typeof state.cat === 'string' && state.cat.startsWith('loc:');
const locName = () => state.cat.slice(4);

/* ---------- derived numbers ---------- */

/* ---------- helpers ---------- */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 1800);
}

function readPhoto(file, max = 900) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height);
      cx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not read that image')); };
    img.src = url;
  });
}

const ICON_RULES = [
  [/coat|jacket|outer|blazer|puffer|trench|parka/i, 'coat'], [/dress|gown/i, 'dress'],
  [/shoe|sneaker|boot|heel|sandal|footwear|flat/i, 'shoe'], [/bag|purse|clutch|tote/i, 'bag'],
  [/jewel|ring|necklace|earring|bracelet/i, 'gem'], [/active|gym|sport|workout/i, 'active'],
  [/swim|bikini|beach/i, 'top'], [/hat|cap\b|beanie/i, 'hat'],
  [/scarf|accessor|belt|glove|sunglass/i, 'shades'], [/bottom|pant|jean|trouser|skirt|short|legging/i, 'bottoms'],
  [/top|shirt|tee|blouse|knit|jumper|sweater|hoodie|cardigan/i, 'top'],
];
const iconFor = name => ico(ICONS[name] || (ICON_RULES.find(([re]) => re.test(name || '')) || [])[1] || 'tag');
/* ---------- background removal (runs on the device, model downloads once) ---------- */
const BG_LIB = 'https://esm.sh/@imgly/background-removal@1.5.8?deps=onnxruntime-web@1.21.0-dev.20250114-228dd16893';
let bgLib = null;
async function removeBg(dataUrl, onStatus) {
  if (!bgLib) bgLib = import(BG_LIB).catch(e => { bgLib = null; throw e; });
  const m = await bgLib, run = m.removeBackground || m.default;
  const input = await (await fetch(dataUrl)).blob();
  const out = await run(input, {
    model: 'isnet_quint8', output: { format: 'image/png' },
    progress: (key, cur, total) => {
      if (onStatus && String(key).startsWith('fetch') && total) onStatus(`Downloading cut-out model… ${Math.round(cur / total * 100)}% (first time only)`);
      else if (onStatus && String(key).startsWith('compute')) onStatus('Removing background…');
    },
  });
  // re-encode (webp where supported) to keep stored photos small; keeps transparency
  const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(out); });
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  c.getContext('2d').drawImage(img, 0, 0); URL.revokeObjectURL(img.src);
  return c.toDataURL('image/webp', 0.85);
}
const rmbgOn = () => { try { return localStorage.getItem('wardrobe.rmbg') !== '0'; } catch { return true; } };

const thumb = (i, cls = '') => i && i.photos && i.photos[0] ? `<img src="${i.photos[0]}" alt="" ${cls}>` : `<span>${iconFor(i?.category)}</span>`;

/* ---------- sheet ---------- */
const sheet = $('#sheet');
const openSheet = html => { sheet.innerHTML = `<div class="sheet">${html}</div>`; if (!sheet.open) sheet.showModal(); };
const closeSheet = () => sheet.open && sheet.close();
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

/* ---------- views ---------- */
function render() {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === state.tab));
  $('#title').textContent = state.tab === 'wardrobe' ? (state.cat === ALL ? 'All items' : isColl() ? collName() : isLoc() ? locName() : state.cat || 'Wardrobe') : { outfits: 'Outfits', stats: 'Insights' }[state.tab];
  const n = state.cat ? catItems().length : state.items.length;
  $('#count').textContent = state.tab === 'wardrobe' ? `${n} item${n === 1 ? '' : 's'}` : '';
  $('#fab').classList.toggle('hide', state.tab === 'stats');
  const v = $('#view');
  if (state.tab === 'wardrobe') v.innerHTML = state.cat ? catView() : homeView();
  else if (state.tab === 'outfits') v.innerHTML = outfitsView();
  else v.innerHTML = statsView();
}

// every word must appear somewhere (name, colour, type, location, notes…); plurals and hyphens are forgiven
const flat = t => String(t || '').toLowerCase().replace(/[-_]/g, ' ');
const matches = (i, q) => {
  if (!q) return true;
  const hay = flat([i.name, i.color, i.brand, i.category, i.subs.join(' '), i.styles.join(' '), i.tags.join(' '), i.loc, i.locSub, i.size, i.notes].join(' '));
  return flat(q).split(/[\s,]+/).filter(Boolean).every(w => hay.includes(w) || (w.length > 3 && w.endsWith('s') && hay.includes(w.slice(0, -1))));
};
const catItems = () => state.cat === ALL ? state.items : isColl() ? state.items.filter(i => i.tags.includes(collName())) : isLoc() ? state.items.filter(i => i.loc === locName()) : state.items.filter(i => i.category === state.cat);

// pictures only: the name shows when you open an item (or here, if it has no photo yet)
const itemCard = i => `
  <button class="card pic" data-item="${i.id}" title="${esc(i.name)}" aria-label="${esc(i.name)}">
    <div class="ph">${thumb(i)}</div>
    ${i.qty > 1 ? `<span class="qty">×${i.qty}</span>` : ''}
    ${i.photos[0] ? '' : `<div class="meta"><div class="nm">${esc(i.name)}</div></div>`}
  </button>`;
const searchBox = ph => `<input class="search" id="q" type="search" placeholder="${ph}" value="${esc(state.q)}">`;

function homeView() {
  const q = state.q.trim().toLowerCase();
  if (q) {
    const list = state.items.filter(i => matches(i, q));
    return searchBox('Search all your clothes…') + (list.length ? `<div class="grid pics">${list.map(itemCard).join('')}</div>` : `<div class="empty">Nothing matches.</div>`);
  }
  const tile = (key, icon, name, n) => `<button class="cat-tile" data-opencat="${esc(key)}"><span class="ic">${icon}</span><b>${esc(name)}</b><span class="muted">${n} item${n === 1 ? '' : 's'}</span></button>`;
  const tiles = tile(ALL, ico('hanger'), 'All items', state.items.length)
    + allCats().map(c => tile(c, iconFor(c), c, state.items.filter(i => i.category === c).length)).join('');
  const locIcon = n => ico(/bed/i.test(n) ? 'bed' : /dress|wardrobe|closet|walk/i.test(n) ? 'mirror' : 'pin');
  const locs = allLocs().map(c => tile('loc:' + c, locIcon(c), c, state.items.filter(i => i.loc === c).length)).join('');
  const colls = allColls().map(c => tile('coll:' + c, ico('spark'), c, state.items.filter(i => i.tags.includes(c)).length)).join('');
  return `${searchBox('Search all your clothes…')}
    <div class="cat-grid">${tiles}</div>
    ${locs ? `<h3 class="sec">Locations</h3><div class="cat-grid">${locs}</div>` : ''}
    ${colls ? `<h3 class="sec">Collections</h3><div class="cat-grid">${colls}</div>` : ''}
    ${state.items.length ? '' : '<p class="muted" style="text-align:center;margin-top:20px">Open a category and tap + to add your first piece.</p>'}
    <div class="row" style="margin-top:18px;flex-wrap:wrap"><button class="btn" style="min-width:45%" data-act="cats">Categories</button><button class="btn" style="min-width:45%" data-act="locs">Locations</button><button class="btn" style="min-width:45%" data-act="colls">Collections</button></div>`;
}

function catView() {
  const c = state.cat, all = c === ALL, coll = isColl(), loc = isLoc(), q = state.q.trim().toLowerCase();
  const inCat = catItems();
  const chip = (key, label, n) => `<button class="chip ${state.sub === key ? 'on' : ''}" data-sub="${esc(key)}">${esc(label)} <small>${n}</small></button>`;
  const fchip = (key, label, n) => `<button class="chip ${state.fcat === key ? 'on' : ''}" data-fcat="${esc(key)}">${esc(label)} <small>${n}</small></button>`;
  let chips = '', pass = () => true, back = '‹ Wardrobe', heading = '';
  const catTiles = (label, cur) => {
    const cats = allCats().filter(x => inCat.some(i => i.category === x));
    const tile = (key, icon, name, n) => `<button class="cat-tile" data-type="${esc(key)}"><span class="ic">${icon}</span><b>${esc(name)}</b><span class="muted">${n} item${n === 1 ? '' : 's'}</span></button>`;
    return `<button class="back" data-act="back">‹ Wardrobe</button>
      <h3 class="sec" style="margin-top:4px">${esc(label)}</h3>
      ${searchBox(esc(`Search ${label}`))}
      <div class="cat-grid">${tile('All', ico('hanger'), `All ${label}`, inCat.length)}${cats.map(x => tile(x, iconFor(x), x, inCat.filter(i => i.category === x).length)).join('')}</div>`;
  };
  if (coll) {
    if (state.sub === 'All' && !q) return catTiles(collName());
    back = `‹ ${collName()}`; heading = state.sub === 'All' ? `All ${collName()}` : state.sub;
    pass = i => state.sub === 'All' || i.category === state.sub;
  } else if (loc) {
    if (state.fcat === 'All' && !q) return catTiles(locName());
    back = `‹ ${locName()}`; heading = state.fcat === 'All' ? `All ${locName()}` : state.fcat;
    const base = inCat.filter(i => state.fcat === 'All' || i.category === state.fcat);
    const subs = allLocSubs(locName()).filter(x => base.some(i => i.locSub === x)), unsorted = base.filter(i => !i.locSub).length;
    chips = `<div class="chips">${chip('All', 'All', base.length)}${subs.map(s => chip(s, s, base.filter(i => i.locSub === s).length)).join('')}${subs.length && unsorted ? chip(NONE, 'Unsorted', unsorted) : ''}<button class="chip" data-act="locsubs">Edit sections</button></div>`;
    pass = i => (state.sub === 'All' || (state.sub === NONE ? !i.locSub : i.locSub === state.sub)) && (state.fcat === 'All' || i.category === state.fcat);
  } else if (!all) {
    const subs = allSubs(c), unsorted = inCat.filter(i => !i.subs.length).length;
    if (state.sub === 'All' && !q) {
      // level 1: pick a type (Pants, Skirts, Shorts…)
      const tile = (key, icon, name, n) => `<button class="cat-tile" data-type="${esc(key)}"><span class="ic">${icon}</span><b>${esc(name)}</b><span class="muted">${n} item${n === 1 ? '' : 's'}</span></button>`;
      const tiles = tile('All', ico('hanger'), `All ${c}`, inCat.length)
        + subs.map(s => tile(s, iconFor(/skirt/i.test(s) ? 'Dresses' : c), s, inCat.filter(i => i.subs.includes(s)).length)).join('')
        + (subs.length && unsorted ? tile(NONE, ico('tag'), 'Unsorted', unsorted) : '');
      return `<button class="back" data-act="back">‹ Wardrobe</button>
        ${searchBox(esc(`Search ${c}`))}
        <div class="cat-grid">${tiles}</div>
        <div class="row" style="margin-top:18px;flex-wrap:wrap"><button class="btn" style="min-width:45%" data-act="subs">Edit types</button><button class="btn" style="min-width:45%" data-act="styles">Edit styles</button></div>`;
    }
    const styles = allStyles(c);
    const sch = (key, label, n) => `<button class="chip ${state.style === key ? 'on' : ''}" data-style="${esc(key)}">${esc(label)} <small>${n}</small></button>`;
    const inType = inCat.filter(i => state.sub === 'All' ? true : state.sub === NONE ? !i.subs.length : i.subs.includes(state.sub));
    back = state.sub === 'All' ? '‹ Wardrobe' : `‹ ${c}`;
    chips = styles.length ? `<div class="chips">${sch('All', 'All', inType.length)}${styles.map(x => sch(x, x, inType.filter(i => i.styles.includes(x)).length)).join('')}<button class="chip" data-act="styles">Edit</button></div>` : `<div class="chips"><button class="chip" data-act="styles">+ Add styles</button></div>`;
    pass = i => (state.sub === 'All' || (state.sub === NONE ? !i.subs.length : i.subs.includes(state.sub))) && (state.style === 'All' || i.styles.includes(state.style));
    heading = state.sub === 'All' ? `All ${c}` : state.sub === NONE ? 'Unsorted' : state.sub;
  }
  const list = inCat.filter(i => pass(i) && matches(i, q));
  const none = inCat.length ? 'Nothing matches.' : all ? 'No items yet.' : coll ? 'Nothing here yet.<br>Tap + to add a piece, or add existing items<br>from their edit screen.' : loc ? 'Nothing stored here yet.<br>Tap + to add a piece, or set its location<br>from its edit screen.' : 'No items here yet.<br>Tap + to add one.';
  const ph = all ? 'Search all items…' : coll ? `Search ${collName()}…` : loc ? `Search ${locName()}…` : `Search ${c}`;
  return `<button class="back" data-act="back">${esc(back)}</button>
    ${heading ? `<h3 class="sec" style="margin-top:4px">${esc(heading)}</h3>` : ''}
    ${searchBox(esc(ph))}
    ${chips}
    ${list.length ? `<div class="grid pics">${list.map(itemCard).join('')}</div>` : `<div class="empty">${none}</div>`}`;
}

function outfitsView() {
  const top = `<div class="row" style="margin-bottom:12px"><button class="btn primary" data-act="tryon">Try on a new outfit</button></div>`;
  if (!state.outfits.length) return top + `<div class="empty"><b>No outfits yet</b>Try pieces on a photo of yourself, or tap + to just group pieces together.</div>`;
  return top + state.outfits.map(o => {
    const its = (o.itemIds || []).map(itemById).filter(Boolean);
    return `<div class="outfit">
      <h3>${esc(o.name)}</h3>
      <div class="strip">${o.tryon && o.tryon.preview ? `<div class="t pv"><img src="${o.tryon.preview}" alt=""></div>` : ''}${its.map(i => `<div class="t">${thumb(i)}</div>`).join('') || '<span class="muted">Items were removed</span>'}</div>
      <div class="muted" style="margin-bottom:10px">${its.length} piece${its.length === 1 ? '' : 's'}</div>
      <div class="row">
        <button class="btn primary" data-tryon="${o.id}">Try on</button>
        <button class="btn" data-edit-outfit="${o.id}">Edit</button>
      </div></div>`;
  }).join('');
}

function statsView() {
  const its = state.items;
  if (!its.length) return `<div class="empty"><b>Nothing to analyse yet</b>Add some items first.</div>` + backupBlock();
  const byCat = allCats().map(c => [c, its.filter(i => i.category === c).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  const max = byCat[0][1];
  const row = (i, right) => `<div data-item="${i.id}"><span>${esc(i.name)}</span><span class="muted">${right}</span></div>`;
  return `
    <div class="tiles">
      <div class="tile"><span class="muted">Items</span><b>${its.length}</b></div>
      <div class="tile"><span class="muted">Pieces</span><b>${its.reduce((n, i) => n + (i.qty || 1), 0)}</b></div>
      <div class="tile"><span class="muted">Outfits</span><b>${state.outfits.length}</b></div>
    </div>
    <h3 class="sec">By category</h3>
    ${byCat.map(([c, n]) => `<div class="bar"><span>${esc(c)}</span><i style="width:${(n / max) * 100}%"></i><span class="muted">${n}</span></div>`).join('')}
    ${backupBlock()}`;
}

const backupBlock = () => `
  <h3 class="sec">Categories</h3>
  <div class="row"><button class="btn" data-act="cats">Manage categories</button></div>
  <h3 class="sec">Photos</h3>
  <p class="muted">Cut the background out of photos you added earlier. Needs internet, and the first photo downloads a model (about 40 MB).</p>
  <div class="row"><button class="btn" data-act="bulkcut">Remove backgrounds from existing photos</button></div>
  <h3 class="sec">Backup</h3>
  <p class="muted">Your data is stored only in this browser. Export a backup now and then, especially before clearing browser data or switching phones.</p>
  <div class="row"><button class="btn" id="export">Export backup</button><button class="btn" id="import">Import backup</button></div>
  <input type="file" id="importFile" accept="application/json,.json" hidden>`;

/* ---------- categories ---------- */
// every category in use, even one that was removed from the list
const allCats = () => [...CATS, ...state.items.map(i => i.category).filter(c => c && !CATS.includes(c))]
  .filter((c, n, a) => a.indexOf(c) === n);

const allSubs = (c, extra) => [...(SUBS[c] || []), ...state.items.filter(i => i.category === c).flatMap(i => i.subs), ...(extra || [])]
  .filter((x, n, a) => x && a.indexOf(x) === n);
const allStyles = c => [...(STYLES[c] || []), ...state.items.filter(i => i.category === c).flatMap(i => i.styles)].filter((x, n, a) => x && a.indexOf(x) === n);
const allLocs = () => [...LOCS, ...state.items.map(i => i.loc)].filter((x, n, a) => x && a.indexOf(x) === n);
const allLocSubs = (loc, extra) => [...(LOCSUBS[loc] || []), ...state.items.filter(i => i.loc === loc).map(i => i.locSub), ...(extra || [])].filter((x, n, a) => x && a.indexOf(x) === n);
const allColls = () => [...COLLS, ...state.items.flatMap(i => i.tags)].filter((x, n, a) => x && a.indexOf(x) === n);

// generic rename / delete / add sheet used for subcategories and collections
function manageList(cfg) {
  const draw = () => {
    const list = cfg.list();
    openSheet(`
      <h2>${esc(cfg.title)}</h2>
      <p class="muted">${esc(cfg.blurb)}</p>
      ${list.map((x, n) => {
        const k = cfg.countOf(x);
        return `<div class="row" style="align-items:center;margin-bottom:8px">
          <input data-rename="${n}" value="${esc(x)}" maxlength="30" aria-label="Name">
          <span class="muted" style="flex:none;width:56px">${k} item${k === 1 ? '' : 's'}</span>
          <button class="btn danger" style="flex:none;padding:10px 12px" data-del="${n}" aria-label="Delete ${esc(x)}">×</button></div>`;
      }).join('') || '<p class="muted">None yet.</p>'}
      <label>Add new</label>
      <div class="row"><input id="newIn" maxlength="30" placeholder="${esc(cfg.example)}"><button class="btn primary" id="addIn" style="flex:none">Add</button></div>
      <div class="stack"><button class="btn" data-act="close">Done</button></div>`);
    sheet.querySelectorAll('[data-rename]').forEach(inp => inp.onchange = async () => {
      const old = list[+inp.dataset.rename], nv = inp.value.trim();
      if (!nv || nv === old) return draw();
      if (list.some(x => x !== old && x.toLowerCase() === nv.toLowerCase())) { toast('That already exists'); return draw(); }
      await cfg.rename(old, nv); await load(); render(); draw();
    });
    sheet.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const x = list[+b.dataset.del], k = cfg.countOf(x);
      if (k && !confirm(cfg.confirmDelete(x, k))) return;
      await cfg.remove(x); await load(); render(); draw();
    });
    const add = () => {
      const v = $('#newIn').value.trim(); if (!v) return;
      if (list.some(x => x.toLowerCase() === v.toLowerCase())) return toast('That already exists');
      cfg.add(v); render(); draw();
    };
    $('#addIn').onclick = add;
    $('#newIn').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
  };
  draw();
}

function manageSubs() {
  const c = state.cat;
  manageList({
    title: `${c} types`, blurb: `Rename, remove or add the types within ${c} (e.g. Pants, Skirts).`, example: 'e.g. Blouses',
    list: () => SUBS[c] || (SUBS[c] = []),
    countOf: x => state.items.filter(i => i.category === c && i.subs.includes(x)).length,
    confirmDelete: (x, k) => `"${x}" will be removed from ${k} item${k === 1 ? '' : 's'}. Continue?`,
    add: v => { (SUBS[c] || (SUBS[c] = [])).push(v); saveSubs(); },
    rename: async (old, nv) => {
      const l = SUBS[c]; l[l.indexOf(old)] = nv; saveSubs();
      for (const i of state.items.filter(i => i.category === c && i.subs.includes(old))) { i.subs = i.subs.map(s => s === old ? nv : s); await db.put('items', i); }
      if (state.sub === old) state.sub = nv;
    },
    remove: async x => {
      SUBS[c] = SUBS[c].filter(s => s !== x); saveSubs();
      for (const i of state.items.filter(i => i.category === c && i.subs.includes(x))) { i.subs = i.subs.filter(s => s !== x); await db.put('items', i); }
      if (state.sub === x) state.sub = 'All';
    },
  });
}

function manageStyles() {
  const c = state.cat;
  manageList({
    title: `${c} styles`, blurb: `Details you can filter by inside ${c} — fit, fabric, rise, neckline…`, example: 'e.g. Linen',
    list: () => STYLES[c] || (STYLES[c] = []),
    countOf: x => state.items.filter(i => i.category === c && i.styles.includes(x)).length,
    confirmDelete: (x, k) => `"${x}" will be removed from ${k} item${k === 1 ? '' : 's'}. Continue?`,
    add: v => { (STYLES[c] || (STYLES[c] = [])).push(v); saveStyles(); },
    rename: async (old, nv) => {
      const l = STYLES[c]; l[l.indexOf(old)] = nv; saveStyles();
      for (const i of state.items.filter(i => i.category === c && i.styles.includes(old))) { i.styles = i.styles.map(s => s === old ? nv : s); await db.put('items', i); }
      if (state.style === old) state.style = nv;
    },
    remove: async x => {
      STYLES[c] = STYLES[c].filter(s => s !== x); saveStyles();
      for (const i of state.items.filter(i => i.category === c && i.styles.includes(x))) { i.styles = i.styles.filter(s => s !== x); await db.put('items', i); }
      if (state.style === x) state.style = 'All';
    },
  });
}

function manageLocs() {
  manageList({
    title: 'Locations', blurb: 'Where your clothes are kept, like Bedroom or Dressing room.', example: 'e.g. Spare room',
    list: () => allLocs(),
    countOf: x => state.items.filter(i => i.loc === x).length,
    confirmDelete: (x, k) => `${k} item${k === 1 ? '' : 's'} will have no location. Your items are not deleted. Continue?`,
    add: v => { LOCS.push(v); saveLocs(); },
    rename: async (old, nv) => {
      LOCS = LOCS.includes(old) ? LOCS.map(x => x === old ? nv : x) : [...LOCS, nv]; saveLocs();
      if (LOCSUBS[old]) { LOCSUBS[nv] = LOCSUBS[old]; delete LOCSUBS[old]; saveLocSubs(); }
      for (const i of state.items.filter(i => i.loc === old)) { i.loc = nv; await db.put('items', i); }
      if (state.cat === 'loc:' + old) state.cat = 'loc:' + nv;
    },
    remove: async x => {
      LOCS = LOCS.filter(c => c !== x); delete LOCSUBS[x]; saveLocs(); saveLocSubs();
      for (const i of state.items.filter(i => i.loc === x)) { i.loc = ''; i.locSub = ''; await db.put('items', i); }
      if (state.cat === 'loc:' + x) { state.cat = null; state.sub = 'All'; }
    },
  });
}

function manageLocSubs() {
  const loc = locName();
  manageList({
    title: `${loc} sections`, blurb: `Rails, shelves or drawers within ${loc}.`, example: 'e.g. Shoe rack',
    list: () => LOCSUBS[loc] || (LOCSUBS[loc] = []),
    countOf: x => state.items.filter(i => i.loc === loc && i.locSub === x).length,
    confirmDelete: (x, k) => `${k} item${k === 1 ? '' : 's'} will become Unsorted within ${loc}. Continue?`,
    add: v => { (LOCSUBS[loc] || (LOCSUBS[loc] = [])).push(v); saveLocSubs(); },
    rename: async (old, nv) => {
      const l = LOCSUBS[loc]; l[l.indexOf(old)] = nv; saveLocSubs();
      for (const i of state.items.filter(i => i.loc === loc && i.locSub === old)) { i.locSub = nv; await db.put('items', i); }
      if (state.sub === old) state.sub = nv;
    },
    remove: async x => {
      LOCSUBS[loc] = LOCSUBS[loc].filter(s => s !== x); saveLocSubs();
      for (const i of state.items.filter(i => i.loc === loc && i.locSub === x)) { i.locSub = ''; await db.put('items', i); }
      if (state.sub === x) state.sub = 'All';
    },
  });
}

function manageColls() {
  manageList({
    title: 'Collections', blurb: 'Sections that cut across categories, like Going out, Work or Holiday. An item can be in several.', example: 'e.g. Work',
    list: () => allColls(),
    countOf: x => state.items.filter(i => i.tags.includes(x)).length,
    confirmDelete: (x, k) => `"${x}" will be removed from ${k} item${k === 1 ? '' : 's'}. Your items stay in their categories. Continue?`,
    add: v => { COLLS.push(v); saveColls(); },
    rename: async (old, nv) => {
      COLLS = COLLS.map(x => x === old ? nv : x); saveColls();
      for (const i of state.items.filter(i => i.tags.includes(old))) { i.tags = i.tags.map(t => t === old ? nv : t); await db.put('items', i); }
      if (state.cat === 'coll:' + old) state.cat = 'coll:' + nv;
    },
    remove: async x => {
      COLLS = COLLS.filter(c => c !== x); saveColls();
      for (const i of state.items.filter(i => i.tags.includes(x))) { i.tags = i.tags.filter(t => t !== x); await db.put('items', i); }
      if (state.cat === 'coll:' + x) { state.cat = null; state.sub = 'All'; }
    },
  });
}

function manageCats() {
  const draw = () => {
    openSheet(`
      <h2>Categories</h2>
      <p class="muted">Rename, remove or add the groups you sort your wardrobe into.</p>
      <div id="catRows">${CATS.map((c, n) => {
        const k = state.items.filter(i => i.category === c).length;
        return `<div class="row" style="align-items:center;margin-bottom:8px">
          <input data-rename="${n}" value="${esc(c)}" maxlength="30" aria-label="Category name">
          <span class="muted" style="flex:none;width:56px">${k} item${k === 1 ? '' : 's'}</span>
          <button class="btn danger" style="flex:none;padding:10px 12px" data-delcat="${n}" aria-label="Delete ${esc(c)}">×</button>
        </div>`;
      }).join('')}</div>
      <label>Add a category</label>
      <div class="row"><input id="newCat" maxlength="30" placeholder="e.g. Workwear"><button class="btn primary" id="addCat" style="flex:none">Add</button></div>
      <div class="stack"><button class="btn" data-act="close">Done</button></div>`);
    sheet.querySelectorAll('[data-rename]').forEach(inp => inp.onchange = async () => {
      const n = +inp.dataset.rename, old = CATS[n], nv = inp.value.trim();
      if (!nv || nv === old) return draw();
      if (CATS.some((c, j) => j !== n && c.toLowerCase() === nv.toLowerCase())) { toast('That category already exists'); return draw(); }
      CATS[n] = nv; saveCats();
      if (SUBS[old]) { SUBS[nv] = SUBS[old]; delete SUBS[old]; saveSubs(); }
      if (STYLES[old]) { STYLES[nv] = STYLES[old]; delete STYLES[old]; saveStyles(); }
      for (const i of state.items.filter(i => i.category === old)) { i.category = nv; await db.put('items', i); }
      if (state.cat === old) state.cat = nv;
      await load(); render(); draw();
    });
    sheet.querySelectorAll('[data-delcat]').forEach(b => b.onclick = async () => {
      const c = CATS[+b.dataset.delcat], k = state.items.filter(i => i.category === c).length;
      if (CATS.length <= 1) return toast('Keep at least one category');
      if (k && !confirm(`${k} item${k === 1 ? '' : 's'} in "${c}" will move to "Other". Continue?`)) return;
      CATS.splice(+b.dataset.delcat, 1);
      if (k) {
        if (!CATS.includes('Other')) CATS.push('Other');
        for (const i of state.items.filter(i => i.category === c)) { i.category = 'Other'; i.subs = []; i.styles = []; await db.put('items', i); }
      }
      delete SUBS[c]; saveSubs(); delete STYLES[c]; saveStyles(); saveCats(); if (state.cat === c) { state.cat = null; state.sub = 'All'; }
      await load(); render(); draw();
    });
    const add = () => {
      const v = $('#newCat').value.trim(); if (!v) return;
      if (CATS.some(c => c.toLowerCase() === v.toLowerCase())) return toast('That category already exists');
      CATS.push(v); saveCats(); render(); draw();
    };
    $('#addCat').onclick = add;
    $('#newCat').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
  };
  draw();
}

/* ---------- item sheets ---------- */
function itemDetail(id) {
  const i = itemById(id); if (!i) return;
  openSheet(`
    ${i.photos.length ? `<div class="gal-wrap"><div class="gallery" id="gallery">${i.photos.map(p => `<img src="${p}" alt="">`).join('')}</div>${i.photos.length > 1 ? `<span class="gal-count" id="galCount">1 / ${i.photos.length}</span>` : ''}</div>
    ${i.photos.length > 1 ? `<div class="gthumbs">${i.photos.map((p, n) => `<button type="button" data-g="${n}"><img src="${p}" alt=""></button>`).join('')}</div>` : ''}` : ''}
    <h2 style="margin-top:12px">${esc(i.name)}</h2>
    <div class="muted">${esc(i.category)}${i.subs.length ? ' › ' + esc(i.subs.join(', ')) : ''}</div>
    <dl class="kv">
      ${[['Location', i.loc ? i.loc + (i.locSub ? ' › ' + i.locSub : '') : ''], ['Style', i.styles.join(', ')], ['Collections', i.tags.join(', ')], ['Brand', i.brand], ['Colour', i.color], ['Size', i.size], ['Quantity', i.qty > 1 ? String(i.qty) : ''],
         ['Notes', i.notes]]
        .filter(r => r[1]).map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}
    </dl>
    <div class="stack">
      <button class="btn primary" data-act="edit" data-id="${i.id}">Edit</button>
      <button class="btn" data-act="close">Close</button>
    </div>`);
  const g = $('#gallery');
  if (g && i.photos.length > 1) {
    const upd = () => { $('#galCount').textContent = `${Math.round(g.scrollLeft / g.clientWidth) + 1} / ${i.photos.length}`; };
    g.addEventListener('scroll', upd, { passive: true });
    sheet.querySelector('.gthumbs').onclick = e => { const b = e.target.closest('[data-g]'); if (b) g.scrollTo({ left: +b.dataset.g * g.clientWidth, behavior: 'smooth' }); };
  }
}

function itemForm(id, preset = {}) {
  const i = id ? itemById(id) : preset;
  const opts = (arr, v) => arr.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
  openSheet(`
    <h2>${id ? 'Edit item' : 'Add item'}</h2>
    <form id="itemForm" data-id="${id || ''}">
      <label>Photos <span class="muted">(first is the cover · up to 8)</span></label>
      <label class="check"><input type="checkbox" id="rmbg" ${rmbgOn() ? 'checked' : ''}> Remove background from new photos</label>
      <div class="pgrid" id="photoGrid"></div>
      <p class="muted" id="photoStatus" style="margin:6px 0 0"></p>
      <input type="file" id="photo" accept="image/*" multiple hidden>
      <label>Name *</label><input name="name" required maxlength="80" value="${esc(i.name)}" placeholder="e.g. Navy wool blazer">
      <div class="row">
        <div><label>Category</label><select name="category" id="catSel">${opts(allCats(), i.category)}</select></div>
      </div>
      <label>Type <span class="muted">(e.g. Pants, Skirts)</span></label>
      <div id="subPick"></div>
      <label>Style <span class="muted">(e.g. High-waisted, Linen)</span></label>
      <div id="stylePick"></div>
      <label>Collections <span class="muted">(e.g. Going out)</span></label>
      <div id="collPick"></div>
      <label>Location <span class="muted">(where it's kept)</span></label>
      <div id="locPick"></div>
      <div id="locSubWrap" hidden><label>Section</label><div id="locSubPick"></div></div>
      <div class="row">
        <div><label>Brand</label><input name="brand" value="${esc(i.brand)}"></div>
        <div><label>Colour</label><input name="color" value="${esc(i.color)}"></div>
      </div>
      <div class="row">
        <div><label>Size</label><input name="size" value="${esc(i.size)}"></div>
        <div><label>Quantity</label><input name="qty" type="number" min="1" max="99" step="1" inputmode="numeric" value="${i.qty||1}"></div>
      </div>
      <label>Notes</label><textarea name="notes">${esc(i.notes)}</textarea>
      <div class="stack">
        <button class="btn primary" type="submit">Save</button>
        <button class="btn" type="button" data-act="close">Cancel</button>
        ${id ? `<button class="btn danger" type="button" data-act="delete" data-id="${id}">Delete item</button>` : ''}
      </div>
    </form>`);
  const picker = (el, options, sel, onAdd, opt = {}) => {
    el.innerHTML = `<div class="chips wrap">${options.map(o => `<button type="button" class="chip ${sel.has(o) ? 'on' : ''}" data-t="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <div class="row" style="margin-top:4px"><input placeholder="Add new…" maxlength="30"><button type="button" class="btn" style="flex:none;padding:8px 14px" data-addnew>Add</button></div>`;
    const inp = el.querySelector('input');
    const add = () => { const v = inp.value.trim(); if (v) onAdd(v); };
    el.onclick = e => {
      const t = e.target.closest('[data-t]');
      if (t) {
        const k = t.dataset.t;
        if (opt.single) { const was = sel.has(k); sel.clear(); if (!was) sel.add(k); el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', sel.has(b.dataset.t))); }
        else { sel.has(k) ? sel.delete(k) : sel.add(k); t.classList.toggle('on'); }
        if (opt.onChange) opt.onChange();
        return;
      }
      if (e.target.closest('[data-addnew]')) add();
    };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
  };
  let selSubs = new Set(i.subs || []), selStyles = new Set(i.styles || []), selColls = new Set(i.tags || []);
  const drawSubs = () => picker($('#subPick'), allSubs($('#catSel').value, [...selSubs]), selSubs, name => {
    const c = $('#catSel').value, l = SUBS[c] || (SUBS[c] = []);
    const ex = l.find(x => x.toLowerCase() === name.toLowerCase()) || name;
    if (!l.includes(ex)) { l.push(ex); saveSubs(); }
    selSubs.add(ex); drawSubs();
  });
  const drawStyles = () => picker($('#stylePick'), allStyles($('#catSel').value).concat([...selStyles].filter(x => !allStyles($('#catSel').value).includes(x))), selStyles, name => {
    const c = $('#catSel').value, l = STYLES[c] || (STYLES[c] = []);
    const ex = l.find(x => x.toLowerCase() === name.toLowerCase()) || name;
    if (!l.includes(ex)) { l.push(ex); saveStyles(); }
    selStyles.add(ex); drawStyles();
  });
  const drawColls = () => picker($('#collPick'), allColls().concat([...selColls].filter(x => !allColls().includes(x))), selColls, name => {
    const ex = allColls().find(x => x.toLowerCase() === name.toLowerCase()) || name;
    if (!COLLS.includes(ex)) { COLLS.push(ex); saveColls(); }
    selColls.add(ex); drawColls();
  });
  let selLoc = new Set(i.loc ? [i.loc] : []), selLocSub = new Set(i.locSub ? [i.locSub] : []);
  const drawLocSub = () => {
    const loc = [...selLoc][0]; $('#locSubWrap').hidden = !loc; if (!loc) return;
    picker($('#locSubPick'), allLocSubs(loc, [...selLocSub]), selLocSub, name => {
      const l = LOCSUBS[loc] || (LOCSUBS[loc] = []), ex = l.find(x => x.toLowerCase() === name.toLowerCase()) || name;
      if (!l.includes(ex)) { l.push(ex); saveLocSubs(); }
      selLocSub.clear(); selLocSub.add(ex); drawLocSub();
    }, { single: true });
  };
  const drawLoc = () => picker($('#locPick'), allLocs().concat([...selLoc].filter(x => !allLocs().includes(x))), selLoc, name => {
    const ex = allLocs().find(x => x.toLowerCase() === name.toLowerCase()) || name;
    if (!LOCS.includes(ex)) { LOCS.push(ex); saveLocs(); }
    selLoc.clear(); selLoc.add(ex); selLocSub.clear(); drawLoc(); drawLocSub();
  }, { single: true, onChange: () => { selLocSub.clear(); drawLocSub(); } });
  drawSubs(); drawStyles(); drawColls(); drawLoc(); drawLocSub();
  $('#catSel').onchange = () => { selSubs = new Set(); selStyles = new Set(); drawSubs(); drawStyles(); };
  let photos = [...(i.photos || [])];
  const MAXP = 8;
  const drawPhotos = () => {
    $('#photoGrid').innerHTML = photos.map((p, n) => `<div class="pt"><img src="${p}" alt=""><button type="button" class="x" data-rm="${n}" aria-label="Remove photo">×</button><button type="button" class="cut" data-cut="${n}" aria-label="Remove background">Cut out</button>${n ? `<button type="button" class="cv" data-cover="${n}">Make cover</button>` : '<span class="cv on">Cover</span>'}</div>`).join('')
      + (photos.length < MAXP ? `<button type="button" class="pt add" data-addph><span>+</span><small>Add photos</small></button>` : '');
  };
  drawPhotos();
  $('#photoGrid').onclick = e => {
    const rm = e.target.closest('[data-rm]'), cv = e.target.closest('[data-cover]'), cut = e.target.closest('[data-cut]');
    if (cut) cutOne(+cut.dataset.cut);
    else if (rm) { photos.splice(+rm.dataset.rm, 1); drawPhotos(); }
    else if (cv) { const [p] = photos.splice(+cv.dataset.cover, 1); photos.unshift(p); drawPhotos(); }
    else if (e.target.closest('[data-addph]')) $('#photo').click();
  };
  const setStatus = t => { const el = $('#photoStatus'); if (el) el.textContent = t || ''; };
  const submitBtn = $('#itemForm button[type=submit]');
  const busy = on => { submitBtn.disabled = on; };
  $('#rmbg').onchange = e => { try { localStorage.setItem('wardrobe.rmbg', e.target.checked ? '1' : '0'); } catch {} };
  const failMsg = n => `Couldn't remove the background on ${n} photo${n === 1 ? '' : 's'} (it needs internet the first time). Kept the original${n === 1 ? '' : 's'}.`;
  async function cutOne(n) {
    busy(true); setStatus('Removing background…');
    try { photos[n] = await removeBg(photos[n], setStatus); setStatus(''); }
    catch (err) { console.warn(err); setStatus(failMsg(1)); }
    busy(false); drawPhotos();
  }
  $('#photo').onchange = async e => {
    const files = [...e.target.files].slice(0, MAXP - photos.length);
    e.target.value = '';
    const cut = $('#rmbg').checked; let failed = 0;
    busy(true);
    for (let k = 0; k < files.length; k++) {
      const tag = files.length > 1 ? ` (photo ${k + 1} of ${files.length})` : '';
      try {
        let p = await readPhoto(files[k]);
        if (cut) {
          setStatus('Removing background…' + tag);
          try { p = await removeBg(p, t => setStatus(t + tag)); } catch (err) { console.warn(err); failed++; }
        }
        photos.push(p); drawPhotos();
      } catch (err) { toast(err.message); }
    }
    setStatus(failed ? failMsg(failed) : ''); busy(false);
  };
  $('#itemForm').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const prev = id ? itemById(id) : null;
    const item = {
      id: id || uid(), createdAt: prev?.createdAt || Date.now(), wears: prev?.wears || [],
      name: f.get('name').trim(), category: f.get('category'),
      brand: f.get('brand').trim(), color: f.get('color').trim(), size: f.get('size').trim(), qty: Math.max(1, Math.min(99, parseInt(f.get('qty')) || 1)),
      notes: f.get('notes').trim(), photos,
      subs: [...selSubs], styles: [...selStyles], tags: [...selColls], loc: [...selLoc][0] || '', locSub: [...selLocSub][0] || '',
    };
    if (!item.name) return;
    await db.put('items', item); await load(); closeSheet(); render(); toast('Saved');
  };
}

/* ---------- outfit builder ---------- */
function outfitForm(id) {
  const o = id ? state.outfits.find(x => x.id === id) : null;
  if (!state.items.length) { toast('Add some items first'); return; }
  const picked = new Set(o?.itemIds || []);
  const draw = () => {
    $('#pick').innerHTML = state.items.map(i => `
      <button type="button" class="card pic ${picked.has(i.id) ? 'sel' : ''}" data-pick="${i.id}" title="${esc(i.name)}" aria-label="${esc(i.name)}">
        <div class="ph">${thumb(i)}</div>
        ${picked.has(i.id) ? '<span class="tick"><svg class="ico" viewBox="0 0 24 24"><path d="M5.5 12.5 10 17l8.5-9.5"/></svg></span>' : ''}
      </button>`).join('');
    $('#pickCount').textContent = `${picked.size} selected`;
  };
  openSheet(`
    <h2>${o ? 'Edit outfit' : 'New outfit'}</h2>
    <label>Name</label><input id="oname" maxlength="60" placeholder="e.g. Friday client lunch" value="${esc(o?.name)}">
    <label>Pieces <span id="pickCount"></span></label>
    <div class="grid" id="pick" style="grid-template-columns:repeat(3,1fr)"></div>
    <div class="stack">
      <button class="btn primary" id="saveOutfit">Save outfit</button>
      <button class="btn" data-act="close">Cancel</button>
      ${o ? `<button class="btn danger" id="delOutfit">Delete outfit</button>` : ''}
    </div>`);
  draw();
  $('#pick').onclick = e => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    const k = b.dataset.pick; picked.has(k) ? picked.delete(k) : picked.add(k); draw();
  };
  $('#saveOutfit').onclick = async () => {
    if (!picked.size) return toast('Pick at least one piece');
    const out = { id: o?.id || uid(), createdAt: o?.createdAt || Date.now(), wears: o?.wears || [],
      name: $('#oname').value.trim() || 'Untitled outfit', itemIds: [...picked], tryon: o?.tryon };
    await db.put('outfits', out); await load(); closeSheet(); render(); toast('Outfit saved');
  };
  const d = $('#delOutfit');
  if (d) d.onclick = async () => { if (confirm('Delete this outfit? Your items are not affected.')) { await db.del('outfits', o.id); await load(); closeSheet(); render(); } };
}

/* ---------- backup ---------- */
async function exportBackup() {
  const data = { version: 1, exported: new Date().toISOString(), categories: CATS, subcategories: SUBS, styles: STYLES, collections: COLLS, locations: LOCS, locsubs: LOCSUBS, items: state.items, outfits: state.outfits, bodies: state.bodies };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  a.download = `wardrobe-backup-${today()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function importBackup(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { return toast('That is not a valid backup file'); }
  if (!Array.isArray(data.items)) return toast('That is not a wardrobe backup');
  if (!confirm(`Replace everything with this backup (${data.items.length} items, ${(data.outfits || []).length} outfits)?`)) return;
  if (Array.isArray(data.categories) && data.categories.length) { CATS = data.categories.map(String); saveCats(); }
  if (data.subcategories && typeof data.subcategories === 'object') { SUBS = data.subcategories; saveSubs(); }
  if (data.styles && typeof data.styles === 'object') { STYLES = data.styles; saveStyles(); }
  if (Array.isArray(data.collections)) { COLLS = data.collections.map(String); saveColls(); }
  if (Array.isArray(data.locations)) { LOCS = data.locations.map(String); saveLocs(); }
  if (data.locsubs && typeof data.locsubs === 'object') { LOCSUBS = data.locsubs; saveLocSubs(); }
  await db.clear('items'); await db.clear('outfits'); await db.clear('bodies');
  for (const b of data.bodies || []) if (b && b.id) await db.put('bodies', b);
  for (const i of data.items) if (i && i.id) await db.put('items', i);
  for (const o of data.outfits || []) if (o && o.id) await db.put('outfits', o);
  await load(); render(); toast('Backup restored');
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target;
  const tab = t.closest('[data-tab]');
  if (tab) { state.tab = tab.dataset.tab; if (state.tab === 'wardrobe') { state.cat = null; state.sub = 'All'; state.fcat = 'All'; state.q = ''; } render(); window.scrollTo(0, 0); return; }
  if (t.closest('#fab')) { state.tab === 'outfits' ? outfitForm() : itemForm(null, presetForView()); return; }
  const oc = t.closest('[data-opencat]'); if (oc) { openCat(oc.dataset.opencat); return; }
  const ty = t.closest('[data-type]'); if (ty) { if (isLoc()) state.fcat = ty.dataset.type; else state.sub = ty.dataset.type; state.style = 'All'; try { history.pushState({ cat: state.cat, type: 1 }, ''); } catch {} render(); window.scrollTo(0, 0); return; }
  const st = t.closest('[data-style]'); if (st) { state.style = st.dataset.style; render(); return; }
  const sb = t.closest('[data-sub]'); if (sb) { state.sub = sb.dataset.sub; render(); return; }
  const fc = t.closest('[data-fcat]'); if (fc) { state.fcat = fc.dataset.fcat; render(); return; }
  const card = t.closest('[data-item]'); if (card && !t.closest('[data-pick]')) { itemDetail(card.dataset.item); return; }
  const tr = t.closest('[data-tryon]'); if (tr) { studio(tr.dataset.tryon); return; }
  const eo = t.closest('[data-edit-outfit]'); if (eo) { outfitForm(eo.dataset.editOutfit); return; }
  const act = t.closest('[data-act]');
  if (act) {
    const { act: a, id } = act.dataset;
    if (a === 'close') closeSheet();
    if (a === 'cats') manageCats();
    if (a === 'subs') manageSubs();
    if (a === 'styles') manageStyles();
    if (a === 'tryon') studio();
    if (a === 'bulkcut') bulkCut();
    if (a === 'colls') manageColls();
    if (a === 'locs') manageLocs();
    if (a === 'locsubs') manageLocSubs();
    if (a === 'back') { history.state && history.state.cat ? history.back() : ((isLoc() ? state.fcat !== 'All' : state.sub !== 'All') ? (state.sub = 'All', state.fcat = 'All', state.style = 'All', render()) : goHome()); }
    if (a === 'edit') itemForm(id);
    if (a === 'delete' && confirm('Delete this item? It will also be removed from any outfits.')) {
      await db.del('items', id);
      for (const o of state.outfits) if ((o.itemIds || []).includes(id)) { o.itemIds = o.itemIds.filter(x => x !== id); await db.put('outfits', o); }
      await load(); closeSheet(); render(); toast('Deleted');
    }
    return;
  }
  if (t.id === 'export') exportBackup();
  if (t.id === 'import') $('#importFile').click();
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { state.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'importFile' && e.target.files[0]) importBackup(e.target.files[0]);
});

/* ---------- remove backgrounds from existing photos ---------- */
async function hasAlpha(src) {
  const im = await loadImg(src), c = document.createElement('canvas'); c.width = c.height = 32;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 32, 32);
  const px = [[0, 0], [31, 0], [0, 31], [31, 31]].filter(([a, b]) => x.getImageData(a, b, 1, 1).data[3] < 20).length;
  return px >= 3;   // transparent corners = already cut out
}

async function bulkCut() {
  openSheet('<h2>Remove backgrounds</h2><p class="muted">Checking your photos…</p>');
  const targets = [];
  for (const it of state.items) for (let n = 0; n < it.photos.length; n++) { try { if (!(await hasAlpha(it.photos[n]))) targets.push([it.id, n]); } catch {} }
  if (!targets.length) { openSheet('<h2>Remove backgrounds</h2><p>Nothing to do. Every photo already has its background removed, or you have no photos yet.</p><div class="stack"><button class="btn" data-act="close">Close</button></div>'); return; }
  openSheet(`<h2>Remove backgrounds</h2>
    <p>${targets.length} photo${targets.length === 1 ? '' : 's'} will be processed. Each original is replaced by its cut-out, so export a backup first if you want to keep the originals.</p>
    <p class="muted">Keep this screen open until it finishes. Roughly 10–30 seconds per photo on a phone. Each photo is saved as soon as it's done, so you can stop and carry on later.</p>
    <div class="stack"><button class="btn" id="bcBackup">Export a backup first</button><button class="btn primary" id="bcGo">Start</button><button class="btn" data-act="close">Cancel</button></div>`);
  $('#bcBackup').onclick = exportBackup;
  $('#bcGo').onclick = async () => {
    let cancel = false, ok = 0, fail = 0, lock = null;
    openSheet(`<h2>Removing backgrounds…</h2><p id="bcMain"></p><div class="bar2"><i id="bcBar"></i></div><p class="muted" id="bcSub"></p><div class="stack"><button class="btn" id="bcStop">Stop</button></div>`);
    $('#bcStop').onclick = () => { cancel = true; $('#bcStop').disabled = true; };
    try { lock = await navigator.wakeLock?.request('screen'); } catch {}
    for (let k = 0; k < targets.length && !cancel; k++) {
      const [id, n] = targets[k], it = itemById(id);
      $('#bcMain').textContent = `Photo ${k + 1} of ${targets.length}`; $('#bcBar').style.width = (k / targets.length * 100) + '%'; $('#bcSub').textContent = 'Working…';
      try { it.photos[n] = await removeBg(it.photos[n], t => { $('#bcSub').textContent = t; }); await db.put('items', it); ok++; }
      catch (err) { console.warn(err); fail++; if (!ok && fail >= 3) break; }
    }
    try { lock && lock.release(); } catch {}
    await load(); render();
    const stoppedEarly = !cancel && !ok && fail >= 3;
    openSheet(`<h2>${cancel ? 'Stopped' : stoppedEarly ? 'Couldn’t remove backgrounds' : 'Done'}</h2>
      <p>${ok} photo${ok === 1 ? '' : 's'} cut out${fail ? `, ${fail} failed (kept the original)` : ''}.</p>
      ${stoppedEarly ? '<p class="muted">The cut-out model couldn’t be downloaded. Check your internet connection and try again.</p>' : ''}
      ${cancel && ok < targets.length ? '<p class="muted">Run it again any time. Photos already done are skipped.</p>' : ''}
      <div class="stack"><button class="btn primary" data-act="close">Close</button></div>`);
  };
}

/* ---------- try-on studio ---------- */
function placeFor(cat) {
  const c = (cat || '').toLowerCase();
  if (/dress|gown/.test(c)) return { x: .5, y: .5, w: .5 };
  if (/coat|jacket|outer|blazer/.test(c)) return { x: .5, y: .42, w: .62 };
  if (/top|shirt|tee|blouse|knit|jumper|sweater|hoodie/.test(c)) return { x: .5, y: .38, w: .48 };
  if (/bottom|pant|jean|trouser|skirt|short|legging/.test(c)) return { x: .5, y: .66, w: .42 };
  if (/shoe|sneaker|boot|heel|sandal/.test(c)) return { x: .5, y: .93, w: .34 };
  if (/hat|cap/.test(c)) return { x: .5, y: .08, w: .28 };
  if (/bag|purse/.test(c)) return { x: .8, y: .55, w: .22 };
  if (/jewel|ring|necklace/.test(c)) return { x: .5, y: .27, w: .2 };
  return { x: .5, y: .5, w: .35 };
}
const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
async function composeLook(layers, bodyData, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.fillStyle = '#efe9dd'; x.fillRect(0, 0, W, H);
  if (bodyData) { const im = await loadImg(bodyData); const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
  for (const l of layers) {
    const src = itemById(l.itemId)?.photos[0]; if (!src) continue;
    const im = await loadImg(src), w = l.w * W, h = w * im.height / im.width;
    x.save(); x.translate(l.x * W, l.y * H); x.rotate(l.r * Math.PI / 180); x.scale(l.flip ? -1 : 1, 1); x.drawImage(im, -w / 2, -h / 2, w, h); x.restore();
  }
  return c;
}

function studio(outfitId) {
  const o = outfitId ? state.outfits.find(x => x.id === outfitId) : null;
  const eligible = () => state.items.filter(i => i.photos[0]);
  let layers = o?.tryon?.layers ? o.tryon.layers.map(l => ({ ...l }))
    : (o?.itemIds || []).map(itemById).filter(i => i && i.photos[0]).map(i => ({ id: uid(), itemId: i.id, r: 0, flip: false, ...placeFor(i.category) }));
  let bodyId = state.bodies.some(b => b.id === o?.tryon?.bodyId) ? o.tryon.bodyId : (state.bodies[0] && state.bodies[0].id) || null;
  let sel = null, drag = null;
  const body = () => state.bodies.find(b => b.id === bodyId);
  const L = id => layers.find(l => l.id === id);
  const lstyle = l => `left:${l.x * 100}%;top:${l.y * 100}%;width:${l.w * 100}%;transform:translate(-50%,-50%) rotate(${l.r}deg) scaleX(${l.flip ? -1 : 1})`;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  openSheet(`
    <h2>${o ? 'Try on' : 'New try-on'}</h2>
    <p class="muted">Drag pieces onto your photo, then resize and rotate. Photos with the background removed look best.</p>
    <div class="stage" id="stage"></div>
    <div class="bodies" id="bodies"></div>
    <input type="file" id="bodyFile" accept="image/*" hidden>
    <div id="ctl"></div>
    <label>Add a piece</label><div class="tray" id="tray"></div>
    <label>Outfit name</label><input id="oname" maxlength="60" placeholder="e.g. Friday dinner" value="${esc(o?.name)}">
    <div class="stack">
      <button class="btn primary" id="saveTry">Save outfit</button>
      <button class="btn" id="saveImg">Save as image</button>
      <button class="btn" data-act="close">Close</button>
    </div>`);
  const stage = $('#stage');

  const drawStage = () => {
    stage.innerHTML = (body() ? `<img class="body" src="${body().data}" alt="" draggable="false">`
      : `<div class="nobody"><span style="font-size:2.4rem">${ico('camera')}</span>Add a photo of yourself to start.<br>Stand straight, full length, plain background if you can.</div>`)
      + layers.map(l => { const it = itemById(l.itemId); return it && it.photos[0] ? `<img class="lyr ${l.id === sel ? 'sel' : ''}" data-l="${l.id}" src="${it.photos[0]}" alt="" draggable="false" style="${lstyle(l)}">` : ''; }).join('');
  };
  const drawBodies = () => {
    $('#bodies').innerHTML = state.bodies.map(b => `<button type="button" class="bthumb ${b.id === bodyId ? 'on' : ''}" data-b="${b.id}"><img src="${b.data}" alt=""></button>`).join('')
      + `<button type="button" class="bthumb add" id="addBody"><span>+</span><small>Your photo</small></button>`
      + (bodyId ? `<button type="button" class="btn" id="delBody" style="flex:none;padding:6px 10px;font-size:.8rem">Delete photo</button>` : '');
  };
  const drawTray = () => {
    const list = eligible();
    $('#tray').innerHTML = list.length ? list.map(i => `<button type="button" data-add="${i.id}" title="${esc(i.name)}"><img src="${i.photos[0]}" alt=""></button>`).join('')
      : '<span class="muted">Add photos to your items first, then they appear here.</span>';
  };
  const drawCtl = () => {
    const l = sel && L(sel);
    $('#ctl').innerHTML = l ? `
      <label>Size</label><input type="range" id="cs" min="8" max="130" value="${Math.round(l.w * 100)}">
      <label>Rotate</label><input type="range" id="cr" min="-180" max="180" value="${l.r}">
      <div class="row" style="margin-top:10px"><button type="button" class="btn" id="cf">Flip</button><button type="button" class="btn" id="cu">Bring to front</button><button type="button" class="btn danger" id="cx">Remove</button></div>`
      : `<p class="muted" style="margin:10px 0 0">${layers.length ? 'Tap a piece to move, resize or rotate it.' : 'Tap a piece below to add it.'}</p>`;
    if (!l) return;
    const el = () => stage.querySelector(`[data-l="${l.id}"]`);
    $('#cs').oninput = e => { l.w = e.target.value / 100; el().style.width = l.w * 100 + '%'; };
    $('#cr').oninput = e => { l.r = +e.target.value; el().style.transform = lstyle(l).split('transform:')[1]; };
    $('#cf').onclick = () => { l.flip = !l.flip; el().style.transform = lstyle(l).split('transform:')[1]; };
    $('#cu').onclick = () => { layers = layers.filter(x => x !== l).concat(l); drawStage(); };
    $('#cx').onclick = () => { layers = layers.filter(x => x !== l); sel = null; drawStage(); drawCtl(); };
  };
  const select = id => { sel = id; stage.querySelectorAll('.lyr').forEach(e => e.classList.toggle('sel', e.dataset.l === id)); drawCtl(); };

  stage.onpointerdown = e => {
    const el = e.target.closest('.lyr');
    if (!el) { if (sel) select(null); return; }
    select(el.dataset.l); const l = L(sel);
    drag = { l, el, sx: e.clientX, sy: e.clientY, ox: l.x, oy: l.y };
    el.setPointerCapture(e.pointerId); e.preventDefault();
  };
  stage.onpointermove = e => {
    if (!drag) return;
    const r = stage.getBoundingClientRect();
    drag.l.x = clamp(drag.ox + (e.clientX - drag.sx) / r.width, 0, 1);
    drag.l.y = clamp(drag.oy + (e.clientY - drag.sy) / r.height, 0, 1);
    drag.el.style.left = drag.l.x * 100 + '%'; drag.el.style.top = drag.l.y * 100 + '%';
  };
  stage.onpointerup = stage.onpointercancel = () => { drag = null; };
  stage.onwheel = e => { const l = sel && L(sel); if (!l) return; e.preventDefault(); l.w = clamp(l.w * (e.deltaY < 0 ? 1.05 : .95), .08, 1.3); stage.querySelector(`[data-l="${l.id}"]`).style.width = l.w * 100 + '%'; drawCtl(); };

  $('#tray').onclick = e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    const it = itemById(b.dataset.add), l = { id: uid(), itemId: it.id, r: 0, flip: false, ...placeFor(it.category) };
    layers.push(l); sel = l.id; drawStage(); drawCtl();
  };
  $('#bodies').onclick = async e => {
    const t = e.target.closest('[data-b]');
    if (t) { bodyId = t.dataset.b; drawStage(); drawBodies(); return; }
    if (e.target.closest('#addBody')) { $('#bodyFile').click(); return; }
    if (e.target.closest('#delBody') && confirm('Delete this photo of you? Outfits using it will switch to another photo.')) {
      await db.del('bodies', bodyId); await load(); bodyId = (state.bodies[0] && state.bodies[0].id) || null; drawStage(); drawBodies();
    }
  };
  $('#bodyFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const data = await readPhoto(f, 1200), b = { id: uid(), createdAt: Date.now(), data };
      await db.put('bodies', b); await load(); bodyId = b.id; drawStage(); drawBodies();
    } catch (err) { toast(err.message); }
  };
  $('#saveTry').onclick = async () => {
    if (!layers.length) return toast('Add at least one piece');
    const prev = (await composeLook(layers, body()?.data, 360, 480)).toDataURL('image/jpeg', .8);
    const keep = (o?.itemIds || []).filter(id => { const it = itemById(id); return it && !it.photos[0]; });
    const out = { id: o?.id || uid(), createdAt: o?.createdAt || Date.now(), wears: o?.wears || [],
      name: $('#oname').value.trim() || o?.name || 'Untitled outfit',
      itemIds: [...new Set([...layers.map(l => l.itemId).filter(id => itemById(id)), ...keep])],
      tryon: { bodyId, layers, preview: prev } };
    await db.put('outfits', out); await load(); closeSheet(); state.tab = 'outfits'; render(); toast('Outfit saved');
  };
  $('#saveImg').onclick = async () => {
    if (!layers.length && !body()) return toast('Nothing to save yet');
    const c = await composeLook(layers, body()?.data, 900, 1200);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    const name = ($('#oname').value.trim() || 'outfit').replace(/[^\w \-]/g, '') + '.png';
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (err) { if (err.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  drawStage(); drawBodies(); drawTray(); drawCtl();
}

/* ---------- navigation ---------- */
function presetForView() {
  if (state.tab !== 'wardrobe' || !state.cat || state.cat === ALL) return {};
  if (isColl()) return { tags: [collName()], ...(state.sub !== 'All' ? { category: state.sub } : {}) };
  if (isLoc()) return { loc: locName(), locSub: state.sub !== 'All' && state.sub !== NONE ? state.sub : '', ...(state.fcat !== 'All' ? { category: state.fcat } : {}) };
  return { category: state.cat, subs: state.sub !== 'All' && state.sub !== NONE ? [state.sub] : [], styles: state.style !== 'All' ? [state.style] : [] };
}
function openCat(c) {
  state.cat = c; state.sub = 'All'; state.fcat = 'All'; state.style = 'All'; state.q = '';
  try { history.pushState({ cat: c }, ''); } catch {}
  render(); window.scrollTo(0, 0);
}
function goHome() { state.cat = null; state.sub = 'All'; state.fcat = 'All'; state.style = 'All'; state.q = ''; render(); window.scrollTo(0, 0); }
window.addEventListener('popstate', () => {
  if (sheet.open) sheet.close();
  const h = history.state;
  if (h && h.cat && !h.type && state.cat === h.cat) { state.sub = 'All'; state.fcat = 'All'; state.style = 'All'; state.q = ''; render(); window.scrollTo(0, 0); } else goHome();
});

/* ---------- start ---------- */
try { history.replaceState(null, ''); } catch {}
(async () => {
  try { await load(); } catch (err) { $('#view').innerHTML = `<div class="empty"><b>Storage unavailable</b>This browser blocked local storage (private mode?).</div>`; return; }
  render();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
