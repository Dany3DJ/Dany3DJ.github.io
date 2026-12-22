(async () => {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), span=(v,a,b)=>clamp((v-a)/(b-a)), mix=(a,b,t)=>a+(b-a)*t;
const io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, out=t=>1-Math.pow(1-t,3);
// Fixed seed: the scatter is composed once, not re-rolled on every visit.
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const INK='#111416',ORANGE='#ff5a1f',WHITE='#f7f9fa',ROOT='';
const pad=n=>String(n).padStart(2,'0');

// ---- content comes from the site's own JSON, so adding a project is one entry ----
const [jobs,projects]=await Promise.all(['experience.json','projects.json'].map(f=>fetch(ROOT+f).then(r=>r.json())));
const short=d=>{const a=d.split(' — ')[0];return a.length<150?a+(a.endsWith('.')?'':'.'):a.split('. ')[0]+'.'};

$('#roleCount').textContent=jobs.length+' roles';$('.foot span').textContent='Daniel Wissa, '+new Date().getFullYear();
jobs.forEach((j,ji)=>{const a=el('article'),many=j.bullets.length>5&&ji>0;
  a.innerHTML=`<h3 class="flex">${esc(j.company)}</h3><p class="meta mono"><span>${esc(j.title)}</span><span>${esc(j.start)} to ${esc(j.end)}</span></p>
  <ul class="wins">${j.bullets.map((b,i)=>{const[w,r]=b.split(' — ');return`<li class="${many&&i>3?'x':''}"><span class="mono">${pad(i+1)}</span><span>${esc(w)}${r?`: <b>${esc(r)}</b>`:''}</span></li>`}).join('')}</ul>`;
  if(many){const b=el('button','all',`Show all ${j.bullets.length} achievements`);b.setAttribute('aria-expanded','false');
    b.onclick=()=>{const o=a.classList.toggle('open');b.textContent=o?'Show fewer':`Show all ${j.bullets.length} achievements`;b.setAttribute('aria-expanded',o);measure()};a.append(b)}
  $('#roles').append(a)});

// Two rows moving opposite ways: what the work is built with, then what it connects to.
// The words live in content.js. Here each showcase entry is joined to the function that draws it.
const BUILD={ff:buildFF,learn:buildLearn,shots:buildShots,spy:buildSpy},wire=o=>({...o,live:BUILD[o.live]});
const{ROW1,ROW2,GONE,TAG,CHIPS,WHY}=SITE,AIFH=SITE.AIFH.map(wire),EXTRA=Object.fromEntries(Object.entries(SITE.EXTRA).map(([k,v])=>[k,wire(v)]));
const fill=(id,a)=>{const n=a.map(t=>`<span>${esc(t)}</span>`).join('');$(id).innerHTML=n+n};fill('#tools',ROW1);fill('#tools2',ROW2);

const tagline=p=>TAG[p.folder]?`<p class="tagline">${esc(TAG[p.folder]).replace(/^(\S+&#39;s|\S+'s)/,'<em>$1</em>')}</p>`:'';
const chips=p=>CHIPS[p.folder]?`<ul class="chips">${CHIPS[p.folder].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
// What each project was for: the problem first, then what the build does about it.
const mark=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const why=p=>{const w=WHY[p.folder]||[null,short(p.description)];const L=w[2]||['The problem','What it does'];return(w[0]?`<p><span class="mono k">${L[0]}</span>${mark(w[0])}</p>`:'')+`<p><span class="mono k">${L[1]}</span>${mark(w[1])}</p>`};
const SCENE={aimina:'feed',scrapling:'stores',botit_sidekick:'pulse',},NOTE={feed:'How one morning of news becomes a short list of pitches',stores:'One daily sweep of every store, and what it found',pulse:'Live numbers, one view'};
const box=$('#box');$('.close',box).onclick=()=>box.close();
const show=(srcs,t)=>{$('.shots',box).innerHTML=srcs.map(u=>`<img src="${u}" alt="${esc(t)}">`).join('');box.showModal();box.scrollTop=0};
// ---- live scenes: built from each product's real screen as moving layers, not a flat picture ----
const lives=[];
// k = seconds since the scene first came into view (-1 before that), t = clock.
const live=(host,tick,at=.5)=>lives.push({host,pan:host.closest('.panel'),t0:0,run(now){
  const r=still?0:host.getBoundingClientRect();if(!this.t0&&(still||(r.top<innerHeight*at&&r.left<innerWidth*.92))){this.t0=now;host.classList.add('in')}
  tick(still?99:this.t0?(now-this.t0)/1000:-1,now*.001)}});
const tilt=(host,world,ax=12,ay=16)=>{let tx=0,ty=0,cx=0,cy=0;
  host.addEventListener('pointermove',e=>{const b=host.getBoundingClientRect();tx=((e.clientY-b.top)/b.height-.5)*-ax;ty=((e.clientX-b.left)/b.width-.5)*ay});
  host.addEventListener('pointerleave',()=>{tx=ty=0});
  return t=>{cx+=(tx+Math.sin(t*.5)*2.2-cx)*.06;cy+=(ty+Math.cos(t*.4)*3-cy)*.06;world.style.transform=`rotateX(${cx.toFixed(2)}deg) rotateY(${cy.toFixed(2)}deg)`}};

const player=host=>{const v=$$('video',host);let on=false;return k=>{if(k>=0&&!on&&!still){on=true;v.forEach((x,i)=>setTimeout(()=>x.play().catch(()=>{}),i*220))}}};

function buildFF(host){
  const DB=['HGNC','UniProt','Ensembl','dbSNP','ClinVar','gnomAD','CPIC','Reactome','ChEBI','PubChem','GWAS Catalog','RefSeq','MANE','Gene Ontology'],R=[.17,.27,.37,.47],CNT=[4,4,3,3];
  const stars=Array.from({length:90},()=>`${(rnd()*100).toFixed(1)}cqw ${(rnd()*62).toFixed(1)}cqw 0 ${rnd()<.2?1:0}px rgba(255,255,255,${(.25+rnd()*.6).toFixed(2)})`).join(',');
  host.innerHTML=`<div class="world"><div class="sky" style="container-type:inline-size"><div class="stars" style="box-shadow:${stars}"></div></div>
   ${R.map(r=>`<div class="ring" style="width:${r*200}%"></div>`).join('')}
   ${DB.map(n=>`<div class="pl"><i>${n}</i></div>`).join('')}<i class="pk"></i>
   <div class="core"><b>0%</b><span>data filled</span></div>
   <p class="hud"><span>0% filled</span> · <em>0 FAIL</em></p>
   <div class="tip"><span class="mono">Fetching</span><b>HGNC</b><p>Fetched</p><p>Checked a second way</p><p>Audited</p></div></div>`;
  // One direction for everything. Planets that share a ring share a speed and stay evenly spaced.
  const pls=$$('.pl',host).map((e,i)=>{const g=i%4;return{e,r:R[g],a:g*1.3+Math.floor(i/4)*6.2832/CNT[g],v:.24/(1+g*.5)}});
  const pk=$('.pk',host),core=$('.core',host),cb=$('b',core),hud=$('.hud span',host),tb=$('.tip b',host),rows=$$('.tip p',host),spin=tilt(host,$('.world',host));let last=-1,lp=-1;
  live(host,(k,t)=>{const W=host.clientWidth,H=host.clientHeight;spin(t);
    pls.forEach((q,i)=>{const e=out(clamp((k-.2-i*.05)/1.3)),a=q.a+t*q.v+(1-e)*5.5,rr=q.r*(1+(1-e)*2.6),d=Math.sin(a);q.x=W*.5+rr*W*Math.cos(a);q.y=H*.54+rr*W*.52*d;
      q.e.style.opacity=e;q.e.style.transform=`translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,0) scale(${(.7+.45*(d*.5+.5)).toFixed(2)})`});
    // After the planets land, each database is fetched in turn: a packet flies to the core and the three checks tick.
    const go=k>=1.9,u=go?(k-1.9)/.85:0,idx=Math.floor(u)%DB.length,f=u%1,q=pls[idx],g=io(span(f,.06,.55));
    pk.style.opacity=go?Math.sin(span(f,.04,.6)*3.1416).toFixed(2):0;pk.style.transform=`translate3d(${mix(q.x,W*.5,g).toFixed(1)}px,${mix(q.y,H*.54,g).toFixed(1)}px,0)`;
    if(go&&idx!==last){if(pls[last])pls[last].e.classList.remove('on');q.e.classList.add('on');tb.textContent=DB[idx];last=idx}
    rows.forEach((r,j)=>r.classList.toggle('ok',go&&f>.3+j*.22));
    const pct=Math.min(88,Math.round(88*u/7));if(pct!==lp){cb.textContent=pct+'%';hud.textContent=pct+'% filled';lp=pct}
    core.style.transform=`translate(-50%,-50%) translateZ(40px) scale(${(1+.07*Math.sin(span(f,.5,.85)*3.1416)).toFixed(3)})`})}

function buildLearn(host){
  // Six clips recorded from the running app: two lessons from section 1, two from section 2, the sources map and a written guide.
  const CLIP=[[1,'Lesson 1.1, What Is DNA?'],[3,'Lesson 2.1, Two Strands'],[5,'Explore: the sources map'],[2,'Lesson 1.2, Genes'],[6,'Read: the gene test guide'],[4,'Lesson 2.2, RNA']];
  host.innerHTML=`<div class="world"><div class="sky"></div><div class="wall">${CLIP.map(([n,t],i)=>`<div class="tv" style="--n:${i}"><video muted loop playsinline preload="metadata" poster="assets/signal/vid/learn-${n}.jpg" src="assets/signal/vid/learn-${n}.mp4" aria-label="${t}"></video></div>`).join('')}</div></div>`;
  const spin=tilt(host,$('.world',host),7,10),go=player(host);live(host,(k,t)=>{spin(t);go(k)})}

// Real screenshots of a project as layered frames: a browser window for wide screens, a phone for tall ones.
// Botit Sidekick shows only the top of one screen, because the rest lists staff by name.
const SHOTS={botit_sidekick:{imgs:['1.png'],crop:.865},metis:{src:['assets/signal/img/metis-03-bench.jpg','assets/signal/img/metis-02-running.jpg','assets/signal/img/metis-04-board.jpg']}};
function buildShots(host,p){
  const cfg=SHOTS[p.folder]||{},srcs=cfg.src||(cfg.imgs||p.images).map(f=>`${ROOT}assets/project_images/${p.folder}/${f}`);
  host.innerHTML=`<div class="world"><div class="sky"></div><div class="slab"></div>${srcs.map((u,i)=>`<div class="fr f${i}" style="--n:${i}"><img src="${u}" alt="${esc(p.title)} screen ${i+1}" decoding="async"></div>`).join('')}</div>`;
  const frs=$$('.fr',host);let left=frs.length;
  frs.forEach(f=>{const im=$('img',f),done=()=>{f.classList.add(cfg.crop?'crop':im.naturalHeight/im.naturalWidth>1.15?'ph':'win');if(cfg.crop)f.style.aspectRatio=cfg.crop;
    if(!--left)host.dataset.lay=frs.map(x=>x.classList.contains('win')?'w':'p').sort().reverse().join('')};if(im.complete&&im.naturalWidth)done();else im.onload=done});
  if(!cfg.crop){host.style.cursor='zoom-in';host.onclick=()=>show(srcs,p.title)}
  const spin=tilt(host,$('.world',host),7,10);live(host,(k,t)=>spin(t))}

// The Spyfall game: three phones, each playing a clip recorded from one real round.
function buildSpy(host){
  const CLIP=[['spy-1','Setting up a round'],['spy-2','Passing the phone to reveal each card'],['spy-3','The timer, the vote and the reveal']];
  host.innerHTML=`<div class="world"><div class="sky"></div><div class="slab"></div>${CLIP.map(([f,t],i)=>`<div class="fr ph f${i}" style="--n:${i}"><video muted loop playsinline preload="metadata" poster="assets/signal/vid/${f}.jpg" src="assets/signal/vid/${f}.mp4" aria-label="${t}"></video></div>`).join('')}</div>`;
  const spin=tilt(host,$('.world',host),7,10),go=player(host);live(host,(k,t)=>{spin(t);go(k)})}

const featured=[...AIFH,...Object.keys(EXTRA).map(f=>({...projects.find(q=>q.folder===f),...EXTRA[f]}))],rest=projects.filter(p=>!GONE[p.folder]&&!featured.some(f=>f.folder===p.folder));
featured.forEach((p,i)=>{const s=el('article','panel'+(p.live?' has-live':'')),sc=SCENE[p.folder]||'pulse';
  s.innerHTML=`<div class="txt"><p class="mono">Featured ${pad(i+1)} / ${pad(featured.length)}</p><h3${p.title.length>13||(p.live&&p.title.length>8&&!p.title.includes(' '))?' class="long"':''}>${esc(p.title)}</h3>${tagline(p)}${chips(p)}<div class="why">${why(p)}</div>
  <div class="stats">${p.stats.map(x=>`<div><b>${esc(x.value)}</b><span class="mono">${esc(x.label)}</span></div>`).join('')}</div></div><figure>`+
  (p.live?`<div class="live ${p.folder}${p.live===buildShots?' shots':p.live===buildSpy?' spy':''}" role="img" aria-label="${esc(p.alt)}"></div>`:`<canvas data-scene="${sc}" role="img" aria-label="Animated drawing: ${esc(NOTE[sc])}."></canvas><figcaption class="mono">${NOTE[sc]}</figcaption>`)+`</figure>`;
  $('#panels').append(s);if(p.live)p.live($('.live',s),p)});

$('#galCount').textContent=`${rest.length} projects · scroll`;

rest.forEach((p,i)=>{const g=el('article','g');
  g.innerHTML=`<header><div><p class="mono">${pad(i+1)} / ${pad(rest.length)}</p><h3>${esc(p.title)}</h3>${tagline(p)}</div><div class="story">${why(p)}</div></header><div class="live shots" role="img" aria-label="${esc(p.title)}: real screens from the app"></div>`;
  $('#track').append(g);buildShots($('.live',g),p)});

function fit(c){const d=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;
  if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);return[x,w,h]}

// ---- hero: a living grid of squares that sorts itself into words, then breaks apart on the way out ----
const hero=$('#hero'),stage=$('.stage',hero),hc=$('canvas',hero),field=$('.field'),lines=$$('.copy h1 span'),sub=$('.sub'),caps=$$('.cap'),abt=$('.abt'),nowEl=$('.now'),copy=$('.copy');
const born=performance.now(),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
let textBox=[0,0,0,0],boxR=0,mx=-9999,my=-9999;
hero.addEventListener('pointermove',e=>{const r=hc.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
hero.addEventListener('pointerleave',()=>{mx=my=-9999});
// The orange scene is the About section. The squares spell one strength at a time; each word is
// drawn off-screen once and read back as "how full is this cell", which sets the size of the square there.
const WORDS=['UX','IDEAS','RESEARCH','PLANNING','BUILD'],TURN=[.42,.56,.70,.84],SHOW=[[.27,.33,.40,.44],[.47,.52,.54,.58],[.61,.66,.68,.72],[.75,.80,.82,.86],[.89,.94,2,3]];let cov=null,covKey='';
function cover(COLS,ROWS){const key=COLS+'x'+ROWS;if(covKey===key)return cov;covKey=key;
  const S=10,cw=COLS*S,ch=ROWS*S,o=document.createElement('canvas');o.width=cw;o.height=ch;const x=o.getContext('2d',{willReadFrequently:true});
  const F=fs=>{x.font=`800 ${fs}px Archivo,Arial,sans-serif`;if('fontStretch' in x)x.fontStretch='extra-condensed'},top=ch*1.36;x.fillStyle='#000';
  // Each word fills the width on its own, like a poster: short words come out tall, long ones wide.
  cov=WORDS.map(txt=>{x.clearRect(0,0,cw,ch);F(top);F(Math.min(top,top*cw*.97/x.measureText(txt).width));const m=x.measureText(txt);x.fillText(txt,m.actualBoundingBoxLeft,(ch+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    const d=x.getImageData(0,0,cw,ch).data,a=new Float32Array(COLS*ROWS);
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){let sum=0;for(let yy=0;yy<S;yy++)for(let xx=0;xx<S;xx++)sum+=d[((r*S+yy)*cw+c*S+xx)*4+3];a[r*COLS+c]=sum/(S*S*255)}
    return a});return cov}
function drawHero(p,now,xt=0){
  const [x,W,H]=fit(hc),mob=W<=860,COLS=mob?40:52,ROWS=mob?22:24,N=COLS*ROWS,cv=cover(COLS,ROWS);
  const iw=mob?W*.88:Math.min(W*.6,(H-190)*COLS/ROWS),ih=iw*ROWS/COLS;
  const ix=mob?W*.06:W-iw-Math.max(20,Math.min(W*.066,112)),iy=mob?H*.15:68+(H-68-ih)/2;
  const tw=iw/COLS,c0=Math.sqrt(W*H/N),sc=Math.ceil(W/c0),intro=still?1:span(now-born,400,2200),t=now*.001;
  textBox[2]+=(boxR-textBox[2])*.08;const [bx0,by0,bx1,by1]=textBox;
  // Exit: the orange sheet splits along the same grid as the squares. Each tile shrinks away,
  // bottom first, so the next section shows through while the squares drift back to where they started.
  const hsh=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
  const gone=(X,Y,n)=>{const a=.08+(.62*(1-Y/H)+.16*X/W+.22*n)*.6;return smooth(a,a+.3,xt)};
  if(xt>0&&xt<1){x.fillStyle=ORANGE;const rows=Math.ceil(H/c0)+1;
    for(let r=0;r<rows;r++)for(let c=0;c<sc;c++){const X=(c+.5)*c0,Y=(r+.5)*c0,s=(c0+1)*(1-gone(X,Y,hsh(r*sc+c)));if(s>.6)x.fillRect(X-s/2,Y-s/2,s,s)}}
  for(let i=0;i<N;i++){
    const c=i%COLS,r=(i-c)/COLS,gx=(i%sc+.5)*c0,gy=(Math.floor(i/sc)+.5)*c0,a=.03+c/COLS*.08+r/ROWS*.04,un=xt?io(span(xt,.02+hsh(i+7)*.2,.5+hsh(i+7)*.2)):0,e=io(span(p,a,a+.15))*(1-un);
    // Two slow waves cross the grid; squares swell where they meet.
    const w=.5+.5*Math.sin(gx*.0052+gy*.0034-t*.9),w2=.5+.5*Math.sin(gx*.0021-gy*.0047+t*.55);
    const dens=smooth(.12,.95,gx/W*.75+gy/H*.62+(mob?.2:0));
    // Squares shrink to nothing around the headline so the words stay clear.
    const dx=Math.max(bx0-gx,0,gx-bx1),dy=Math.max(by0-gy,0,gy-by1),lx=Math.max(bx0-gx,0,gx-bx0-250),ly=Math.max(H-110-gy,0),clear=smooth(10,150,Math.hypot(dx,dy))*(mob?1:smooth(0,60,Math.hypot(lx,ly)));
    const near=1-smooth(0,170,Math.hypot(gx-mx,gy-my));
    const grown=out(span(intro,(gx/W+gy/H)*.35,(gx/W+gy/H)*.35+.3));
    const s0=c0*Math.min(.92,(.07+.8*w*w2*1.6*dens+near*.5))*clear*grown;
    // Which number this cell belongs to right now; the change sweeps across column by column.
    const st=c/COLS*.04;let k=cv[0][i];for(let j=0;j<TURN.length;j++){const u=span(p,TURN[j]+st,TURN[j]+.07+st);if(u)k=mix(k,cv[j+1][i],io(u))}
    const tg=tw*(.07+.85*Math.sqrt(k))*(k>.1?1+.05*Math.sin(t*2.2+c*.5+r*.35):1);
    const X=mix(gx,ix+(c+.5)*tw,e),Y=mix(gy,iy+(r+.5)*tw,e),b=mix(s0,tg,e)*(xt?1-gone(X,Y,hsh(i)):1);
    if(b<1.2)continue;
    x.fillStyle=e<.35&&((w2>.8&&w>.55)||near>.35)?ORANGE:INK;x.fillRect(X-b/2,Y-b/2,b,b)}
  const f=io(span(p,.07,.26));field.style.clipPath=`inset(${(1-f)*100}% 0 0 ${(1-f)*100}%)`;field.style.visibility=xt>0?'hidden':'visible';stage.style.visibility=xt>=1?'hidden':'';
  const xo=1-span(xt,0,.1),lift=(1-xo)*46;
  lines.forEach((l,i)=>{const o=io(span(p,.02+i*.02,.18+i*.02));l.style.transform=`translate3d(${-o*W*1.05}px,0,0)`});
  const au=out(span(p,.24,.31)),ao=au*xo;abt.style.opacity=ao;abt.style.visibility=ao?'visible':'hidden';abt.style.transform=`translateY(${(1-au)*30-lift}px)`;
  const so=span(p,.02,.08);for(const e of[sub,nowEl]){e.style.opacity=so?1-so:'';e.style.visibility=so>=1?'hidden':'visible'}
  caps.forEach((c,i)=>{const A=SHOW[i],u=out(span(p,A[0],A[1])),o=u*(1-span(p,A[2],A[3]))*xo;c.style.opacity=o;c.style.visibility=o?'visible':'hidden';c.style.transform=`translateY(${(1-u)*40-lift}px)`});
}

// ---- drawn visuals for projects that have no screenshot ----
const scenes=$$('canvas[data-scene]').map(c=>({c,kind:c.dataset.scene,pan:c.closest('.panel'),seed:Array.from({length:400},rnd)}));
function drawScene(v,now){
  const[x,W,H]=fit(v.c),t=now*.001,R=v.seed,host=v.c.closest('.panel,.card'),fg=getComputedStyle(host).color==='rgb(17, 20, 22)'?INK:WHITE;
  const ft=CanvasRenderingContext2D.prototype.fillText.bind(x);x.fillText=(str,X,Y)=>{if(fg===INK&&x.fillStyle===ORANGE){x.fillStyle=INK;ft(str,X+.7,Y+.8);x.fillStyle=ORANGE}ft(str,X,Y)};
  x.font=`500 ${W<420?10:12}px "JetBrains Mono",monospace`;x.textBaseline='top';
  if(v.kind==='feed'){ // sources -> AI score -> duplicates out -> editors
    const g1=W*.3,g2=W*.54,g3=W*.76,top=34,rows=11,rh=(H-top-8)/rows,small=W<420;
    x.fillStyle=fg;x.globalAlpha=.75;x.fillText(small?'SOURCES':'20+ NEWS SOURCES',0,0);x.fillText(small?'AI SCORE':'AI SCORES EACH',g1+8,0);x.fillText(small?'NO DUPES':'DUPLICATES OUT',g2+8,0);
    x.globalAlpha=1;x.fillStyle=ORANGE;x.fillText(small?'EDITORS':'TO EDITORS',g3+8,0);
    for(const g of[g1,g2,g3]){x.globalAlpha=g===g3?1:.3;x.fillStyle=g===g3?ORANGE:fg;x.fillRect(g,18,g===g3?2:1,H-18)}
    for(let i=0;i<44;i++){const lane=i%rows,u=(t*(.045+R[i]*.035)+R[i+40])%1,score=Math.round(22+R[i+80]*76),low=score<62,dup=!low&&R[i+120]<.42,xx=u*W*1.04-40,y=top+lane*rh+rh*.42,h=Math.max(6,rh*.3),len=34+R[i+160]*W*.09;
      const end=low?g1:dup?g2:W*2,gone=span(xx-end,0,54);if(gone>=1)continue;
      const kept=!low&&!dup&&xx>g3;x.globalAlpha=(kept?1:xx<g1?.5:.85)*(1-gone);x.fillStyle=kept?ORANGE:fg;x.fillRect(xx,y,len*(1-gone*.6),h);
      if(xx>g1-6&&xx<g3){x.fillStyle=low?fg:ORANGE;x.globalAlpha=(low?.6:1)*(1-gone);x.fillText(String(score),xx,y-13)}
      if(dup&&xx>g2-30){x.globalAlpha=1-gone;x.fillStyle=ORANGE;x.fillRect(xx-3,y+h/2-1,len+6,1.5)}}
    x.globalAlpha=1}
  else if(v.kind==='stores'){ // one sweep over every store, and the changes it finds
    const gw=W*.6,cols=8,top=30,g=gw/cols,rows=Math.max(3,Math.floor((H-top)/g)),cyc=7,ph=(t%cyc)/cyc,scan=ph*1.15*gw,small=W<420;
    x.fillStyle=fg;x.globalAlpha=.75;x.fillText(small?'150+ STORES':'150+ STORES, CHECKED DAILY',0,0);x.globalAlpha=1;x.fillStyle=ORANGE;x.fillText(small?'CHANGES':'WHAT CHANGED TODAY',gw+22,0);
    for(let i=0;i<cols*rows;i++){const c=i%cols,r=(i-c)/cols,X=c*g+g*.1,Y=top+r*g+g*.1,q=g*.8,done=scan>X+q/2,hot=done?1-span(scan-X,0,gw*.3):0,chg=R[i]<.16;
      x.globalAlpha=done?.55+.45*hot:.22;x.strokeStyle=fg;x.lineWidth=1.5;x.strokeRect(X,Y,q,q);x.fillStyle=fg;x.fillRect(X,Y,q,q*.16);
      if(done){x.fillStyle=chg?ORANGE:fg;x.globalAlpha=chg?1:.5+.4*hot;x.fillRect(X+q*.2,Y+q*.34,q*.6,q*.1);x.fillRect(X+q*.2,Y+q*.54,q*(chg?.6:.38),q*.1);if(chg)x.fillRect(X+q*.2,Y+q*.72,q*.26,q*.14)}}
    x.globalAlpha=1;x.fillStyle=ORANGE;if(scan<gw)x.fillRect(scan,top-6,2,g*rows+10);
    const list=['Price dropped','Out of stock','New product','Price went up','Back in stock','Price dropped','New product'],lh=Math.min(34,(H-top)/list.length);
    list.forEach((l,k)=>{const a2=span(ph*1.15,(k+1)/8,(k+1)/8+.05);if(!a2)return;x.globalAlpha=a2;x.fillStyle=ORANGE;x.fillRect(gw+22,top+k*lh+6,8,8);x.fillStyle=fg;x.fillText(small?l.replace('Price ','').replace('product','item'):l,gw+38,top+k*lh+4);
      x.globalAlpha=a2*.25;x.fillRect(gw+22,top+k*lh+lh-6,W-gw-22,1)});x.globalAlpha=1}
  else{ // live numbers: bars breathe, the peak is marked
    const n=26,bw=W/n,vals=[];let hi=0;
    for(let i=0;i<n;i++){const val=.18+.62*(.5+.5*Math.sin(i*.42+t*.8+R[i]*2))*(.55+.45*Math.sin(i*.13-t*.35));vals.push(val);if(val>vals[hi])hi=i}
    vals.forEach((val,i)=>{x.fillStyle=i===hi?ORANGE:fg;x.globalAlpha=i===hi?1:.3+.6*val;x.fillRect(i*bw+bw*.14,H-val*H*.78,bw*.72,val*H*.78)});
    x.globalAlpha=1;x.fillStyle=ORANGE;x.fillRect(0,H-vals[hi]*H*.78-1,W,1.5);x.fillStyle=fg;x.fillText('LIVE',0,0);x.fillStyle=ORANGE;x.fillText('PEAK '+Math.round(vals[hi]*100),W-70,Math.max(14,H-vals[hi]*H*.78-18))}
}

const flex=$$('.flex'),grow=$('.grow'),secs=$$('.panel'),pics=$$('.pics'),gal=$('#gallery'),track=$('#track'),run=$('#tools'),run2=$('#tools2'),bar=$('.bar');
const seen=r=>r.bottom>-100&&r.top<innerHeight+100;
let hp=0,hx=0,h0=true,gx=0,travel=0;
function measure(){
  boxR=copy.offsetLeft+Math.max(...lines.map(l=>l.offsetWidth),sub.offsetWidth)+34;textBox=[copy.offsetLeft-24,copy.offsetTop-10,textBox[2]||boxR,copy.offsetTop+sub.offsetTop+sub.offsetHeight+34];
  // Widest stretch each name can take without leaving its column.
  [...flex,grow].forEach(e=>{let m=125;e.style.fontStretch=m+'%';while(m>62&&e.scrollWidth>e.clientWidth){m-=3;e.style.fontStretch=m+'%'}e._max=m;e._v=null});
  // The gallery is as tall as its strip is wide, so scrolling down moves it sideways.
  const side=innerWidth>860&&!still;travel=side?Math.max(0,track.scrollWidth-innerWidth):0;gal.style.height=side?`${innerHeight+travel*.55}px`:'';
}
const lenis=!still&&window.Lenis?new Lenis({autoRaf:false,lerp:.1}):null;
// Menu links: an orange sheet rises with the section's name, the page jumps behind it, the sheet leaves.
const wipe=$('.wipe'),EASE='cubic-bezier(.76,0,.24,1)',LABEL={'#top':'Daniel Wissa','#experience':'Experience','#work':'Work','#contact':'Get in touch'};let busy=false;
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',async e=>{const t=$(a.hash);if(!t||still)return;e.preventDefault();if(busy)return;busy=true;
  const b=wipe.firstElementChild;b.textContent=LABEL[a.hash]||a.textContent;
  b.animate([{transform:'translateY(60%)'},{transform:'none'}],{duration:620,easing:EASE});
  await wipe.animate([{transform:'translateY(101%)'},{transform:'none'}],{duration:560,easing:EASE,fill:'forwards'}).finished;
  const y=a.hash==='#top'?0:t.getBoundingClientRect().top+scrollY-(a.hash==='#work'?68:60);
  lenis?lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y);hp=hx=y?1:0;
  await new Promise(r=>setTimeout(r,220));
  b.animate([{transform:'none'},{transform:'translateY(-60%)'}],{duration:560,easing:EASE});
  await wipe.animate([{transform:'none'},{transform:'translateY(-101%)'}],{duration:560,easing:EASE,fill:'forwards'}).finished;
  wipe.getAnimations().forEach(x=>x.cancel());busy=false}));
// The first word of the headline keeps changing: every one of these is the same job.
const role=$('#role'),ROLES=['Solutions','AI','Automation','Hardware','Software','Forward-deployed'];let ri=0;
if(!still)setInterval(async()=>{if(document.hidden||hp>.04)return;
  await role.animate([{transform:'none'},{transform:'translateY(-112%)'}],{duration:240,easing:'cubic-bezier(.7,0,.84,0)'}).finished;
  role.textContent=ROLES[ri=(ri+1)%ROLES.length];boxR=copy.offsetLeft+Math.max(...lines.map(l=>l.offsetWidth),sub.offsetWidth)+34;
  role.animate([{transform:'translateY(112%)'},{transform:'none'}],{duration:460,easing:'cubic-bezier(.16,1,.3,1)'})},1350);

function frame(now){
  if(lenis)lenis.raf(now);
  const H=innerHeight,doc=document.documentElement,y=scrollY;
  bar.style.transform=`scaleX(${clamp(y/(doc.scrollHeight-H))})`;
  const r=hero.getBoundingClientRect();
  // The last 90% of a screen of the hero's scroll is its exit; everything before that is the About scene.
  if(seen(r)){const ex=still?0:H*.9,len=r.height-H-ex,target=clamp(-r.top/len),tx=ex?clamp((-r.top-len)/ex):0;
    if(h0){h0=false;hp=target;hx=tx}
    hp+=(target-hp)*.14;if(Math.abs(target-hp)<.0005)hp=target;hx+=(tx-hx)*.18;if(Math.abs(tx-hx)<.0005)hx=tx;drawHero(hp,now,hx)}
  if(seen(run.parentElement.getBoundingClientRect())){const o=y*.5+now*.075,h1=run.scrollWidth/2,h2=run2.scrollWidth/2;run.style.transform=`translate3d(${-(o%h1)}px,0,0)`;run2.style.transform=`translate3d(${-h2+(o%h2)}px,0,0)`}
  for(const e of [...flex,grow]){const b=e.getBoundingClientRect();if(!seen(b))continue;
    const t=out(e===grow?span(H-b.top,H*.02,H*.6):span(H-b.top,H*.05,H*.55));const v=mix(62,e._max||112,t).toFixed(1)+'%';if(e._v!==v){e.style.fontStretch=v;e._v=v}}
  // A panel that the next one has fully covered stops drawing.
  secs.forEach((e,i)=>{const h=!!secs[i+1]&&secs[i+1].getBoundingClientRect().top<=70;if(e._h!==h){e._h=h;e.classList.toggle('off',h);if($('.live.in',e))$$('video',e).forEach(v=>h?v.pause():v.play().catch(()=>{}))}});
  for(const v of scenes)if(!(v.pan&&v.pan._h)&&seen(v.c.getBoundingClientRect()))drawScene(v,now);
  for(const l of lives)if(!(l.pan&&l.pan._h)&&seen(l.host.getBoundingClientRect()))l.run(now);
  if(travel){const g=gal.getBoundingClientRect();if(seen(g)){const t=clamp(-g.top/(g.height-H))*travel;gx+=(t-gx)*.16;track.style.transform=`translate3d(${-gx}px,0,0)`}}
  requestAnimationFrame(frame)}
await document.fonts.ready;measure();addEventListener('resize',measure);
if(still){const d=()=>{scenes.forEach(v=>drawScene(v,4000));lives.forEach(l=>l.run(4000))};d();addEventListener('resize',d)}
else requestAnimationFrame(frame);
})();
