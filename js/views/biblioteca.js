/* Biblioteca de ejercicios */
(function(){
'use strict';
const F={q:'',type:'',sub:'',level:'',cat:'',players:'',dur:'',mat:'',fav:false,origin:''};
function detail(id){
  const e=Store.get('exercises',id); if(!e){ UI.toast('Ese ejercicio es propio y no está guardado en este dispositivo. Para que el QR funcione en otros celulares hay que publicarlo (Exportar para QR).'); return; }
  UI.modal({title:U.esc(e.name),wide:true,html:Shared.exerciseHTML(e),actions:[
   {label:UI.icon('print',15)+' Imprimir ficha',cls:'ghost',close:false,onClick:()=>Print.preview(e.name,Shared.exercisePrint([e]))},
   ...(e.sourceId?[]:[{label:UI.icon('down',15)+' Exportar para QR',cls:'ghost',close:false,onClick:()=>{ const o=JSON.parse(JSON.stringify(e)); ['id','created','updated','fav','categoryIds'].forEach(k=>delete o[k]); const blob=new Blob([JSON.stringify(o)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='ejercicio-'+(e.name||'propio').replace(/[^A-Za-z0-9]+/g,'-')+'.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); UI.toast('Archivo descargado: enviámelo para publicarlo y que el QR funcione en cualquier celular'); }}]),
   {label:UI.icon('copy',15)+' Duplicar',cls:'ghost',onClick:()=>{dup(e);}},
   {label:UI.icon('edit',15)+' Editar',cls:'blue',onClick:()=>{setTimeout(()=>Shared.exerciseForm(e,()=>App.refresh()),30);}},
   {label:UI.icon('trash',15)+' Eliminar',cls:'danger',onClick:()=>{ setTimeout(()=>del(e),30); }}]});
}
function dup(e){ const c=JSON.parse(JSON.stringify(e)); delete c.id; c.name=e.name+' (copia)'; c.fav=false; Store.add('exercises',c); Store.log('Ejercicio duplicado: '+e.name); UI.toast('Ejercicio duplicado'); App.refresh(); }
async function del(e){ const used=Store.state.sessions.filter(s=>Shared.sessionExerciseIds(s).includes(e.id)).length;
  if(await UI.confirm(`¿Eliminar <b>${U.esc(e.name)}</b>?${used?` Se usa en ${used} sesión(es); allí quedará como ejercicio libre con su nombre.`:''}`,'Eliminar',true)){
   Store.state.sessions.forEach(s=>(s.blocks||[]).forEach(b=>(b.items||[]).forEach(i=>{ if(i.exerciseId===e.id){ i.name=i.name||e.name; i.exerciseId=null; } })));
   Store.remove('exercises',e.id); Store.log('Ejercicio eliminado: '+e.name); App.refresh(); } }
Views.biblioteca={render(el,params){
  const S=Store.state, T=DOM.TAXONOMY;
  const list=S.exercises.filter(e=>{
    const s=U.norm(F.q); if(s&&!U.norm([e.name,e.objective,e.description,e.subtype,(e.tags||[]).join(' '),(e.materials||[]).join(' ')].join(' ')).includes(s)) return false;
    if(F.type&&e.type!==F.type) return false; if(F.sub&&e.subtype!==F.sub) return false; if(F.level&&e.level!==F.level) return false; if(F.cat&&!(e.categoryIds||[]).includes(F.cat)) return false;
    if(F.players){ const n=Number(F.players); const m=String(e.players||'').match(/\d+/g)||[]; if(m.length){ const lo=Number(m[0]),hi=Number(m[m.length-1]); if(n<lo||n>hi) return false; } else return false; }
    if(F.dur&&(!e.duration||e.duration>Number(F.dur))) return false; if(F.mat&&!(e.materials||[]).some(m=>U.norm(m).includes(U.norm(F.mat)))) return false;
    if(F.fav&&!e.fav) return false; if(F.origin&&(e.origin||'propio')!==F.origin) return false; return true; });
  list.sort((a,b)=>a.name.localeCompare(b.name));
  el.innerHTML=`<div class="page-head"><div><h1>Biblioteca de ejercicios</h1><p>${S.exercises.length} ejercicios en total.</p></div>
   <div class="actions"><button class="btn ghost" id="b-curso">${UI.icon('book',16)} Cargar ejercicios del curso</button><button class="btn ghost" id="b-imp">${UI.icon('up',16)} Importar</button><button class="btn ghost" id="b-exp">${UI.icon('down',16)} Exportar</button><button class="btn" id="b-new">${UI.icon('plus',16)} Nuevo ejercicio</button></div></div>
   <div class="tabs">${[['','Todos']].concat(Object.entries(T).map(([k,v])=>[k,v.label])).map(([k,l])=>`<button data-t="${k}" class="${F.type===k?'on':''}">${l}${k?` (${S.exercises.filter(e=>e.type===k).length})`:''}</button>`).join('')}</div>
   <div class="card" style="margin-bottom:16px"><div class="filters" style="margin:0">
    <div class="grow"><label class="f">Buscar</label><input type="search" id="fq" value="${U.esc(F.q)}" placeholder="Nombre, objetivo, etiqueta…"></div>
    <div><label class="f">Subtipo</label><select id="fs">${UI.opts(F.type?T[F.type].sub:U.uniq(Object.values(T).flatMap(v=>v.sub)),F.sub,'Todos')}</select></div>
    <div><label class="f">Nivel</label><select id="fl">${UI.opts(DOM.LEVELS,F.level,'Todos')}</select></div>
    <div><label class="f">Categoría</label><select id="fc">${UI.catOpts(F.cat,'Todas')}</select></div>
    <div><label class="f">Jugadores</label><input type="number" id="fp" min="1" value="${F.players}" placeholder="cant."></div>
    <div><label class="f">Duración máx.</label><input type="number" id="fd" min="1" value="${F.dur}" placeholder="min"></div>
    <div><label class="f">Material</label><input type="text" id="fm" value="${U.esc(F.mat)}" placeholder="ej. conos"></div>
    <div><label class="f">Origen</label><select id="fo">${UI.opts([{value:'propio',label:'Propio'},{value:'curso',label:'Curso CAH'}],F.origin,'Todos')}</select></div>
    <div style="flex:0"><label class="f">&nbsp;</label><label class="checks"><label><input type="checkbox" id="ff" ${F.fav?'checked':''}>★ Favoritos</label></label></div>
    <div style="flex:0"><label class="f">&nbsp;</label><button class="btn ghost" id="fx">Limpiar</button></div></div></div>
   ${list.length?`<div class="ex-grid">${list.map(e=>{const f=Shared.figure(e,true);return `<div class="ex-card" data-id="${e.id}"><div class="ex-thumb">${f||UI.icon('board',40)}<button class="fav ${e.fav?'on':''}" data-fav="${e.id}" title="Favorito">${UI.icon('star',16)}</button></div><div class="ex-body"><h3>${U.esc(e.name)}</h3><div class="ex-meta"><span class="chip">${Shared.typeLabel(e.type)}${e.subtype?' · '+U.esc(e.subtype):''}</span>${e.level?`<span class="chip gray">${U.esc(e.level)}</span>`:''}</div><div class="small muted">${e.duration?e.duration+' min':''}${e.players?' · '+U.esc(e.players)+' jug.':''}</div>${e.objective?`<div class="small" style="color:var(--ink2)">${U.esc(e.objective.slice(0,110))}</div>`:''}<div style="margin-top:auto">${Shared.originChip(e.origin)}</div></div></div>`;}).join('')}</div>`
   :S.exercises.length?UI.empty('search','Sin resultados','Probá con otros filtros.',''):UI.empty('book','Tu biblioteca está vacía','Cargá tu primer ejercicio, o importá un archivo exportado.','<br><button class="btn" id="b-new2">'+UI.icon('plus',16)+' Crear primer ejercicio</button>')}`;
  const bind=(id,k,fn)=>{const x=el.querySelector(id); if(!x)return; x.addEventListener(x.type==='checkbox'||x.tagName==='SELECT'?'change':'input',()=>{F[k]=x.type==='checkbox'?x.checked:x.value; if(fn)fn(); (x.tagName==='INPUT'&&x.type!=='checkbox')?debRe():App.refresh();});};
  const debRe=U.debounce(()=>{const a=document.activeElement.id,pos=document.activeElement.selectionStart; App.refresh(); const n=document.getElementById(a); if(n){n.focus(); try{n.setSelectionRange(pos,pos);}catch(e){}}},250);
  bind('#fq','q');bind('#fs','sub');bind('#fl','level');bind('#fc','cat');bind('#fp','players');bind('#fd','dur');bind('#fm','mat');bind('#fo','origin');bind('#ff','fav');
  el.querySelector('#fx').onclick=()=>{Object.assign(F,{q:'',type:'',sub:'',level:'',cat:'',players:'',dur:'',mat:'',fav:false,origin:''});App.refresh();};
  el.querySelectorAll('.tabs [data-t]').forEach(b=>b.onclick=()=>{F.type=b.dataset.t;F.sub='';App.refresh();});
  const nw=()=>Shared.exerciseForm(null,()=>App.refresh()); el.querySelector('#b-new').onclick=nw; const n2=el.querySelector('#b-new2'); if(n2) n2.onclick=nw;
  el.querySelector('.ex-grid')&&el.querySelector('.ex-grid').addEventListener('click',ev=>{ const f=ev.target.closest('[data-fav]'); if(f){ev.stopPropagation();const e=Store.get('exercises',f.dataset.fav);Store.update('exercises',e.id,{fav:!e.fav});App.refresh();return;} const c=ev.target.closest('.ex-card'); if(c) detail(c.dataset.id); });
  el.querySelector('#b-curso').onclick=()=>{ const n=Shared.importCourse(); UI.toast(n?n+' ejercicios del curso agregados':'Los ejercicios del curso ya estaban cargados'); App.refresh(); };
  el.querySelector('#b-exp').onclick=()=>{ if(!S.exercises.length){UI.toast('No hay ejercicios para exportar','err');return;} U.download('biblioteca-ejercicios.json',JSON.stringify({tipo:'hockey-planner-ejercicios',version:1,ejercicios:S.exercises},null,1),'application/json'); };
  el.querySelector('#b-imp').onclick=()=>{ const i=document.createElement('input'); i.type='file'; i.accept='.json'; i.onchange=async()=>{ try{ const d=JSON.parse(await U.readText(i.files[0])); const arr=d.ejercicios||d.exercises||(Array.isArray(d)?d:null); if(!arr) throw new Error('El archivo no tiene ejercicios'); let n=0; arr.forEach(x=>{ if(!x||!x.name) return; const c=Object.assign({},x); delete c.id; c.categoryIds=[]; Store.add('exercises',c); n++; }); UI.toast(n+' ejercicios importados'); Store.log('Importados '+n+' ejercicios'); App.refresh(); }catch(e){ UI.toast('No se pudo importar: '+e.message,'err'); } }; i.click(); };
  if(params&&params.open) detail(params.open);
}};
})();
