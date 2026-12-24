/* ============================================================
   CORE: utilidades, almacenamiento persistente, UI base
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Utilidades ---------- */
  const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const U = {
    DAYS, MONTHS,
    uid: (p) => (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    esc: (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    iso: (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
    todayISO: () => U.iso(new Date()),
    parseISO: (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); },
    addDays: (iso, n) => { const d = U.parseISO(iso); d.setDate(d.getDate() + n); return U.iso(d); },
    weekStart: (iso) => { const d = U.parseISO(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return U.iso(d); },
    fmtDate: (iso) => { if (!iso) return '—'; const d = U.parseISO(iso); return DAYS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + '/' + (d.getMonth() + 1); },
    fmtDateLong: (iso) => { if (!iso) return '—'; const d = U.parseISO(iso); return DAYS[d.getDay()] + ' ' + d.getDate() + ' de ' + MONTHS[d.getMonth()] + ' de ' + d.getFullYear(); },
    fmtTs: (ts) => { const d = new Date(ts); return d.getDate() + '/' + (d.getMonth() + 1) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); },
    norm: (s) => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
    debounce: (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; },
    lines: (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean),
    csv: (s) => String(s || '').split(/[,\n;]/).map((x) => x.trim()).filter(Boolean),
    readText: (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsText(file); }),
    readDataURL: (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }),
    resizeImage: (dataUrl, maxW, q) => new Promise((res) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, maxW / img.width); const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', q || 0.82));
      };
      img.onerror = () => res(dataUrl); img.src = dataUrl;
    }),
    download: (name, data, mime) => {
      const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'text/plain' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    },
    safeName: (s) => (U.norm(s).replace(/[^a-z0-9 _-]/g, '').trim().replace(/\s+/g, '-') || 'archivo'),
    sum: (arr) => arr.reduce((a, b) => a + (Number(b) || 0), 0),
    uniq: (arr) => Array.from(new Set(arr)),
  };

  /* ---------- Constantes del dominio ---------- */
  const TAXONOMY = {
    tecnico: { label: 'Técnico', sub: ['Conducción', 'Pase y recepción', 'Control orientado', 'Perfil corporal', 'Habilidades individuales', 'Desmarques', 'Definición'] },
    tactico: { label: 'Táctico', sub: ['Superioridad e inferioridad numérica', 'Desbordes', 'Circulación', 'Presión', 'Transiciones', 'Defensa', 'Ataque', 'Juego colectivo', 'Salidas', 'Penales cortos'] },
    fisico: { label: 'Físico', sub: ['Velocidad', 'Resistencia', 'Coordinación', 'Fuerza', 'Agilidad', 'Potencia'] },
    especifico: { label: 'Específico', sub: ['Arqueros', 'Defensores', 'Mediocampistas', 'Delanteros'] },
  };
  const LEVELS = ['Básico', 'Intermedio', 'Avanzado'];
  const METHODS = ['Analítico (puro)', 'Analítico (progresivo)', 'Analítico (secuencial)', 'Global', 'Integral', 'Mixto', 'Circuito técnico / ruta de pelota'];
  const BLOCK_TYPES = [
    { key: 'calor', label: 'Entrada en calor', min: 10, color: '#e0a73a' },
    { key: 'activacion', label: 'Activación', min: 10, color: '#c2762b' },
    { key: 'tecnica', label: 'Parte técnica', min: 25, color: '#1d5fb4' },
    { key: 'tactica', label: 'Parte táctica', min: 25, color: '#15803d' },
    { key: 'juego', label: 'Juego aplicado', min: 15, color: '#0f766e' },
    { key: 'calma', label: 'Vuelta a la calma', min: 5, color: '#6b7fa8' },
    { key: 'otro', label: 'Otro bloque', min: 10, color: '#7a8c81' },
  ];
  const EVENT_TYPES = [
    { key: 'entrenamiento', label: 'Entrenamiento', color: '#15803d' },
    { key: 'partido', label: 'Partido', color: '#1d5fb4' },
    { key: 'amistoso', label: 'Amistoso', color: '#0e7490' },
    { key: 'torneo', label: 'Torneo', color: '#7c3aed' },
    { key: 'reunion', label: 'Reunión', color: '#b45309' },
    { key: 'club', label: 'Evento del club', color: '#be185d' },
    { key: 'especial', label: 'Actividad especial', color: '#475569' },
  ];
  const CAT_COLORS = ['#15803d', '#1d5fb4', '#0e7490', '#7c3aed', '#b45309', '#be185d', '#475569', '#0f766e'];
  const blockType = (k) => BLOCK_TYPES.find((b) => b.key === k) || BLOCK_TYPES[BLOCK_TYPES.length - 1];
  const eventType = (k) => EVENT_TYPES.find((b) => b.key === k) || EVENT_TYPES[0];

  /* ---------- Store con persistencia (IndexedDB, con respaldo en localStorage) ---------- */
  const DB = 'hockeyhub', KEY = 'state', LSKEY = 'hockeyhub-state-v1';
  const defaults = () => ({
    version: 1, categories: [], exercises: [], sessions: [], events: [], weekPlans: [], notes: [],
    inventory: [], reminders: [], activity: [], players: [], attendance: [], lastTeams: null, refMaterial: [], citationLinks: {},
    settings: { coach: '', club: '' },
  });
  const idb = () => new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const idbGet = async (k) => { const db = await idb(); return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); };
  const idbSet = async (k, v) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); };

  const Store = {
    state: null, backend: 'idb', _t: null, onStatus: null,
    async init() {
      let saved = null;
      try { saved = await idbGet(KEY); } catch (e) { Store.backend = 'ls'; }
      if (!saved) { try { const raw = localStorage.getItem(LSKEY); if (raw) saved = JSON.parse(raw); } catch (e) { /* noop */ } }
      const d = defaults();
      Store.state = Object.assign(d, saved || {});
      Store.state.settings = Object.assign(d.settings, (saved && saved.settings) || {});
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* noop */ }
      window.addEventListener('beforeunload', () => Store.flush());
      document.addEventListener('visibilitychange', () => { if (document.hidden) Store.flush(); });
    },
    save() { Store._status('pending'); clearTimeout(Store._t); Store._t = setTimeout(Store.flush, 350); },
    async flush() {
      clearTimeout(Store._t);
      try {
        if (Store.backend === 'idb') await idbSet(KEY, JSON.parse(JSON.stringify(Store.state)));
        else localStorage.setItem(LSKEY, JSON.stringify(Store.state));
        Store._status('saved');
      } catch (e) {
        try { localStorage.setItem(LSKEY, JSON.stringify(Store.state)); Store.backend = 'ls'; Store._status('saved'); }
        catch (e2) { Store._status('error', e2); }
      }
    },
    _status(s, e) { if (Store.onStatus) Store.onStatus(s, e); },
    get(coll, id) { return Store.state[coll].find((x) => x.id === id); },
    add(coll, obj) { const o = Object.assign({ id: U.uid(coll[0]), created: Date.now(), updated: Date.now() }, obj); Store.state[coll].push(o); Store.save(); return o; },
    update(coll, id, patch) { const o = Store.get(coll, id); if (o) { Object.assign(o, patch, { updated: Date.now() }); Store.save(); } return o; },
    remove(coll, id) { const a = Store.state[coll]; const i = a.findIndex((x) => x.id === id); if (i >= 0) a.splice(i, 1); Store.save(); },
    log(text) { Store.state.activity.unshift({ ts: Date.now(), text }); Store.state.activity.length = Math.min(Store.state.activity.length, 60); Store.save(); },
    replaceAll(data) { Store.state = Object.assign(defaults(), data); Store.state.settings = Object.assign(defaults().settings, data.settings || {}); Store.save(); },
  };

  /* ---------- Iconos (SVG de línea) ---------- */
  const P = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    planner: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z"/><path d="M4 19a2 2 0 012-2h13"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="8" cy="8" r="1.4"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.3a3 3 0 010 5.4M18 14.4c2 .8 3 2.6 3 5.6"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 12h4M17 12h4"/><circle cx="12" cy="12" r="2.6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 012-2h10"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    down: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
    up: '<path d="M12 17V5M7 9l5-5 5 5M4 21h16"/>',
    grip: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4V7z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  };
  const icon = (n, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  /* ---------- UI: toast, modal, confirm ---------- */
  const UI = {
    icon,
    toast(msg, type) {
      const el = document.createElement('div'); el.className = 'toast' + (type === 'err' ? ' err' : ''); el.textContent = msg;
      document.getElementById('toast-root').appendChild(el); setTimeout(() => el.remove(), type === 'err' ? 6000 : 2800);
    },
    modal(opts) {
      const ov = document.createElement('div'); ov.className = 'ov';
      ov.innerHTML = `<div class="modal ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true"><div class="modal-h"><h2>${opts.title || ''}</h2><button class="btn ghost icon" data-x aria-label="Cerrar">${icon('x')}</button></div><div class="modal-b">${opts.html || ''}</div><div class="modal-f"></div></div>`;
      const ctx = { el: ov, body: ov.querySelector('.modal-b'), close() { ov.remove(); document.removeEventListener('keydown', esc); if (opts.onClose) opts.onClose(); } };
      const esc = (e) => { if (e.key === 'Escape' && ov === document.querySelector('#modal-root .ov:last-child')) ctx.close(); };
      document.addEventListener('keydown', esc);
      ov.addEventListener('mousedown', (e) => { if (e.target === ov) ctx._down = true; });
      ov.addEventListener('mouseup', (e) => { if (e.target === ov && ctx._down) ctx.close(); ctx._down = false; });
      ov.querySelector('[data-x]').onclick = ctx.close;
      const foot = ov.querySelector('.modal-f');
      (opts.actions || []).forEach((a) => {
        const b = document.createElement('button'); b.className = 'btn ' + (a.cls || ''); b.innerHTML = a.label;
        b.onclick = async () => { const r = a.onClick ? await a.onClick(ctx) : undefined; if (a.close !== false && r !== false) ctx.close(); };
        foot.appendChild(b);
      });
      if (!(opts.actions || []).length) foot.remove();
      document.getElementById('modal-root').appendChild(ov);
      if (opts.onOpen) opts.onOpen(ctx);
      return ctx;
    },
    confirm(msg, okLabel, danger) {
      return new Promise((res) => {
        let done = false;
        UI.modal({
          title: 'Confirmar', html: `<p>${msg}</p>`,
          actions: [{ label: 'Cancelar', cls: 'ghost', onClick: () => { done = true; res(false); } }, { label: okLabel || 'Aceptar', cls: danger ? 'danger' : '', onClick: () => { done = true; res(true); } }],
          onClose: () => { if (!done) res(false); },
        });
      });
    },
    prompt(title, label, value) {
      return new Promise((res) => {
        let done = false;
        UI.modal({
          title, html: `<label class="f">${label}</label><input type="text" id="_pv" value="${U.esc(value || '')}">`,
          onOpen: (c) => { const i = c.el.querySelector('#_pv'); i.focus(); i.select(); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { done = true; res(i.value.trim()); c.close(); } }); },
          actions: [{ label: 'Cancelar', cls: 'ghost', onClick: () => { done = true; res(null); } }, { label: 'Aceptar', onClick: (c) => { done = true; res(c.el.querySelector('#_pv').value.trim()); } }],
          onClose: () => { if (!done) res(null); },
        });
      });
    },
    empty(ic, title, text, btn) {
      return `<div class="empty">${icon(ic, 34)}<b>${title}</b><div>${text || ''}</div>${btn || ''}</div>`;
    },
    chips: (arr, cls) => (arr || []).map((x) => `<span class="chip ${cls || ''}">${U.esc(x)}</span>`).join(' '),
    opts: (arr, sel, withEmpty) => (withEmpty ? `<option value="">${withEmpty}</option>` : '') + arr.map((x) => { const v = typeof x === 'object' ? x.value : x; const l = typeof x === 'object' ? x.label : x; return `<option value="${U.esc(v)}" ${v === sel ? 'selected' : ''}>${U.esc(l)}</option>`; }).join(''),
    catOpts: (sel, withEmpty) => UI.opts(Store.state.categories.map((c) => ({ value: c.id, label: c.name })), sel, withEmpty),
    catName: (id) => { const c = Store.get('categories', id); return c ? c.name : ''; },
    catColor: (id) => { const c = Store.get('categories', id); return c ? c.color : '#7a8c81'; },
    catChip: (id) => { const c = Store.get('categories', id); return c ? `<span class="chip" style="background:${c.color}1f;color:${c.color}">${U.esc(c.name)}</span>` : ''; },
    busy(btn, on, label) { if (!btn) return; if (on) { btn._h = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> ' + (label || 'Procesando…'); } else { btn.disabled = false; btn.innerHTML = btn._h || btn.innerHTML; } },
  };

  /* ---------- Impresión / PDF ---------- */
  const Print = {
    wrap(title, subtitle, bodyHtml) {
      const s = Store.state.settings;
      return `<div class="pdoc"><div class="ph"><div><h1>${U.esc(title)}</h1><div style="color:#4a5d52">${U.esc(subtitle || '')}</div></div><div class="meta">${U.esc(s.club || 'Hockey sobre césped')}<br>${U.esc(s.coach || '')}</div></div>${bodyHtml}</div>`;
    },
    preview(title, html) {
      UI.modal({
        title: 'Vista previa · ' + U.esc(title), wide: true, html: `<div style="background:#fff;padding:6px">${html}</div>`,
        actions: [{ label: 'Cerrar', cls: 'ghost' }, { label: icon('print', 16) + ' Imprimir / Guardar PDF', onClick: () => { Print.now(html, title); return false; } }],
      });
    },
    frame(html) { return '<table class="pg"><thead><tr><td><div class="pg-sp"></div></td></tr></thead><tbody><tr><td class="pg-c">' + html + '</td></tr></tbody><tfoot><tr><td><div class="pg-sp"></div></td></tr></tfoot></table>'; },
    isIOS() { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); },
    /* iPhone/iPad: window.print() diferido lo bloquea Safari; se abre el documento en una pestaña propia con un boton de imprimir */
    openDoc(html, title) {
      const root = document.getElementById('print-root'); root.innerHTML = '';
      let ov = document.getElementById('pv-ios'); if (ov) ov.remove();
      ov = document.createElement('div'); ov.id = 'pv-ios';
      ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#fff;overflow:auto;-webkit-overflow-scrolling:touch';
      ov.innerHTML = '<style>@media print{#app,#modal-root,#toast-root,#print-root{display:none!important}#pv-ios{display:block!important;position:static!important;overflow:visible!important;inset:auto!important;height:auto!important}#pv-ios .np{display:none!important}}#pv-ios .np{position:sticky;top:0;z-index:5;background:#14532d;color:#fff;padding:10px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font:600 14px Inter,Arial,sans-serif}#pv-ios .np button{border:0;border-radius:10px;padding:12px 18px;font:700 16px Inter,Arial,sans-serif;background:#fff;color:#14532d}#pv-ios .np button.x{background:transparent;color:#fff;border:1px solid #fff}#pv-ios .np small{opacity:.85;font-weight:400;flex-basis:100%}</style><div class="np"><button type="button" id="pv-print">Imprimir / Guardar PDF</button><button type="button" class="x" id="pv-close">Cerrar</button><small>Versión ' + (((document.querySelector('script[src*="app.js"]')||{}).src||'').match(/v=(\w+)/)||[,'?'])[1] + ' · En el menú de imprimir elegí "Guardar en Archivos" (o Compartir → Guardar en Archivos) para tener el PDF.</small></div><div style="padding:6px">' + Print.frame(html) + '</div>';
      document.body.appendChild(ov);
      ov.querySelector('#pv-print').onclick = () => { window.print(); };
      ov.querySelector('#pv-close').onclick = () => { ov.remove(); root.innerHTML = ''; };
      return true;
    },
    now(html, title) {
      if (Print.isIOS() && Print.openDoc(html, title)) return;
      const root = document.getElementById('print-root'); root.innerHTML = Print.frame(html);
      const done = () => { root.innerHTML = ''; window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      setTimeout(() => window.print(), 120);
    },
  };

  window.Views = window.Views || {}; window.U = U; window.Store = Store; window.UI = UI; window.Print = Print;
  window.DOM = { TAXONOMY, LEVELS, METHODS, BLOCK_TYPES, EVENT_TYPES, CAT_COLORS, blockType, eventType, defaults };
})();
