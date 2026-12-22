/* Categorías configurables */
(function(){
'use strict';
function form(c){
  const e=Object.assign({name:'',color:DOM.CAT_COLORS[Store.state.categories.length%DOM.CAT_COLORS.length],ageRange:'',notes:''},c||{});
  UI.modal({title:c?'Editar categoría':'Nueva categoría',html:`<div class="fg"><div class="full"><label class="f">Nombre *</label><input type="text" id="c-n" value="${U.esc(e.name)}" placeholder="ej. 7ma división, Sub 14, Mami hockey…"></div>
   <div><label class="f">Edades / descripción</label><input type="text" id="c-a" value="${U.esc(e.ageRange)}"></div>
   <div><label class="f">Color</label><div class="checks">${DOM.CAT_COLORS.map(x=>`<label style="padding:3px"><input type="radio" name="c-col" value="${x}" ${x===e.color?'checked':''} style="display:none"><span style="display:block;width:26px;height:26px;border-radius:50%;background:${x};outline:${x===e.color?'3px solid #14231b33':'none'}" data-sw></span></label>`).join('')}</div></div>
   <div class="full"><label class="f">Notas</label><textarea id="c-no">${U.esc(e.notes)}</textarea></div></div>`,
   onOpen:c2=>{ c2.el.querySelectorAll('[data-sw]').forEach(sw=>sw.onclick=()=>{ c2.el.querySelectorAll('[data-sw]').forEach(s=>s.style.outline='none'); sw.style.outline='3px solid #14231b33'; }); },
   actions:[{label:'Cancelar',cls:'ghost'},{label:'Guardar',onClick:(m)=>{ const n=m.el.querySelector('#c-n').value.trim(); if(!n){UI.toast('Poné un nombre','err');return false;}
     if(Store.state.categories.some(x=>x.id!==e.id&&U.norm(x.name)===U.norm(n))){UI.toast('Ya existe una categoría con ese nombre','err');return false;}
     const d={name:n,ageRange:m.el.querySelector('#c-a').value.trim(),notes:m.el.querySelector('#c-no').value.trim(),color:(m.el.querySelector('[name=c-col]:checked')||{}).value||e.color};
     if(c) Store.update('categories',c.id,d); else {Store.add('categories',d);Store.log('Nueva categoría: '+n);} App.refresh(); }}]});
}
function detail(c){
  const S=Store.state, ses=S.sessions.filter(s=>s.categoryId===c.id).sort((a,b)=>b.date.localeCompare(a.date));
  const exIds=U.uniq(ses.flatMap(Shared.sessionExerciseIds)); const exs=exIds.map(i=>Store.get('exercises',i)).filter(Boolean);
  UI.modal({title:U.esc(c.name),wide:true,html:`<p class="muted">${U.esc(c.ageRange||'')} ${U.esc(c.notes||'')}</p>
   <div class="grid g2"><div><h3>Planificaciones (${ses.length})</h3>${ses.map(s=>`<div class="list-item click" data-s="${s.id}"><div style="flex:1"><b>${U.esc(s.name)}</b><div class="small muted">${U.fmtDate(s.date)} · ${s.status==='realizado'?'Realizada':'Planificada'}</div></div></div>`).join('')||'<p class="muted">Sin sesiones asignadas.</p>'}</div>
   <div><h3>Ejercicios utilizados (${exs.length})</h3>${exs.map(e=>`<div class="list-item"><div style="flex:1"><b>${U.esc(e.name)}</b><div class="small muted">${Shared.typeLabel(e.type)}</div></div></div>`).join('')||'<p class="muted">Todavía no se usaron ejercicios.</p>'}</div></div>`,
   onOpen:m=>m.el.querySelectorAll('[data-s]').forEach(r=>r.onclick=()=>{m.close();App.go('planner',{open:r.dataset.s});}),actions:[{label:'Cerrar',cls:'ghost'}]});
}
Views.categorias={render(el){
  const S=Store.state;
  el.innerHTML=`<div class="page-head"><div><h1>Categorías</h1><p>Creá las categorías que usás en tu club. No hay categorías fijas: todo es editable.</p></div><div class="actions"><button class="btn" id="cat-new">${UI.icon('plus',16)} Nueva categoría</button></div></div>
  ${S.categories.length?`<div class="grid g3">${S.categories.map(c=>{const ns=S.sessions.filter(s=>s.categoryId===c.id).length,ne=S.events.filter(s=>s.categoryId===c.id).length;return `<div class="card" style="border-top:5px solid ${c.color}"><div class="card-h"><h2>${U.esc(c.name)}</h2><div class="row" style="gap:4px"><button class="btn ghost icon sm" data-a="edit" data-id="${c.id}" title="Editar">${UI.icon('edit',15)}</button><button class="btn ghost icon sm" data-a="del" data-id="${c.id}" title="Eliminar">${UI.icon('trash',15)}</button></div></div><p class="muted" style="margin:0 0 10px">${U.esc(c.ageRange||'Sin descripción')}</p><div class="row"><span class="chip">${ns} sesiones</span><span class="chip blue">${ne} eventos</span></div><div style="margin-top:12px"><button class="btn soft sm" data-a="det" data-id="${c.id}">Ver planificaciones y ejercicios</button></div></div>`;}).join('')}</div>`
  :UI.empty('tag','Todavía no hay categorías','Creá tu primera categoría (por ejemplo la división o el equipo que entrenás).','<br><button class="btn" data-a="new2">'+UI.icon('plus',16)+' Crear categoría</button>')}`;
  el.onclick=async ev=>{const t=ev.target.closest('[data-a],#cat-new'); if(!t)return; const a=t.dataset.a, id=t.dataset.id;
   if(t.id==='cat-new'||a==='new2') form(); else if(a==='edit') form(Store.get('categories',id)); else if(a==='det') detail(Store.get('categories',id));
   else if(a==='del'){ const c=Store.get('categories',id); const n=S.sessions.filter(s=>s.categoryId===id).length+S.events.filter(s=>s.categoryId===id).length;
     if(await UI.confirm(`¿Eliminar la categoría <b>${U.esc(c.name)}</b>?${n?` Hay ${n} sesiones/eventos asociados: quedarán sin categoría (no se borran).`:''}`,'Eliminar',true)){
      S.sessions.forEach(s=>{if(s.categoryId===id)s.categoryId='';}); S.events.forEach(s=>{if(s.categoryId===id)s.categoryId='';}); S.exercises.forEach(s=>{s.categoryIds=(s.categoryIds||[]).filter(x=>x!==id);}); S.notes.forEach(s=>{if(s.categoryId===id)s.categoryId='';});
      Store.remove('categories',id); App.refresh(); } } };
}};
})();
