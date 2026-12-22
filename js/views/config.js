/* Configuración: general, respaldo e inventario */
(function(){
'use strict';
let tab='general';
function citKeys(){ const o={}; ['citacion-roster-v2','citacion-matches-v2'].forEach(k=>{ try{ const v=localStorage.getItem(k); if(v) o[k]=v; }catch(e){} }); return o; }
function nextSessionMaterials(){ const t=U.todayISO(); const s=Store.state.sessions.filter(x=>x.date>=t&&x.status!=='realizado').sort((a,b)=>a.date.localeCompare(b.date))[0]; if(!s) return null;
  const m=U.uniq((s.blocks||[]).flatMap(b=>b.items.flatMap(i=>{const e=i.exerciseId&&Store.get('exercises',i.exerciseId);return e?e.materials||[]:[];})).concat(U.csv(s.materials))); return {s,m}; }
Views.config={render(el){
  const S=Store.state, st=S.settings;
  el.innerHTML=`<div class="page-head"><div><h1>Configuración</h1><p>Datos del entrenador, respaldo e inventario de materiales.</p></div></div>
  <div class="tabs">${[['general','General'],['respaldo','Respaldo de datos'],['inventario','Inventario de materiales']].map(([k,l])=>`<button data-t="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div><div id="cf"></div>`;
  el.querySelectorAll('.tabs [data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;App.refresh();});
  const box=el.querySelector('#cf'), q=x=>box.querySelector(x);
  if(tab==='general'){
    box.innerHTML=`<div class="card" style="max-width:640px"><div class="fg"><div class="full"><label class="f">Nombre del entrenador/a</label><input type="text" id="g-c" value="${U.esc(st.coach)}"></div><div class="full"><label class="f">Club</label><input type="text" id="g-k" value="${U.esc(st.club)}"></div><div class="full"><label class="f">Dirección web de la app (opcional, para los QR)</label><input type="text" id="g-u" value="${U.esc(st.baseUrl||'')}" placeholder="https://…/hockey-planner/"><div class="small muted" style="margin-top:4px">Si publicás la app en internet, pegá acá su dirección y los QR de la planilla apuntarán a los videos guardados. Si la dejás vacía, el QR usa el link de la publicación de Instagram cuando el ejercicio lo tiene.</div></div></div><p class="small muted">Se muestran en los PDF y el saludo de inicio.</p></div>`;
    q('#g-c').oninput=e=>{st.coach=e.target.value;Store.save();}; q('#g-k').oninput=e=>{st.club=e.target.value;Store.save();}; q('#g-u').oninput=e=>{st.baseUrl=e.target.value.trim();Store.save();};
  } else if(tab==='respaldo'){
    box.innerHTML=`<div class="grid g2"><div class="card"><h3>Exportar respaldo</h3><p class="muted">Descarga un archivo con todo: ejercicios, sesiones, calendario, categorías, notas, historial, inventario y los datos de Citaciones. Guardalo en un lugar seguro (por ejemplo tu Drive).</p><button class="btn" id="b-ex">${UI.icon('down',16)} Descargar respaldo</button></div>
    <div class="card"><h3>Importar respaldo</h3><p class="muted">Reemplaza los datos actuales por los del archivo. Se recomienda descargar un respaldo antes.</p><input type="file" id="b-file" accept=".json"><div style="margin-top:10px"><button class="btn ghost" id="b-im">${UI.icon('up',16)} Importar</button></div></div>
    <div class="card"><h3>Estado del guardado</h3><p class="muted">Los datos se guardan automáticamente en este navegador (${Store.backend==='idb'?'IndexedDB':'localStorage'}). No se pierden al cerrar la pestaña. Si limpiás los datos del navegador se borran: por eso conviene respaldar.</p></div>
    <div class="card"><h3>Borrar todo</h3><p class="muted">Elimina todos los datos de la plataforma en este navegador.</p><button class="btn danger" id="b-wipe">${UI.icon('trash',15)} Borrar todos los datos</button></div></div>`;
    q('#b-ex').onclick=()=>{ const d={app:'hockey-planner',version:1,exportado:new Date().toISOString(),estado:S,citaciones:citKeys()}; U.download('hockey-planner-respaldo-'+U.todayISO()+'.json',JSON.stringify(d),'application/json'); UI.toast('Respaldo descargado'); };
    q('#b-im').onclick=async()=>{ const f=q('#b-file').files[0]; if(!f){UI.toast('Elegí un archivo primero','err');return;}
      try{ const d=JSON.parse(await U.readText(f)); if(d.app!=='hockey-planner'||!d.estado) throw new Error('No es un respaldo de Hockey Planner'); if(!await UI.confirm('Se reemplazarán TODOS los datos actuales por los del respaldo. ¿Continuar?','Importar',true)) return;
        Store.replaceAll(d.estado); Object.entries(d.citaciones||{}).forEach(([k,v])=>{try{localStorage.setItem(k,v);}catch(e){}}); await Store.flush(); UI.toast('Respaldo importado. Recargando…'); setTimeout(()=>location.reload(),700); }catch(e){ UI.toast('No se pudo importar: '+e.message,'err'); } };
    q('#b-wipe').onclick=async()=>{ if(await UI.confirm('Esto borra ejercicios, sesiones, calendario, notas y todo lo demás. No se puede deshacer. ¿Seguro?','Borrar todo',true)){ Store.replaceAll(DOM.defaults()); await Store.flush(); ['citacion-roster-v2','citacion-matches-v2'].forEach(k=>{try{localStorage.removeItem(k);}catch(e){}}); setTimeout(()=>location.reload(),300); } };
  } else if(tab==='inventario'){
    const nm=nextSessionMaterials();
    box.innerHTML=`<div class="grid g2"><div class="card"><div class="card-h"><h3>Inventario</h3><button class="btn sm" id="v-add">${UI.icon('plus',14)} Agregar</button></div>${S.inventory.map(i=>`<div class="list-item"><div style="flex:1"><b>${U.esc(i.name)}</b>${i.note?`<div class="small muted">${U.esc(i.note)}</div>`:''}</div><input type="number" class="mini-in" min="0" value="${i.qty}" data-q="${i.id}"><button class="btn ghost icon sm" data-d="${i.id}">${UI.icon('trash',14)}</button></div>`).join('')||'<p class="muted">Cargá los materiales que tiene el club (conos, bochas, aros, arcos…).</p>'}</div>
    <div class="card"><h3 style="margin-bottom:8px">Materiales de la próxima sesión</h3>${nm?`<p class="small muted">${U.esc(nm.s.name)} · ${U.fmtDate(nm.s.date)}</p>${nm.m.map(x=>{const have=S.inventory.find(i=>U.norm(x).includes(U.norm(i.name))||U.norm(i.name).includes(U.norm(x)));return `<div class="list-item"><span class="chip ${have?'':'warn'}">${have?'Disponible ('+have.qty+')':'No figura'}</span><div>${U.esc(x)}</div></div>`;}).join('')||'<p class="muted">La sesión no declara materiales.</p>'}`:'<p class="muted">No hay sesiones próximas planificadas.</p>'}</div></div>`;
    q('#v-add').onclick=()=>{ UI.modal({title:'Nuevo material',html:`<div class="fg"><div class="full"><label class="f">Nombre *</label><input type="text" id="v-n"></div><div><label class="f">Cantidad</label><input type="number" id="v-q" value="1" min="0"></div><div><label class="f">Nota</label><input type="text" id="v-o"></div></div>`,actions:[{label:'Cancelar',cls:'ghost'},{label:'Guardar',onClick:m=>{const n=m.el.querySelector('#v-n').value.trim(); if(!n){UI.toast('Poné un nombre','err');return false;} Store.add('inventory',{name:n,qty:Number(m.el.querySelector('#v-q').value)||0,note:m.el.querySelector('#v-o').value.trim()}); App.refresh();}}]}); };
    box.addEventListener('change',e=>{ if(e.target.dataset.q){ Store.update('inventory',e.target.dataset.q,{qty:Number(e.target.value)||0}); App.refresh(); } });
    box.addEventListener('click',e=>{ const d=e.target.closest('[data-d]'); if(d){ Store.remove('inventory',d.dataset.d); App.refresh(); } });
  }
}};
})();
