/* Sincronización en la nube (Google Drive). Un solo archivo "hockey-planner-datos.json" en el Drive del usuario.
   Alcance drive.file: la app solo ve el archivo que ella misma creó. Combina los cambios de todos los dispositivos. */
(function () {
  'use strict';
  const COLS = ['categories', 'exercises', 'sessions', 'events', 'weekPlans', 'notes', 'inventory', 'reminders', 'players', 'attendance'];
  const FILE = 'hockey-planner-datos.json', GHFILE = 'datos.json', SCOPE = 'https://www.googleapis.com/auth/drive.file';
  const BASEKEY = 'hp_syncbase', TOKKEY = 'hp_gtok', CONSENT = 'hp_gconsent';
  const Sync = { CLIENT_ID: '', REPO: 'roccoclaude1-max/hockey-planner-datos', status: 'off', msg: '', busy: false, pending: false, tok: null, exp: 0, _applying: false, _t: null, _lastAuto: 0 };
  window.Sync = Sync;

  const S = () => Store.state;
  const gh = () => { const t = S().settings || {}; const r = String(t.ghRepo || Sync.REPO || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/|\/$/g, ''); const k = String(t.ghToken || '').trim(); return /^[\w.-]+\/[\w.-]+$/.test(r) && k ? { repo: r, token: k } : null; };
  const provider = () => (gh() ? 'gh' : (cid() ? 'drive' : null));
  const paired = () => (provider() === 'gh' ? true : !!localStorage.getItem(CONSENT));
  const cid = () => String((S().settings && S().settings.googleClientId) || Sync.CLIENT_ID || '').trim();
  const djb = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; };
  const hs = (o) => djb(JSON.stringify(o, (k, v) => (k === 'updated' ? undefined : v)));
  const loadBase = () => { try { return JSON.parse(localStorage.getItem(BASEKEY) || '{}'); } catch (e) { return {}; } };
  const saveBase = () => { const b = {}; COLS.forEach((c) => { b[c] = {}; (S()[c] || []).forEach((o) => { b[c][o.id] = hs(o); }); }); try { localStorage.setItem(BASEKEY, JSON.stringify(b)); } catch (e) { /* noop */ } };
  const norm = (s) => (window.U && U.norm ? U.norm(s) : String(s || '').trim().toLowerCase());

  /* ---------- datos sueltos (citaciones) guardados en localStorage ---------- */
  const XKEYS = ['citacion-roster-v2', 'citacion-matches-v2'], XMETA = 'hp_syncx';
  const xmeta = () => { try { return JSON.parse(localStorage.getItem(XMETA) || '{}'); } catch (e) { return {}; } };
  const xread = () => { const m = xmeta(); const now = Date.now(); const out = {}; XKEYS.forEach((k) => { let v = null; try { v = localStorage.getItem(k); } catch (e) { /* noop */ } if (v == null) return; const h = djb(v); const mm = m[k] || {}; out[k] = { v, ts: mm.h === h ? (mm.ts || 0) : now, h }; }); return out; };
  const xsave = (cur) => { const m = {}; Object.keys(cur).forEach((k) => { m[k] = { h: cur[k].h, ts: cur[k].ts }; }); try { localStorage.setItem(XMETA, JSON.stringify(m)); } catch (e) { /* noop */ } };
  const xdirty = () => { const m = xmeta(); return XKEYS.some((k) => { let v = null; try { v = localStorage.getItem(k); } catch (e) { /* noop */ } return v != null && (!m[k] || m[k].h !== djb(v)); }); };

  /* ---------- ids estables y duplicados ---------- */
  const remapRefs = (map) => {
    if (!Object.keys(map).length) return;
    const fix = (o) => { if (!o || typeof o !== 'object') return; Object.keys(o).forEach((k) => { const v = o[k]; if (typeof v === 'string') { if (map[v] && k !== 'id') o[k] = map[v]; } else fix(v); }); };
    COLS.forEach((c) => fix(S()[c])); fix(S().lastTeams);
  };
  Sync.normalize = function () {
    const st = S(); let changed = false;
    // 1) ejercicios de la biblioteca: id estable en todos los dispositivos
    const map = {};
    st.exercises.forEach((e) => { if (e.sourceId) { const nid = 'lib-' + e.sourceId; if (e.id !== nid) { map[e.id] = nid; e.id = nid; changed = true; } } });
    // si quedaron dos con el mismo id estable, dejo uno
    const seen = new Set(); st.exercises = st.exercises.filter((e) => { if (seen.has(e.id)) { changed = true; return false; } seen.add(e.id); return true; });
    remapRefs(map);
    // 2) categorías repetidas por nombre
    const cmap = {}; const cg = {};
    st.categories.forEach((c) => { (cg[norm(c.name)] = cg[norm(c.name)] || []).push(c); });
    Object.keys(cg).forEach((k) => { const g = cg[k]; if (g.length < 2) return; g.sort((a, b) => (a.created || 0) - (b.created || 0) || String(a.id).localeCompare(String(b.id))); for (let i = 1; i < g.length; i++) cmap[g[i].id] = g[0].id; });
    if (Object.keys(cmap).length) { st.categories = st.categories.filter((c) => !cmap[c.id]); remapRefs(cmap); st.lastTeams = null; changed = true; }
    // 3) jugadoras repetidas (misma categoría y nombre)
    const pmap = {}; const pg = {};
    st.players.forEach((p) => { const k = p.categoryId + '|' + norm(p.name); (pg[k] = pg[k] || []).push(p); });
    Object.keys(pg).forEach((k) => { const g = pg[k]; if (g.length < 2) return; g.sort((a, b) => (a.created || 0) - (b.created || 0) || String(a.id).localeCompare(String(b.id))); for (let i = 1; i < g.length; i++) pmap[g[i].id] = g[0].id; });
    if (Object.keys(pmap).length) {
      st.players = st.players.filter((p) => !pmap[p.id]);
      st.attendance.forEach((a) => { const m = a.marks || {}; Object.keys(m).forEach((pid) => { if (pmap[pid]) { if (!m[pmap[pid]]) m[pmap[pid]] = m[pid]; delete m[pid]; } }); });
      st.lastTeams = null; changed = true;
    }
    // 4) asistencia repetida (misma fecha y categoría): junto las marcas
    const ag = {}; st.attendance.forEach((a) => { const k = a.date + '|' + (a.categoryId || ''); (ag[k] = ag[k] || []).push(a); });
    const drop = new Set();
    Object.keys(ag).forEach((k) => { const g = ag[k]; if (g.length < 2) return; g.sort((a, b) => (a.created || 0) - (b.created || 0) || String(a.id).localeCompare(String(b.id))); const keep = g[0]; keep.marks = keep.marks || {};
      g.slice(1).sort((a, b) => (a.updated || 0) - (b.updated || 0)).forEach((o) => { Object.assign(keep.marks, o.marks || {}); drop.add(o.id); }); });
    if (drop.size) { st.attendance = st.attendance.filter((a) => !drop.has(a.id)); changed = true; }
    return changed;
  };

  /* ---------- seguimiento de cambios (para fechas y borrados) ---------- */
  Sync.stamp = function () {
    const st = S(); const base = loadBase(); st.tomb = st.tomb || {}; const now = Date.now();
    COLS.forEach((c) => {
      const b = base[c] || {}; const ids = new Set();
      (st[c] || []).forEach((o) => {
        ids.add(o.id);
        if (!o.updated) o.updated = o.created || now;
        if (b[o.id] !== undefined && b[o.id] !== hs(o)) o.updated = now;
        if (st.tomb[o.id] && st.tomb[o.id] < o.updated) delete st.tomb[o.id];
      });
      Object.keys(b).forEach((id) => { if (!ids.has(id) && !st.tomb[id]) st.tomb[id] = now; });
    });
    // limpio marcas de borrado muy viejas (más de 90 días)
    Object.keys(st.tomb).forEach((k) => { if (now - st.tomb[k] > 90 * 864e5) delete st.tomb[k]; });
  };
  Sync.dirty = function () {
    const base = loadBase(); const st = S();
    if (xdirty()) return true;
    for (const c of COLS) { const b = base[c] || {}; const ids = new Set(); for (const o of (st[c] || [])) { ids.add(o.id); if (b[o.id] !== hs(o)) return true; } for (const id of Object.keys(b)) if (!ids.has(id)) return true; }
    return false;
  };
  const snap = () => { const o = { tomb: JSON.parse(JSON.stringify(S().tomb || {})) }; COLS.forEach((c) => { o[c] = JSON.parse(JSON.stringify(S()[c] || [])); }); return o; };
  const merge = (remote, local) => {
    const tomb = Object.assign({}, remote.tomb || {}); Object.keys(local.tomb || {}).forEach((k) => { tomb[k] = Math.max(tomb[k] || 0, local.tomb[k]); });
    const out = { tomb };
    COLS.forEach((c) => {
      const m = new Map(); (remote[c] || []).forEach((o) => m.set(o.id, o));
      (local[c] || []).forEach((o) => { const r = m.get(o.id); if (!r || (o.updated || 0) >= (r.updated || 0)) m.set(o.id, o); });
      out[c] = Array.from(m.values()).filter((o) => !(tomb[o.id] && tomb[o.id] >= (o.updated || 0)));
    });
    return out;
  };
  const apply = (m) => { Sync._applying = true; try { COLS.forEach((c) => { S()[c] = m[c] || []; }); S().tomb = m.tomb || {}; } finally { Sync._applying = false; } };

  /* ---------- Google ---------- */
  const loadGIS = () => new Promise((res, rej) => {
    if (window.google && google.accounts && google.accounts.oauth2) return res();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = () => res(); s.onerror = () => rej(new Error('No se pudo cargar el acceso de Google (¿sin internet?)')); document.head.appendChild(s);
  });
  const haveToken = () => {
    if (Sync.tok && Date.now() < Sync.exp - 60000) return true;
    try { const t = JSON.parse(sessionStorage.getItem(TOKKEY) || 'null'); if (t && Date.now() < t.exp - 60000) { Sync.tok = t.tok; Sync.exp = t.exp; return true; } } catch (e) { /* noop */ }
    return false;
  };
  const getToken = async (interactive) => {
    if (haveToken()) return;
    if (!interactive) throw new Error('auth');
    await loadGIS();
    await new Promise((res, rej) => {
      const c = google.accounts.oauth2.initTokenClient({
        client_id: cid(), scope: SCOPE,
        callback: (r) => { if (r.error) return rej(new Error(r.error_description || r.error)); Sync.tok = r.access_token; Sync.exp = Date.now() + (Number(r.expires_in) || 3600) * 1000; try { sessionStorage.setItem(TOKKEY, JSON.stringify({ tok: Sync.tok, exp: Sync.exp })); } catch (e) { /* noop */ } res(); },
        error_callback: (e) => rej(new Error(e && e.type === 'popup_closed' ? 'Cerraste la ventana de Google antes de terminar' : (e && e.message) || 'No se pudo abrir la ventana de Google')),
      });
      c.requestAccessToken({ prompt: localStorage.getItem(CONSENT) ? '' : 'consent' });
    });
    try { localStorage.setItem(CONSENT, '1'); } catch (e) { /* noop */ }
  };
  const api = async (url, opt) => {
    const o = opt || {}; const r = await fetch(url, Object.assign({}, o, { headers: Object.assign({ Authorization: 'Bearer ' + Sync.tok }, o.headers || {}) }));
    if (r.status === 401) { Sync.tok = null; try { sessionStorage.removeItem(TOKKEY); } catch (e) { /* noop */ } throw new Error('auth'); }
    if (!r.ok) throw new Error('Google Drive respondió ' + r.status);
    return r;
  };
  const findFile = async () => { const q = encodeURIComponent("name='" + FILE + "' and trashed=false"); const r = await api('https://www.googleapis.com/drive/v3/files?q=' + q + '&orderBy=modifiedTime%20desc&fields=files(id,name,modifiedTime)'); const j = await r.json(); return (j.files || [])[0] || null; };
  const download = async (id) => { const r = await api('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media'); return r.json(); };
  const create = async (doc) => {
    const b = 'hpb' + Date.now(); const body = '--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify({ name: FILE, mimeType: 'application/json' }) + '\r\n--' + b + '\r\nContent-Type: application/json\r\n\r\n' + JSON.stringify(doc) + '\r\n--' + b + '--';
    const r = await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body });
    return r.json();
  };
  const update = (id, doc) => api('https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(doc) });

  /* ---------- GitHub (repo privado) ---------- */
  const b64e = (str) => btoa(unescape(encodeURIComponent(str)));
  const b64d = (b) => decodeURIComponent(escape(atob(String(b).replace(/\s/g, ''))));
  const toB = (u8) => { let t = ''; u8.forEach((x) => { t += String.fromCharCode(x); }); return btoa(t); };
  const fromB = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
  const deriveKey = async (pass, salt) => { const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 300000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); };
  const encDoc = async (doc, pass) => { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); const key = await deriveKey(pass, salt); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(doc)))); return { enc: 1, salt: toB(salt), iv: toB(iv), ct: toB(ct) }; };
  const decDoc = async (d, pass) => {
    if (!d || !d.enc) return d;
    if (!pass) throw new Error('Los datos de la nube están cifrados: ingresá la clave de cifrado');
    try { const key = await deriveKey(pass, fromB(d.salt)); const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB(d.iv) }, key, fromB(d.ct)); return JSON.parse(new TextDecoder().decode(pt)); } catch (e) { throw new Error('La clave de cifrado no coincide con la de los datos guardados'); }
  };
  const ghApi = async (path, opt) => {
    const g = gh(); const o = opt || {};
    const r = await fetch('https://api.github.com/repos/' + g.repo + '/contents/' + path, Object.assign({}, o, { headers: Object.assign({ Authorization: 'Bearer ' + g.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, o.headers || {}) }));
    if (r.status === 401) throw new Error('El token de GitHub no es válido o venció');
    if (r.status === 403) throw new Error('GitHub rechazó el acceso: revisá los permisos del token (Contents: lectura y escritura)');
    return r;
  };
  const ghGet = async () => {
    const r = await ghApi(GHFILE + '?t=' + Date.now(), { cache: 'no-store' });
    if (r.status === 404) { const t = await fetch('https://api.github.com/repos/' + gh().repo, { headers: { Authorization: 'Bearer ' + gh().token } }); if (t.status === 404) throw new Error('No encuentro el repositorio ' + gh().repo + ' (revisá el nombre y que el token tenga acceso)'); return null; }
    if (!r.ok) throw new Error('GitHub respondió ' + r.status);
    const j = await r.json(); let text = j.content ? b64d(j.content) : '';
    if (!text) { const rr = await ghApi(GHFILE, { headers: { Accept: 'application/vnd.github.raw+json' } }); text = await rr.text(); }
    return { doc: await decDoc(JSON.parse(text), (S().settings.ghPass || '').trim()), ref: j.sha };
  };
  const ghPut = async (doc, sha) => {
    const pass = (S().settings.ghPass || '').trim(); const out = pass ? await encDoc(doc, pass) : doc;
    const body = { message: 'Sincronización ' + new Date().toISOString(), content: b64e(JSON.stringify(out)) }; if (sha) body.sha = sha;
    const r = await ghApi(GHFILE, { method: 'PUT', body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) throw new Error('retry');
    if (!r.ok) throw new Error('GitHub respondió ' + r.status);
  };

  /* ---------- sincronizar ---------- */
  Sync.run = async function (interactive, tries) {
    const prov = provider();
    if (!prov) { setStatus('noid'); return false; }
    if (Sync.busy) { Sync.pending = true; return false; }
    Sync.busy = true; setStatus('busy');
    let again = false;
    try {
      if (prov === 'drive') await getToken(!!interactive);
      Sync.normalize(); Sync.stamp();
      let f = null, remote = null, sha = null;
      if (prov === 'drive') { f = await findFile(); if (f) remote = await download(f.id); }
      else {
        if (!(S().settings.ghPass || '').trim()) { const ri = await fetch('https://api.github.com/repos/' + gh().repo, { headers: { Authorization: 'Bearer ' + gh().token } }); if (ri.ok) { const rj = await ri.json(); if (!rj.private) throw new Error('El repositorio es público: poné una clave de cifrado para que tus datos no queden visibles'); } }
        const g = await ghGet(); if (g) { remote = g.doc; sha = g.ref; }
      }
      const before = JSON.stringify(snap());
      const lx = xread(); const rx = (remote && remote.data && remote.data.extra) || {}; const mx = {};
      XKEYS.forEach((k) => { const a = lx[k], b = rx[k]; if (a && (!b || a.ts >= b.ts)) mx[k] = { v: a.v, ts: a.ts }; else if (b) mx[k] = { v: b.v, ts: b.ts }; });
      const merged = remote && remote.data ? merge(remote.data, snap()) : snap();
      apply(merged); Sync.normalize(); Sync.stamp();
      let xchanged = false; XKEYS.forEach((k) => { if (mx[k] && (!lx[k] || lx[k].v !== mx[k].v)) { try { localStorage.setItem(k, mx[k].v); xchanged = true; } catch (e) { /* noop */ } } });
      const final = snap(); const fsBase = JSON.stringify(final); final.extra = mx; const fs = JSON.stringify(final);
      const doc = { v: 1, savedAt: new Date().toISOString(), data: final };
      const same = remote && remote.data && fs === JSON.stringify(remote.data);
      if (prov === 'drive') { if (!f) await create(doc); else if (!same) await update(f.id, doc); }
      else if (!same) await ghPut(doc, sha);
      saveBase(); { const cur = {}; XKEYS.forEach((k) => { if (mx[k]) cur[k] = { h: djb(mx[k].v), ts: mx[k].ts }; }); xsave(cur); } S().settings.lastSync = Date.now(); Sync._applying = true; Store.save(); Sync._applying = false;
      if ((fsBase !== before || xchanged) && window.App && !document.querySelector('#modal-root .ov')) { try { App.refresh(); } catch (e) { /* noop */ } }
      setStatus('ok'); return true;
    } catch (e) {
      Sync._applying = false;
      if (e && e.message === 'retry' && (tries || 0) < 2) again = true;
      else if (e && e.message === 'auth') setStatus('auth'); else setStatus('err', (e && e.message) || 'Error');
      return false;
    } finally {
      Sync.busy = false;
      if (again) { setTimeout(() => Sync.run(interactive, (tries || 0) + 1), 500); }
      else if (Sync.pending) { Sync.pending = false; clearTimeout(Sync._t); Sync._t = setTimeout(() => Sync.run(false), 1500); }
    }
  };
  Sync.touch = function () {
    if (!provider() || !paired() || Sync._applying) return;
    clearTimeout(Sync._t); Sync._t = setTimeout(() => { if (Sync.dirty()) Sync.run(false); }, 5000);
  };
  Sync.disconnect = function () { Sync.tok = null; try { sessionStorage.removeItem(TOKKEY); localStorage.removeItem(CONSENT); localStorage.removeItem(BASEKEY); } catch (e) { /* noop */ } delete S().settings.lastSync; delete S().settings.ghToken; delete S().settings.ghPass; Store.save(); setStatus(cid() ? 'off' : 'noid'); };

  /* ---------- estado en pantalla ---------- */
  const hhmm = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  function setStatus(s, msg) {
    Sync.status = s; Sync.msg = msg || '';
    const b = document.getElementById('sync-chip'); if (b) {
      const last = S() && S().settings && S().settings.lastSync;
      const txt = { noid: 'Nube: configurar', off: 'Conectar a Google Drive', busy: 'Sincronizando…', ok: 'Sincronizado' + (last ? ' ' + hhmm(last) : ''), auth: 'Nube: tocá para reconectar', err: 'Error de nube (tocá para reintentar)' }[s] || '';
      b.textContent = '☁ ' + txt; b.title = msg || ''; b.dataset.s = s;
    }
    window.dispatchEvent(new CustomEvent('hp-sync', { detail: { s, msg } }));
  }
  Sync.onChip = function () {
    if (Sync.status === 'noid') { if (window.App) App.go('config', { tab: 'nube' }); return; }
    Sync.run(true);
  };
  Sync.init = function () {
    const orig = Store.save; Store.save = function () { orig.apply(this, arguments); if (!Sync._applying) Sync.touch(); };
    const foot = document.querySelector('.side-foot');
    if (foot && !document.getElementById('sync-chip')) { const b = document.createElement('button'); b.className = 'btn sm'; b.id = 'sync-chip'; b.style.cssText = 'margin-top:10px;width:100%'; b.onclick = Sync.onChip; foot.insertBefore(b, foot.querySelector('#qr-app') || null); }
    const pv = provider();
    setStatus(!pv ? 'noid' : pv === 'gh' ? 'ok' : paired() ? (haveToken() ? 'ok' : 'auth') : 'off');
    if (pv && paired()) Sync.run(false);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && provider() && paired()) Sync.run(false); });
    setInterval(() => { if (!document.hidden && provider() && paired()) Sync.run(false); }, 180000);
    setInterval(() => { if (provider() && paired() && !Sync.busy && Sync.dirty()) Sync.run(false); }, 45000);
    document.addEventListener('visibilitychange', () => { if (document.hidden && provider() && paired() && Sync.dirty()) Sync.run(false); });
    // si hay que reconectar, lo intento con el próximo toque (la ventana de Google exige un toque)
    document.addEventListener('pointerup', () => { if (Sync.status === 'auth' && provider() === 'drive' && localStorage.getItem(CONSENT) && Date.now() - Sync._lastAuto > 600000) { Sync._lastAuto = Date.now(); Sync.run(true); } }, true);
  };
})();
