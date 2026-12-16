// Only the named, horizontal walking surfaces use the two local XZ charts.
// Other geometry still occludes/bounces light, but retains the campus fill.
const materials=new Set([
  'laterite','asphalt','paving','walk tile','chalk','curb','cement',
  'gate asphalt','gate road paint','gate curb concrete','gate pavers',
  'pale entrance herringbone','Gate 1 terracotta setts','salmon path','black asphalt paint',
  'street curb concrete','street kerb dark','street sidewalk','street lane paint',
  'street junction paint','street verge','Arena / terrazzo',
  'Arena / recessed drainage / dark casting'
]);
export const isReceiver=m=>materials.has(m?.name)||/^Bayu Walk terrazzo/.test(m?.name||'');
