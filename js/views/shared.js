/* Componentes compartidos: diagrama, ficha de ejercicio, formulario, selector, documentos imprimibles */
(function () {
  'use strict';
  const { TAXONOMY, LEVELS, METHODS } = DOM;
  const ORIGIN = { propio: ['Propio', 'gray'], curso: ['Curso CAH', ''], 'ia-original': ['IA · original', 'blue'], 'ia-adaptado': ['IA · adaptado de tu biblioteca', 'blue'], 'ia-basado': ['IA · basado en tus ejemplos', 'blue'] };
  const Shared = {};

  /* ---- Dibujo de diagrama (formato de la Pizarra táctica) ---- */
  Shared.drawDiagram = function (canvas, data, w) {
    const half = !!(data && data.halfOnly), or = (data && data.orientation) || 'right', vert = or === 'up' || or === 'down';
    const W0 = w || 640, Lr = half ? 45.7 : 91.4, Wf = 55, fx0 = half ? 50 : 0, fw = half ? 50 : 100;
    // espacio canonico (largo del campo en horizontal) y espacio final segun la orientacion de la Pizarra
    const cw = vert ? Math.round(W0 * Lr / Wf) : W0, ch = vert ? W0 : Math.round(W0 * Wf / Lr);
    const W = vert ? ch : cw, H = vert ? cw : ch;
    const T = or === 'left' ? [-1, 0, 0, 1, W, 0] : or === 'down' ? [0, 1, 1, 0, 0, 0] : or === 'up' ? [0, -1, -1, 0, W, H] : [1, 0, 0, 1, 0, 0];
    canvas.width = W; canvas.height = H; const c = canvas.getContext('2d');
    const px = (x) => ((x - fx0) / fw) * cw, py = (y) => (y / 100) * ch;
    const m = (x, y) => { const X = px(x), Y = py(y); return [T[0] * X + T[2] * Y + T[4], T[1] * X + T[3] * Y + T[5]]; };
    c.save(); c.setTransform(T[0], T[1], T[2], T[3], T[4], T[5]);
    c.fillStyle = '#2f8f4e'; c.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.035)'; c.fillRect((cw / 12) * i, 0, cw / 12, ch); }
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.strokeRect(2, 2, cw - 4, ch - 4);
    const line = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(px(x1), py(y1)); c.lineTo(px(x2), py(y2)); c.stroke(); };
    line(50, 0, 50, 100); line(75, 0, 75, 100); line(25, 0, 25, 100);
    c.beginPath(); c.arc(px(50), py(50), ch * 0.1, 0, 7); c.stroke();
    [0, 100].forEach((gx) => { const dir = gx === 0 ? 1 : -1; c.beginPath(); c.arc(px(gx), py(50), cw * (half ? 0.27 : 0.135), dir === 1 ? -Math.PI / 2 : Math.PI / 2, dir === 1 ? Math.PI / 2 : -Math.PI * 1.5, false); c.stroke(); });
    c.restore();
    const objs = (data && data.objects) || [];
    const arrow = (o, color, dash) => {
      const [x1, y1] = m(o.x1, o.y1), [x2, y2] = m(o.x2, o.y2); c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 2.6;
      if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
      const a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 11 * Math.cos(a - 0.4), y2 - 11 * Math.sin(a - 0.4)); c.lineTo(x2 - 11 * Math.cos(a + 0.4), y2 - 11 * Math.sin(a + 0.4)); c.closePath(); c.fill(); c.restore();
    };
    objs.filter((o) => o.type === 'arrow' || o.type === 'fleje').forEach((o) => {
      const col = o.color || '#fff';
      if (o.type === 'fleje') { const [x1, y1] = m(o.x1, o.y1), [x2, y2] = m(o.x2, o.y2); c.save(); c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); }
      else arrow(o, col, o.style === 'pass' ? [10, 7] : o.style === 'dribble' ? [3, 5] : null);
    });
    objs.forEach((o) => {
      if (o.type === 'arrow' || o.type === 'fleje' || o.x == null) return; const [x, y] = m(o.x, o.y), r = W0 * 0.017; c.save();
      if (o.type === 'player' || o.type === 'goalie') {
        c.fillStyle = o.color || (o.type === 'goalie' ? '#f1c40f' : '#1d5fb4'); c.beginPath(); c.arc(x, y, r * 1.25, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
        if (o.number != null && o.number !== '') { c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(r * 1.4) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(o.number), x, y + 1); }
      } else if (o.type === 'ball') { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * .6, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 1.5; c.stroke(); }
      else if (o.type === 'text') { c.fillStyle = o.color || '#fff'; c.font = 'bold ' + Math.round(r * 1.5) + 'px sans-serif'; c.textAlign = 'center'; c.fillText(o.text || '', x, y); }
      else if (o.type === 'minigoal') { c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(x - r * 1.5, y - r * .8, r * 3, r * 1.6); }
      else if (o.type === 'ring' || o.type === 'hoop' || o.type === 'fleje-circular') { c.strokeStyle = o.color || '#ff9800'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * 1.1, 0, 7); c.stroke(); }
      else if (o.type === 'pole') { c.fillStyle = o.color || '#ffeb3b'; c.fillRect(x - 2, y - r * 1.4, 4, r * 2.8); }
      else { c.fillStyle = o.color || '#ff8a00'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .9, y + r * .8); c.lineTo(x - r * .9, y + r * .8); c.closePath(); c.fill(); }
      c.restore();
    });
    return canvas;
  };
  /* ---- Animacion de diagramas de la Pizarra (fotogramas clave) ---- */
  Shared._anim = {};
  Shared.hasAnim = (e) => !!(e && !e.video && e.diagram && (e.diagram.keyframes || []).length >= 2);
  Shared.animHTML = function (e) {
    Shared._anim[e.id] = e;
    return `<div class="anim-box"><canvas data-anim="${U.esc(e.id)}" style="width:100%;height:auto;border-radius:10px;display:block"></canvas><div style="display:flex;align-items:center;gap:10px;margin-top:8px;padding:6px 2px;background:#fff;border-radius:8px"><button type="button" class="btn sm" data-animctl>⏸ Pausar</button><span class="small muted" data-animt></span></div></div>`;
  };
  Shared.startAnim = function (cv, e) {
    const d = e.diagram, kfs = (d.keyframes || []).slice().sort((a, b) => a.t - b.t); if (kfs.length < 2) return;
    const maxT = kfs[kfs.length - 1].t, box = cv.parentNode, btn = box.querySelector('[data-animctl]'), lab = box.querySelector('[data-animt]');
    const snapAt = (t) => {
      if (t <= kfs[0].t) return kfs[0].snap; if (t >= maxT) return kfs[kfs.length - 1].snap;
      let a = kfs[0], b = kfs[kfs.length - 1]; for (let i = 0; i < kfs.length - 1; i++) { if (t >= kfs[i].t && t <= kfs[i + 1].t) { a = kfs[i]; b = kfs[i + 1]; break; } }
      const f = (t - a.t) / ((b.t - a.t) || 1), map = {}; a.snap.forEach((q) => { map[q.id] = { from: q }; }); b.snap.forEach((q) => { if (map[q.id]) map[q.id].to = q; else map[q.id] = { to: q }; });
      return Object.keys(map).map((id) => { const m = map[id]; if (m.from && m.to) return { id: +id, x: m.from.x + (m.to.x - m.from.x) * f, y: m.from.y + (m.to.y - m.from.y) * f, rot: (m.from.rot || 0) + ((m.to.rot || 0) - (m.from.rot || 0)) * f }; return m.to || m.from; });
    };
    let t = 0, last = 0, play = true;
    const setBtn = () => { if (btn) btn.textContent = play ? '⏸ Pausar' : '▶ Reproducir'; };
    const toggle = () => { play = !play; setBtn(); }; if (btn) btn.onclick = toggle; cv.onclick = toggle; cv.style.cursor = 'pointer';
    const frame = (ts) => {
      if (!cv.isConnected) return; if (!last) last = ts; const dt = (ts - last) / 1000; last = ts;
      if (play) { t += dt; if (t > maxT + 0.8) t = 0; }
      const tt = Math.min(t, maxT), pos = {}; snapAt(tt).forEach((q) => { pos[q.id] = q; });
      Shared.drawDiagram(cv, Object.assign({}, d, { objects: (d.objects || []).map((o) => (pos[o.id] && o.x != null ? Object.assign({}, o, { x: pos[o.id].x, y: pos[o.id].y }) : o)) }), 720);
      if (lab) lab.textContent = tt.toFixed(1) + ' / ' + maxT + ' s';
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  Shared.startAnims = function (root) {
    (root || document).querySelectorAll('canvas[data-anim]:not([data-on])').forEach((cv) => { cv.setAttribute('data-on', '1'); const e = Shared._anim[cv.getAttribute('data-anim')]; if (e) Shared.startAnim(cv, e); });
  };
  try { new MutationObserver(() => Shared.startAnims(document)).observe(document.documentElement, { childList: true, subtree: true }); } catch (err) { /* noop */ }
  Shared.figure = function (ex, small) {
    if (ex.image) return `<img src="${ex.image}" alt="Esquema del ejercicio">`;
    if (ex.diagram) { const cv = document.createElement('canvas'); Shared.drawDiagram(cv, ex.diagram, small ? 480 : 720); return `<img src="${cv.toDataURL('image/png')}" alt="Diagrama">`; }
    return '';
  };
  Shared.figureDataURL = (ex) => { if (ex.image) return ex.image; if (ex.diagram) { const cv = document.createElement('canvas'); Shared.drawDiagram(cv, ex.diagram, 720); return cv.toDataURL('image/png'); } return ''; };
  Shared.originChip = (o) => { const x = ORIGIN[o || 'propio'] || ORIGIN.propio; return `<span class="chip ${x[1]} origin">${x[0]}</span>`; };
  Shared.typeLabel = (t) => (TAXONOMY[t] || {}).label || '';

  /* ---- Ficha de ejercicio ---- */
  const sec = (t, v, list, ordered) => { if (!v || (Array.isArray(v) && !v.length)) return ''; const body = Array.isArray(v) ? `<${ordered ? 'ol' : 'ul'}>${v.map((x) => `<li>${U.esc(x)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>` : `<p class="pre">${U.esc(v)}</p>`; return `<div class="detail-sec"><h4>${t}</h4>${body}</div>`; };
  Shared.exerciseHTML = function (e) {
    const fig = Shared.figure(e);
    const vid = e.video ? `<div class="fig"><video controls preload="metadata" playsinline poster="${U.esc(e.image || '')}" src="${U.esc(e.video)}" style="width:100%;max-height:440px;background:#000;border-radius:10px"></video></div>` : '';
    return `${vid || (Shared.hasAnim(e) ? `<div class="fig">${Shared.animHTML(e)}</div>` : fig ? `<div class="fig">${fig}</div>` : '')}
    <div class="ex-meta" style="margin-top:12px">${Shared.originChip(e.origin)}<span class="chip">${Shared.typeLabel(e.type)}${e.subtype ? ' · ' + U.esc(e.subtype) : ''}</span>${e.level ? `<span class="chip gray">${U.esc(e.level)}</span>` : ''}${e.duration ? `<span class="chip gray">${e.duration} min</span>` : ''}${e.players ? `<span class="chip gray">${U.esc(e.players)} jugadores</span>` : ''}${e.method ? `<span class="chip blue">${U.esc(e.method)}</span>` : ''}${(e.categoryIds || []).map(UI.catChip).join(' ')}</div>
    ${sec('Objetivo principal', e.objective)}${sec('Objetivos secundarios', e.secondary)}${sec('Descripción', e.description)}${sec('Paso a paso', e.steps, 1, true)}${sec('Organización', e.organization)}
    ${sec('Materiales', e.materials)}${sec('Espacio', e.space)}${sec('Aspectos técnicos', e.technical)}${sec('Aspectos tácticos', e.tactical)}${sec('Variantes y progresiones', e.variants)}${sec('Errores frecuentes', e.errors)}${sec('Indicaciones del entrenador', e.cues)}${sec('Notas', e.notes)}
    ${e.source ? sec('Fuente', e.source) : ''}`;
  };
  Shared.exercisePrint = function (list) {
    const html = list.map((e) => { const f = Shared.figureDataURL(e); return `<div style="break-after:page">${Print.wrap(e.name, Shared.typeLabel(e.type) + (e.subtype ? ' · ' + e.subtype : ''), `<div class="kv"><div><small>Duración</small>${e.duration || '—'} min</div><div><small>Jugadores</small>${U.esc(e.players || '—')}</div><div><small>Nivel</small>${U.esc(e.level || '—')}</div><div><small>Espacio</small>${U.esc(e.space || '—')}</div></div>${f ? `<img src="${f}">` : ''}${Shared.exerciseHTML(Object.assign({}, e, { image: '', diagram: null }))}`)}</div>`; }).join('');
    return html;
  };

  /* ---- Formulario de ejercicio ---- */
  Shared.exerciseForm = function (ex, onSaved) {
    const isNew = !ex || !ex.id; const e = Object.assign({ type: 'tecnico', level: 'Intermedio', materials: [], steps: [], categoryIds: [], tags: [], origin: 'propio' }, ex || {});
    const draft = { image: e.image || '', diagram: e.diagram || null };
    const t = (k) => TAXONOMY[k].sub;
    const html = `<div class="fg">
      <div class="full"><label class="f">Nombre *</label><input type="text" id="f-name" value="${U.esc(e.name || '')}"></div>
      <div><label class="f">Tipo *</label><select id="f-type">${Object.entries(TAXONOMY).map(([k, v]) => `<option value="${k}" ${k === e.type ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
      <div><label class="f">Subtipo</label><select id="f-sub"></select></div>
      <div><label class="f">Nivel</label><select id="f-level">${UI.opts(LEVELS, e.level)}</select></div>
      <div><label class="f">Método (modelo del curso)</label><select id="f-method">${UI.opts(METHODS, e.method, '— sin definir —')}</select></div>
      <div><label class="f">Duración (min)</label><input type="number" id="f-dur" min="1" value="${e.duration || ''}"></div>
      <div><label class="f">N.º de jugadores</label><input type="text" id="f-players" value="${U.esc(e.players || '')}" placeholder="ej. 12 o 8-16"></div>
      <div class="full"><label class="f">Categorías recomendadas</label><div class="checks">${Store.state.categories.map((c) => `<label><input type="checkbox" name="f-cat" value="${c.id}" ${(e.categoryIds || []).includes(c.id) ? 'checked' : ''}>${U.esc(c.name)}</label>`).join('') || '<span class="faint small">Todavía no creaste categorías (sección Categorías).</span>'}</div></div>
      <div class="full"><label class="f">Objetivo principal</label><input type="text" id="f-obj" value="${U.esc(e.objective || '')}"></div>
      <div class="full"><label class="f">Objetivos secundarios</label><input type="text" id="f-sec" value="${U.esc(e.secondary || '')}"></div>
      <div class="full"><label class="f">Descripción</label><textarea id="f-desc">${U.esc(e.description || '')}</textarea></div>
      <div class="full"><label class="f">Paso a paso (una línea por paso)</label><textarea id="f-steps">${U.esc((e.steps || []).join('\n'))}</textarea></div>
      <div class="full"><label class="f">Organización</label><textarea id="f-org">${U.esc(e.organization || '')}</textarea></div>
      <div><label class="f">Materiales (separados por coma)</label><input type="text" id="f-mat" value="${U.esc((e.materials || []).join(', '))}"></div>
      <div><label class="f">Dimensiones del espacio</label><input type="text" id="f-space" value="${U.esc(e.space || '')}" placeholder="ej. 20 x 15 m"></div>
      <div class="full"><label class="f">Aspectos técnicos</label><textarea id="f-tec">${U.esc(e.technical || '')}</textarea></div>
      <div class="full"><label class="f">Aspectos tácticos</label><textarea id="f-tac">${U.esc(e.tactical || '')}</textarea></div>
      <div class="full"><label class="f">Variantes y progresiones</label><textarea id="f-var">${U.esc(e.variants || '')}</textarea></div>
      <div class="full"><label class="f">Errores frecuentes</label><textarea id="f-err">${U.esc(e.errors || '')}</textarea></div>
      <div class="full"><label class="f">Indicaciones del entrenador</label><textarea id="f-cues">${U.esc(e.cues || '')}</textarea></div>
      <div class="full"><label class="f">Notas personales</label><textarea id="f-notes">${U.esc(e.notes || '')}</textarea></div>
      <div class="full"><label class="f">Etiquetas (separadas por coma)</label><input type="text" id="f-tags" value="${U.esc((e.tags || []).join(', '))}"></div>
      <div class="full"><label class="f">Imagen o esquema</label>
        <div class="row"><input type="file" id="f-img" accept="image/*" style="max-width:260px"><button class="btn ghost sm" id="f-board">${UI.icon('board', 15)} ${draft.diagram ? 'Editar' : 'Dibujar'} en la Pizarra táctica</button><button class="btn danger sm" id="f-clr">Quitar imagen/diagrama</button></div>
        <div id="f-prev" class="fig" style="margin-top:8px;max-width:420px"></div></div></div>`;
    const ctx = UI.modal({
      title: isNew ? 'Nuevo ejercicio' : 'Editar ejercicio', html, wide: true,
      actions: [{ label: 'Cancelar', cls: 'ghost' }, { label: 'Guardar ejercicio', onClick: (c) => save(c) }],
      onOpen: (c) => {
        const q = (s) => c.el.querySelector(s);
        const fillSub = () => { q('#f-sub').innerHTML = UI.opts(t(q('#f-type').value), e.subtype, '— sin definir —'); };
        fillSub(); q('#f-type').onchange = () => { e.subtype = ''; fillSub(); };
        const prev = () => { const h = Shared.figure(draft); q('#f-prev').innerHTML = h; q('#f-prev').style.display = h ? 'block' : 'none'; }; prev();
        q('#f-img').onchange = async (ev) => { const f = ev.target.files[0]; if (!f) return; draft.image = await U.resizeImage(await U.readDataURL(f), 1000); prev(); };
        q('#f-clr').onclick = () => { draft.image = ''; draft.diagram = null; prev(); };
        q('#f-board').onclick = async () => { const saved = await save(c, true); if (saved) { App.pizarraCtx = { exId: saved.id }; c.close(); App.go('pizarra'); } };
      },
    });
    async function save(c, silent) {
      const q = (s) => c.el.querySelector(s); const name = q('#f-name').value.trim();
      if (!name) { UI.toast('El ejercicio necesita un nombre.', 'err'); q('#f-name').focus(); return false; }
      const data = {
        name, type: q('#f-type').value, subtype: q('#f-sub').value, level: q('#f-level').value, method: q('#f-method').value, duration: Number(q('#f-dur').value) || 0, players: q('#f-players').value.trim(),
        categoryIds: [...c.el.querySelectorAll('[name=f-cat]:checked')].map((i) => i.value), objective: q('#f-obj').value.trim(), secondary: q('#f-sec').value.trim(), description: q('#f-desc').value.trim(),
        steps: U.lines(q('#f-steps').value), organization: q('#f-org').value.trim(), materials: U.csv(q('#f-mat').value), space: q('#f-space').value.trim(), technical: q('#f-tec').value.trim(), tactical: q('#f-tac').value.trim(),
        variants: q('#f-var').value.trim(), errors: q('#f-err').value.trim(), cues: q('#f-cues').value.trim(), notes: q('#f-notes').value.trim(), tags: U.csv(q('#f-tags').value), image: draft.image, diagram: draft.diagram,
      };
      let out;
      if (e.id) { out = Store.update('exercises', e.id, data); } else { out = Store.add('exercises', Object.assign({ fav: false, origin: e.origin || 'propio', refs: e.refs || [] }, data)); e.id = out.id; Store.log('Nuevo ejercicio: ' + name); }
      if (!silent) { UI.toast('Ejercicio guardado'); if (onSaved) onSaved(out); }
      return out;
    }
    return ctx;
  };

  /* ---- Selector de ejercicios de la biblioteca ---- */
  Shared.pickExercise = function (cb, opts) {
    const all = Store.state.exercises;
    if (!all.length) { UI.modal({ title: 'Biblioteca vacía', html: UI.empty('book', 'Todavía no hay ejercicios', 'Creá o generá ejercicios para poder agregarlos a la sesión.', ''), actions: [{ label: 'Ir a la biblioteca', onClick: () => App.go('biblioteca') }, { label: 'Cerrar', cls: 'ghost' }] }); return; }
    const ctx = UI.modal({
      title: 'Elegir ejercicio de la biblioteca', wide: true,
      html: `<div class="filters"><div class="grow"><input type="search" id="pk-q" placeholder="Buscar…"></div><div><select id="pk-t">${UI.opts(Object.entries(TAXONOMY).map(([k, v]) => ({ value: k, label: v.label })), '', 'Todos los tipos')}</select></div></div><div id="pk-list"></div>`,
      actions: [{ label: 'Cerrar', cls: 'ghost' }],
      onOpen: (c) => {
        const q = (s) => c.el.querySelector(s); const draw = () => {
          const s = U.norm(q('#pk-q').value), t = q('#pk-t').value;
          const L = all.filter((e) => (!t || e.type === t) && (!s || U.norm([e.name, e.objective, e.subtype, (e.tags || []).join(' ')].join(' ')).includes(s)));
          q('#pk-list').innerHTML = L.map((e) => {
            const th = e.image || (e.diagram ? Shared.figureDataURL(e) : '');
            const thumb = th ? `<div class="pk-th" data-pv="${e.id}" title="Vista previa"><img loading="lazy" src="${U.esc(th)}" alt="">${e.video ? `<span class="pk-play">${UI.icon('play', 14)}</span>` : ''}</div>` : '';
            return `<div class="pk-row" data-id="${e.id}"><div class="list-item click" data-id="${e.id}">${thumb}<div style="flex:1;min-width:0"><b>${U.esc(e.name)}</b><div class="small muted">${Shared.typeLabel(e.type)}${e.subtype ? ' · ' + U.esc(e.subtype) : ''} · ${e.duration || '?'} min · ${U.esc(e.players || '?')} jug.</div></div><button class="btn ghost sm" data-pv="${e.id}">${UI.icon(e.video ? 'play' : 'eye', 14)} ${e.video ? 'Ver video' : 'Vista previa'}</button><button class="btn sm" data-add="${e.id}">${UI.icon('plus', 14)} Agregar</button></div><div class="pk-prev" hidden></div></div>`;
          }).join('') || '<p class="muted">Sin resultados.</p>';
        };
        draw(); q('#pk-q').oninput = draw; q('#pk-t').onchange = draw; q('#pk-q').focus();
        const stopPrev = () => { c.el.querySelectorAll('.pk-prev video').forEach((v) => { try { v.pause(); } catch (err) { /* nada */ } }); };
        const togglePrev = (id) => {
          const row = c.el.querySelector(`.pk-row[data-id="${id}"]`); if (!row) return; const box = row.querySelector('.pk-prev'); const open = !box.hidden;
          stopPrev(); c.el.querySelectorAll('.pk-prev').forEach((x) => { x.hidden = true; x.innerHTML = ''; });
          if (open) return; const e = Store.get('exercises', id); const f = Shared.figureDataURL(e);
          const media = e.video ? `<video controls autoplay muted playsinline preload="auto" poster="${U.esc(e.image || '')}" src="${U.esc(e.video)}"></video>` : (f ? `<img src="${U.esc(f)}" alt="">` : '<p class="muted small">Este ejercicio no tiene video ni diagrama.</p>');
          box.innerHTML = `${media}<div class="pk-info">${e.objective ? `<div><b>Objetivo:</b> ${U.esc(e.objective)}</div>` : ''}${e.materials && e.materials.length ? `<div><b>Materiales:</b> ${e.materials.map(U.esc).join(', ')}</div>` : ''}<button class="btn sm" data-add="${e.id}">${UI.icon('plus', 14)} Agregar a la sesión</button></div>`;
          box.hidden = false; row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        };
        q('#pk-list').onclick = (ev) => {
          const pv = ev.target.closest('[data-pv]'); if (pv) { ev.stopPropagation(); togglePrev(pv.dataset.pv); return; }
          const ad = ev.target.closest('[data-add]'); const r = ev.target.closest('.list-item'); const id = ad ? ad.dataset.add : (r && r.dataset.id); if (!id) return;
          stopPrev(); cb(Store.get('exercises', id)); UI.toast('Agregado'); if (!(opts && opts.multi)) c.close();
        };
      },
    });
  };

  /* ---- Documento imprimible de sesión ---- */
  Shared.baseUrl = function () {
    const d = 'https://roccoclaude1-max.github.io/hockey-planner';
    const u = String((Store.state.settings && Store.state.settings.baseUrl) || '').trim().replace(/\/+$/, '');
    return /^https:\/\/[^\s/]+\.[^\s/]+/i.test(u) && !/localhost|127\.|192\.168\.|\.local\b/i.test(u) ? u : d;
  };
  Shared.appLink = function (hash) { const i = hash.indexOf('?'); const go = i < 0 ? hash : hash.slice(0, i); const p = i < 0 ? '' : hash.slice(i + 1); return Shared.baseUrl() + '/?v=' + Date.now().toString(36) + '&go=' + encodeURIComponent(go) + (p ? '&p=' + encodeURIComponent(p) : ''); };
  Shared.exerciseQr = function (e, px) {
    if (!e) return { qr: '', cap: '' };
    const link = Shared.videoLink(e); let qr = link ? Shared.qrSvg(link, px || 104) : ''; let cap = 'Escaneá para ver el video';
    if (!qr && e.id) { const base = Shared.baseUrl(); qr = Shared.qrSvg(base + '/#biblioteca?open=' + encodeURIComponent(e.sourceId || e.id), px || 104); cap = 'Escaneá para ver la consigna del ejercicio'; }
    return { qr, cap };
  };
  Shared.sessionPrint = function (s) {
    const blocks = (s.blocks || []).map((b) => {
      const items = (b.items || []).map((it) => {
        const e = it.exerciseId ? Store.get('exercises', it.exerciseId) : null; const f = e ? Shared.figureDataURL(e) : '';
        const q = Shared.exerciseQr(e, 92); const qbox = q.qr ? `<div style="float:right;margin:0 0 6px 12px;text-align:center;width:104px;font-size:8.5px;line-height:1.15;color:#444">${q.qr}<div>${q.cap}</div></div>` : '';
        return `<div style="margin:6px 0;break-inside:avoid;overflow:hidden">${qbox}<b>${U.esc(it.name || (e && e.name) || 'Ejercicio')}</b> · ${it.duration || 0} min${e && e.players ? ' · ' + U.esc(e.players) + ' jug.' : ''}${e && e.objective ? `<div>Objetivo: ${U.esc(e.objective)}</div>` : ''}${e && e.organization ? `<div>Organización: ${U.esc(e.organization)}</div>` : ''}${e && e.steps && e.steps.length ? `<ol>${e.steps.map((x) => `<li>${U.esc(x)}</li>`).join('')}</ol>` : e && e.description ? `<div>${U.esc(e.description)}</div>` : ''}${e && e.cues ? `<div><i>Indicaciones:</i> ${U.esc(e.cues)}</div>` : ''}${it.notes ? `<div><i>Nota:</i> ${U.esc(it.notes)}</div>` : ''}${f ? `<img src="${f}" style="max-height:170px">` : ''}</div>`;
      }).join('');
      return `<div class="pb"><h3><span>${U.esc(b.name)}</span><span>${U.sum((b.items || []).map((i) => i.duration))} min</span></h3>${items || '<i>Sin ejercicios</i>'}</div>`;
    }).join('');
    const mats = U.uniq((s.blocks || []).flatMap((b) => (b.items || []).flatMap((it) => { const e = it.exerciseId ? Store.get('exercises', it.exerciseId) : null; return e ? e.materials || [] : []; })).concat(U.csv(s.materials)));
    return Print.wrap(s.name, `${U.fmtDateLong(s.date)} · ${UI.catName(s.categoryId) || 'Sin categoría'}`,
      `<div class="kv"><div><small>Duración total</small>${s.totalDuration || U.sum((s.blocks || []).flatMap((b) => (b.items || []).map((i) => i.duration)))} min</div><div><small>Categoría</small>${U.esc(UI.catName(s.categoryId) || '—')}</div><div><small>Fecha</small>${U.fmtDate(s.date)}</div><div><small>Estado</small>${s.status === 'realizado' ? 'Realizada' : 'Planificada'}</div></div>
      ${s.generalObjective ? `<h2>Objetivo general</h2><p>${U.esc(s.generalObjective)}</p>` : ''}${s.specificObjectives ? `<h2>Objetivos específicos</h2><p class="pre">${U.esc(s.specificObjectives)}</p>` : ''}
      <h2>Desarrollo de la sesión</h2>${blocks || '<i>Sin bloques</i>'}${mats.length ? `<h2>Materiales</h2><p>${mats.map(U.esc).join(' · ')}</p>` : ''}${s.observations ? `<h2>Observaciones</h2><p class="pre">${U.esc(s.observations)}</p>` : ''}`);
  };
  /* ---- Planilla del día (imprimible, con QR al video) ---- */
  Shared.videoLink = function (e) {
    if (!e) return '';
    if (e.videoUrl) return e.videoUrl;
    const base = Shared.baseUrl();
    if (e.video && base) return base + '/' + e.video;
    const m = String(e.source || '').match(/https?:\/\/(?:www\.)?instagram\.com\/\S+/); if (m) return m[0];
    return '';
  };
  Shared.qrSvg = function (text, px) {
    if (!text || typeof qrcode !== 'function') return '';
    try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 3, margin: 6, scalable: true }).replace('<svg', `<svg width="${Math.round((px || 96) * 1.12)}" height="${Math.round((px || 96) * 1.12)}"`); } catch (err) { return ''; }
  };
  const dsec = (t, v, ordered) => { if (!v || (Array.isArray(v) && !v.length)) return ''; const body = Array.isArray(v) ? `<${ordered ? 'ol' : 'ul'}>${v.map((x) => `<li>${U.esc(x)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>` : `<div class="pre">${U.esc(v)}</div>`; return `<div class="dx-s${Array.isArray(v) ? '' : ' inl'}"><h4>${t}</h4>${body}</div>`; };
  Shared.attendanceQr = function (s) {
    const base = Shared.baseUrl();
    const url = Shared.appLink('asistencia?tab=asistencia&fecha=' + encodeURIComponent(s.date || '') + (s.categoryId ? '&cat=' + encodeURIComponent(s.categoryId) : ''));
    const qr = Shared.qrSvg(url, 96); if (!qr) return '';
    return `<div style="display:flex;align-items:center;gap:12px;margin-top:12px;break-inside:avoid;border:1px solid #b9c9bf;border-radius:10px;padding:8px 12px">${qr}<div><b>Tomar asistencia</b><div style="color:#4a5d52;font-size:11px">Escaneá este QR para abrir la asistencia de esta clase${s.date ? ' (' + U.fmtDate(s.date) + ')' : ''}.</div></div></div>`;
  };
  Shared.dayPrint = function (s) {
    const set = Store.state.settings; let n = 0, tot = 0;
    const sheets = (s.blocks || []).map((b) => (b.items || []).map((it) => {
      const e = it.exerciseId ? Store.get('exercises', it.exerciseId) : null; n++; tot += Number(it.duration) || 0;
      const f = e ? Shared.figureDataURL(e) : ''; const link = e ? Shared.videoLink(e) : ''; let qr = link ? Shared.qrSvg(link, 104) : ''; let qcap = 'Escaneá para ver el video';
      if (e && !qr && e.id) { qr = Shared.qrSvg(Shared.appLink('biblioteca?open=' + encodeURIComponent(e.sourceId || e.id)), 104); qcap = 'Escaneá para ver la consigna del ejercicio'; }
      const name = it.name || (e && e.name) || 'Ejercicio';
      const meta = e ? [Shared.typeLabel(e.type) + (e.subtype ? ' · ' + e.subtype : ''), e.level, e.method].filter(Boolean).map(U.esc).join(' · ') : 'Ejercicio libre';
      const media = (f || qr) ? `<div class="dx-media">${f ? `<img src="${f}">` : ''}${qr ? `<div class="dx-qr">${qr}<small>${qcap}</small></div>` : ''}</div>` : '';
      const data = e ? `${dsec('Objetivo', e.objective)}${dsec('Objetivos secundarios', e.secondary)}${dsec('Descripción', e.description)}${dsec('Paso a paso', e.steps, true)}${dsec('Organización', e.organization)}${dsec('Materiales', e.materials)}${dsec('Espacio', e.space)}${dsec('Aspectos técnicos', e.technical)}${dsec('Aspectos tácticos', e.tactical)}${dsec('Variantes y progresiones', e.variants)}${dsec('Errores frecuentes', e.errors)}${dsec('Indicaciones del entrenador', e.cues)}` : '';
      return `<div class="dx"><div class="dx-h"><span class="dx-n">${n}</span><div class="dx-t"><b>${U.esc(name)}</b><small>${b.name ? U.esc(b.name) + ' · ' : ''}${meta}</small></div><div class="dx-k"><span><small>Duración</small>${it.duration || (e && e.duration) || '—'} min</span><span><small>Jugadores</small>${U.esc((e && e.players) || '—')}</span></div></div>${media}<div class="dx-d">${data}${it.notes ? dsec('Nota para hoy', it.notes) : ''}</div><div class="dx-r"><small>Cómo salió:</small><i></i></div></div>`;
    }).join('')).join('');
    const mats = U.uniq((s.blocks || []).flatMap((b) => (b.items || []).flatMap((it) => { const e = it.exerciseId ? Store.get('exercises', it.exerciseId) : null; return e ? e.materials || [] : []; })).concat(U.csv(s.materials)));
    const resumen = (s.blocks || []).map((b) => `<tr><td>${U.esc(b.name)}</td><td>${(b.items || []).map((i) => U.esc(i.name || ((i.exerciseId && (Store.get('exercises', i.exerciseId) || {}).name) || ''))).join(' · ') || '—'}</td><td style="text-align:right;white-space:nowrap">${U.sum((b.items || []).map((i) => i.duration))} min</td></tr>`).join('');
    return Print.wrap(s.name, `${U.fmtDateLong(s.date)} · ${UI.catName(s.categoryId) || 'Sin categoría'}`,
      `<div class="kv" style="grid-template-columns:repeat(3,1fr)"><div><small>Duración</small>${s.totalDuration || tot} min</div><div><small>Categoría</small>${U.esc(UI.catName(s.categoryId) || '—')}</div><div><small>Asistencia</small>____ / ____</div></div>
      ${s.generalObjective ? `<h2>Objetivo del día</h2><p>${U.esc(s.generalObjective)}</p>` : ''}
      <h2>Resumen</h2><table><thead><tr><th>Bloque</th><th>Ejercicios</th><th></th></tr></thead><tbody>${resumen || '<tr><td colspan="3">Sin bloques</td></tr>'}</tbody></table>
      ${mats.length ? `<h2>Materiales a llevar</h2><p>${mats.map((m) => '☐ ' + U.esc(m)).join(' &nbsp; ')}</p>` : ''}
      <h2>Ejercicios</h2>${sheets || '<i>Sin ejercicios</i>'}${s.observations ? `<h2>Observaciones</h2><p class="pre">${U.esc(s.observations)}</p>` : ''}<div style="break-inside:avoid;page-break-inside:avoid"><h2>Notas del entrenamiento</h2><div class="dx-lines"><div></div><div></div><div></div><div></div></div></div>${Shared.attendanceQr(s)}`);
  };
  Shared.attachCourseImages = function () {
    const by = {}; (window.EJERCICIOS_CURSO || []).forEach((x) => { by[x.sourceId] = x; }); let n = 0;
    Store.state.exercises.forEach((e) => { const x = e.sourceId && by[e.sourceId]; if (x && !e.image) { e.image = x.image; n++; } });
    if (n) Store.save(); return n;
  };
  Shared.fixVideoExt = function () {
    let n = 0; (Store.state.exercises || []).forEach((e) => { if (e.video && /^videos\/(03|20|31)\.mov$/i.test(e.video)) { e.video = e.video.replace(/\.mov$/i, '.mp4'); n++; } });
    if (n) Store.save();
    return n;
  };
  Shared.dedupeExercises = function () {
    const ex = Store.state.exercises || []; const groups = {};
    ex.forEach((e) => { if (e.sourceId) (groups[e.sourceId] = groups[e.sourceId] || []).push(e); });
    const remap = {}; const drop = new Set();
    Object.keys(groups).forEach((k) => {
      const g = groups[k]; if (g.length < 2) return;
      g.sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || (a.created || 0) - (b.created || 0));
      for (let i = 1; i < g.length; i++) { remap[g[i].id] = g[0].id; drop.add(g[i].id); if (g[i].fav) g[0].fav = true; }
    });
    if (!drop.size) return 0;
    Store.state.exercises = ex.filter((e) => !drop.has(e.id));
    const fix = (o) => { if (!o || typeof o !== 'object') return; Object.keys(o).forEach((k) => { const v = o[k]; if (typeof v === 'string') { if (remap[v] && k !== 'id') o[k] = remap[v]; } else fix(v); }); };
    ['sessions', 'events', 'weekPlans', 'notes', 'reminders'].forEach((k) => fix(Store.state[k]));
    Store.save(); return drop.size;
  };
  Shared.importExtras = function () {
    const done = Store.state.settings.extrasImportados = Store.state.settings.extrasImportados || []; let n = 0;
    (window.EJERCICIOS_EXTRA || []).concat(window.EJERCICIOS_VIDEOS || []).concat(window.EJERCICIOS_INSTAGRAM || []).concat(window.EJERCICIOS_CURSO_DRIVE || []).concat(window.EJERCICIOS_PROPIOS || []).forEach((x) => { if (done.indexOf(x.sourceId) >= 0) return; if (x.adoptar) { const m = Store.state.exercises.find((q) => !q.sourceId && q.name === x.name); if (m) { m.sourceId = x.sourceId; done.push(x.sourceId); return; } } Store.state.exercises.push(Object.assign({}, JSON.parse(JSON.stringify(x)), { id: U.uid('e'), created: Date.now(), updated: Date.now() })); done.push(x.sourceId); n++; });
    if (n) { Store.save(); Store.log('Se agregaron ' + n + ' ejercicio(s) creados con la Pizarra'); } return n;
  };
  Shared.seedPropios = function () {
    const D = window.DATOS_PROPIOS; if (!D) return 0;
    const st = Store.state, seen = st.settings.propiosCargados = st.settings.propiosCargados || []; let n = 0;
    const catMap = {};
    (D.categories || []).forEach((c) => { const m = st.categories.find((q) => q.id === c.id || q.name === c.name); if (m) { catMap[c.id] = m.id; return; } if (seen.indexOf(c.id) >= 0) return; st.categories.push(JSON.parse(JSON.stringify(c))); catMap[c.id] = c.id; seen.push(c.id); n++; });
    (D.exercises || []).forEach((x) => { if (seen.indexOf(x.id) >= 0) return; seen.push(x.id); if (st.exercises.some((q) => q.id === x.id)) return; st.exercises.push(JSON.parse(JSON.stringify(x))); n++; });
    (D.sessions || []).forEach((x) => { if (seen.indexOf(x.id) >= 0) return; seen.push(x.id); if (st.sessions.some((q) => q.id === x.id)) return; const c = JSON.parse(JSON.stringify(x)); if (catMap[c.categoryId]) c.categoryId = catMap[c.categoryId]; st.sessions.push(c); n++; });
    if (n) Store.save(); return n;
  };
  Shared.importCourse = function () {
    const list = window.EJERCICIOS_CURSO || []; const have = new Set(Store.state.exercises.map((e) => e.sourceId).filter(Boolean)); let n = 0;
    list.forEach((x) => { if (have.has(x.sourceId)) return; Store.state.exercises.push(Object.assign({}, JSON.parse(JSON.stringify(x)), { id: U.uid('e'), created: Date.now(), updated: Date.now() })); n++; });
    Shared.attachCourseImages(); Store.state.settings.cursoImportado = true; Store.save(); if (n) Store.log('Importados ' + n + ' ejercicios del curso'); return n;
  };
  Shared.sessionDuration = (s) => U.sum((s.blocks || []).flatMap((b) => (b.items || []).map((i) => i.duration)));
  Shared.sessionExerciseIds = (s) => (s.blocks || []).flatMap((b) => (b.items || []).map((i) => i.exerciseId).filter(Boolean));

  window.Shared = Shared;
})();
