/* Asistencia y armado de equipos por posición */
(function () {
  'use strict';
  const POS = [['ARQ', 'Arquera/o'], ['DEF', 'Defensa'], ['VOL', 'Volante'], ['DEL', 'Delantera/o']];
  const POSL = { ARQ: 'Arquera/o', DEF: 'Defensa', VOL: 'Volante', DEL: 'Delantera/o', SIN: 'Sin posición' };
  const ORDER = ['ARQ', 'DEF', 'VOL', 'DEL', 'SIN'];
  const STATUS = [['p', 'Presente', 'P'], ['t', 'Tarde', 'T'], ['j', 'Justificó', 'J'], ['a', 'Ausente', 'A']];
  const TEAMS = [['Rojo', '#dc2626'], ['Azul', '#1d5fb4'], ['Verde', '#15803d'], ['Amarillo', '#ca8a04']];
  let tab = 'asistencia', catId = null, date = null;

  const S = () => Store.state;
  const players = () => S().players.filter((p) => (p.categoryId || '') === catId).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const primary = (p) => (p.positions && p.positions[0]) || 'SIN';
  function ensureCat() {
    const cs = S().categories;
    if (catId === null || (catId && !cs.some((c) => c.id === catId))) catId = cs.length ? cs[0].id : '';
    if (!date) date = U.todayISO();
  }
  function record(create) {
    let r = S().attendance.find((x) => x.date === date && (x.categoryId || '') === catId);
    if (!r && create) { r = { id: U.uid('a'), date, categoryId: catId, marks: {} }; S().attendance.push(r); }
    return r;
  }
  const present = (r) => (r ? Object.keys(r.marks).filter((k) => r.marks[k] === 'p' || r.marks[k] === 't') : []);

  /* ---------- formularios ---------- */
  function playerForm(p) {
    const e = Object.assign({ name: '', number: '', positions: [], level: 3 }, p || {});
    const main = e.positions[0] || '';
    UI.modal({
      title: p ? 'Editar jugador/a' : 'Nuevo jugador/a',
      html: `<div class="fg"><div class="full"><label class="f">Nombre *</label><input type="text" id="pl-n" value="${U.esc(e.name)}"></div>
      <div><label class="f">Número (opcional)</label><input type="text" id="pl-nu" value="${U.esc(e.number)}"></div>
      <div><label class="f">Nivel (1 a 5)</label><select id="pl-l">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === Number(e.level) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div><label class="f">Posición principal</label><select id="pl-p"><option value="">— sin definir —</option>${POS.map((x) => `<option value="${x[0]}" ${x[0] === main ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></div>
      <div class="full"><label class="f">También puede jugar de</label><div class="checks">${POS.map((x) => `<label><input type="checkbox" class="pl-o" value="${x[0]}" ${e.positions.slice(1).includes(x[0]) ? 'checked' : ''}> ${x[1]}</label>`).join('')}</div></div></div>`,
      actions: [{ label: 'Cancelar', cls: 'ghost' }, {
        label: 'Guardar', onClick: (m) => {
          const g = (x) => m.el.querySelector(x).value; const n = g('#pl-n').trim();
          if (!n) { UI.toast('Poné un nombre', 'err'); return false; }
          const mainP = g('#pl-p'); const others = [...m.el.querySelectorAll('.pl-o:checked')].map((x) => x.value).filter((x) => x !== mainP);
          const d = { name: n, number: g('#pl-nu').trim(), level: Number(g('#pl-l')) || 3, positions: (mainP ? [mainP] : []).concat(others) };
          if (p) Store.update('players', p.id, d); else Store.add('players', Object.assign({ categoryId: catId }, d));
          App.refresh();
        },
      }],
    });
  }
  function bulkForm() {
    UI.modal({
      title: 'Cargar lista de jugadores/as',
      html: `<p class="muted small">Una persona por línea. Podés indicar la posición al final con un guion: <b>Sofía Pérez - ARQ</b>. Posiciones: ARQ, DEF, VOL, DEL.</p><textarea id="bk" style="min-height:220px" placeholder="Sofía Pérez - ARQ\nLucía Gómez - DEF\nMartina López"></textarea>`,
      actions: [{ label: 'Cancelar', cls: 'ghost' }, {
        label: 'Agregar', onClick: (m) => {
          const lines = m.el.querySelector('#bk').value.split('\n').map((x) => x.trim()).filter(Boolean); let n = 0;
          lines.forEach((ln) => {
            const mm = ln.match(/^(.*?)\s*[-–—]\s*(ARQ|DEF|VOL|DEL)\s*$/i); const name = (mm ? mm[1] : ln).trim(); if (!name) return;
            if (S().players.some((p) => (p.categoryId || '') === catId && U.norm(p.name) === U.norm(name))) return;
            Store.add('players', { categoryId: catId, name, number: '', level: 3, positions: mm ? [mm[2].toUpperCase()] : [] }); n++;
          });
          UI.toast(n + ' agregados'); App.refresh();
        },
      }],
    });
  }

  /* ---------- equipos ---------- */
  function build(ids, nTeams, mode) {
    const pl = ids.map((i) => Store.get('players', i)).filter(Boolean);
    const teams = Array.from({ length: nTeams }, (_, i) => ({ name: TEAMS[i][0], color: TEAMS[i][1], ids: [] }));
    const rnd = () => Math.random();
    const strength = (t) => t.ids.reduce((a, i) => a + (Number((Store.get('players', i) || {}).level) || 3), 0);
    ORDER.forEach((pos) => {
      let g = pl.filter((p) => primary(p) === pos);
      g = mode === 'azar' ? g.sort(() => rnd() - 0.5) : g.sort((a, b) => (Number(b.level) || 3) - (Number(a.level) || 3) || rnd() - 0.5);
      g.forEach((p) => {
        const cnt = (t) => t.ids.filter((i) => primary(Store.get('players', i)) === pos).length;
        const best = teams.slice().sort((a, b) => cnt(a) - cnt(b) || a.ids.length - b.ids.length || (mode === 'azar' ? rnd() - 0.5 : strength(a) - strength(b) || rnd() - 0.5))[0];
        best.ids.push(p.id);
      });
    });
    return teams;
  }
  const teamText = (t) => `*${t.name}*\n` + ORDER.map((pos) => { const ps = t.ids.map((i) => Store.get('players', i)).filter((p) => p && primary(p) === pos); return ps.length ? `${POSL[pos]}: ${ps.map((p) => p.name).join(', ')}` : ''; }).filter(Boolean).join('\n');
  const teamHtml = (t) => `<div class="pb" style="border-left-color:${t.color}"><h3><span>Equipo ${U.esc(t.name)}</span><span>${t.ids.length} jug.</span></h3>${ORDER.map((pos) => { const ps = t.ids.map((i) => Store.get('players', i)).filter((p) => p && primary(p) === pos); return ps.length ? `<div><b>${POSL[pos]}:</b> ${ps.map((p) => U.esc(p.name)).join(', ')}</div>` : ''; }).join('')}</div>`;

  /* ---------- render ---------- */
  function head(el) {
    const cs = S().categories;
    return `<div class="page-head"><div><h1>Asistencia y equipos</h1><p>Tomá asistencia, cargá tu plantel y armá equipos parejos según las posiciones.</p></div>
    <div class="actions">${cs.length ? `<select id="as-cat" style="min-width:170px">${UI.catOpts(catId)}</select>` : '<span class="muted small">Sin categorías: el plantel queda general</span>'}</div></div>
    <div class="tabs">${[['asistencia', 'Asistencia'], ['equipos', 'Armar equipos'], ['faltas', 'Faltas'], ['plantel', 'Plantel']].map((t) => `<button data-tab="${t[0]}" class="${tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>`;
  }
  function viewAsistencia() {
    const pl = players(); if (!pl.length) return UI.empty('users', 'Todavía no hay jugadores/as en esta categoría', 'Cargá tu plantel para poder tomar asistencia.', '<br><button class="btn" data-go-tab="plantel">' + UI.icon('plus', 16) + ' Cargar plantel</button>');
    const r = record(false); const marks = (r && r.marks) || {};
    const all = S().attendance.filter((x) => (x.categoryId || '') === catId);
    const cnt = { p: 0, t: 0, j: 0, a: 0, n: 0 }; pl.forEach((p) => { cnt[marks[p.id] || 'n']++; });
    const hist = (p) => { const v = all.filter((x) => x.marks[p.id]); if (!v.length) return ''; const ok = v.filter((x) => x.marks[p.id] === 'p' || x.marks[p.id] === 't').length; return `${ok}/${v.length} (${Math.round((ok / v.length) * 100)}%)`; };
    return `<div class="card"><div class="row sp" style="margin-bottom:12px"><div class="row"><label class="f" style="margin:0">Fecha</label><input type="date" id="as-date" value="${date}" style="width:auto"></div>
      <div class="row"><button class="btn ghost sm" data-a="allp">Todos presentes</button><button class="btn ghost sm" data-a="clr">Limpiar</button><button class="btn ghost sm" data-a="copyas">${UI.icon('copy', 14)} Copiar resumen</button><button class="btn sm" data-a="toteams">Armar equipos con los presentes</button></div></div>
      <div class="row" style="margin-bottom:8px"><span class="chip">Presentes ${cnt.p}</span><span class="chip warn">Tarde ${cnt.t}</span><span class="chip blue">Justificaron ${cnt.j}</span><span class="chip gray">Ausentes ${cnt.a}</span><span class="chip gray">Sin marcar ${cnt.n}</span></div>
      ${pl.map((p) => `<div class="list-item"><div style="flex:1;min-width:0"><b>${U.esc(p.name)}</b>${p.number ? ` <span class="muted small">#${U.esc(p.number)}</span>` : ''}<div class="small muted">${(p.positions || []).map((x) => POSL[x]).join(' · ') || 'Sin posición'}${hist(p) ? ' · Asistencia ' + hist(p) : ''}</div></div>
      <div class="row" style="gap:4px">${STATUS.map((s) => `<button class="btn sm ${marks[p.id] === s[0] ? '' : 'ghost'}" title="${s[1]}" data-mark="${s[0]}" data-id="${p.id}" style="min-width:38px;justify-content:center">${s[2]}</button>`).join('')}</div></div>`).join('')}
      <p class="muted small" style="margin-top:10px">P = presente · T = llegó tarde (cuenta como presente) · J = ausencia justificada · A = ausente</p></div>`;
  }
  function faltasData() {
    const recs = S().attendance.filter((x) => (x.categoryId || '') === catId).sort((a, b) => a.date.localeCompare(b.date));
    const rows = players().map((p) => {
      const c = { p: 0, t: 0, j: 0, a: 0 }; const fa = [], fj = []; recs.forEach((r) => { const m = r.marks[p.id]; if (m) c[m]++; if (m === 'a') fa.push(r.date); if (m === 'j') fj.push(r.date); });
      const tot = c.p + c.t + c.j + c.a; return { p, c, tot, fa, fj, falt: c.a + c.j, pct: tot ? Math.round(((c.p + c.t) / tot) * 100) : null };
    });
    return { recs, rows };
  }
  const sd = (iso) => { const d = U.parseISO(iso); return d.getDate() + '/' + (d.getMonth() + 1); };
  const cuando = (r) => [r.fa.length ? 'Faltó: ' + r.fa.map(sd).join(', ') : '', r.fj.length ? 'Justificó: ' + r.fj.map(sd).join(', ') : ''].filter(Boolean).join(' · ') || '—';
  function viewFaltas() {
    const pl = players(); if (!pl.length) return UI.empty('users', 'Todavía no hay jugadores/as en esta categoría', 'Cargá tu plantel y tomá asistencia para ver las faltas.', '<br><button class="btn" data-go-tab="plantel">' + UI.icon('plus', 16) + ' Cargar plantel</button>');
    const { recs, rows } = faltasData(); const sort = viewFaltas.sort || 'nombre';
    if (sort === 'faltas') rows.sort((a, b) => b.c.a - a.c.a || b.falt - a.falt); else if (sort === 'pct') rows.sort((a, b) => (a.pct == null) - (b.pct == null) || a.pct - b.pct);
    const cls = { p: 'chip', t: 'chip warn', j: 'chip blue', a: 'chip gray' };
    return `<div class="card"><div class="card-h"><h2>Faltas por jugadora (${recs.length} ${recs.length === 1 ? 'clase' : 'clases'} registradas)</h2><div class="row"><label class="f" style="margin:0">Ordenar</label><select id="fa-s" style="width:auto"><option value="nombre" ${sort === 'nombre' ? 'selected' : ''}>Por nombre</option><option value="faltas" ${sort === 'faltas' ? 'selected' : ''}>Más ausencias primero</option><option value="pct" ${sort === 'pct' ? 'selected' : ''}>Menor asistencia primero</option></select><button class="btn ghost sm" data-a="copyf">${UI.icon('copy', 14)} Copiar</button><button class="btn ghost sm" data-a="printf">${UI.icon('print', 14)} Imprimir</button></div></div>
      ${recs.length ? `<div style="overflow:auto"><table class="tbl" style="width:100%;border-collapse:collapse"><thead><tr style="text-align:left"><th style="padding:6px">Jugadora</th><th>Clases</th><th>Presente</th><th>Tarde</th><th>Justificó</th><th>Ausente</th><th>Asistencia</th><th>Fechas en que faltó</th></tr></thead><tbody>${rows.map((r) => `<tr style="border-top:1px solid var(--line)"><td style="padding:8px 6px"><b>${U.esc(r.p.name)}</b></td><td>${r.tot}</td><td>${r.c.p}</td><td>${r.c.t}</td><td>${r.c.j}</td><td><b style="color:${r.c.a ? 'var(--danger)' : 'inherit'}">${r.c.a}</b></td><td>${r.pct == null ? '—' : r.pct + '%'}</td><td style="padding-right:6px">${cuando(r)}</td></tr>`).join('')}</tbody></table></div>
      <h3 style="margin:18px 0 6px">Detalle por fecha</h3><div style="overflow:auto"><table class="tbl" style="border-collapse:collapse;font-size:13px"><thead><tr><th style="padding:4px 8px;text-align:left;position:sticky;left:0;background:#fff">Jugadora</th>${recs.map((r) => `<th style="padding:4px 6px;white-space:nowrap">${U.fmtDate(r.date)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr style="border-top:1px solid var(--line)"><td style="padding:4px 8px;white-space:nowrap;position:sticky;left:0;background:#fff">${U.esc(r.p.name)}</td>${recs.map((x) => { const m = x.marks[r.p.id]; return `<td style="text-align:center;padding:3px 6px">${m ? `<span class="${cls[m]}" style="min-width:22px;justify-content:center">${m.toUpperCase()}</span>` : '<span class="faint">·</span>'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="muted small" style="margin-top:8px">P = presente · T = tarde · J = justificó · A = ausente. “·” = sin marcar. La asistencia cuenta presente + tarde.</p>` : '<p class="muted">Todavía no hay asistencia registrada. Tomala en la pestaña “Asistencia”.</p>'}</div>`;
  }
  function viewPlantel() {
    const pl = players();
    return `<div class="card"><div class="card-h"><h2>Plantel (${pl.length})</h2><div class="row"><button class="btn ghost sm" data-a="bulk">Cargar lista</button><button class="btn sm" data-a="newp">${UI.icon('plus', 15)} Agregar</button></div></div>
      ${pl.length ? pl.map((p) => `<div class="list-item"><div style="flex:1;min-width:0"><b>${U.esc(p.name)}</b>${p.number ? ` <span class="muted small">#${U.esc(p.number)}</span>` : ''}<div class="small muted">${(p.positions || []).map((x) => POSL[x]).join(' · ') || 'Sin posición'} · Nivel ${p.level || 3}</div></div>
      <button class="btn ghost sm icon" data-a="editp" data-id="${p.id}" aria-label="Editar">${UI.icon('edit', 15)}</button><button class="btn danger sm icon" data-a="delp" data-id="${p.id}" aria-label="Eliminar">${UI.icon('trash', 15)}</button></div>`).join('') : '<p class="muted">Todavía no cargaste jugadores/as. Usá “Agregar” o pegá toda la lista con “Cargar lista”.</p>'}</div>`;
  }
  function viewEquipos() {
    const pl = players(); if (!pl.length) return UI.empty('users', 'Primero cargá el plantel', 'Necesitás jugadores/as con su posición para armar equipos.', '<br><button class="btn" data-go-tab="plantel">' + UI.icon('plus', 16) + ' Cargar plantel</button>');
    const r = record(false); const pres = present(r); const useIds = (viewEquipos.sel && viewEquipos.key === date + catId) ? viewEquipos.sel : (pres.length ? pres : pl.map((p) => p.id));
    viewEquipos.sel = useIds; viewEquipos.key = date + catId;
    const lt = S().lastTeams; const teams = lt && lt.key === date + '|' + catId ? lt.teams : null;
    return `<div class="card"><div class="card-h"><h2>¿Quiénes juegan?</h2><span class="muted small">${pres.length ? 'Se tildaron los presentes del ' + U.fmtDate(date) : 'No hay asistencia tomada: se tildaron todos'}</span></div>
      <div class="checks">${pl.map((p) => `<label><input type="checkbox" class="eq-p" value="${p.id}" ${useIds.includes(p.id) ? 'checked' : ''}> ${U.esc(p.name)} <span class="muted small">${primary(p) === 'SIN' ? '' : primary(p)}</span></label>`).join('')}</div>
      <div class="row" style="margin-top:12px"><label class="f" style="margin:0">Equipos</label><select id="eq-n" style="width:auto">${[2, 3, 4].map((n) => `<option value="${n}" ${n === (viewEquipos.n || 2) ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <label class="f" style="margin:0">Forma</label><select id="eq-m" style="width:auto"><option value="parejo" ${viewEquipos.m !== 'azar' ? 'selected' : ''}>Parejos (posición y nivel)</option><option value="azar" ${viewEquipos.m === 'azar' ? 'selected' : ''}>Al azar por posición</option></select>
      <button class="btn" data-a="build">${UI.icon('spark', 15)} ${teams ? 'Volver a armar' : 'Armar equipos'}</button></div></div>
      ${teams ? `<div class="grid g2" style="margin-top:14px">${teams.map((t, ti) => `<div class="card" style="border-top:5px solid ${t.color}"><div class="card-h"><h2>Equipo ${U.esc(t.name)}</h2><span class="chip">${t.ids.length} jug.</span></div>
        ${ORDER.map((pos) => { const ps = t.ids.map((i) => Store.get('players', i)).filter((p) => p && primary(p) === pos); return ps.length ? `<div class="small faint" style="text-transform:uppercase;letter-spacing:.05em;margin:8px 0 2px">${POSL[pos]}</div>${ps.map((p) => `<div class="list-item" style="padding:5px 2px"><span style="flex:1">${U.esc(p.name)}</span><select class="eq-mv" data-id="${p.id}" data-from="${ti}" style="width:auto;font-size:12px" aria-label="Mover a otro equipo"><option value="">mover…</option>${teams.map((o, oi) => oi === ti ? '' : `<option value="${oi}">→ ${U.esc(o.name)}</option>`).join('')}</select></div>`).join('')}` : ''; }).join('')}</div>`).join('')}</div>
        <div class="row" style="margin-top:12px"><button class="btn ghost" data-a="copyt">${UI.icon('copy', 15)} Copiar equipos</button><button class="btn ghost" data-a="printt">${UI.icon('print', 15)} Imprimir</button></div>` : ''}`;
  }

  Views.asistencia = {
    render(el, params) {
      const hq = new URLSearchParams((location.hash.split('?')[1]) || '');
      if (hq.get('fecha') || hq.get('cat') || hq.get('tab')) {
        if (hq.get('fecha')) date = hq.get('fecha'); if (hq.get('cat') && S().categories.some((c) => c.id === hq.get('cat'))) catId = hq.get('cat'); if (hq.get('tab')) tab = hq.get('tab');
        history.replaceState(null, '', location.pathname + location.search + '#asistencia');
      }
      ensureCat(); if (params && params.tab) tab = params.tab;
      const draw = () => { el.innerHTML = head(el) + (tab === 'asistencia' ? viewAsistencia() : tab === 'plantel' ? viewPlantel() : tab === 'faltas' ? viewFaltas() : viewEquipos()); };
      draw();
      const redraw = () => { const y = window.scrollY; draw(); window.scrollTo(0, y); };
      el.onchange = (ev) => {
        const t = ev.target;
        if (t.id === 'as-cat') { catId = t.value; viewEquipos.sel = null; redraw(); }
        else if (t.id === 'as-date') { date = t.value || U.todayISO(); viewEquipos.sel = null; redraw(); }
        else if (t.id === 'fa-s') { viewFaltas.sort = t.value; redraw(); }
        else if (t.id === 'eq-n') viewEquipos.n = Number(t.value);
        else if (t.id === 'eq-m') viewEquipos.m = t.value;
        else if (t.classList.contains('eq-p')) viewEquipos.sel = [...el.querySelectorAll('.eq-p:checked')].map((x) => x.value);
        else if (t.classList.contains('eq-mv') && t.value !== '') {
          const lt = S().lastTeams; const from = lt.teams[Number(t.dataset.from)], to = lt.teams[Number(t.value)];
          from.ids = from.ids.filter((i) => i !== t.dataset.id); to.ids.push(t.dataset.id); Store.save(); redraw();
        }
      };
      el.onclick = async (ev) => {
        const t = ev.target.closest('[data-tab],[data-mark],[data-a],[data-go-tab]'); if (!t) return;
        if (t.dataset.tab || t.dataset.goTab) { tab = t.dataset.tab || t.dataset.goTab; redraw(); return; }
        if (t.dataset.mark) { const r = record(true); const cur = r.marks[t.dataset.id]; if (cur === t.dataset.mark) delete r.marks[t.dataset.id]; else r.marks[t.dataset.id] = t.dataset.mark; Store.save(); redraw(); return; }
        const a = t.dataset.a, pl = players();
        if (a === 'allp') { const r = record(true); pl.forEach((p) => { r.marks[p.id] = 'p'; }); Store.save(); redraw(); }
        else if (a === 'clr') { const r = record(false); if (r) { r.marks = {}; Store.save(); } redraw(); }
        else if (a === 'copyas') {
          const r = record(false); const m = (r && r.marks) || {}; const g = (k) => pl.filter((p) => m[p.id] === k).map((p) => p.name);
          const txt = `Asistencia ${UI.catName(catId)} · ${U.fmtDate(date)}\nPresentes (${g('p').length + g('t').length}): ${g('p').concat(g('t')).join(', ') || '—'}\nAusentes (${g('a').length}): ${g('a').join(', ') || '—'}\nJustificaron (${g('j').length}): ${g('j').join(', ') || '—'}`;
          try { await navigator.clipboard.writeText(txt); UI.toast('Resumen copiado'); } catch (e) { UI.toast('No se pudo copiar', 'err'); }
        } else if (a === 'toteams') { viewEquipos.sel = null; tab = 'equipos'; redraw(); }
        else if (a === 'copyf' || a === 'printf') {
          const { recs, rows } = faltasData(); const L = rows.map((r) => `${r.p.name}: ${r.c.a} ausente${r.c.a === 1 ? '' : 's'}, ${r.c.j} justificada${r.c.j === 1 ? '' : 's'}, ${r.c.t} tarde (${r.pct == null ? '—' : r.pct + '%'}) — ${cuando(r)}`);
          if (a === 'copyf') { try { await navigator.clipboard.writeText(`Faltas ${UI.catName(catId)} · ${recs.length} clases\n` + L.join('\n')); UI.toast('Copiado'); } catch (e) { UI.toast('No se pudo copiar', 'err'); } }
          else Print.preview('Faltas', Print.wrap('Faltas · ' + (UI.catName(catId) || 'Plantel'), recs.length + ' clases registradas', '<table style="width:100%;border-collapse:collapse"><thead><tr style="text-align:left"><th>Jugadora</th><th>Clases</th><th>Pres.</th><th>Tarde</th><th>Justif.</th><th>Ausente</th><th>Asist.</th><th>Fechas</th></tr></thead><tbody>' + rows.map((r) => `<tr style="border-top:1px solid #ccc"><td style="padding:4px 0">${U.esc(r.p.name)}</td><td>${r.tot}</td><td>${r.c.p}</td><td>${r.c.t}</td><td>${r.c.j}</td><td>${r.c.a}</td><td>${r.pct == null ? '—' : r.pct + '%'}</td><td>${cuando(r)}</td></tr>`).join('') + '</tbody></table>'));
        }
        else if (a === 'newp') playerForm();
        else if (a === 'bulk') bulkForm();
        else if (a === 'editp') playerForm(Store.get('players', t.dataset.id));
        else if (a === 'delp') { const p = Store.get('players', t.dataset.id); if (await UI.confirm(`¿Eliminar a <b>${U.esc(p.name)}</b> del plantel?`, 'Eliminar', true)) { Store.remove('players', p.id); redraw(); } }
        else if (a === 'build') {
          const ids = [...el.querySelectorAll('.eq-p:checked')].map((x) => x.value); const n = Number(el.querySelector('#eq-n').value) || 2;
          if (ids.length < n) { UI.toast('Tildá al menos ' + n + ' jugadores/as', 'err'); return; }
          viewEquipos.sel = ids; viewEquipos.n = n; viewEquipos.m = el.querySelector('#eq-m').value;
          S().lastTeams = { key: date + '|' + catId, teams: build(ids, n, viewEquipos.m) }; Store.save(); redraw();
        } else if (a === 'copyt') {
          const lt = S().lastTeams; try { await navigator.clipboard.writeText(lt.teams.map(teamText).join('\n\n')); UI.toast('Equipos copiados'); } catch (e) { UI.toast('No se pudo copiar', 'err'); }
        } else if (a === 'printt') {
          const lt = S().lastTeams; Print.preview('Equipos', Print.wrap('Equipos · ' + (UI.catName(catId) || 'Plantel'), U.fmtDateLong(date), lt.teams.map(teamHtml).join('')));
        }
      };
    },
  };
})();
