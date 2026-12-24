/* Shell: navegación, buscador global, arranque */
(function(){
'use strict';
const NAV=[
 ['inicio','Inicio','home'],['planner','Planner','planner'],['biblioteca','Biblioteca de ejercicios','book'],
 ['calendario','Calendario','cal'],['categorias','Categorías','tag'],['citaciones','Citaciones','users'],['asistencia','Asistencia y equipos','check'],['pizarra','Pizarra táctica','board'],
 ['historial','Historial','clock'],['notas','Notas','note'],['config','Configuración','gear']];
window.Views=window.Views||{};
const App={current:null,params:{},
 go(name,params){ App.params=params||{}; const h='#'+name; if(location.hash!==h){ App._p=App.params; location.hash=h; } else App.render(); },
 render(){
  const name=(location.hash||'#inicio').slice(1).split('?')[0]; { const q=new URLSearchParams((location.hash.split('?')[1])||''); if(q.get('open')){ const k=q.get('open'); const ex=(Store.state.exercises||[]).find(x=>x.id===k||x.sourceId===k); App._p=Object.assign({},App._p,{open:ex?ex.id:k}); App.params=App._p; } } const v=Views[name]||Views.inicio; App.current=Views[name]?name:'inicio';
  document.querySelectorAll('#sidebar .nav a').forEach(a=>a.classList.toggle('active',a.dataset.v===App.current));
  document.getElementById('sidebar').classList.remove('open');
  const view=document.getElementById('view'), mods=document.getElementById('modules');
  const isMod=(App.current==='citaciones'||App.current==='pizarra');
  view.classList.toggle('hidden',isMod); mods.classList.toggle('hidden',!isMod);
  if(isMod){ Views.modulos.show(App.current); }
  else { view.innerHTML=''; try{ v.render(view,App._p||{}); }catch(e){ console.error(e); view.innerHTML='<div class="banner err">Error al mostrar la sección: '+U.esc(e.message)+'</div>'; } window.scrollTo(0,0); }
  App._p=null;
 },
 refresh(){ if(App.current && !['citaciones','pizarra'].includes(App.current)){ const y=window.scrollY; const view=document.getElementById('view'); view.innerHTML=''; Views[App.current].render(view,App.params||{}); window.scrollTo(0,y);} }
};
window.App=App;

function buildShell(){
 const sb=document.getElementById('sidebar');
 sb.innerHTML=`<div class="brand"><div class="logo">${UI.icon('flag',22)}</div><div><b>Hockey Planner</b><small>Planificación de entrenamientos</small></div></div>
 <nav class="nav">${NAV.map((n,i)=>`${i===8?'<div class="sep"></div>':''}<a data-v="${n[0]}" href="#${n[0]}">${UI.icon(n[2])}<span>${n[1]}</span></a>`).join('')}</nav>
 <div class="side-foot">Datos guardados en este navegador.<br>Hacé un respaldo seguido desde Configuración.<br><span style="opacity:.7">Versión ${(((document.querySelector('script[src*="app.js"]')||{}).src||'').match(/v=(\w+)/)||[,'?'])[1]}</span><br><button class="btn sm" id="qr-app" style="margin-top:10px;width:100%">Compartir app (QR)</button></div>`;
 document.getElementById('qr-app').onclick=()=>{ const url=/^https:\/\/[^/]+\.github\.io\//.test(location.href)?location.origin+location.pathname:'https://roccoclaude1-max.github.io/hockey-planner/'; const svg=Shared.qrSvg(url,240); UI.modal({title:'Compartir Hockey Planner',html:`<div style="text-align:center"><div id="qr-box" style="display:inline-block;background:#fff;padding:10px;border-radius:8px">${svg}</div><p style="margin:10px 0 2px"><b>Escaneá el QR para abrir la app</b></p><p class="muted" style="word-break:break-all">${U.esc(url)}</p></div>`,actions:[{label:'Copiar enlace',close:false,onClick:async()=>{ try{ await navigator.clipboard.writeText(url); UI.toast('Enlace copiado'); }catch(e){ UI.toast(url); } return false; }},{label:'Imprimir QR',close:false,onClick:()=>{ const w=window.open('','_blank'); if(!w) return false; w.document.write('<title>QR Hockey Planner</title><body style="font-family:sans-serif;text-align:center;padding:40px"><h1>Hockey Planner</h1>'+Shared.qrSvg(url,360)+'<p style="font-size:18px">'+url+'</p><script>setTimeout(function(){print()},300)<\/script></body>'); w.document.close(); return false; }}]}); };
 document.getElementById('burger').innerHTML=UI.icon('menu');
 document.getElementById('burger').onclick=()=>sb.classList.toggle('open');
 document.getElementById('search-ico').innerHTML=UI.icon('search',16);
 document.getElementById('quick').innerHTML=
  `<button class="btn" id="q-new">${UI.icon('plus',16)}<span class="lbl">Nueva sesión</span></button>`;
 document.getElementById('q-new').onclick=()=>App.go('planner',{nuevo:true});
 document.getElementById('sidebar').addEventListener('click',e=>{ if(e.target.closest('a')) sb.classList.remove('open'); });
 document.addEventListener('click',e=>{ if(sb.classList.contains('open') && !e.target.closest('#sidebar') && !e.target.closest('#burger')) sb.classList.remove('open'); });
 Store.onStatus=(s,e)=>{ const el=document.getElementById('savestat'); el.classList.toggle('err',s==='error'); el.querySelector('span').textContent=s==='pending'?'Guardando…':s==='error'?'Error al guardar':'Guardado'; if(s==='error') UI.toast('No se pudo guardar: '+(e&&e.message||'espacio insuficiente')+'. Exportá un respaldo.','err'); };
 // búsqueda global
 const inp=document.getElementById('gsearch'), box=document.getElementById('search-results');
 const run=()=>{
  const q=U.norm(inp.value.trim()); if(q.length<2){ box.classList.add('hidden'); return; }
  const S=Store.state, m=(...f)=>f.some(x=>U.norm(x).includes(q));
  const ex=S.exercises.filter(e=>m(e.name,e.objective,e.description,(e.tags||[]).join(' '))).slice(0,6);
  const se=S.sessions.filter(s=>m(s.name,s.generalObjective,s.observations)).slice(0,6);
  const no=S.notes.filter(n=>m(n.title,n.content,(n.tags||[]).join(' '))).slice(0,6);
  let h='';
  const grp=(t,arr,fn)=>{ if(arr.length) h+=`<div class="grp">${t}</div>`+arr.map(fn).join(''); };
  grp('Ejercicios',ex,e=>`<a data-go="biblioteca" data-id="${e.id}">${U.esc(e.name)}<small>${U.esc((DOM.TAXONOMY[e.type]||{}).label||'')} · ${U.esc(e.subtype||'')}</small></a>`);
  grp('Sesiones',se,s=>`<a data-go="planner" data-id="${s.id}">${U.esc(s.name)}<small>${U.fmtDate(s.date)} · ${U.esc(UI.catName(s.categoryId))}</small></a>`);
  grp('Notas',no,n=>`<a data-go="notas" data-id="${n.id}">${U.esc(n.title)}<small>${U.fmtDate(n.date)}</small></a>`);
  box.innerHTML=h||'<div style="padding:14px" class="muted">Sin resultados</div>'; box.classList.remove('hidden');
 };
 inp.addEventListener('input',U.debounce(run,120));
 box.addEventListener('click',e=>{ const a=e.target.closest('a'); if(!a) return; box.classList.add('hidden'); inp.value=''; const k=a.dataset.go; App.go(k,{open:a.dataset.id}); if(location.hash==='#'+k) App.render(); });
 document.addEventListener('click',e=>{ if(!e.target.closest('.search')) box.classList.add('hidden'); });
}

function showVisor(id){
 const home=location.origin+location.pathname;
 document.getElementById('sidebar').style.display='none'; document.getElementById('topbar').style.display='none';
 const e=Store.state.exercises.find(x=>x.id===id||x.sourceId===id);
 document.getElementById('view').innerHTML='<div style="max-width:520px;margin:48px auto;padding:0 16px;text-align:center"><h1 style="margin:0 0 6px">Hockey Planner</h1><p class="muted">'+(e?U.esc(e.name):'No se encontró el ejercicio')+'</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px">'+(e?'<button class="btn blue" id="vs-ver">Ver ejercicio</button>':'')+'<a class="btn ghost" href="'+home+'">Abrir la app completa</a></div></div>';
 const loader=document.getElementById('boot'); if(loader) loader.remove();
 const open=()=>UI.modal({title:U.esc(e.name),wide:true,html:Shared.exerciseHTML(e),actions:[]});
 if(e){ document.getElementById('vs-ver').onclick=open; open(); }
}
async function boot(){
 try{ const sp=new URLSearchParams(location.search); const go=sp.get('go'); if(go){ const rest=sp.get('p')||''; sp.delete('go'); sp.delete('p'); sp.delete('v'); history.replaceState(null,'',location.pathname+(sp.toString()?'?'+sp.toString():'')+'#'+go+(rest?'?'+rest:'')); } }catch(e){}
 if(window.Gate) await Gate.ready();
 await Store.init(); try{ const cp=localStorage.getItem('hp_connpending'); if(cp){ localStorage.removeItem('hp_connpending'); const c=JSON.parse(cp); const st0=Store.state.settings; if(c.t){ st0.ghRepo=c.r||''; st0.ghToken=c.t; st0.ghPass=c.p||''; Store.save(); } } }catch(e){} ['apiKey','model','useCourseRef'].forEach(k=>delete Store.state.settings[k]); if(window.EJERCICIOS_CURSO){ if(!Store.state.settings.cursoImportado) Shared.importCourse(); else Shared.attachCourseImages(); }  if(window.Gate){ const d=await Gate.seed(); const st=Store.state.settings; if(d && st.plantelSeed!==d.category){ let c=Store.state.categories.find(x=>U.norm(x.name)===U.norm(d.category)); if(!c) c=Store.add('categories',{name:d.category,color:DOM.CAT_COLORS[Store.state.categories.length%DOM.CAT_COLORS.length],ageRange:'',notes:''}); d.players.forEach(n=>{ if(!Store.state.players.some(p=>p.categoryId===c.id&&U.norm(p.name)===U.norm(n))) Store.add('players',{categoryId:c.id,name:n,number:'',level:3,positions:[]}); }); st.plantelSeed=d.category; Store.save(); } }
 Shared.importExtras(); Shared.seedPropios(); Shared.dedupeExercises(); Shared.fixVideoExt(); if(window.__visor){ showVisor(window.__visor); return; } buildShell(); if(window.Sync) Sync.init();
 window.addEventListener('hashchange',()=>{ if(!App._p) App.params={}; App.render(); });
 App.render();
 const loader=document.getElementById('boot'); if(loader) loader.remove();
}
document.addEventListener('DOMContentLoaded',boot);
})();
