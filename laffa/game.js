{
const $=i=>document.getElementById(i),R=window.Rules,G=R.CFG,C=window.CONF,LIVE=C.live,T=R.TYPES;
const NAME={chicken:'دجاج',meat:'لحم',cheese:'جبن'},few=n=>n>=3&&n<=10?'نقاط':'نقطة',sec=ms=>(ms/1000).toFixed(1);
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('laffa3-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('laffa3-'+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,ms)),ease=t=>1-(1-t)**3;
const IM={};for(const n of['chicken','meat','cheese','raw','fried','dough','sky','p-caramel','p-dump','p-vimto','p-quaker','p-tang','p-puck','p-switz','p-afia']){IM[n]=new Image;IM[n].src=`a/${n}.webp`}for(const n of['logo-b','star']){IM[n]=new Image;IM[n].src=`a/${n}.png`}

/* ---------- سيرفر حقيقي أو نسخة تجربة ---------- */
/* السيرفر في قوقل شيت. حساب اللاعب وجولاته تنحفظ في جواله، والنتيجة الرسمية في الشيت */
let OFF=0,hnT=0;const T0=Date.parse((C.start||'2027-01-02T21:00')+':00+03:00'),nowS=()=>Date.now()+OFF,dayN=(t=nowS())=>Math.floor((t-T0)/864e5),DEV=ls.get('dev')||(()=>{const v=(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2));ls.set('dev',v);return v})(),PH=/iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)?'p':/iPhone|iPod/.test(navigator.userAgent)?'i':/Android/.test(navigator.userAgent)?'a':'c';
async function net(o,tries=6){for(let i=1;;i++){let d;try{const r=await fetch(C.api,{method:'POST',body:JSON.stringify({...o,id:DEV,p:PH}),signal:AbortSignal.timeout?.(20000)});d=await r.json()}catch{d=null}
  const good=d&&!d.err&&(o.a==='start'?d.round&&d.seed>=0:o.a==='finish'?d.score>=0&&d.status:Array.isArray(d.day?.rows));if(good)return d;if(d?.err&&d.code!=='busy')throw Object.assign(new Error(d.err),{known:true,code:d.code});if(i>=tries)throw Object.assign(new Error(d?.err||'ما قدرنا نتصل، شيّك على النت وحاول'),{known:false});await wait(Math.min(4000,600*i)+Math.random()*1500)}}
const real={st(){const s=ls.get('me',{});s.days??={};s.left??={};return s},
  me(){const s=this.st(),d=dayN(),v=Object.values(s.days);return{handle:s.x||null,left:s.left[d]??C.perDay,open:d>=0&&d<C.days,soon:d<0,today:s.days[d]||0,total:v.reduce((a,b)=>a+b,0)}},
  join(b){const s=this.st();if(s.x&&s.x.toLowerCase()!==b.handle.toLowerCase())s.days={},s.left={};s.x=b.handle;ls.set('me',s);return this.me()},
  async start(){const s=this.st();try{const r=await net({a:'start',h:s.x});s.left[r.day]=r.left;ls.set('me',s);window.TK?.started();return r}catch(e){if(!e.known)window.TK?.net('start');if(e.code==='done'){s.left[dayN()]=0;ls.set('me',s)}throw e}},
  async finish(b){ls.set('wait',b);let r;try{r=await net({a:'finish',...b},2)}catch(e){if(e.known)ls.set('wait',null);throw e}ls.set('wait',null);const s=this.st();if(r.status==='ok')s.days[r.day]=Math.max(s.days[r.day]||0,r.score);ls.set('me',s);return{...r,...this.me()}},
  async board(){const s=this.st(),r=await net({a:'board',h:s.x}),f=q=>{const rows=q.rows.map(v=>({h:v[0],s:v[1],a:v[2]*1e3,me:v[0].toLowerCase()===s.x?.toLowerCase()}));if(q.me&&q.me[0]>rows.length)rows.push({h:q.me[1],s:q.me[2],a:q.me[3]*1e3,me:true,n:q.me[0]});return{rows,n:q.n}};if(r.post)C.post=r.post;return{day:f(r.day),week:f(r.week)}}};
const call=async(p,b)=>real[p](b);window.TK?.init({id:DEV,ph:PH,who:()=>real.st().x,day:dayN});
const day=()=>new Date(Date.now()+108e5).toISOString().slice(0,10),week=()=>Math.floor((Date.now()+108e5-2592e5)/6048e5);
// أسماء مثال لنسخة التجربة فقط
const FAKE=[['example_01',142,1120],['example_02',131,1190],['example_03',118,1260],['example_04',104,1370],['example_05',92,1450],['example_06',74,1640],['example_07',61,1830],['example_08',45,2070],['example_09',32,2410]];
const demo={st(){const s=ls.get('demo',{});if(s.week!==week()){s.week=week();s.days={}}return s},
  sum(s){return{today:s.days[day()]?.[0]||0,total:Object.values(s.days).reduce((a,b)=>a+b[0],0)}},
  me(){const s=this.st();return{handle:s.x||null,left:C.perDay,open:true,...this.sum(s)}},
  join(b){const s=this.st();s.x=b.handle;ls.set('demo',s);return this.me()},
  start(){const s=this.st();s.seed=Math.floor(Math.random()*2**31);ls.set('demo',s);return{round:'demo',seed:s.seed,left:C.perDay}},
  finish(b){const s=this.st(),j=R.judge(s.seed,b.events,b.end);if(j.status==='bad')throw Object.assign(new Error('ما قدرنا نحسب الجولة'),{known:true});const o=s.days[day()];if(!o||j.score>o[0]||(j.score===o[0]&&j.avg<o[1]))s.days[day()]=[j.score,j.avg];ls.set('demo',s);return{...j,left:C.perDay,...this.sum(s)}},
  board(){const s=this.st(),z=this.sum(s),d=s.days[day()],f=(v,a,k)=>[...FAKE.map(([h,q,t])=>({h,s:Math.round(q*k),a:t})),...(v?[{h:s.x,s:v,a,me:true}]:[])].sort((a,b)=>b.s-a.s||a.a-b.a);const A=Object.values(s.days);return{day:{rows:f(z.today,d?.[1],1)},week:{rows:f(z.total,A.reduce((x,y)=>x+y[1],0)/(A.length||1),3.4)}}}};
const api=async(p,b)=>LIVE?call(p,b):demo[p](b);let me={handle:null,left:C.perDay,open:!LIVE||(dayN()>=0&&dayN()<C.days),soon:LIVE&&dayN()<0,today:0,total:0};

/* ---------- التنقل ---------- */
let on='home';
function go(id){document.querySelector('.scr.on')?.classList.remove('on');$(id).classList.add('on');on=id;const s=$('sky').style;$('sky').hidden=$(id).classList.contains('page');
  if(id==='game'){s.height='var(--sl,160px)';s.backgroundSize='auto 290px';s.backgroundPosition='46% 72%'}else if(id==='res'){s.height='46%';s.backgroundSize='auto 130%';s.backgroundPosition='47% 88%'}else s.cssText='';
  if(id==='home'){$('hs1').hidden=!me.total;$('hD').textContent=me.today;$('hW').textContent=me.total;ready();$('home').style.setProperty('--sh',$('home').querySelector('.sheet').offsetHeight-22+'px')}}
document.querySelectorAll('[data-home]').forEach(b=>{b.innerHTML='<svg width="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>';b.onclick=()=>go('home')});
/* العداد: متى تبدأ، ومتى يقفل اليوم، ومتى ترجع الجولات. يتحدث لحاله بدون تحديث الصفحة */
const cd=ms=>{const t=Math.max(0,Math.ceil(ms/1e3)),p=n=>String(n).padStart(2,'0'),h=Math.floor(t/3600);return`\u2066${p(h)}:${p(Math.floor(t/60)%60)}:${p(t%60)}\u2069`},leftT=n=>n===1?'جولة وحدة':n===2?'جولتين':`${n} جولات`;
const ready=()=>{const p=$('play'),n=$('hn');if(LIVE&&on==='home'&&!p.textContent.includes('لحظة'))me={...me,...real.me()};const wait2=p.textContent.includes('لحظة');if(!wait2)p.disabled=!me.open||me.left<1;if(!LIVE){n.hidden=!p.disabled;if(p.disabled)n.textContent='خلصت جولاتك اليوم';return}
  const d=dayN(),next=T0+(d+1)*864e5-nowS(),last=d===C.days-1;n.hidden=false;if(Date.now()<hnT)return;
  const x=me.soon?`تبدأ بعد ${cd(T0-nowS())}`:!me.open?'انتهت المسابقة، شكرًا لكم':me.left<1?(last?`خلصت جولاتك، والمسابقة تقفل بعد ${cd(next)}`:`خلصت جولاتك، ترجع لك 3 جولات بعد ${cd(next)}`.replace('3 جولات',leftT(C.perDay))):me.handle?`باقي لك ${leftT(me.left)}، ويقفل اليوم بعد ${cd(next)}`:`يقفل تحدي اليوم بعد ${cd(next)}`;if(n.textContent!==x)n.textContent=x;
  const t=$('hD');if(t&&me.handle&&on==='home'){$('hD').textContent=me.today;$('hW').textContent=me.total}};$('play').onclick=()=>{snd.wake();me.handle?begin(false):go('join')};$('train').onclick=()=>begin(true);$('toBoard').onclick=$('rb').onclick=()=>board();$('toTerms').onclick=()=>go('terms');
$('jf').onsubmit=async e=>{e.preventDefault();const h=$('hx').value.trim().replace(/^@/,'');$('jerr').textContent='';if(!/^[A-Za-z0-9_]{4,15}$/.test(h)){$('jerr').textContent='الحساب حروف إنجليزية وأرقام و _ بس، من 4 إلى 15';return}try{me=await api('join',{handle:h});$('hx').blur();begin(false)}catch(x){$('jerr').textContent=x.known?x.message:'ما قدرنا نتصل، شيّك على النت وحاول'}};
$('tW').textContent=C.dayW;$('tP').textContent=C.weekW;$('tD').textContent=C.perDay;$('tg').textContent=C.tag;

/* ---------- الصوت ----------
   بيت فونك أصلي بثلاث طبقات تتسارع مع السرعة، وأصوات أكل حقيقية (ورق وقرمشة)، وصوت «Ninja Slash» الرسمي.
   لما يقرب الوقت يخلص: نبض قلب يتسارع والبيت ينخنق، وأول ما تقفل السمبوسة يرجع ينفجر.
   التسجيلات CC0: OpenGameArt وSFX Kit وKenney */
const CLIP={"mark":[0.1,0.0018],"fill1":[0.2218,0.2],"fill2":[0.5418,0.2],"fold1":[0.8618,0.19],"fold2":[1.1718,0.17],"fold3":[1.4618,0.18],"crunch1":[1.7618,0.3],"crunch2":[2.1818,0.28],"crunch3":[2.5818,0.28],"snap":[2.9818,0.28],"heart":[3.3818,0.35],"cnt":[3.8518,0.5],"scratch":[4.4718,0.34],"boom":[4.9318,1.1],"fry":[6.1518,2.2]},LOOP=14.545465;
const snd={on:ls.get('snd',true),music:ls.get('music',true),c:null,b:{},sh:0,src:null,g:{},sl:null,hb:0,t:0,raw:Object.fromEntries(['fx','beat-m','beat-d','beat-x','ninja-slash'].map(n=>[n,fetch('a/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)])),
  wake(){if(!this.c){try{const c=this.c=new(window.AudioContext||window.webkitAudioContext);if(navigator.audioSession)navigator.audioSession.type='playback';const m=this.out=c.createDynamicsCompressor();m.threshold.value=-10;m.ratio.value=10;m.attack.value=.003;m.release.value=.14;const post=this.post=c.createGain();post.gain.value=.72;m.connect(post).connect(c.destination);this.fx=c.createGain();this.fx.gain.value=.9;this.fx.connect(m);this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=18000;this.lp.Q.value=.8;this.mus=c.createGain();this.mus.gain.value=.42;this.lp.connect(this.mus).connect(m);
      for(const n in this.raw)this.raw[n].then(b=>b&&new Promise((y,x)=>{const q=c.decodeAudioData(b,y,x);q?.catch?.(x)})).then(b=>{if(!b)return;if(n==='fx'){const d=b.getChannelData(0),r=b.sampleRate;let m=0,at=0;for(let i=0;i<r*.2;i++)if(d[i]>m){m=d[i];at=i}this.sh=m>.3?at/r-(CLIP.mark[0]+40/44100):0}this.b[n]=b}).catch(()=>{})}catch{}}this.c?.state!=='running'&&this.c?.resume().catch(()=>{})},
  ready(){return this.b.fx&&this.b['beat-m']&&this.b['beat-d']&&this.b['beat-x']&&this.b['ninja-slash']},
  play(k,v=1,rate=1){const c=this.c,q=CLIP[k];if(!c||!this.on||!this.b.fx||!q)return;const n=c.createBufferSource(),g=c.createGain();n.buffer=this.b.fx;n.playbackRate.value=rate;g.gain.value=v;n.connect(g).connect(this.fx);n.start(c.currentTime,Math.max(0,q[0]+this.sh),q[1])},
  rr(k,n){return k+(1+this.t++%n)},vary:()=>.95+Math.random()*.1,
  rate:l=>Math.min(1.45,1+l*.08),
  start(){this.stop();const c=this.c;if(!c||!this.on||!this.music||!this.ready())return;const t=c.currentTime+.02;this.src=['m','d','x'].map(k=>{const n=c.createBufferSource(),g=this.g[k]=c.createGain();n.buffer=this.b['beat-'+k];n.loop=true;n.loopStart=.25;n.loopEnd=.25+LOOP;g.gain.value=k==='m'?.9:k==='d'?.75:0;n.connect(g).connect(this.lp);n.start(t,.25);return n});this.lp.frequency.cancelScheduledValues(t);this.lp.frequency.setValueAtTime(18000,t);this.mus.gain.setTargetAtTime(.42,t,.02)},
  stop(){this.src?.forEach(n=>{try{n.stop()}catch{}});this.src=null},
  speed(r,k=.06){const t=this.c?.currentTime;this.src?.forEach(n=>{n.playbackRate.cancelScheduledValues(t);n.playbackRate.setTargetAtTime(r,t,k)})},
  level(l){if(!this.src)return;const t=this.c.currentTime;this.speed(this.rate(l));this.g.d.gain.setTargetAtTime(l>0?1:.75,t,.05);this.g.x.gain.setTargetAtTime(l>2?1.1:l>1?.6:0,t,.1)},
  /* الخطر: q الوقت الباقي من 1 إلى 0 */
  danger(q){const c=this.c;if(!c)return;const hot=q<.38&&q>0,t=c.currentTime;if(hot!==this.hot){this.hot=hot;if(!hot&&this.src)this.lp.frequency.setTargetAtTime(18000,t,.02)}if(!hot)return;const k=q/.38;if(this.src)this.lp.frequency.setTargetAtTime(1500+5000*k,t,.05);if(t>this.hb){this.hb=t+.2+.34*k;this.play('heart',.75+.35*(1-k),1+.25*(1-k))}},
  fill(){this.play(this.rr('fill',2),.75,this.vary())},fold(i){this.play(this.rr('fold',3),.8,.95+i*.1)},
  done(k,q){this.play(q?'snap':this.rr('crunch',3),.8,this.vary()+Math.min(.15,k*.015))},
  slash(v=1){const c=this.c;if(!c||!this.on||!this.b['ninja-slash'])return;const n=this.sl=c.createBufferSource(),g=c.createGain();n.buffer=this.b['ninja-slash'];g.gain.value=v;n.connect(g).connect(this.fx);n.start()},
  up(l){this.play('snap',.9);this.slash(.55);this.level(l)},bad(){this.play('scratch',.8)},
  count(n){this.play('cnt',.85,1+(n-1)*.12)},end(){clearTimeout(this.tm);this.play('boom',.9,.9);this.speed(.05,.16);const s=this.src;setTimeout(()=>{if(this.src===s)this.stop()},700)},fry(){this.play('fry',.8)},
  hush(){clearTimeout(this.tm);this.stop();this.hot=false;try{this.sl?.stop()}catch{}}};
const mi=()=>$('mute').innerHTML=`<svg width="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${snd.on?'<path d="M16.5 8.5a5 5 0 010 7M19 6a8.500 8.500 0 010 12"/>':'<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;mi();$('mute').onclick=()=>{snd.on=!snd.on;if(!snd.on)snd.hush();else if(g?.live){snd.start();snd.level(g.s.lvl)}ls.set('snd',snd.on);mi()};

/* ---------- المطبخ ---------- */
/* كل المنتجات: [الاسم، طوله على الرف، نوع المساعدة]. لإضافة منتج: صورته a/p-الاسم.webp وسطر هنا */
const GOODS=[['vimto',78,'vimto'],['tang',62,'vimto'],['sunq',78,'vimto'],['laban',66,'vimto'],['coffee',58,'vimto'],
 ['switz',34,'switz'],['flour',62,'switz'],['puck',52,'switz'],['mozz',50,'switz'],['dajaj',44,'switz'],['lahm',50,'switz'],['kraft',62,'switz'],['cook',58,'switz'],
 ['afia',78,'afia'],['sugar',70,'afia'],['rice',78,'afia'],['quaker',58,'afia'],['pasta',56,'afia'],['tomato',36,'afia'],['cubes',52,'afia'],['soup',54,'afia'],['evap',46,'afia'],
 ['caramel',46,'vimto'],['dump',62,'vimto'],['jelly',46,'vimto'],['custard',54,'vimto'],['cond',44,'vimto'],['qishta',36,'vimto'],['creamA',38,'vimto']];
const LAB={vimto:'+3 نقاط',switz:'لفّتين بس',afia:'الضعف ×2'};
for(const[n]of GOODS){IM['p-'+n]??=new Image;if(!IM['p-'+n].src)IM['p-'+n].src=`a/p-${n}.webp`}
const ratio=n=>{const i=IM['p-'+n];return i.naturalWidth?i.width/i.height:.8};
/* رف جديد مع كل سرعة: واحد منه هو اللي يساعد، والباقي من اللي ما طلع للحين. التشكيلة تختلف كل جولة */
function shelf(){const s=g.s,k=H<700?.7:1,room=W-24,mix=a=>a.map(v=>[v,g.rnd()]).sort((x,y)=>x[1]-y[1]).map(v=>v[0]),fresh=a=>{const f=a.filter(v=>!g.seen.includes(v[0]));return mix(f.length?f:a)};
  const set=[];let w=0;const add=v=>{const q=v[1]*k*ratio(v[0])+9;if(set.length&&w+q>room)return;w+=q;set.push(v)};
  if(s.help)add(fresh(GOODS.filter(v=>v[2]===s.help))[0]);g.hero=s.help?set[0][0]:null;for(const v of fresh(GOODS)){if(set.length>5)break;if(!set.includes(v))add(v)}
  for(const v of set)if(!g.seen.includes(v[0]))g.seen.push(v[0]);if(g.hero)g.got=[...new Set([g.hero,...g.got])];
  $('sill').innerHTML=mix(set).map(([n,h,t],i)=>`<button data-b="${n}" data-t="${LAB[t]}" tabindex="-1" aria-hidden="true" style="animation-delay:${i*40}ms"><img src="a/p-${n}.webp" alt="" style="height:calc(${h}px*var(--k,1))"></button>`).join('')}
const cv=$('cv'),x=cv.getContext('2d'),app=$('app'),BW=$('bowls');let W,H,S,L,Rr,Y0,PT=[];
BW.innerHTML=T.map((t,i)=>`<button data-i="${i}"><img src="a/${t}.webp" alt="">${NAME[t]}</button>`).join('');const bowl=[...BW.children];let slot=[0,1,2];
const place=()=>bowl.forEach((b,i)=>b.style.transform=`translateX(${BW.clientWidth*(.025+slot[i]*.325)}px)`);
function size(){$('cnt').style.setProperty('--an',Math.atan(app.clientHeight*.1/app.clientWidth)*180/Math.PI+'deg');const d=Math.min(2,devicePixelRatio||1);W=app.clientWidth;H=app.clientHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);const sl=H<700?138:172;$('game').style.setProperty('--sl',sl+'px');$('game').style.setProperty('--k',H<700?.7:1);$('sky').style.setProperty('--sl',sl+'px');
  const top=sl+56,bot=H-BW.offsetHeight-26;S=Math.min((bot-top)/2.54,W*.47);const w=S*.866;L=(W-w)/2;Rr=L+w;Y0=bot-(bot-top-S*2.5)/2;PT=[];for(let k=0;k<6;k++)PT.push([k%2?Rr:L,Y0-k*S/2]);place()}
addEventListener('resize',()=>{if(on==='game')size();else if(on==='home')go('home')});

let g=null;const now=()=>Math.round(performance.now()-g.t0);
function path(c,p,r=4){c.beginPath();const n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.moveTo(...m(p[n-1],p[0]));for(let i=0;i<n;i++)c.arcTo(...p[i],...m(p[i],p[(i+1)%n]),r);c.closePath()}
const cen=p=>[(p[0][0]+p[1][0]+p[2][0])/3,(p[0][1]+p[1][1]+p[2][1])/3];
function dough(p,shade=0,line=.22){x.save();path(x,p);x.save();x.clip();x.drawImage(IM.dough,L-60,Y0-S*2.5-60,S*3.1,S*3.1);if(shade){x.fillStyle=`rgba(92,58,20,${shade})`;x.fillRect(-W,-H,W*3,H*3)}x.restore();x.lineWidth=1.4;x.strokeStyle=`rgba(120,82,36,${line})`;x.stroke();x.restore()}
function heap(type,at,sc=1){const im=IM[T[type]],r=S*.27*sc;x.save();x.shadowColor='#3a230b88';x.shadowBlur=9;x.shadowOffsetY=4;x.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,q=r*(1+.09*Math.sin(a*5+type)+.06*Math.sin(a*9));x.lineTo(at[0]+Math.cos(a)*q,at[1]+Math.sin(a)*q*.92)}x.closePath();x.fillStyle='#8a6a40';x.fill();x.shadowColor='transparent';x.clip();x.drawImage(im,85,85,328,328,at[0]-r*1.12,at[1]-r*1.12,r*2.24,r*2.24);x.restore()}

const SP={};function sprite(k,w,h,pad,f){const d=Math.min(2,devicePixelRatio||1),id=k+Math.round(w);if(SP[id])return SP[id];const c=document.createElement('canvas');c.width=(w+pad*2)*d;c.height=(h+pad*2)*d;const z=c.getContext('2d');z.scale(d,d);z.translate(pad,pad);f(z);return SP[id]={c,w:w+pad*2,h:h+pad*2,pad}}
const rawS=pw=>sprite('raw',pw,pw*.845,14,z=>{z.shadowColor='#000a';z.shadowBlur=14;z.shadowOffsetY=8;z.drawImage(IM.raw,0,0,pw,pw*.845)});
function draw(){const t=performance.now(),s=g.s,N=s.folds();x.clearRect(0,0,W,H);
  const pw=Math.min(70,L*.62);g.pile.slice(-16).forEach((p,i)=>{const rows=i>>1,k=Math.min(1,(t-p.at)/240),e=ease(k),tx=(i%2?W-L*.36:L*.36),ty=Y0-S*.1-rows*pw*.5,[cx,cy]=p.from,X=cx+(tx-cx)*e,Y=cy+(ty-cy)*e-Math.sin(k*Math.PI)*60,z=S*(1-e)+pw*e;x.save();x.translate(X,Y);x.rotate(-Math.PI/2*(1-e)+(i%2?.16:-.13)*e+(1-e)*e*5);if(IM.raw.complete&&IM.raw.width){const q=rawS(pw),e2=z/pw;x.scale(e2,e2);x.drawImage(q.c,-pw/2-q.pad,-pw*.5-q.pad,q.w,q.h)}x.restore()});
  if(g.miss){const k=(t-g.miss.at)/480;if(k<1){x.save();x.globalAlpha=1-k;x.translate(W/2,Y0-S*1.2+k*k*H*.5);x.rotate(k*.9);x.translate(-W/2,-(Y0-S*1.2));dough([PT[0],PT[2],PT[4],PT[5],PT[3],PT[1]],.45*k);x.restore()}else g.miss=null}
  if(!g.over&&t>=g.newAt){
  const inn=ease(Math.min(1,(t-g.newAt)/130));x.save();x.translate(0,(1-inn)*-H*.22);x.globalAlpha=inn;
  const st=s.step;let j=Math.max(0,st-1),p=0;
  if(g.fold){const k=Math.min(1,(t-g.fold.at)/75);if(k<1){p=g.fold.p+(1-g.fold.p)*k;j=g.fold.j}else g.fold=null}else if(g.back){const k=Math.min(1,(t-g.back.at)/140);p=g.back.p*(1-k);if(k>=1)g.back=null}
  if(!g.fold&&g.drag&&st)p=g.drag.p;
  const P=PT.slice(0,N+3),rest=P.slice(p>0?j+1:j),poly=[...rest.filter((_,i)=>i%2===0),...rest.filter((_,i)=>i%2).reverse()];
  x.save();x.translate(0,7);x.fillStyle='#0006';path(x,poly,7);x.fill();x.restore();dough(poly);
  x.save();x.setLineDash([5,6]);x.lineWidth=1.6;x.strokeStyle='rgba(120,82,36,.42)';for(let k=j;k<N;k++){x.beginPath();x.moveTo(...PT[k+1]);x.lineTo(...PT[k+2]);x.stroke()}x.restore();
  const tri=[PT[j],PT[j+1],PT[j+2]];
  if(p>0){const A=PT[j+1],B=PT[j+2],dx=B[0]-A[0],dy=B[1]-A[1],n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n,th=p*Math.PI,c=Math.cos(th),lift=Math.sin(th),a=ux*ux+c*uy*uy,b=ux*uy*(1-c),d=uy*uy+c*ux*ux;
    x.save();x.globalAlpha=.34*lift;x.fillStyle='#1c0f02';const q=c*.8;path(x,tri.map(P=>{const vx=P[0]-A[0],vy=P[1]-A[1],al=vx*ux+vy*uy,pe=-vx*uy+vy*ux;return[A[0]+ux*al-uy*pe*q+6*lift,A[1]+uy*al+ux*pe*q+12*lift]}));x.fill();x.restore();
    x.save();x.transform(a,b,b,d,A[0]-a*A[0]-b*A[1],A[1]-b*A[0]-d*A[1]);dough(tri,(c>0?.05:.1)+.22*lift,.4);if(j===0&&c>.02)heap(g.type,cen(tri));x.restore()
  }else if(j>0){x.save();x.shadowColor='#2b1804aa';x.shadowBlur=5+j*2;x.shadowOffsetY=2+j;x.fillStyle='#e3d0a4';path(x,tri);x.fill();x.restore();dough(tri,.03+j*.02,.5);const m=cen(tri);x.save();path(x,tri);x.clip();const gr=x.createRadialGradient(...m,2,...m,S*.42);gr.addColorStop(0,'#fff8');gr.addColorStop(1,'#fff0');x.fillStyle=gr;x.fillRect(0,0,W,H);x.restore()}
  else if(st===1)heap(g.type,cen(tri),1.5-.5*ease(Math.min(1,(t-g.fillAt)/110)));
  else{const m=cen(tri),q=calm?0:Math.sin(t/170)*3;x.save();x.setLineDash([6,7]);x.lineWidth=3;x.strokeStyle='#00808c';x.globalAlpha=.75*inn;x.beginPath();x.arc(m[0],m[1],S*.2+q,0,7);x.stroke();x.restore()}
  if(st&&!p&&!g.fold){const dir=st%2?1:-1,m=cen([PT[j+1],PT[j+2],PT[j+3]]),al=s.made<4?1:.6,mv=calm?0:((t/420)%1);x.save();x.translate(m[0]-dir*S*.06,m[1]);x.rotate(dir>0?-.52:.52);x.scale(dir,1);x.lineWidth=7;x.lineCap=x.lineJoin='round';for(let k=0;k<2;k++){x.globalAlpha=al*(1-Math.abs(mv-.5-(k-.5)*.4));x.strokeStyle='#0E1518';const X=(k*18-14)+mv*8;x.beginPath();x.moveTo(X-7,-14);x.lineTo(X+7,0);x.lineTo(X-7,14);x.stroke()}x.restore()}
  x.restore()}
  g.fx=g.fx.filter(f=>t-f.at<f.d);for(const f of g.fx){const k=(t-f.at)/f.d;if(k<0)continue;x.save();
    if(f.star){x.globalAlpha=1-k;const r=f.r*(1-k*.5);x.translate(f.x+f.vx*ease(k),f.y+f.vy*ease(k)+60*k*k);x.rotate(f.a+k*4);if(f.dust){x.fillStyle='#FFF6DF';x.beginPath();x.arc(0,0,r*.28,0,7);x.fill()}else x.drawImage(IM.star,-r/2,-r/2,r,r)}
    else{x.globalAlpha=k>.6?(1-k)/.4:1;x.translate(f.x,f.y-34*ease(k));const z=k<.12?.6+k*4:1.08-Math.min(.08,(k-.12)*.5);x.scale(z,z);x.direction='rtl';x.textAlign='center';x.font=`900 ${f.z}px Vz`;const w=x.measureText(f.t).width+26;x.transform(1,-.05,0,1,0,0);x.fillStyle=f.bg;x.fillRect(-w/2,-f.z*.95,w,f.z*1.45);x.fillStyle=f.c;x.fillText(f.t,0,f.z*.12)}x.restore()}}
const say=(t,bg='#1ECAD3',c='#0E1518',z=24,y=Y0-S*2.1)=>{g.fx=g.fx.filter(f=>f.star||f.y!==y);g.fx.push({t,bg,c,z,x:W/2,y,at:performance.now(),d:900})};
const burst=(n,cx,cy,big)=>{if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*6.3,v=(big?90:50)+Math.random()*(big?150:80);g.fx.push({star:1,dust:i%3>0,x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a,r:12+Math.random()*16,at:performance.now(),d:520})}};
const shake=()=>{if(calm)return;const e=$('game').classList;e.remove('sk');void $('game').offsetWidth;e.add('sk')};

function hud(){const s=g.s,t=now();s.pass(t);
  if(g.lv!==s.lvl){g.lv=s.lvl;faster()}
  if(s.clock!==null&&!g.ran){g.ran=true;$('clk').classList.add('run')}
  const ms=s.left(t),n=Math.ceil(ms/1000),q=ms/G.total,hot=n<=10&&s.clock!==null,b=$('tb');b.style.transform=`scaleX(${q})`;
  if(g.sec!==n){g.sec=n;$('cs').textContent=n;const c=hot?'h':n<=20?'w':'';b.className=c;$('clk').classList.toggle('h',hot);if(hot){const e=$('clk');e.classList.remove('tk');void e.offsetWidth;e.classList.add('tk')}
    if(n<=5&&n>0&&s.clock!==null){const e=$('big');e.textContent=n;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}}
  $('heat').style.opacity=hot&&!s.over?.25+.5*(1-ms/1e4):0;snd.danger(s.over||!hot?0:Math.max(.01,ms/1e4*.37))}
// سرعة جديدة: رف جديد ومساعدة جديدة
function faster(){const s=g.s,l=$('lvl');snd.up(s.lvl);shelf();$('sc').parentNode.classList.toggle('x2',s.last());
  l.innerHTML=s.last()?'آخر 10 ثواني، النقاط ×2':`${['','أسرع!','زدنا السرعة','لا توقف!','وش هالسرعة!'][s.lvl]}`;l.classList.remove('go');void l.offsetWidth;l.classList.add('go');burst(18,W/2,H*.3,1);
  if(s.shuffles!==g.sh){g.sh=s.shuffles;const o=slot.join();do slot=slot.map(v=>[v,Math.random()]).sort((a,b)=>a[1]-b[1]).map(v=>v[0]);while(slot.join()===o);place()}
  glow()}
const glow=()=>{for(const b of $('sill').children)b.classList.toggle('pop',b.dataset.b===g.hero&&(g.s.help!=='vimto'||g.s.gift>0))};
function order(){const s=g.s,n=T[s.need];$('on').textContent=NAME[n];if(g.need!==n){g.need=n;$('oi').src=`a/${n}.webp`}const o=$('ord').classList;o.remove('new');void $('ord').offsetWidth;o.add('new');$('sc').textContent=s.score;
  bowl.forEach((b,i)=>b.classList.toggle('hint',s.made<5&&s.step===0&&i===s.need));glow()}
function tip(){const s=g.s;if(s.made>1)return;g.fx=g.fx.filter(f=>f.star);say(s.step?(s.step%2?'اسحب يمين':'اسحب يسار'):`اضغط على ${s.need===1?'ال':'ال'}${NAME[T[s.need]]}`,'#0E1518','#fff',24);g.fx.at(-1).d=6e3}

function fill(i){if(!g?.live||g.over)return;const t=now(),s=g.s;if(t<s.lock||s.step||s.over)return;const r=s.act(t,'f',i);g.ev.push([t,'f',i]);
  if(r==='fill'){g.type=i;g.fillAt=performance.now();snd.fill();bowl.forEach(b=>b.classList.remove('hint'));tip()}
  else{const b=bowl[i];b.classList.remove('bad');void b.offsetWidth;b.classList.add('bad');snd.bad();say(`الطلب ${NAME[T[s.need]]}`,'#CD364C','#fff',26);navigator.vibrate?.(60)}}
bowl.forEach((b,i)=>b.addEventListener('pointerdown',e=>{if(e.isTrusted){e.preventDefault();e.stopPropagation();hudSafe();fill(i)}}));
const hudSafe=()=>{if(g?.live&&!g.over)hud()};


function swipe(dir,d,dx,dy,p){hudSafe();const t=now(),s=g.s;if(t<s.lock||s.over||!s.step)return false;if(g.ev.length&&t-g.ev.at(-1)[0]<36)return false;
  const j=s.step-1,N=s.folds(),r=s.act(t,'s',dir);if(r!=='fold'&&r!=='done')return false;g.ev.push([t,'s',dir,Math.max(8,Math.round(d)),Math.round(dx),Math.round(dy)]);const n=performance.now();
  if(r==='fold'){snd.fold(j);g.fold={at:n,p,j};tip();return true}
  const m=cen([PT[N],PT[N+1],PT[N+2]]);g.pile.push({from:m,at:n});g.fold=null;g.newAt=n+60;burst(s.quick?16:7,...m,s.quick);snd.done(s.combo,s.quick);navigator.vibrate?.(12);const h=$('hs').classList;h.remove('up');void $('hs').offsetWidth;h.add('up');
  if(s.made===1)say('بدأ الوقت!','#EFB814','#0E1518',34);
  else say(s.quick?`لفة نينجا \u200E+${s.plus}`:`\u200E+${s.plus}`,s.quick?'#EFB814':'#1ECAD3','#0E1518',s.quick?27:24);
  order();tip();return true}
const gm=$('game');
gm.addEventListener('pointerdown',e=>{if(!g?.live||g.over||!e.isTrusted||e.target.closest('button'))return;e.preventDefault();try{gm.setPointerCapture(e.pointerId)}catch{}g.drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),p:0}});
gm.addEventListener('pointermove',e=>{const d=g?.drag;if(!d||d.id!==e.pointerId||!g.live||g.over||!e.isTrusted)return;const s=g.s,X=e.clientX,Y=e.clientY,re=()=>{d.x=X;d.y=Y;d.t=performance.now();d.p=0};if(!s.step||now()<s.lock)return re();
  const dir=s.step%2?1:-1;if((X-d.x)*dir<0)return re(); // الاتجاه الثاني ما ينحسب غلط، بس ما يلف
  const need=Math.min(58,S*.34),mv=(X-d.x)*dir;d.p=Math.max(0,Math.min(.92,mv/need*.7));if(mv>=need&&swipe(dir,performance.now()-d.t,X-d.x,Y-d.y,d.p))re()});
const up=e=>{const d=g?.drag;if(d&&d.id===e.pointerId){if(d.p>.02)g.back={at:performance.now(),p:d.p};g.drag=null}};gm.addEventListener('pointerup',up);gm.addEventListener('pointercancel',up);

function loop(){if(!g||g.dead)return;if(g.live&&!g.over){window.TK?.tick();hud();if(g.s.over)finish()}if(on==='game'){draw();requestAnimationFrame(loop)}}
let busy=false;async function begin(train){if(busy)return;busy=true;try{await begin2(train)}finally{busy=false}}
async function begin2(train){snd.wake();let r;const B=document.querySelector('.scr.on #play,.scr.on #again,.scr.on #jf button'),tx=B?.innerHTML;if(B&&!train&&LIVE){B.disabled=true;B.textContent='لحظة…'}const un=()=>{if(B){B.disabled=false;B.innerHTML=tx}};try{if(!train&&LIVE){const a=(nowS()-T0)%864e5;if(a>=0&&a<45e3)await wait(Math.random()*3500)}r=train?{seed:Math.floor(Math.random()*2**31)}:await api('start',{})}catch(e){un();if(e.known)me=await api('me');if(e.known&&on!=='join'){go('home');if(!$('play').disabled){$('hn').hidden=false;$('hn').textContent=e.message;hnT=Date.now()+6000}}else if(on==='home'){$('hn').hidden=false;$('hn').textContent=e.message;hnT=Date.now()+6000}else if(on==='res')$('rn').textContent=e.message;else $('jerr').textContent=e.message;return}un();if(!train)me.left=r.left;busy=false;
  if(g)g.dead=true;const q=g={s:R.create(r.seed),round:r.round,seed:r.seed,train,ev:[],pile:[],fx:[],t0:performance.now()+1e6,newAt:performance.now(),sh:0,lv:0,sec:0,live:false,seen:[],got:[],hero:null,rnd:R.rng(Math.floor(Math.random()*2**31))};slot=[0,1,2];$('pz').hidden=true;go('game');size();shelf();order();$('cs').textContent=G.total/1000;$('clk').className='chip';$('sc').parentNode.classList.remove('x2');$('big').classList.remove('go');$('tb').style.transform='';$('tb').className='';$('heat').style.opacity=0;loop();
  snd.hush();for(let i=0;i<40&&snd.c&&!snd.ready();i++)await wait(50);const c=$('cnt'),T=[...c.querySelectorAll('b')],ok=()=>g===q&&!q.dead,re=()=>{c.className='';void c.offsetWidth};c.hidden=false;
  for(const n of['1','2','3']){re();T.forEach(e=>e.textContent=n);c.classList.add('in');if(n==='3')c.classList.add('last');snd.count(+n);await wait(n==='3'?420:620);if(!ok()){c.hidden=true;return}}
  // السيف مرة وحدة: يقطع الـ3 والشاشة معها، وتبدأ اللعبة
  snd.slash();navigator.vibrate?.(40);c.classList.add('cut');await wait(260);if(!ok()){c.hidden=true;return}c.classList.add('open');await wait(330);c.hidden=true;if(!ok())return;q.t0=performance.now();q.live=true;window.TK?.round();snd.start();tip();say('يلا!','#1ECAD3','#0E1518',60,Y0-S*1.1);g.fx.at(-1).d=700}
$('quit').onclick=()=>{if(g)$('pz').hidden=false};$('stay').onclick=()=>$('pz').hidden=true;const mu=()=>$('mus').textContent=snd.music?'وقّف الموسيقى':'شغّل الموسيقى';mu();$('mus').onclick=()=>{snd.music=!snd.music;ls.set('music',snd.music);if(snd.music&&g?.live){snd.start();snd.level(g.s.lvl)}else snd.stop();mu()};$('leave').onclick=()=>{g.dead=true;$('pz').hidden=true;$('cnt').hidden=true;snd.hush();go('home')};

async function finish(){const q=g,s=q.s;q.over=true;q.live=false;window.TK?.end();snd.end();snd.slash(.6);$('pz').hidden=true;$('heat').style.opacity=0;g.fx=[];say('انتهى الوقت!','#CD364C','#fff',44,Y0-S*1.2);navigator.vibrate?.(160);await wait(1000);if(g!==q||q.dead)return;let r={score:s.score,status:'train'};go('res');result(q,null);
  if(!q.train){const body={round:q.round,events:q.ev,end:Math.ceil(s.end)};for(let i=0;i<4;i++){try{r=await api('finish',body);break}catch(e){if(e.known){r={score:s.score,status:'err',msg:e.message};break}r={score:s.score,status:'net'};if(i<3)await wait(1200*(i+1))}}if(r.status==='net')window.TK?.net('save');if(r.total!==undefined)Object.assign(me,{left:r.left,today:r.today,total:r.total})}if(g===q)result(q,r)}

/* ---------- النتيجة: السفرة ---------- */
const HT=Object.fromEntries(GOODS.map(v=>[v[0],v[1]*1.4]));let last=null;
function result(q,r){const s=q.s;$('r1').textContent=s.quicks;$('r2').textContent=s.made;$('r3').textContent=sec(s.avg());$('rl').textContent=few(s.score)+(s.score>s.made?`: ${s.made} سمبوسة + ${s.score-s.made} زيادة`:'');
  $('pc').hidden=!r||r.status==='train'||r.status==='err';
  const rn=$('rn');if(!r){rn.textContent=q.train?'':'نحفظ نتيجتك…';tray(s,q);return}last={n:r.score,s,q};const ok=r.status==='ok'||r.status==='hold';
  rn.textContent=r.status==='train'?'هذي تدريب وما تنحسب، ادخل بحسابك عشان تنافس':r.status==='net'?'انقطع النت، خلك في الصفحة واضغط «أرسلها مرة ثانية»':r.status==='err'?r.msg:r.status==='hold'?'وصلت نتيجتك، ونراجعها قبل ما تظهر في الترتيب':`${r.score>=r.today?'هذي أفضل نتيجة لك اليوم':'أفضل نتيجة لك اليوم '+r.today}، ومجموع أسبوعك ${r.total}`;
  const no=me.handle&&me.left<1;$('again').textContent=q.train&&!me.handle?'ادخل المنافسة':no?'خلصت جولات اليوم، شوف الترتيب':LIVE?`جولة ثانية (باقي ${me.left})`:'جولة ثانية';$('again').onclick=()=>no?board():me.handle?begin(false):go('join');
  $('pc').textContent=ok?'شارك نتيجتك':'أرسلها مرة ثانية';$('cp').textContent='انسخ النص';const txt=`لفيت ${s.made} سمبوسة في 60 ثانية وجبت ${r.score} ${few(r.score)}، مين أسرع مني؟\n@${C.account} ${C.tag}${C.url?'\n'+C.url:''}`;
  $('pc').onclick=async()=>{if(ok)return share();rn.textContent='نرسلها…';try{const z=await api('finish',{round:q.round,events:q.ev,end:Math.ceil(s.end)});Object.assign(me,{left:z.left,today:z.today,total:z.total});result(q,z)}catch(e){result(q,{score:s.score,status:e.known?'err':'net',msg:e.message})}};
  $('cp').onclick=async()=>{
    try{await navigator.clipboard.writeText(txt)}catch{const a=document.createElement('textarea');a.value=txt;document.body.append(a);a.select();document.execCommand('copy');a.remove()}$('cp').textContent='انتسخ، نزّله في المنشن'};
  TXT=txt;tw()}
// الزر يفتح الرد على بوست اليوم، وإذا الرابط ما انحط للحين يفتح تغريدة جاهزة فيها المنشن والهاشتاق
let TXT='';const tw=()=>{const id=C.post.match(/status\/(\d+)/)?.[1];$('tw').href='https://x.com/intent/post?'+(id?`in_reply_to=${id}&`:'')+'text='+encodeURIComponent(TXT)};
function layout(n,w,h){let b=null;for(let c=2;c<15;c++){const z=Math.min(w/(c*.56+.5),150),rows=Math.ceil(n/c),rh=z*.62;if(rows*rh+z*.3<=h&&(!b||z>b.z))b={c,z,rh,rows}}b=b||{c:14,z:w/8.4,rh:h/Math.ceil(n/14),rows:Math.ceil(n/14)};const a=[];for(let i=0;i<n;i++){const r=Math.floor(i/b.c),k=i%b.c,inr=Math.min(b.c,n-r*b.c);a.push({x:w/2+(k-(inr-1)/2)*b.z*.56,y:(h-(b.rows*b.rh+b.z*.24))/2+r*b.rh+b.z*.42,f:k%2,z:b.z})}return a}
function pal(c,a,fr,i,k){c.save();c.translate(a.x,a.y-(1-k)*220);c.rotate((a.f?Math.PI:0)+((i*37%13)-6)*.012);c.globalAlpha=Math.min(1,k*2);c.shadowColor='#000a';c.shadowBlur=10;c.shadowOffsetY=6;const z=a.z*.96;c.drawImage(fr>=1?IM.fried:IM.raw,-z/2,-z*.42,z,z*.845);c.shadowColor='transparent';if(fr>0&&fr<1){c.globalAlpha=fr;c.drawImage(IM.fried,-z/2,-z*.42,z,z*.845)}c.restore()}
// الأغراض ورا الصينية: اللي ساعدوك أول، وكل سرعة تزيد غرضين
function goods(z,q,w,base,sc,t){const all=[...q.got,...q.seen.filter(n=>!q.got.includes(n))].slice(0,Math.min(12,3+q.s.lvl*2)).sort((a,b)=>HT[b]-HT[a]),two=all.length>5,cut=two?Math.ceil(all.length/2):0,rows=two?[all.slice(0,cut),all.slice(cut)]:[all];
  rows.forEach((a,ri)=>{const back=two&&ri===0,y=base-(back?40*sc:0);let m=sc*(back?1:.94),sum=a.reduce((p,n)=>p+HT[n]*ratio(n),0)*m;const f=Math.min(1,(w-26*sc)/(sum+a.length*4*sc));m*=f;sum*=f;const gap=Math.min(16*sc,(w-20*sc-sum)/Math.max(1,a.length));let X=w/2-(sum+gap*(a.length-1))/2;
    a.forEach((n,i)=>{const k=ease(Math.max(0,Math.min(1,(t-200-(i+ri*cut)*90)/300))),h=HT[n]*m,v=h*ratio(n);if(k){z.save();z.globalAlpha=k;z.shadowColor='#000a';z.shadowBlur=12;z.shadowOffsetY=5;z.drawImage(IM['p-'+n],X,y-h-(1-k)*50,v,h);z.restore()}X+=v+gap})})}
function plate(z,px,py,w,h){z.save();z.shadowColor='#000c';z.shadowBlur=26;z.shadowOffsetY=12;let gr=z.createLinearGradient(0,py,w,py+h);gr.addColorStop(0,'#8d9aa0');gr.addColorStop(.45,'#d3dadd');gr.addColorStop(1,'#77858c');z.fillStyle=gr;z.beginPath();z.roundRect(px,py,w,h,26);z.fill();z.restore();gr=z.createLinearGradient(0,py+h,w,py);gr.addColorStop(0,'#3a464c');gr.addColorStop(1,'#566269');z.fillStyle=gr;z.beginPath();z.roundRect(px+8,py+8,w-16,h-16,20);z.fill()}
function table(z,w,h,y){const gr=z.createLinearGradient(0,y,0,h);gr.addColorStop(0,'#0b3c52');gr.addColorStop(.12,'#07303f');gr.addColorStop(1,'#01222E');z.fillStyle=gr;z.fillRect(0,y,w,h-y);z.fillStyle='#EFB814';z.fillRect(0,y,w,2)}
function tray(s,q){const c=$('tray'),d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;c.width=w*d;c.height=h*d;const z=c.getContext('2d');z.setTransform(d,0,0,d,0,0);
  const n=s.made,t0=performance.now(),dr=Math.min(1000,n*50);let fr=0;(function f(){if(on!=='res'||g!==q)return;const t=performance.now()-t0,sh=$('res').querySelector('.sheet').offsetTop,st=$('res').querySelector('.strip'),sb=st.offsetTop+st.offsetHeight,sc=Math.max(.55,Math.min(1,(sh-sb)/330)),base=sb+10+(s.lvl?150:112)*sc,top=base-8*sc,bot=sh-14,a=layout(Math.max(n,1),w-56,bot-top-28).slice(0,n);z.clearRect(0,0,w,h);table(z,w,h,base-(s.lvl?62:34)*sc);goods(z,q,w,base,sc,calm?9e3:t);plate(z,14,top,w-28,bot-top);
    z.save();z.translate(28,top+14);const fk=Math.max(0,(t-dr-250)/800);if(fk>0&&!fr){fr=1;n&&snd.fry(1.3)}a.forEach((p,i)=>{const k=calm?1:ease(Math.max(0,Math.min(1,(t-i*dr/Math.max(1,n))/220)));if(k)pal(z,p,calm?1:Math.max(0,Math.min(1,fk*1.6-(p.x/w)*.6)),i,k)});z.restore();$('rs').textContent=Math.round(s.score*Math.min(1,t/Math.max(300,dr)));if(t<dr+2600)requestAnimationFrame(f)})()}
const share=()=>{try{const c=document.createElement('canvas');c.width=1080;c.height=1350;const z=c.getContext('2d'),{n,s,q}=last;z.fillStyle='#02222d';z.fillRect(0,0,1080,1350);z.drawImage(IM.sky,160,0,1080,1000,0,-130,1080,1000);const lw=290,lh=lw*IM['logo-b'].height/IM['logo-b'].width;z.drawImage(IM['logo-b'],395,54,lw,lh);z.direction='rtl';z.textAlign='center';
  z.save();z.transform(1,-.06,0,1,0,32);z.fillStyle='#1ECAD3';z.fillRect(250,190,580,270);z.fillStyle='#0E1518';z.font='700 230px Pop';z.fillText(String(n),540,408);z.fillStyle='#094661';z.fillRect(230,446,620,100);z.fillStyle='#fff';z.font='900 50px Vz';z.fillText(`${few(n)} في 60 ثانية`,540,512);z.restore();
  table(z,1080,1350,690);goods(z,q,1080,812,2,9e3);plate(z,50,780,980,420);const m=Math.min(s.made,70);z.save();z.translate(80,805);layout(m||1,920,370).slice(0,m).forEach((p,i)=>pal(z,p,1,i,1));z.restore();
  z.fillStyle='#fff';z.font='900 42px Vz';z.fillText('لفّها صح  \u2066@'+me.handle+'\u2069',540,1262);z.fillStyle='#EFB814';z.font='900 36px Vz';z.fillText(C.tag,540,1318);$('pic').querySelector('img').src=c.toDataURL('image/jpeg',.9);$('pic').hidden=false;if(LIVE)api('board').then(tw,()=>{})}catch{$('pc').textContent='ما ضبطت الصورة'}};$('px').onclick=()=>$('pic').hidden=true;

/* ---------- الترتيب ---------- */
let tab='day';$('bD').onclick=()=>{tab='day';board()};$('bW').onclick=()=>{tab='week';board()};
async function board(){go('board');const k=tab,ol=$('rows');ol.textContent='';$('bD').classList.toggle('on',k==='day');$('bW').classList.toggle('on',k==='week');$('bn').textContent=k==='day'?'أفضل نتيجة لكل لاعب اليوم':'مجموع نتايج الأسبوع كامل';
  try{const b=(await api('board'))[k];if(on!=='board'||tab!==k)return;b.rows.forEach((r,i)=>{const li=document.createElement('li');li.className=r.me?'me':'';for(const[c,t]of[['r',r.n||i+1],['h','@'+r.h],['v',r.a?sec(r.a)+' ث':''],['s',r.s]]){const e=document.createElement('span');e.className=c;e.textContent=t;if(c==='s'){const u=document.createElement('small');u.textContent=r.s>2&&r.s<11?'نقاط':'نقطة';e.append(u)}li.append(e)}ol.append(li)});if(!b.rows.length)$('bn').textContent='ما فيه نتايج للحين، كن أول واحد'}catch{$('bn').textContent='ما قدرنا نجيب الترتيب، حاول بعد شوي'}}

/* ---------- الواجهة ---------- */
$('hero').innerHTML=[['p-puck',1,18,21],['p-mozz',76,20,23],['p-dajaj',19,15,33,-3],['p-lahm',48,11,31,3],['fried',3,39,26,-10],['fried',71,39,26,11],['fried',23,35,28,5],['fried',49,35,28,-6],['p-switz',8,54,84,-2]].map(([n,l,t,w,r=0])=>`<img src="a/${n}.webp" alt="" style="left:${l}%;top:${t}%;width:${w}%;transform:rotate(${r}deg)">`).join('');
document.addEventListener('contextmenu',e=>{if(!e.target.closest('#pic'))e.preventDefault()});document.addEventListener('visibilitychange',()=>{if(document.hidden)snd.c?.suspend();else snd.wake()});
(LIVE&&ls.get('wait')?api('finish',ls.get('wait')).catch(()=>{}):Promise.resolve());api('me').then(m=>{me=m;if(m.handle)$('hx').value=m.handle}).catch(()=>{}).finally(()=>on==='home'&&go('home'));document.fonts?.load('900 24px Vz','لف');document.fonts?.load('700 24px Pop','1');
if(!LIVE){window.__laffa=()=>g;window.__snd=snd}
if(LIVE){setInterval(()=>{if(on==='home'&&!document.hidden)ready()},1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on==='home')ready()});
(async()=>{try{const a=Date.now(),q=await fetch('config.js?t='+a,{method:'HEAD',cache:'no-store'}),b=Date.now(),v=Date.parse(q.headers.get('date'));if(v&&b-a<4000){const o=v+500-(a+b)/2;if(Math.abs(o)>20000){OFF=o;ready()}}}catch{}})()}
}
