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
  <div class="tabs">${[['general','General'],['nube','Nube (sincronizar)'],['respaldo','Respaldo de datos'],['inventario','Inventario de materiales']].map(([k,l])=>`<button data-t="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div><div id="cf"></div>`;
  el.querySelectorAll('.tabs [data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;App.refresh();});
  const box=el.querySelector('#cf'), q=x=>box.querySelector(x);
  if(tab==='nube'){
    const lastS=st.lastSync?new Date(st.lastSync).toLocaleString('es-AR'):'—';
    box.innerHTML=`<div class="card" style="max-width:760px"><h3>Sincronizar entre dispositivos (GitHub)</h3>
    <p class="muted">Guarda tus planificaciones, ejercicios, asistencia y jugadoras en un archivo de un repositorio de GitHub y los muestra en todos tus dispositivos. Los cambios y borrados de cada uno se combinan.</p>
    <div class="fg"><div class="full"><label class="f">Repositorio de datos (usuario/nombre)</label><input type="text" id="n-repo" value="${U.esc(st.ghRepo||Sync.REPO||'')}" placeholder="roccoclaude1-max/hockey-planner-datos"></div>
    <div class="full"><label class="f">Token de GitHub</label><input type="password" id="n-tok" value="${U.esc(st.ghToken||'')}" placeholder="github_pat_..." autocomplete="off"></div>
    <div class="full"><label class="f">Clave de cifrado (obligatoria si el repositorio es público; en uno privado es opcional)</label><input type="password" id="n-pass" value="${U.esc(st.ghPass||'')}" placeholder="una frase larga que solo vos sepas" autocomplete="off"></div></div>
    <p class="small muted" style="margin-top:10px">Estado: <b id="n-st">${U.esc(Sync.status)}</b> · Última sincronización: <b>${lastS}</b></p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn blue" id="n-go">${UI.icon('link',15)} Conectar y sincronizar</button><button class="btn ghost" id="n-off">Desconectar este dispositivo</button></div>
    <p class="small" id="n-msg" style="margin-top:10px"></p>
    <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line,#e3e8e5)"><h3 style="margin:0 0 6px">Conectar otro dispositivo (iPhone, otro navegador)</h3>
    <p class="small muted">Escribí la contraseña de la página, tocá "Mostrar QR" y escanealo con el otro dispositivo: queda con la sesión iniciada y la nube conectada, sin copiar nada. Hacelo también en el navegador en el que se abren los QR de la planilla (en el iPhone, Safari).</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input type="password" id="n-pw" placeholder="Contraseña de la página" autocomplete="off" style="max-width:240px"><button class="btn blue" id="n-qr">Mostrar QR</button><button class="btn ghost" id="n-cp" style="display:none">Copiar enlace</button></div>
    <div id="n-qrbox" style="margin-top:12px"></div></div>
    <details style="margin-top:14px"><summary><b>Cómo prepararlo (una sola vez)</b></summary><ol class="small" style="line-height:1.6">
    <li>En GitHub creá un repositorio <b>nuevo y aparte de la app</b> (por ejemplo <b>hockey-planner-datos</b>). Lo mejor es <b>privado</b>. Marcá "Add a README" para que no esté vacío.</li>
    <li>Andá a Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> → Generate new token.</li>
    <li>En "Repository access" elegí <b>Only select repositories</b> y marcá solo ese repositorio de datos. En "Permissions" → Repository permissions → <b>Contents: Read and write</b>.</li>
    <li>Copiá el token (empieza con github_pat_) y pegalo arriba, junto con el nombre del repositorio. Hacé lo mismo en cada dispositivo.</li>
    <li>Si el repositorio es público, escribí una clave de cifrado larga (la misma en todos los dispositivos): sin ella la app se niega a subir los datos.</li></ol>
    <p class="small muted">El token se guarda solo en este dispositivo y no se sincroniza. No uses un token con acceso al repositorio de la app: con ese cualquiera podría modificar la página.</p></details></div>`;
    const msg=(t,err)=>{const m=q('#n-msg'); m.textContent=t; m.style.color=err?'#b42318':'';};
    const save=()=>{ st.ghRepo=q('#n-repo').value.trim(); st.ghToken=q('#n-tok').value.trim(); st.ghPass=q('#n-pass').value.trim(); Store.save(); };
    ['#n-repo','#n-tok','#n-pass'].forEach(x=>q(x).onchange=save);
    q('#n-go').onclick=async()=>{ save(); if(!(st.ghRepo||Sync.REPO)||!st.ghToken){msg('Completá el repositorio y el token.',true);return;} msg('Conectando…'); const ok=await Sync.run(true); if(ok){ msg('Listo: sincronizado.'); setTimeout(()=>App.refresh(),700); } else msg(Sync.msg||'No se pudo sincronizar.',true); };
    let connUrl='';
    q('#n-qr').onclick=()=>{ save(); const pw=q('#n-pw').value.trim(); if(!st.ghToken){msg('Primero conectá este dispositivo (repositorio y token).',true);return;} if(!pw){msg('Escribí la contraseña de la página.',true);return;} const d={a:pw,r:st.ghRepo||Sync.REPO||'',t:st.ghToken,p:st.ghPass||''}; const b=btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); connUrl=Shared.baseUrl()+'#conectar='+b; q('#n-qrbox').innerHTML='<div style="background:#fff;display:inline-block;padding:8px;border-radius:8px">'+Shared.qrSvg(connUrl,280)+'</div><p class="small muted">Este QR contiene tus claves: mostralo solo en tu pantalla y no lo imprimas ni lo compartas.</p>'; q('#n-cp').style.display=''; msg(''); };
    q('#n-cp').onclick=async()=>{ try{ await navigator.clipboard.writeText(connUrl); msg('Enlace copiado.'); }catch(e){ msg('No se pudo copiar.',true); } };
    q('#n-off').onclick=()=>{ Sync.disconnect(); App.refresh(); };
    window.addEventListener('hp-sync',()=>{ const e=document.getElementById('n-st'); if(e) e.textContent=Sync.status; });
  } else if(tab==='general'){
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
