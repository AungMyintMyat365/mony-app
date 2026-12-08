const LS='mony.v1',DG='၀၁၂၃၄၅၆၇၈၉',U={k:1e3,K:1e3,'ထောင်':1e3,'သောင်း':1e4,'သိန်း':1e5,'သန်း':1e6};
const toA=s=>s.replace(/[၀-၉]/g,c=>DG.indexOf(c));
const AMT=/(\d[\d,]*(?:\.\d+)?)\s*(ထောင်|သောင်း|သိန်း|သန်း|[kK](?![A-Za-z]))?/g;
function parseEntry(t){t=toA(t);let m,l=null;AMT.lastIndex=0;while((m=AMT.exec(t)))l=m;if(!l)return null;
 const a=Math.round(parseFloat(l[1].replace(/,/g,''))*(U[l[2]]||1));if(!(a>0))return null;
 const n=(t.slice(0,l.index)+' '+t.slice(l.index+l[0].length)).replace(/^[\s+\-−]+|[\s+\-−]+$/g,'').replace(/\s+/g,' ')||'မှတ်ချက်မရှိ';return{a,n}}
function splitDate(s){s=toA(s.trim());let m=s.match(/^(?:မနေ့က|မနေ့|yesterday)\s*/i);if(m)return[1,s.slice(m[0].length)];
 m=s.match(/^(\d+)\s*(?:ရက်က|days?\s+ago|d\s+ago)\s*/i);if(m)return[+m[1],s.slice(m[0].length)];return[0,s]}
function parseAll(text,def){const o=[];for(const g of text.split(/[\n;၊။]+|,\s+(?=\D)/)){const s=g.trim();if(!s)continue;
 const [dd,r]=splitDate(s.replace(/^[+\s]+/,'')),p=parseEntry(r);if(p)o.push({k:s[0]==='+'?'in':def,a:p.a,n:p.n,dd})}return o}
const day=(dd=0)=>new Date(Date.now()-dd*864e5).toLocaleDateString('sv-SE',{timeZone:'Asia/Yangon'});
const M=n=>n.toLocaleString('en-US')+' MMK';
if(typeof module!=='undefined')module.exports={parseEntry,splitDate,parseAll};
if(typeof document!=='undefined'){
let db;try{db=JSON.parse(localStorage[LS])}catch(e){}db=db&&db.tx?db:{tx:[],n:1};
const $=s=>document.querySelector(s),save=()=>{localStorage[LS]=JSON.stringify(db)},
E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
sum=f=>db.tx.filter(f).reduce((s,x)=>s+x.a,0);let tab='t',undo=null,tm;const EO=localStorage['mony.ui']!=='full';
let LG=localStorage['mony.lang']==='my'?'my':'en';
const TX={en:{
tabT:'Today',tabM:'Monthly',tabH:'History',ph:'lunch 3000',
spentToday:'Spent today',spentMonth:'Spent this month',selN:'{n} selected',balance:'Balance',
noToday:'Nothing recorded today',noHist:'No records yet',spent:'Spent',income:'Income',net:'Net',top:'Top spending',
backupOld:'Backup is overdue',csv:'Export Excel (CSV)',bak:'Save backup',res:'Restore backup',
localNote:'Records are stored on this phone',lang:'Language',nonote:'no note',
noAmount:'Amount not found 🤔 e.g. lunch 3000',saved:'✅ {n} saved',deleted:'🗑 Deleted',undoBtn:'↩️ Undo',
editPrompt:'Edit (e.g. lunch 3500)',noAmt2:'Amount not found',edited:'✏️ Updated',
restoreQ:'Replace all records on this phone with the backup?',restored:'♻️ Restored',badBackup:'Invalid backup file',
exported:'📤 Exported',syncDone:'✅ Synced',linked:'✅ Linked',unlinked:'🔌 Disconnected',
marked:'✔ Marked {n} as counted',nothingMark:'Nothing to mark',unmarked:'↩ Unmarked {n}',nothingUnmark:'Nothing to unmark',
selBtn:'☑️ Select & sum',selCounted:'✓ {n} already counted',selAll:'Select all',selNone:'Clear',markBtn:'✔ Mark as counted',unmarkBtn:'↩ Unmark',closeBtn:'Close',
fAll:'All',fTodo:'Not counted',fDone:'Counted',counted:'✓ counted',
syTitle:'☁️ Bot sync',syNot:'Not linked',syLink:'🔗 Link',syOn:'✅ Linked',syLast:'Last sync',syPend:'Not sent yet',syRej:'Rejected',
syNow:'🔄 Sync now',syExp:'📤 Export JSON backup',syDisc:'🔌 Disconnect this phone',
syDiscQ:'Disconnect this phone from the Bot? Your records on this phone are kept. To remove the device on the Bot side, use /unlink in Telegram.',
revoked:'This phone was disconnected. Please link again.',offline:'No internet. Will try again later.',syFail:'❌ Sync failed',
lkTitle:'🔗 Link with Telegram Bot',lkText:'Open the Mony Bot in Telegram and send /link (or tap the 📱 PWA button). Enter the 6-digit code here.',
lkGo:'Link',lkWait:'Linking...',lkNo:'Cancel',lkBad:'Enter the 6-digit code (numbers only).',
eInvalid:'Wrong, expired or already used code. Get a new code in Telegram.',eApproved:'This account is not approved in the Bot yet.',
eMax:'5 devices are already linked. Use /unlink in Telegram.',eRate:'Please try again in a moment.',eGeneric:'Could not link.',
cfTitle:'☁️ First sync',cfText:'There are {n} records on this phone. Syncing uploads them to the Bot, and the records already in the Bot also come to this phone. Records typed in both places may appear twice.',
cfBackup:'📤 Back up first',cfGo:'Continue',cfNo:'Cancel',todayL:'Today',yestL:'Yesterday',older:'Earlier',daysN:'{n} days',noDate:'No records on that date'
},my:{
tabT:'ယနေ့',tabM:'လစဉ်',tabH:'မှတ်တမ်း',ph:'ထမင်း 3000',
spentToday:'ယနေ့ သုံးငွေ',spentMonth:'ဒီလ သုံးငွေ',selN:'ရွေးထား {n} ခု',balance:'လက်ကျန်',
noToday:'ယနေ့ မှတ်တမ်း မရှိသေးပါ',noHist:'မှတ်တမ်း မရှိသေးပါ',spent:'သုံးငွေ',income:'ဝင်ငွေ',net:'ကျန်ငွေ',top:'အများဆုံး',
backupOld:'Backup မလုပ်တာ ကြာပါပြီ',csv:'Excel (CSV) ထုတ်မယ်',bak:'Backup သိမ်းမယ်',res:'Backup ပြန်ထည့်မယ်',
localNote:'စာရင်းတွေက ဒီဖုန်းထဲမှာပဲ သိမ်းပါတယ်',lang:'ဘာသာစကား',nonote:'မှတ်ချက်မရှိ',
noAmount:'ပမာဏ မတွေ့ပါ 🤔 ဥပမာ: ထမင်း 3000',saved:'✅ {n} ခု မှတ်ပြီးပါပြီ',deleted:'🗑 ဖျက်ပြီး',undoBtn:'↩️ ပြန်ထည့်',
editPrompt:'ပြင်ပါ (ဥပမာ: ထမင်း 3500)',noAmt2:'ပမာဏ မတွေ့ပါ',edited:'✏️ ပြင်ပြီးပါပြီ',
restoreQ:'ဒီဖုန်းထဲက စာရင်းအားလုံးကို Backup နဲ့ အစားထိုးမလား?',restored:'♻️ ပြန်ထည့်ပြီး',badBackup:'Backup ဖိုင် မမှန်ပါ',
exported:'📤 Export ပြီးပါပြီ',syncDone:'✅ Sync ပြီးပါပြီ',linked:'✅ ချိတ်ဆက်ပြီးပါပြီ',unlinked:'🔌 ဖြုတ်ပြီးပါပြီ',
marked:'✔ ပေါင်းပြီးအဖြစ် {n} ခု မှတ်ပြီးပါပြီ',nothingMark:'မှတ်စရာ မရှိပါ',unmarked:'↩ {n} ခု ပြန်ဖြုတ်ပြီးပါပြီ',nothingUnmark:'ဖြုတ်စရာ မရှိပါ',
selBtn:'☑️ ရွေးပြီး ပေါင်းမယ်',selCounted:'✓ {n} ခု ပေါင်းပြီးသား',selAll:'အားလုံးရွေး',selNone:'ရွေးတာ ဖယ်',markBtn:'✔ ပေါင်းပြီးအဖြစ် မှတ်မယ်',unmarkBtn:'↩ မမှတ်တော့ဘူး',closeBtn:'ပိတ်မယ်',
fAll:'အားလုံး',fTodo:'မပေါင်းရသေး',fDone:'ပေါင်းပြီး',counted:'✓ ပေါင်းပြီး',
syTitle:'☁️ Bot နဲ့ ချိတ်ဆက်မှု',syNot:'မချိတ်ရသေးပါ',syLink:'🔗 ချိတ်ဆက်မယ်',syOn:'✅ ချိတ်ထားပါတယ်',syLast:'နောက်ဆုံး Sync',syPend:'မပို့ရသေးတာ',syRej:'လက်မခံတာ',
syNow:'🔄 အခု Sync လုပ်မယ်',syExp:'📤 JSON Backup ထုတ်မယ်',syDisc:'🔌 ဒီဖုန်းကို ဖြုတ်မယ်',
syDiscQ:'ဒီဖုန်းကို Bot နဲ့ ချိတ်ဆက်မှုကနေ ဖြုတ်မလား? ဖုန်းထဲက စာရင်းတွေ မပျက်ပါဘူး။ Bot ဘက်က device ကို ဖြုတ်ချင်ရင် Telegram မှာ /unlink သုံးပါ။',
revoked:'ဒီဖုန်းကို ဖြုတ်ထားပါတယ်။ ပြန်ချိတ်ပါ။',offline:'အင်တာနက် မရပါ၊ နောက်မှ ပြန်ကြိုးစားပါမယ်။',syFail:'❌ Sync မအောင်မြင်ပါ',
lkTitle:'🔗 Telegram Bot နဲ့ ချိတ်ဆက်မယ်',lkText:'Telegram မှာ Mony Bot ကို ဖွင့်ပြီး 📱 PWA ချိတ်ဆက် ခလုတ် (ဒါမှမဟုတ် /link) ကို နှိပ်ပါ။ ရလာတဲ့ ကုဒ် ၆ လုံးကို ဒီမှာ ထည့်ပါ။',
lkGo:'ချိတ်ဆက်မယ်',lkWait:'ချိတ်ဆက်နေပါတယ်...',lkNo:'မလုပ်တော့ဘူး',lkBad:'ကုဒ် ၆ လုံး (ဂဏန်း) ထည့်ပါ။',
eInvalid:'ကုဒ် မမှန်ပါ၊ သက်တမ်းကုန်သွားပါပြီ၊ ဒါမှမဟုတ် သုံးပြီးသားပါ။ Telegram မှာ ကုဒ်အသစ် ယူပါ။',eApproved:'ဒီအကောင့်ကို Bot မှာ ခွင့်ပြုထားခြင်း မရှိသေးပါ။',
eMax:'Device ၅ ခု ပြည့်နေပါပြီ။ Telegram မှာ /unlink သုံးပါ။',eRate:'ခဏနေမှ ပြန်စမ်းပါ။',eGeneric:'ချိတ်ဆက်လို့ မရပါ',
cfTitle:'☁️ ပထမဆုံး Sync',cfText:'ဒီဖုန်းထဲမှာ စာရင်း {n} ခု ရှိပါတယ်။ Sync လုပ်ရင် ဒီစာရင်းတွေ Bot ဆီ တင်သွားပါမယ်၊ Bot ထဲက စာရင်းတွေလည်း ဒီဖုန်းထဲ ရောက်လာပါမယ်။ နှစ်နေရာလုံးမှာ ရိုက်ထားတဲ့ စာရင်းတူတွေ နှစ်ခါပေါ်နိုင်ပါတယ်။',
cfBackup:'📤 Backup အရင်ထုတ်မယ်',cfGo:'ဆက်လုပ်မယ်',cfNo:'မလုပ်တော့ဘူး',todayL:'ယနေ့',yestL:'မနေ့က',older:'အရင်ရက်များ',daysN:'{n} ရက်',noDate:'အဲဒီရက်မှာ မှတ်တမ်း မရှိပါ'
}};
const tr=(k,p)=>{let s=(TX[LG]&&TX[LG][k])||TX.en[k]||k;if(p)for(const q in p)s=s.split('{'+q+'}').join(p[q]);return s};
const dn=n=>n==='မှတ်ချက်မရှိ'?tr('nonote'):n;
function langBox(){return '<h3>'+tr('lang')+'</h3><div class=fchips><button class="chip'+(LG=='en'?' on':'')+'" data-a=lang data-v=en>English</button><button class="chip'+(LG=='my'?' on':'')+'" data-a=lang data-v=my>မြန်မာ</button></div>'}
function applyLang(){document.documentElement.lang=LG;
 document.querySelectorAll('nav button').forEach(b=>{const k={t:'tabT',m:'tabM',h:'tabH'}[b.dataset.tab];if(k)b.textContent=tr(k)});
 const pi=document.getElementById('i');if(pi)pi.placeholder=tr('ph');
 document.querySelectorAll('[data-i]').forEach(n=>{n.textContent=tr(n.dataset.i)})}
function setLang(v){LG=v==='my'?'my':'en';localStorage['mony.lang']=LG;applyLang();render()}
const S={core:null,
 add(r){r.forEach(x=>db.tx.push({id:db.n++,k:EO?'out':x.k,a:x.a,n:x.n,d:day(x.dd)}));save()},
 del(i){undo=db.tx.splice(i,1)[0];save()},
 back(){db.tx.push(undo);db.tx.sort((a,b)=>a.id-b.id);undo=null;save()},
 edit(x,p,dd,plus){x.n=p.n;x.a=p.a;if(plus&&!EO)x.k='in';if(dd)x.d=day(dd);save()},
 restore(j){db=j;save()},
 poke(){}};
const SY='mony.sync.ok',isOk=()=>localStorage[SY]==='1',isLinked=()=>!!(S.core&&S.core.getSyncStatus().linked);
let rt;const rerender=()=>{clearTimeout(rt);rt=setTimeout(render,30)};
const store={getItem:k=>k===LS?JSON.stringify(db):localStorage.getItem(k),
 setItem:(k,v)=>{localStorage.setItem(k,v);if(k===LS){db=JSON.parse(v);rerender()}},
 removeItem:k=>localStorage.removeItem(k)};
const el=id=>document.getElementById(id),vis=(id,on)=>{el(id).style.display=on?'flex':'none'};
function syncMsg(m){if(m==='NOT_LINKED')return;
 if(m==='LINK_REVOKED'){toast(tr('revoked'));rerender()}
 else if(/Load failed|Failed to fetch|NetworkError|network/i.test(m))toast(tr('offline'));
 else toast(tr('syFail'))}
function syncBox(){if(!S.core)return'';const s=S.core.getSyncStatus();
 const op=localStorage['mony.syd']==='1'?' open':'',tg=` ontoggle="localStorage['mony.syd']=this.open?1:0"`;
 if(!s.linked)return `<details class=syd${op}${tg}><summary>${tr('syTitle')} · ${tr('syNot')}</summary><button class=btn data-a=lnk>${tr('syLink')}</button></details>`;
 const lt=s.lastSync?new Date(s.lastSync).toLocaleString('en-GB',{hour12:false,month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'-';
 return `<details class=syd${op}${tg}><summary>${tr('syTitle')} · ${tr('syOn')}</summary><div class=r><span>${tr('syLast')}</span><b>${lt}</b></div><div class=r><span>${tr('syPend')}</span><b>${s.pending}</b></div><div class=r><span>${tr('syRej')}</span><b>${s.rejected}</b></div><button class=btn data-a=snc>${tr('syNow')}</button><button class=btn data-a=sxp>${tr('syExp')}</button><button class=btn data-a=sdc>${tr('syDisc')}</button></details>`}
function openLink(){el('lk-code').value='';el('lk-err').textContent='';vis('lk',true);el('lk-code').focus()}
function openConfirm(){const n=S.core.getSyncStatus().pending;el('cf-t').innerHTML=tr('cfText',{n:'<b>'+n+'</b>'});vis('cf',true)}
function linkErr(e){const m=String(e&&e.message||'');
 if(/Invalid/i.test(m))return tr('eInvalid');
 if(/approved/i.test(m))return tr('eApproved');
 if(/Max devices/i.test(m))return tr('eMax');
 if(/Rate limit/i.test(m))return tr('eRate');
 if(/Load failed|Failed to fetch|NetworkError/i.test(m))return tr('offline');
 return tr('eGeneric')}
async function doLink(){const c=el('lk-code').value.trim();
 if(!/^[0-9]{6}$/.test(c)){el('lk-err').textContent=tr('lkBad');return}
 const b=el('lk-go');b.disabled=true;b.textContent=tr('lkWait');
 try{await S.core.redeemCode(c);localStorage[SY]='0';vis('lk',false);openConfirm();toast(tr('linked'))}
 catch(e){el('lk-err').textContent=linkErr(e)}finally{b.disabled=false;b.textContent=tr('lkGo')}}
async function goSync(){localStorage[SY]='1';vis('cf',false);render();try{await S.core.sync();toast(tr('syncDone'))}catch(e){}render()}
function noConfirm(){S.core.clearToken();localStorage.removeItem(SY);vis('cf',false);render()}
async function initSync(){try{
 if(LS!=='mony.v1')throw new Error('key mismatch');
 const m=await import('./sync-core.js');
 const local=['127.0.0.1','localhost'].includes(location.hostname)&&localStorage['mony.api'];
 const core=m.createSyncCore({...m.createBrowserDeps(),storage:store,apiBase:local||undefined,
  onChange:r=>{if(r&&r.error)syncMsg(r.error);rerender()}});
 core.migrateIfNeeded();
 S.core=core;
 S.add=r=>{r.forEach(x=>core.addEntry({k:EO?'out':x.k,a:x.a,n:x.n,d:day(x.dd)}));S.poke()};
 S.del=i=>{const e=db.tx[i];undo={...e};core.deleteEntry(e.id);S.poke()};
 S.back=()=>{core.restoreEntry(undo);undo=null;S.poke()};
 S.edit=(x,p,dd,plus)=>{core.updateEntry(x.id,{k:(plus&&!EO)?'in':x.k,a:p.a,n:p.n,d:dd?day(dd):x.d});S.poke()};
 S.restore=j=>{core.importBackup(JSON.stringify(j))};
 S.poke=()=>{if(isLinked()&&isOk())core.triggerSync()};
 if(isLinked()&&!isOk())openConfirm();else S.poke();
 addEventListener('online',()=>S.poke());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)S.poke()});
 rerender()}catch(e){console.warn('sync off:',e&&e.message)}}
const row=x=>`<div class="r row" data-rid="${x.id}"><span>${x.k=='in'?'➕ ':''}${E(dn(x.n))}</span><b>${M(x.a)}</b><div class=acts><button data-e="${x.id}">✏️</button><button data-x="${x.id}">🗑</button></div></div>`;
function toast(m,u){const t=$('#t');t.innerHTML=`<span>${m}</span>${u?'<button data-u=1>'+tr('undoBtn')+'</button>':''}`;t.style.display='flex';clearTimeout(tm);tm=setTimeout(()=>t.style.display='none',6000)}
const mo=()=>sum(x=>x.k=='out'&&x.d.startsWith(day().slice(0,7)));
function warn(){if(EO||!db.b)return'';const p=Math.floor(mo()*100/db.b);return p>=100?' · 🚨 ဘတ်ဂျက်ကျော်ပါပြီ':p>=80?` · ⚠️ ဘတ်ဂျက် ${p}%`:''}
function bud(o){if(!db.b)return'<button class=btn data-a=bud>🎯 လစဉ်ဘတ်ဂျက် သတ်မှတ်မယ်</button>';const p=Math.floor(o*100/db.b);
 return `<h3>🎯 ဘတ်ဂျက် ${M(db.b)}</h3><div style="height:10px;border-radius:6px;background:var(--l);overflow:hidden"><i style="display:block;height:100%;width:${Math.min(p,100)}%;background:${p>=100?'#e5484d':'var(--g)'}"></i></div><small>${p}% သုံးပြီး · ကျန် ${M(Math.max(db.b-o,0))}</small><button class=btn data-a=bud>✏️ ဘတ်ဂျက် ပြောင်းမယ်</button>`}
document.head.insertAdjacentHTML('beforeend','<style>.selbar{position:sticky;top:0;z-index:5;background:var(--c);border:1px solid var(--l);border-radius:12px;padding:10px;margin:6px 0}.selbar .sbtn{margin-top:8px;display:flex;gap:6px;flex-wrap:wrap}.sw{display:flex;align-items:center;gap:6px;border-radius:10px}.sw.on{background:rgba(128,128,128,.2)}.sw>*:last-child{flex:1}.sw button{display:none}h3[data-seld]{cursor:pointer}.cw{position:relative}.cw.done{opacity:.6}.cw.done::after{content:attr(data-cl);position:absolute;right:10px;top:2px;font-size:11px;color:var(--g)}.fchips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.chip.on{background:var(--g);color:#3b2a1a;border-color:var(--g)}.dh{display:flex;align-items:center;gap:10px;margin:18px 0 4px;font-size:14px}.dh .dt{margin-left:auto;font-weight:600;color:var(--t)}.cb{width:22px;height:22px;border:2px solid var(--m);border-radius:6px;flex:none;display:inline-block;position:relative;box-sizing:border-box}.cb.on{background:var(--g);border-color:var(--g)}.cb.on::after{content:"✓";position:absolute;inset:0;text-align:center;font-size:14px;line-height:18px;color:#3b2a1a;font-weight:700}.cb.some{border-color:var(--g)}.cb.some::after{content:"";position:absolute;left:4px;right:4px;top:8px;height:3px;background:var(--g);border-radius:2px}.r{padding:12px 0;border-bottom:1px solid rgba(128,128,128,.18)}.acts{display:none;gap:2px}.row.open .acts{display:flex}.row{cursor:pointer}.fchips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px}.fchips .chip{flex:none}.syd{margin:16px 0;border:1px solid var(--l);border-radius:12px;padding:4px 12px;background:var(--c)}.syd summary{padding:10px 0;color:var(--m)}body.selmode #f,body.selmode #ch{display:none}#sb{display:none}body.selmode #sb{display:block}#sb .sbi{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:2px 2px 8px}#sb .sbb{display:flex;gap:8px}#sb .sbm{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}#sb .chip{padding:10px 14px;border-radius:12px}#sb .pri{flex:1;background:var(--g);color:#3b2a1a;border-color:var(--g);font-weight:600}.cbw{padding:10px 12px 10px 0;margin:-10px 0 -10px -2px;cursor:pointer}.tg{cursor:pointer}.dh .ar{color:var(--m);width:14px;flex:none}.mh{margin-top:22px;font-size:15px}.mu{font-style:normal;color:var(--m);font-weight:400}.dd{font-size:14px}.sub{margin-left:12px}.old{margin:24px 0 4px;display:flex;align-items:center;gap:8px;color:var(--m);font-size:13px}.old input{margin-left:auto;font:inherit;font-size:13px;background:var(--c);color:var(--t);border:1px solid var(--l);border-radius:8px;padding:4px 6px}</style>');
let selMode=false;let selMenu=false;const sel=new Set();let hf='all';const rowC=x=>x.p?`<div class="cw done" data-cl="${tr('counted')}">${row(x)}</div>`:row(x);
function fchips(){const A=db.tx.filter(x=>!EO||x.k=='out'),T=A.filter(x=>!x.p),D=A.filter(x=>x.p),sp=l=>l.reduce((s,x)=>s+(x.k=='out'?x.a:0),0);
 const c=(k,lbl,l)=>`<button class="chip${hf==k?' on':''}" data-a=f${k}>${lbl} ${l.length}${hf==k?' · '+M(sp(l)):''}</button>`;
 return `<div class=fchips>${c('all',tr('fAll'),A)}${c('todo',tr('fTodo'),T)}${c('done',tr('fDone'),D)}</div>`}
function selSums(){let o=0,i=0,n=0,c=0;for(const x of db.tx)if(sel.has(x.id)){n++;if(x.p)c++;if(x.k=='in')i+=x.a;else o+=x.a}return{n,o,i,c}}
const openK=new Set();
function histAll(){return db.tx.filter(x=>(!EO||x.k=='out')&&(hf=='all'||(hf=='done')==!!x.p)).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:b.id-a.id)}
function histList(){const w=day(6);return histAll().filter(x=>x.d>=w||openK.has('d:'+x.d))}
function histHTML(){
 const A=histAll(),byd={},tot={};
 A.forEach(x=>{(byd[x.d]=byd[x.d]||[]).push(x);if(x.k=='out')tot[x.d]=(tot[x.d]||0)+x.a});
 const dates=Object.keys(byd).sort().reverse(),w=day(6),rec=dates.filter(d=>d>=w),old=dates.filter(d=>d<w);
 const cbw=d=>{if(!selMode)return'';const ids=byd[d].map(x=>x.id),k=ids.filter(i=>sel.has(i)).length,st=k==0?'':k==ids.length?' on':' some';return`<span class=cbw data-seld="${d}"><i class="cb${st}"></i></span>`};
 const rowsOf=d=>byd[d].map(x=>{const r=rowC(x);return selMode?`<div class="sw${sel.has(x.id)?' on':''}" data-sel="${x.id}"><i class="cb${sel.has(x.id)?' on':''}"></i>${r}</div>`:r}).join('');
 const lab=d=>{const n=Math.round((new Date(day())-new Date(d))/864e5);return(n==0?tr('todayL')+' · ':n==1?tr('yestL')+' · ':'')+d};
 let h=fchips()+(selMode?'':'<button class=btn data-a=selmode>'+tr('selBtn')+'</button>');
 if(!dates.length)return h+'<p class=e>'+tr('noHist')+'</p>';
 rec.forEach(d=>{h+=`<h3 class=dh data-dk="${d}">${cbw(d)}<span>${lab(d)}</span><span class=dt>${M(tot[d]||0)}</span></h3>`+rowsOf(d)});
 if(old.length){h+=`<div class=old><span>${tr('older')}</span><input type=date id=jd aria-label="${tr('older')}"></div>`;
  const mons={};old.forEach(d=>{(mons[d.slice(0,7)]=mons[d.slice(0,7)]||[]).push(d)});
  Object.keys(mons).sort().reverse().forEach(m=>{const ds=mons[m],mk='m:'+m,mop=openK.has(mk),mt=ds.reduce((s,d)=>s+(tot[d]||0),0);
   h+=`<h3 class="dh mh tg" data-ok="${mk}"><span class=ar>${mop?'▾':'▸'}</span><span>${m} <em class=mu>· ${tr('daysN',{n:ds.length})}</em></span><span class=dt>${M(mt)}</span></h3>`;
   if(mop)ds.forEach(d=>{const dk='d:'+d,o=openK.has(dk);
    h+=`<h3 class="dh dd tg" data-ok="${dk}">${cbw(d)}<span class=ar>${o?'▾':'▸'}</span><span>${d}</span><span class=dt>${M(tot[d]||0)}</span></h3>`+(o?`<div class=sub>${rowsOf(d)}</div>`:'')})})}
 return h}
document.addEventListener('click',e=>{if(tab!='h'||e.target.closest('button'))return;
 if(selMode){
  const w=e.target.closest('[data-sel]');
  if(w){const id=+w.dataset.sel;if(sel.has(id))sel.delete(id);else sel.add(id);render();return}
  const cb=e.target.closest('[data-seld]');
  if(cb){const ids=histAll().filter(x=>x.d==cb.dataset.seld).map(x=>x.id),all=ids.length&&ids.every(i=>sel.has(i));ids.forEach(i=>all?sel.delete(i):sel.add(i));render();return}
 }
 const hd=e.target.closest('[data-ok]');
 if(hd){const k=hd.dataset.ok;if(openK.has(k))openK.delete(k);else openK.add(k);render()}});
document.addEventListener('change',e=>{if(e.target.id!=='jd')return;const v=e.target.value;if(!v)return;
 if(!histAll().some(x=>x.d==v)){toast(tr('noDate'));e.target.value='';return}
 if(v<day(6)){openK.add('m:'+v.slice(0,7));openK.add('d:'+v)}
 render();setTimeout(()=>{const t=document.querySelector('[data-ok="d:'+v+'"]')||document.querySelector('[data-dk="'+v+'"]');if(t)t.scrollIntoView({block:'center'})},40)});
function updSel(){const on=selMode&&tab=='h';document.body.classList.toggle('selmode',on);const b=document.getElementById('sb');if(!b)return;
 if(!on){b.innerHTML='';return}
 const s=selSums(),v=EO?s.o:s.o-s.i;
 b.innerHTML=`<div class=sbi><b>${tr('selN',{n:s.n})} · ${M(v)}</b><small>${s.c?tr('selCounted',{n:s.c}):''}</small></div>${selMenu?`<div class=sbm><button class=chip data-a=selall>${tr('selAll')}</button><button class=chip data-a=selnone>${tr('selNone')}</button><button class=chip data-a=selunmark>${tr('unmarkBtn')}</button></div>`:''}<div class=sbb><button class="chip pri" data-a=selmark>${tr('markBtn')}</button><button class=chip data-a=selmenu>⋯</button><button class=chip data-a=selmode>✕</button></div>`}
document.addEventListener('click',e=>{if(selMode||e.target.closest('button'))return;const r=e.target.closest('.row[data-rid]');if(!r)return;const o=r.classList.contains('open');document.querySelectorAll('.row.open').forEach(n=>n.classList.remove('open'));if(!o)r.classList.add('open')});
function render(){const t=day(),ym=t.slice(0,7),out=sum(x=>x.k=='out'&&x.d==t),bal=sum(x=>x.k=='in')-sum(x=>x.k=='out');
 $('#sum').innerHTML=`<div><small>${tr('spentToday')}</small><b>${M(out)}</b></div>${selMode&&sel.size?`<div><small>${tr('selN',{n:selSums().n})}</small><b>${M(EO?selSums().o:selSums().o-selSums().i)}</b></div>`:EO?`<div><small>${tr('spentMonth')}</small><b>${M(mo())}</b></div>`:`<div><small>${tr('balance')}</small><b>${M(bal)}</b></div>`}`;
 document.querySelectorAll('nav button').forEach(b=>b.className=b.dataset.tab==tab?'on':'');let h='';
 if(tab=='t')h=db.tx.filter(x=>x.d==t&&(!EO||x.k=='out')).reverse().map(row).join('')||'<p class=e>'+tr('noToday')+'</p>';
 else if(tab=='m'){const i=sum(x=>x.k=='in'&&x.d.startsWith(ym)),o=sum(x=>x.k=='out'&&x.d.startsWith(ym)),g={};
  db.tx.filter(x=>x.k=='out'&&x.d.startsWith(ym)).forEach(x=>g[x.n]=(g[x.n]||0)+x.a);
  h=(EO?'':bud(o))+`<h3>${ym}</h3>${EO?'':`<div class=r><span>➕ ${tr('income')}</span><b>${M(i)}</b></div>`}<div class=r><span>➖ ${tr('spent')}</span><b>${M(o)}</b></div>${EO?'':`<div class=r><span>📈 ${tr('net')}</span><b>${M(i-o)}</b></div>`}<h3>🔥 ${tr('top')}</h3>`+
  Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,a])=>`<div class=r><span>${E(n)}</span><b>${M(a)}</b></div>`).join('')}
 else if(tab=='h'){h=histHTML()}
 else{const w=!db.lb||Date.now()-db.lb>12096e5;h=(w&&db.tx.length>20?'<p class=e>⚠️ '+tr('backupOld')+'</p>':'')+
  langBox()+'<button class=btn data-a=csv>📤 '+tr('csv')+'</button><button class=btn data-a=bak>💾 '+tr('bak')+'</button><button class=btn data-a=res>♻️ '+tr('res')+'</button><p class=e>'+tr('localNote')+'</p>'+syncBox()}
 $('#v').innerHTML=h;const seen=[];for(const x of [...db.tx].reverse()){if(x.k=='out'&&!seen.includes(x.n)&&seen.length<8)seen.push(x.n)}
 $('#ch').innerHTML=seen.map(n=>`<button class=chip data-c="${E(n)}">${E(n)}</button>`).join('');updSel()}
async function out(name,type,txt){const f=new File([txt],name,{type});try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return true}}catch(e){if(e.name=='AbortError')return false}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();return true}
$('#f').onsubmit=e=>{e.preventDefault();const r=parseAll($('#i').value,'out');if(!r.length){toast(tr('noAmount'));return}
 S.add(r);$('#i').value='';tab='t';render();toast(tr('saved',{n:r.length})+warn())};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab){tab=d.tab;if(tab!='h'){selMode=false;sel.clear()}render()}else if(d.x){const i=db.tx.findIndex(x=>x.id==d.x);if(i>=0){S.del(i);render();toast(tr('deleted'),1)}}
 else if(d.u&&undo){S.back();render();$('#t').style.display='none'}
 else if(d.e){const x=db.tx.find(y=>y.id==d.e);if(!x)return;const q=prompt(tr('editPrompt'),x.n+' '+x.a);if(q===null)return;
  const [dd,r]=splitDate(q.replace(/^[+\s]+/,'')),p=parseEntry(r);if(!p){toast(tr('noAmt2'));return}S.edit(x,p,dd,q.trim()[0]=='+');render();toast(tr('edited'))}
 else if(d.a=='bud'){const q=prompt('လစဉ် ဘတ်ဂျက် (ဥပမာ: 300000 သို့မဟုတ် ၃ သိန်း)',db.b||'');if(q===null)return;const p=parseEntry(q);if(!p){toast(tr('noAmt2'));return}db.b=p.a;save();render();toast('🎯 ဘတ်ဂျက် '+M(p.a))}
 else if(d.c){$('#i').value=d.c+' ';$('#i').focus()}
 else if(d.a=='csv'){const q=s=>'"'+String(s).replace(/"/g,'""')+'"';await out('mony.csv','text/csv','\ufeffdate,type,note,amount\n'+db.tx.map(x=>[x.d,x.k,q(x.n),x.a].join(',')).join('\n'))}
 else if(d.a=='bak'){if(await out('mony-backup-'+day()+'.json','application/json',JSON.stringify(db))){db.lb=Date.now();save();render()}}
 else if(d.a=='res')$('#file').click();else if(d.a=='lang'){setLang(d.v)}else if(d.a=='selmode'){selMode=!selMode;selMenu=false;sel.clear();render()}else if(d.a=='selmenu'){selMenu=!selMenu;render()}else if(d.a=='selall'){histList().forEach(x=>sel.add(x.id));render()}else if(d.a=='selnone'){sel.clear();render()}else if(d.a=='selmark'){let n=0;db.tx.forEach(x=>{if(sel.has(x.id)&&!x.p){x.p=1;n++}});sel.clear();if(n){save();toast(tr('marked',{n}))}else toast(tr('nothingMark'));render()}else if(d.a=='selunmark'){let n=0;db.tx.forEach(x=>{if(sel.has(x.id)&&x.p){x.p=0;n++}});sel.clear();if(n){save();toast(tr('unmarked',{n}))}else toast(tr('nothingUnmark'));render()}else if(d.a=='fall'){hf='all';render()}else if(d.a=='ftodo'){hf='todo';render()}else if(d.a=='fdone'){hf='done';render()}else if(d.a=='lnk'){openLink()}else if(d.a=='lkgo'){await doLink()}else if(d.a=='lkno'){vis('lk',false)}else if(d.a=='cfgo'){await goSync()}else if(d.a=='cfno'){noConfirm()}else if(d.a=='cfbk'){if(S.core){await out('mony-backup-'+day()+'.json','application/json',S.core.exportBackup());toast(tr('exported'))}}else if(d.a=='snc'){if(S.core){try{await S.core.sync();toast(tr('syncDone'))}catch(e){}render()}}else if(d.a=='sxp'){if(S.core){await out('mony-backup-'+day()+'.json','application/json',S.core.exportBackup());toast(tr('exported'))}}else if(d.a=='sdc'){if(S.core&&confirm(tr('syDiscQ'))){S.core.clearToken();localStorage.removeItem(SY);render();toast(tr('unlinked'))}}});
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(!Array.isArray(j.tx))throw 0;
 if(confirm(tr('restoreQ'))){S.restore(j);render();toast(tr('restored'))}}catch(x){toast(tr('badBackup'))}e.target.value=''};
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
(()=>{const f=document.querySelector('footer'),b=document.createElement('div');b.id='sb';f.prepend(b)})();applyLang();render();initSync()}
