/* تتبع خفيف: فتح الصفحة، والتعليق. بدون بيانات شخصية غير حساب اللاعب اللي كتبه. أي خطأ هنا ما يأثر على اللعبة */
{
const C=window.CONF,on=!!C.live,K='laffa3-tk',mem={q:[],s:{}};
const get=()=>{try{return JSON.parse(localStorage.getItem(K))||mem}catch{return mem}},put=v=>{try{localStorage.setItem(K,JSON.stringify(v))}catch{Object.assign(mem,v)}};
let id,ph,who=()=>'',day=()=>0,busy=false,last=0,n=0,t1=0,hid=document.hidden;
const safe=f=>(...a)=>{if(on&&id)try{return f(...a)}catch{}};
const body=q=>JSON.stringify({a:'log',id,p:ph,h:who()||'',e:q.map(v=>[v[0],Math.max(0,Date.now()-v[1]),v[2]])});
const mark=safe((k,d='')=>{const v=get(),z=day()+k;if(v.s[z])return false;v.s[z]=1;v.q=[...v.q,[k,Date.now(),String(d).slice(0,80)]].slice(-6);put(v);return true});
const flush=safe(async()=>{const v=get();if(busy||!v.q.length)return;busy=true;const m=v.q.length;try{const r=await(await fetch(C.api,{method:'POST',body:body(v.q),signal:AbortSignal.timeout?.(20000)})).json();if(r&&(r.ok||r.code==='bad')){const w=get();w.q=w.q.slice(m);put(w)}}catch{}busy=false});
const stuck=(k,d)=>{if(mark(k,d))setTimeout(flush,2000+Math.random()*6000)};
window.TK={
  init(o){if(!on)return;({id,ph,who,day}=o);setTimeout(()=>{mark('open');flush()},12000+Math.random()*25000)},
  // اللي بدأ جولة محسوب إنه فتح الصفحة، فما نرسل له طلب زيادة
  started:safe(()=>{const v=get();v.s[day()+'open']=1;v.q=v.q.filter(x=>x[0]!=='open');put(v);if(v.q.length)setTimeout(flush,8000)}),
  net:safe(w=>stuck('connection',w)),
  round:safe(()=>{last=0;n=0;t1=0}),
  tick:safe(()=>{const t=performance.now();if(document.hidden||hid){last=0;return}if(last){const g=t-last;if(g>2000)stuck('freeze',Math.round(g/100)/10+'s');else{n++;t1+=g}}last=t}),
  end:safe(()=>{if(t1>15000&&n/t1*1000<15)stuck('slow',Math.round(n/t1*1000)+'fps');last=0})};
document.addEventListener('visibilitychange',()=>{hid=document.hidden;last=0});
addEventListener('pagehide',safe(()=>{const v=get();if(busy||mark('open')===undefined)return;const w=get();if(w.q.length&&navigator.sendBeacon?.(C.api,body(w.q))){w.q=[];put(w)}}));
addEventListener('online',()=>setTimeout(flush,3000));
addEventListener('error',safe(e=>{if(String(e.filename).startsWith(location.origin))stuck('error',e.message)}));
addEventListener('unhandledrejection',safe(e=>{if(String(e.reason?.stack).includes(location.origin))stuck('error',e.reason.message)}));
}
