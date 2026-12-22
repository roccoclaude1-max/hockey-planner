/* Inicio / Dashboard */
(function () {
  'use strict';
  const nextTraining = () => { const t = U.todayISO(); return Store.state.events.filter((e) => e.type === 'entrenamiento' && e.date >= t).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))[0]; };
  Views.inicio = {
    render(el) {
      const S = Store.state, today = U.todayISO(), ws = U.weekStart(today);
      const nt = nextTraining(); const ntSession = nt && nt.sessionId ? Store.get('sessions', nt.sessionId) : null;
      const week = [...Array(7)].map((_, i) => U.addDays(ws, i));
      const pending = S.events.filter((e) => e.type === 'entrenamiento' && e.date >= today && !e.sessionId).sort((a, b) => a.date.localeCompare(b.date));
      const lastDone = S.sessions.filter((s) => s.status === 'realizado').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
      const doneWeek = S.sessions.filter((s) => s.status === 'realizado' && s.date >= ws && s.date <= week[6]);
      const minWeek = U.sum(doneWeek.map((s) => Shared.sessionDuration(s)));
      const empty = !S.categories.length && !S.exercises.length && !S.sessions.length;
      el.innerHTML = `<div class="page-head"><div><h1>Hola${S.settings.coach ? ', ' + U.esc(S.settings.coach.split(' ')[0]) : ''} 👋</h1><p>${U.fmtDateLong(today)}</p></div>
        <div class="actions"><button class="btn" data-a="new">${UI.icon('plus', 16)} Crear entrenamiento</button><button class="btn ghost" data-a="find">${UI.icon('search', 16)} Buscar ejercicio</button></div></div>
      ${empty ? `<div class="banner ok">${UI.icon('flag', 22)}<div><b>Empecemos</b><br>La plataforma está vacía a propósito. Primero creá tus <a href="#categorias">categorías</a>, después cargá ejercicios en la <a href="#biblioteca">biblioteca</a> y armá tu primera sesión en el <a href="#planner">planner</a>. Si querés llevarte los datos a otra computadora, usá el respaldo en <a href="#config">Configuración</a>.</div></div>` : ''}
      <div class="grid g4" style="margin-bottom:16px">
        <div class="card stat"><div class="ico">${UI.icon('book', 22)}</div><div><b>${S.exercises.length}</b><br><span>Ejercicios</span></div></div>
        <div class="card stat blue"><div class="ico">${UI.icon('planner', 22)}</div><div><b>${S.sessions.length}</b><br><span>Planificaciones</span></div></div>
        <div class="card stat"><div class="ico">${UI.icon('tag', 22)}</div><div><b>${S.categories.length}</b><br><span>Categorías</span></div></div>
        <div class="card stat blue"><div class="ico">${UI.icon('clock', 22)}</div><div><b>${minWeek}</b><br><span>min entrenados esta semana</span></div></div></div>
      <div class="grid g-main">
        <div class="stack">
          <div class="card"><div class="card-h"><h2>${UI.icon('bolt')} Próximo entrenamiento</h2></div>
            ${nt ? `<div class="row sp"><div><b style="font-size:17px">${U.fmtDateLong(nt.date)}${nt.time ? ' · ' + nt.time : ''}</b><div class="muted">${U.esc(nt.title || 'Entrenamiento')} ${UI.catChip(nt.categoryId)}</div><div class="small muted" style="margin-top:4px">${ntSession ? 'Sesión: ' + U.esc(ntSession.name) : '<span class="chip warn">Sin sesión planificada</span>'}</div></div>
              <div class="row">${ntSession ? `<button class="btn sm" data-a="open-s" data-id="${ntSession.id}">Abrir sesión</button>` : `<button class="btn sm" data-a="plan-ev" data-id="${nt.id}">Planificar ahora</button>`}</div></div>`
          : UI.empty('cal', 'No hay entrenamientos agendados', 'Agendalos en el calendario o creá una sesión con fecha.', '<br><button class="btn sm" data-a="cal">Ir al calendario</button>')}</div>
          <div class="card"><div class="card-h"><h2>${UI.icon('cal')} Semana actual</h2><button class="btn ghost sm" data-a="cal">Ver calendario</button></div>
            <div class="week" style="grid-template-columns:repeat(7,minmax(0,1fr))">${week.map((d) => { const ev = S.events.filter((e) => e.date === d); return `<div class="col" style="min-height:110px;padding:7px;${d === today ? 'border-color:var(--blue);box-shadow:0 0 0 2px var(--blue-s)' : ''}"><h4>${U.DAYS[U.parseISO(d).getDay()].slice(0, 3)} <span>${U.parseISO(d).getDate()}</span></h4>${ev.map((e) => `<span class="ev" style="background:${DOM.eventType(e.type).color}" data-a="cal">${U.esc(e.time || '')} ${U.esc(e.title || DOM.eventType(e.type).label)}</span>`).join('')}</div>`; }).join('')}</div></div>
          <div class="grid g2">
            <div class="card"><div class="card-h"><h2>Últimos entrenamientos</h2></div>${lastDone.map((s) => `<div class="list-item click" data-a="open-s" data-id="${s.id}"><div class="dot" style="background:${UI.catColor(s.categoryId)}"></div><div style="flex:1"><b>${U.esc(s.name)}</b><div class="small muted">${U.fmtDate(s.date)} · ${UI.catName(s.categoryId) || 'Sin categoría'}</div></div></div>`).join('') || '<p class="muted">Aún no marcaste sesiones como realizadas.</p>'}</div>
            <div class="card"><div class="card-h"><h2>Pendientes de planificar</h2></div>${pending.slice(0, 6).map((e) => `<div class="list-item click" data-a="plan-ev" data-id="${e.id}"><span class="chip warn">${U.fmtDate(e.date)}</span><div style="flex:1">${U.esc(e.title || 'Entrenamiento')} ${UI.catChip(e.categoryId)}</div>${UI.icon('right', 16)}</div>`).join('') || '<p class="muted">No hay entrenamientos sin planificar.</p>'}</div>
          </div></div>
        <div class="stack">
          <div class="card"><div class="card-h"><h2>${UI.icon('flag')} Recordatorios y notas</h2><button class="btn ghost sm" data-a="rem-add">${UI.icon('plus', 14)}</button></div>
            ${S.reminders.map((r) => `<div class="list-item"><input type="checkbox" data-a="rem-done" data-id="${r.id}" ${r.done ? 'checked' : ''} style="accent-color:var(--green)"><div style="flex:1;${r.done ? 'text-decoration:line-through;color:var(--ink3)' : ''}">${U.esc(r.text)}</div><button class="btn ghost icon sm" data-a="rem-del" data-id="${r.id}">${UI.icon('x', 14)}</button></div>`).join('') || '<p class="muted">Sin recordatorios.</p>'}
            ${S.notes.filter((n) => n.fav).slice(0, 3).map((n) => `<div class="list-item click" data-a="open-n" data-id="${n.id}">${UI.icon('star', 16)}<div><b>${U.esc(n.title)}</b></div></div>`).join('')}</div>
          <div class="card"><div class="card-h"><h2>Resumen de la semana</h2></div>
            <div class="bar-row"><span class="lab">Entrenamientos</span><div class="bar"><i style="width:${Math.min(100, S.events.filter((e) => e.type === 'entrenamiento' && e.date >= ws && e.date <= week[6]).length * 20)}%"></i></div><b>${S.events.filter((e) => e.type === 'entrenamiento' && e.date >= ws && e.date <= week[6]).length}</b></div>
            <div class="bar-row"><span class="lab">Partidos</span><div class="bar"><i class="b" style="width:${Math.min(100, S.events.filter((e) => ['partido', 'amistoso', 'torneo'].includes(e.type) && e.date >= ws && e.date <= week[6]).length * 33)}%"></i></div><b>${S.events.filter((e) => ['partido', 'amistoso', 'torneo'].includes(e.type) && e.date >= ws && e.date <= week[6]).length}</b></div>
            <div class="bar-row"><span class="lab">Sesiones realizadas</span><div class="bar"><i class="o" style="width:${Math.min(100, doneWeek.length * 25)}%"></i></div><b>${doneWeek.length}</b></div></div>
          <div class="card"><div class="card-h"><h2>Actividad reciente</h2></div>${S.activity.slice(0, 8).map((a) => `<div class="list-item"><span class="faint small" style="width:70px">${U.fmtTs(a.ts)}</span><div>${U.esc(a.text)}</div></div>`).join('') || '<p class="muted">Todavía no hay actividad.</p>'}</div>
        </div></div>`;
      el.onclick = async (ev) => {
        const t = ev.target.closest('[data-a]'); if (!t) return; const a = t.dataset.a, id = t.dataset.id;
        if (a === 'new') App.go('planner', { nuevo: true }); else if (a === 'find') { document.getElementById('gsearch').focus(); }
        else if (a === 'cal') App.go('calendario'); else if (a === 'open-s') App.go('planner', { open: id }); else if (a === 'open-n') App.go('notas', { open: id });
        else if (a === 'plan-ev') { const e = Store.get('events', id); App.go('planner', { nuevo: true, fromEvent: e.id }); }
        else if (a === 'rem-add') { const v = await UI.prompt('Nuevo recordatorio', 'Texto'); if (v) { Store.add('reminders', { text: v, done: false }); App.refresh(); } }
        else if (a === 'rem-del') { Store.remove('reminders', id); App.refresh(); }
        else if (a === 'rem-done') { Store.update('reminders', id, { done: t.checked }); App.refresh(); }
      };
    },
  };
})();
