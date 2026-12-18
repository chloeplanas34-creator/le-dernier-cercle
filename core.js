/* ============================================================
   NOYAU DU MOTEUR D'ÉPREUVES
   - R      : aléatoire
   - F      : dessin des figures (SVG, aucune image externe)
   - GENS   : registre des générateurs d'exercices, par catégorie
   - build  : fabrique les 4 propositions d'un exercice
   Un générateur reçoit le niveau (1..6) et renvoie un exercice :
   { q, vis?, memo?, o:[4 propositions], a, e, time, wide?, keepOrder? }
   ============================================================ */
const R={
  int:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
  pick:a=>a[Math.floor(Math.random()*a.length)],
  chance:p=>Math.random()<p,
  shuffle:a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;},
  sample:(a,n)=>R.shuffle(a).slice(0,n),
};
const GENS={visuel:[],langage:[],raisonnement:[],memoire:[],calcul:[],espace:[]};
const reg=(cat,name,fn)=>GENS[cat].push({name,fn:L=>{for(let i=0;i<30;i++){const e=fn(L);if(e)return e;}return null;}});

/* propositions : 1 bonne + 3 fausses distinctes (sinon null → le moteur retente) */
function build(right,wrongs,o={}){
  const key=x=>(typeof x==='object')?(x.key!=null?x.key:x.t):String(x);
  const obj=x=>(typeof x==='object')?x:{t:String(x)};
  const seen=new Set([key(right)]), w=[];
  for(const x of wrongs){const k=key(x); if(!seen.has(k)){seen.add(k);w.push(x);} if(w.length===3)break;}
  if(w.length<3) return null;
  let arr=[{x:right,ok:true},...w.map(x=>({x,ok:false}))];
  const num=p=>parseFloat(String(obj(p.x).t).replace(/[^\d,.\-]/g,'').replace(',','.'));
  if(o.sortNum) arr.sort((p,q)=>num(p)-num(q)); else if(!o.keep) arr=R.shuffle(arr);
  return {o:arr.map(p=>obj(p.x)),a:arr.findIndex(p=>p.ok),keepOrder:!!(o.sortNum||o.keep)};
}
/* propositions numériques : erreurs plausibles d'abord, puis voisins */
function numChoices(ans,mistakes=[]){
  const cand=[...mistakes,ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,ans*2,ans+3,ans-3,ans+5,ans-5];
  const fmt=n=>Number(n).toLocaleString('fr-FR');
  const ok=ans>=0?(n=>n>=0):(()=>true);
  return build(fmt(ans),cand.filter(n=>Number.isInteger(n)&&ok(n)&&n!==ans).map(fmt),{sortNum:true});
}
const ord=n=>n===1?'1re':n+'e';

/* ============================================================
   FIGURES
   a = { s: forme ('c','3','4','5','6','S'), c: couleur 0..5, d: points 0..4,
         f: 'fill'|'line', r: angle du repère blanc (0,45..315) ou absent, z: taille }
   ============================================================ */
const F=(()=>{
  const PAL=['#ff4d6d','#45a0ff','#36e6a0','#ffcf4d','#b06cff','#ff9d2e'];
  const CN=['rouge','bleu','vert','jaune','violet','orange'];
  const SN={c:'rond','3':'triangle','4':'carré','5':'pentagone','6':'hexagone',S:'étoile'};
  const SNP={c:'ronds','3':'triangles','4':'carrés','5':'pentagones','6':'hexagones',S:'étoiles'};
  const ANG={0:'le haut',45:'le haut-droit',90:'la droite',135:'le bas-droit',180:'le bas',225:'le bas-gauche',270:'la gauche',315:'le haut-gauche'};
  const f1=x=>Math.round(x*10)/10;
  const svg=(w,h,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true">${inner}</svg>`;
  const T=(t,x,y,s,fill,extra='')=>`<text x="${f1(x)}" y="${f1(y)}" font-size="${s}" text-anchor="middle" dominant-baseline="central" font-weight="800" fill="${fill}" ${extra}>${t}</text>`;
  const ln=(x1,y1,x2,y2,c,w,extra='')=>`<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
  const polyPts=(n,cx,cy,R,rot)=>{const p=[];for(let i=0;i<n;i++){const a=(rot+i*360/n)*Math.PI/180;p.push(f1(cx+R*Math.cos(a))+','+f1(cy+R*Math.sin(a)));}return p.join(' ');};
  const starPts=(cx,cy,R)=>{const p=[];for(let i=0;i<10;i++){const a=(-90+i*36)*Math.PI/180,r=i%2?R*.45:R;p.push(f1(cx+r*Math.cos(a))+','+f1(cy+r*Math.sin(a)));}return p.join(' ');};
  const DOTS={0:[],1:[[0,0]],2:[[-.32,0],[.32,0]],3:[[0,-.3],[-.32,.25],[.32,.25]],4:[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]]};
  function fig(a,cx,cy,Rr){
    const col=PAL[a.c], r=Rr*(a.z||1), line=a.f==='line';
    const paint=line?`fill="none" stroke="${col}" stroke-width="${f1(Rr*.13)}" stroke-linejoin="round"`:`fill="${col}"`;
    let body;
    if(a.s==='c') body=`<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" ${paint}/>`;
    else if(a.s==='S') body=`<polygon points="${starPts(cx,cy,r*1.1)}" ${paint}/>`;
    else {const n=+a.s; body=`<polygon points="${polyPts(n,cx,cy,n===3?r*1.1:n===4?r*1.05:r,n===4?-45:-90)}" ${paint}/>`;}
    const dc=line?col:'#10123f';
    const dots=(DOTS[a.d||0]||[]).map(([dx,dy])=>`<circle cx="${f1(cx+dx*r)}" cy="${f1(cy+dy*r)}" r="${f1(r*.12)}" fill="${dc}"/>`).join('');
    let mk='';
    if(a.r!=null){const ang=(a.r-90)*Math.PI/180; mk=`<circle cx="${f1(cx+Math.cos(ang)*r*.56)}" cy="${f1(cy+Math.sin(ang)*r*.56)}" r="${f1(r*.15)}" fill="#fff" stroke="#10123f" stroke-width="2"/>`;}
    return body+dots+mk;
  }
  const sig=a=>[a.s,a.c,a.d||0,a.f||'fill',a.r==null?'-':a.r,a.z||1].join('|');
  const one=a=>svg(120,120,fig(a,60,60,44));
  const opt=(a,t)=>({t:t||'figure',key:sig(a),i:()=>one(a)});
  /* phrases pour les explications */
  const SIZE={0.6:'petite taille',0.8:'taille moyenne',1:'grande taille',0.7:'petite taille',0.85:'taille moyenne'};
  const same={            // « les autres … »
    s:v=>`ont tous la forme « ${SN[v]} »`, c:v=>`sont tous de couleur ${CN[v]}`,
    d:v=>v?`ont tous ${v} point${v>1?'s':''}`:`n'ont aucun point`,
    f:v=>v==='fill'?`sont tous pleins`:`sont tous creux (contour seul)`,
    r:v=>`ont tous leur repère blanc tourné vers ${ANG[v]}`, z:v=>`ont tous la même taille (${SIZE[v]})`};
  const diff={
    s:v=>`est un ${SN[v]}`, c:v=>`est ${CN[v]}`, d:v=>v?`a ${v} point${v>1?'s':''}`:`n'a aucun point`,
    f:v=>v==='fill'?`est plein`:`est creux`, r:v=>`a son repère tourné vers ${ANG[v]}`, z:v=>`est de ${SIZE[v]}`};
  return {PAL,CN,SN,SNP,ANG,f1,svg,T,ln,fig,sig,one,opt,same,diff,polyPts,starPts};
})();

/* case de grille générique */
const box=(x,y,w,h,fill,stroke,rx=10,sw=2,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
