/* ============================================================
   CATÉGORIE 6 — ESPACE
   rotation / miroir · pliage · déplacement sur une grille · formes imbriquées · vue de face
   ============================================================ */

/* ---------- outils : formes en cases (polyominos) ---------- */
const nrm=cs=>{const mr=Math.min(...cs.map(c=>c[0])),mc=Math.min(...cs.map(c=>c[1]));return cs.map(([r,c,m])=>[r-mr,c-mc,m||0]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);};
const rot90=cs=>nrm(cs.map(([r,c,m])=>[c,-r,m]));
const mirH=cs=>nrm(cs.map(([r,c,m])=>[r,-c,m]));   // miroir à droite (retournement gauche-droite)
const mirV=cs=>nrm(cs.map(([r,c,m])=>[-r,c,m]));   // retournement haut-bas
const pkey=cs=>nrm(cs).map(c=>c.join(',')).join(';');
const rotN=(cs,k)=>{let t=nrm(cs);for(let i=0;i<k;i++)t=rot90(t);return t;};
const connected=cs=>{const set=new Set(cs.map(c=>c[0]+','+c[1])),seen=new Set([cs[0][0]+','+cs[0][1]]),st=[[cs[0][0],cs[0][1]]];
  while(st.length){const [r,c]=st.pop();for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(r+dr)+','+(c+dc);if(set.has(k)&&!seen.has(k)){seen.add(k);st.push([r+dr,c+dc]);}}}return seen.size===cs.length;};
function randPoly(n,g,marked){
  for(let t=0;t<400;t++){
    const cs=[[0,0]]; while(cs.length<n){const c=R.pick(cs),d=R.pick([[1,0],[-1,0],[0,1],[0,-1]]),nc=[c[0]+d[0],c[1]+d[1]];if(!cs.some(x=>x[0]===nc[0]&&x[1]===nc[1]))cs.push(nc);}
    const s=nrm(cs.map(c=>[c[0],c[1],0])),h=Math.max(...s.map(c=>c[0]))+1,w=Math.max(...s.map(c=>c[1]))+1;
    if(h>g||w>g||h<2||w<2) continue;
    if(marked) s[R.int(0,n-1)][2]=1;
    const keys=[0,1,2,3].map(k=>pkey(rotN(s,k)));
    if(new Set(keys).size<4) continue;                       // pas de symétrie de rotation
    if(keys.includes(pkey(mirH(s)))) continue;               // la figure doit être « orientée » (≠ son miroir)
    return s;
  }
  return null;
}
function alter(s){                                            // déplace une case non marquée
  for(let t=0;t<60;t++){
    const i=R.int(0,s.length-1); if(s[i][2]) continue;
    const rest=s.filter((_,j)=>j!==i), spots=[];
    rest.forEach(([r,c])=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{const p=[r+dr,c+dc];if(!s.some(x=>x[0]===p[0]&&x[1]===p[1])&&!spots.some(x=>x[0]===p[0]&&x[1]===p[1]))spots.push(p);}));
    if(!spots.length) continue; const p=R.pick(spots), n=[...rest,[p[0],p[1],0]];
    if(connected(n)) return nrm(n);
  } return null;
}
function polySvg(s,cs=30){
  const g=5, off=(dim)=>(g-dim)*cs/2; const h=Math.max(...s.map(c=>c[0]))+1,w=Math.max(...s.map(c=>c[1]))+1;
  const sh=s.map(([r,c,m])=>box(8+off(w)+c*cs+1,8+off(h)+r*cs+1,cs-2,cs-2,m?'#ffcf4d':'#45a0ff',m?'#fff':'#9cc8ff',5,2)).join('');
  return F.svg(g*cs+16,g*cs+16,sh);
}

/* ---------- 1. Rotation / miroir ---------- */
reg('espace','rotation',L=>{
  const n=[4,5,5,6,7,8][L-1], g=n>=7?5:4;
  const S=randPoly(n,g,L>=2); if(!S) return null;
  const mode=L>=3&&R.chance(.5)?'miroir':'rotation';
  const opt=(s,t)=>({t:t||'figure',key:pkey(s),i:()=>polySvg(s,n>=7?26:30)});
  let right,wrong=[],q,e;
  if(mode==='rotation'){
    const k=R.pick([1,2,3]); right=rotN(S,k);
    for(let j=0;j<3;j++) wrong.push(rotN(mirH(S),R.int(0,3)));
    for(let j=0;j<4;j++){const a=alter(S); if(a) wrong.push(rotN(a,R.int(0,3)));}
    q="Laquelle de ces figures est la figure de gauche, simplement tournée (sans être retournée) ?";
    e=`La bonne figure est exactement la même forme, tournée de ${k*90}°. Les autres sont soit des images en miroir (retournées, impossibles à obtenir en tournant), soit des figures dont une case a changé de place. Astuce : suivre la case jaune pendant la rotation.`;
  } else {
    right=mirH(S);
    wrong=[rotN(S,1),rotN(S,2),rotN(S,3),mirV(S)];
    const a=alter(mirH(S)); if(a) wrong.push(a);
    q="On place un miroir à droite de la figure. Quelle est son reflet ?";
    e=`Un miroir vertical retourne la figure de gauche à droite : ce qui était à gauche se retrouve à droite, mais le haut reste en haut. La case jaune passe donc de l'autre côté. Les autres propositions sont des rotations ou un retournement haut-bas.`;
  }
  const b=build(opt(right),R.shuffle(wrong).filter(w=>pkey(w)!==pkey(right)).map(w=>opt(w)));
  if(!b) return null;
  return {q,vis:()=>polySvg(S,n>=7?30:36),...b,e,key:'rot'+pkey(S)+mode,time:[35,40,50,55,60,70][L-1]};
});

/* ---------- 2. Pliage et dépliage ---------- */
reg('espace','pliage',L=>{
  const N=L<=2?4:6, dbl=L>=5, mode=dbl?'VH':R.pick(['V','H']), k=[1,2,2,3,2,3][L-1], h2=N/2;
  const r0=(mode!=='V')?h2:0, c0=(mode!=='H')?h2:0;
  const reg_=[]; for(let r=r0;r<N;r++)for(let c=c0;c<N;c++)reg_.push([r,c]);
  const holes=R.sample(reg_,k);
  const mV=h=>h.map(([r,c])=>[r,N-1-c]), mH=h=>h.map(([r,c])=>[N-1-r,c]);
  const uni=(...ls)=>{const m=new Map();ls.flat().forEach(([r,c])=>m.set(r+','+c,[r,c]));return [...m.values()];};
  const key=h=>h.map(p=>p.join(',')).sort().join(';');
  const unfold=hh=>mode==='V'?uni(hh,mV(hh)):mode==='H'?uni(hh,mH(hh)):uni(hh,mV(hh),mH(hh),mV(mH(hh)));
  const right=unfold(holes), wrong=[];
  const empties=()=>{const all=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)all.push([r,c]);return all;};
  const moved=hh=>{const m=hh.map(p=>[...p]),i=R.int(0,m.length-1),free=empties().filter(p=>!m.some(x=>x[0]===p[0]&&x[1]===p[1]));m[i]=R.pick(free);return m;};
  if(mode==='V'){wrong.push(uni(holes,mH(holes)),uni(holes,holes.map(([r,c])=>[r,c-h2])),holes,moved(right));}
  else if(mode==='H'){wrong.push(uni(holes,mV(holes)),uni(holes,holes.map(([r,c])=>[r-h2,c])),holes,moved(right));}
  else {wrong.push(uni(holes,mV(holes)),uni(holes,mH(holes)),uni(holes,mV(mH(holes))),uni(holes,holes.map(([r,c])=>[r,c-h2]),holes.map(([r,c])=>[r-h2,c]),holes.map(([r,c])=>[r-h2,c-h2])),moved(right));}
  const cs=N===4?34:26;
  const grid=hh=>{let s='';for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=6+c*cs,y=6+r*cs,hole=hh.some(p=>p[0]===r&&p[1]===c);
    s+=box(x,y,cs,cs,'#e8ecfa','#9aa3c8',2,1)+(hole?`<circle cx="${x+cs/2}" cy="${y+cs/2}" r="${cs*.32}" fill="#10123f" stroke="#ffcf4d" stroke-width="2"/>`:'');}
    return F.svg(N*cs+12,N*cs+12,s);};
  const opt=hh=>({t:'feuille',key:key(hh),i:()=>grid(hh)});
  const b=build(opt(right),wrong.filter(w=>key(w)!==key(right)).map(opt)); if(!b) return null;
  // feuille pliée
  const fw=(N-c0),fh=(N-r0),pc=N===4?64:56;
  let s='';
  for(let r=0;r<fh;r++)for(let c=0;c<fw;c++){const x=14+c*pc,y=14+r*pc,hole=holes.some(p=>p[0]===r+r0&&p[1]===c+c0);
    s+=box(x,y,pc,pc,'#e8ecfa','#9aa3c8',2,1)+(hole?`<circle cx="${x+pc/2}" cy="${y+pc/2}" r="${pc*.3}" fill="#10123f" stroke="#ffcf4d" stroke-width="3"/>`:'');}
  const W=fw*pc+28,H=fh*pc+28;
  if(mode!=='H') s+=F.ln(14,10,14,14+fh*pc+4,'#ffcf4d',6)+F.T('pli',14,H-4,13,'#ffcf4d');
  if(mode!=='V') s+=F.ln(10,14,14+fw*pc+4,14,'#ffcf4d',6)+F.T('pli',W-18,6,13,'#ffcf4d');
  const desc=mode==='V'?"en deux, de la gauche vers la droite":mode==='H'?"en deux, du haut vers le bas":"en quatre : d'abord de la gauche vers la droite, puis du haut vers le bas";
  return {q:`On plie une feuille carrée ${desc}, puis on perce ${k} trou${k>1?'x':''} à travers toutes les épaisseurs. À quoi ressemble la feuille dépliée ?`,vis:()=>F.svg(W,H+8,s),...b,
    e:`Chaque trou est percé à travers toutes les épaisseurs : une fois la feuille dépliée, il se retrouve ${mode==='VH'?"dans chacun des quatre quarts, symétrique par rapport aux deux plis":"de l'autre côté du pli, à la même distance du pli (symétrie)"}. Au total, ${right.length} trous.`,
    key:'plie'+mode+key(holes),time:[35,40,50,60,70,80][L-1]};
});

/* ---------- 3. Déplacement d'un robot sur une grille ---------- */
reg('espace','robot',L=>{
  const g=[5,5,6,6,7,7][L-1], nIns=[3,4,5,6,7,8][L-1];
  const H4=[[-1,0],[0,1],[1,0],[0,-1]], HN=['le haut','la droite','le bas','la gauche'];
  const start=[R.int(1,g-2),R.int(1,g-2)], h0=R.int(0,3);
  const types=['F','F','F','L','R'].concat(L>=4?['B']:[],L>=5?['U']:[]);
  const ins=[];
  for(let i=0;i<nIns;i++){const t=R.pick(types);ins.push(t==='F'||t==='B'?{t,k:R.int(1,L>=4?3:2)}:{t});}
  if(!ins.some(x=>x.t==='L'||x.t==='R')) return null;
  const sim=(list)=>{let [r,c]=start,h=h0;for(const x of list){
    if(x.t==='L')h=(h+3)%4;else if(x.t==='R')h=(h+1)%4;else if(x.t==='U')h=(h+2)%4;
    else{const d=H4[x.t==='F'?h:(h+2)%4];r+=d[0]*x.k;c+=d[1]*x.k;}
    if(r<0||c<0||r>=g||c>=g)return null;}return [r,c];};
  const end=sim(ins); if(!end||(end[0]===start[0]&&end[1]===start[1])) return null;
  const swap=ins.map(x=>x.t==='L'?{t:'R'}:x.t==='R'?{t:'L'}:x);
  const noFirst=(()=>{const i=ins.findIndex(x=>x.t==='L'||x.t==='R'||x.t==='U');return ins.filter((_,j)=>j!==i);})();
  const noBack=ins.map(x=>x.t==='B'?{t:'F',k:x.k}:x);
  const lastPlus=ins.map((x,i)=>i===ins.length-1&&x.k?{...x,k:x.k+1}:x);
  const firstMinus=ins.map((x,i)=>x.k&&ins.findIndex(y=>y.k)===i?{...x,k:Math.max(1,x.k-1)}:x);
  const cands=[sim(swap),sim(noFirst),sim(noBack),sim(lastPlus),sim(firstMinus)].filter(Boolean);
  const cells=[end]; for(const p of cands) if(!cells.some(q=>q[0]===p[0]&&q[1]===p[1])&&!(p[0]===start[0]&&p[1]===start[1])) cells.push(p);
  let guard=0; while(cells.length<4&&guard++<200){const p=[Math.max(0,Math.min(g-1,end[0]+R.int(-2,2))),Math.max(0,Math.min(g-1,end[1]+R.int(-2,2)))]; if(!cells.some(q=>q[0]===p[0]&&q[1]===p[1])&&!(p[0]===start[0]&&p[1]===start[1])) cells.push(p);}
  if(cells.length<4) return null;
  const four=[cells[0],...R.shuffle(cells.slice(1)).slice(0,3)], order=R.shuffle([0,1,2,3]);
  const letters=['A','B','C','D'], at=Array(4); order.forEach((pos,j)=>at[pos]=four[j]);   // at[lettre] = case
  const a=order[0];
  const cs=g>=7?44:50; let s='';
  for(let r=0;r<g;r++)for(let c=0;c<g;c++) s+=box(8+c*cs,8+r*cs,cs,cs,'rgba(255,255,255,.07)','rgba(255,255,255,.22)',4,1);
  at.forEach((p,i)=>{s+=`<circle cx="${8+p[1]*cs+cs/2}" cy="${8+p[0]*cs+cs/2}" r="${cs*.36}" fill="rgba(255,207,77,.2)" stroke="#ffcf4d" stroke-width="2.5"/>`+F.T(letters[i],8+p[1]*cs+cs/2,8+p[0]*cs+cs/2+2,cs*.42,'#ffe08a');});
  const cx=8+start[1]*cs+cs/2, cy=8+start[0]*cs+cs/2, ang=h0*90;
  s+=`<g transform="translate(${cx},${cy}) rotate(${ang})"><circle r="${cs*.4}" fill="#36e6a0" stroke="#fff" stroke-width="2.5"/><polygon points="0,${-cs*.3} ${cs*.2},${cs*.16} ${-cs*.2},${cs*.16}" fill="#10123f"/></g>`;
  const txt=x=>x.t==='F'?`Avance de ${x.k} case${x.k>1?'s':''}`:x.t==='B'?`Recule de ${x.k} case${x.k>1?'s':''}`:x.t==='L'?'Tourne à gauche':x.t==='R'?'Tourne à droite':'Fais demi-tour';
  const vis=()=>`${F.svg(g*cs+16,g*cs+16,s)}<div class="steps">${ins.map((x,i)=>`<span class="st"><i>${i+1}</i>${txt(x)}</span>`).join('')}</div>`;
  const b={o:letters.map(t=>({t:'Case '+t})),a,keepOrder:true};
  return {q:`Le robot vert part de la case marquée, tourné vers ${HN[h0]}. Il exécute les ordres dans l'ordre. Sur quelle case lettrée arrive-t-il ?`,vis,wide:true,...b,
    e:`Départ : ligne ${start[0]+1}, colonne ${start[1]+1}, tourné vers ${HN[h0]}. En suivant les ordres un par un (⚠ « gauche » et « droite » dépendent de la direction où regarde le robot), il arrive en ligne ${end[0]+1}, colonne ${end[1]+1} : c'est la case ${letters[a]}.`,
    key:'rob'+start+h0+JSON.stringify(ins),time:[40,45,55,65,75,85][L-1]};
});

/* ---------- 4. Formes imbriquées (dénombrement) ---------- */
reg('espace','imbriquees',L=>{
  const sq=n=>({kind:'sq',n,ans:n*(n+1)*(2*n+1)/6,naive:n*n,txt:`carrés de toutes tailles dans un quadrillage ${n}×${n}`,
    e:`On compte par taille : ${Array.from({length:n},(_,i)=>`${(n-i)**2} carré${(n-i)**2>1?'s':''} de ${i+1}×${i+1}`).join(', ')} ; total ${n*(n+1)*(2*n+1)/6}.`});
  const tri=n=>{let tot=0,parts=[];for(let k=1;k<=n;k++){const up=(n-k+1)*(n-k+2)/2,dn=n>=2*k?(n-2*k+1)*(n-2*k+2)/2:0;tot+=up+dn;parts.push(`taille ${k} : ${up+dn}`);}
    return {kind:'tri',n,ans:tot,naive:n*n,txt:`triangles de toutes tailles (petits ou grands, pointe en haut ou en bas)`,e:`On compte par taille — ${parts.join(' ; ')} — soit ${tot} au total.`};};
  const rect=(m,n)=>({kind:'rect',m,n,ans:(m*(m+1)/2)*(n*(n+1)/2),naive:m*n,txt:`rectangles (carrés compris) dans un quadrillage ${m}×${n}`,e:`Un rectangle se choisit avec 2 lignes verticales parmi ${n+1} et 2 lignes horizontales parmi ${m+1} : ${(n+1)*n/2} × ${(m+1)*m/2} = ${(m*(m+1)/2)*(n*(n+1)/2)}.`});
  const pool=[[sq(2)],[sq(3)],[tri(2),rect(2,2)],[tri(3),rect(2,3)],[sq(4),rect(3,3)],[tri(4),sq(5),rect(3,4)]][L-1], it=R.pick(pool);
  const W=300,Hh=260; let s='';
  if(it.kind==='sq'||it.kind==='rect'){
    const rows=it.kind==='sq'?it.n:it.m, cols=it.kind==='sq'?it.n:it.n, cs=Math.min(230/Math.max(rows,cols),70), x0=(W-cols*cs)/2, y0=(Hh-rows*cs)/2;
    s+=`<rect x="${x0}" y="${y0}" width="${cols*cs}" height="${rows*cs}" fill="rgba(69,160,255,.15)" stroke="#ffcf4d" stroke-width="4"/>`;
    for(let i=1;i<cols;i++) s+=F.ln(x0+i*cs,y0,x0+i*cs,y0+rows*cs,'#ffcf4d',3);
    for(let i=1;i<rows;i++) s+=F.ln(x0,y0+i*cs,x0+cols*cs,y0+i*cs,'#ffcf4d',3);
  } else {
    const n=it.n, A=[W/2,18], B=[28,Hh-18], C=[W-28,Hh-18], P=(u,v,t)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t];
    s+=`<polygon points="${A} ${B} ${C}" fill="rgba(69,160,255,.15)" stroke="#ffcf4d" stroke-width="4" stroke-linejoin="round"/>`;
    for(let k=1;k<n;k++){const p=P(A,B,k/n),q=P(A,C,k/n);s+=F.ln(p[0],p[1],q[0],q[1],'#ffcf4d',3);
      const b1=P(B,C,k/n),r1=P(C,A,(n-k)/n);s+=F.ln(b1[0],b1[1],r1[0],r1[1],'#ffcf4d',3);
      const s1=P(B,A,k/n);s+=F.ln(b1[0],b1[1],s1[0],s1[1],'#ffcf4d',3);}
  }
  const b=numChoices(it.ans,[it.naive,it.ans-1,it.ans+1,it.ans-2]); if(!b) return null;
  return {q:`Combien de ${it.txt} peux-tu compter dans cette figure ?`,vis:()=>F.svg(W,Hh,s),...b,e:`${it.e} Piège fréquent : ne compter que les plus petites formes (${it.naive}).`,
    key:'imb'+it.kind+(it.n||'')+(it.m||''),time:[35,40,50,60,70,80][L-1]};
});

/* ---------- 5. Vue de face d'une construction de cubes ---------- */
reg('espace','cubes',L=>{
  const [rows,cols,mx]=[[3,3,2],[3,3,3],[3,4,3],[4,4,3],[4,4,4],[4,5,4]][L-1];
  const Gd=Array.from({length:rows},()=>Array.from({length:cols},()=>R.int(0,mx)));
  const colMax=Array.from({length:cols},(_,c)=>Math.max(...Gd.map(r=>r[c])));
  if(colMax.some(x=>x===0)) return null;
  const rowMax=Gd.map(r=>Math.max(...r)), colMin=Array.from({length:cols},(_,c)=>Math.min(...Gd.map(r=>r[c])));
  const mk=a=>a.join(',');
  const rev=[...colMax].reverse(), bump=colMax.map((x,i)=>i===R.int(0,cols-1)?x+(x>1?-1:1):x);
  const cands=[rowMax.length===cols?rowMax:[...rowMax,...Array(Math.max(0,cols-rowMax.length)).fill(1)].slice(0,cols),rev,colMin.map(x=>Math.max(1,x)),bump,colMax.map(x=>Math.min(mx,x+1)),colMax.map((x,i)=>i%2?x:Math.max(1,x-1))];
  const sil=a=>{const cs=28,W=6*cs+12,Hh=(mx+1)*cs+12; let s='';a.forEach((h,i)=>{for(let j=0;j<h;j++)s+=box(6+i*cs,Hh-6-(j+1)*cs,cs-2,cs-2,'#45a0ff','#9cc8ff',4,2);});
    return F.svg(W,Hh,s+F.ln(6,Hh-5,6+a.length*cs,Hh-5,'#ffe08a',3));};
  const opt=a=>({t:'vue',key:mk(a),i:()=>sil(a)});
  const b=build(opt(colMax),cands.filter(c=>mk(c)!==mk(colMax)).map(opt)); if(!b) return null;
  const cs=62; let s=F.T('VUE DE DESSUS (le chiffre = nombre de cubes empilés)',(cols*cs+16)/2,10,14,'#ffe08a');
  Gd.forEach((row,r)=>row.forEach((v,c)=>{const x=8+c*cs,y=24+r*cs;s+=box(x,y,cs-4,cs-4,v?'rgba(69,160,255,.35)':'rgba(255,255,255,.05)',v?'#9cc8ff':'rgba(255,255,255,.2)',8,2)+F.T(v||'·',x+cs/2-2,y+cs/2-2,28,v?'#fff':'#6b6f9a');}));
  s+=F.T('▲  tu regardes la construction depuis ce côté (face)',(cols*cs+16)/2,24+rows*cs+14,14,'#36e6a0');
  return {q:"Voici une construction de cubes vue de dessus. Quelle est sa vue de face ?",vis:()=>F.svg(cols*cs+16,rows*cs+54,s),...b,
    e:`En vue de face, on voit pour chaque colonne la pile la plus haute : ${colMax.join(', ')}. Les autres propositions correspondent à la vue de côté, à la vue inversée (gauche-droite) ou à des piles mal comptées.`,
    key:'cub'+Gd.flat().join(''),time:[35,40,50,55,60,70][L-1]};
});
