/* ============================================================
   CATÉGORIE 5 — CALCUL
   calcul mental · nombre manquant · opérations à choisir · pyramide · carré magique · problèmes
   ============================================================ */
const evalEx=s=>Function('"use strict";return ('+s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')+')')();
/* évaluation « de gauche à droite » (piège classique : oublier les priorités) */
function leftToRight(tokens){
  const t=tokens.filter(x=>x!=='('&&x!==')'); let v=+t[0];
  for(let i=1;i<t.length;i+=2){const n=+t[i+1];v=t[i]==='+'?v+n:t[i]==='−'?v-n:t[i]==='×'?v*n:v/n;}
  return v;
}
/* grosse expression affichée dans un cadre */
function exprVis(text,sub){
  const len=[...text].length, fs=len<=12?64:len<=18?52:len<=26?42:34;
  return F.svg(640,sub?140:110,F.T(text,320,sub?48:55,fs,'#ffe08a')+(sub?F.T(sub,320,112,22,'#c7bdff'):''));
}

/* ---------- 1. Calcul mental (avec priorités) ---------- */
reg('calcul','calcul-mental',L=>{
  const r=(a,b)=>R.int(a,b); let tk;
  if(L===1){const a=r(12,60),b=r(10,40),c=r(5,Math.min(30,a+b-1));tk=[a,'+',b,'−',c];}
  else if(L===2){const a=r(3,9),b=r(4,12),c=r(5,40);tk=R.chance(.5)?[a,'×',b,'+',c]:[c+a*b,'−',a,'×',b];}
  else if(L===3){tk=R.chance(.5)?['(',r(3,15),'+',r(3,15),')','×',r(3,9)]:[r(3,9),'×',r(3,9),'+',r(3,9),'×',r(3,9)];}
  else if(L===4){const a=r(3,9),b=r(3,9),c=r(2,9),d=r(2,9),e=r(5,30);tk=R.chance(.5)?[a,'×',b,'−',c,'×',d,'+',e]:['(',r(8,25),'+',r(8,25),')','×',r(3,9),'−',r(5,40)];}
  else if(L===5){const d=r(3,9),q=r(4,12),a=r(4,12),b=r(4,12),c=a*b-q*d;if(c<=0)return null;tk=['(',a,'×',b,'−',c,')','÷',d,'+',r(6,30)];}
  else {if(R.chance(.5)){tk=['(',r(5,20),'+',r(5,20),')','×','(',r(10,30),'−',r(3,9),')'];}else{const c=r(3,9),q=r(3,12),a=c*q,b=r(2,9);tk=[a,'×',b,'÷',c,'+',r(3,9),'×',r(3,9)];}}
  const text=tk.join(' ').replace(/\( /g,'(').replace(/ \)/g,')'), ans=evalEx(tk.join(' '));
  if(!Number.isInteger(ans)||ans<0) return null;
  const lr=leftToRight(tk), mist=[lr,ans+10,ans-10,ans+1,ans-1];
  const b=numChoices(ans,mist); if(!b) return null;
  return {q:"Calcule mentalement.",vis:()=>exprVis(text+' = ?'),...b,
    e:`En respectant les priorités (parenthèses d'abord, puis × et ÷, enfin + et −), ${text} = ${fmtN(ans)}.${Number.isInteger(lr)&&lr!==ans?` Attention au piège : calculer simplement de gauche à droite donnerait ${fmtN(lr)}.`:''}`,
    key:'cm'+text,time:[25,30,35,40,45,50][L-1]};
});

/* ---------- 2. Le nombre manquant ---------- */
reg('calcul','nombre-manquant',L=>{
  const r=(a,b)=>R.int(a,b), k=r(0,1); let txt,right,mist;
  if(L===1){const a=r(5,40),x=r(2,40),j=r(0,2);
    if(j===0){txt=`? + ${a} = ${x+a}`;right=x;mist=[x+2*a,a];}
    else if(j===1){txt=`${x+a} − ? = ${a}`;right=x;mist=[x+2*a,a];}
    else {txt=`? − ${a} = ${x}`;right=x+a;mist=[x-a,x+2*a];}}
  else if(L===2){const a=r(3,9),x=r(3,15);
    if(k===0){txt=`${a} × ? = ${a*x}`;right=x;mist=[a+x,a*x];}
    else {txt=`? ÷ ${a} = ${x}`;right=a*x;mist=[x+a,a*x+a,x];}}
  else if(L===3){const a=r(3,9),b=r(3,25),x=r(3,12);
    if(k===0){txt=`? × ${a} + ${b} = ${x*a+b}`;right=x;mist=[x*a,x+b,x*a+b];}
    else {if(a*x<=b)return null;txt=`${a} × ? − ${b} = ${a*x-b}`;right=x;mist=[a*x,x+b,a*x-b];}}
  else if(L===4){const a=r(2,9),b=r(2,6),x=r(2,12);
    if(k===0){txt=`(? + ${a}) × ${b} = ${(x+a)*b}`;right=x;mist=[x+a,x*b,(x+a)*b-a];}
    else {txt=`(? − ${a}) ÷ ${b} = ${x}`;right=x*b+a;mist=[x*b,x*b-a,x+a];}}
  else if(L===5){const a=r(2,9),b=r(2,6),c=r(2,5),x=r(2,12);
    if(k===0){if(a*x<=b*c)return null;txt=`${a} × ? − ${b} × ${c} = ${a*x-b*c}`;right=x;mist=[a*x,x+b*c,x+1];}
    else {txt=`? × ? + ${a} = ${x*x+a}`;right=x;mist=[x+1,x-1,a*x];}}
  else {const a=r(2,6),b=r(2,6),x=r(2,12);
    if(k===0){txt=`${a} × ? + ${b} × ? = ${(a+b)*x}`;right=x;mist=[x+1,x-1,a+b];}
    else {txt=`(? + ${a})² = ${(x+a)**2}`;right=x;mist=[x+a,x+2*a,(x+a)*2];}}
  const b=numChoices(right,mist.filter(Number.isInteger)); if(!b) return null;
  return {q:"Quel nombre remplace le « ? » ?",vis:()=>exprVis(txt),...b,
    e:`On remonte l'opération en sens inverse pour isoler « ? ». Vérification : ${txt.replace(/\?/g,String(right))} est exact, donc ? = ${fmtN(right)}.`,
    key:'nm'+txt,time:[25,30,35,45,50,60][L-1]};
});

/* ---------- 3. Quelle expression ? (opérations à choisir) ---------- */
reg('calcul','operations',L=>{
  const k=L<=3?2:3, ops=L<=2?['+','−','×']:['+','−','×','÷'];
  for(let t=0;t<300;t++){
    const nums=Array.from({length:k+1},()=>R.int(2,L<=2?9:L<=4?12:15));
    const combos=[]; (function go(i,cur){ if(i===k){combos.push(cur);return;} ops.forEach(o=>go(i+1,[...cur,o])); })(0,[]);
    const val=c=>{try{const v=evalEx(nums.flatMap((n,i)=>i<k?[n,c[i]]:[n]).join(' '));return Number.isInteger(v)?v:NaN;}catch(e){return NaN;}};
    const vs=combos.map(val), good=R.pick(combos), target=val(good);
    if(!(target>0)||vs.filter(v=>v===target).length!==1) continue;
    const show=c=>nums.flatMap((n,i)=>i<k?[n,c[i]]:[n]).join(' ');
    const wr=R.shuffle(combos.filter(c=>val(c)!==target&&Number.isFinite(val(c)))).map(c=>show(c));
    const b=build(show(good),wr); if(!b) continue;
    return {q:`Avec les nombres ${nums.join(', ')} dans cet ordre, quelle expression est égale à ${target} ?`,vis:()=>exprVis(nums.join(' ? ')+' = '+target),...b,
      e:`${show(good)} = ${target}. Les autres expressions donnent respectivement ${combos.filter(c=>val(c)!==target&&Number.isFinite(val(c))).slice(0,3).map(c=>val(c)).join(', ')}… (n'oublie pas la priorité de × et ÷).`,
      key:'op'+nums.join()+target,time:[30,35,40,50,60,70][L-1]};
  }
  return null;
});

/* ---------- 4. La pyramide de nombres ---------- */
reg('calcul','pyramide',L=>{
  const rows=[3,3,4,4,5,5][L-1], mul=L===6, hi=L<=2?9:L<=4?15:20;
  const base=Array.from({length:rows},()=>mul?R.int(1,4):R.int(L>=5?-5:1,hi));
  const lv=[base]; for(let i=1;i<rows;i++){const p=lv[i-1];lv.push(p.slice(0,-1).map((_,j)=>mul?p[j]*p[j+1]:p[j]+p[j+1]));}
  const cells=[]; lv.forEach((row,i)=>row.forEach((v,j)=>cells.push([i,j,v])));
  const [hi_,hj,ans]=R.pick(L>=4?cells.filter(([i])=>i===0):cells.filter(([i])=>i<rows-1));
  if(mul&&(ans===0||Math.abs(lv[0][0])>6000)) return null;
  const vals=cells.map(c=>c[2]).filter(v=>v!==ans);
  const b=numChoices(ans,R.shuffle(vals).slice(0,3)); if(!b) return null;
  const cw=64,ch=48; let s='';
  lv.forEach((row,i)=>{const y=8+(rows-1-i)*(ch+6), off=(rows-row.length)*(cw+6)/2;
    row.forEach((v,j)=>{const x=8+off+j*(cw+6),hid=(i===hi_&&j===hj);
      s+=box(x,y,cw,ch,hid?'#ffcf4d':'rgba(255,255,255,.1)',hid?'#ff9d2e':'rgba(255,255,255,.35)',10,2)+F.T(hid?'?':fmtN(v),x+cw/2,y+ch/2+2,String(v).length>3?20:26,hid?'#140f33':'#fff');});});
  return {q:"Quel nombre se cache sous le « ? » ?",vis:()=>F.svg(rows*(cw+6)+10,rows*(ch+6)+10,s),...b,
    e:`Chaque case ${mul?'est le produit':'est la somme'} des deux cases situées juste en dessous. ${mul?`Pour retrouver une case manquante, on divise : le nombre cherché est ${ans}.`:`On remonte ou on descend avec des ${hi_<rows-1?'additions/soustractions':'soustractions'} : le nombre cherché est ${ans}.`}`,
    key:'pyr'+base.join()+hi_+hj+mul,time:[30,35,45,50,60,70][L-1]};
});

/* ---------- 5. Le carré magique ---------- */
reg('calcul','carre-magique',L=>{
  let B=[[2,7,6],[9,5,1],[4,3,8]];
  const rot=g=>[[g[2][0],g[1][0],g[0][0]],[g[2][1],g[1][1],g[0][1]],[g[2][2],g[1][2],g[0][2]]];
  for(let i=R.int(0,3);i>0;i--) B=rot(B); if(R.chance(.5)) B=B.map(r=>[...r].reverse());
  const m=[1,1,2,2,3,R.pick([3,4,5])][L-1], o=[0,R.int(1,10),R.int(0,4),R.int(1,9),R.int(-5,5),R.int(-9,9)][L-1];
  const G=B.map(r=>r.map(v=>m*v+o)), S=3*G[1][1], h=[1,2,2,3,3,4][L-1];
  const lines=[[[0,0],[0,1],[0,2]],[[1,0],[1,1],[1,2]],[[2,0],[2,1],[2,2]],[[0,0],[1,0],[2,0]],[[0,1],[1,1],[2,1]],[[0,2],[1,2],[2,2]],[[0,0],[1,1],[2,2]],[[0,2],[1,1],[2,0]]];
  const all=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)all.push([r,c]);
  for(let t=0;t<100;t++){
    const hid=R.sample(all,h), isH=(r,c)=>hid.some(p=>p[0]===r&&p[1]===c), known=G.map((row,r)=>row.map((v,c)=>isH(r,c)?null:v));
    let S2=known[1][1]!=null?3*known[1][1]:null, ch=true;
    while(ch){ch=false;
      if(S2==null) for(const ln of lines){if(ln.every(([r,c])=>known[r][c]!=null)){S2=ln.reduce((a,[r,c])=>a+known[r][c],0);ch=true;break;}}
      if(S2!=null) for(const ln of lines){const un=ln.filter(([r,c])=>known[r][c]==null);if(un.length===1){known[un[0][0]][un[0][1]]=S2-ln.filter(([r,c])=>known[r][c]!=null).reduce((a,[r,c])=>a+known[r][c],0);ch=true;}}
    }
    if(!hid.every(([r,c])=>known[r][c]!=null)) continue;       // il doit être possible de tout retrouver
    const lab=['A','B','C','D'], [tr,tc]=hid[0], ans=G[tr][tc];
    const b=numChoices(ans,[ans+m,ans-m,S-ans,ans+2*m]); if(!b) continue;
    const cs=84; let s='';
    for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=8+c*(cs+6),y=8+r*(cs+6),hi=hid.findIndex(p=>p[0]===r&&p[1]===c);
      s+=box(x,y,cs,cs,hi>=0?'rgba(255,207,77,.18)':'rgba(255,255,255,.1)',hi>=0?'#ffcf4d':'rgba(255,255,255,.35)',12,hi>=0?3:2)+F.T(hi>=0?lab[hi]:G[r][c],x+cs/2,y+cs/2+2,hi>=0?40:36,hi>=0?'#ffcf4d':'#fff');}
    return {q:`Dans ce carré magique, toutes les lignes, colonnes et diagonales ont la même somme. Quelle est la valeur de A ?`,vis:()=>F.svg(3*(cs+6)+10,3*(cs+6)+10,s),...b,
      e:`La somme magique est ${S} (c'est 3 fois la valeur du centre, ${G[1][1]}). A est dans une ligne dont les autres cases sont connues : A = ${S} − (somme des deux autres) = ${ans}.`,
      key:'mag'+G.flat().join()+hid.join('|'),time:[35,40,50,60,70,80][L-1]};
  }
  return null;
});

/* ---------- 6. Petits problèmes de réflexion ---------- */
const PROBLEMS={
  rope:()=>{const d=R.int(2,5),n=R.int(4,8),Lm=d*n;return{ctx:`Un ruban de ${Lm} mètres est coupé en morceaux de ${d} mètres.`,ask:'Combien de coups de ciseaux faut-il ?',ans:n-1,mist:[n,n+1],e:`On obtient ${n} morceaux, mais il suffit de ${n-1} coupes : la dernière coupe donne deux morceaux à la fois.`};},
  coins:()=>{const x=R.int(3,9),y=R.int(3,9),N=x+y,T=2*x+5*y;return{ctx:`Léa a ${N} pièces dans sa tirelire : des pièces de 2 € et des pièces de 5 €. Elle a ${T} € en tout.`,ask:'Combien a-t-elle de pièces de 5 € ?',ans:y,mist:[x,N-y+1,Math.round(T/5)],e:`Si les ${N} pièces valaient 2 €, il y aurait ${2*N} €. Chaque pièce de 5 € ajoute 3 € : (${T} − ${2*N}) ÷ 3 = ${y} pièces de 5 €.`};},
  ages:()=>{const s=R.int(6,14),k=R.int(2,8),f=3*(s+k)-k;return{ctx:`Dans ${k} ans, mon père aura exactement 3 fois mon âge. J'ai ${s} ans aujourd'hui.`,ask:'Quel âge a mon père aujourd\'hui ?',ans:f,mist:[3*s,3*(s+k),3*s+k],e:`Dans ${k} ans j'aurai ${s+k} ans, donc mon père aura 3 × ${s+k} = ${3*(s+k)} ans. Aujourd'hui, il a ${k} ans de moins : ${f} ans.`};},
  workers:()=>{const w1=R.pick([3,4,6]),d1=R.pick([8,10,12]),tot=w1*d1,ws=[2,4,6,8,9,12].filter(w=>tot%w===0&&w!==w1),w2=R.pick(ws);if(!w2)return null;return{ctx:`${w1} ouvriers construisent un mur en ${d1} jours.`,ask:`Combien de jours faudrait-il à ${w2} ouvriers travaillant au même rythme ?`,ans:tot/w2,mist:[d1+(w2-w1),d1*w2/w1,tot/w2+1],e:`Le travail représente ${w1} × ${d1} = ${tot} « journées d'ouvrier ». Avec ${w2} ouvriers : ${tot} ÷ ${w2} = ${tot/w2} jours.`};},
  hand:()=>{const n=R.int(6,12);return{ctx:`Dans une réunion, ${n} personnes se serrent toutes la main, une seule fois chacune.`,ask:'Combien y a-t-il de poignées de main ?',ans:n*(n-1)/2,mist:[n*(n-1),n*n/2|0,n],e:`Chaque personne serre ${n-1} mains, soit ${n}×${n-1} = ${n*(n-1)} ; mais chaque poignée est comptée deux fois : ${n*(n-1)} ÷ 2 = ${n*(n-1)/2}.`};},
  snail:()=>{const a=R.int(3,5),b=a-R.pick([1,2]),H=R.int(8,20),days=H<=a?1:Math.ceil((H-a)/(a-b))+1;return{ctx:`Un escargot grimpe de ${a} m le jour et redescend de ${b} m la nuit dans un puits de ${H} m de profondeur.`,ask:'Au bout de combien de jours atteint-il le bord du puits ?',ans:days,mist:[Math.ceil(H/(a-b)),days-1,days+1],e:`Il gagne ${a-b} m par jour, mais le dernier jour il sort sans redescendre. Il lui faut atteindre ${H-a} m avant le dernier jour : ${Math.ceil((H-a)/(a-b))} jours puis 1 de plus = ${days}.`};},
  avg:()=>{const n=R.int(3,5),m=R.int(10,14),d=R.int(1,2),m2=m+d,ans=(n+1)*m2-n*m;if(ans>20)return null;return{ctx:`Après ${n} contrôles, Karim a ${m} de moyenne.`,ask:`Quelle note doit-il obtenir au contrôle suivant pour monter sa moyenne à ${m2} ?`,ans,mist:[m2,m2+d,ans-1],e:`Pour avoir ${m2} de moyenne sur ${n+1} contrôles, il faut ${(n+1)*m2} points au total. Il en a déjà ${n*m} : ${(n+1)*m2} − ${n*m} = ${ans}.`};},
  disc:()=>{const P=R.pick([100,150,200,250,400]),d1=R.pick([10,20,25,30]),d2=R.pick([10,20]),ans=P*(1-d1/100)*(1-d2/100);if(!Number.isInteger(ans))return null;return{ctx:`Un article à ${P} € est soldé de ${d1} %, puis une remise supplémentaire de ${d2} % est appliquée sur le nouveau prix.`,ask:'Quel est le prix final, en euros ?',ans,mist:[P*(1-(d1+d2)/100),P*(1-d1/100),P-d1-d2],e:`Après la 1re remise : ${P} × ${1-d1/100} = ${P*(1-d1/100)} €. Puis ${P*(1-d1/100)} × ${1-d2/100} = ${ans} €. (Les deux remises ne s'additionnent pas : ${d1+d2} % de ${P} donnerait ${P*(1-(d1+d2)/100)} €.)`};},
  frac:()=>{const x=R.int(6,15);return{ctx:`Un réservoir est plein aux 3/4. Après avoir retiré ${x} litres, il n'est plus qu'à moitié plein.`,ask:'Quelle est la capacité totale du réservoir, en litres ?',ans:4*x,mist:[2*x,3*x,6*x],e:`3/4 − 1/2 = 1/4 de la capacité correspond à ${x} litres. La capacité totale est donc 4 × ${x} = ${4*x} litres.`};}
};
reg('calcul','problemes',L=>{
  const list=[['rope'],['rope','coins'],['ages','workers','hand','coins'],['snail','avg','ages','workers'],['disc','snail','avg','hand'],['frac','disc','avg','snail']][L-1];
  const ty=R.pick(list), p=PROBLEMS[ty](); if(!p) return null;
  const b=numChoices(p.ans,p.mist.map(Math.round).filter(x=>x!==p.ans)); if(!b) return null;
  return {q:p.ask,vis:()=>`<div class="clues"><div class="clue-t">Problème</div><div class="clue">${p.ctx}</div></div>`,...b,e:p.e,key:'pb'+ty+p.ctx,time:[35,40,50,60,70,80][L-1]};
});
