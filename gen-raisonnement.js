/* ============================================================
   CATÉGORIE 3 — RAISONNEMENT
   suite de nombres · déduction par indices · enquête · balances · machine à règle cachée
   ============================================================ */
const fmtN=n=>Number(n).toLocaleString('fr-FR');
/* suite de cases numérotées (dernier = « ? ») */
function numBoxes(items){
  let x=8,s='';
  items.forEach(it=>{const t=String(it),q=t==='?',w=Math.max(62,t.length*17+28),fs=t.length<=2?36:t.length<=3?31:t.length<=4?27:22;
    s+=box(x,10,w,70,q?'#ffcf4d':'rgba(255,255,255,.1)',q?'#ff9d2e':'rgba(255,255,255,.35)',14,2)+F.T(t,x+w/2,46,fs,q?'#140f33':'#fff');x+=w+8;});
  return F.svg(x,90,s);
}

/* ---------- 1. Suite de nombres (règle à découvrir) ---------- */
const SEQ_TYPES={
  arith:L=>{const d=R.int(2,L<=2?6:12),a=R.int(1,25);return{t:Array.from({length:9},(_,i)=>a+i*d),r:`on ajoute ${d} à chaque terme`,m:d};},
  geom:L=>{const r=R.pick(L>=3?[2,3]:[2]),a=R.int(1,5);return{t:Array.from({length:9},(_,i)=>a*r**i),r:`on multiplie par ${r} à chaque terme`};},
  incdiff:L=>{const s=R.int(1,2),d0=R.int(1,3),a=R.int(1,10),t=[a];for(let i=0;i<8;i++)t.push(t[i]+d0+i*s);return{t,r:`les écarts augmentent de ${s} à chaque fois (+${d0}, +${d0+s}, +${d0+2*s}…)`,m:d0+5*s};},
  altmul:L=>{const a=R.int(2,5),b=R.int(2,3),t=[R.int(1,4)];for(let i=0;i<8;i++)t.push(i%2?t[i]*b:t[i]+a);return{t,r:`on ajoute ${a}, puis on multiplie par ${b}, et ainsi de suite en alternance`};},
  square:L=>{const m=R.int(2,5),k=R.pick([0,0,1,-1,2]);return{t:Array.from({length:9},(_,i)=>(m+i)**2+k),r:`ce sont les carrés des entiers consécutifs (${m}², ${m+1}², ${m+2}²…)${k?` ${k>0?'plus':'moins'} ${Math.abs(k)}`:''}`};},
  fib:L=>{const a=R.int(1,5),b=R.int(1,6),t=[a,b];for(let i=2;i<9;i++)t.push(t[i-1]+t[i-2]);return{t,r:`chaque terme est la somme des deux précédents`};},
  inter:L=>{const a=R.int(1,9),b=R.int(2,30),d1=R.int(2,5),d2=R.int(2,7),t=[];for(let i=0;i<9;i++)t.push(i%2?b+d2*((i-1)/2):a+d1*(i/2));return{t,r:`deux suites sont entrelacées : une sur deux, on ajoute ${d1} (${t[0]}, ${t[2]}, ${t[4]}…) ; l'autre, on ajoute ${d2} (${t[1]}, ${t[3]}, ${t[5]}…)`};},
  muladd:L=>{const m=R.pick([2,3]),c=R.pick([-2,-1,1,2,3]),t=[R.int(2,5)];for(let i=0;i<8;i++)t.push(t[i]*m+c);return{t,r:`on multiplie par ${m} puis on ${c>0?'ajoute':'retire'} ${Math.abs(c)}`};},
  cube:L=>{const m=R.int(1,3),k=R.pick([0,0,1]);return{t:Array.from({length:9},(_,i)=>(m+i)**3+k),r:`ce sont les cubes des entiers consécutifs${k?' plus 1':''}`};},
  pronic:L=>{const m=R.int(1,3);return{t:Array.from({length:9},(_,i)=>(m+i)*(m+i+1)),r:`chaque terme est le produit de deux entiers consécutifs (${m}×${m+1}, ${m+1}×${m+2}…)`};},
  dbl:L=>{const a=R.int(1,6),t=[a];for(let i=0;i<8;i++)t.push(t[i]+2**i);return{t,r:`les écarts doublent à chaque fois (+1, +2, +4, +8…)`,m:2**6};},
  trib:L=>{const t=[R.int(1,2),R.int(1,3),R.int(2,4)];for(let i=3;i<9;i++)t.push(t[i-1]+t[i-2]+t[i-3]);return{t,r:`chaque terme est la somme des trois précédents`};},
  digits:L=>{const ds=n=>String(n).split('').reduce((a,b)=>a+ +b,0),t=[R.int(2,9)];for(let i=0;i<8;i++)t.push(t[i]+ds(t[i]));return{t,r:`on ajoute au terme la somme de ses chiffres`};}
};
reg('raisonnement','suite-nombres',L=>{
  const list=[['arith','geom'],['arith','geom','incdiff'],['incdiff','inter','cube','altmul'],['square','dbl','fib','muladd','inter'],['altmul','fib','dbl','muladd','pronic','digits'],['trib','digits','altmul','inter','muladd','dbl']][L-1];
  const ty=R.pick(list), s=SEQ_TYPES[ty](L), nVis=L<=2?5:L<=4?6:7;
  const vis=s.t.slice(0,nVis), ans=s.t[nVis];
  if(s.t.slice(0,nVis+1).some(x=>!Number.isInteger(x)||Math.abs(x)>9000)) return null;
  const last=vis[vis.length-1], dl=last-vis[vis.length-2];
  const b=numChoices(ans,[last+dl,ans+1,ans-1,vis[vis.length-1]*2]); if(!b) return null;
  return {q:"Quel nombre complète la suite ?",vis:()=>numBoxes([...vis,'?']),wide:true,...b,
    e:`La règle : ${s.r}. Le terme suivant est donc ${fmtN(ans)}.`,key:'seq'+ty+vis.join(),time:[30,35,45,50,60,70][L-1]};
});

/* ---------- 2. Déduction par indices (ordre unique, vérifié par un solveur) ---------- */
const NAMES=['Ana','Ben','Cléo','Dan','Eli','Fay','Gus','Hugo','Iris','Jules'];
const PERMS={}; function perms(n){ if(PERMS[n])return PERMS[n]; const out=[],a=[...Array(n).keys()];
  (function go(k){ if(k===n){out.push([...a]);return;} for(let i=k;i<n;i++){[a[k],a[i]]=[a[i],a[k]];go(k+1);[a[k],a[i]]=[a[i],a[k]];} })(0); return PERMS[n]=out; }
reg('raisonnement','indices',L=>{
  const n=L<=2?4:L<=4?5:6, who=R.sample(NAMES,n);
  const types={1:['before','next','at','notAt','adj'],2:['before','next','notAt','adj','end'],3:['before','next','adj','notAdj','between','end','notAt'],
    4:['before','next','adj','notAdj','between','end','notAt'],5:['before','next','adj','notAdj','between','end'],6:['before','next','adj','notAdj','between','end']}[L];
  const hidden=R.shuffle([...Array(n).keys()]);                       // hidden[k] = personne en position k
  const pos=Array(n); hidden.forEach((p,k)=>pos[p]=k);
  const pool=[];
  for(let x=0;x<n;x++){
    if(types.includes('at')) pool.push({t:`${who[x]} est en ${ord(pos[x]+1)} position.`,f:P=>P[x]===pos[x]});
    if(types.includes('notAt')) for(let k=0;k<n;k++) if(k!==pos[x]) pool.push({t:`${who[x]} n'est pas en ${ord(k+1)} position.`,f:P=>P[x]!==k});
    if(types.includes('end')&&(pos[x]===0||pos[x]===n-1)) pool.push({t:`${who[x]} est à l'une des deux extrémités.`,f:P=>P[x]===0||P[x]===n-1});
    for(let y=0;y<n;y++) if(y!==x){
      if(types.includes('before')&&pos[x]<pos[y]) pool.push({t:`${who[x]} est devant ${who[y]}.`,f:P=>P[x]<P[y]});
      if(types.includes('next')&&pos[x]+1===pos[y]) pool.push({t:`${who[x]} est juste devant ${who[y]}.`,f:P=>P[x]+1===P[y]});
      if(x<y&&types.includes('adj')&&Math.abs(pos[x]-pos[y])===1) pool.push({t:`${who[x]} et ${who[y]} sont côte à côte.`,f:P=>Math.abs(P[x]-P[y])===1});
      if(x<y&&types.includes('notAdj')&&Math.abs(pos[x]-pos[y])>1) pool.push({t:`${who[x]} et ${who[y]} ne sont pas côte à côte.`,f:P=>Math.abs(P[x]-P[y])>1});
      for(let z=y+1;z<n;z++) if(z!==x&&types.includes('between')&&((pos[y]<pos[x]&&pos[x]<pos[z])||(pos[z]<pos[x]&&pos[x]<pos[y])))
        pool.push({t:`${who[x]} est quelque part entre ${who[y]} et ${who[z]}.`,f:P=>(P[y]<P[x]&&P[x]<P[z])||(P[z]<P[x]&&P[x]<P[y])});
    }
  }
  const all=perms(n).map(order=>{const P=Array(n);order.forEach((p,k)=>P[p]=k);return P;});
  const count=cl=>all.reduce((c,P)=>c+(cl.every(x=>x.f(P))?1:0),0);
  let cl=[],cand=all; const sh=R.shuffle(pool);
  for(const c of sh){ if(cand.length===1)break; const nc=cand.filter(P=>c.f(P)); if(nc.length<cand.length){cl.push(c);cand=nc;} }
  if(cand.length!==1) return null;
  for(const c of [...cl]){ const rest=cl.filter(x=>x!==c); if(count(rest)===1) cl=rest; }   // on retire les indices inutiles
  if(cl.length>[0,6,6,7,7,9,10][L]||cl.length<3) return null;
  const askWho=R.chance(.55), k=R.int(0,n-1), x=R.int(0,n-1);
  let b,q;
  if(askWho){ b=build(who[hidden[k]],R.shuffle(who.filter((_,i)=>i!==hidden[k]))); q=`Qui est en ${ord(k+1)} position ?`; }
  else { b=build(String(pos[x]+1),R.shuffle([...Array(n).keys()].filter(i=>i!==pos[x]).map(i=>String(i+1))),{sortNum:true}); q=`À quelle position se trouve ${who[x]} ?`; }
  if(!b) return null;
  const vis=()=>`<div class="clues"><div class="clue-t">${n} personnes font la queue (1re = en tête de file). Voici les indices :</div>${R.shuffle(cl).map(c=>`<div class="clue">${c.t}</div>`).join('')}</div>`;
  return {q,vis,...b,e:`En croisant tous les indices, un seul ordre est possible : ${hidden.map((p,i)=>`${i+1}. ${who[p]}`).join(' · ')}. Astuce : placer d'abord les personnes les plus contraintes, puis éliminer les positions impossibles.`,
    key:'ordre'+who.join()+hidden.join(),time:[45,50,60,70,80,90][L-1]};
});

/* ---------- 3. L'enquête (une seule combinaison vraie/fausse possible) ---------- */
reg('raisonnement','enquete',L=>{
  const n=L<=3?4:5, who=R.sample(NAMES,n), tr=[1,1,2,2,n-1,2][L-1];
  for(let t=0;t<4000;t++){
    const st=who.map((_,s)=>{const k=R.int(0,2); if(k===0) return {type:'not',w:s}; const w=R.pick([...Array(n).keys()].filter(i=>i!==s)); return {type:k===1?'is':'not',w};});
    const truth=(S,h)=>S.type==='is'?h===S.w:h!==S.w;
    const counts=[...Array(n).keys()].map(h=>st.filter(S=>truth(S,h)).length);
    const ok=counts.map((c,h)=>c===tr?h:-1).filter(h=>h>=0);
    if(ok.length!==1) continue;
    const culprit=ok[0];
    const b=build(who[culprit],R.shuffle(who.filter((_,i)=>i!==culprit)).map(x=>x)); if(!b) continue;
    const say=(S,s)=>S.type==='is'?`C'est ${who[S.w]}.`:(S.w===s?`Ce n'est pas moi.`:`Ce n'est pas ${who[S.w]}.`);
    const rule=tr===n-1?`Une seule de ces déclarations est fausse, toutes les autres sont vraies.`:tr===1?`Une seule de ces déclarations est vraie, toutes les autres sont fausses.`:`Exactement ${tr===2?'deux':tr} de ces déclarations sont vraies, les autres sont fausses.`;
    const vis=()=>`<div class="clues"><div class="clue-t">Un objet a disparu : un seul des ${n} suspects est coupable.</div>${st.map((S,s)=>`<div class="clue"><b>${who[s]}</b> : « ${say(S,s)} »</div>`).join('')}<div class="clue-t" style="margin-top:8px;color:var(--gold)">${rule}</div></div>`;
    return {q:"Qui est le coupable ?",vis,...b,
      e:`On teste chaque hypothèse : ${who.map((w,h)=>`si c'est ${w}, ${counts[h]} déclaration${counts[h]>1?'s sont vraies':' est vraie'}${h===culprit?' ✔':''}`).join(' ; ')}. Seul ${who[culprit]} respecte la contrainte (${tr} vraie${tr>1?'s':''}).`,
      key:'enq'+who.join()+JSON.stringify(st),time:[50,55,60,70,80,90][L-1]};
  }
  return null;
});

/* ---------- 4. Les balances (équivalences en chaîne) ---------- */
const BAL_ITEMS=[{s:'c',c:0,n:'rond rouge',p:'ronds rouges'},{s:'3',c:1,n:'triangle bleu',p:'triangles bleus'},{s:'4',c:2,n:'carré vert',p:'carrés verts'},{s:'S',c:3,n:'étoile jaune',p:'étoiles jaunes'}];
reg('raisonnement','balances',L=>{
  const m=[1,2,2,3,3,3][L-1];
  const it=R.shuffle(BAL_ITEMS).slice(0,m+1);          // it[0] = le plus léger, it[m] = le plus lourd
  const A=[],B=[];
  for(let i=0;i<m;i++){
    const a=L<=2?1:R.pick(L<=4?[1,2]:[1,2,3]), b=R.pick(L<=2?[2,3,4]:L<=4?[2,3]:[2,3,4]);
    if(a===b||b<a) {i--;continue;}
    A.push(a);B.push(b);
  }
  const M=A.reduce((x,y)=>x*y,1), ans=B.reduce((x,y)=>x*y,1);
  if(ans>90||A.some((a,i)=>a>6||B[i]>6)) return null;
  const mist=[B.reduce((x,y)=>x+y,0),M*ans/Math.max(...A),ans+M];
  const b=numChoices(ans,mist); if(!b) return null;
  const order=R.shuffle([...Array(m).keys()]);
  const pan=(item,k,ox,oy)=>{let s='';for(let j=0;j<k;j++){const cx=ox+(j%3)*34-34,cy=oy-18-Math.floor(j/3)*34;s+=F.fig({s:item.s,c:item.c,f:'fill'},cx,cy,15);}return s;};
  const bw=290;
  const bal=(i,idx)=>{const ox=idx*bw;
    return `${F.ln(ox+145,150,ox+145,70,'#9aa3c8',6)}<polygon points="${ox+120},160 ${ox+170},160 ${ox+145},120" fill="#6e7899"/>
      ${F.ln(ox+30,70,ox+260,70,'#c9d0e6',7)}
      ${F.ln(ox+50,70,ox+50,118,'#9aa3c8',3)}${F.ln(ox+240,70,ox+240,118,'#9aa3c8',3)}
      <path d="M${ox+10} 118 H${ox+90} Q${ox+80} 134 ${ox+50} 134 Q${ox+20} 134 ${ox+10} 118Z" fill="#aab3d6"/>
      <path d="M${ox+200} 118 H${ox+280} Q${ox+270} 134 ${ox+240} 134 Q${ox+210} 134 ${ox+200} 118Z" fill="#aab3d6"/>
      ${pan(it[i+1],A[i],ox+50,118)}${pan(it[i],B[i],ox+240,118)}`;};
  const vis=()=>F.svg(m*bw,175,order.map((i,idx)=>bal(i,idx)).join(''));
  const steps=A.map((a,i)=>`${a} ${a>1?it[i+1].p:it[i+1].n} = ${B[i]} ${it[i].p}`);
  return {q:`Toutes ces balances sont en équilibre. Combien de ${it[0].p} équilibrent ${M} ${M>1?it[m].p:it[m].n} ?`,vis,wide:m>=2,...b,
    e:`Lecture des balances : ${steps.join(' ; ')}. En enchaînant les équivalences depuis la plus légère : ${M} ${M>1?it[m].p:it[m].n} valent ${ans} ${it[0].p}.`,
    key:'bal'+it.map(x=>x.n).join()+A.join()+B.join(),time:[40,50,60,70,80,90][L-1]};
});

/* ---------- 5. La machine à nombres (règle cachée) ---------- */
const ds=n=>String(n).split('').reduce((a,b)=>a+ +b,0);
const MACH={
  add:()=>{const k=R.int(3,15);return{f:x=>x+k,xs:[2,5,9,14],mist:x=>[x*k,x-k]};},
  mul:()=>{const k=R.int(2,9);return{f:x=>x*k,xs:[2,3,5,7],mist:x=>[x+k,x*k+1]};},
  lin:()=>{const a=R.int(2,5),c=R.pick([-3,-2,-1,1,2,3,4,5]);return{f:x=>a*x+c,xs:[1,2,4,6],mist:x=>[a*x,x+c,(a+1)*x+c]};},
  sq:()=>{const c=R.int(0,5);return{f:x=>x*x+c,xs:[2,3,4,6],mist:x=>[x*2+c,x*x,x*(x+1)+c]};},
  aff:()=>{const a=R.int(1,4),b=R.int(2,4);return{f:x=>(x+a)*b,xs:[1,2,4,6],mist:x=>[x*b+a,x+a*b,(x+a)+b]};},
  quad:()=>{const s=R.pick([1,-1]);return{f:x=>x*x+s*x,xs:[2,3,4,6],mist:x=>[x*x,x*2,x*x+s]};},
  dig:()=>({f:x=>x+ds(x),xs:[12,25,38,47],mist:x=>[x+ds(x)+1,x*2,x+ds(x)-1]}),
  rev:()=>({f:x=>+String(x).split('').reverse().join(''),xs:[12,34,57,76],mist:x=>[x,x+9,x-9]}),
  dsq:()=>({f:x=>ds(x)*x,xs:[12,13,21,23],mist:x=>[x+ds(x),ds(x)*10,ds(x)*(x-1)]}),
  twice:()=>{const c=R.int(1,4);return{f:x=>2*x*x-c,xs:[1,2,3,5],mist:x=>[2*x*x,x*x-c,4*x-c]};}
};
reg('raisonnement','machine',L=>{
  const list=[['add','mul'],['mul','lin','add'],['lin','sq','aff'],['sq','aff','quad','dig'],['quad','dig','twice','rev'],['twice','dsq','dig','quad']][L-1];
  const ty=R.pick(list), M=MACH[ty](), ex=M.xs.slice(0,3);
  let qx=M.xs[3]+(ty==='dig'||ty==='rev'||ty==='dsq'?R.int(1,5):0); if(!M.xs.every(x=>x!==qx)) qx=M.xs[3]+1;
  const ans=M.f(qx); if(!Number.isInteger(ans)||ans<0&&false) return null;
  const b=numChoices(ans,M.mist(qx)); if(!b) return null;
  let s=''; [...ex,qx].forEach((x,i)=>{const y=60*i+8,q=i===3;
    s+=box(20,y,96,50,'rgba(255,255,255,.1)','rgba(255,255,255,.35)',12,2)+F.T(x,68,y+27,28,'#fff')
      +box(130,y+10,60,30,'#3b3fb0','#ffcf4d',8,2)+F.T('?',160,y+26,22,'#ffe08a')+F.ln(116,y+25,130,y+25,'#ffe08a',3)+F.ln(190,y+25,214,y+25,'#ffe08a',3)
      +box(214,y,110,50,q?'#ffcf4d':'rgba(255,255,255,.1)',q?'#ff9d2e':'rgba(255,255,255,.35)',12,2)+F.T(q?'?':M.f(x),269,y+27,q?32:28,q?'#140f33':'#fff');});
  const rules={add:'on ajoute un nombre fixe',mul:'on multiplie par un nombre fixe',lin:'on multiplie puis on ajoute (ou retire) un nombre fixe',sq:'on élève au carré puis on ajoute un nombre fixe',aff:'on ajoute un nombre fixe puis on multiplie',quad:'on calcule x² ± x',dig:'on ajoute au nombre la somme de ses chiffres',rev:"on inverse l'ordre des chiffres",dsq:'on multiplie le nombre par la somme de ses chiffres',twice:'on calcule 2 × x² puis on retire un nombre fixe'};
  return {q:`La machine applique toujours la même règle. Que sort-elle pour ${qx} ?`,vis:()=>F.svg(340,250,s),...b,
    e:`Avec les exemples, la règle est : ${rules[ty]} (${ex.map(x=>`${x} → ${M.f(x)}`).join(' ; ')}). Pour ${qx}, on obtient ${ans}.`,
    key:'mach'+ty+ex.join()+qx+ans,time:[35,40,50,60,70,80][L-1]};
});
