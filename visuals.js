/* ============================================================
   VISUELS — tout est dessiné en SVG (aucune image externe,
   le jeu reste 100 % hors-ligne)
   ============================================================ */
const V=(()=>{
  let n=0; const uid=p=>p+(++n);
  const EMO="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";
  const f1=x=>Math.round(x*10)/10;
  const svg=(w,h,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true">${inner}</svg>`;
  const emo=(e,x,y,s)=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" font-family="${EMO}">${e}</text>`;
  const T=(t,x,y,s,fill,extra='')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central" font-weight="800" fill="${fill}" ${extra}>${t}</text>`;
  const ln=(x1,y1,x2,y2,c,w)=>`<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

  /* ----- emoji géant / rangée d'emoji ----- */
  const emoji=e=>svg(360,220,emo(e,180,165,150));
  const emojis=list=>svg(360,220,list.map((e,i)=>emo(e,360*(i+.5)/list.length,150,Math.min(110,300/list.length))).join(''));

  /* ----- balance de cuisine (objet posé sur le plateau) ----- */
  const on=(e,s=100)=>emo(e,180,126,s);                       // un emoji posé sur la balance
  const MELON=`<path d="M108 62 A72 72 0 0 0 252 62 Z" fill="#1f8a3d"/>
    <path d="M114 62 A66 66 0 0 0 246 62 Z" fill="#e8f5c8"/>
    <path d="M118 62 A62 62 0 0 0 242 62 Z" fill="#ff4d5e"/>
    <path d="M118 62 H242" stroke="#e03a4a" stroke-width="3"/>
    ${[[150,92,-25],[180,106,0],[210,92,25],[162,114,-15],[198,114,15],[135,78,-40],[225,78,40]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="7.5" fill="#2a1418" transform="rotate(${r} ${x} ${y})"/>`).join('')}`;
  const CAN=`<rect x="150" y="50" width="60" height="80" rx="7" fill="#d62828"/>
    <rect x="150" y="78" width="60" height="26" fill="#fff" opacity=".9"/>
    <rect x="156" y="52" width="8" height="76" fill="#fff" opacity=".25"/>
    <ellipse cx="180" cy="50" rx="30" ry="6" fill="#d9dde8"/><ellipse cx="180" cy="50" rx="18" ry="3.5" fill="#9aa3b8"/>`;
  const BOTTLE=`<rect x="168" y="26" width="24" height="12" rx="3" fill="#222"/>
    <rect x="170" y="36" width="20" height="30" fill="#6f9330"/>
    <path d="M148 86 Q148 66 170 64 H190 Q212 66 212 86 V122 Q212 131 203 131 H157 Q148 131 148 122 Z" fill="#7da536"/>
    <rect x="156" y="84" width="48" height="32" rx="4" fill="#f6efd0"/>
    <ellipse cx="180" cy="100" rx="9" ry="6" fill="#5a7a22"/>
    <rect x="156" y="70" width="8" height="52" fill="#fff" opacity=".18"/>`;
  function scale(inner){
    const g=uid('sg'); let tk='';
    for(let i=0;i<12;i++){const a=i*30*Math.PI/180;tk+=ln(180+Math.sin(a)*27,198-Math.cos(a)*27,180+Math.sin(a)*32,198-Math.cos(a)*32,'#8f99b8',2);}
    return svg(360,250,`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eafa"/><stop offset="1" stop-color="#8f99b8"/></linearGradient></defs>
      ${inner}
      <rect x="165" y="140" width="30" height="16" fill="#8f99b8"/>
      <rect x="62" y="132" width="236" height="14" rx="7" fill="#c9d0e6" stroke="#6e7899" stroke-width="2"/>
      <rect x="48" y="152" width="264" height="92" rx="26" fill="url(#${g})" stroke="#6e7899" stroke-width="3"/>
      <circle cx="180" cy="198" r="35" fill="#fff" stroke="#6e7899" stroke-width="3"/>${tk}
      ${T('?',180,200,34,'#d62828')}`);
  }

  /* ----- un poids en fonte avec la valeur écrite dessus ----- */
  function weight(label){
    const g=uid('wg'), len=label.length, fs=len<=4?48:len<=5?40:len<=6?34:30;
    return svg(260,210,`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7396"/><stop offset="1" stop-color="#2b3050"/></linearGradient></defs>
      <path d="M108 62 Q108 26 130 26 Q152 26 152 62" fill="none" stroke="#9aa3c8" stroke-width="12" stroke-linecap="round"/>
      <path d="M92 56 H168 L214 168 Q217 186 198 186 H62 Q43 186 46 168 Z" fill="url(#${g})" stroke="#aab3d6" stroke-width="3"/>
      <path d="M100 66 H160 L172 100 H88 Z" fill="#fff" opacity=".09"/>
      ${T(label,130,134,fs,'#ffe08a')}`);
  }

  /* ----- horloge analogique ----- */
  function clock(h,m){
    const cx=110,cy=110; let s=`<circle cx="110" cy="110" r="102" fill="#fff" stroke="#ffcf4d" stroke-width="6"/>`;
    for(let i=0;i<60;i++){ if(i%5===0)continue; const a=i*6*Math.PI/180; s+=ln(cx+Math.sin(a)*94,cy-Math.cos(a)*94,cx+Math.sin(a)*98,cy-Math.cos(a)*98,'#9a93c7',1.5); }
    for(let i=1;i<=12;i++){ const a=i*30*Math.PI/180; s+=T(i,cx+Math.sin(a)*78,cy-Math.cos(a)*78,20,'#1a1a3a'); }
    const ha=((h%12)*30+m*.5)*Math.PI/180, ma=m*6*Math.PI/180;
    s+=ln(cx,cy,cx+Math.sin(ha)*52,cy-Math.cos(ha)*52,'#1a1a3a',9)+ln(cx,cy,cx+Math.sin(ma)*78,cy-Math.cos(ma)*78,'#d62828',5)+`<circle cx="110" cy="110" r="7" fill="#1a1a3a"/>`;
    return svg(220,220,s);
  }

  /* ----- drapeau à bandes (cols = couleurs, vert = bandes verticales) ----- */
  function flag(cols,vert){
    const c=uid('fc'), W=240, H=160, k=cols.length;
    const bands=cols.map((col,i)=>vert
      ?`<rect x="${f1(i*W/k)}" y="0" width="${f1(W/k+.6)}" height="${H}" fill="${col}"/>`
      :`<rect x="0" y="${f1(i*H/k)}" width="${W}" height="${f1(H/k+.6)}" fill="${col}"/>`).join('');
    return svg(260,180,`<defs><clipPath id="${c}"><rect x="0" y="0" width="${W}" height="${H}" rx="10"/></clipPath></defs>
      <g transform="translate(10,10)" clip-path="url(#${c})">${bands}</g>
      <rect x="10" y="10" width="${W}" height="${H}" rx="10" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`);
  }

  /* ----- matrice de formes (logique visuelle) ----- */
  const SH=['circle','square','triangle'], COL=['#ff4d6d','#45a0ff','#36e6a0'];
  function shape(k,c,x,y,r){
    if(k==='circle') return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    if(k==='square') return `<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" rx="5" fill="${c}"/>`;
    return `<polygon points="${x},${f1(y-r*1.1)} ${f1(x+r*1.1)},${f1(y+r*.9)} ${f1(x-r*1.1)},${f1(y+r*.9)}" fill="${c}"/>`;
  }
  function matrix(){
    let s='';
    for(let r=0;r<3;r++)for(let c=0;c<3;c++){
      const x=14+c*94, y=14+r*94;
      if(r===2&&c===2) s+=`<rect x="${x}" y="${y}" width="86" height="86" rx="12" fill="rgba(255,207,77,.12)" stroke="#ffcf4d" stroke-width="3" stroke-dasharray="7 6"/>`+T('?',x+43,y+45,48,'#ffcf4d');
      else s+=`<rect x="${x}" y="${y}" width="86" height="86" rx="12" fill="rgba(255,255,255,.09)"/>`+shape(SH[(c+r)%3],COL[(c+2*r)%3],x+43,y+43,26);
    }
    return svg(300,300,s);
  }
  const single=(k,c)=>svg(160,130,shape(k,c,80,65,44));
  const SHAPE={circle:'circle',square:'square',triangle:'triangle',red:COL[0],blue:COL[1],green:COL[2]};

  /* ----- octogone et ses diagonales ----- */
  function octagon(){
    const cx=130, cy=112, r=96, p=[];
    for(let i=0;i<8;i++){const a=(-90+22.5+i*45)*Math.PI/180; p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}
    let s='';
    for(let i=0;i<8;i++)for(let j=i+2;j<8;j++){ if(i===0&&j===7)continue; s+=ln(p[i][0],p[i][1],p[j][0],p[j][1],'#45e0ff',1.6).replace('stroke-linecap','opacity=".55" stroke-linecap'); }
    s+=`<polygon points="${p.map(q=>f1(q[0])+','+f1(q[1])).join(' ')}" fill="none" stroke="#ffcf4d" stroke-width="5" stroke-linejoin="round"/>`;
    s+=p.map(q=>`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="6" fill="#fff"/>`).join('');
    return svg(260,224,s);
  }

  /* ----- tour Eiffel (silhouette) ----- */
  function eiffel(){
    return svg(360,250,`<rect x="0" y="236" width="360" height="14" fill="#1b5e3a" opacity=".7"/>
      <path d="M180 10 L188 72 L200 104 L230 236 L206 236 L194 172 Q180 150 166 172 L154 236 L130 236 L160 104 L172 72 Z" fill="#e0a458" stroke="#8a5a1f" stroke-width="2"/>
      <rect x="163" y="70" width="34" height="6" fill="#b57d36"/><rect x="149" y="104" width="62" height="7" fill="#b57d36"/>
      ${ln(172,72,188,104,'#8a5a1f',1.5)}${ln(188,72,172,104,'#8a5a1f',1.5)}${ln(160,112,200,170,'#8a5a1f',1.5)}${ln(200,112,160,170,'#8a5a1f',1.5)}
      ${ln(156,180,168,236,'#8a5a1f',1.5)}${ln(204,180,192,236,'#8a5a1f',1.5)}`);
  }

  /* ----- ciel étoilé (peinture stylisée) ----- */
  function night(){
    const g=uid('ng');
    const stars=[[70,42],[170,34],[250,26],[310,86],[285,138],[40,120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="#ffd84d" opacity=".25"/><circle cx="${x}" cy="${y}" r="7" fill="#ffd84d"/>`).join('');
    return svg(360,230,`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1744"/><stop offset="1" stop-color="#27489a"/></linearGradient></defs>
      <rect width="360" height="230" rx="10" fill="url(#${g})"/>
      <g fill="none" stroke="#7fb2ff" stroke-width="3" opacity=".75" stroke-linecap="round">
        <path d="M30 90 C70 40 130 60 140 100 C150 140 100 150 90 120 C82 98 112 90 118 106"/>
        <path d="M150 70 C200 30 270 50 280 90 C288 125 240 140 228 112 C222 96 246 88 252 100"/>
        <path d="M10 140 C60 120 120 140 180 122 C240 104 300 130 350 110"/></g>
      ${stars}
      <circle cx="326" cy="40" r="20" fill="#ffe27a"/><circle cx="334" cy="34" r="17" fill="#0f2057"/>
      <path d="M0 230 V196 Q60 168 120 190 T240 186 T360 180 V230 Z" fill="#0a0f2a"/>
      <path d="M62 230 C46 172 56 112 64 82 C72 112 82 172 74 230 Z" fill="#0e2a1a"/>`);
  }

  /* ----- case du tableau périodique ----- */
  const element=(num,sym,name)=>svg(220,240,`<rect x="20" y="12" width="180" height="216" rx="16" fill="rgba(255,255,255,.1)" stroke="#ffcf4d" stroke-width="4"/>
    ${T(num,50,46,34,'#c7bdff')}${T(sym,110,122,84,'#fff')}${T(name,110,200,30,'#ffe08a')}`);

  /* ----- suite de nombres dans des cases ----- */
  function seq(items){
    let x=10,s='';
    items.forEach(it=>{
      const t=String(it), q=t==='?', w=Math.max(64,t.length*18+26), fs=t.length<=2?38:t.length<=3?32:t.length<=4?28:22;
      s+=`<rect x="${x}" y="14" width="${w}" height="72" rx="14" fill="${q?'#ffcf4d':'rgba(255,255,255,.1)'}" stroke="${q?'#ff9d2e':'rgba(255,255,255,.35)'}" stroke-width="2"/>`+T(t,x+w/2,51,fs,q?'#140f33':'#fff');
      x+=w+10;
    });
    return svg(x,100,s);
  }

  /* ----- grosse tuile de texte (formule, nombre…) ----- */
  function tile(text,sub){
    const g=uid('tg'), len=[...text].length;
    const fs=len<=4?110:len<=6?90:len<=9?64:len<=12?46:len<=16?36:28;
    return svg(360,220,`<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b3fb0"/><stop offset="1" stop-color="#1a1d66"/></linearGradient></defs>
      <rect x="8" y="8" width="344" height="204" rx="22" fill="url(#${g})" stroke="#ffcf4d" stroke-width="3"/>
      ${T(text,180,sub?92:110,fs,'#ffe08a')}${sub?T(sub,180,170,24,'#c7bdff'):''}`);
  }

  return {emoji,emojis,on,scale,MELON,CAN,BOTTLE,weight,clock,flag,matrix,single,octagon,eiffel,night,element,seq,tile,SHAPE,SH,COL};
})();
