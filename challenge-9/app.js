/* تحدي الساعة 9: واجهة اللاعب. الأسئلة والوقت والنتائج تجي من السيرفر، وما فيه أجوبة هنا */
{
const ACCOUNT='Ninjaappksa',TAG='#نينجا_عند_الباب',LIMIT=20000;
const G={g:{n:'البقالة',c:'var(--g)'},b:{n:'البيوتي',c:'var(--b)',on:'#fff'},f:{n:'المطاعم',c:'var(--f)'},p:{n:'الصيدلية',c:'var(--p)'}};
const T={w:{n:'البنات',t:'يخلصونها وهم يسولفون',c:'var(--pu);--on:#fff'},m:{n:'العيال',t:'يقولون سهلة قبل لا تبدأ',c:'var(--barq)'}};
const PR=[['g','علبة زرقاء، تفتحها وتفور. وش هي؟','بيبسي','لبن','شاي','موية'],['b','وش اللي يلوّن الشفايف؟','روج','ماسكرا','آيلاينر','بلشر'],['f','أصابع ذهبية مقرمشة تغمسها في الكاتشب. وش هي؟','بطاطس مقلية','ورق عنب','سوشي','فتوش'],['p','ما فيه موية وصابون. وش تنظف فيه يدينك؟','معقم يدين','واقي شمس','مرطب شفايف','معجون أسنان'],['g','تعصرها على السمك وتغمض عيونك من الحموضة. وش هي؟','ليمونة','تفاحة','موزة','تمرة']];
const AR={"08": 0.765, "11": 0.735, "12": 0.36, "13": 0.6, "14": 0.875, "22": 0.42, "28": 1.394, "29": 0.92, "30": 0.775, "32": 0.425, "34": 0.99, "35": 0.935, "36": 0.99, "37": 0.58, "38": 0.5, "41": 0.99, "42": 0.4, "43": 0.39, "mac": 1.133, "04": 0.793};
const SETS=[
 [['11',50,37,44,-3],['22',46,32,50,-8],['12',45,54,49,8],['34',36,74,9],['30',29,66,1],['32',26,88,1]],
 [['13',46,46,48,6],['12',50,36,48,-5],['22',44,54,47,9],['36',34,73,9],['29',31,66,0],['42',28,88,1]],
 [['08',46,36,48,-4],['14',34,40,60,5],['43',46,53,49,7],['35',38,74,9],['41',30,64,1],['38',27,88,0]]];

const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('t9_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('t9_'+k,JSON.stringify(v))}catch{}}};
let mute=ls.get('mute',false),S0=null,skew=0,tab='day',mode='real',run=null,last=null,B=null;
const now=()=>Date.now()+skew,sec=ms=>(ms/1000).toFixed(1),few=(n,a,b)=>n%100>2&&n%100<11?b:a,pl=n=>`${n} ${few(n,'لاعب','لاعبين')}`,pt=n=>`${n} ${few(n,'نقطة','نقاط')}`;
const scene=n=>{const S=SETS[(Math.max(0,n)%3)],im=([n,h,x,b,t],z)=>`<img src="a/${n}.webp" alt="" style="height:${h}%;left:${x}%;bottom:${b}%;z-index:${z}${t?`;transform:rotate(${t}deg)`:''}">`,sh=(x,w,b,z)=>`<u style="left:${x}%;width:${w}%;bottom:${b-2}%;z-index:${z}"></u>`;
$('stage').innerHTML=S.slice(0,3).map((p,k)=>im(p,3-k)).join('')+sh(24,52,8,3)+'<img src="a/04.webp" alt="كيس نينجا" style="height:80%;left:25.500%;bottom:8%;z-index:4">'+S.slice(3).map((p,k)=>sh(p[2],p[1]*AR[p[0]]/1.3,p[3],5)+im(p,5+k)).join('')+'<img src="a/mac.webp" alt="وجبة بيق ماك من ماكدونالدز" style="height:42%;left:-4%;bottom:0;z-index:8">'};
let ac;const beep=(f,t=.09,ty='square',w=0)=>{if(mute)return;try{ac??=new AudioContext();const o=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime+w;o.type=ty;o.frequency.value=f;v.gain.setValueAtTime(.07,s);v.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(v).connect(ac.destination);o.start(s);o.stop(s+t)}catch{}};
const drawSnd=()=>{$('wav').style.display=mute?'none':'';$('snd').setAttribute('aria-pressed',mute);$('snd').setAttribute('aria-label',mute?'شغّل الصوت':'اكتم الصوت')};

$('snd').onclick=()=>{mute=!mute;ls.set('mute',mute);drawSnd();beep(700)};
class Err extends Error{constructor(c,s){super(c);this.code=c;this.status=s}}
/* الأسئلة والتصحيح والوقت عند السكربت، والصفحة تعرض بس */
const API='https://script.google.com/macros/s/AKfycbysU-dDOR4sn5V0NZqA9mjHYFz_3FtDcb5e5NqT7InM0qpa6Kn8MiY_RvEpwTSIZPA/exec',START='2026-12-27',DAYS=7,T0=Date.parse(START+'T00:00:00Z')+648e5,DY=864e5;
const DEV=(v=>/^d[a-f0-9]{24}$/.test(v)?v:(v='d'+[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join(''),ls.set('dev',v),v))(ls.get('dev','')),UA=navigator.userAgent;
const KIND=/iPhone|iPod/.test(UA)?'iPhone':/iPad/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1?'iPad':/Android/.test(UA)?'Android':'Computer';
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
async function net(o){let d;try{const r=await fetch(API,{method:'POST',body:JSON.stringify({...o,id:DEV}),signal:AbortSignal.timeout(25000)});d=await r.json()}catch{throw new Err('net',0)}if(d.err)throw new Err(d.err,d.err==='busy'?503:400);return d}
const Z=()=>ls.get('g',{me:null,days:{},post:''}),put=g=>ls.set('g',g),dayNow=()=>Math.floor((now()-T0)/DY)+1;
let prep=null;
function begin(){const g=Z(),d=dayNow(),x=g.days[d];if(x?.q)return Promise.resolve();return prep??=(async()=>{for(let k=0;;k++)try{const r=await net({a:'start',x:g.me.x,team:g.me.team,dev:KIND}),z=Z();skew=r.now-Date.now();z.me.team=r.team;z.post=r.post||z.post;z.days[r.day]={q:r.q,i:0,c:0,ms:0,marks:[],p:[],t:[],at:0};put(z);if(S0){S0.me=z.me;S0.post=z.post}off(false);return}catch(e){if(e.status===400)throw e;off(true);await wait(600+Math.random()*1500*(k+1))}})().finally(()=>prep=null)}
let sending=false;
async function send(){if(sending)return;sending=true;try{for(let k=0;k<40;k++){const g=Z(),d=Object.keys(g.days).find(n=>g.days[n].out);if(!d)break;const x=g.days[d];try{const r=await net({a:'finish',x:g.me.x,day:+d,p:x.p,ms:x.t}),z=Z();z.days[d]={done:{c:r.c,ms:r.ms}};z.post=r.post||z.post;put(z);if(S0){S0.post=z.post;if(S0.done&&+d===dayNow()){S0.done.c=r.c;S0.done.ms=r.ms}}net({a:'board',x:g.me.x}).then(seen).catch(()=>{})}catch(e){if(e.status===400){const z=Z();delete z.days[d].out;put(z);break}await wait(1500+Math.random()*2500*Math.min(6,k+1))}}}finally{sending=false}}
function seen(b){B=b;const g=Z();if(b.post&&b.post!==g.post){g.post=b.post;put(g);if(S0)S0.post=b.post}const m=b.day.find(p=>p.me);if(m&&S0?.done){S0.done.rank=m.r;S0.done.c=m.c;S0.done.ms=m.ms;if(last&&!last.trial&&$('res').classList.contains('on')){$('rr').textContent='#'+m.r;$('rm').textContent=sec(m.ms)+' ث'}}if($('board').classList.contains('on'))draw()}
async function call(path,body){
  const g=Z(),d=dayNow(),open=d>=1&&d<=DAYS,x=g.days[d];
  if(path==='state')return{now:now(),open,next:d<1?T0:d<DAYS?T0+d*DY:null,paused:false,test:false,idx:d-1,me:g.me,admin:false,going:!!x?.q&&!x.done,yest:g.days[d-1]?.done?.c??null,played:Object.values(g.days).filter(v=>v.done).length,post:g.post,done:x?.done?{rank:null,won:false,live:true,...x.done}:undefined};
  if(path==='register'){g.me={x:body.x,team:g.me?.team&&Object.keys(g.days).length?g.me.team:body.team};put(g);return{me:g.me}}
  if(path==='next'){if(x?.done)throw new Err('done',409);await begin();const z=Z(),y=z.days[dayNow()];if(!y?.q)throw new Err('closed',409);if(!y.at){y.at=now();put(z)}const q=y.q[y.i];
    return{i:y.i,n:5,s:q.s,q:q.q,opts:q.o,spent:y.ms,elapsed:Math.max(0,now()-y.at),marks:y.marks}}
  if(path==='answer'){const n=Object.keys(g.days).find(k=>g.days[k].q&&!g.days[k].done),y=g.days[n];if(!y||y.i!==body.i)throw new Err('state',409);const q=y.q[y.i],t=Math.max(1,now()-y.at),late=t>LIMIT+300,v=late||body.pick===null?null:q.o[body.pick],ok=v!==null&&hash(DEV+y.i+v)===q.h,ms=late||v===null?LIMIT:Math.min(LIMIT-1,Math.round(t));
    y.p.push(v);y.t.push(ms);y.ms+=ms;y.c+=ok?1:0;y.marks.push(ok);y.i++;y.at=0;const end=y.i>=5;if(end){y.done={c:y.c,ms:y.ms};y.out=1;delete y.q}put(g);if(end)send();return{ok,late,spent:y.ms,end,done:end?{...y.done,rank:null,won:false,live:true}:undefined}}
  if(path==='board'){send();const b=await net({a:'board',x:g.me?.x||''});seen(b);return b}
  throw new Err('net',404)}
const off=v=>$('off').hidden=!v;
async function load(){const t=Date.now(),s=await call('state');skew=s.now-(t+Date.now())/2;S0=s;off(false);return s}
const go=id=>{document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));scrollTo(0,0);if(id==='home')home();if(id==='board')board()};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>{go('home');load().then(()=>$('home').classList.contains('on')&&home()).catch(()=>{})});

function home(){
  const s=S0;if(!s)return;const d=s.done,op=s.open&&!d,n=s.next;
  $('me').hidden=!s.me;if(s.me){$('me').style.setProperty('--c',s.me.team==='w'?'var(--pu)':'var(--barq)');$('meX').textContent='@'+s.me.x;$('meG').textContent='فريق '+T[s.me.team].n}
  $('how').hidden=!!s.me||!op&&!n;$('home').classList.toggle('new',!$('how').hidden);$('toT').hidden=!s.admin;$('go').hidden=false;
  if(s.paused){$('msg').textContent='التحدي موقف شوي، ونرجع قريب.';$('go').hidden=true}
  else if(op){$('msg').textContent='تحدي اليوم مفتوح لين 8:59 مساءً. الأصح والأسرع يدخل فرصة السحب والفوز.';$('go').textContent=s.going?'كمّل التحدي':'ادخل التحدي'}
  else if(n){$('msg').textContent=d?`جاوبت ${d.c} من 5 اليوم. التحدي الجاي بعد:`:!s.me||s.idx<1?'التحدي الجاي يبدأ بعد:':s.yest!==null?`جاوبت ${s.yest} من 5 أمس. إذا ما نزّلت نتيجتك في المنشن، معك لين يبدأ التحدي الجاي:`:'فاتك تحدي أمس، والجاي لك. يفتح بعد:';if(d)$('go').textContent='شوف نتيجتك';else if(s.yestDone)$('go').textContent='نزّل نتيجة أمس';else if(s.me)$('go').hidden=true;else $('go').textContent='سجّل من الحين'}
  else if(d&&s.open&&false){}
  else{const c=s.played;$('msg').textContent=(d?`جاوبت ${d.c} من 5 اليوم، وهذا آخر تحدي. `:'خلص التحدي! ')+(c?`لعبت ${c===1?'يوم واحد':c===2?'يومين':few(c,c+' يوم',c+' أيام')}، وفايزين الأسبوع نعلنهم في X.`:'فايزين الأسبوع نعلنهم في X، وتابعنا عشان ما يفوتك الجاي.');$('go').hidden=!d;if(d)$('go').textContent='شوف نتيجتك'}
  $('fx').hidden=op||!!n||s.paused||!!d;$('try').hidden=!n&&!op;$('cd').hidden=op||!n||s.paused;tick()}
let was=0;
function tick(){if(S0&&!S0.open&&S0.next&&now()>=S0.next&&$('home').classList.contains('on')&&$('cd').hidden){load().then(home);return}if(!S0||!$('home').classList.contains('on')||$('cd').hidden)return;const s=Math.max(0,Math.ceil((S0.next-now())/1000));
  if(s===0&&Date.now()-was>3000){was=Date.now();load().then(home).catch(()=>{})}
  if(!$('cd').children.length)$('cd').innerHTML=['ساعة','دقيقة','ثانية'].map(l=>`<div><span class="n"></span>${l}</div>`).join('');
  [Math.floor(s/3600),Math.floor(s/60)%60,s%60].forEach((x,k)=>$('cd').children[k].firstChild.textContent=String(x).padStart(2,'0'))}
setInterval(tick,500);
$('go').onclick=()=>{const s=S0;if(s.done)return result(s.done);if(s.yestDone&&!s.open)return result(s.yestDone);if(!s.me)return go('reg');if(s.open)ready('real')};
$('toB').onclick=()=>go('board');$('try').onclick=()=>ready('try');
let from='home';$('toS').onclick=()=>{from='home';go('terms')};$('rS').onclick=()=>{from='rdy';go('terms')};$('sB').onclick=()=>go(from);

/* التسجيل */
let nx='',ng='';
$('hOk').onclick=()=>{const v=$('hx').value.trim().replace(/^.*(?:x|twitter)\.com\//i,'').replace(/^@+/,'').replace(/[/?].*$/,'');
  if(!/^[A-Za-z0-9_]{1,15}$/.test(v)){$('hErr').textContent=v?'الحساب يكون حروف إنجليزية وأرقام و _ بس.':'اكتب حسابك أول.';$('hx').focus();return}nx=v;$('hErr').textContent='';go('grp')};
$('hx').oninput=()=>$('hErr').textContent='';$('hx').onkeydown=e=>{if(e.key==='Enter')$('hOk').click()};$('gBack').onclick=()=>go('reg');
$('gs').innerHTML=Object.entries(T).map(([k,g])=>`<button data-g="${k}" aria-pressed="false" style="--c:${g.c}"><i class="star"></i><span>${g.n}<small>${g.t}</small></span></button>`).join('');
$('gs').onclick=e=>{const b=e.target.closest('button');if(!b)return;ng=b.dataset.g;beep(600);[...$('gs').children].forEach(x=>x.setAttribute('aria-pressed',x===b));$('gOk').disabled=false;$('gOk').textContent='ألعب مع '+T[ng].n};
$('gOk').onclick=async()=>{if(!ng)return;$('gOk').disabled=true;try{const r=await call('register',{x:nx,team:ng});S0.me=r.me;S0.open&&!S0.done?ready('real'):go('home')}
  catch(e){if(e.code==='taken'){$('hErr').textContent='هذا الحساب مسجل من جهاز ثاني. تأكد من اسمك.';go('reg')}else off(true)}$('gOk').disabled=false};

/* اللعب */
function ready(m){mode=m;if(m==='real'&&S0.going)return play();
  $('rT').textContent=m==='real'?'مستعد؟':'تدريب سريع';$('rOnce').innerHTML=m==='real'?'<b>محاولة وحدة في اليوم.</b> إذا طلعت، الوقت يكمل عليك.':'<b>هذا تدريب.</b> ما ينحسب في الترتيب.';go('rdy')}
$('start').onclick=()=>{beep(500);if(mode==='real')begin().catch(()=>{});go('cnt');let n=3;const el=()=>{$('cnt').innerHTML=`<span class="n">${n}</span>`;beep(440)};el();const t=setInterval(()=>{if(--n)el();else{clearInterval(t);beep(880,.2);$('cnt').innerHTML='<h2 style="font-size:26px;text-align:center">لحظة، نجيب أسئلتك…</h2>';play()}},750)};
const mix=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* إذا انقطع النت نحاول، والوقت محسوب على السيرفر */
async function keep(path,body){for(let k=0;;k++)try{const r=await call(path,body);off(false);return r}catch(e){if(e.status&&e.status<500&&e.status!==429)throw e;off(true);await wait(Math.min(4000,700*(k+1)))}}
async function play(){run={i:0,ms:0,marks:[]};if(mode==='real')S0.going=true;ask()}
let lock=true;
async function ask(){let q;
  if(mode==='try'){const[s,t,...o]=PR[run.i];q={i:run.i,n:PR.length,s,q:t,opts:mix(o),ans:o[0],spent:run.ms,elapsed:0,marks:run.marks}}
  else try{q=await keep('next',{})}catch(e){if(e.code==='taken'||e.code==='device'){S0.going=false;go('reg');$('hErr').textContent=e.code==='taken'?'هذا الحساب لعب اليوم من جهاز ثاني. تأكد من اليوزر.':'لعبت اليوم من هذا الجهاز بحساب ثاني.';return}await load().catch(()=>{});if(S0?.done)return result(S0.done);return go('home')}
  run.q=q;run.at=performance.now()-q.elapsed;lock=false;if(!$('play').classList.contains('on'))go('play');
  $('play').style.setProperty('--c',G[q.s].c);$('play').style.setProperty('--on',G[q.s].on||'var(--ob)');$('sec').textContent=G[q.s].n;$('q').textContent=q.q;$('fb').textContent='';
  $('dots').innerHTML=Array.from({length:q.n},(_,k)=>`<i class="${k<q.i?(q.marks[k]?'y':'x'):k===q.i?'c':''}"></i>`).join('');
  $('as').innerHTML=q.opts.map(v=>`<button>${esc(v)}</button>`).join('');loop()}
function loop(){if(lock||!$('play').classList.contains('on'))return;const e=Math.max(0,performance.now()-run.at);
  $('clk').textContent=sec(run.q.spent+Math.min(e,LIMIT));$('bar').firstChild.style.width=Math.max(0,100-e/LIMIT*100)+'%';e>=LIMIT?answer(-1):requestAnimationFrame(loop)}
$('as').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!lock)answer([...$('as').children].indexOf(b))});
async function answer(k){
  lock=true;const q=run.q,b=k<0?null:$('as').children[k];[...$('as').children].forEach(x=>x.disabled=true);if(b)b.classList.add('wt');let r;
  if(mode==='try'){const ok=!!b&&q.opts[k]===q.ans;run.ms+=Math.min(LIMIT,performance.now()-run.at);run.marks.push(ok);run.i++;r={ok,spent:run.ms,end:run.i>=PR.length}}
  else try{r=await keep('answer',{i:q.i,pick:k<0?null:k})}catch{return ask()}
  $('clk').textContent=sec(r.spent);if(b)b.className=r.ok?'ok':'no';$('fb').textContent=r.ok?'صح عليك!':b&&!r.late?'لا، مو هذا':'خلص الوقت';$('dots').children[q.i].className=r.ok?'y':'x';
  if(r.ok){beep(660);beep(990,.14,'square',.08)}else beep(160,.25,'sawtooth');
  await wait(750);if(!r.end)return ask();if(mode==='real'){S0.done=r.done;S0.going=false;S0.played++}result(r.done||{c:run.marks.filter(Boolean).length,ms:run.ms,trial:true})}

/* النتيجة */
function result(d){last=d;$('rs').textContent=d.c+'/5';$('rl').textContent=['بكرة تعوضها','بداية، والجاي أقوى','مو بطال، بكرة أحسن','قريب، قريب مرة','باقي لك وحدة بس','كلها صح! بطل'][d.c];
  $('rm').textContent=sec(d.ms)+' ث';$('rr').textContent=d.rank?'#'+d.rank:'—';$('cp').hidden=$('tw').hidden=$('rb').hidden=!!d.trial;$('again').hidden=!(S0.admin&&S0.test&&!d.trial);go('res');if(d.c>3)[523,659,784,1047].forEach((f,k)=>beep(f,.16,'square',k*.1));
  if(d.trial){$('rn').textContent='هذا تدريب وما انحسب. التحدي الفعلي كل يوم الساعة 9 مساءً.';return}
  const by='. معك لين 8:59 مساءً';$('rn').textContent=d.won?'مبروك فوزك السابق معنا! نتيجتك محسوبة لفريقك، والسحب للي ما فازوا قبل.':`باقي خطوة عشان تدخل السحب: انسخ نتيجتك ونزّلها في منشن المسابقة من حسابك @${S0.me.x}${by}.`;
  const t=`جاوبت ${d.c} من 5 في ${sec(d.ms)} ثانية ⚡\nفريقي: ${T[S0.me.team].n}\n@${ACCOUNT} ${TAG}`,id=S0.post.match(/status\/(\d+)$/)?.[1];
  $('cp').onclick=()=>copy(t,$('cp'));$('tw').textContent=id?'نزّلها في المنشن':'افتح منشن المسابقة';$('tw').href=id?`https://x.com/intent/post?in_reply_to=${id}&text=${encodeURIComponent(t)}`:'https://x.com/'+ACCOUNT}
$('rb').onclick=()=>go('board');
$('again').onclick=async()=>{$('again').disabled=true;try{await call('admin/again',{});$('hx').value=S0.me.x;await load();go('reg')}catch{off(true)}$('again').disabled=false};
async function copy(t,b){const o=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='انتسخ'}catch{b.textContent='ما انتسخ، جرّب مرة ثانية'}setTimeout(()=>b.textContent=o,1600)}

/* الترتيب */
let only=null;$('rows').onclick=e=>{const b=e.target.closest('[data-tm]');if(b){only=only===b.dataset.tm?null:b.dataset.tm;draw()}};
document.querySelector('.tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;draw()}};
async function board(){draw();try{B=await call('board');off(false)}catch{off(true)}if($('board').classList.contains('on'))draw()}
setInterval(()=>{if($('board').classList.contains('on')&&!document.hidden)board()},10000);
function draw(){document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tab));const emp=t=>`<p class="emp">${t}</p>`,nm=a=>a.map(x=>'@'+x).join('، ');
  if(!B){$('bn').textContent='';$('rows').innerHTML=emp('نجيب الترتيب…');return}document.querySelector('[data-t=day]').textContent=B.today||!B.has?'اليوم':'آخر تحدي';
  const row=(p,s)=>`<div class="row ${p.r===1?'a1':''} ${p.me?'mine':''}"><span class="n">${p.r}</span><span class="h"><span class="n">@${esc(p.x)}</span><small>${T[p.team].n}${s}</small></span><span class="n">${p.c}/${5*p.n}</span><span class="n" style="direction:rtl">${sec(p.ms)} ث</span></div>`;
  if(tab==='day'){$('bn').textContent=!B.day.length?'':B.open?`الترتيب مباشر لين 8:59 مساءً. أول ${B.top} يدخلون السحب.`:B.dayWin.length?'الفايزين بالسحب: '+nm(B.dayWin):`أول ${B.top} دخلوا السحب، والفايزين نعلنهم في X.`;
    $('rows').innerHTML=B.day.length?B.day.map(p=>row(p,{win:'، فايز',old:'، فاز قبل',in:'، في السحب',staff:'، من فريق نينجا'}[p.tag]||'')).join(''):emp(B.open?'ما أحد جاوب للحين. كن أول واحد!':'الترتيب يبدأ مع أول تحدي الساعة 9 مساءً.')}
  if(tab==='grp'){const[a,b]=B.teams,t=a.c+b.c,d=a.c-b.c,p=t?Math.min(88,Math.max(12,a.c/t*100)):50,up=d>=0?a:b;$('bn').textContent=B.weekWin.length?'فايزين الأسبوع: '+nm(B.weekWin):'النقاط محسوبة من أول يوم في المسابقة. كل جواب صح نقطة لفريقك، و10 من الفريق الفايز لهم أكواد.';
    $('rows').innerHTML=`<div class="vs">${[a,b].map(x=>`<button data-tm="${x.t}" aria-pressed="${only===x.t}" class="${d&&x===up?'up':''} ${only&&only!==x.t?'dim':''}" style="--c:${T[x.t].c}"><b>${T[x.t].n}</b><span class="n">${x.c}</span><small>${few(x.c,'نقطة','نقاط')} من ${pl(x.n)}</small></button>`).join('')}</div><div class="split"><i style="width:${p}%"></i></div><p class="lead">${!t?'أول جواب صح يفتح النتيجة':d?`${T[up.t].n} متقدمين بـ ${pt(Math.abs(d))}`:'تعادل! النقطة الجاية تفرق'}</p>`+(B.week.length?`<h3 class="allp">${only?'ترتيب فريق '+T[only].n:'كل اللاعبين من الفريقين'}</h3><p class="mut hint">${only?'اضغط على الفريق مرة ثانية عشان يطلع الكل.':'اضغط على فريق فوق عشان تشوف ترتيب لاعبينه.'}</p>`+(B.week.filter(p=>!only||p.team===only).map((p,i)=>row(only?{...p,r:p.tr||i+1}:p,'، لعب '+(p.n===1?'يوم':p.n===2?'يومين':p.n+' '+few(p.n,'يوم','أيام'))).replace(' a1',' ').replace('class="row','style="--t:'+T[p.team].c+'" class="row tm')).join('')||emp('ما أحد لعب من هذا الفريق للحين.')):'')}}

document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('home').classList.contains('on'))load().then(home).catch(()=>{})});
drawSnd();scene(0);if(Date.now()-ls.get('vis',0)>18e5){ls.set('vis',Date.now());setTimeout(()=>net({a:'visit',dev:KIND}).catch(()=>{}),4000+Math.random()*26000)}if(Object.values(Z().days).some(v=>v.out))send();
(async()=>{for(let k=0;;k++)try{await load();break}catch{off(true);await wait(Math.min(5000,800*(k+1)))}scene(S0.idx);home();if(S0.going&&S0.open){mode='real';play()}})();
}
