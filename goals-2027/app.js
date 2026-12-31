const SITE='https://ninja-activity.github.io/goals-2027/';
const API='https://script.google.com/macros/s/AKfycbzRO6IAH2RSslIM3grwC7IMhH-8GLnOgtUW4Jqyq39McvafGRnxosKU4mkox-vpBrE/exec'; // the team's private sheet: receives visits, usernames and wishes
const OPEN=new Date('2027-12-31T00:00:00+03:00');
const DUAS=[
  'الله يكتب لك سنة أحنّ عليك من كل اللي قبلها، ويحقق لك كل اللي انكتب هنا، ولو تأخر شي يعوضك بأجمل منه',
  'الله لا يحرمك من شي في خاطرك، ويجي آخر يوم في السنة وقلبك مرتاح وأمانيك متحققة',
  'يارب يتحقق لك كل سطر انكتب هنا، ويصير كل تعب قبله ذكرى حلوة',
  'الله يسهل لك الطريق، ويحيطك بناس تفرح لفرحك، ويبشرك بكل اللي في خاطرك',
  // add new ones at the end only: sealed links point to a place in this list
  'الله يجعلها سنة تجبر خاطرك، وتنسيك كل شي تعبك قبلها',
  'الله يفتح لك أبواب ما كانت على البال، ويكتب لك الخير وين ما كنت',
  'يارب آخر السنة ينفتح هالظرف ودموعك دموع فرح',
  'الله يعطيك على قد نيتك الطيبة وأكثر',
  'الله يحفظ لك اللي تحبهم، ويخليهم حولك في كل فرحة',
  'يارب سنة خفيفة على قلبك، مليانة بالخير والرزق',
  'الله يريح بالك، ويبدل كل خوف في قلبك طمأنينة',
  'الله يرزقك من حيث لا تحتسب، ويبارك لك في كل خطوة',
  'يارب كل باب تسكر بوجهك، ينفتح لك بداله أوسع وأجمل منه',
  'الله يعطيك القوة في الأيام الصعبة، ويفرحك بعدها فرحة تنسيك التعب',
  'الله لا يوريك في نفسك ولا في أهلك إلا كل خير، ويتمم لك اللي بديته',
  'يارب توصل لك البشارة اللي طال انتظارها، وتكون أحلى من اللي في خيالك',
  'الله يكتب لك من كل أمنية هنا نصيب، ومن كل دعوة استجابة',
  'يارب هالسنة تكون بداية كل شي حلو كان مؤجل',
  'الله يسعد قلبك سعادة ما لها آخر، ولا تغيب ضحكتك طول السنة',
  'الله ييسر لك كل صعب، ويقرب لك كل بعيد، ويطمن قلبك',
  'يارب ما تخلص السنة إلا وأهلك فخورين فيك، وقلبك راضي عن نفسك',
  'الله يعوضك عن كل شي فات، بشي يخليك تقول الحمد لله إنه تأخر',
  'يارب كل ليلة هالسنة تنام فيها عينك وبالك مرتاح',
  'الله يحقق لك اللي انكتب في الظرف، واللي ما انكتب وبقى بينك وبين ربك'];
const $=i=>document.getElementById(i),nm=$('name'),gs=$('goals');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(r=>setTimeout(r,calm?0:t));
const mem={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch{}}};
const rid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
const dev=mem.get('w27-dev')||(v=>(mem.set('w27-dev',v),v))(rid());
const UA=navigator.userAgent,kind=/iPhone|iPod/.test(UA)?'iPhone':/iPad/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1?'iPad':/Android/.test(UA)?'Android':'Computer';
const send=async o=>{const r=await fetch(API,{method:'POST',body:JSON.stringify({...o,dev}),signal:AbortSignal.timeout?.(25000)});const d=await r.json();if(!d.ok)throw Error(d.err||'x');sum(d.n)};
// how many wishes reached Ninja, shown once there are enough to look good
const MIN=10;let shown=0;
function sum(n){
  if(!(n>=MIN))return;const m=n%100,b=$('sum').firstElementChild,from=shown||Math.max(0,n-40),t0=performance.now();shown=n;
  $('sum').lastElementChild.textContent=(m>=3&&m<=10?'أمنيات':'أمنية')+' وصلت نينجا';$('sum').hidden=false;
  const put=v=>b.textContent=v.toLocaleString('en-US');if(calm){put(n);return}put(from);
  (function go(t){const k=Math.min(1,Math.max(0,(t-t0)/1200));put(Math.round(from+(n-from)*(1-(1-k)**3)));if(k<1&&shown==n)requestAnimationFrame(go)})(t0);
}
let mine=null,busy=false,eid=null;
const say=t=>{$('err').textContent=t||'';$('err').hidden=!t};
const step=s=>{$('ask').hidden=s!='ask';$('sure').hidden=s!='sure'};
const grow=()=>{gs.style.height='auto';gs.style.height=Math.max(120,Math.ceil(gs.scrollHeight/40)*40)+'px'};
const handle=t=>{const m=/^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/@?(\w+)/i.exec(t.trim());const u=m?m[1]:t.trim().replace(/^@+/,'');return /^[A-Za-z0-9_]{1,15}$/.test(u)?u:''};
// the envelope lives in its own link: u = username, g = wish, d = which prayer
const pack=v=>{let b='';new TextEncoder().encode(JSON.stringify(v)).forEach(x=>b+=String.fromCharCode(x));return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unpack=t=>{try{const v=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));return handle(String(v.u))&&typeof v.g=='string'?{u:handle(v.u),g:v.g.slice(0,600),d:Math.abs(v.d|0)%DUAS.length}:null}catch{return null}};
function count(){
  const n=Math.ceil((OPEN-Date.now())/864e5),m=n%100;
  if(n<=0){$('left').hidden=$('keep').hidden=true;if($('read').hidden){$('open').hidden=false;$('h').textContent='وصلنا نهاية السنة';$('sub').textContent='ظرفك مستعد للفتح'}return}
  $('days').textContent=n<3?'':n;
  $('unit').textContent=(n==1?'يوم واحد':n==2?'يومين':m>=3&&m<=10?'أيام':'يوم')+' وينفتح ظرفك';
}
function closed(){
  $('write').hidden=true;$('shut').hidden=false;$('read').hidden=true;$('who').textContent='@'+mine.u;
  $('h').textContent='أمنيتك صارت في أمان';$('sub').textContent='موعدنا 31 ديسمبر 2027';
  $('dua').replaceChildren(...DUAS[mine.d].split(' ').flatMap((t,i)=>{const e=document.createElement('span');e.textContent=t;e.style.setProperty('--i',i);return[e,' ']}));
  $('post').href='https://x.com/intent/post?text='+encodeURIComponent('قفلت أمنيتي لـ 2027 في ظرف، وموعدي معها 31 ديسمبر 2027 🩵\n\n"'+DUAS[mine.d]+'"\n\n@Ninjaappksa')+'&url='+encodeURIComponent(SITE);
  document.body.classList.remove('moving');count();
}
// the sealed envelope waits for a username, then opens and the paper comes out with that name on it
async function unseal(){
  const env=$('env'),pa=$('paper'),fl=$('flap'),down=[$('pocket'),$('inner'),fl],p=$('pocket').offsetHeight,F0=env.offsetHeight-p;
  env.classList.add('opening');env.classList.remove('gate');grow();$('sub').textContent='اكتبها على راحتك';
  const done=()=>{fl.style.zIndex='';env.classList.remove('opening');if(matchMedia('(hover:hover)').matches)gs.focus({preventScroll:true})};
  if(calm||!pa.animate)return done();
  const H=env.offsetHeight,F=p*.62,at=y=>`translateY(${y-(H-p)}px)`,all=[],run=(e,k,x)=>{const a=e.animate(k,{fill:'both',...x});all.push(a);return a.finished};
  const ease={duration:560,easing:'cubic-bezier(.45,0,.3,1)'},slide={duration:950,easing:'cubic-bezier(.5,0,.15,1)'};
  fl.style.zIndex=2;
  run(pa,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:1});
  await Promise.all([...down.slice(0,2).map(e=>run(e,[{transform:at(F0)},{transform:at(F)}],ease)),run(fl,[{transform:at(F0)+' rotateX(180deg)'},{transform:at(F)+' rotateX(0deg)'}],ease)]);
  fl.style.zIndex=0;
  await Promise.all([...down.map(e=>run(e,[{transform:at(F)},{transform:'translateY(0)'}],slide)),
    run(pa,[{transform:`translateY(${F}px)`,clipPath:`inset(0 0 ${H-p*.9}px 0)`},{transform:'translateY(0)',clipPath:`inset(0 0 ${p*.1}px 0)`}],slide)]);
  all.forEach(a=>a.cancel());done();
}
$('gate').onsubmit=e=>{
  e.preventDefault();const u=handle(nm.value);
  if(!u){say(nm.value.trim()?'الحساب يكون إنجليزي وأرقام بس، مثل ما هو في X':'باقي حسابك في X');nm.focus();return}
  nm.value=u;$('sig').textContent='@'+u;say();save();nm.blur();scrollTo({top:0,behavior:calm?'auto':'smooth'});unseal();
};
$('edit').onclick=()=>{$('env').classList.add('gate');$('sub').textContent=SUB;step('ask');say();nm.focus()};
const SUB=$('sub').textContent,save=()=>mem.set('w27-draft',{u:nm.value,g:gs.value});
function write(){$('write').hidden=false;const d=mem.get('w27-draft')||{};nm.value=d.u||'';gs.value=d.g||'';step('ask')}
for(const e of[nm,gs])e.addEventListener('input',()=>{if(e==gs){grow();step('ask')}say();save()});
$('seal').onclick=()=>{
  if(!gs.value.trim()){say('باقي أمنيتك');gs.focus();return}
  say();step('sure');$('yes').focus({preventScroll:true});$('sure').scrollIntoView({block:'nearest'});
};
$('no').onclick=()=>{step('ask');gs.focus()};
$('yes').onclick=async()=>{
  if(busy)return;busy=true;const b=$('yes');b.disabled=$('no').disabled=nm.readOnly=gs.readOnly=true;b.textContent='ثواني ونقفله';say();
  const v={u:handle(nm.value),g:gs.value.trim(),d:Math.floor(Math.random()*DUAS.length)};eid=eid||rid();
  try{await send({t:'seal',id:eid,u:v.u,g:v.g})}
  catch{say('ما وصلت أمنيتك، تأكد من النت وجرب مرة ثانية');return}
  finally{busy=false;b.disabled=$('no').disabled=nm.readOnly=gs.readOnly=false;b.textContent='اقفله نهائيًا'}
  mine=v;mem.set('w27',mine);mem.set('w27-draft',null);
  document.activeElement?.blur();$('env').scrollIntoView({block:'end',behavior:calm?'auto':'smooth'});
  document.body.classList.add('moving');$('env').classList.add('fold');await wait(900);
  document.body.classList.add('fresh');closed();scrollTo({top:0,behavior:'auto'});
};
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(SITE+'#'+pack(mine));$('copy').textContent='تم نسخ الرابط'}catch{prompt('انسخ رابط ظرفك',SITE+'#'+pack(mine));return}
  setTimeout(()=>$('copy').textContent='انسخ رابط ظرفك',3000);
};
$('open').onclick=()=>{
  if(Date.now()<OPEN)return;
  $('open').hidden=true;$('done').hidden=$('dua').hidden=true;$('read').textContent=mine.g;$('read').hidden=false;
  $('h').textContent='هذي أمنيتك من بداية السنة';$('sub').textContent='كم واحد منها تحقق؟';
};
addEventListener('resize',()=>$('write').hidden||$('env').classList.contains('gate')||grow());
addEventListener('hashchange',()=>{const v=unpack(location.hash.slice(1));if(v){mine=v;closed()}});
setInterval(()=>mine&&count(),6e4);
mine=(location.hash.length>9&&unpack(location.hash.slice(1)))||mem.get('w27');
if(mine)closed();else write();
send({t:'visit',k:kind}).catch(()=>{});
