/* ============================================================
   CATÉGORIE 2 — LANGAGE
   anagramme · suite de lettres · mot-lien · intrus de mots · message codé
   ============================================================ */
const WORDS=["ABEILLE","ANANAS","ARBRE","ASSIETTE","AVION","BALLON","BANANE","BATEAU","BOUTEILLE","BUREAU","CAHIER","CAROTTE","CERISE","CHAISE","CHAPEAU","CHAT","CHEMIN","CHIEN","CHOCOLAT","CITRON","CLAVIER","COUTEAU","CRAYON","CROCODILE","DINOSAURE","DRAPEAU","ECOLE","ECRAN","ELEPHANT","ENFANT","ESCARGOT","ETOILE","FENETRE","FLEUR","FORET","FROMAGE","GATEAU","GOMME","GUITARE","HIVER","HORLOGE","IMAGE","JARDIN","JOURNAL","LAMPE","LIBELLULE","LIVRE","LUMIERE","LUNE","MAISON","MIROIR","MONTAGNE","MONTRE","MUSIQUE","NUAGE","NUIT","OISEAU","ORAGE","ORANGE","ORDINATEUR","PANTALON","PAPIER","PARAPLUIE","PIANO","PLAGE","PLUME","POMME","PORTE","POULE","RADIO","RIVIERE","ROUTE","SALADE","SOLEIL","SOURIS","TABLE","TELEPHONE","TIGRE","TOMATE","TRAIN","TROMPETTE","VALISE","VELO","VOILE","VOITURE","VOYAGE","ZEBRE"];
const sortL=w=>[...w].sort().join('');
const near=(len,d=1)=>WORDS.filter(w=>Math.abs(w.length-len)<=d);
/* rangée de lettres en tuiles (SVG) */
function tilesRow(str,y,fill,txt,tw=46,hl=-1){
  const n=str.length, W=n*(tw+6)+6; let s='';
  [...str].forEach((ch,i)=>{const x=6+i*(tw+6);
    s+=box(x,y,tw,tw+6,fill==='gold'?'#ffcf4d':'rgba(255,255,255,.1)',fill==='gold'?'#ff9d2e':'rgba(255,255,255,.35)',10,2)+F.T(ch,x+tw/2,y+tw/2+3,tw*.62,txt||'#fff');});
  return s;
}

/* ---------- 1. Anagramme ---------- */
reg('langage','anagramme',L=>{
  const [lo,hi]=[[4,5],[5,6],[6,7],[7,8],[8,9],[9,10]][L-1];
  const word=R.pick(WORDS.filter(w=>w.length>=lo&&w.length<=hi));
  let sc,t=0; do{sc=R.shuffle([...word]).join('');t++;}while(sc===word&&t<50);
  const wrongs=R.shuffle(near(word.length).filter(w=>w!==word&&sortL(w)!==sortL(word)));
  const b=build(word,wrongs); if(!b) return null;
  const n=sc.length, W=n*52+6;
  return {q:"Remets ces lettres dans l'ordre pour retrouver un mot.",vis:()=>F.svg(W,68,tilesRow(sc,6,'', '#fff')),...b,
    e:`Les lettres ${[...sc].join(' ')} forment le mot ${word}. Méthode : repérer les groupes de lettres fréquents (CH, ON, TION, EAU…) et les voyelles qui structurent le mot.`,
    time:[30,35,40,45,50,60][L-1]};
});

/* ---------- 2. Suite de lettres ---------- */
reg('langage','lettres',L=>{
  const A=i=>String.fromCharCode(65+i);
  let seq,ans,rule;
  if(L===1){const st=R.pick([2,3]),s0=R.int(0,26-st*6);seq=Array.from({length:5},(_,i)=>s0+i*st);ans=s0+5*st;rule=`on avance de ${st} lettres dans l'alphabet à chaque fois`;}
  else if(L===2){const st=R.pick([2,3,4]),s0=R.int(st*5,25);seq=Array.from({length:5},(_,i)=>s0-i*st);ans=s0-5*st;rule=`on recule de ${st} lettres dans l'alphabet à chaque fois`;}
  else if(L===3){const [a,b]=R.pick([[1,2],[2,3],[1,3],[2,1],[3,1]]),s0=R.int(0,26-(a+b)*4);let v=s0;seq=[v];for(let i=0;i<5;i++){v+=i%2?b:a;seq.push(v);}ans=v+(5%2?b:a);rule=`on ajoute ${a} puis ${b}, en alternance`;}
  else if(L===4){const s0=R.int(0,8),t0=R.int(17,25);seq=[];for(let i=0;i<3;i++){seq.push(s0+i,t0-i);}ans=s0+3;rule=`deux suites sont entrelacées : l'une avance (${A(s0)}, ${A(s0+1)}, ${A(s0+2)}…) et l'autre recule (${A(t0)}, ${A(t0-1)}, ${A(t0-2)}…) ; la suivante est donc la lettre « avançante »`;}
  else if(L===5){const s0=R.int(0,9);seq=[0,1,3,6,10].map(x=>s0+x);ans=s0+15;rule=`l'écart augmente de 1 à chaque fois (+1, +2, +3, +4, puis +5)`;}
  else if(R.chance(.5)){const s0=R.int(0,3),st=R.pick([2,3]),bk=R.int(3,5);seq=[];for(let i=0;i<3;i++){seq.push(s0+i*st,25-bk-i*3);}ans=s0+3*st;rule=`deux suites entrelacées : l'une avance de ${st} à chaque fois, l'autre recule de 3 ; la suivante prolonge celle qui avance`;}
  else {seq=[0,1,2,4,7,12];ans=20;rule=`les positions dans l'alphabet suivent la suite de Fibonacci (1, 2, 3, 5, 8, 13, 21) : chaque position est la somme des deux précédentes, donc la suivante est la 21ᵉ lettre`;}
  if(ans<0||ans>25||seq.some(x=>x<0||x>25)) return null;
  const right=A(ans), wr=[ans+1,ans-1,ans+2,ans-2,ans+3,ans-3].filter(x=>x>=0&&x<=25).map(A);
  const b=build(right,wr); if(!b) return null;
  const n=seq.length+1, W=n*52+6, tiles=tilesRow(seq.map(A).join('')+'?',6,'');
  const vis=()=>{ let s='';[...seq.map(A),'?'].forEach((ch,i)=>{const x=6+i*52,q=ch==='?';
    s+=box(x,6,46,52,q?'#ffcf4d':'rgba(255,255,255,.1)',q?'#ff9d2e':'rgba(255,255,255,.35)',10,2)+F.T(ch,x+23,34,29,q?'#140f33':'#fff');}); return F.svg(W,64,s); };
  return {q:"Quelle lettre complète la suite ?",vis,...b,e:`La règle : ${rule}. La lettre qui suit est donc ${right}.`,
    time:[30,35,40,45,55,60][L-1]};
});

/* ---------- 3. Le mot-lien ---------- */
const LINKS=[
 {a:"garde",c:["___-robe","___-fou","___-manger"],lv:1},{a:"grand",c:["___-père","___-mère","___-oncle"],lv:1},
 {a:"eau",c:["___ de vie","___ de Cologne","___ de toilette"],lv:1},{a:"porte",c:["___-clés","___-monnaie","___-manteau"],lv:1},
 {a:"pomme",c:["___ de terre","___ d'Adam","___ de pin"],lv:2},{a:"pied",c:["___ de nez","___-à-terre","___ de biche"],lv:2},
 {a:"pare",c:["___-brise","___-chocs","___-feu"],lv:2},{a:"arc",c:["___-en-ciel","___-boutant","___ de triomphe"],lv:2},
 {a:"chat",c:["___-huant","___ de gouttière","___ botté"],lv:2},{a:"main",c:["___-d'œuvre","___ courante","___-forte"],lv:2},
 {a:"belle",c:["___-mère","___-fille","___-sœur"],lv:2},{a:"demi",c:["___-tour","___-frère","___-sœur"],lv:2},
 {a:"sous",c:["___-marin","___-sol","___-titre"],lv:2},
 {a:"sans",c:["___-abri","___-gêne","___-papiers"],lv:3},{a:"pique",c:["___-nique","___-assiette","___-feu"],lv:3},
 {a:"croque",c:["___-monsieur","___-madame","___-mort"],lv:3},{a:"chasse",c:["___-neige","___ d'eau","___-mouches"],lv:3},
 {a:"coupe",c:["___-papier","___-faim","___-gorge"],lv:3},{a:"vol",c:["___-au-vent","___ à voile","___ plané"],lv:3},
 {a:"casse",c:["___-croûte","___-tête","___-noix"],lv:3},{a:"petit",c:["___-fils","___-beurre","___-pois"],lv:3},
 {a:"contre",c:["___-sens","___-pied","___-attaque"],lv:3},
 {a:"cure",c:["___-dents","___-pipe","___-ongles"],lv:4},{a:"brise",c:["___-lames","___-glace","___-soleil"],lv:4},
 {a:"tourne",c:["___-disque","___-vis","___-broche"],lv:4},{a:"essuie",c:["___-glace","___-mains","___-tout"],lv:4},
 {a:"ouvre",c:["___-boîtes","___-bouteilles","___-lettres"],lv:4},{a:"tire",c:["___-bouchon","___-lire","___-au-flanc"],lv:4},
 {a:"abat",c:["___-jour","___-son","___-voix"],lv:5},{a:"gratte",c:["___-ciel","___-dos","___-papier"],lv:5},
 {a:"serre",c:["___-livres","___-tête","___-file"],lv:5},{a:"chauffe",c:["___-eau","___-plat","___-biberon"],lv:5},
 {a:"mille",c:["___-feuille","___-pattes","___-sabords"],lv:5},{a:"lance",c:["___-pierres","___-flammes","___-roquettes"],lv:6}];
reg('langage','mot-lien',L=>{
  const pool=LINKS.filter(x=>x.lv===L||x.lv===L-1||(L===6&&x.lv>=5));
  const it=R.pick(pool);
  const wrongs=R.shuffle(LINKS.filter(x=>x.a!==it.a)).map(x=>x.a);
  const b=build(it.a,wrongs); if(!b) return null;
  const vis=()=>`<div class="clues"><div class="clue-t">Un même mot complète chacune de ces trois expressions</div>${it.c.map(c=>`<div class="clue">${c.replace('___','<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>')}</div>`).join('')}</div>`;
  return {q:"Quel est le mot manquant ?",vis,...b,
    e:`Le mot « ${it.a} » convient partout : ${it.c.map(c=>c.replace('___',it.a)).join(', ')}.`,
    time:[30,35,40,45,50,60][L-1]};
});

/* ---------- 4. L'intrus de mots (règle cachée) ---------- */
const P=(lv,f,pl,sg,npl,nsg)=>({lv,f,pl,sg,npl,nsg});
const PROPS=[
 P(1,w=>/(.)\1/.test(w),"contiennent deux lettres identiques côte à côte","contient deux lettres identiques côte à côte","ne contiennent pas deux lettres identiques côte à côte","ne contient pas deux lettres identiques côte à côte"),
 P(1,w=>/^[AEIOUY]/.test(w),"commencent par une voyelle","commence par une voyelle","commencent par une consonne","commence par une consonne"),
 P(2,w=>w.endsWith('E'),"se terminent par la lettre E","se termine par la lettre E","ne se terminent pas par la lettre E","ne se termine pas par la lettre E"),
 P(2,w=>w.length>=7,"ont 7 lettres ou plus","a 7 lettres ou plus","ont 6 lettres ou moins","a 6 lettres ou moins"),
 P(3,w=>w[0]<='M',"commencent par une lettre de A à M","commence par une lettre de A à M","commencent par une lettre de N à Z","commence par une lettre de N à Z"),
 P(4,w=>new Set(w).size===w.length,"n'ont aucune lettre répétée","n'a aucune lettre répétée","répètent au moins une lettre","répète au moins une lettre"),
 P(5,w=>(w.match(/[AEIOUY]/g)||[]).length*2>w.length,"ont plus de voyelles que de consonnes","a plus de voyelles que de consonnes","n'ont pas plus de voyelles que de consonnes","n'a pas plus de voyelles que de consonnes"),
 ...['R','T','L','S'].map(x=>P(3,w=>w.includes(x),`contiennent la lettre ${x}`,`contient la lettre ${x}`,`ne contiennent pas la lettre ${x}`,`ne contient pas la lettre ${x}`))];
reg('langage','intrus-mots',L=>{
  const props=PROPS.filter(p=>p.lv<=L), p=R.pick(props), oddHas=R.chance(.5);
  for(let t=0;t<5000;t++){
    const yes=WORDS.filter(w=>p.f(w)), no=WORDS.filter(w=>!p.f(w));
    const three=R.sample(oddHas?no:yes,3), odd=R.pick(oddHas?yes:no), four=[...three,odd];
    // aucune autre règle ne doit isoler un mot (sinon plusieurs réponses possibles)
    if(props.some(q=>q!==p&&[1,3].includes(four.filter(w=>q.f(w)).length))) continue;
    const b=build({t:odd},three.map(t=>({t}))); if(!b) continue;
    return {q:"Trois de ces mots partagent une propriété cachée. Quel est l'intrus ?",...b,
      e:`Les trois autres mots ${oddHas?p.npl:p.pl}, alors que « ${odd} » ${oddHas?p.sg:p.nsg}.`,
      time:[30,35,40,45,50,60][L-1]};
  }
  return null;
});

/* ---------- 5. Le message codé (règle cachée) ---------- */
const enc=(w,sh)=>[...w].map((ch,i)=>String.fromCharCode(65+(((ch.charCodeAt(0)-65+sh[i%sh.length])%26)+26)%26)).join('');
reg('langage','code',L=>{
  const len=L<=2?[4,5]:L<=4?[5,6,7]:[6,7,8], cand=WORDS.filter(w=>len.includes(w.length));
  const target=R.pick(cand); let sh,stated=false,txt;
  if(L<=3){sh=[L];stated=true;txt=`Chaque lettre est remplacée par celle qui se trouve ${L} rang${L>1?'s':''} plus loin dans l'alphabet (A→${String.fromCharCode(65+L)}).`;}
  else if(L===4){sh=[R.int(1,4)];}
  else if(L===5){sh=[-R.int(2,5)];}
  else {const a=R.int(1,3);sh=[a,-(a+R.int(1,2))];}
  const coded=enc(target,sh), ex=R.pick(cand.filter(w=>w!==target&&w.length>=5)), exC=enc(ex,sh);
  const wrongs=R.shuffle(near(target.length,1).filter(w=>w!==target));
  const b=build(target,wrongs); if(!b) return null;
  const n=Math.max(coded.length,ex.length);
  const vis=()=>{ let s='';
    if(stated){ s+=F.T('MOT CODÉ',6+coded.length*26,14,16,'#ffe08a')+tilesRow(coded,30,'', '#fff'); return F.svg(coded.length*52+6,92,s); }
    s+=F.T('EXEMPLE',6+ex.length*26,14,16,'#ffe08a')+tilesRow(ex,28,'','#9a93c7',40)+tilesRow(exC,80,'gold','#140f33',40)+F.T('↓',6+ex.length*23,72,22,'#ffe08a')
      +F.T('MOT À DÉCODER',6+n*23,148,16,'#ffe08a')+tilesRow(coded,160,'','#fff',40);
    return F.svg(n*46+6,214,s); };
  const desc=sh.length===1?`un décalage de ${sh[0]>0?'+':''}${sh[0]} rang${Math.abs(sh[0])>1?'s':''}`:`un décalage qui alterne : ${sh.map(x=>(x>0?'+':'')+x).join(' puis ')}`;
  return {q:stated?txt+" Quel est le mot d'origine ?":"Le mot codé suit la même règle que l'exemple. Quel est le mot d'origine ?",vis,...b,
    e:`${stated?'':`Dans l'exemple, ${ex} devient ${exC} : c'est ${desc}. `}Pour décoder « ${coded} », on applique le décalage inverse lettre par lettre, ce qui donne ${target}.`,
    time:[35,40,45,60,70,80][L-1]};
});
