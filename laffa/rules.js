/* قوانين «لفّها صح» الجديدة. نفس الملف للجوال والسيرفر: الجوال يرسل الحركات، والسيرفر يعيد الجولة ويحسبها بنفسه. */
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.Rules=make()})(typeof self!=='undefined'?self:this,function(){
const CFG={
  total:60000,      // مدة الجولة كاملة
  phase:10000,      // كل كم تزيد السرعة
  learn:20000,      // أول سمبوسة للتعلم: العداد يبدأ لما تخلص، أو بعد هذا الوقت
  quick:1500,       // تخلصها في أقل من هذا الوقت = نقطة زيادة
  gift:3,           // نقاط الهدية
  folds:3,
  lockWrong:450,nextIn:110,
  shuffleFrom:3,    // من هذي السرعة الصحون تبدل أماكنها
  maxMs:120000
};
const TYPES=['chicken','meat','cheese'],BOOSTS=['switz','vimto','afia'];
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function create(seed){
  const r=rng(seed),rb=rng(seed^0x5bd1e995),mix=a=>a.map(v=>[v,rb()]).sort((a,b)=>a[1]-b[1]).map(v=>v[0]),o=[0,1,2].map(v=>[v,r()]).sort((a,b)=>a[1]-b[1]).map(v=>v[0]);
  const plan=mix(BOOSTS);plan.push(mix(BOOSTS.filter(v=>v!==plan[2]))[0]); // مساعدة لكل سرعة، وآخر 10 ثواني كل شي بالضعف
  const s={made:0,score:0,lvl:0,combo:0,best:0,wrong:0,quicks:0,step:0,lock:0,start:0,clock:null,need:o[0],help:null,gift:0,N:CFG.folds,over:false,end:0,times:[],shuffles:0};
  s.last=()=>s.lvl===CFG.total/CFG.phase-1;
  const next=t=>{const kinds=s.lvl<1?1:s.lvl<2?2:3;s.need=o[Math.floor(r()*kinds)];s.step=0;s.start=t;s.N=s.help==='switz'?2:CFG.folds};
  s.folds=()=>s.N;
  s.left=t=>s.clock===null?CFG.total:Math.max(0,s.clock+CFG.total-t);
  // يمرر الوقت: يشغل العداد، يزيد السرعة، وينهي الجولة
  s.pass=t=>{if(s.over)return 0;if(s.clock===null){if(t<CFG.learn)return 0;s.clock=CFG.learn}
    let n=0;while(!s.last()&&t>=s.clock+(s.lvl+1)*CFG.phase){s.lvl++;n++;s.help=plan[s.lvl-1]||null;s.gift=s.help==='vimto'?CFG.gift:0;if(s.lvl>=CFG.shuffleFrom)s.shuffles++}
    if(t>=s.clock+CFG.total){s.over=true;s.end=s.clock+CFG.total}return n};
  s.act=(t,k,v)=>{s.pass(t);if(s.over)return'over';
    if(t<s.lock)return'locked';
    if(k==='f'){if(s.step)return'busy';if(v===s.need){s.step=1;return'fill'}
      s.lock=t+CFG.lockWrong;s.combo=0;s.wrong++;return'wrong'}
    if(k==='s'){if(!s.step)return'empty';if(v!==(s.step%2?1:-1))return'slip';
      if(s.step++<s.N)return'fold';
      const took=t-s.start;s.times.push(took);s.quick=s.made>0&&took<=CFG.quick;s.quicks+=s.quick;s.plus=(s.quick?2:1)*(s.help==='afia'||s.last()?2:1)+s.gift;s.gift=0;
      s.score+=s.plus;s.made++;s.best=Math.max(s.best,++s.combo);if(s.clock===null)s.clock=t;
      next(t+CFG.nextIn);s.lock=t+CFG.nextIn;return'done'}
    return'bad'};
  s.avg=()=>{const a=s.times.slice(1);return a.length?a.reduce((x,y)=>x+y,0)/a.length:0};
  s.fast=()=>s.times.length>1?Math.min(...s.times.slice(1)):0;
  return s}
/* bad = مستحيلة وتنرفض. hold = مشبوهة، ما تظهر في الترتيب إلا بعد مراجعة الفريق */
function judge(seed,ev,endT){
  const no=why=>({status:'bad',why,score:0,made:0});if(!Array.isArray(ev)||ev.length>3000)return no('سجل الحركات غير صالح');
  const s=create(seed),sw=[],re=[];let last=0;
  for(const e of ev){if(!Array.isArray(e)||!Number.isInteger(e[0])||e[0]<last||e[0]>CFG.maxMs)return no('توقيت الحركات غير صالح');const[t,k,v]=e;
    if(k==='f'){if(e.length!==3||![0,1,2].includes(v))return no('حركة غير معروفة')}
    else if(k==='s'){const[,,,d,dx,dy]=e;if(e.length!==6||Math.abs(v)!==1||![d,dx,dy].every(Number.isInteger))return no('حركة غير معروفة');if(Math.sign(dx)!==v||Math.abs(dx)<18||Math.abs(dx)>3000||Math.abs(dy)>3000)return no('سحبة ما تطابق اتجاهها');if(d<8||t-last<35)return no('سحبات أسرع من قدرة الإنسان');sw.push(d+':'+dx+':'+dy)}
    else return no('حركة غير معروفة');
    const was=s.start,r=s.act(t,k,v);if(!['fill','fold','done','wrong'].includes(r))return no('حركة في وقت ما تنقبل فيه');if(r==='fill')re.push(t-was);last=t}
  if(!Number.isInteger(endT)||endT<last||endT>CFG.maxMs)return no('نهاية الجولة غير صالحة');s.pass(endT);if(!s.over)return no('الجولة ما انتهت');
  const med=a=>a.length?[...a].sort((x,y)=>x-y)[a.length>>1]:0,c=s.times.slice(1),m=s.avg(),sd=Math.sqrt(c.reduce((a,b)=>a+(b-m)**2,0)/(c.length||1)),why=[];
  if(c.length>=8&&med(c)<550)why.push('سرعة أعلى من المعتاد بكثير');if(c.length>=10&&sd/m<.06)why.push('إيقاع ثابت مثل البرامج');
  if(sw.length>=24&&new Set(sw).size/sw.length<.35)why.push('سحبات منسوخة من بعض');if(re.length>=10&&med(re.slice(1))<150)why.push('يختار الحشوة قبل ما تبان');
  return{status:why.length?'hold':'ok',why:why.join('، '),quicks:s.quicks,score:s.score,made:s.made,avg:Math.round(m),fast:Math.round(s.fast()),lvl:s.lvl,end:s.end}}
return{CFG,TYPES,BOOSTS,create,judge,rng}});
