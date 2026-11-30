const LS='mony.v1',DG='၀၁၂၃၄၅၆၇၈၉',U={k:1e3,K:1e3,'ထောင်':1e3,'သောင်း':1e4,'သိန်း':1e5,'သန်း':1e6};
const toA=s=>s.replace(/[၀-၉]/g,c=>DG.indexOf(c));
const AMT=/(\d[\d,]*(?:\.\d+)?)\s*(ထောင်|သောင်း|သိန်း|သန်း|[kK](?![A-Za-z]))?/g;
function parseEntry(t){t=toA(t);let m,l=null;AMT.lastIndex=0;while((m=AMT.exec(t)))l=m;if(!l)return null;
 const a=Math.round(parseFloat(l[1].replace(/,/g,''))*(U[l[2]]||1));if(!(a>0))return null;
 const n=(t.slice(0,l.index)+' '+t.slice(l.index+l[0].length)).replace(/^[\s+\-−]+|[\s+\-−]+$/g,'').replace(/\s+/g,' ')||'မှတ်ချက်မရှိ';return{a,n}}
function splitDate(s){s=toA(s.trim());let m=s.match(/^(?:မနေ့က|မနေ့)\s*/);if(m)return[1,s.slice(m[0].length)];
 m=s.match(/^(\d+)\s*ရက်က\s*/);if(m)return[+m[1],s.slice(m[0].length)];return[0,s]}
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
 if(m==='LINK_REVOKED'){toast('ဒီဖုန်းကို ဖြုတ်ထားပါတယ်။ ပြန်ချိတ်ပါ။');rerender()}
 else if(/Load failed|Failed to fetch|NetworkError|network/i.test(m))toast('အင်တာနက် မရပါ၊ နောက်မှ ပြန်ကြိုးစားပါမယ်။');
 else toast('❌ Sync မအောင်မြင်ပါ')}
function syncBox(){if(!S.core)return'';const s=S.core.getSyncStatus();let h='<h3>☁️ Bot နဲ့ ချိတ်ဆက်မှု</h3>';
 if(!s.linked)return h+'<p class=e>မချိတ်ရသေးပါ</p><button class=btn data-a=lnk>🔗 ချိတ်ဆက်မယ်</button>';
 const t=s.lastSync?new Date(s.lastSync).toLocaleString('en-GB',{hour12:false,month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'-';
 return h+`<div class=r><span>✅ ချိတ်ထားပါတယ်</span></div><div class=r><span>နောက်ဆုံး Sync</span><b>${t}</b></div><div class=r><span>မပို့ရသေးတာ</span><b>${s.pending}</b></div><div class=r><span>လက်မခံတာ</span><b>${s.rejected}</b></div><button class=btn data-a=snc>🔄 အခု Sync လုပ်မယ်</button><button class=btn data-a=sxp>📤 JSON Backup ထုတ်မယ်</button><button class=btn data-a=sdc>🔌 ဒီဖုန်းကို ဖြုတ်မယ်</button>`}
function openLink(){el('lk-code').value='';el('lk-err').textContent='';vis('lk',true);el('lk-code').focus()}
function openConfirm(){el('cf-n').textContent=S.core.getSyncStatus().pending;vis('cf',true)}
function linkErr(e){const m=String(e&&e.message||'');
 if(/Invalid/i.test(m))return'ကုဒ် မမှန်ပါ၊ သက်တမ်းကုန်သွားပါပြီ၊ ဒါမှမဟုတ် သုံးပြီးသားပါ။ Telegram မှာ ကုဒ်အသစ် ယူပါ။';
 if(/approved/i.test(m))return'ဒီအကောင့်ကို Bot မှာ ခွင့်ပြုထားခြင်း မရှိသေးပါ။';
 if(/Max devices/i.test(m))return'Device ၅ ခု ပြည့်နေပါပြီ။ Telegram မှာ /unlink သုံးပါ။';
 if(/Rate limit/i.test(m))return'ခဏနေမှ ပြန်စမ်းပါ။';
 if(/Load failed|Failed to fetch|NetworkError/i.test(m))return'အင်တာနက် မရပါ၊ နောက်မှ ပြန်ကြိုးစားပါမယ်။';
 return'ချိတ်ဆက်လို့ မရပါ'}
async function doLink(){const c=el('lk-code').value.trim();
 if(!/^[0-9]{6}$/.test(c)){el('lk-err').textContent='ကုဒ် ၆ လုံး (ဂဏန်း) ထည့်ပါ။';return}
 const b=el('lk-go');b.disabled=true;b.textContent='ချိတ်ဆက်နေပါတယ်...';
 try{await S.core.redeemCode(c);localStorage[SY]='0';vis('lk',false);openConfirm();toast('✅ ချိတ်ဆက်ပြီးပါပြီ')}
 catch(e){el('lk-err').textContent=linkErr(e)}finally{b.disabled=false;b.textContent='ချိတ်ဆက်မယ်'}}
async function goSync(){localStorage[SY]='1';vis('cf',false);render();try{await S.core.sync();toast('✅ Sync ပြီးပါပြီ')}catch(e){}render()}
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
const row=x=>`<div class=r><span>${x.k=='in'?'➕':'➖'} ${E(x.n)}<small>${x.d}</small></span><b>${M(x.a)}</b><button data-e="${x.id}">✏️</button><button data-x="${x.id}">🗑</button></div>`;
function toast(m,u){const t=$('#t');t.innerHTML=`<span>${m}</span>${u?'<button data-u=1>↩️ ပြန်ထည့်</button>':''}`;t.style.display='flex';clearTimeout(tm);tm=setTimeout(()=>t.style.display='none',6000)}
const mo=()=>sum(x=>x.k=='out'&&x.d.startsWith(day().slice(0,7)));
function warn(){if(EO||!db.b)return'';const p=Math.floor(mo()*100/db.b);return p>=100?' · 🚨 ဘတ်ဂျက်ကျော်ပါပြီ':p>=80?` · ⚠️ ဘတ်ဂျက် ${p}%`:''}
function bud(o){if(!db.b)return'<button class=btn data-a=bud>🎯 လစဉ်ဘတ်ဂျက် သတ်မှတ်မယ်</button>';const p=Math.floor(o*100/db.b);
 return `<h3>🎯 ဘတ်ဂျက် ${M(db.b)}</h3><div style="height:10px;border-radius:6px;background:var(--l);overflow:hidden"><i style="display:block;height:100%;width:${Math.min(p,100)}%;background:${p>=100?'#e5484d':'var(--g)'}"></i></div><small>${p}% သုံးပြီး · ကျန် ${M(Math.max(db.b-o,0))}</small><button class=btn data-a=bud>✏️ ဘတ်ဂျက် ပြောင်းမယ်</button>`}
document.head.insertAdjacentHTML('beforeend','<style>.selbar{position:sticky;top:0;z-index:5;background:var(--c);border:1px solid var(--l);border-radius:12px;padding:10px;margin:6px 0}.selbar .sbtn{margin-top:8px;display:flex;gap:6px;flex-wrap:wrap}.sw{display:flex;align-items:center;gap:6px;border-radius:10px}.sw.on{background:rgba(128,128,128,.2)}.sw>*:last-child{flex:1}.sw button{display:none}h3[data-seld]{cursor:pointer}.cw{position:relative}.cw.done{opacity:.6}.cw.done::after{content:"✓ ပေါင်းပြီး";position:absolute;right:10px;top:2px;font-size:11px;color:var(--g)}.fchips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}</style>');
let selMode=false;const sel=new Set();let hf='all';const rowC=x=>x.p?`<div class="cw done">${row(x)}</div>`:row(x);
function fchips(){const A=db.tx.filter(x=>!EO||x.k=='out'),T=A.filter(x=>!x.p),D=A.filter(x=>x.p),sp=l=>l.reduce((s,x)=>s+(x.k=='out'?x.a:0),0),m=k=>hf==k?'● ':'';
 return `<div class=fchips><button class=chip data-a=fall>${m('all')}အားလုံး (${A.length})</button><button class=chip data-a=ftodo>${m('todo')}မပေါင်းရသေး (${T.length}) · ${M(sp(T))}</button><button class=chip data-a=fdone>${m('done')}ပေါင်းပြီး (${D.length}) · ${M(sp(D))}</button></div>`}
function selSums(){let o=0,i=0,n=0,c=0;for(const x of db.tx)if(sel.has(x.id)){n++;if(x.p)c++;if(x.k=='in')i+=x.a;else o+=x.a}return{n,o,i,c}}
function histList(){return db.tx.filter(x=>(!EO||x.k=='out')&&(hf=='all'||(hf=='done')==!!x.p)).slice(-150).reverse()}
function histHTML(){
 const L=histList(),tot={};L.forEach(x=>{if(x.k=='out')tot[x.d]=(tot[x.d]||0)+x.a});
 let bar='<button class=btn data-a=selmode>☑️ ရွေးပြီး ပေါင်းမယ်</button>';
 if(selMode){const s=selSums();bar=`<div class=selbar><b>ရွေးထား ${s.n} ခု</b> · ➖ ${M(s.o)}${s.c?` · ✓ ${s.c} ခု ပေါင်းပြီးသား`:''}${s.i?` · ➕ ${M(s.i)}`:''}<div class=sbtn><button class=chip data-a=selall>အားလုံးရွေး</button><button class=chip data-a=selnone>ရွေးတာ ဖယ်</button><button class=chip data-a=selmark>✔ ပေါင်းပြီးအဖြစ် မှတ်မယ်</button><button class=chip data-a=selunmark>↩ မမှတ်တော့ဘူး</button><button class=chip data-a=selmode>ပိတ်မယ်</button></div></div>`}
 let last='';
 const rows=L.map(x=>{const hd=x.d!=last?`<h3 data-seld="${x.d}">${x.d} · ➖ ${M(tot[x.d]||0)}</h3>`:'';last=x.d;const r=rowC(x);
  return hd+(selMode?`<div class="sw${sel.has(x.id)?' on':''}" data-sel="${x.id}"><span>${sel.has(x.id)?'☑️':'⬜'}</span>${r}</div>`:r)}).join('');
 return fchips()+bar+(rows||'<p class=e>မှတ်တမ်း မရှိသေးပါ</p>')}
document.addEventListener('click',e=>{if(!selMode||tab!='h'||e.target.closest('button'))return;const w=e.target.closest('[data-sel]'),hd=e.target.closest('[data-seld]');
 if(w){const id=+w.dataset.sel;if(sel.has(id))sel.delete(id);else sel.add(id);render()}
 else if(hd){const ids=histList().filter(x=>x.d==hd.dataset.seld).map(x=>x.id),all=ids.every(i=>sel.has(i));ids.forEach(i=>all?sel.delete(i):sel.add(i));render()}});
function render(){const t=day(),ym=t.slice(0,7),out=sum(x=>x.k=='out'&&x.d==t),bal=sum(x=>x.k=='in')-sum(x=>x.k=='out');
 $('#sum').innerHTML=`<div><small>ယနေ့ သုံးငွေ</small><b>${M(out)}</b></div>${selMode&&sel.size?`<div><small>ရွေးထား ${selSums().n} ခု</small><b>${M(EO?selSums().o:selSums().o-selSums().i)}</b></div>`:EO?`<div><small>ဒီလ သုံးငွေ</small><b>${M(mo())}</b></div>`:`<div><small>လက်ကျန်</small><b>${M(bal)}</b></div>`}`;
 document.querySelectorAll('nav button').forEach(b=>b.className=b.dataset.tab==tab?'on':'');let h='';
 if(tab=='t')h=db.tx.filter(x=>x.d==t&&(!EO||x.k=='out')).reverse().map(row).join('')||'<p class=e>ယနေ့ မှတ်တမ်း မရှိသေးပါ</p>';
 else if(tab=='m'){const i=sum(x=>x.k=='in'&&x.d.startsWith(ym)),o=sum(x=>x.k=='out'&&x.d.startsWith(ym)),g={};
  db.tx.filter(x=>x.k=='out'&&x.d.startsWith(ym)).forEach(x=>g[x.n]=(g[x.n]||0)+x.a);
  h=(EO?'':bud(o))+`<h3>${ym}</h3>${EO?'':`<div class=r><span>➕ ဝင်ငွေ</span><b>${M(i)}</b></div>`}<div class=r><span>➖ သုံးငွေ</span><b>${M(o)}</b></div>${EO?'':`<div class=r><span>📈 ကျန်ငွေ</span><b>${M(i-o)}</b></div>`}<h3>🔥 အများဆုံး</h3>`+
  Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,a])=>`<div class=r><span>${E(n)}</span><b>${M(a)}</b></div>`).join('')}
 else if(tab=='h'){h=histHTML()}
 else{const w=!db.lb||Date.now()-db.lb>12096e5;h=(w&&db.tx.length>20?'<p class=e>⚠️ Backup မလုပ်တာ ကြာပါပြီ</p>':'')+
  '<button class=btn data-a=csv>📤 Excel (CSV) ထုတ်မယ်</button><button class=btn data-a=bak>💾 Backup သိမ်းမယ်</button><button class=btn data-a=res>♻️ Backup ပြန်ထည့်မယ်</button><p class=e>စာရင်းတွေက ဒီဖုန်းထဲမှာပဲ သိမ်းပါတယ်</p>'+syncBox()}
 $('#v').innerHTML=h;const seen=[];for(const x of [...db.tx].reverse()){if(x.k=='out'&&!seen.includes(x.n)&&seen.length<8)seen.push(x.n)}
 $('#ch').innerHTML=seen.map(n=>`<button class=chip data-c="${E(n)}">${E(n)}</button>`).join('')}
async function out(name,type,txt){const f=new File([txt],name,{type});try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return true}}catch(e){if(e.name=='AbortError')return false}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();return true}
$('#f').onsubmit=e=>{e.preventDefault();const r=parseAll($('#i').value,'out');if(!r.length){toast('ပမာဏ မတွေ့ပါ 🤔 ဥပမာ: ထမင်း 3000');return}
 S.add(r);$('#i').value='';tab='t';render();toast(`✅ ${r.length} ခု မှတ်ပြီးပါပြီ`+warn())};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab){tab=d.tab;if(tab!='h'){selMode=false;sel.clear()}render()}else if(d.x){const i=db.tx.findIndex(x=>x.id==d.x);if(i>=0){S.del(i);render();toast('🗑 ဖျက်ပြီး',1)}}
 else if(d.u&&undo){S.back();render();$('#t').style.display='none'}
 else if(d.e){const x=db.tx.find(y=>y.id==d.e);if(!x)return;const q=prompt('ပြင်ပါ (ဥပမာ: ထမင်း 3500)',x.n+' '+x.a);if(q===null)return;
  const [dd,r]=splitDate(q.replace(/^[+\s]+/,'')),p=parseEntry(r);if(!p){toast('ပမာဏ မတွေ့ပါ');return}S.edit(x,p,dd,q.trim()[0]=='+');render();toast('✏️ ပြင်ပြီးပါပြီ')}
 else if(d.a=='bud'){const q=prompt('လစဉ် ဘတ်ဂျက် (ဥပမာ: 300000 သို့မဟုတ် ၃ သိန်း)',db.b||'');if(q===null)return;const p=parseEntry(q);if(!p){toast('ပမာဏ မတွေ့ပါ');return}db.b=p.a;save();render();toast('🎯 ဘတ်ဂျက် '+M(p.a))}
 else if(d.c){$('#i').value=d.c+' ';$('#i').focus()}
 else if(d.a=='csv'){const q=s=>'"'+String(s).replace(/"/g,'""')+'"';await out('mony.csv','text/csv','\ufeffdate,type,note,amount\n'+db.tx.map(x=>[x.d,x.k,q(x.n),x.a].join(',')).join('\n'))}
 else if(d.a=='bak'){if(await out('mony-backup-'+day()+'.json','application/json',JSON.stringify(db))){db.lb=Date.now();save();render()}}
 else if(d.a=='res')$('#file').click();else if(d.a=='selmode'){selMode=!selMode;sel.clear();render()}else if(d.a=='selall'){histList().forEach(x=>sel.add(x.id));render()}else if(d.a=='selnone'){sel.clear();render()}else if(d.a=='selmark'){let n=0;db.tx.forEach(x=>{if(sel.has(x.id)&&!x.p){x.p=1;n++}});sel.clear();if(n){save();toast('✔ ပေါင်းပြီးအဖြစ် '+n+' ခု မှတ်ပြီးပါပြီ')}else toast('မှတ်စရာ မရှိပါ');render()}else if(d.a=='selunmark'){let n=0;db.tx.forEach(x=>{if(sel.has(x.id)&&x.p){x.p=0;n++}});sel.clear();if(n){save();toast('↩ '+n+' ခု ပြန်ဖြုတ်ပြီးပါပြီ')}else toast('ဖြုတ်စရာ မရှိပါ');render()}else if(d.a=='fall'){hf='all';render()}else if(d.a=='ftodo'){hf='todo';render()}else if(d.a=='fdone'){hf='done';render()}else if(d.a=='lnk'){openLink()}else if(d.a=='lkgo'){await doLink()}else if(d.a=='lkno'){vis('lk',false)}else if(d.a=='cfgo'){await goSync()}else if(d.a=='cfno'){noConfirm()}else if(d.a=='cfbk'){if(S.core){await out('mony-backup-'+day()+'.json','application/json',S.core.exportBackup());toast('📤 Export ပြီးပါပြီ')}}else if(d.a=='snc'){if(S.core){try{await S.core.sync();toast('✅ Sync ပြီးပါပြီ')}catch(e){}render()}}else if(d.a=='sxp'){if(S.core){await out('mony-backup-'+day()+'.json','application/json',S.core.exportBackup());toast('📤 Export ပြီးပါပြီ')}}else if(d.a=='sdc'){if(S.core&&confirm('ဒီဖုန်းကို Bot နဲ့ ချိတ်ဆက်မှုကနေ ဖြုတ်မလား? ဖုန်းထဲက စာရင်းတွေ မပျက်ပါဘူး။ Bot ဘက်က device ကို ဖြုတ်ချင်ရင် Telegram မှာ /unlink သုံးပါ။')){S.core.clearToken();localStorage.removeItem(SY);render();toast('🔌 ဖြုတ်ပြီးပါပြီ')}}});
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(!Array.isArray(j.tx))throw 0;
 if(confirm('ဒီဖုန်းထဲက စာရင်းအားလုံးကို Backup နဲ့ အစားထိုးမလား?')){S.restore(j);render();toast('♻️ ပြန်ထည့်ပြီး')}}catch(x){toast('Backup ဖိုင် မမှန်ပါ')}e.target.value=''};
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
render();initSync()}
