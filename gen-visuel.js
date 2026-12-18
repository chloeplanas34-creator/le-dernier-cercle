/* ============================================================
   CATÉGORIE 1 — VISUEL
   intrus · différences · suite de figures · grille à compléter · dénombrement
   ============================================================ */
const DOM={s:['c','3','4','5','6','S'],c:[0,1,2,3,4,5],f:['fill','line'],d:[0,1,2,3,4],r:[0,45,90,135,180,225,270,315],z:[0.6,0.8,1]};
const CNP=['rouges','bleus','verts','jaunes','violets','oranges'];
const describeFig=a=>`${F.SN[a.s]} ${F.CN[a.c]}${a.f==='line'?' creux':''}${a.d?` avec ${a.d} point${a.d>1?'s':''}`:''}${a.z&&a.z<1?(a.z<.7?' (petit)':' (moyen)'):''}`;
const articleFig=a=>`un ${describeFig(a)}`;

/* ---------- 1. L'intrus ---------- */
reg('visuel','intrus',L=>{
  const pool=L<=2?['s','c']:L<=4?['s','c','f','d']:['s','c','f','d','r','z'];
  const rule=R.pick(pool);
  const others=['s','c','f','d','r','z'].filter(x=>x!==rule);
  const noise=R.sample(others,Math.min([1,2,2,3,4,4][L-1],others.length));
  const base={s:R.pick(DOM.s),c:R.pick(DOM.c),f:'fill',d:0,z:1};
  const v=R.pick(DOM[rule]), v2=R.pick(DOM[rule].filter(x=>x!==v));
  const figs=[0,1,2,3].map(()=>({...base}));
  const odd=R.int(0,3);
  figs.forEach((f,i)=>{f[rule]=i===odd?v2:v;});
  for(const nz of noise){                         // les autres caractéristiques varient pour brouiller les pistes
    let vals,mx,t=0;
    do{vals=[0,1,2,3].map(()=>R.pick(DOM[nz]));const cnt={};vals.forEach(x=>cnt[x]=(cnt[x]||0)+1);mx=Math.max(...Object.values(cnt));t++;}while(mx===3&&t<300);
    if(mx===3) return null;
    figs.forEach((f,i)=>f[nz]=vals[i]);
  }
  const b=build(F.opt(figs[odd]),figs.filter((_,i)=>i!==odd).map(f=>F.opt(f)));
  if(!b) return null;
  return {q:"Trois figures obéissent à la même règle. Laquelle est l'intrus ?",...b,
    e:`Les trois autres figures ${F.same[rule](v)}. L'intrus ${F.diff[rule](v2)}. Les autres caractéristiques changent d'une figure à l'autre pour brouiller les pistes : il fallait trouver la seule qui reste constante.`,
    time:[25,30,35,40,45,50][L-1]};
});

/* ---------- 2. Les différences entre deux images ---------- */
reg('visuel','differences',L=>{
  const [rows,cols]=[[3,3],[3,4],[4,4],[4,5],[5,5],[5,6]][L-1];
  const k=L<=3?1:[0,0,0,R.int(2,3),R.int(3,4),R.int(3,5)][L-1];
  const useDots=L>=4, useMark=L>=5;
  const mk=()=>({s:R.pick(DOM.s),c:R.pick(DOM.c),f:'fill',d:useDots?R.int(0,3):0,...(useMark?{r:R.pick([0,90,180,270])}:{})});
  const A=Array.from({length:rows*cols},mk), B=A.map(a=>({...a}));
  const kinds=L<=2?['s','c']:L===3?['s','c','f']:L===4?['s','c','f','d']:['c','f','d','r','s'];
  const cells=R.sample([...Array(rows*cols).keys()],k), notes=[];
  for(const idx of cells){
    const a=B[idx], at=R.pick(kinds), old=A[idx][at]; let nv;
    if(at==='d'){nv=old===0?1:old===3?2:old+R.pick([-1,1]);}
    else if(at==='r'){nv=(old+R.pick([90,180,270]))%360;}
    else if(at==='f'){nv=old==='fill'?'line':'fill';}
    else nv=R.pick(DOM[at].filter(x=>x!==old));
    a[at]=nv;
    const where=`ligne ${Math.floor(idx/cols)+1}, colonne ${idx%cols+1}`;
    notes.push(`${where} : `+({s:`un ${F.SN[old]} est devenu un ${F.SN[nv]}`,c:`le ${F.SN[A[idx].s]} ${F.CN[old]} est devenu ${F.CN[nv]}`,
      f:`la figure est devenue ${nv==='line'?'creuse':'pleine'}`,d:`le nombre de points passe de ${old} à ${nv}`,r:`le repère blanc a tourné vers ${F.ANG[nv]}`}[at]));
  }
  const cs=L<=3?60:L===4?54:48, gw=cols*cs, lab=24, gap=36, W=2*(lab+gw)+gap, H=rows*cs+lab+30;
  const grid=(arr,ox,title)=>{
    let s=F.T(title,ox+lab+gw/2,12,18,'#ffe08a');
    for(let c=0;c<cols;c++) s+=F.T(c+1,ox+lab+c*cs+cs/2,lab+8,13,'#9a93c7');
    for(let r=0;r<rows;r++){ s+=F.T(r+1,ox+8,lab+22+r*cs+cs/2,13,'#9a93c7');
      for(let c=0;c<cols;c++){ const x=ox+lab+c*cs, y=lab+22+r*cs;
        s+=box(x+2,y+2,cs-4,cs-4,'rgba(255,255,255,.07)','rgba(255,255,255,.14)',8,1)+F.fig(arr[r*cols+c],x+cs/2,y+cs/2,cs*.35); } }
    return s;
  };
  const vis=()=>F.svg(W,H+22,grid(A,0,'IMAGE 1')+grid(B,lab+gw+gap,'IMAGE 2'));
  let b,q;
  if(k===1){
    const idx=cells[0], r0=Math.floor(idx/cols), c0=idx%cols, txt=(r,c)=>`Ligne ${r+1} · Colonne ${c+1}`;
    const near=[],far=[];
    for(let i=0;i<rows*cols;i++){ if(i===idx)continue; const r=Math.floor(i/cols),c=i%cols; (Math.abs(r-r0)+Math.abs(c-c0)<=2?near:far).push(txt(r,c)); }
    b=build(txt(r0,c0),[...R.shuffle(near),...R.shuffle(far)]);
    q="Les deux images sont presque identiques : une seule case a changé. Laquelle ?";
  } else { b=numChoices(k,[k+1,k-1]); q="Combien de différences y a-t-il entre l'image 1 et l'image 2 ?"; }
  if(!b) return null;
  return {q,vis,wide:true,...b,e:`${k===1?'La différence :':'Les différences :'} ${notes.join(' ; ')}. Méthode : comparer les cases une à une, ligne par ligne.`,
    time:[30,35,40,50,60,70][L-1]};
});

/* ---------- 3. Suite de figures ---------- */
reg('visuel','suite',L=>{
  const nAttr=[1,1,2,2,3,3][L-1];
  const attrs=R.sample(L<=2?['s','c','d','r']:['s','c','d','r','z','f'],nAttr);
  const base={s:R.pick(DOM.s),c:R.pick(DOM.c),f:'fill',d:0,z:1};
  const rules={}, descs=[]; let maxP=2;
  attrs.forEach(at=>{
    if(at==='s'){const p=R.int(2,L>=5?4:3),vals=R.sample(DOM.s,p);rules.s=i=>vals[i%p];maxP=Math.max(maxP,p);descs.push(`la forme suit le cycle ${vals.map(x=>F.SN[x]).join(' → ')}`);}
    if(at==='c'){const p=R.int(2,L>=5?4:3),vals=R.sample(DOM.c,p);rules.c=i=>vals[i%p];maxP=Math.max(maxP,p);descs.push(`la couleur suit le cycle ${vals.map(x=>F.CN[x]).join(' → ')}`);}
    if(at==='d'){const m=R.int(3,4),s0=R.int(0,m-1);rules.d=i=>((s0+i)%m)+1;maxP=Math.max(maxP,m);descs.push(`le nombre de points augmente de 1 à chaque étape (de 1 à ${m}, puis retour à 1)`);}
    if(at==='r'){const st=R.pick([90,90,180,270]),s0=R.pick([0,90,180,270]);rules.r=i=>(s0+i*st)%360;maxP=Math.max(maxP,st===180?2:4);descs.push(`le repère blanc tourne de ${st===270?'90° dans le sens inverse des aiguilles':st+'° dans le sens des aiguilles'} d'une montre à chaque étape`.replace("aiguilles d'une montre d'une montre","aiguilles d'une montre"));}
    if(at==='z'){const vals=R.chance(.5)?[0.6,0.8,1]:[1,0.6];const p=vals.length;rules.z=i=>vals[i%p];maxP=Math.max(maxP,p);descs.push(`la taille ${p===3?'grandit (petit, moyen, grand) puis recommence':'alterne entre grand et petit'}`);}
    if(at==='f'){const s0=R.pick(['fill','line']);rules.f=i=>(i%2===0)?s0:(s0==='fill'?'line':'fill');descs.push(`la figure alterne entre pleine et creuse`);}
  });
  const nVis=Math.max(4,maxP+2), at=i=>{const a={...base};for(const k of attrs)a[k]=rules[k](i);return a;};
  const seq=Array.from({length:nVis+1},(_,i)=>at(i)), right=seq[nVis];
  const wrongs=[];
  for(const k of attrs) for(const off of [1,2,3,-1]){ if(nVis+off<0)continue; const a={...right,[k]:rules[k](nVis+off)}; wrongs.push(F.opt(a)); }
  if(attrs.length>=2) for(let t=0;t<6;t++){ const ks=R.sample(attrs,2),a={...right}; ks.forEach(k=>a[k]=rules[k](nVis+R.pick([1,2,-1]))); wrongs.push(F.opt(a)); }
  for(const sp of ['c','s','d','f'].filter(k=>!attrs.includes(k))) for(let j=0;j<2;j++) wrongs.push(F.opt({...right,[sp]:R.pick(DOM[sp].filter(x=>x!==right[sp]))}));  // dernier recours : un attribut constant qui change
  const b=build(F.opt(right),R.shuffle(wrongs));
  if(!b) return null;
  const bw=86, W=(nVis+1)*(bw+8)+8;
  let s='';
  seq.forEach((a,i)=>{const x=8+i*(bw+8),last=i===nVis;
    s+=box(x,10,bw,bw,last?'#ffcf4d':'rgba(255,255,255,.08)',last?'#ff9d2e':'rgba(255,255,255,.3)',14,2)+(last?F.T('?',x+bw/2,10+bw/2+2,46,'#140f33'):F.fig(a,x+bw/2,10+bw/2,bw*.34));});
  return {q:"Quelle figure complète la suite ?",vis:()=>F.svg(W,bw+20,s),wide:nVis>=5,...b,
    e:`Chaque caractéristique suit sa propre règle : ${descs.join(' ; ')}. En appliquant ces règles à la case suivante, on obtient ${articleFig(right)}.`,
    time:[30,35,40,50,60,70][L-1]};
});

/* ---------- 4. Grille à compléter (case vide) ---------- */
reg('visuel','grille',L=>{
  const n=L>=5?4:3;
  const attrs=[['s'],['s','c'],['s','c','d'],['s','c','z'],['s','c'],['s','c','d']][L-1];
  const doms={s:R.sample(DOM.s,n),c:R.sample(DOM.c,n),d:n===3?[1,2,3]:[1,2,3,4],z:[0.6,0.8,1]};
  const valid=n===3?[1,2]:[1,3], combos=[];
  valid.forEach(a=>valid.forEach(b=>combos.push([a,b])));
  const co=R.sample(combos,attrs.length), off=attrs.map(()=>R.int(0,n-1));
  const base={s:R.pick(DOM.s),c:R.pick(DOM.c),f:'fill',d:0,z:1};
  const cell=(r,c)=>{const a={...base};attrs.forEach((k,i)=>{a[k]=doms[k][(co[i][0]*r+co[i][1]*c+off[i])%n];});return a;};
  const right=cell(n-1,n-1), wrongs=[];
  for(const k of attrs) for(const v of doms[k]) if(v!==right[k]) wrongs.push(F.opt({...right,[k]:v}));
  for(let t=0;t<8;t++){const a={...right};R.sample(attrs,Math.min(2,attrs.length)).forEach(k=>a[k]=R.pick(doms[k]));wrongs.push(F.opt(a));}
  const sp=['c','s'].find(k=>!attrs.includes(k)); if(sp) wrongs.push(F.opt({...right,[sp]:R.pick(DOM[sp].filter(x=>x!==right[sp]))}));
  const b=build(F.opt(right),R.shuffle(wrongs));
  if(!b) return null;
  const cs=n===3?92:80; let s='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const x=8+c*(cs+8),y=8+r*(cs+8);
    if(r===n-1&&c===n-1) s+=box(x,y,cs,cs,'rgba(255,207,77,.12)','#ffcf4d',14,3,'stroke-dasharray="8 6"')+F.T('?',x+cs/2,y+cs/2+3,48,'#ffcf4d');
    else s+=box(x,y,cs,cs,'rgba(255,255,255,.08)','rgba(255,255,255,.25)',14,2)+F.fig(cell(r,c),x+cs/2,y+cs/2,cs*.34);}
  const nm={s:'forme',c:'couleur',d:'nombre de points',z:'taille'};
  return {q:"Quelle figure faut-il placer dans la case vide ?",vis:()=>F.svg(n*(cs+8)+8,n*(cs+8)+8,s),...b,
    e:`Dans chaque ligne et chaque colonne, ${attrs.map(k=>`chaque ${nm[k]}`).join(', ')} n'apparaît${attrs.length>1?'ent':''} qu'une seule fois. Sur la dernière ligne et la dernière colonne, il ne reste donc que : ${articleFig(right)}.`,
    time:[35,40,50,60,70,80][L-1]};
});

/* ---------- 5. Dénombrement (observation) ---------- */
reg('visuel','denombrement',L=>{
  const W=600,H=340,Rr=L>=6?25:22;
  const shapes=L<=2?R.sample(['c','3','4'],3):R.sample(DOM.s,4);
  const cols=L<=2?[0,1,2]:R.sample(DOM.c,L<=4?3:4);
  const rnd=()=>({s:R.pick(shapes),c:R.pick(cols),f:'fill',d:L>=6?R.int(0,3):0});
  let match,phr,t;
  const sT=R.pick(shapes), cT=R.pick(cols);
  if(L<=2){ match=a=>a.s===sT; phr=`${F.SNP[sT]}`; t=L===1?R.int(4,8):R.int(6,11); }
  else if(L<=4){ match=a=>a.s===sT&&a.c===cT; phr=`${F.SNP[sT]} ${CNP[cT]}`; t=L===3?R.int(4,9):R.int(5,11); }
  else if(L===5){ const s2=R.pick(shapes.filter(x=>x!==sT)),c2=R.pick(cols.filter(x=>x!==cT)); match=a=>(a.s===sT&&a.c===cT)||(a.s===s2&&a.c===c2); phr=`${F.SNP[sT]} ${CNP[cT]} ou ${F.SNP[s2]} ${CNP[c2]}`; t=R.int(6,12); }
  else { match=a=>a.s===sT&&a.c===cT&&a.d===2; phr=`${F.SNP[sT]} ${CNP[cT]} avec exactement 2 points`; t=R.int(3,8); }
  const total=[14,18,20,24,28,30][L-1]+R.int(0,3), items=[];
  while(items.filter(match).length<t){ // fabrique les cibles
    let a;
    if(L===5){ const s2=R.chance(.5); a=s2?{s:sT,c:cT,f:'fill',d:0}:{...rnd()}; if(!match(a)) continue; }
    else if(L<=2) a={...rnd(),s:sT}; else if(L<=4) a={s:sT,c:cT,f:'fill',d:0}; else a={s:sT,c:cT,f:'fill',d:2};
    items.push(a);
  }
  let guard=0; while(items.length<total&&guard++<500){ const a=rnd(); if(!match(a)) items.push(a); }
  const truth=items.filter(match).length;
  const pos=[]; let tries=0;
  while(pos.length<items.length&&tries++<8000){ const x=Rr+8+Math.random()*(W-2*Rr-16), y=Rr+8+Math.random()*(H-2*Rr-16);
    if(pos.every(p=>(p[0]-x)**2+(p[1]-y)**2>(2*Rr+5)**2)) pos.push([x,y]); }
  if(pos.length<items.length) return null;
  const order=R.shuffle(items.map((_,i)=>i));
  const s=order.map((i,k)=>F.fig(items[i],pos[k][0],pos[k][1],Rr)).join('');
  const b=numChoices(truth,[truth+1,truth-1,truth+2]);
  if(!b) return null;
  return {q:`Combien y a-t-il de ${phr} dans cette image ?`,vis:()=>F.svg(W,H,s),wide:true,...b,
    e:`Il y a ${truth} ${phr}. Astuce : compter par rangées en barrant mentalement chaque figure, et ne retenir que celles qui respectent exactement tous les critères.`,
    time:[30,35,40,50,60,70][L-1]};
});
