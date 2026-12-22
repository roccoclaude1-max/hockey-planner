/* Integración de Citaciones y Pizarra táctica (originales embebidos, sin reescribir) */
(function(){
'use strict';
const frames={}; const LOADED={};
function ensure(name){
  if(frames[name]) return frames[name];
  const holder=document.createElement('div'); holder.className='module-wrap hidden'; holder.dataset.m=name;
  holder.innerHTML=`<div class="module-bar"></div><div class="module-body"></div>`;
  const fr=document.createElement('iframe'); fr.className='module-frame'; fr.title=name==='citaciones'?'Citaciones':'Pizarra táctica';
  fr.setAttribute('allow','clipboard-write; fullscreen'); fr.srcdoc=name==='citaciones'?window.HTML_CITACIONES:window.HTML_PIZARRA;
  holder.querySelector('.module-body').appendChild(fr); document.getElementById('modules').appendChild(holder);
  fr.addEventListener('load',()=>{ LOADED[name]=true; if(name==='pizarra') afterPizarraLoad(); });
  frames[name]={holder,fr}; return frames[name];
}
const pz=()=>{const f=frames.pizarra; return f&&f.fr.contentWindow&&f.fr.contentWindow.HockeyBridge;};
function afterPizarraLoad(){ const c=App.pizarraCtx; if(c&&c.exId){ const e=Store.get('exercises',c.exId); if(e&&e.diagram&&pz()) pz().setData(e.diagram); if(e&&pz()) pz().setName(e.name); } }

/* ---- Citaciones <-> Calendario ---- */
function readCit(){ try{ const w=frames.citaciones&&frames.citaciones.fr.contentWindow; const ls=w?w.localStorage:localStorage; return {roster:JSON.parse(ls.getItem('citacion-roster-v2')||'[]'),matches:JSON.parse(ls.getItem('citacion-matches-v2')||'[]')}; }catch(e){ return {roster:[],matches:[]}; } }
function linkModal(){
  const {matches}=readCit();
  const rows=matches.map(m=>{ const lk=Store.state.citationLinks[m.id]||{}; return `<div class="list-item"><div style="flex:1"><b>${m.fecha?U.fmtDateLong(m.fecha):'Sin fecha'} ${U.esc(m.hora||'')}</b><div class="small muted">${U.esc(m.lugar||'Sin lugar')} · ${Object.values(m.sel||{}).filter(x=>x.on).length} convocados</div></div><select data-m="${m.id}" style="width:auto"><option value="">No agendar</option>${Store.state.categories.map(c=>`<option value="${c.id}" ${lk.categoryId===c.id?'selected':''}>${U.esc(c.name)}</option>`).join('')}<option value="_none" ${lk.on&&!lk.categoryId?'selected':''}>Agendar sin categoría</option></select></div>`; }).join('');
  UI.modal({title:'Vincular citaciones al calendario',html:matches.length?`<p class="muted">Elegí la categoría de cada citación para que aparezca como <b>Partido</b> en el calendario. Si cambiás la fecha en Citaciones, volvé a sincronizar.</p>${rows}`:UI.empty('users','No hay citaciones','Creá un bloque de partido dentro de Citaciones primero.',''),
   actions:[{label:'Cancelar',cls:'ghost'},{label:'Sincronizar',onClick:m=>{ const sel=m.el.querySelectorAll('select[data-m]'); sel.forEach(s=>{ const id=s.dataset.m, v=s.value, match=matches.find(x=>x.id===id); let ev=Store.state.events.find(e=>e.citacionId===id);
      if(!v){ if(ev) Store.remove('events',ev.id); delete Store.state.citationLinks[id]; return; }
      if(!match.fecha) return; const cat=v==='_none'?'':v; Store.state.citationLinks[id]={on:true,categoryId:cat};
      const d={type:'partido',title:'Partido'+(match.lugar?' · '+match.lugar:''),date:match.fecha,time:match.hora||'',categoryId:cat,citacionId:id,notes:match.lugar||''};
      if(ev) Store.update('events',ev.id,d); else Store.add('events',d); }); Store.save(); Store.log('Citaciones sincronizadas con el calendario'); UI.toast('Calendario actualizado'); }}]});
}
function saveToExercise(){
  const b=pz(); if(!b){UI.toast('La pizarra todavía no cargó.','err');return;}
  const data=b.getData(); if(!data.objects.length){UI.toast('La pizarra está vacía: dibujá algo primero.','err');return;}
  const png=b.getPng();
  const ctx=App.pizarraCtx;
  if(ctx&&ctx.exId&&Store.get('exercises',ctx.exId)){ const e=Store.get('exercises',ctx.exId); Store.update('exercises',e.id,{diagram:data,image:''}); UI.toast('Diagrama guardado en "'+e.name+'"'); Store.log('Diagrama actualizado: '+e.name); return; }
  const opts=Store.state.exercises.map(e=>({value:e.id,label:e.name}));
  UI.modal({title:'Guardar diagrama como ejercicio',html:`<div class="fg"><div class="full"><label class="f">Guardar en…</label><select id="sv-t"><option value="">Ejercicio nuevo</option>${opts.map(o=>`<option value="${o.value}">${U.esc(o.label)}</option>`).join('')}</select></div><div class="full" id="sv-nw"><label class="f">Nombre del nuevo ejercicio</label><input type="text" id="sv-n" value="${U.esc(data.name||'')}"></div></div><img src="${png}" style="width:100%;margin-top:10px;border-radius:10px">`,
   onOpen:m=>{ const t=m.el.querySelector('#sv-t'); t.onchange=()=>m.el.querySelector('#sv-nw').style.display=t.value?'none':'block'; },
   actions:[{label:'Cancelar',cls:'ghost'},{label:'Guardar',onClick:m=>{ const id=m.el.querySelector('#sv-t').value; if(id){ Store.update('exercises',id,{diagram:data,image:''}); UI.toast('Diagrama guardado'); App.pizarraCtx={exId:id}; }
     else { const n=m.el.querySelector('#sv-n').value.trim(); if(!n){UI.toast('Poné un nombre','err');return false;} const e=Store.add('exercises',{name:n,type:'tecnico',subtype:'',level:'Intermedio',origin:'propio',fav:false,categoryIds:[],tags:[],materials:[],steps:[],refs:[],diagram:data}); App.pizarraCtx={exId:e.id}; Store.log('Ejercicio creado desde la pizarra: '+n); UI.toast('Ejercicio creado. Completá la ficha en la biblioteca.'); } }}]});
}
function loadFromExercise(){
  const withD=Store.state.exercises.filter(e=>e.diagram);
  if(!withD.length){ UI.toast('Ningún ejercicio tiene diagrama guardado todavía.','err'); return; }
  UI.modal({title:'Abrir diagrama de un ejercicio',html:withD.map(e=>`<div class="list-item click" data-id="${e.id}"><div style="flex:1"><b>${U.esc(e.name)}</b><div class="small muted">${Shared.typeLabel(e.type)}</div></div></div>`).join(''),
   onOpen:m=>m.el.querySelectorAll('[data-id]').forEach(r=>r.onclick=()=>{ const e=Store.get('exercises',r.dataset.id); pz().setData(e.diagram); pz().setName(e.name); App.pizarraCtx={exId:e.id}; UI.toast('Diagrama cargado'); m.close(); }),actions:[{label:'Cerrar',cls:'ghost'}]});
}
Views.modulos={
  show(name){
    Object.keys(frames).forEach(k=>frames[k].holder.classList.add('hidden'));
    const f=ensure(name); f.holder.classList.remove('hidden'); const bar=f.holder.querySelector('.module-bar');
    if(name==='citaciones'){ bar.innerHTML=`<b>Citaciones</b><span class="muted small">Herramienta original integrada · se guarda en este navegador</span><span style="flex:1"></span><button class="btn soft sm" id="m-link">${UI.icon('cal',14)} Vincular al calendario</button>`; bar.querySelector('#m-link').onclick=linkModal; }
    else { const ctx=App.pizarraCtx&&Store.get('exercises',App.pizarraCtx.exId);
      bar.innerHTML=`<b>Pizarra táctica</b><span class="muted small">${ctx?'Editando diagrama de: <b>'+U.esc(ctx.name)+'</b>':'Herramienta original integrada'}</span><span style="flex:1"></span><button class="btn ghost sm" id="m-load">${UI.icon('book',14)} Abrir diagrama de ejercicio</button><button class="btn sm" id="m-save">${UI.icon('check',14)} Guardar en ejercicio</button>${ctx?`<button class="btn ghost sm" id="m-back">Volver a la biblioteca</button>`:''}`;
      bar.querySelector('#m-save').onclick=saveToExercise; bar.querySelector('#m-load').onclick=()=>{ if(!pz()){UI.toast('La pizarra todavía no cargó.','err');return;} loadFromExercise(); };
      const bk=bar.querySelector('#m-back'); if(bk) bk.onclick=()=>{ App.pizarraCtx=null; App.go('biblioteca',{open:ctx.id}); };
      if(LOADED.pizarra&&ctx&&ctx.diagram&&pz()&&App.pizarraCtx&&!App.pizarraCtx._applied){ pz().setData(ctx.diagram); pz().setName(ctx.name); }
      if(App.pizarraCtx) App.pizarraCtx._applied=true; }
    setTimeout(()=>{ try{ f.fr.contentWindow.dispatchEvent(new Event('resize')); if(name==='pizarra'&&pz()) pz().refresh(); }catch(e){} },60);
  },
  pizarraBridge:pz, readCit,
};
Views.citaciones={render(){}}; Views.pizarra={render(){}};
})();
