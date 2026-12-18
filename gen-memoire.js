/* ============================================================
   CATÉGORIE 4 — MÉMORISATION
   Chaque exercice a 2 phases : 1) les éléments s'affichent quelques secondes (memo),
   2) ils disparaissent et la question porte sur ce qu'on a vu.
   séries de symboles · grille de positions · chiffres · associations · mots
   ============================================================ */
const MEMO_SECS=(L,base)=>base[L-1];

/* ---------- 1. Série de symboles ---------- */
reg('memoire','symboles',L=>{
  const k=[4,5,6,7,8,9][L-1], secs=[6,7,8,9,10,11][L-1];
  const combos=[]; DOM.s.forEach(s=>DOM.c.forEach(c=>combos.push({s,c,f:'fill',d:0})));
  const picked=R.sample(combos,k+4), seq=picked.slice(0,k), extra=picked.slice(k);
  const variants=['pos','pos']; if(L>=2) variants.push('absent','absent'); if(L>=4) variants.push('next');
  const v=R.pick(variants), nm=a=>`${F.SN[a.s]} ${F.CN[a.c]}`;
  let q,vis=null,b,right;
  if(v==='pos'){ const i=R.int(0,k-1); right=seq[i]; q=`Quel symbole se trouvait en ${ord(i+1)} position ?`;
    b=build(F.opt(right),R.shuffle(seq.filter((_,j)=>j!==i)).map(a=>F.opt(a))); }
  else if(v==='absent'){ right=extra[0]; q="Lequel de ces symboles ne faisait PAS partie de la série ?";
    b=build(F.opt(right),R.shuffle(seq).map(a=>F.opt(a))); }
  else { const i=R.int(0,k-2); right=seq[i+1]; q="Quel symbole venait juste après celui-ci ?"; vis=()=>F.svg(120,120,F.fig(seq[i],60,60,44));
    b=build(F.opt(right),R.shuffle(seq.filter((_,j)=>j!==i+1)).map(a=>F.opt(a))); }
  if(!b) return null;
  const bw=k>=8?70:80, W=k*(bw+8)+8;
  const memoVis=()=>F.svg(W,bw+20,seq.map((a,i)=>box(8+i*(bw+8),10,bw,bw,'rgba(255,255,255,.08)','rgba(255,255,255,.3)',12,2)+F.fig(a,8+i*(bw+8)+bw/2,10+bw/2,bw*.33)).join(''));
  return {q,vis,memo:{vis:memoVis,secs,wide:k>=6},...b,
    e:`La série était : ${seq.map((a,i)=>`${i+1}. ${nm(a)}`).join(' · ')}. Astuce : se raconter une histoire ou regrouper les symboles par deux ou trois aide à les retenir.`,
    key:'msym'+seq.map(F.sig).join()+v,time:[20,22,25,28,30,35][L-1]};
});

/* ---------- 2. Grille de positions ---------- */
reg('memoire','grille',L=>{
  const n=[3,3,4,4,5,5][L-1], k=[3,4,5,6,7,8][L-1], secs=[6,7,8,9,10,12][L-1];
  const cols=L<5?[3]:L===5?[0,1]:[0,1,2];
  const cells=R.sample([...Array(n*n).keys()],k), pat=new Map(cells.map(i=>[i,R.pick(cols)]));
  const key=m=>[...m.entries()].sort((a,b)=>a[0]-b[0]).map(e=>e.join(':')).join(',');
  const draw=(m,cs,hl)=>{let s='';for(let r=0;r<n;r++)for(let c=0;c<n;c++){const i=r*n+c,x=6+c*(cs+4),y=6+r*(cs+4),col=m.get(i);
    s+=box(x,y,cs,cs,col!=null?F.PAL[col]:'rgba(255,255,255,.07)',col!=null?'#fff':'rgba(255,255,255,.2)',Math.min(10,cs/4),col!=null?2:1);}
    return F.svg(n*(cs+4)+8,n*(cs+4)+8,s);};
  const variant=()=>{const m=new Map(pat); const moves=L<=2?2:1;
    for(let t=0;t<moves;t++){ const lit=[...m.keys()], from=R.pick(lit), empty=[...Array(n*n).keys()].filter(i=>!m.has(i));
      if(L>=5&&R.chance(.4)){ const c0=m.get(from); const alt=cols.filter(x=>x!==c0); m.set(from,R.pick(alt)); continue; }
      let to=R.pick(empty); if(L>=5){const adj=empty.filter(i=>Math.abs(Math.floor(i/n)-Math.floor(from/n))+Math.abs(i%n-from%n)===1); if(adj.length) to=R.pick(adj);}
      const col=m.get(from); m.delete(from); m.set(to,col); }
    return m;};
  const opt=m=>({t:'grille',key:key(m),i:()=>draw(m,n===3?34:n===4?28:24)});
  const wr=[];for(let t=0;t<12;t++){const m=variant(); if(key(m)!==key(pat)) wr.push(opt(m));}
  const b=build(opt(pat),wr); if(!b) return null;
  return {q:"Quelle grille as-tu vue tout à l'heure ?",memo:{vis:()=>draw(pat,n===3?78:n===4?66:56),secs},...b,
    e:`La bonne grille avait ${k} case${k>1?'s':''} allumée${k>1?'s':''}${L>=5?', avec leurs couleurs':''}. Les autres propositions en déplacent ou en recolorent ${L<=2?'deux':'une'}. Astuce : mémoriser la forme que dessinent les cases (ligne, coin, diagonale…) plutôt que chaque case.`,
    key:'mgr'+key(pat),time:[20,22,25,28,30,35][L-1]};
});

/* ---------- 3. Chiffres ---------- */
reg('memoire','chiffres',L=>{
  const k=[4,5,6,7,8,9][L-1], secs=[5,6,7,8,9,10][L-1];
  const dg=[];for(let i=0;i<k;i++){let d;do{d=R.int(0,9);}while(i&&d===dg[i-1]);dg.push(d);}
  const str=dg.join(''), variants=['seq','seq']; if(L>=2)variants.push('pos'); if(L>=4)variants.push('sum'); if(L>=5)variants.push('rev','odd');
  const v=R.pick(variants); let q,b,e;
  const swap=(a,i)=>{const t=[...a];[t[i],t[i+1]]=[t[i+1],t[i]];return t;};
  const mutate=a=>{const t=[...a];const m=R.int(0,2); if(m===0&&t.length>1){const i=R.int(0,t.length-2);[t[i],t[i+1]]=[t[i+1],t[i]];} else if(m===1){const i=R.int(0,t.length-1);t[i]=(t[i]+R.int(1,9))%10;} else {t.push(t.shift());} return t;};
  if(v==='seq'||v==='rev'){
    const base=v==='rev'?[...dg].reverse():dg, right=base.join('');
    const wr=[];for(let t=0;t<14;t++)wr.push(mutate(base).join(''));
    b=build(right,wr.filter(x=>x!==right)); q=v==='rev'?"Quelle série de chiffres avais-tu vue, lue à l'envers ?":"Quelle série de chiffres avais-tu vue ?";
    e=v==='rev'?`La série était ${str} ; lue à l'envers, elle donne ${right}.`:`La série était ${str}. Astuce : la découper en petits groupes (ex. ${dg.slice(0,3).join('')} – ${dg.slice(3).join('')}).`;
  } else if(v==='pos'){
    const i=R.int(0,k-1), right=dg[i]; q=`Quel était le ${ord(i+1)} chiffre de la série ?`;
    b=build(String(right),R.shuffle([...new Set(dg.filter((_,j)=>j!==i&&dg[j]!==right))]).map(String).concat(R.shuffle([0,1,2,3,4,5,6,7,8,9].filter(x=>x!==right)).map(String)),{sortNum:true});
    e=`La série était ${str} : le ${ord(i+1)} chiffre était ${right}.`;
  } else if(v==='sum'){
    const s=dg.reduce((x,y)=>x+y,0); q="Quelle était la somme de tous les chiffres de la série ?"; b=numChoices(s,[s+1,s-1,s+2,s-2]);
    e=`La série était ${str} : ${dg.join(' + ')} = ${s}.`;
  } else { // odd : somme des chiffres en positions impaires
    const s=dg.filter((_,i)=>i%2===0).reduce((x,y)=>x+y,0); q="Quelle était la somme des chiffres placés en 1re, 3e, 5e… position ?"; b=numChoices(s,[s+1,s-1,dg.filter((_,i)=>i%2).reduce((x,y)=>x+y,0)]);
    e=`La série était ${str} : ${dg.filter((_,i)=>i%2===0).join(' + ')} = ${s}.`;
  }
  if(!b) return null;
  return {q,memo:{vis:()=>F.svg(k*52+6,68,tilesRow(str,6,'','#fff')),secs},...b,e,key:'mdig'+str+v,time:[20,22,25,28,30,35][L-1]};
});

/* ---------- 4. Associations ---------- */
const OBJ=['🍎','🚗','🎸','🌵','🐢','🔑','🎈','📚','⚽','🍕','🕶️','🌂','🚲','🎩','🐙','🍄','🔔','🎲','🍌','🦆'];
reg('memoire','associations',L=>{
  const n=[3,4,5,5,6,7][L-1], secs=[8,9,10,11,12,14][L-1];
  const who=R.sample(NAMES,n), obj=R.sample(OBJ,n+3);
  const reverse=L>=5&&R.chance(.5), i=R.int(0,n-1);
  let q,vis=null,b;
  if(!reverse){ q=`Quel objet avait ${who[i]} ?`; b=build({t:'objet',key:obj[i],i:()=>F.svg(160,130,`<text x="80" y="95" font-size="84" text-anchor="middle" font-family="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif">${obj[i]}</text>`)},
      R.shuffle([...obj.slice(0,n).filter((_,j)=>j!==i),...obj.slice(n)]).map(o=>({t:'objet',key:o,i:()=>F.svg(160,130,`<text x="80" y="95" font-size="84" text-anchor="middle" font-family="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif">${o}</text>`)}))); }
  else { q="Qui avait cet objet ?"; vis=()=>F.svg(160,130,`<text x="80" y="95" font-size="84" text-anchor="middle" font-family="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif">${obj[i]}</text>`);
      b=build(who[i],R.shuffle(who.filter((_,j)=>j!==i))); }
  if(!b) return null;
  const two=n>4, rows=two?Math.ceil(n/2):n, cw=two?330:360;
  let s=''; who.forEach((w,j)=>{const col=two?j%2:0,row=two?Math.floor(j/2):j,x=6+col*(cw+10),y=6+row*62;
    s+=box(x,y,cw,54,'rgba(255,255,255,.09)','rgba(255,255,255,.3)',12,2)+F.T(w,x+74,y+28,24,'#fff')+F.T('→',x+170,y+28,26,'#ffe08a')
      +`<text x="${x+250}" y="${y+42}" font-size="38" text-anchor="middle" font-family="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif">${obj[j]}</text>`;});
  return {q,vis,memo:{vis:()=>F.svg(two?2*cw+26:cw+12,rows*62+10,s),secs,wide:two},...b,
    e:`Les associations étaient : ${who.map((w,j)=>`${w} ${obj[j]}`).join(' · ')}. Astuce : inventer une petite image mentale qui relie le prénom à l'objet.`,
    key:'masso'+who.join()+obj.join()+i+reverse,time:[20,22,25,28,30,35][L-1]};
});

/* ---------- 5. Liste de mots ---------- */
const CATWORDS={
  fruits:["POMME","POIRE","BANANE","CERISE","FRAISE","CITRON","ORANGE","PECHE","PRUNE","KIWI","RAISIN","MELON","ANANAS","FIGUE","ABRICOT","MANGUE"],
  animaux:["CHAT","CHIEN","CHEVAL","LAPIN","RENARD","LOUP","OURS","TIGRE","ZEBRE","SINGE","PANDA","HIBOU","CERF","LION","GIRAFE","PHOQUE"],
  meubles:["TABLE","CHAISE","CANAPE","LIT","ARMOIRE","BUREAU","COMMODE","TABOURET","ETAGERE","FAUTEUIL","BUFFET","BANC","MIROIR","LAMPE","TIROIR","VITRINE"],
  pays:["FRANCE","ITALIE","ESPAGNE","PORTUGAL","BELGIQUE","SUISSE","POLOGNE","GRECE","CHINE","JAPON","BRESIL","CANADA","EGYPTE","MAROC","INDE","PEROU"]};
reg('memoire','mots',L=>{
  const n=[6,7,8,9,10,12][L-1], secs=[8,9,10,11,12,14][L-1];
  const catName=R.pick(Object.keys(CATWORDS)), pool=R.shuffle(CATWORDS[catName]);
  const list=pool.slice(0,n), rest=pool.slice(n);
  const variants=['absent','absent']; if(L>=3)variants.push('pos','after'); const v=R.pick(variants);
  let q,vis=null,b,e;
  if(v==='absent'){ q="Lequel de ces mots ne figurait PAS dans la liste ?"; b=build({t:rest[0]},R.shuffle(list).map(t=>({t}))); e=`Le mot « ${rest[0]} » n'était pas dans la liste.`; }
  else if(v==='pos'){ const i=R.int(0,n-1); q=`Quel mot était en ${ord(i+1)} position dans la liste ?`; b=build({t:list[i]},R.shuffle(list.filter((_,j)=>j!==i)).map(t=>({t}))); e=`Le ${ord(i+1)} mot était « ${list[i]} ».`; }
  else { const i=R.int(0,n-2); q=`Quel mot venait juste après « ${list[i]} » ?`; b=build({t:list[i+1]},R.shuffle(list.filter((_,j)=>j!==i+1&&j!==i)).map(t=>({t}))); e=`« ${list[i+1]} » venait juste après « ${list[i]} ».`; }
  if(!b) return null;
  const html=()=>`<div class="memo-words">${list.map((w,i)=>`<span class="mw"><i>${i+1}</i>${w}</span>`).join('')}</div>`;
  return {q,vis,memo:{vis:html,secs,html:true},...b,e:`${e} La liste (catégorie « ${catName} ») était : ${list.join(', ')}.`,key:'mmots'+list.join()+v,time:[20,22,25,28,30,35][L-1]};
});
