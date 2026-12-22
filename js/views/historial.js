/* Historial de entrenamientos + analítica de contenidos */
(function(){
'use strict';
let tab='sesiones', catF='';
function logModal(s){
  const L=Object.assign({done:{},modifications:'',worked:'',notWorked:'',difficulties:'',pending:'',rating:0,attendance:''},s.log||{});
  const items=(s.blocks||[]).flatMap(b=>b.items.map(i=>({b:b.name,i})));
  UI.modal({title:'Registro: '+U.esc(s.name),wide:true,html:`<p class="muted">${U.fmtDateLong(s.date)} · Marcá lo que realmente se hizo y anotá lo que pasó.</p>
   <h3>Ejercicios realizados</h3><div class="checks" style="margin:8px 0 14px;flex-direction:column;align-items:stretch">${items.map(x=>`<label style="border-radius:10px"><input type="checkbox" data-i="${x.i.id}" ${L.done[x.i.id]!==false?'checked':''}> <b>${U.esc(x.i.name||'Ejercicio')}</b> <span class="faint small">· ${U.esc(x.b)} · ${x.i.duration||0} min</span></label>`).join('')||'<span class="muted">La sesión no tiene ejercicios.</span>'}</div>
   <div class="fg"><div><label class="f">Asistencia (jugadores)</label><input type="number" id="l-att" value="${U.esc(L.attendance)}"></div><div><label class="f">Valoración (1-5)</label><select id="l-r">${UI.opts([1,2,3,4,5].map(String),String(L.rating||''),'—')}</select></div>
   <div class="full"><label class="f">Modificaciones sobre la marcha</label><textarea id="l-m">${U.esc(L.modifications)}</textarea></div>
   <div class="full"><label class="f">Qué funcionó</label><textarea id="l-w">${U.esc(L.worked)}</textarea></div>
   <div class="full"><label class="f">Qué no funcionó</label><textarea id="l-nw">${U.esc(L.notWorked)}</textarea></div>
   <div class="full"><label class="f">Dificultades observadas</label><textarea id="l-d">${U.esc(L.difficulties)}</textarea></div>
   <div class="full"><label class="f">Objetivos pendientes para la próxima sesión</label><textarea id="l-p">${U.esc(L.pending)}</textarea></div></div>`,
   actions:[{label:'Cancelar',cls:'ghost'},{label:'Guardar registro',onClick:m=>{ const q=x=>m.el.querySelector(x).value.trim(); const done={}; m.el.querySelectorAll('[data-i]').forEach(c=>done[c.dataset.i]=c.checked);
     s.log={done,attendance:q('#l-att'),rating:Number(q('#l-r'))||0,modifications:q('#l-m'),worked:q('#l-w'),notWorked:q('#l-nw'),difficulties:q('#l-d'),pending:q('#l-p')}; s.status='realizado'; s.updated=Date.now(); Store.save(); Store.log('Sesión realizada: '+s.name); UI.toast('Registro guardado'); App.refresh(); }}]});
}
function analytics(S){
  const ses=S.sessions.filter(s=>s.status==='realizado'&&(!catF||s.categoryId===catF)); const typeCnt={},subCnt={},exCnt={},catMin={},methCnt={};
  ses.forEach(s=>{ (s.blocks||[]).forEach(b=>b.items.forEach(i=>{ if(s.log&&s.log.done&&s.log.done[i.id]===false) return; catMin[UI.catName(s.categoryId)||'Sin categoría']=(catMin[UI.catName(s.categoryId)||'Sin categoría']||0)+(i.duration||0);
    const e=i.exerciseId&&Store.get('exercises',i.exerciseId); if(!e) return; typeCnt[Shared.typeLabel(e.type)]=(typeCnt[Shared.typeLabel(e.type)]||0)+(i.duration||0); if(e.subtype) subCnt[e.subtype]=(subCnt[e.subtype]||0)+(i.duration||0); exCnt[e.id]=(exCnt[e.id]||0)+1; if(e.method) methCnt[e.method]=(methCnt[e.method]||0)+1; })); });
  const bars=(o,cls)=>{ const e=Object.entries(o).sort((a,b)=>b[1]-a[1]); const mx=Math.max(1,...e.map(x=>x[1])); return e.map(([k,v])=>`<div class="bar-row"><span class="lab" title="${U.esc(k)}">${U.esc(k)}</span><div class="bar"><i class="${cls||''}" style="width:${v/mx*100}%"></i></div><b>${v}</b></div>`).join('')||'<p class="muted">Sin datos todavía. Marcá sesiones como realizadas con ejercicios de la biblioteca.</p>'; };
  const lastUse={}; S.sessions.filter(s=>s.status==='realizado').forEach(s=>Shared.sessionExerciseIds(s).forEach(id=>{ if(!lastUse[id]||lastUse[id]<s.date) lastUse[id]=s.date; }));
  const cut=U.addDays(U.todayISO(),-30); const stale=S.exercises.filter(e=>!lastUse[e.id]||lastUse[e.id]<cut).slice(0,12);
  const top=Object.entries(exCnt).sort((a,b)=>b[1]-a[1]).slice(0,8);
  return `<div class="grid g2"><div class="card"><h3 style="margin-bottom:8px">Minutos por tipo de contenido</h3>${bars(typeCnt)}</div><div class="card"><h3 style="margin-bottom:8px">Minutos por subtipo</h3>${bars(subCnt,'b')}</div>
  <div class="card"><h3 style="margin-bottom:8px">Minutos por categoría</h3>${bars(catMin,'o')}</div><div class="card"><h3 style="margin-bottom:8px">Métodos utilizados (n.º de veces)</h3>${bars(methCnt,'b')}</div>
  <div class="card"><h3 style="margin-bottom:8px">Ejercicios más repetidos</h3>${top.map(([id,n])=>`<div class="list-item"><div style="flex:1">${U.esc((Store.get('exercises',id)||{}).name||'(eliminado)')}</div><span class="chip">${n} veces</span></div>`).join('')||'<p class="muted">Sin datos.</p>'}</div>
  <div class="card"><h3 style="margin-bottom:8px">Sin trabajar hace más de 30 días</h3>${stale.map(e=>`<div class="list-item"><div style="flex:1">${U.esc(e.name)}<div class="small muted">${lastUse[e.id]?'Última vez: '+U.fmtDate(lastUse[e.id]):'Nunca usado'}</div></div></div>`).join('')||'<p class="muted">Nada pendiente de retomar.</p>'}</div></div>`;
}
Views.historial={logModal,render(el){
  const S=Store.state; const done=S.sessions.filter(s=>s.status==='realizado'&&(!catF||s.categoryId===catF)).sort((a,b)=>b.date.localeCompare(a.date));
  el.innerHTML=`<div class="page-head"><div><h1>Historial</h1><p>Entrenamientos realizados, observaciones y analítica de contenidos.</p></div><div class="actions"><select id="h-c" style="width:auto">${UI.catOpts(catF,'Todas las categorías')}</select></div></div>
   <div class="tabs"><button data-t="sesiones" class="${tab==='sesiones'?'on':''}">Sesiones realizadas</button><button data-t="analitica" class="${tab==='analitica'?'on':''}">Analítica de contenidos</button></div>
   ${tab==='analitica'?analytics(S):done.length?done.map(s=>{const L=s.log||{};const nd=Object.values(L.done||{}).filter(x=>x===false).length;return `<div class="card" style="margin-bottom:12px"><div class="row sp"><div><h3>${U.esc(s.name)}</h3><div class="small muted">${U.fmtDateLong(s.date)} · ${Shared.sessionDuration(s)} min ${UI.catChip(s.categoryId)} ${L.rating?'· '+'★'.repeat(L.rating):''} ${L.attendance?'· '+L.attendance+' jugadores':''}</div></div><div class="row"><button class="btn ghost sm" data-a="log" data-id="${s.id}">${UI.icon('edit',14)} Registro</button><button class="btn ghost sm" data-a="open" data-id="${s.id}">Abrir plan</button></div></div>
     ${nd?`<div class="small" style="margin-top:6px"><span class="chip warn">${nd} ejercicio(s) no realizados</span></div>`:''}
     ${[['Funcionó',L.worked],['No funcionó',L.notWorked],['Dificultades',L.difficulties],['Modificaciones',L.modifications],['Pendiente próxima sesión',L.pending]].filter(x=>x[1]).map(x=>`<div class="small" style="margin-top:6px"><b>${x[0]}:</b> ${U.esc(x[1])}</div>`).join('')}</div>`;}).join(''):UI.empty('clock','Todavía no hay entrenamientos realizados','Cuando termines una sesión, marcala como realizada en el Planner y completá el registro.','')}`;
  el.onclick=e=>{ const t=e.target.closest('[data-a],[data-t]'); if(!t) return; if(t.dataset.t){tab=t.dataset.t;App.refresh();return;} const s=Store.get('sessions',t.dataset.id); if(t.dataset.a==='log') logModal(s); else App.go('planner',{open:s.id}); };
  el.querySelector('#h-c').onchange=e=>{catF=e.target.value;App.refresh();};
}};
})();
