/* ============================================================
   LE DERNIER CERCLE — épreuves cérébrales, un seul écran, chacun son tour
   6 cercles de difficulté croissante · 6 catégories par cercle · 100 % hors-ligne
   ============================================================ */
(function(){const r=document.getElementById('rings');for(let i=1;i<=7;i++){const el=document.createElement('i');const s=120*i;el.style.width=s+'px';el.style.height=s+'px';el.style.animationDelay=(i*.3)+'s';r.appendChild(el);}})();

const KEYS=['A','B','C','D'];
const NB_CERCLES=6;
const $ = s=>document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const avatarColor = str => { let h=0; for(const c of (str||'?')) h=(h*31+c.charCodeAt(0))%360; return `hsl(${h} 70% 60%)`; };
function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2200);}
const initiale = n => (n&&n[0]?n[0].toUpperCase():'?');
const catPill = c => `<span class="pill catpill" style="border-color:${c.color};background:${c.color}26">${c.icon} ${c.name}</span>`;
const lvPill = L => `<span class="pill">Niveau ${L}/6 · ${LEVELS[L-1]}</span>`;

/* Combien de joueurs restent après chaque cercle (toujours 1 seul survivant à la fin du cercle 6) */
function planSurvivants(P,C){
  const k=P<=3?6:P<=5?3:2, arr=[]; let prev=P;
  for(let c=1;c<=C;c++){
    let s=c===C?1:Math.round(P-(P-1)*Math.pow(c/C,k));
    s=Math.max(1,Math.min(prev,s)); arr.push(s); prev=s;
  }
  return arr;
}

/* ---------- Minuteur : anneau + barre ---------- */
let ringInt=null, timeoutHandle=null;
function startRing(el,duration,onEnd){
  if(!el)return;
  const R_=37,C2=2*Math.PI*R_, dl=Date.now()+duration*1000;
  el.innerHTML=`<svg width="86" height="86"><circle cx="43" cy="43" r="${R_}" stroke="rgba(255,255,255,.12)" stroke-width="7" fill="none"/>
    <circle id="rc" cx="43" cy="43" r="${R_}" stroke="url(#g)" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="${C2}"/>
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffcf4d"/><stop offset="1" stop-color="#ff4d6d"/></linearGradient></defs></svg><div class="t" id="rt"></div>`;
  const rc=el.querySelector('#rc'), rt=el.querySelector('#rt');
  if(ringInt)clearInterval(ringInt);
  function tick(){
    const left=Math.max(0,dl-Date.now());
    rc.style.strokeDashoffset=C2*(1-Math.max(0,Math.min(1,left/(duration*1000))));
    rt.textContent=Math.ceil(left/1000);
    const bar=document.getElementById('tbar'); if(bar)bar.style.width=(100*left/(duration*1000))+'%';
    el.classList.toggle('urgent',left>0&&left<=Math.min(8000,duration*250));
    if(left<=0){clearInterval(ringInt);}
  }
  tick(); ringInt=setInterval(tick,100);
  if(timeoutHandle)clearTimeout(timeoutHandle);
  if(onEnd) timeoutHandle=setTimeout(onEnd,duration*1000+120);
}
function stopTimers(){ if(ringInt)clearInterval(ringInt); if(timeoutHandle)clearTimeout(timeoutHandle); ringInt=null; timeoutHandle=null; }

/* ---------- Confettis (bonne réponse) ---------- */
function confetti(){
  const cols=['#ffcf4d','#ff4d6d','#36e6a0','#45e0ff','#b06cff','#ff9d2e'];
  for(let i=0;i<48;i++){const p=document.createElement('i');p.className='conf';p.style.left=(8+Math.random()*84)+'vw';p.style.background=cols[i%cols.length];
    p.style.animationDelay=(Math.random()*.35)+'s';p.style.setProperty('--dx',(Math.random()*200-100)+'px');document.body.appendChild(p);setTimeout(()=>p.remove(),2400);}
}

/* ---------- Classement ---------- */
function leaderboardHTML(players){
  const list=[...players].sort((a,b)=> (b.circleReached-a.circleReached)||(b.points-a.points)||(a.errors-b.errors)||(a.totalTime-b.totalTime));
  let h='<div class="lb">';
  list.forEach((r,i)=>{
    h+=`<div class="r"><div class="rk">${i+1}</div>
      <div class="av" style="width:24px;height:24px;font-size:12px;background:${avatarColor(r.name)}">${esc(initiale(r.name))}</div>
      <div class="nm">${esc(r.name)} ${r.alive?'':'<span class="er">· sorti au cercle '+r.eliminatedAt+'</span>'}</div>
      <div class="sc">${r.points} pts</div></div>`;
  });
  return h+'</div>';
}

/* ============================================================
   ÉTAT DU JEU
   ============================================================ */
let G=null;
let setupNames=['',''];
const aliveIdx=()=>G.players.map((p,i)=>i).filter(i=>G.players[i].alive);

/* ---------- Accueil ---------- */
function home(){
  stopTimers(); G=null;
  app.innerHTML=`
  <div class="brand">
    <div class="kicker">Épreuves cérébrales</div>
    <h1>Le Dernier<br>Cercle</h1>
    <div class="sub">Six cercles de difficulté croissante. À chaque cercle, six épreuves : une par catégorie. Observe, déduis, retiens, calcule, imagine. À chaque cercle, ceux qui se trompent le plus sont éliminés… jusqu'au dernier survivant.</div>
  </div>
  <div class="cats">${CATS.map(c=>`<div class="catcard" style="--c:${c.color}"><div class="ic">${c.icon}</div><b>${c.name}</b><span>${c.desc}</span></div>`).join('')}</div>
  <div class="stages" aria-label="Les 6 cercles">${LEVELS.map(()=>'<i class="on"></i>').join('')}</div>
  <div class="center small muted" style="margin-bottom:14px">${LEVELS.join(' · ')}</div>
  <div class="card center" style="gap:14px;max-width:460px;margin:0 auto">
    <button class="btn" id="play">▶ Nouvelle partie</button>
    <div class="small muted">À jouer autour d'une table : on se passe l'appareil à tour de rôle. Chaque épreuve est limitée dans le temps, et les exercices sont générés à chaque partie : impossible de les apprendre par cœur !</div>
  </div>`;
  $('#play').onclick=setup;
}

/* ---------- Réglage des joueurs ---------- */
function setup(){
  stopTimers();
  if(setupNames.length<2) setupNames=['',''];
  app.innerHTML=`
  <div class="brand" style="margin:10px 0 6px"><div class="kicker">Les joueurs</div><h1 style="font-size:clamp(28px,7vw,52px)">Qui joue ?</h1></div>
  <div class="card" style="max-width:480px;margin:0 auto">
    <label>Prénoms des joueurs (2 minimum)</label>
    <div id="names"></div>
    <button class="btn ghost" id="add" style="margin-top:4px">＋ Ajouter un joueur</button>
    <div class="center" style="margin:16px 0 4px"><div class="pill" id="cinfo"></div></div>
    <div style="height:10px"></div>
    <button class="btn" id="start">🚀 Lancer la partie</button>
    <div style="height:10px"></div>
    <button class="btn ghost" id="back">← Retour</button>
  </div>`;
  renderNames();
  $('#add').onclick=()=>{ if(setupNames.length<24){setupNames.push('');renderNames();$('#names').lastElementChild.querySelector('input').focus();} else toast('24 joueurs maximum'); };
  $('#back').onclick=home;
  $('#start').onclick=()=>{
    const names=setupNames.map(s=>s.trim()).filter(Boolean);
    if(names.length<2){toast('Il faut au moins 2 joueurs');return;}
    startGame(names);
  };
}
function renderNames(){
  const box=$('#names'); box.innerHTML='';
  setupNames.forEach((n,i)=>{
    const row=document.createElement('div'); row.className='nmrow';
    const inp=document.createElement('input'); inp.type='text'; inp.maxLength=14; inp.placeholder='Joueur '+(i+1); inp.value=n;
    inp.oninput=e=>{ setupNames[i]=e.target.value; updateCInfo(); };
    inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); if(i===setupNames.length-1&&setupNames.length<24){setupNames.push('');renderNames();$('#names').lastElementChild.querySelector('input').focus();} } };
    row.appendChild(inp);
    if(setupNames.length>2){ const x=document.createElement('button'); x.className='x'; x.textContent='×'; x.title='Retirer';
      x.onclick=()=>{ setupNames.splice(i,1); renderNames(); updateCInfo(); }; row.appendChild(x); }
    box.appendChild(row);
  });
  updateCInfo();
}
function updateCInfo(){
  const p=setupNames.map(s=>s.trim()).filter(Boolean).length, el=$('#cinfo'); if(!el)return;
  el.textContent=p<2?`${p} joueur${p>1?'s':''} — il en faut au moins 2`:`${p} joueurs · ${NB_CERCLES} cercles · 6 épreuves par cercle`;
}

/* ---------- Démarrage ---------- */
function startGame(names){
  const P=names.length;
  G={
    players:names.map(n=>({name:n,alive:true,correct:0,errors:0,totalTime:0,points:0,circleReached:0,eliminatedAt:null,cc:{ok:0,n:0,pts:0}})),
    totalCircles:NB_CERCLES, schedule:planSurvivants(P,NB_CERCLES),
    circle:1, manche:null, qIndex:0, qNum:0, q:null, opts:null, correct:null, duration:0,
    turnOrder:[], turnIndex:0, answers:{}, open:false, state:{used:new Set(),genUse:{}}
  };
  showCircleIntro();
}
const circlesBar=()=>{let h='<div class="circles" style="justify-content:center">';for(let c=1;c<=G.totalCircles;c++)h+=`<i class="${c<G.circle?'done':c===G.circle?'now':''}"></i>`;return h+'</div>';};

/* ---------- Intro de cercle ---------- */
function showCircleIntro(){
  stopTimers();
  const c=G.circle, alive=aliveIdx().length;
  G.manche=R.shuffle(CATS).map(cat=>makeExercise(cat.id,c,G.state));   // 6 épreuves, une par catégorie
  G.qIndex=0;
  const target=G.schedule[c-1], toElim=Math.max(0,alive-target);
  app.innerHTML=`<div class="flash grow">
    ${circlesBar()}
    <div style="height:14px"></div>
    <div class="kicker" style="color:var(--gold)">Cercle ${c} sur ${G.totalCircles}</div>
    <div class="lvname">${LEVELS[c-1]}</div>
    <div class="stages">${LEVELS.map((_,i)=>`<i class="${i<c?'on':''}"></i>`).join('')}</div>
    <div class="muted" style="margin-top:6px">${alive} joueur${alive>1?'s':''} en lice · 6 épreuves · ${c===G.totalCircles?'dernier cercle : un seul ressortira 👑':toElim?`${toElim} élimination${toElim>1?'s':''} à la fin du cercle`:'personne n\'est éliminé à ce cercle'}</div>
    <div class="chips6">${G.manche.map((ex,i)=>`<div class="chip6" style="--c:${CAT[ex.cat].color}"><span class="n">${i+1}</span>${CAT[ex.cat].icon} ${CAT[ex.cat].name}</div>`).join('')}</div>
    <div style="height:22px"></div>
    <button class="btn" id="go" style="max-width:340px;margin:0 auto">Commencer le cercle ${c}</button>
  </div>`;
  $('#go').onclick=beginCircle;
}
function beginCircle(){
  G.players.forEach(p=>{ if(p.alive){ p.circleReached=G.circle; p.cc={ok:0,n:0,pts:0}; } });
  startQuestion();
}

function startQuestion(){
  const ex=G.manche[G.qIndex];
  G.qNum=G.qIndex+1; G.q=ex; G.opts=ex.o; G.correct=ex.a; G.duration=ex.time;
  G.turnOrder=aliveIdx(); G.turnIndex=0; G.answers={};
  showPass();
}
const progressDots=()=>`<div class="catdots">${G.manche.map((ex,i)=>`<i class="${i<G.qIndex?'done':i===G.qIndex?'now':''}" style="--c:${CAT[ex.cat].color}" title="${CAT[ex.cat].name}"></i>`).join('')}</div>`;

/* ---------- Écran « passe l'appareil » ---------- */
function showPass(){
  stopTimers();
  const pidx=G.turnOrder[G.turnIndex], p=G.players[pidx], ex=G.q, c=CAT[ex.cat];
  app.innerHTML=`<div class="flash grow">
    <div class="qhead" style="justify-content:center">${lvPill(G.circle)}<span class="pill">Épreuve ${G.qNum}/${G.manche.length}</span>
      <span class="pill">Joueur ${G.turnIndex+1}/${G.turnOrder.length}</span></div>
    ${progressDots()}
    <div style="height:14px"></div>
    <div class="av big-av" style="background:${avatarColor(p.name)}">${esc(initiale(p.name))}</div>
    <h2 style="margin:14px 0 4px;font-size:clamp(26px,7vw,46px)">À toi, ${esc(p.name)} !</h2>
    <div style="margin:8px 0 2px">${catPill(c)}</div>
    <div class="muted">${c.desc}${ex.memo?` — tu auras ${ex.memo.secs} secondes pour mémoriser`:''}</div>
    <div class="muted small" style="margin-top:4px">Les autres, pas de triche 🙈</div>
    <div style="height:20px"></div>
    <button class="btn" id="ready" style="max-width:300px;margin:0 auto">Je suis prêt·e</button>
  </div>`;
  $('#ready').onclick=()=> G.q.memo?showMemo():showQuestion();
}

/* ---------- Phase de mémorisation (les éléments disparaîtront ensuite) ---------- */
function showMemo(){
  const ex=G.q, c=CAT[ex.cat], pidx=G.turnOrder[G.turnIndex], p=G.players[pidx];
  app.innerHTML=`
    <div class="tbar"><i id="tbar"></i></div>
    <div class="qhead">
      <span class="pill"><span class="av" style="width:22px;height:22px;font-size:11px;background:${avatarColor(p.name)}">${esc(initiale(p.name))}</span> ${esc(p.name)}</span>
      ${catPill(c)}
      <div class="timer" id="tm"></div>
    </div>
    <div class="memo-banner">MÉMORISE !</div>
    <div class="qimg${ex.memo.wide?' wide':''}">${ex.memo.vis()}</div>
    <div class="center" style="margin-top:6px"><button class="btn ghost" id="skip" style="max-width:300px">J'ai mémorisé →</button></div>`;
  const go=()=>{ stopTimers(); showQuestion(); };
  $('#skip').onclick=go;
  startRing($('#tm'),ex.memo.secs,go);
}

/* ---------- Écran épreuve : 4 réponses cliquables ---------- */
function optInner(o,i,reveal){
  const cap=o.lab||(reveal&&o.cap);
  return `<span class="key">${KEYS[i]}</span>`+(o.i
    ?`<span class="oimg">${o.i()}</span>${cap?`<span class="ocap">${esc(cap)}</span>`:''}`
    :`<span class="otxt">${esc(o.t)}</span>`);
}
function showQuestion(){
  const ex=G.q, c=CAT[ex.cat], pidx=G.turnOrder[G.turnIndex], p=G.players[pidx];
  G.qStart=Date.now(); G.open=true;
  app.innerHTML=`
    <div class="tbar"><i id="tbar"></i></div>
    <div class="qhead">
      <span class="pill"><span class="av" style="width:22px;height:22px;font-size:11px;background:${avatarColor(p.name)}">${esc(initiale(p.name))}</span> ${esc(p.name)}</span>
      ${catPill(c)}${lvPill(G.circle)}
      <div class="timer" id="tm"></div>
    </div>
    <div class="qbanner"><span class="qn">${G.qNum}</span><span>${esc(ex.q)}</span></div>
    ${ex.vis?`<div class="qimg${ex.wide?' wide':''}">${ex.vis()}</div>`:''}
    <div class="opts${G.opts.some(o=>o.i)?' imgs':''}" id="opts"></div>`;
  const opts=$('#opts');
  G.opts.forEach((o,i)=>{
    const b=document.createElement('button'); b.className='opt'+(o.i?' img':''); b.dataset.k=i; b.setAttribute('aria-label',o.t||KEYS[i]);
    b.innerHTML=optInner(o,i,false);
    b.onclick=()=>{ b.classList.add('picked'); submitAnswer(i); };
    opts.appendChild(b);
  });
  startRing($('#tm'),G.duration,()=>submitAnswer(null));   // temps écoulé = pas de réponse
}

/* ---------- Réponse d'un joueur : score appliqué une seule fois ---------- */
function submitAnswer(choice){
  if(!G.open) return; G.open=false;
  stopTimers();
  const pidx=G.turnOrder[G.turnIndex], p=G.players[pidx], ex=G.q;
  const rt=Math.min(G.duration*1000, Date.now()-G.qStart);
  const ok=choice!==null&&choice===G.correct;
  let pts=0; p.cc.n++;
  if(ok){ pts=800+100*G.circle+Math.round((1-rt/(G.duration*1000))*400); p.correct++; p.points+=pts; p.totalTime+=rt; p.cc.ok++; p.cc.pts+=pts; }
  else { p.errors++; p.totalTime+=G.duration*1000; }
  G.answers[pidx]={choice,rt,ok,pts};
  showVerdict(pidx);
}

/* Verdict immédiat (sans dévoiler la bonne réponse aux joueurs suivants) */
function showVerdict(pidx){
  const a=G.answers[pidx], p=G.players[pidx], last=G.turnIndex+1>=G.turnOrder.length;
  const title=a.ok?'✅ Bonne réponse !':a.choice===null?'⏱️ Temps écoulé !':'❌ Mauvaise réponse';
  app.innerHTML=`<div class="flash grow">
    <div class="big ${a.ok?'green':'red shake'}" style="font-size:clamp(34px,9vw,76px)">${title}</div>
    <div style="margin-top:14px;font-size:20px;font-weight:800">${esc(p.name)} · ${a.ok?'+'+a.pts+' pts':'0 pt'} <span class="muted">(total ${p.points} pts)</span></div>
    <div class="muted" style="margin-top:8px">${last?'Tout le monde a joué : place à la correction.':'La solution sera dévoilée après le dernier joueur.'}</div>
    <div style="height:22px"></div>
    <button class="btn" id="vn" style="max-width:320px;margin:0 auto">${last?'Voir la solution →':'Joueur suivant →'}</button>
  </div>`;
  if(a.ok) confetti();
  const go=()=>{ stopTimers(); G.turnIndex++; if(last) showReveal(); else showPass(); };
  $('#vn').onclick=go;
  timeoutHandle=setTimeout(go,2400);
}

/* ---------- Correction : solution + explication de la logique ---------- */
function showReveal(){
  stopTimers();
  const ex=G.q, c=CAT[ex.cat];
  const rows=G.turnOrder.map(pidx=>{
    const p=G.players[pidx], a=G.answers[pidx];
    return `<div class="chip ${a.ok?'':'dead'}" style="animation:none"><span class="av" style="background:${avatarColor(p.name)}">${esc(initiale(p.name))}</span><span class="nm">${esc(p.name)}</span><span>${a.ok?'✅':'❌'}</span><span class="given">${a.ok?'+'+a.pts:'0'} pt</span></div>`;
  }).join('');
  const nbOk=G.turnOrder.filter(i=>G.answers[i].ok).length;
  app.innerHTML=`<div class="rev">
    <div class="qhead" style="justify-content:center">${catPill(c)}<span class="pill">Cercle ${G.circle}/${G.totalCircles}</span><span class="pill">Solution · épreuve ${G.qNum}/${G.manche.length}</span></div>
    <div class="qbanner"><span class="qn">${G.qNum}</span><span>${esc(ex.q)}</span></div>
    ${ex.memo?`<div class="muted center small" style="margin-bottom:6px">Ce qui était affiché :</div><div class="qimg${ex.memo.wide?' wide':''}">${ex.memo.vis()}</div>`:''}
    ${ex.vis?`<div class="qimg${ex.wide?' wide':''}">${ex.vis()}</div>`:''}
    <div class="opts${G.opts.some(o=>o.i)?' imgs':''}" id="opts"></div>
    <div class="explain"><b>💡 La logique</b>${esc(ex.e)}</div>
    <div class="center" style="margin-top:16px">
      <div class="pill" style="font-size:15px">✅ ${nbOk}/${G.turnOrder.length} ont trouvé</div>
      <div class="players" style="margin-top:12px">${rows}</div>
      <div style="height:18px"></div>
      <button class="btn" id="next" style="max-width:320px;margin:0 auto">${G.qIndex+1<G.manche.length?'Épreuve suivante →':'Bilan du cercle →'}</button>
    </div></div>`;
  const opts=$('#opts');
  G.opts.forEach((o,i)=>{
    const b=document.createElement('div');
    b.className='opt'+(o.i?' img':'')+(i===G.correct?' correct':'');
    b.dataset.k=i; b.innerHTML=optInner(o,i,true)+(i===G.correct?'<span class="tick">✓</span>':'');
    opts.appendChild(b);
  });
  $('#next').onclick=()=>{ G.qIndex++; if(G.qIndex<G.manche.length) startQuestion(); else endCircle(); };
}

/* ---------- Fin de cercle : élimination + bilan ---------- */
function endCircle(){
  stopTimers();
  const inCircle=aliveIdx(), target=G.schedule[G.circle-1], toElim=Math.max(0,inCircle.length-target);
  const ranked=[...inCircle].sort((a,b)=>{
    const pa=G.players[a],pb=G.players[b];
    return (pb.errors-pa.errors)||(pa.points-pb.points)||(pb.totalTime-pa.totalTime)||(Math.random()-.5);
  });
  const elim=ranked.slice(0,toElim);
  elim.forEach(i=>{ G.players[i].alive=false; G.players[i].eliminatedAt=G.circle; });
  const survivants=aliveIdx().length, last=G.circle>=G.totalCircles||survivants<=1;
  const recap=[...inCircle].sort((a,b)=>(G.players[b].cc.ok-G.players[a].cc.ok)||(G.players[b].cc.pts-G.players[a].cc.pts));
  app.innerHTML=`<div class="flash grow">
    <div class="kicker" style="color:var(--gold)">Fin du cercle ${G.circle} · ${LEVELS[G.circle-1]}</div>
    ${elim.length?`<div class="big red" style="font-size:clamp(30px,8vw,70px)">LE CERCLE SE REFERME</div>
      <div class="muted" style="margin-top:8px">Éliminé${elim.length>1?'s':''} — trop d'erreurs</div>
      <div class="elim-list">${elim.map(i=>{const p=G.players[i];return `<div class="chip dead"><span class="av" style="width:26px;height:26px;font-size:13px;background:${avatarColor(p.name)}">${esc(initiale(p.name))}</span><span class="nm">${esc(p.name)}</span><span class="er">${p.errors} err.</span></div>`;}).join('')}</div>`
      :`<div class="big green" style="font-size:clamp(30px,8vw,70px)">Personne n'est éliminé !</div>`}
    <div class="rec">${recap.map(i=>{const p=G.players[i];return `<div class="r ${p.alive?'':'out'}"><div class="av" style="width:26px;height:26px;font-size:13px;background:${avatarColor(p.name)}">${esc(initiale(p.name))}</div><div class="nm">${esc(p.name)}</div><div class="ok">${p.cc.ok}/${p.cc.n} épreuves réussies</div><div class="sc">+${p.cc.pts}</div></div>`;}).join('')}</div>
    <div style="height:16px"></div>
    <div class="pill">${survivants} survivant${survivants>1?'s':''} ${!last?'· cap sur le cercle '+(G.circle+1)+' : '+LEVELS[G.circle]:''}</div>
    <div style="height:16px"></div>
    <button class="btn" id="next" style="max-width:340px;margin:0 auto">${last?'🏆 Voir le vainqueur':'Cercle '+(G.circle+1)+' →'}</button>
  </div>`;
  $('#next').onclick=()=>{ if(last) finish(); else { G.circle++; showCircleIntro(); } };
}

/* ---------- Fin de partie ---------- */
function finish(){
  stopTimers();
  const order=[...G.players].sort((a,b)=> (b.circleReached-a.circleReached)||(b.alive-a.alive)||(b.points-a.points)||(a.errors-b.errors)||(a.totalTime-b.totalTime));
  const winner=order[0], top=order.slice(0,3);
  const colH=[150,110,90], colC=['linear-gradient(180deg,#ffcf4d,#ff9d2e)','linear-gradient(180deg,#cfd4e8,#9aa0bf)','linear-gradient(180deg,#e59b6b,#b86a3e)'];
  app.innerHTML=`
   <div class="brand" style="margin:8px 0"><div class="crown">👑</div><div class="kicker">Vainqueur du Dernier Cercle</div><h1 style="font-size:clamp(30px,8vw,60px)">${esc(winner.name)}</h1></div>
   <div class="card">
     <div class="podium">${[1,0,2].map(k=>{const p=top[k];if(!p)return '';return `<div class="pod"><div class="nm2">${esc(p.name)}</div><div class="col" style="height:${colH[k]}px;background:${colC[k]}">${k+1}</div></div>`;}).join('')}</div>
     <h3 style="text-align:center;margin:6px 0 2px">Classement complet</h3>
     ${leaderboardHTML(G.players)}
     <div class="row" style="margin-top:18px">
       <button class="btn" id="replay">Rejouer (mêmes joueurs)</button>
       <button class="btn ghost" id="home">Accueil</button>
     </div>
   </div>`;
  confetti();
  $('#home').onclick=home;
  $('#replay').onclick=()=>{ startGame(G.players.map(p=>p.name)); };
}

/* ---------- Go ---------- */
home();
