'use strict';
/* Wardrobe — a tiny on-device app. Data lives in IndexedDB in this browser. */

const DEFAULT_CATS = ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Shoes', 'Bags', 'Accessories', 'Jewellery', 'Activewear', 'Other'];
let CATS = (() => {
  try { const c = JSON.parse(localStorage.getItem('wardrobe.cats')); if (Array.isArray(c) && c.length) return c; } catch {}
  return DEFAULT_CATS.slice();
})();
const saveCats = () => { try { localStorage.setItem('wardrobe.cats', JSON.stringify(CATS)); } catch {} };
const SEASONS = ['All year', 'Summer', 'Autumn', 'Winter', 'Spring'];
const ICONS = { Tops: '👕', Bottoms: '👖', Dresses: '👗', Outerwear: '🧥', Shoes: '👟', Bags: '👜', Accessories: '🧣', Jewellery: '💍', Activewear: '🩳', Other: '🏷️' };

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const money = n => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n || 0);
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const fmtDate = s => s ? new Date(s + 'T00:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/* ---------- storage ---------- */
const db = (() => {
  let p;
  const open = () => p ||= new Promise((res, rej) => {
    const r = indexedDB.open('wardrobe', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('items', { keyPath: 'id' }); r.result.createObjectStore('outfits', { keyPath: 'id' }); };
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
const state = { items: [], outfits: [], tab: 'wardrobe', q: '', cat: 'All' };
const itemById = id => state.items.find(i => i.id === id);

async function load() {
  state.items = (await db.all('items')).sort((a, b) => b.createdAt - a.createdAt);
  state.outfits = (await db.all('outfits')).sort((a, b) => b.createdAt - a.createdAt);
}

/* ---------- derived numbers ---------- */
const wearCount = i => (i.wears || []).length;
const lastWorn = i => (i.wears || []).slice().sort().pop();
const costPerWear = i => (i.price && wearCount(i)) ? i.price / wearCount(i) : null;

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
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not read that image')); };
    img.src = url;
  });
}

const thumb = (i, cls = '') => i && i.photo ? `<img src="${i.photo}" alt="" ${cls}>` : `<span>${ICONS[i?.category] || '🏷️'}</span>`;

/* ---------- sheet ---------- */
const sheet = $('#sheet');
const openSheet = html => { sheet.innerHTML = `<div class="sheet">${html}</div>`; if (!sheet.open) sheet.showModal(); };
const closeSheet = () => sheet.open && sheet.close();
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

/* ---------- views ---------- */
function render() {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === state.tab));
  $('#title').textContent = { wardrobe: 'Wardrobe', outfits: 'Outfits', stats: 'Insights' }[state.tab];
  $('#count').textContent = state.tab === 'wardrobe' ? `${state.items.length} item${state.items.length === 1 ? '' : 's'}` : '';
  $('#fab').classList.toggle('hide', state.tab === 'stats');
  const v = $('#view');
  if (state.tab === 'wardrobe') v.innerHTML = wardrobeView();
  else if (state.tab === 'outfits') v.innerHTML = outfitsView();
  else v.innerHTML = statsView();
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  return state.items.filter(i =>
    (state.cat === 'All' || i.category === state.cat) &&
    (!q || [i.name, i.brand, i.color, i.category, i.season, i.size, i.notes].join(' ').toLowerCase().includes(q)));
}

function wardrobeView() {
  if (!state.items.length) return `<div class="empty"><b>Your wardrobe is empty</b>Tap + to add your first piece.</div>`;
  const used = allCats().filter(c => state.items.some(i => i.category === c));
  const chips = ['All', ...used].map(c => `<button class="chip ${state.cat === c ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')
    + `<button class="chip" data-act="cats">⚙ Categories</button>`;
  const list = filtered();
  const cards = list.map(i => `
    <button class="card" data-item="${i.id}">
      <div class="ph">${thumb(i)}</div>
      <div class="meta"><div class="nm">${esc(i.name)}</div>
      <div class="sub">${esc([i.brand, i.color].filter(Boolean).join(' · ') || i.category)}</div></div>
    </button>`).join('');
  return `<input class="search" id="q" type="search" placeholder="Search name, brand, colour…" value="${esc(state.q)}">
    <div class="chips">${chips}</div>
    ${list.length ? `<div class="grid">${cards}</div>` : `<div class="empty">Nothing matches.</div>`}`;
}

function outfitsView() {
  if (!state.outfits.length) return `<div class="empty"><b>No outfits yet</b>Tap + to combine pieces into an outfit.</div>`;
  return state.outfits.map(o => {
    const its = (o.itemIds || []).map(itemById).filter(Boolean);
    return `<div class="outfit">
      <h3>${esc(o.name)}</h3>
      <div class="strip">${its.map(i => `<div class="t">${thumb(i)}</div>`).join('') || '<span class="muted">Items were removed</span>'}</div>
      <div class="muted" style="margin-bottom:10px">${its.length} piece${its.length === 1 ? '' : 's'} · worn ${(o.wears || []).length}×${(o.wears || []).length ? ' · last ' + fmtDate((o.wears).slice().sort().pop()) : ''}</div>
      <div class="row">
        <button class="btn primary" data-wore-outfit="${o.id}">Wore today</button>
        <button class="btn" data-edit-outfit="${o.id}">Edit</button>
      </div></div>`;
  }).join('');
}

function statsView() {
  const its = state.items;
  if (!its.length) return `<div class="empty"><b>Nothing to analyse yet</b>Add some items first.</div>` + backupBlock();
  const spent = its.reduce((a, i) => a + (i.price || 0), 0);
  const totalWears = its.reduce((a, i) => a + wearCount(i), 0);
  const byCat = allCats().map(c => [c, its.filter(i => i.category === c).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  const max = byCat[0][1];
  const most = its.filter(i => wearCount(i)).sort((a, b) => wearCount(b) - wearCount(a)).slice(0, 5);
  const never = its.filter(i => !wearCount(i));
  const row = (i, right) => `<div data-item="${i.id}"><span>${esc(i.name)}</span><span class="muted">${right}</span></div>`;
  return `
    <div class="tiles">
      <div class="tile"><span class="muted">Items</span><b>${its.length}</b></div>
      <div class="tile"><span class="muted">Value</span><b>${money(spent)}</b></div>
      <div class="tile"><span class="muted">Wears</span><b>${totalWears}</b></div>
    </div>
    <h3 class="sec">By category</h3>
    ${byCat.map(([c, n]) => `<div class="bar"><span>${esc(c)}</span><i style="width:${(n / max) * 100}%"></i><span class="muted">${n}</span></div>`).join('')}
    <h3 class="sec">Most worn</h3>
    ${most.length ? `<div class="list">${most.map(i => row(i, `${wearCount(i)}×${costPerWear(i) ? ' · ' + money(costPerWear(i)) + '/wear' : ''}`)).join('')}</div>` : '<p class="muted">Log some wears to see this.</p>'}
    <h3 class="sec">Never worn (${never.length})</h3>
    ${never.length ? `<div class="list">${never.slice(0, 20).map(i => row(i, i.price ? money(i.price) : esc(i.category))).join('')}</div>` : '<p class="muted">Everything has been worn at least once.</p>'}
    ${backupBlock()}`;
}

const backupBlock = () => `
  <h3 class="sec">Categories</h3>
  <div class="row"><button class="btn" data-act="cats">Manage categories</button></div>
  <h3 class="sec">Backup</h3>
  <p class="muted">Your data is stored only in this browser. Export a backup now and then, especially before clearing browser data or switching phones.</p>
  <div class="row"><button class="btn" id="export">Export backup</button><button class="btn" id="import">Import backup</button></div>
  <input type="file" id="importFile" accept="application/json,.json" hidden>`;

/* ---------- categories ---------- */
// every category in use, even one that was removed from the list
const allCats = () => [...CATS, ...state.items.map(i => i.category).filter(c => c && !CATS.includes(c))]
  .filter((c, n, a) => a.indexOf(c) === n);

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
          <button class="btn danger" style="flex:none;padding:10px 12px" data-delcat="${n}" aria-label="Delete ${esc(c)}">✕</button>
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
        for (const i of state.items.filter(i => i.category === c)) { i.category = 'Other'; await db.put('items', i); }
      }
      saveCats(); if (state.cat === c) state.cat = 'All';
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
  const cpw = costPerWear(i), lw = lastWorn(i);
  openSheet(`
    ${i.photo ? `<img class="hero" src="${i.photo}" alt="">` : ''}
    <h2 style="margin-top:12px">${esc(i.name)}</h2>
    <div class="muted">${esc(i.category)}</div>
    <dl class="kv">
      ${[['Brand', i.brand], ['Colour', i.color], ['Size', i.size], ['Season', i.season],
         ['Price', i.price ? money(i.price) : ''], ['Bought', fmtDate(i.purchased)],
         ['Worn', `${wearCount(i)} time${wearCount(i) === 1 ? '' : 's'}${lw ? ' · last ' + fmtDate(lw) : ''}`],
         ['Cost per wear', cpw ? money(cpw) : ''], ['Notes', i.notes]]
        .filter(r => r[1]).map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}
    </dl>
    <div class="stack">
      <button class="btn primary" data-act="wear" data-id="${i.id}">Wore today</button>
      <div class="row">
        <button class="btn" data-act="unwear" data-id="${i.id}" ${wearCount(i) ? '' : 'disabled'}>Undo last wear</button>
        <button class="btn" data-act="edit" data-id="${i.id}">Edit</button>
      </div>
      <button class="btn" data-act="close">Close</button>
    </div>`);
}

function itemForm(id) {
  const i = id ? itemById(id) : {};
  const opts = (arr, v) => arr.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
  openSheet(`
    <h2>${id ? 'Edit item' : 'Add item'}</h2>
    <form id="itemForm" data-id="${id || ''}">
      <label>Photo</label>
      <div class="photo-pick">
        <div class="thumb" id="pthumb">${i.photo ? `<img src="${i.photo}" alt="">` : '📷'}</div>
        <div style="flex:1"><input type="file" id="photo" accept="image/*">
        ${i.photo ? '<button type="button" class="btn" id="rmPhoto" style="margin-top:8px;padding:8px 12px">Remove photo</button>' : ''}</div>
      </div>
      <label>Name *</label><input name="name" required maxlength="80" value="${esc(i.name)}" placeholder="e.g. Navy wool blazer">
      <div class="row">
        <div><label>Category</label><select name="category">${opts(allCats(), i.category)}</select></div>
        <div><label>Season</label><select name="season">${opts(SEASONS, i.season)}</select></div>
      </div>
      <div class="row">
        <div><label>Brand</label><input name="brand" value="${esc(i.brand)}"></div>
        <div><label>Colour</label><input name="color" value="${esc(i.color)}"></div>
      </div>
      <div class="row">
        <div><label>Size</label><input name="size" value="${esc(i.size)}"></div>
        <div><label>Price (AUD)</label><input name="price" type="number" min="0" step="0.01" inputmode="decimal" value="${i.price ?? ''}"></div>
      </div>
      <label>Purchase date</label><input name="purchased" type="date" value="${esc(i.purchased)}">
      <label>Notes</label><textarea name="notes">${esc(i.notes)}</textarea>
      <div class="stack">
        <button class="btn primary" type="submit">Save</button>
        <button class="btn" type="button" data-act="close">Cancel</button>
        ${id ? `<button class="btn danger" type="button" data-act="delete" data-id="${id}">Delete item</button>` : ''}
      </div>
    </form>`);
  let photo = i.photo || null;
  $('#photo').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { photo = await readPhoto(f); $('#pthumb').innerHTML = `<img src="${photo}" alt="">`; }
    catch (err) { toast(err.message); }
  };
  const rm = $('#rmPhoto'); if (rm) rm.onclick = () => { photo = null; $('#pthumb').textContent = '📷'; rm.remove(); };
  $('#itemForm').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const prev = id ? itemById(id) : null;
    const item = {
      id: id || uid(), createdAt: prev?.createdAt || Date.now(), wears: prev?.wears || [],
      name: f.get('name').trim(), category: f.get('category'), season: f.get('season'),
      brand: f.get('brand').trim(), color: f.get('color').trim(), size: f.get('size').trim(),
      price: f.get('price') === '' ? null : Math.max(0, parseFloat(f.get('price')) || 0),
      purchased: f.get('purchased') || '', notes: f.get('notes').trim(), photo,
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
      <button type="button" class="card ${picked.has(i.id) ? 'sel' : ''}" data-pick="${i.id}">
        <div class="ph">${thumb(i)}</div>
        <div class="meta"><div class="nm">${esc(i.name)}</div></div>
        ${picked.has(i.id) ? '<span class="tick">✓</span>' : ''}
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
      name: $('#oname').value.trim() || 'Untitled outfit', itemIds: [...picked] };
    await db.put('outfits', out); await load(); closeSheet(); render(); toast('Outfit saved');
  };
  const d = $('#delOutfit');
  if (d) d.onclick = async () => { if (confirm('Delete this outfit? Your items are not affected.')) { await db.del('outfits', o.id); await load(); closeSheet(); render(); } };
}

/* ---------- wear logging ---------- */
async function logWear(i) {
  const t = today(); i.wears = i.wears || [];
  if (i.wears.includes(t)) return false;
  i.wears.push(t); await db.put('items', i); return true;
}

/* ---------- backup ---------- */
async function exportBackup() {
  const data = { version: 1, exported: new Date().toISOString(), categories: CATS, items: state.items, outfits: state.outfits };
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
  await db.clear('items'); await db.clear('outfits');
  for (const i of data.items) if (i && i.id) await db.put('items', i);
  for (const o of data.outfits || []) if (o && o.id) await db.put('outfits', o);
  await load(); render(); toast('Backup restored');
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target;
  const tab = t.closest('[data-tab]');
  if (tab) { state.tab = tab.dataset.tab; render(); window.scrollTo(0, 0); return; }
  if (t.closest('#fab')) { state.tab === 'outfits' ? outfitForm() : itemForm(); return; }
  const cat = t.closest('[data-cat]'); if (cat) { state.cat = cat.dataset.cat; render(); return; }
  const card = t.closest('[data-item]'); if (card && !t.closest('[data-pick]')) { itemDetail(card.dataset.item); return; }
  const wo = t.closest('[data-wore-outfit]');
  if (wo) {
    const o = state.outfits.find(x => x.id === wo.dataset.woreOutfit); const t0 = today();
    o.wears = o.wears || []; if (!o.wears.includes(t0)) o.wears.push(t0);
    await db.put('outfits', o);
    for (const id of o.itemIds) { const i = itemById(id); if (i) await logWear(i); }
    await load(); render(); toast('Logged for today'); return;
  }
  const eo = t.closest('[data-edit-outfit]'); if (eo) { outfitForm(eo.dataset.editOutfit); return; }
  const act = t.closest('[data-act]');
  if (act) {
    const { act: a, id } = act.dataset;
    if (a === 'close') closeSheet();
    if (a === 'cats') manageCats();
    if (a === 'edit') itemForm(id);
    if (a === 'wear') { const ok = await logWear(itemById(id)); await load(); render(); itemDetail(id); toast(ok ? 'Logged for today' : 'Already logged today'); }
    if (a === 'unwear') { const i = itemById(id); i.wears.sort(); i.wears.pop(); await db.put('items', i); await load(); render(); itemDetail(id); }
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

/* ---------- start ---------- */
(async () => {
  try { await load(); } catch (err) { $('#view').innerHTML = `<div class="empty"><b>Storage unavailable</b>This browser blocked local storage (private mode?).</div>`; return; }
  render();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
