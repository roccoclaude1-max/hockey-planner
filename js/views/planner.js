/* Planner: constructor de sesiones */
(function(){
'use strict';
let cur=null, listQ='', dragB=null, dragI=null;
const newBlock=(k)=>{const t=DOM.blockType(k);return {id:U.uid('b'),type:k,name:t.label,items:[]};};
function createSession(pre){
  const s=Store.add('sessions',Object.assign({name:'Nueva sesión',categoryId:'',date:U.todayISO(),totalDuration:90,generalObjective:'',specificObjectives:'',materials:'',observations:'',status:'planificado',
    blocks:['calor','activacion','tecnica','tactica','juego','calma'].map(newBlock)},pre||{}));
  Store.log('Nueva sesión: '+s.name); return s;
}
function linkEvent(s){ // vincula la sesión con un evento del calendario
  let ev=s.eventId&&Store.get('events',s.eventId);
  if(!ev) ev=Store.state.events.find(e=>e.sessionId===s.id);
  if(ev) Store.update('events',ev.id,{date:s.date,categoryId:s.categoryId,title:ev.title||s.name,sessionId:s.id});
  else { ev=Store.add('events',{type:'entrenamiento',title:s.name,date:s.date,time:'',categoryId:s.categoryId,sessionId:s.id,objective:s.generalObjective}); }
  s.eventId=ev.id; Store.save(); return ev;
}
function totalOf(s){return Shared.sessionDuration(s);}
Views.planner={render(el,params){
  const S=Store.state;
  if(params&&params.nuevo){ let pre={}; if(params.fromEvent){const ev=Store.get('events',params.fromEvent); if(ev) pre={date:ev.date,categoryId:ev.categoryId||'',name:ev.title||'Entrenamiento',eventId:ev.id,generalObjective:ev.objective||''};} const s=createSession(pre); if(pre.eventId) Store.update('events',pre.eventId,{sessionId:s.id}); cur=s.id; }
  else if(params&&params.open) cur=params.open;
  if(cur&&!Store.get('sessions',cur)) cur=null;
  const q=U.norm(listQ); const list=S.sessions.filter(s=>!q||U.norm(s.name+' '+UI.catName(s.categoryId)).includes(q)).sort((a,b)=>b.date.localeCompare(a.date));
  el.innerHTML=`<div class="page-head"><div><h1>Planner</h1><p>Armá sesiones por bloques con ejercicios de tu biblioteca o libres. Todo se guarda solo.</p></div><div class="actions"><button class="btn" id="p-new">${UI.icon('plus',16)} Nueva sesión</button></div></div>
  <div class="planner"><aside class="sess-list card" style="padding:12px"><input type="search" id="p-q" placeholder="Buscar sesión…" value="${U.esc(listQ)}" style="margin-bottom:10px">
   ${list.map(s=>`<div class="sess-item ${s.id===cur?'on':''}" data-id="${s.id}"><b>${U.esc(s.name)}</b><div class="small muted">${U.fmtDate(s.date)} · ${totalOf(s)} min</div><div class="row" style="gap:4px;margin-top:4px">${UI.catChip(s.categoryId)}<span class="chip ${s.status==='realizado'?'':'warn'}">${s.status==='realizado'?'Realizada':'Planificada'}</span></div></div>`).join('')||'<p class="muted small">No hay sesiones todavía.</p>'}</aside>
   <section id="p-ed"></section></div>`;
  el.querySelector('#p-new').onclick=()=>{cur=createSession().id;App.refresh();};
  el.querySelector('#p-q').oninput=U.debounce(e=>{listQ=e.target.value;const a=document.getElementById('p-q');const p=a.selectionStart;App.refresh();const n=document.getElementById('p-q');n.focus();n.setSelectionRange(p,p);},200);
  el.querySelector('.sess-list').onclick=e=>{const it=e.target.closest('.sess-item'); if(it){cur=it.dataset.id;App.refresh();}};
  editor(el.querySelector('#p-ed'));
}};
function editor(box){
  const s=cur&&Store.get('sessions',cur);
  if(!s){ box.innerHTML=UI.empty('planner','Elegí o creá una sesión','Seleccioná una sesión de la lista o creá una nueva con bloques predefinidos.','<br><button class="btn" id="e-new">'+UI.icon('plus',16)+' Nueva sesión</button>'); const b=box.querySelector('#e-new'); if(b) b.onclick=()=>{cur=createSession().id;App.refresh();}; return; }
  const total=totalOf(s);
  box.innerHTML=`<div class="card" style="margin-bottom:14px"><div class="fg">
   <div class="full"><label class="f">Nombre de la sesión</label><input type="text" id="s-name" value="${U.esc(s.name)}" style="font-weight:700;font-size:16px"></div>
   <div><label class="f">Categoría</label><select id="s-cat">${UI.catOpts(s.categoryId,'— sin categoría —')}</select></div>
   <div><label class="f">Fecha</label><input type="date" id="s-date" value="${s.date}"></div>
   <div><label class="f">Duración total prevista (min)</label><input type="number" id="s-tot" min="0" value="${s.totalDuration||''}"></div>
   <div><label class="f">Estado</label><select id="s-st">${UI.opts([{value:'planificado',label:'Planificada'},{value:'realizado',label:'Realizada'}],s.status)}</select></div>
   <div class="full"><label class="f">Objetivo general</label><input type="text" id="s-go" value="${U.esc(s.generalObjective)}"></div>
   <div class="full"><label class="f">Objetivos específicos (uno por línea)</label><textarea id="s-so">${U.esc(s.specificObjectives)}</textarea></div>
   <div><label class="f">Materiales adicionales</label><input type="text" id="s-mat" value="${U.esc(s.materials)}" placeholder="separados por coma"></div>
   <div><label class="f">Observaciones</label><input type="text" id="s-obs" value="${U.esc(s.observations)}"></div></div></div>
  <div class="card" style="margin-bottom:14px"><div class="row sp" style="margin-bottom:8px"><h3>Línea de tiempo · <span id="s-sum">${total}</span> min${s.totalDuration?` de ${s.totalDuration}`:''}</h3><span class="small ${s.totalDuration&&total>s.totalDuration?'chip danger':'muted'}" id="s-warn">${s.totalDuration&&total>s.totalDuration?'Excede la duración prevista en '+(total-s.totalDuration)+' min':s.totalDuration&&total<s.totalDuration?'Faltan '+(s.totalDuration-total)+' min por planificar':''}</span></div>
   <div class="timeline">${(s.blocks||[]).map(b=>{const d=U.sum(b.items.map(i=>i.duration));return d?`<div style="flex:${d};background:${DOM.blockType(b.type).color}" title="${U.esc(b.name)} · ${d} min">${U.esc(b.name)} ${d}'</div>`:'';}).join('')||'<div style="flex:1;color:#7a8c81;background:none">Sin ejercicios aún</div>'}</div></div>
  <div id="s-blocks"></div>
  <div class="card"><div class="row"><select id="s-addt" style="width:auto">${DOM.BLOCK_TYPES.map(b=>`<option value="${b.key}">${b.label}</option>`).join('')}</select><button class="btn soft" id="s-addb">${UI.icon('plus',15)} Agregar bloque</button><span style="flex:1"></span>
   <button class="btn ghost" id="s-prev">${UI.icon('eye',15)} Vista previa / PDF</button><button class="btn ghost" id="s-day">${UI.icon('print',15)} Planilla del día</button><button class="btn ghost" id="s-dup">${UI.icon('copy',15)} Duplicar</button><button class="btn ghost" id="s-cal">${UI.icon('cal',15)} ${s.eventId||Store.state.events.some(e=>e.sessionId===s.id)?'Actualizar en calendario':'Agendar en calendario'}</button><button class="btn" id="s-done">${UI.icon('check',15)} ${s.status==='realizado'?'Editar registro':'Marcar como realizada'}</button><button class="btn danger" id="s-del">${UI.icon('trash',15)}</button></div></div>`;
  const q=(x)=>box.querySelector(x), upd=(k,v)=>{s[k]=v;s.updated=Date.now();Store.save();};
  q('#s-name').oninput=e=>upd('name',e.target.value); q('#s-cat').onchange=e=>{upd('categoryId',e.target.value);}; q('#s-date').onchange=e=>upd('date',e.target.value||U.todayISO());
  q('#s-tot').oninput=e=>{upd('totalDuration',Number(e.target.value)||0);}; q('#s-tot').onchange=()=>App.refresh();
  q('#s-st').onchange=e=>{ if(e.target.value==='realizado'){ upd('status','realizado'); Views.historial.logModal(s); } else upd('status','planificado'); App.refresh(); };
  q('#s-go').oninput=e=>upd('generalObjective',e.target.value); q('#s-so').oninput=e=>upd('specificObjectives',e.target.value); q('#s-mat').oninput=e=>upd('materials',e.target.value); q('#s-obs').oninput=e=>upd('observations',e.target.value);
  q('#s-addb').onclick=()=>{ s.blocks.push(newBlock(q('#s-addt').value)); Store.save(); App.refresh(); };
  q('#s-prev').onclick=()=>Print.preview(s.name,Shared.sessionPrint(s));
  q('#s-day').onclick=()=>Print.preview('Planilla del día · '+s.name,Shared.dayPrint(s));
  q('#s-dup').onclick=()=>{ const c=JSON.parse(JSON.stringify(s)); delete c.id; delete c.eventId; delete c.log; c.name=s.name+' (copia)'; c.status='planificado'; c.blocks.forEach(b=>{b.id=U.uid('b');b.items.forEach(i=>i.id=U.uid('i'));}); cur=Store.add('sessions',c).id; UI.toast('Sesión duplicada'); App.refresh(); };
  q('#s-cal').onclick=()=>{ linkEvent(s); UI.toast('Sesión agendada en el calendario'); Store.log('Sesión agendada: '+s.name); App.refresh(); };
  q('#s-done').onclick=()=>{ if(s.status!=='realizado') upd('status','realizado'); Views.historial.logModal(s); };
  q('#s-del').onclick=async()=>{ if(await UI.confirm(`¿Eliminar la sesión <b>${U.esc(s.name)}</b>? También se quitará del calendario.`,'Eliminar',true)){ Store.state.events.forEach(e=>{if(e.sessionId===s.id)e.sessionId='';}); Store.remove('sessions',s.id); cur=null; Store.log('Sesión eliminada'); App.refresh(); } };
  drawBlocks(box.querySelector('#s-blocks'),s);
}
function drawBlocks(box,s){
  box.innerHTML=s.blocks.map((b,bi)=>{const bt=DOM.blockType(b.type); return `<div class="block" data-bi="${bi}" style="border-left-color:${bt.color}" draggable="true">
   <div class="block-h"><span class="grip" title="Arrastrar para reordenar">${UI.icon('grip',18)}</span><input class="t" data-bn="${bi}" value="${U.esc(b.name)}"><span class="chip gray">${U.sum(b.items.map(i=>i.duration))} min</span>
    <div class="row" style="gap:4px"><button class="btn ghost icon sm" data-a="up" data-bi="${bi}" title="Subir">${UI.icon('up',14)}</button><button class="btn ghost icon sm" data-a="dn" data-bi="${bi}" title="Bajar" style="transform:rotate(180deg)">${UI.icon('up',14)}</button><button class="btn ghost icon sm" data-a="bdup" data-bi="${bi}" title="Duplicar bloque">${UI.icon('copy',14)}</button><button class="btn ghost icon sm" data-a="bdel" data-bi="${bi}" title="Eliminar bloque">${UI.icon('trash',14)}</button></div></div>
   <div class="block-b"><div class="items" data-bi="${bi}">${b.items.map((it,ii)=>{const e=it.exerciseId&&Store.get('exercises',it.exerciseId);return `<div class="item ${e?'':'free'}" draggable="true" data-bi="${bi}" data-ii="${ii}"><span class="grip">${UI.icon('grip',16)}</span><span class="mv"><button class="btn ghost icon sm" data-a="iup" data-bi="${bi}" data-ii="${ii}" title="Subir" aria-label="Subir">${UI.icon('up',14)}</button><button class="btn ghost icon sm" data-a="idn" data-bi="${bi}" data-ii="${ii}" title="Bajar" aria-label="Bajar" style="transform:rotate(180deg)">${UI.icon('up',14)}</button></span><div class="nm"><b>${U.esc(it.name||(e&&e.name)||'Ejercicio')}</b><span class="small muted">${e?Shared.typeLabel(e.type)+(e.subtype?' · '+U.esc(e.subtype):''):'Ejercicio libre'}</span></div><input type="number" class="mini-in" min="0" value="${it.duration||0}" data-d="${bi}:${ii}" title="Minutos"><span class="small muted">min</span><button class="btn ghost icon sm" data-a="inote" data-bi="${bi}" data-ii="${ii}" title="Nota">${UI.icon('note',14)}</button><button class="btn ghost icon sm" data-a="idup" data-bi="${bi}" data-ii="${ii}" title="Duplicar">${UI.icon('copy',14)}</button><button class="btn ghost icon sm" data-a="idel" data-bi="${bi}" data-ii="${ii}" title="Quitar">${UI.icon('x',14)}</button></div>`;}).join('')||'<div class="small faint" style="padding:6px">Bloque vacío. Agregá ejercicios.</div>'}</div>
    <div class="row"><button class="btn soft sm" data-a="addlib" data-bi="${bi}">${UI.icon('book',14)} De la biblioteca</button><button class="btn ghost sm" data-a="addfree" data-bi="${bi}">${UI.icon('plus',14)} Ejercicio libre</button></div></div></div>`;}).join('')||UI.empty('planner','Sin bloques','Agregá un bloque para comenzar.','');
  const refresh=()=>{Store.save();App.refresh();};
  box.onclick=async e=>{ const t=e.target.closest('[data-a]'); if(!t) return; const a=t.dataset.a, bi=+t.dataset.bi, ii=+t.dataset.ii, b=s.blocks[bi];
   if(a==='up'&&bi>0){[s.blocks[bi-1],s.blocks[bi]]=[s.blocks[bi],s.blocks[bi-1]];refresh();} else if(a==='dn'&&bi<s.blocks.length-1){[s.blocks[bi+1],s.blocks[bi]]=[s.blocks[bi],s.blocks[bi+1]];refresh();}
   else if(a==='bdup'){const c=JSON.parse(JSON.stringify(b));c.id=U.uid('b');c.items.forEach(i=>i.id=U.uid('i'));c.name+=' (copia)';s.blocks.splice(bi+1,0,c);refresh();}
   else if(a==='bdel'){ if(!b.items.length||await UI.confirm(`¿Eliminar el bloque <b>${U.esc(b.name)}</b> con ${b.items.length} ejercicio(s)?`,'Eliminar',true)){s.blocks.splice(bi,1);refresh();} }
   else if(a==='addlib'){ Shared.pickExercise(ex=>{ b.items.push({id:U.uid('i'),exerciseId:ex.id,name:ex.name,duration:ex.duration||10,notes:''}); Store.save(); App.refresh(); },{multi:true}); }
   else if(a==='addfree'){ const n=await UI.prompt('Ejercicio libre','Nombre del ejercicio'); if(n){ b.items.push({id:U.uid('i'),exerciseId:null,name:n,duration:10,notes:''}); refresh(); } }
   else if(a==='iup'&&ii>0){ [b.items[ii-1],b.items[ii]]=[b.items[ii],b.items[ii-1]]; refresh(); } else if(a==='idn'&&ii<b.items.length-1){ [b.items[ii+1],b.items[ii]]=[b.items[ii],b.items[ii+1]]; refresh(); }
   else if(a==='idel'){ b.items.splice(ii,1); refresh(); } else if(a==='idup'){ b.items.splice(ii+1,0,Object.assign({},b.items[ii],{id:U.uid('i')})); refresh(); }
   else if(a==='inote'){ const v=await UI.prompt('Nota del ejercicio en esta sesión','Nota',b.items[ii].notes||''); if(v!==null){ b.items[ii].notes=v; Store.save(); UI.toast('Nota guardada'); } } };
  box.oninput=e=>{ if(e.target.dataset.bn!==undefined){ s.blocks[+e.target.dataset.bn].name=e.target.value; Store.save(); } };
  box.onchange=e=>{ if(e.target.dataset.d){ const [bi,ii]=e.target.dataset.d.split(':').map(Number); s.blocks[bi].items[ii].duration=Math.max(0,Number(e.target.value)||0); refresh(); } };
  // drag & drop
  box.addEventListener('dragstart',e=>{ const it=e.target.closest('.item'), bl=e.target.closest('.block'); if(it){dragI={bi:+it.dataset.bi,ii:+it.dataset.ii};dragB=null;it.classList.add('dragging');e.dataTransfer.setData('text/plain','i');} else if(bl&&e.target===bl){dragB=+bl.dataset.bi;dragI=null;bl.classList.add('dragging');e.dataTransfer.setData('text/plain','b');} e.dataTransfer.effectAllowed='move'; });
  box.addEventListener('dragend',()=>{dragI=null;dragB=null;box.querySelectorAll('.dragging,.drag-over').forEach(x=>x.classList.remove('dragging','drag-over'));});
  box.addEventListener('dragover',e=>{ if(dragI===null&&dragB===null) return; const tgt=dragI?(e.target.closest('.item')||e.target.closest('.block')):e.target.closest('.block'); if(!tgt) return; e.preventDefault(); box.querySelectorAll('.drag-over').forEach(x=>x.classList.remove('drag-over')); tgt.classList.add('drag-over'); });
  box.addEventListener('drop',e=>{ e.preventDefault();
   if(dragI){ const ti=e.target.closest('.item'), tb=e.target.closest('.block'); if(!tb) return; const toB=+tb.dataset.bi; const toI=ti?+ti.dataset.ii:s.blocks[toB].items.length; const [m]=s.blocks[dragI.bi].items.splice(dragI.ii,1); let idx=toI; if(dragI.bi===toB&&dragI.ii<toI) idx--; s.blocks[toB].items.splice(idx,0,m); dragI=null; refresh(); }
   else if(dragB!==null){ const tb=e.target.closest('.block'); if(!tb) return; const to=+tb.dataset.bi; const [m]=s.blocks.splice(dragB,1); s.blocks.splice(to,0,m); dragB=null; refresh(); } });
}
Views.planner.linkEvent=linkEvent;
})();
