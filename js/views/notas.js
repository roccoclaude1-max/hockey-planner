/* Notas */
(function(){
'use strict';
let q='',onlyFav=false,tagF='';
function form(n){
  const e=Object.assign({title:'',date:U.todayISO(),categoryId:'',content:'',tags:[],fav:false},n||{});
  UI.modal({title:n?'Editar nota':'Nueva nota',wide:true,html:`<div class="fg"><div class="full"><label class="f">Título *</label><input type="text" id="n-t" value="${U.esc(e.title)}"></div><div><label class="f">Fecha</label><input type="date" id="n-d" value="${e.date}"></div><div><label class="f">Categoría</label><select id="n-c">${UI.catOpts(e.categoryId,'— ninguna —')}</select></div><div class="full"><label class="f">Etiquetas (coma)</label><input type="text" id="n-g" value="${U.esc(e.tags.join(', '))}"></div><div class="full"><label class="f">Contenido</label><textarea id="n-b" style="min-height:200px">${U.esc(e.content)}</textarea></div></div>`,
   actions:[...(n?[{label:UI.icon('trash',15)+' Eliminar',cls:'danger',onClick:async()=>{ if(!await UI.confirm('¿Eliminar esta nota?','Eliminar',true)) return false; Store.remove('notes',n.id); App.refresh(); }}]:[]),{label:'Cancelar',cls:'ghost'},{label:'Guardar',onClick:m=>{ const g=x=>m.el.querySelector(x).value; const t=g('#n-t').trim(); if(!t){UI.toast('Poné un título','err');return false;}
    const d={title:t,date:g('#n-d')||U.todayISO(),categoryId:g('#n-c'),tags:U.csv(g('#n-g')),content:g('#n-b')}; if(n) Store.update('notes',n.id,d); else {Store.add('notes',Object.assign({fav:false},d));Store.log('Nueva nota: '+t);} App.refresh(); }}]});
}
Views.notas={render(el,params){
  const S=Store.state, s=U.norm(q), tags=U.uniq(S.notes.flatMap(n=>n.tags||[])).sort();
  const L=S.notes.filter(n=>(!s||U.norm(n.title+' '+n.content+' '+(n.tags||[]).join(' ')).includes(s))&&(!onlyFav||n.fav)&&(!tagF||(n.tags||[]).includes(tagF))).sort((a,b)=>b.date.localeCompare(a.date));
  el.innerHTML=`<div class="page-head"><div><h1>Notas</h1><p>Ideas, observaciones y apuntes de entrenamiento.</p></div><div class="actions"><button class="btn" id="n-new">${UI.icon('plus',16)} Nueva nota</button></div></div>
  <div class="filters"><div class="grow"><input type="search" id="n-q" placeholder="Buscar en notas…" value="${U.esc(q)}"></div><div><select id="n-tag">${UI.opts(tags,tagF,'Todas las etiquetas')}</select></div><div style="flex:0"><label class="checks"><label><input type="checkbox" id="n-f" ${onlyFav?'checked':''}>★ Favoritas</label></label></div></div>
  ${L.length?`<div class="grid g3">${L.map(n=>`<div class="card" style="cursor:pointer" data-id="${n.id}"><div class="card-h"><h3>${U.esc(n.title)}</h3><button class="btn ghost icon sm" data-fav="${n.id}" style="color:${n.fav?'#e0a100':'var(--ink3)'}">${UI.icon('star',16)}</button></div><div class="small muted" style="margin-bottom:6px">${U.fmtDate(n.date)} ${UI.catChip(n.categoryId)}</div><p class="pre small" style="margin:0;max-height:90px;overflow:hidden">${U.esc(n.content.slice(0,240))}</p><div class="row" style="margin-top:8px;gap:4px">${UI.chips(n.tags,'blue')}</div></div>`).join('')}</div>`:UI.empty('note',S.notes.length?'Sin resultados':'No hay notas todavía','Guardá tus apuntes para tenerlos a mano.','')}`;
  el.querySelector('#n-new').onclick=()=>form(); el.querySelector('#n-f').onchange=e=>{onlyFav=e.target.checked;App.refresh();}; el.querySelector('#n-tag').onchange=e=>{tagF=e.target.value;App.refresh();};
  el.querySelector('#n-q').oninput=U.debounce(e=>{q=e.target.value;App.refresh();const i=document.getElementById('n-q');i.focus();i.setSelectionRange(q.length,q.length);},250);
  el.querySelectorAll('[data-id]').forEach(c=>c.onclick=ev=>{ const f=ev.target.closest('[data-fav]'); if(f){const n=Store.get('notes',f.dataset.fav);Store.update('notes',n.id,{fav:!n.fav});App.refresh();return;} form(Store.get('notes',c.dataset.id)); });
  if(params&&params.open){ const n=Store.get('notes',params.open); if(n) form(n); }
}};
})();
