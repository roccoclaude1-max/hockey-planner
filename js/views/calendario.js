/* Calendario: día / semana / mes + planificación semanal */
(function(){
'use strict';
let mode='month', anchor=U.todayISO(), catF='';
function evForm(ev,date){
  const e=Object.assign({type:'entrenamiento',title:'',date:date||anchor,time:'',categoryId:catF||'',objective:'',notes:'',sessionId:''},ev||{});
  UI.modal({title:ev&&ev.id?'Editar evento':'Nuevo evento',html:`<div class="fg">
   <div><label class="f">Tipo</label><select id="e-t">${UI.opts(DOM.EVENT_TYPES.map(t=>({value:t.key,label:t.label})),e.type)}</select></div>
   <div><label class="f">Categoría</label><select id="e-c">${UI.catOpts(e.categoryId,'— ninguna —')}</select></div>
   <div><label class="f">Fecha</label><input type="date" id="e-d" value="${e.date}"></div><div><label class="f">Hora</label><input type="time" id="e-h" value="${e.time}"></div>
   <div class="full"><label class="f">Título</label><input type="text" id="e-ti" value="${U.esc(e.title)}" placeholder="ej. Entrenamiento martes / vs. Club X"></div>
   <div class="full"><label class="f">Objetivo del día</label><input type="text" id="e-o" value="${U.esc(e.objective)}"></div>
   <div class="full"><label class="f">Sesión del planner</label><select id="e-s">${UI.opts(Store.state.sessions.map(s=>({value:s.id,label:U.fmtDate(s.date)+' · '+s.name})),e.sessionId,'— sin sesión —')}</select></div>
   <div class="full"><label class="f">Notas</label><textarea id="e-n">${U.esc(e.notes)}</textarea></div></div>`,
   actions:[...(ev&&ev.id?[{label:UI.icon('trash',15)+' Eliminar',cls:'danger',onClick:async()=>{ if(!await UI.confirm('¿Eliminar este evento?','Eliminar',true)) return false; Store.remove('events',ev.id); App.refresh(); }}]:[]),
    ...(ev&&ev.sessionId?[{label:'Abrir sesión',cls:'ghost',onClick:()=>App.go('planner',{open:ev.sessionId})}]:[]),
    {label:'Cancelar',cls:'ghost'},{label:'Guardar',onClick:m=>{ const g=x=>m.el.querySelector(x).value; if(!g('#e-d')){UI.toast('Falta la fecha','err');return false;}
     const d={type:g('#e-t'),categoryId:g('#e-c'),date:g('#e-d'),time:g('#e-h'),title:g('#e-ti').trim(),objective:g('#e-o').trim(),sessionId:g('#e-s'),notes:g('#e-n').trim()};
     if(ev&&ev.id) Store.update('events',ev.id,d); else {Store.add('events',d);Store.log('Evento agendado: '+(d.title||DOM.eventType(d.type).label));}
     if(d.sessionId){ const s=Store.get('sessions',d.sessionId); if(s){ s.eventId=(ev&&ev.id)||Store.state.events[Store.state.events.length-1].id; } }
     App.refresh(); }}]});
}
const evHtml=e=>`<span class="ev" data-ev="${e.id}" style="background:${DOM.eventType(e.type).color}" title="${U.esc(e.title||'')}">${U.esc(e.time||'')} ${U.esc(e.title||DOM.eventType(e.type).label)}</span>`;
function evs(d){ return Store.state.events.filter(e=>e.date===d&&(!catF||e.categoryId===catF)).sort((a,b)=>(a.time||'').localeCompare(b.time||'')); }
function weekPlan(ws){ let w=Store.state.weekPlans.find(x=>x.weekStart===ws); if(!w){ w={id:U.uid('w'),weekStart:ws,objective:'',days:{},notes:''}; Store.state.weekPlans.push(w); } return w; }
function weekContents(ws){
  const days=[...Array(7)].map((_,i)=>U.addDays(ws,i)); const ses=Store.state.sessions.filter(s=>days.includes(s.date)&&(!catF||s.categoryId===catF));
  const cnt={}; ses.forEach(s=>Shared.sessionExerciseIds(s).forEach(id=>{const e=Store.get('exercises',id); if(e){const k=Shared.typeLabel(e.type); cnt[k]=(cnt[k]||0)+1;}}));
  return {ses,cnt}; }
Views.calendario={render(el,params){
  if(params&&params.fecha) anchor=params.fecha;
  const d=U.parseISO(anchor), S=Store.state;
  const title=mode==='month'?U.MONTHS[d.getMonth()]+' '+d.getFullYear():mode==='week'?'Semana del '+U.fmtDate(U.weekStart(anchor)):U.fmtDateLong(anchor);
  el.innerHTML=`<div class="page-head"><div><h1>Calendario</h1><p>Entrenamientos, partidos y eventos por categoría.</p></div><div class="actions"><button class="btn" id="c-new">${UI.icon('plus',16)} Nuevo evento</button></div></div>
   <div class="cal-head"><button class="btn ghost icon" id="c-p">${UI.icon('left')}</button><h2>${title}</h2><button class="btn ghost icon" id="c-n">${UI.icon('right')}</button><button class="btn ghost sm" id="c-t">Hoy</button>
    <span style="flex:1"></span><select id="c-f" style="width:auto">${UI.catOpts(catF,'Todas las categorías')}</select>
    <div class="tabs" style="margin:0">${[['day','Día'],['week','Semana'],['month','Mes']].map(([k,l])=>`<button data-m="${k}" class="${mode===k?'on':''}">${l}</button>`).join('')}</div></div>
   <div id="c-body"></div><div class="row" style="margin-top:12px">${DOM.EVENT_TYPES.map(t=>`<span class="chip" style="background:${t.color}22;color:${t.color}">${t.label}</span>`).join('')}</div>`;
  const body=el.querySelector('#c-body'), today=U.todayISO();
  if(mode==='month'){
    const first=new Date(d.getFullYear(),d.getMonth(),1), start=U.iso(new Date(first.getFullYear(),first.getMonth(),1-((first.getDay()+6)%7)));
    let h='<div class="month">'+['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(x=>`<div class="dow">${x}</div>`).join('');
    for(let i=0;i<42;i++){ const dd=U.addDays(start,i), pd=U.parseISO(dd); h+=`<div class="day ${pd.getMonth()!==d.getMonth()?'out':''} ${dd===today?'today':''}" data-d="${dd}"><span class="n">${pd.getDate()}</span>${evs(dd).slice(0,3).map(evHtml).join('')}${evs(dd).length>3?`<span class="small faint">+${evs(dd).length-3} más</span>`:''}</div>`; if(i===34&&U.parseISO(U.addDays(start,35)).getMonth()!==d.getMonth()) break; }
    body.innerHTML=h+'</div>';
  } else if(mode==='week'){
    const ws=U.weekStart(anchor), wp=weekPlan(ws), {ses,cnt}=weekContents(ws);
    body.innerHTML=`<div class="week">${[...Array(7)].map((_,i)=>{const dd=U.addDays(ws,i);return `<div class="col ${dd===today?'today':''}" data-d="${dd}"><h4>${U.DAYS[(i+1)%7]} <span>${U.parseISO(dd).getDate()}</span></h4>${evs(dd).map(e=>evHtml(e)+(e.objective?`<div class="small muted" style="margin:-1px 0 5px">${U.esc(e.objective)}</div>`:'')).join('')}<button class="btn ghost sm" data-add="${dd}" style="width:100%;justify-content:center">${UI.icon('plus',13)}</button></div>`;}).join('')}</div>
    <div class="grid g2" style="margin-top:16px"><div class="card"><h3 style="margin-bottom:10px">Planificación de la semana</h3><label class="f">Objetivo semanal</label><textarea id="w-o" placeholder="¿Qué querés trabajar esta semana?">${U.esc(wp.objective)}</textarea><label class="f" style="margin-top:8px">Notas</label><textarea id="w-n">${U.esc(wp.notes)}</textarea></div>
    <div class="card"><h3 style="margin-bottom:10px">Contenidos trabajados en la semana</h3>${Object.keys(cnt).length?Object.entries(cnt).map(([k,v])=>`<div class="bar-row"><span class="lab">${k}</span><div class="bar"><i class="b" style="width:${v/Math.max(...Object.values(cnt))*100}%"></i></div><b>${v}</b></div>`).join(''):'<p class="muted">Aún no hay ejercicios planificados en sesiones de esta semana.</p>'}<div class="small muted" style="margin-top:8px">${ses.length} sesión(es) con fecha en esta semana.</div><div style="margin-top:10px"><button class="btn ghost sm" id="w-pdf">${UI.icon('print',14)} Plan semanal en PDF</button></div></div></div>`;
    const sv=U.debounce(()=>Store.save(),300); body.querySelector('#w-o').oninput=e=>{wp.objective=e.target.value;sv();}; body.querySelector('#w-n').oninput=e=>{wp.notes=e.target.value;sv();};
    body.querySelector('#w-pdf').onclick=()=>{ const rows=[...Array(7)].map((_,i)=>{const dd=U.addDays(ws,i);const L=evs(dd);return `<tr><td><b>${U.DAYS[(i+1)%7]} ${U.parseISO(dd).getDate()}</b></td><td>${L.map(e=>`${U.esc(e.time||'')} ${U.esc(DOM.eventType(e.type).label)}: ${U.esc(e.title||'')} ${e.categoryId?'('+U.esc(UI.catName(e.categoryId))+')':''}${e.objective?'<br><i>'+U.esc(e.objective)+'</i>':''}${e.sessionId&&Store.get('sessions',e.sessionId)?'<br>Sesión: '+U.esc(Store.get('sessions',e.sessionId).name):''}`).join('<hr>')||'—'}</td></tr>`;}).join('');
      Print.preview('Plan semanal',Print.wrap('Plan semanal','Semana del '+U.fmtDateLong(ws),`${wp.objective?`<h2>Objetivo semanal</h2><p class="pre">${U.esc(wp.objective)}</p>`:''}<h2>Agenda</h2><table><tr><th style="width:110px">Día</th><th>Actividades</th></tr>${rows}</table>${Object.keys(cnt).length?`<h2>Contenidos trabajados</h2><p>${Object.entries(cnt).map(([k,v])=>k+': '+v).join(' · ')}</p>`:''}${wp.notes?`<h2>Notas</h2><p class="pre">${U.esc(wp.notes)}</p>`:''}`)); };
  } else {
    const L=evs(anchor), ses=S.sessions.filter(s=>s.date===anchor&&(!catF||s.categoryId===catF));
    body.innerHTML=`<div class="card">${L.map(e=>`<div class="list-item click" data-ev="${e.id}"><span class="dot" style="background:${DOM.eventType(e.type).color}"></span><div style="flex:1"><b>${U.esc(e.time||'')} ${U.esc(e.title||DOM.eventType(e.type).label)}</b><div class="small muted">${DOM.eventType(e.type).label} ${UI.catChip(e.categoryId)} ${e.objective?'· '+U.esc(e.objective):''}</div></div></div>`).join('')||'<p class="muted">No hay eventos este día.</p>'}${ses.map(s=>`<div class="list-item click" data-s="${s.id}">${UI.icon('planner',16)}<div style="flex:1"><b>Sesión: ${U.esc(s.name)}</b><div class="small muted">${Shared.sessionDuration(s)} min</div></div></div>`).join('')}<div style="margin-top:12px"><button class="btn sm" data-add="${anchor}">${UI.icon('plus',14)} Agregar evento</button></div></div>`;
  }
  const step=(n)=>{ const x=U.parseISO(anchor); if(mode==='month') x.setMonth(x.getMonth()+n,1); else x.setDate(x.getDate()+n*(mode==='week'?7:1)); anchor=U.iso(x); App.refresh(); };
  el.querySelector('#c-p').onclick=()=>step(-1); el.querySelector('#c-n').onclick=()=>step(1); el.querySelector('#c-t').onclick=()=>{anchor=today;App.refresh();};
  el.querySelector('#c-f').onchange=e=>{catF=e.target.value;App.refresh();}; el.querySelector('#c-new').onclick=()=>evForm(null,anchor);
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;App.refresh();});
  body.addEventListener('click',e=>{ const ev=e.target.closest('[data-ev]'), ad=e.target.closest('[data-add]'), s=e.target.closest('[data-s]'), day=e.target.closest('.day');
    if(ev){ evForm(Store.get('events',ev.dataset.ev)); } else if(ad){ evForm(null,ad.dataset.add); } else if(s){ App.go('planner',{open:s.dataset.s}); } else if(day){ anchor=day.dataset.d; mode='day'; App.refresh(); } });
}};
})();
