/* ===== PUENTE CON LA PLATAFORMA (agregado para la integración; no altera ninguna función original) ===== */
function __applyData(data){
  pushHistory();
  state.objects = data.objects||[];
  state.keyframes = data.keyframes||[];
  state.orientation = data.orientation||'right';
  state.halfOnly = !!data.halfOnly;
  state.nextId = data.nextId || (Math.max(0,...state.objects.map(o=>o.id))+1);
  state.exerciseName = data.name || '';
  state.concepts = data.concepts || [];
  document.getElementById('exerciseName').value = state.exerciseName;
  renderConcepts();
  document.getElementById('orientSel').value = state.orientation;
  document.getElementById('halfBtn').textContent = 'Media cancha: '+(state.halfOnly?'ON':'OFF');
  state.playT=0; state.selectedId=null;
  kfUndoStack=[]; kfRedoStack=[];
  resizeCanvas(); renderTimeline(); updateSelUI();
}
window.HockeyBridge = {
  getData: function(){ return buildExerciseData(); },
  getPng: function(){ state.selectedId=null; draw(); return canvas.toDataURL('image/png'); },
  setData: function(d){ __applyData(d); },
  setName: function(n){ state.exerciseName=n||''; document.getElementById('exerciseName').value=state.exerciseName; },
  refresh: function(){ resizeCanvas(); renderTimeline(); }
};
