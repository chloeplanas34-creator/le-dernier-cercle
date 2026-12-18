/* ============================================================
   MOTEUR D'ÉPREUVES : fabrique un exercice pour une catégorie et un cercle
   ============================================================ */
const CATS=[
  {id:'visuel',name:'Visuel',icon:'👁️',color:'#6c5cff',desc:"Observer, comparer, repérer l'intrus ou la différence"},
  {id:'langage',name:'Langage',icon:'💬',color:'#ff6ad5',desc:'Mots cachés, anagrammes, lettres et codes'},
  {id:'raisonnement',name:'Raisonnement',icon:'🧩',color:'#45e0ff',desc:'Déduire, croiser des indices, trouver la règle'},
  {id:'memoire',name:'Mémorisation',icon:'🧠',color:'#ffcf4d',desc:'Retenir quelques secondes, puis retrouver'},
  {id:'calcul',name:'Calcul',icon:'🔢',color:'#36e6a0',desc:'Calcul mental, nombres manquants, petits problèmes'},
  {id:'espace',name:'Espace',icon:'🧊',color:'#ff9d2e',desc:'Rotations, pliages, déplacements, vues'}];
const CAT=Object.fromEntries(CATS.map(c=>[c.id,c]));
const LEVELS=['Facile','Élémentaire','Intermédiaire','Confirmé','Avancé','Expert'];

function validEx(ex){
  if(!ex||!ex.q||!ex.e||!Array.isArray(ex.o)||ex.o.length!==4||!(ex.a>=0&&ex.a<4)) return false;
  return new Set(ex.o.map(o=>o.key!=null?o.key:o.t)).size===4;
}
/* state = { used:Set des exercices déjà posés, genUse:{nom → nb d'utilisations} } */
function makeExercise(cat,level,state){
  const gens=GENS[cat];
  for(let attempt=0;attempt<80;attempt++){
    const least=Math.min(...gens.map(g=>state.genUse[g.name]||0));
    const pool=attempt<40?gens.filter(g=>(state.genUse[g.name]||0)===least):gens;   // on varie les types d'épreuves
    const g=R.pick(pool); let ex=null;
    try{ ex=g.fn(level); }catch(err){ console.warn('générateur',g.name,err); }
    if(!validEx(ex)) continue;
    const key=ex.key||(g.name+ex.q+ex.e);
    if(state.used.has(key)) continue;
    state.used.add(key); state.genUse[g.name]=(state.genUse[g.name]||0)+1;
    return {...ex,cat,level,gen:g.name,key,time:ex.time||30};
  }
  throw new Error('Impossible de générer une épreuve '+cat+' niveau '+level);
}
