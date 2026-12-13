import {ic,glyph,mark} from './icons.js';
import {TENANTS,SITES,ASSETS,OPERATORS,ALERTS,PLANS,WORK,LEDGER,ROUTE,byId,hours24,series} from './data.js';
import {spark,area,bars,gauge,donut} from './charts.js';
import {stateBlock,skeletonRows} from './states.js';

const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const S={tel:'1 h',cat:'All',rank:'Balanced',mtype:'All',masset:null,alert:'AL-7741',focus:false,lay:{fence:true,route:true,cluster:true,names:true},q:'',tenant:TENANTS[0],sel:'EX-204',filter:'all',cls:'all',view:new URLSearchParams(location.search).get('state')||'live'};
const STL={working:['ok','Working'],idle:['idle','Idle'],fault:['crit','Fault'],offline:['off','Offline'],transit:['info','In transit']};
const bdg=st=>`<span class="bdg ${STL[st][0]}">${STL[st][1]}</span>`;
const OWN={owned:['plain off','Owned'],'rented-in':['plain violet','Rented in'],'rented-out':['plain amber','Rented out']};
const own=a=>{const o=ownOf(a);return `<span class="bdg ${OWN[o][0]}">${OWN[o][1]}</span>`};
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const SCOPE={ngc:()=>true,hal:a=>a.own==='rented-in',bwj:a=>a.site==='RBC'};
const fleet=()=>ASSETS.filter(SCOPE[S.tenant.id]);
const inFleet=id=>fleet().some(a=>a.id===id);
const ownOf=a=>S.tenant.id==='hal'?'rented-out':a.own;
const openAlerts=()=>ALERTS.filter(a=>inFleet(a.t.split(' · ').pop()));
const ops=()=>S.tenant.id==='ngc'?OPERATORS:[...new Set(fleet().map(a=>a.op).filter(Boolean))];
const work=()=>WORK.map(c=>({col:c.col,items:c.items.filter(i=>inFleet(i[1]))}));
const unack=()=>openAlerts().filter(a=>!a.ack).length;
const sel=()=>inFleet(S.sel)?byId(S.sel):fleet()[0];
const cnt=st=>fleet().filter(a=>a.st===st).length;
const TEN={ngc:{del:'21 / 24',avail:93.4,down:18260,dh:[41,63]},hal:{del:'6 / 7',avail:95.1,down:6120,dh:[14,22]},bwj:{del:'5 / 6',avail:91.8,down:5480,dh:[12,19]}};
const alertAsset=a=>a.t.split(' · ').pop();
const ICO={all:'layers',working:'pulse',idle:'clock',fault:'alert',offline:'wifiOff','rented-in':'swap','rented-out':'doc',All:'layers',Health:'flame',Security:'fence',Operations:'clock',Commercial:'dollar',Delivery:'route',Device:'wifiOff',Balanced:'filter',Fastest:'bolt',Cheapest:'dollar','1 h':'clock',Shift:'users','7 d':'cal',Preventive:'wrench',Defects:'alert',Inspections:'eye'};
const segs=(key,vals)=>vals.map(v=>`<button class="${S[key]===v?'on':''}" data-set="${key}=${v}" aria-pressed="${S[key]===v}">${ic(ICO[v])}${v}</button>`).join('');
const chips=(key,vals,lab=v=>v)=>vals.map(v=>`<button class="chip ${S[key]===v?'on':''}" data-set="${key}=${v}" aria-pressed="${S[key]===v}">${ic(ICO[v])}${lab(v)}</button>`).join('');
const skKpi=n=>`<div class="grid" style="grid-template-columns:repeat(${n},1fr);margin-bottom:16px">${Array(n).fill(`<div class="card kpi"><div class="sk" style="width:50%"></div><div class="sk" style="height:34px;width:60%"></div><div class="sk" style="width:80%"></div></div>`).join('')}</div>`;
const kpis=(n,html)=>S.view==='loading'?skKpi(n):S.view!=='live'?'':`<div class="grid" style="grid-template-columns:repeat(${n},1fr);margin-bottom:16px">${html}</div>`;
const toast=m=>{const t=$('#toast');t.innerHTML=ic('check')+`<span>${m}</span>`;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2400)};
const nav=()=>[['Operate',[['dashboard','dash','Fleet dashboard'],['map','map','Live map'],['telemetry','pulse','Telemetry'],['alerts','bell','Alerts & plans',unack(),'c']]],
 ['Manage',[['assets','truck','Vehicles & equipment',fleet().length],['operators','users','Drivers & operators'],['maintenance','wrench','Maintenance',work()[1].items.length,'c'],['ledger','ledger','Rental ledger']]],
 ['Design',[['system','layers','System & states']]]];
const TITLES={dashboard:'Fleet dashboard',map:'Live map',telemetry:'Machine telemetry',alerts:'Alerts & alternative plans',assets:'Vehicles & equipment',operators:'Drivers & operators',maintenance:'Maintenance',ledger:'Rental hours ledger',system:'System & states'};

function shell(route){
 const t=S.tenant;
 return `<aside class="side">
  <a class="brand" href="#/dashboard">${mark}<div><b>Gantry</b><span>FLEET OS</span></div></a>
  <button class="tenant" id="tenant" aria-haspopup="listbox"><span class="av">${t.av}</span><span><b>${t.name}</b><small>${t.plan.split(' · ')[0]} · ${fleet().length} assets</small></span>${ic('chev')}
   <div class="tmenu" role="listbox">${TENANTS.map(x=>`<div data-t="${x.id}" role="option"><span>${x.name}</span><span class="dim mono">${x.role}</span></div>`).join('')}</div></button>
  <nav class="nav">${nav().map(([h,items])=>`<h6>${h}</h6>`+items.map(([r,i,l,n,c])=>`<a href="#/${r}" class="${r===route?'on':''}">${ic(i)}<span>${l}</span>${n?`<em class="${c||''}">${n}</em>`:''}</a>`).join('')).join('')}</nav>
  <div class="simnote">Concept prototype · simulated data</div>
  <div class="foot"><span class="av">AK</span><div><b>Asha Kolar</b><div class="dim" style="font-size:11.5px">${t.role}</div></div></div>
 </aside>
 <header class="top"><div><div class="crumb">${t.name} / ${route==='system'?'Design':'Operations'}</div><h1>${TITLES[route]}</h1></div><span class="sp"></span>
  <label class="search">${ic('search')}<input id="gsearch" placeholder="Search asset, operator, work order" aria-label="Search"><kbd>/</kbd></label>
  <span class="live ${S.view==='error'&&route!=='system'?'bad':''}"><i></i>${route==='system'||S.view==='live'||S.view==='empty'?'LIVE · 5 S':S.view==='error'?'OFFLINE · RETRYING':'SYNCING'}</span>
  <div class="seg" id="viewstate" title="Preview screen states" ${route==='system'?'hidden':''}>${['live','loading','empty','error'].map(v=>`<button data-v="${v}" class="${S.view===v?'on':''}">${ic({live:'pulse',loading:'refresh',empty:'inbox',error:'alert'}[v])}${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div>
  <a class="btn" href="#/alerts">${ic('bell')}Alerts <span class="bdg crit plain">${unack()}</span></a>
 </header>
 <main class="main" id="main"></main>`;
}

/* ---------- screens ---------- */
const kpi=(l,i,v,d,sp,hot)=>`<div class="card kpi ${hot?'hot':''}"><label>${ic(i)}${l}</label><div class="v">${v}</div><div class="d">${d}</div>${sp||''}</div>`;
const alertRow=a=>`<div><span class="sev ${a.sev}">${ic(a.icon)}</span><div style="min-width:0"><b>${a.t}</b><p>${a.d}</p><div class="row wrap" style="margin-top:8px"><span class="bdg plain ${a.sev}">${a.cost}</span><a class="btn sm" href="#/alerts" data-alert="${a.id}">${ic('right')}${a.act}</a></div></div><time>${a.time}</time></div>`;

function dashboard(){
 const A=fleet(),w=cnt('working'),i=cnt('idle'),f=cnt('fault'),o=cnt('offline'),tr=cnt('transit');
 const util=Math.round(A.reduce((x,a)=>x+a.util,0)/A.length),idleCost=A.reduce((x,a)=>x+a.idle*a.rate,0),rent=A.filter(a=>a.own==='rented-in').reduce((x,a)=>x+a.rate*8*22,0),AL=openAlerts(),crit=AL.filter(a=>a.sev==='crit').length,fuelL=Math.round(A.reduce((x,a)=>x+a.eng*Math.min(30,8+a.rate/20),0));
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 return `<div class="grid" style="grid-template-columns:repeat(5,1fr)">
  ${kpi('Assets reporting','truck',`${A.length-o}<small>/ ${A.length}</small>`,`<span class="up">${w} working</span> · ${tr} in transit`,spark(series(20,44,2,3),'var(--ok)'))}
  ${kpi('Utilisation today','pulse',`${util}<small>%</small>`,`<span class="${util>=64?'up':'down'}">${util>=64?'+':''}${util-64} pt</span> vs plan 64 %`,spark(series(20,62,5,5)))}
  ${kpi('Idle cost today','clock',money(idleCost),`<span class="down">${A.filter(a=>a.idle>2).length} over 2 h</span> · ${i} idling now`,spark(series(20,30,9,9),'var(--idle)'),true)}
  ${kpi(S.tenant.id==='hal'?'Hire revenue':'Rental exposure','dollar',`$${(rent/1000).toFixed(1)}<small>k</small>`,`per month · ${A.filter(a=>a.own==='rented-in').length} hires · 1 disputed`,spark(series(20,70,6,11),'var(--violet)'))}
  ${kpi('Open critical','alert',`${crit}`,`<span class="down">${unack()} awaiting ack</span> · p95 delivery 41 s`,spark(series(20,3,2,13),'var(--crit)'))}
 </div>
 <div class="grid" style="grid-template-columns:1.55fr 1fr;margin-top:16px">
  <div class="card"><header><h3>Productive vs idle hours</h3><small>THIS WEEK · ALL SITES</small><span class="sp"></span><div class="legend"><span><i style="background:var(--ok)"></i>Productive</span><span><i style="background:var(--idle)"></i>Idle</span></div><button class="btn sm ghost" data-toast="Export queued: utilisation.csv">${ic('download')}Export CSV</button></header>
   <div class="body">${bars([[212,48],[236,52],[198,71],[244,44],[229,58],[96,21],[40,9]],{labels:days,h:190})}</div></div>
  <div class="card"><header><h3>Fleet status</h3><small>${A.length} ASSETS</small></header><div class="body row" style="gap:24px">
   <div style="position:relative">${donut([{v:w,c:'var(--ok)'},{v:i,c:'var(--idle)'},{v:tr,c:'var(--info)'},{v:f,c:'var(--crit)'},{v:o,c:'var(--off)'}])}<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div><div style="font:600 30px/1 var(--f-display)">${Math.round(w/A.length*100)}%</div><div class="dim mono" style="font-size:10px">WORKING</div></div></div></div>
   <dl class="kv" style="flex:1">${[['working',w],['idle',i],['transit',tr],['fault',f],['offline',o]].map(([s,n])=>`<dt>${bdg(s)}</dt><dd>${n}</dd>`).join('')}</dl></div>
   <div class="body" style="border-top:1px solid var(--line)"><div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="dim mono" style="font-size:11px">OWNERSHIP MIX</span><span class="mono muted" style="font-size:11px">${['owned','rented-in','rented-out'].map(k=>A.filter(a=>ownOf(a)===k).length).join(' / ')}</span></div>
   <div class="split">${[['owned','var(--off)'],['rented-in','var(--violet)'],['rented-out','var(--amber)']].map(([k,c])=>`<i style="width:${A.filter(a=>ownOf(a)===k).length/A.length*100}%;background:${c}"></i>`).join('')}</div>
   <div class="legend" style="margin-top:10px"><span><i style="background:var(--off)"></i>Owned</span><span><i style="background:var(--violet)"></i>Rented in</span><span><i style="background:var(--amber)"></i>Rented out</span></div></div></div>
 </div>
 <div class="grid" style="grid-template-columns:1.1fr 1fr 1fr;margin-top:16px">
  <div class="card"><header><h3>Needs attention</h3><span class="sp"></span><a class="btn sm ghost" href="#/alerts">${ic('right')}View all alerts</a></header><div class="list">${AL.length?AL.slice(0,3).map(alertRow).join(''):stateBlock('empty','check','All clear','No open alerts for this workspace.')}</div></div>
  <div class="card"><header><h3>Projects</h3><small>PLANNED VS ACTUAL</small></header><div class="body" style="display:flex;flex-direction:column;gap:16px">
   ${SITES.filter(s=>s.budget&&A.some(a=>a.site===s.code)).map((s,k)=>{const p=Math.round(s.spent/s.budget*100);const n=A.filter(a=>a.site===s.code).length;return `<div><div class="row" style="justify-content:space-between"><b>${s.name}</b><span class="mono muted">${money(s.spent*1e5)} / ${money(s.budget*1e5)}</span></div><div class="bar" style="margin:8px 0 6px"><i class="${p>75?'crit':'ok'}" style="width:${p}%"></i></div><div class="row dim mono" style="font-size:11px;justify-content:space-between"><span>${n} assets · util ${[71,64,58][k]} % (plan ${[66,70,60][k]} %)</span><span>${p} % of equipment budget</span></div></div>`}).join('')}
   <a class="btn sm" href="#/map" style="align-self:flex-start">${ic('map')}Open sites on map</a></div></div>
  <div class="card"><header><h3>Fleet activity</h3><small>ENGINES ON · LAST 24 H</small></header><div class="body">${area([{d:hours24,c:'var(--amber)',fill:true}],{h:150,w:420,labels:['00','06','12','18','24']})}
   <dl class="kv" style="margin-top:12px"><dt>Fuel burned today</dt><dd>${fuelL.toLocaleString('en-US')} L</dd><dt>Deliveries on time</dt><dd>${TEN[S.tenant.id].del}</dd><dt>Services due in 7 days</dt><dd>${work()[0].items.length}</dd><dt>Trackers stale &gt; 15 min</dt><dd>${o}</dd></dl></div></div>
 </div>`;
}

function assetRows(list){return list.map(a=>`<tr data-id="${a.id}" tabindex="0" class="${a.id===sel().id?'sel':''}"><td><div class="asset-cell"><span class="glyph">${glyph(a.k)}</span><div><b>${a.id}</b><small>${a.model} · ${a.label}</small></div></div></td><td>${bdg(a.st)}</td><td>${own(a)}</td><td>${a.siteName}</td><td>${a.op?a.op.name:'<span class="dim">Unassigned</span>'}</td><td class="r mono">${a.prod} / ${a.idle} h</td><td class="hm"><div class="row" style="gap:8px"><div class="bar" style="width:70px"><i class="${a.fuel<25?'crit':''}" style="width:${a.fuel}%"></i></div><span class="mono muted">${a.fuel}%</span></div></td><td class="r mono ${a.svcIn<0?'down':''}">${a.svcIn<0?Math.abs(a.svcIn)+' h over':a.svcIn+' h'}</td><td class="mono dim hm">${a.seen}</td></tr>`).join('')}
function filtered(){const q=(S.q||'').trim().toLowerCase();return fleet().filter(a=>(!q||(a.id+' '+a.model+' '+a.label+' '+a.siteName).toLowerCase().includes(q))&&(S.filter==='all'||a.st===S.filter||ownOf(a)===S.filter)&&(S.cls==='all'||a.k===S.cls))}
function assets(){
 const head=`<div class="toolbar">${[['all','All'],['working','Working'],['idle','Idle'],['fault','Fault'],['offline','Offline'],['rented-in','Rented in'],['rented-out','Rented out']].map(([k,l])=>`<button class="chip ${S.filter===k?'on':''}" data-f="${k}">${ic(ICO[k])}${l} <span class="mono">${k==='all'?fleet().length:fleet().filter(a=>a.st===k||ownOf(a)===k).length}</span></button>`).join('')}<span class="sp"></span><button class="btn" data-toast="Filter panel is out of concept scope">${ic('filter')}More filters</button><button class="btn" data-toast="Export queued: assets.csv">${ic('download')}Export CSV</button><button class="btn pri" data-toast="Add-asset flow is out of concept scope">${ic('plus')}Add asset</button></div>`;
 const th=`<thead><tr><th>Asset</th><th>Status</th><th>Ownership</th><th>Site</th><th>Operator</th><th class="r">Prod / idle today</th><th class="hm">Fuel</th><th class="r">Next service</th><th class="hm">Last seen</th></tr></thead>`;
 let body;
 if(S.view==='loading')body=`<table class="t">${th}<tbody>${skeletonRows(9,9)}</tbody></table>`;
 else if(S.view==='empty')body=stateBlock('empty','truck','No assets in this workspace yet','Add your first machine or connect a tracker and it will appear here within five seconds of its first report.',`<button class="btn pri" data-toast="Add-asset flow is out of concept scope">${ic('plus')}Add asset</button><button class="btn" data-toast="Tracker pairing is out of concept scope">${ic('link')}Connect tracker</button>`);
 else if(S.view==='error')body=stateBlock('err','alert','Asset list did not load','The request timed out after 8 s. Your data is safe; live positions keep streaming.',`<button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'GET /v1/assets · 504 · req_7f3a91');
 else {const l=filtered();body=l.length?`<div style="max-height:calc(100vh - 190px);overflow:auto"><table class="t">${th}<tbody>${assetRows(l)}</tbody></table></div>`:stateBlock('empty','filter','No assets match these filters','Try a different status or clear the filters.',`<button class="btn" data-f="all">${ic('x')}Clear filters</button>`)}
 return head+`<div class="card">${body}</div>`+drawer();
}
function drawer(){const a=sel();return `<aside class="drawer" id="drawer"><div class="hd"><span class="glyph">${glyph(a.k)}</span><div><b class="mono">${a.id}</b><div class="dim">${a.model} · ${a.label}</div></div><span style="flex:1"></span><button class="btn sm ghost" id="dclose">${ic('x')}Close</button></div>
 <div class="bd"><div class="hero-eq">${glyph(a.k)}</div><div class="row wrap">${bdg(a.st)}${own(a)}<span class="bdg plain off">${a.proto}</span></div>
 <dl class="kv"><dt>Site</dt><dd>${a.siteName}</dd><dt>Operator</dt><dd>${a.op?a.op.name:'Unassigned'}</dd><dt>Engine hours</dt><dd>${a.hours.toLocaleString()} h</dd><dt>Today productive / idle</dt><dd>${a.prod} / ${a.idle} h</dd><dt>Fuel</dt><dd>${a.fuel} %</dd><dt>Rate</dt><dd>$${a.rate} / h</dd><dt>Tracker</dt><dd>${a.tracker}</dd><dt>Last report</dt><dd>${a.seen}</dd></dl>
 <div class="row wrap"><a class="btn pri" href="#/telemetry" data-go="${a.id}">${ic('pulse')}Open telemetry</a><a class="btn" href="#/map" data-go="${a.id}">${ic('map')}Show on map</a><a class="btn" href="#/maintenance" data-svc="${a.id}">${ic('wrench')}Service history</a></div></div></aside>`}

function telemetry(){
 const a=sel(),hero=a.id==='EX-204',h=Math.floor(a.hours)%10,on=a.st==='working'||a.st==='idle'||a.st==='transit'||hero,flt=a.st==='fault';
 const R=hero?{rpm:1840,cool:108,fuel:42,volt:27.4,load:64,rate:21.3}:{rpm:on?(a.st==='idle'?820+h*6:1500+h*45):0,cool:on?82+h:24,fuel:a.fuel,volt:on?27.2+h/20:24.6,load:on?(a.st==='idle'?12+h:48+h*3):0,rate:on?(a.st==='idle'?3.1:14+h):0};const lab={'1 h':['06:00','06:15','06:30','06:45','07:00'],Shift:['23:00','01:00','03:00','05:00','07:00'],'7 d':['Mon','Tue','Wed','Thu','Fri','Sat','Sun']}[S.tel],sd={'1 h':0,Shift:11,'7 d':23}[S.tel];
 const coolant=hero?series(40,86,3,21+sd).map((v,i)=>i>30?v+(i-30)*2.4:v):series(40,on?R.cool:24,on?2:.4,Math.round(a.hours)%97+sd);
 const g=(v,mn,mx,l,u,o={})=>`<div class="gauge">${gauge(v,mn,mx,o)}<div class="val">${v}</div><small>${u}</small><label>${l}</label></div>`;
 return `<div class="toolbar"><div class="asset-cell"><span class="glyph">${glyph(a.k)}</span><div><b>${a.id}</b><small>${a.model} · ${a.siteName} · ${a.op?a.op.name:'Unassigned'}</small></div></div>${bdg(a.st)}${own(a)}<span class="bdg plain off">J1939 · 250 kbit/s</span><span class="sp"></span><div class="seg">${segs('tel',['1 h','Shift','7 d'])}</div><button class="btn" data-toast="Raw readings export queued">${ic('download')}Export raw readings</button>${hero?`<a class="btn pri" href="#/alerts" data-alert="AL-7741">${ic('swap')}Open alternative plan</a>`:`<a class="btn pri" href="#/map" data-go="${a.id}">${ic('map')}Show on map</a>`}</div>
 ${hero?`<div class="banner crit" style="margin-bottom:16px">${ic('flame')}<b>Coolant 108 °C for 4 min.</b><span>Engine derate active. Estimated exposure $1,840 / h while the trench crew waits.</span><span class="sp"></span><button class="btn sm danger" data-ack="AL-7741">${ic('check')}${ALERTS[0].ack?'Acknowledged':'Acknowledge'}</button></div>`:flt?`<div class="banner crit" style="margin-bottom:16px">${ic('alert')}<b>Fault active.</b><span>Machine locked out pending inspection. See active codes below.</span></div>`:a.st==='offline'?`<div class="banner" style="margin-bottom:16px;border-color:var(--idle);background:var(--idle-wash)">${ic('wifiOff')}<b>Tracker offline.</b><span>Showing the last readings received ${a.seen}.</span></div>`:''}
 <div class="grid" style="grid-template-columns:1fr 1.5fr">
  <div class="card"><header><h3>Live readings</h3><small>UPDATED ${a.seen.toUpperCase()}</small></header><div class="body grid" style="grid-template-columns:repeat(3,1fr);gap:4px">
   ${g(R.rpm,0,2600,'Engine speed','RPM · PGN 61444',{warn:2200,crit:2400})}${g(R.cool,20,120,'Coolant','°C · PGN 65262',{warn:98,crit:104})}${g(R.fuel,0,100,'Fuel level','% · PGN 65276',{color:'var(--amber)'})}
   ${g(+R.volt.toFixed(1),20,30,'Battery','V · SPN 168',{color:'var(--ok)'})}${g(R.load,0,100,'Engine load','% · SPN 92',{warn:85,crit:95})}${g(+R.rate.toFixed(1),0,40,'Fuel rate','L/h · PGN 65266',{color:'var(--info)'})}</div></div>
  <div class="card"><header><h3>Coolant temperature</h3><small>°C · ${{'1 h':'30 S SAMPLES',Shift:'5 MIN AVERAGES','7 d':'HOURLY AVERAGES'}[S.tel]}</small><span class="sp"></span><div class="legend"><span><i style="background:${hero?'var(--crit)':'var(--amber)'}"></i>${a.id}</span><span><i style="background:var(--tx-3)"></i>Class median</span></div></header><div class="body">${area([{d:series(40,84,2,5+sd),c:'var(--tx-3)',dash:true,w:1.3},{d:coolant,c:hero?'var(--crit)':'var(--amber)',fill:true,limit:104}],{h:230,labels:lab,max:120,unit:'°'})}</div></div>
 </div>
 <div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:16px">
  <div class="card"><header><h3>Shift timeline</h3><small>RULE: IDLE = ENGINE ON, LOAD &lt; 20 %, &gt; 3 MIN</small><span class="sp"></span><div class="legend"><span><i style="background:var(--ok)"></i>Productive ${a.prod} h</span><span><i style="background:var(--idle)"></i>Idle ${a.idle} h</span><span><i style="background:var(--bg-4)"></i>Off</span><span><i style="background:var(--crit)"></i>Fault</span></div></header>
   <div class="body"><div class="tl">${(hero?[['bg-4',6],['ok',14],['idle',4],['ok',18],['idle',6],['ok',12],['bg-4',5],['ok',16],['idle',7],['ok',6],['crit',3],['bg-4',3]]:(()=>{const p=a.prod/9*100,d=a.idle/9*100,o=Math.max(100-p-d,0);return [['bg-4',o*.3],['ok',p*.4],['idle',d*.5],['ok',p*.35],['bg-4',o*.3],['idle',d*.5],['ok',p*.25],[flt?'crit':'bg-4',o*.4]]})()).map(([c,w])=>`<i style="width:${w}%;background:var(--${c})"></i>`).join('')}</div><div class="axis"><span>06:00</span><span>08:00</span><span>10:00</span><span>12:00</span><span>14:00</span></div>
   <div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:16px">${[['Engine hours',a.eng+' h','PGN 65253'],['Distance',hero?'1.2 km':(a.k==='truck'||a.k==='pickup'||a.k==='mixer'?(38+h*4)+' km':(0.4+h/10).toFixed(1)+' km'),'PGN 65217'],['Fuel used',hero?'158 L':Math.round(a.eng*Math.min(30,8+a.rate/20))+' L',hero?'21.1 L/h avg':Math.min(30,8+a.rate/20).toFixed(1)+' L/h avg'],['Idle cost',money(a.idle*a.rate),'at $'+a.rate+' / h']].map(([l,v,s])=>`<div><div class="dim mono" style="font-size:10.5px;letter-spacing:.1em">${l.toUpperCase()}</div><div style="font:600 26px var(--f-display)">${v}</div><div class="dim mono" style="font-size:11px">${s}</div></div>`).join('')}</div></div></div>
  <div class="card"><header><h3>Faults & data quality</h3><small>${hero||flt?'DM1 ACTIVE':'DM1 CLEAR'}</small></header><table class="t faults"><thead><tr><th>Code</th><th>Meaning</th><th>Since</th><th>Quality</th></tr></thead><tbody>
${hero?`   <tr><td class="dtc down">SPN 110 · FMI 0</td><td style="white-space:normal">Coolant temp above normal</td><td class="mono">06:48</td><td><span class="bdg ok">Valid</span></td></tr>
   <tr><td class="dtc" style="color:var(--idle)">SPN 111 · FMI 17</td><td>Coolant level low</td><td class="mono">06:41</td><td><span class="bdg ok">Valid</span></td></tr>
   <tr><td class="dtc dim">SPN 96 · FMI 19</td><td style="white-space:normal">Fuel level: 3 readings excluded</td><td class="mono">05:12</td><td><span class="bdg idle">Out of range</span></td></tr>
`:flt?`<tr><td class="dtc down">SPN 100 · FMI 1</td><td>Engine oil pressure low</td><td class="mono">05:40</td><td><span class="bdg ok">Valid</span></td></tr>`:`<tr><td class="dtc dim">DM1</td><td>No active fault codes</td><td class="mono">live</td><td><span class="bdg ok">Valid</span></td></tr>`}
   <tr><td class="dtc dim">GNSS</td><td>HDOP 0.9 · 14 satellites</td><td class="mono">live</td><td><span class="bdg ok">Valid</span></td></tr></tbody></table></div>
 </div>`;
}

function operators(){
 const cs={valid:['ok','Certified'],expiring:['idle','Expiring'],expired:['crit','Expired']};
 const O=ops(),risk=O.filter(o=>o.status!=='valid').length;
 return `${kpis(4,`${kpi('On shift now','users',`${O.filter(o=>!o.shift.startsWith('14')).length}<small>/ ${O.length}</small>`,`${O.filter(o=>o.shift.startsWith('14')).length} start at 14:00`)}${kpi('Avg safety score','shield',`${Math.round(O.reduce((x,o)=>x+o.score,0)/O.length)}`,'<span class="up">+2</span> vs last week')}${kpi('Certifications at risk','alert',`${risk}`,'expiring within 30 days or expired',null,risk>0)}${kpi('Unassigned machines','truck',`${fleet().filter(a=>!a.op).length}`,'engine on without operator: 0')}`)}
 <div class="card"><header><h3>Operators</h3><small>${O.length} PEOPLE</small><span class="sp"></span><button class="btn sm" data-toast="Export queued: operators.csv">${ic('download')}Export CSV</button><button class="btn sm pri" data-toast="Invite flow is out of concept scope">${ic('plus')}Invite operator</button></header>
 ${S.view==='loading'?`<table class="t"><tbody>${skeletonRows(8,7)}</tbody></table>`:S.view==='empty'?stateBlock('empty','users','No operators yet','Invite operators so machine hours and inspections carry a name.',`<button class="btn pri" data-toast="Invite flow is out of concept scope">${ic('plus')}Invite operator</button>`):S.view==='error'?stateBlock('err','alert','Operators did not load','We could not reach the roster service.',`<button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'GET /v1/operators · 503'):
 `<div style="max-height:calc(100vh - 330px);overflow:auto"><table class="t"><thead><tr><th>Operator</th><th>Site · shift</th><th>Certification</th><th>Next expiry</th><th class="r hm">Hours (30 d)</th><th>Idle share</th><th class="r hm">Harsh events</th><th class="r">Safety score</th></tr></thead><tbody>
 ${O.map(o=>{const [c,l]=cs[o.status];const e=o.certs[0];return `<tr${S.op===o.id?' class="sel"':''}><td><div class="person"><span class="av">${o.ini}</span><div><b>${o.name}</b><div class="dim mono" style="font-size:11px">${o.id}</div></div></div></td><td>${o.site} <span class="dim mono">· ${o.shift}</span></td><td><span class="bdg ${c}">${l}</span></td><td class="mono ${e[1]<0?'down':''}">${e[0]} · ${e[1]<0?Math.abs(e[1])+' d ago':'in '+e[1]+' d'}</td><td class="r mono hm">${o.hours}</td><td><div class="row" style="gap:8px"><div class="bar" style="width:80px"><i class="${o.idlePct>22?'crit':'ok'}" style="width:${o.idlePct*3}%"></i></div><span class="mono muted">${o.idlePct}%</span></div></td><td class="r mono hm">${o.harsh}</td><td class="r"><span class="score" style="color:${o.score>=85?'var(--ok)':o.score>=78?'var(--idle)':'var(--crit)'}">${o.score}</span></td></tr>`}).join('')}</tbody></table></div>`}</div>`;
}

function maintenance(){
 const typ=x=>/inspection/i.test(x)?'Inspections':/fault|seal|replaced/i.test(x)?'Defects':'Preventive',T=TEN[S.tenant.id],od=work()[1].items;
 const W=work().map(c=>({col:c.col,items:c.items.filter(i=>(S.mtype==='All'||typ(i[2])===S.mtype)&&(!S.masset||i[1]===S.masset))})),none=!W.some(c=>c.items.length);
 return `${kpis(4,`${kpi('Overdue services','alert',`${od.length}`,od.map(i=>i[1]).join(' · ')||'none overdue',null,od.length>0)}${kpi('Due in 7 days','cal',`${work()[0].items.length}`,'parts reserved for all')}${kpi('Fleet availability','check',`${T.avail}<small>%</small>`,'<span class="up">+1.1 pt</span> this month',spark(series(20,92,1.5,31),'var(--ok)'))}${kpi('Downtime cost (MTD)','dollar',money(T.down),`${T.dh[0]} h unplanned · ${T.dh[1]} h planned`,spark(series(20,40,8,33),'var(--idle)'))}`)}
 <div class="toolbar">${chips('mtype',['All','Preventive','Defects','Inspections'],v=>v==='All'?'All types':v)}${S.masset?`<button class="chip on" data-svc="">${ic('x')}${S.masset} only</button>`:''}<span class="sp"></span><button class="btn pri" data-toast="Work order draft created">${ic('plus')}New work order</button></div>
 ${S.view==='loading'?`<div class="kan">${[0,1,2,3].map(()=>`<div class="col"><div class="sk" style="width:40%;margin:8px"></div>${[0,1].map(()=>`<div class="wo"><div class="sk" style="width:30%"></div><div class="sk" style="width:80%"></div><div class="sk" style="width:55%"></div></div>`).join('')}</div>`).join('')}</div>`:S.view==='empty'?`<div class="card">${stateBlock('empty','wrench','No work orders','Service intervals create work orders automatically once engine hours start reporting.',`<button class="btn pri" data-toast="Work order draft created">${ic('plus')}New work order</button>`)}</div>`:S.view==='error'?`<div class="card">${stateBlock('err','alert','Maintenance board did not load','Try again, or check status if this keeps happening.',`<button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'GET /v1/work-orders · 500')}</div>`:
 none?`<div class="card">${stateBlock('empty','wrench',S.masset?'No work orders for '+S.masset:'No work orders of this type','Nothing is open or was closed this week. Service intervals raise work orders automatically.',`<button class="btn" data-set="mtype=All" data-svc="">${ic('x')}Clear filters</button>`)}</div>`:`<div class="kan">${W.map(c=>`<div class="col"><h4>${c.col}<em>${c.items.length}</em></h4>${c.items.map(([id,a,t,w,s,site])=>{const as=byId(a);return `<div class="wo"><div class="row" style="justify-content:space-between"><span class="id">${id}</span><span class="bdg plain ${s}">${w}</span></div><b>${t}</b><div class="asset-cell"><span class="glyph" style="width:28px;height:28px">${glyph(as?as.k:'truck')}</span><div><b>${a}</b><small>${as?as.model:''} · ${site}</small></div></div></div>`}).join('')}</div>`).join('')}</div>`}`;
}

function alerts(){
 const ALL=S.view==='empty'?[]:openAlerts(),AL=ALL.filter(a=>S.cat==='All'||a.cat===S.cat),cur=AL.find(a=>a.id===S.alert)||AL[0];
 const mins=e=>e==='Now'?0:(+(/(\d+) h/.exec(e)||[0,0])[1])*60+ +(/(\d+) min/.exec(e)||[0,0])[1],tot=p=>[p.cost,p.idle,p.pen].reduce((x,v)=>x+ +v.replace(/[$,]/g,''),0);
 const PL=[...PLANS].sort(S.rank==='Fastest'?(a,b)=>mins(a.eta)-mins(b.eta):S.rank==='Cheapest'?(a,b)=>tot(a)-tot(b):(a,b)=>b.score-a.score);
 return `<div class="grid" style="grid-template-columns:420px 1fr;align-items:start">
  <div class="card"><header><h3>Alert queue</h3><small>${AL.length} OPEN</small><span class="sp"></span><button class="btn sm ghost" data-toast="Rule builder is out of concept scope">${ic('gear')}Rules</button></header>
   <div class="body row wrap" style="border-bottom:1px solid var(--line);padding:10px 16px">${chips('cat',['All','Health','Security','Operations','Commercial','Delivery','Device'])}</div>
   ${S.view==='error'?stateBlock('err','alert','Alert stream disconnected','Reconnecting in 5 s. Critical alerts still reach SMS and push.',`<button class="btn" data-v="live">${ic('refresh')}Reconnect now</button>`,'WSS · code 1006'):S.view==='loading'?`<div class="body" style="display:grid;gap:14px">${[0,1,2,3].map(()=>`<div class="sk" style="height:54px"></div>`).join('')}</div>`:!AL.length?stateBlock('empty','check','All clear',S.cat==='All'||S.view==='empty'?'No open alerts. Informational events are in the daily summary.':'No open '+S.cat.toLowerCase()+' alerts.',''):
   `<div class="list">${AL.map(a=>`<div data-alert="${a.id}" tabindex="0" style="cursor:pointer;${a!==cur?'':'background:var(--bg-2);box-shadow:inset 3px 0 0 var(--'+(a.sev==='info'?'info':a.sev==='idle'?'idle':'crit')+')'}"><span class="sev ${a.sev}">${ic(a.icon)}</span><div style="min-width:0"><b>${a.t}</b><p>${a.d}</p><div class="row" style="margin-top:8px"><span class="bdg plain ${a.sev}">${a.cost}</span>${a.ack?'<span class="bdg plain off">Acknowledged</span>':'<span class="bdg plain amber">Needs ack</span>'}</div></div><time>${a.time}</time></div>`).join('')}</div>`}</div>
  <div class="grid">
${S.view==='loading'?`<div class="card"><div class="body" style="display:grid;gap:14px"><div class="sk" style="width:40%"></div><div class="sk" style="height:120px"></div><div class="sk" style="height:220px"></div></div></div>`:!cur?`<div class="card">${stateBlock('empty','check','Nothing needs a decision','When an alert opens, its cost, who is affected and the ranked options appear here.')}</div>`:cur.id==='AL-7741'?`   <div class="card"><header><span class="sev crit">${ic('flame')}</span><div><h3>Coolant overheat · EX-204</h3><small>AL-7741 · CRITICAL · ESCALATES TO SITE MANAGER IN 04:12</small></div><span class="sp"></span><button class="btn sm" data-toast="Snoozed for 15 min">${ic('clock')}Snooze 15 min</button><button class="btn sm danger" data-ack="AL-7741">${ic('check')}${cur.ack?'Acknowledged':'Acknowledge'}</button></header>
    <div class="body grid" style="grid-template-columns:repeat(4,1fr)">${[['What happened','108 °C for 4 min, derate active'],['Who is affected','Trench crew of 6, starts 07:30'],['Cost if nothing changes','$1,840 / h idle crew + hire'],['Recommended','Move EX-208 from Quarry Road Yard']].map(([l,v])=>`<div><div class="dim mono" style="font-size:10.5px;letter-spacing:.1em;margin-bottom:4px">${l.toUpperCase()}</div><b>${v}</b></div>`).join('')}</div></div>
${S.tenant.id==='ngc'?`   <div class="card"><header><h3>Alternative plans</h3><small>${{Balanced:'RANKED BY WEIGHTED SCORE · TIME 40 % · COST 35 % · RISK 25 %',Fastest:'RANKED BY TIME ON SITE',Cheapest:'RANKED BY TOTAL COST · MOVE + IDLE CREW + PENALTY'}[S.rank]}</small><span class="sp"></span><div class="seg">${segs('rank',['Balanced','Fastest','Cheapest'])}</div></header>
    <div class="body" style="display:grid;gap:12px">${PL.map((p,n)=>{const best=n===0;return `<div class="opt ${best?'best':''}"><div class="rk">0${n+1}</div><div><div class="row"><b style="font-size:14px">${p.t}</b>${best?'<span class="bdg plain amber">Best ranked</span>':''}</div><div class="muted" style="margin-top:2px">${p.d}</div><div class="nums"><span><b>${p.eta}</b>on site</span><span><b>${p.cost}</b>move / hire</span><span><b>${p.idle}</b>idle crew</span><span><b>${p.pen}</b>penalty exposure</span><span><b>${p.score}</b>score</span></div></div>
     ${best?`<button class="btn pri" data-toast="Dispatched: ${p.t}. Crew notified.">${ic('check')}Dispatch this plan</button>`:`<button class="btn" data-toast="Plan 0${n+1} selected for review">${ic('eye')}Review plan</button>`}</div>`}).join('')}
    <div class="dim mono" style="font-size:11px">Decision, selector and revised ETA are written to the audit trail when a plan is dispatched.</div></div></div>
`:`<div class="card"><header><h3>Response status</h3><small>${S.tenant.id==='bwj'?'SHARED BY NORTHGATE CIVIL':'HIRE HPH-2291'}</small></header><div class="body"><p style="margin:0">${S.tenant.id==='bwj'?'Northgate Civil is moving a replacement 34 t excavator to Riverbend Crossing. It is due on site at 07:26, and trenching starts about 35 minutes late.':'The hirer reported the fault at 06:52. A field mechanic is assigned, and the off-hire clock is paused from 06:52 under clause 7.2.'}</p></div></div>`}`:`
   <div class="card"><header><span class="sev ${cur.sev}">${ic(cur.icon)}</span><div><h3>${cur.t}</h3><small>${cur.id} · ${{crit:'CRITICAL',idle:'WARNING',info:'INFORMATION'}[cur.sev]} · ${cur.cat.toUpperCase()} · ${cur.time}</small></div><span class="sp"></span><button class="btn sm" data-toast="Snoozed for 15 min">${ic('clock')}Snooze 15 min</button><button class="btn sm ${cur.ack?'':'danger'}" data-ack="${cur.id}">${ic('check')}${cur.ack?'Acknowledged':'Acknowledge'}</button></header>
    <div class="body grid" style="grid-template-columns:2fr 1fr 1fr">${[['What happened',cur.d],['Cost or exposure',cur.cost],['Recommended',cur.act]].map(([l,v])=>`<div><div class="dim mono" style="font-size:10.5px;letter-spacing:.1em;margin-bottom:4px">${l.toUpperCase()}</div><b>${v}</b></div>`).join('')}</div>
    <div class="body row wrap" style="border-top:1px solid var(--line)"><button class="btn pri" data-toast="${cur.act}: sent and written to the audit trail">${ic('check')}${cur.act}</button><a class="btn" href="#/telemetry" data-go="${alertAsset(cur)}">${ic('pulse')}Open telemetry</a><a class="btn" href="#/map" data-go="${alertAsset(cur)}">${ic('map')}Show on map</a></div></div>`}
  </div></div>`;
}

function ledger(){
 if(S.tenant.id==='bwj')return `<div class="card">${stateBlock('empty','lock','No access to the rental ledger','Billing is limited to Finance roles in the contractor workspace. Ask Northgate Civil for a cost summary.',`<a class="btn" href="#/dashboard">${ic('dash')}Back to dashboard</a>`)}</div>`;
 const R=140,ot=h=>Math.max(h-8,0),amt=h=>h*R+ot(h)*R*.5,rows=LEDGER.map(x=>({x,led:Math.max(x[2],x[5])})),lh=rows.reduce((a,r)=>a+r.led,0),la=rows.reduce((a,r)=>a+amt(r.led),0),sh=rows.reduce((a,r)=>a+r.x[6],0),sa=rows.reduce((a,r)=>a+r.x[6]*R+ot(r.led)*R*.5,0),ok=LEDGER.filter(x=>x[7]==='ok').length;
 return `<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
  ${kpi(S.tenant.id==='hal'?'Invoice issued':'Supplier invoice','doc',money(sa),`INV-4831 · ${sh.toFixed(1)} h billed`)}${kpi('Ledger allows','ledger',money(la),`${lh.toFixed(1)} h rated from engine hours`)}${kpi('Disputed','alert',money(sa-la),`${(sh-lh).toFixed(1)} h on Thu 10 Dec`,null,true)}${kpi('Hire to date','clock','126<small>/ 200 h</small>','63 % of contract cap · 9 working days left')}</div>
 <div class="grid" style="grid-template-columns:1fr">
 <div class="card"><header><h3>EX-204 · hire HPH-2291</h3><small>IMMUTABLE HOURS LEDGER · $140 / H · 8 H MINIMUM · 1.5× AFTER 8 H</small><span class="sp"></span><button class="btn sm" data-toast="Accounting export queued">${ic('download')}Export for accounting</button></header>
 <table class="t"><thead><tr><th>Day</th><th class="hm">Engine on</th><th class="r">Engine h</th><th class="r">Productive</th><th class="r">Idle</th><th class="r">Ledger h</th><th class="r">Supplier h</th><th class="r">Ledger $</th><th>Result</th><th>Evidence</th></tr></thead><tbody>
 ${LEDGER.map(([d,t,e,p,i,min,s,st,note])=>{const led=Math.max(e,min);return `<tr class="${st==='crit'?'sel':''}"><td><b>${d}</b></td><td class="mono muted hm">${t}</td><td class="r mono">${e.toFixed(1)}</td><td class="r mono">${p.toFixed(1)}</td><td class="r mono">${i.toFixed(1)}</td><td class="r mono">${led.toFixed(1)}</td><td class="r mono ${s>led?'down':''}">${s.toFixed(1)}</td><td class="r mono">${money(amt(led))}</td><td style="white-space:normal;min-width:190px"><span class="bdg ${st==='crit'?'crit':st==='idle'?'idle':'ok'}">${st==='crit'?'Overbilled':st==='idle'?'Standby':'Matched'}</span> <span class="muted">${note}</span></td><td><a class="btn sm ghost" href="#/telemetry" data-go="EX-204">${ic('link')}Readings</a></td></tr>`}).join('')}
 </tbody></table><div class="body row" style="justify-content:flex-end;gap:10px"><span class="muted">Every invoice line links to raw readings with timestamps and quality flags.</span><button class="btn" data-toast="Approved ${ok} matched lines">${ic('check')}Approve matched lines</button><button class="btn pri" data-toast="Dispute raised with supplier: ${money(sa-la)}">${ic('alert')}Dispute ${money(sa-la)}</button></div></div>
 <div class="card"><header><h3>Adjustment trail</h3><small>APPEND-ONLY · ORIGINAL READINGS ARE NEVER EDITED</small></header><div class="list" style="display:grid;grid-template-columns:repeat(3,1fr)">
  <div><span class="sev info">${ic('ledger')}</span><div><b>Entry #5 appended</b><p>Thu 10 Dec rated at 8.0 h minimum. Original reading kept.</p></div><time>11 Dec 08:02</time></div>
  <div><span class="sev idle">${ic('wifiOff')}</span><div><b>Late data merged</b><p>Tracker buffered 00:38 offline. +0.3 h added as adjustment, not an edit.</p></div><time>10 Dec 19:40</time></div>
  <div><span class="sev info">${ic('user')}</span><div><b>Approved by A. Kolar</b><p>Mon to Wed lines approved for payment.</p></div><time>10 Dec 09:15</time></div></div></div>
 </div>`;
}

/* ---------- map ---------- */
let mapObj=null,markers={},tick=null;
function mapScreen(){
 const list=filtered();
 return `<div class="mapwrap"><div class="mapside"><div class="hd"><label class="search" style="width:auto">${ic('search')}<input id="mapq" placeholder="Filter by ID or model" aria-label="Filter assets" value="${S.q||''}"></label>
  <div class="row wrap">${[['all','All'],['working','Working'],['idle','Idle'],['fault','Fault'],['offline','Offline'],['rented-in','Rented in'],['rented-out','Rented out']].map(([k,l])=>`<button class="chip ${S.filter===k?'on':''}" data-f="${k}">${ic(ICO[k])}${l} <span class="mono">${k==='all'?fleet().length:fleet().filter(a=>a.st===k||ownOf(a)===k).length}</span></button>`).join('')}</div></div>
  <div class="ls">${S.view==='loading'?Array(9).fill(`<div class="mrow"><div class="sk" style="width:34px;height:34px"></div><div style="flex:1;display:grid;gap:6px"><div class="sk" style="width:40%"></div><div class="sk" style="width:70%"></div></div></div>`).join(''):S.view==='empty'||!list.length?(S.view==='empty'?stateBlock('empty','map','No assets to show','No tracker has reported in this workspace yet.',`<button class="btn" data-toast="Tracker pairing is out of concept scope">${ic('link')}Connect tracker</button>`):stateBlock('empty','search','No assets match','Try a different ID, model or status.',`<button class="btn" data-f="all">${ic('x')}Clear filters</button>`)):list.map(mrow).join('')}</div></div>
  <div class="mapstage"><div id="mapgl"></div>
   ${S.view==='error'?`<div class="mapui" style="inset:0;display:grid;place-items:center;background:rgba(10,12,13,.75)"><div class="glass" style="max-width:420px">${stateBlock('err','wifiOff','Map tiles unavailable','You are offline. The cached map pack for Riverbend Crossing (42 MB) is ready, and positions will sync when you reconnect.',`<button class="btn pri" data-v="live">${ic('download')}Use offline map pack</button><button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'Last position sync 06:52:14')}</div></div>`:''}
   <div class="mapui tl"><div class="glass row" style="padding:6px">${[['fence','Geofences','fence'],['route','Routes','route'],['layers','Cluster','cluster'],['eye','Site names','names']].map(([i,l,k])=>`<button class="chip ${S.lay[k]?'on':''}" data-toggle="${k}" aria-pressed="${S.lay[k]}">${ic(i)}${l}</button>`).join('')}</div></div>
   <div class="mapui tr glass" id="mapcard"></div>
   <div class="mapui bl glass pb" ${S.view==='live'&&inFleet('TR-331')?'':'hidden'}><button class="btn sm pri" id="playbtn">${ic('play')}Play route</button><div><b class="mono">TR-331</b> <span class="dim">Quarry Road → Riverbend</span></div><div class="track"><svg viewBox="0 0 400 26" preserveAspectRatio="none"><line x1="0" x2="400" y1="13" y2="13" stroke="var(--line-3)" stroke-width="3"/><line id="pbfill" x1="0" x2="230" y1="13" y2="13" stroke="var(--info)" stroke-width="3"/><circle id="pbdot" cx="230" cy="13" r="6" fill="var(--info)" stroke="var(--bg-1)" stroke-width="2"/><rect x="262" y="6" width="3" height="14" fill="var(--idle)"/></svg></div><span class="mono muted">ETA 07:26 · <span style="color:var(--idle)">+11 min off route</span></span></div>
  </div></div>`;
}
const mrow=a=>`<div class="mrow ${a.id===sel().id?'sel':''}" data-id="${a.id}" tabindex="0"><span class="glyph">${glyph(a.k)}</span><div class="asset-cell"><div><b>${a.id}</b><small>${a.model} · ${a.site}</small></div></div><div class="m">${bdg(a.st)}<div style="margin-top:4px">${a.seen}</div></div></div>`;
function mapCard(){const a=sel(),el=$('#mapcard');if(!el)return;el.hidden=S.view!=='live'||!filtered().length;if(el.hidden)return;
 el.innerHTML=`<div style="padding:14px;display:grid;gap:12px"><div class="row"><span class="glyph">${glyph(a.k)}</span><div><b class="mono">${a.id}</b><div class="dim">${a.model}</div></div><span style="flex:1"></span>${bdg(a.st)}</div>
 <dl class="kv"><dt>Site</dt><dd>${a.siteName}</dd><dt>Operator</dt><dd>${a.op?a.op.name:'Unassigned'}</dd><dt>Productive / idle</dt><dd>${a.prod} / ${a.idle} h</dd><dt>Fuel</dt><dd>${a.fuel} %</dd><dt>Position</dt><dd id="mcpos">${a.pos[1].toFixed(4)}, ${a.pos[0].toFixed(4)}</dd><dt>Last report</dt><dd>${a.seen}</dd></dl>
 ${a.id==='EX-204'?`<div class="banner crit">${ic('flame')}<span>Coolant 108 °C · crew starts 07:30</span></div>`:a.st==='fault'?`<div class="banner crit">${ic('alert')}<span>Fault active · see telemetry for codes</span></div>`:''}
 <div class="row"><a class="btn sm pri" href="#/telemetry" data-go="${a.id}">${ic('pulse')}Telemetry</a>${a.id==='EX-204'?`<a class="btn sm" href="#/alerts" data-alert="AL-7741">${ic('swap')}Alternative plan</a>`:`<a class="btn sm" href="#/maintenance" data-svc="${a.id}">${ic('wrench')}Service history</a>`}</div></div>`}
function initMap(){
 if(S.view==='loading'||!window.maplibregl)return;
 const map=mapObj=new maplibregl.Map({container:'mapgl',style:'https://tiles.openfreemap.org/styles/dark',center:S.focus?sel().pos:[-114.052,51.030],zoom:S.focus?13.6:11.35,attributionControl:{compact:true},preserveDrawingBuffer:true});
 map.setPadding({right:S.focus?350:0,top:0,bottom:0,left:0});S.focus=false;
 map.addControl(new maplibregl.NavigationControl({showCompass:false}),'bottom-right');
 map.on('load',()=>{
  map.addSource('sites',{type:'geojson',data:{type:'FeatureCollection',features:SITES.map(s=>({type:'Feature',properties:{name:s.name},geometry:{type:'Polygon',coordinates:[[...s.poly,s.poly[0]]]}}))}});
  map.addLayer({id:'sf',type:'fill',source:'sites',paint:{'fill-color':'#f6a821','fill-opacity':.08}});
  map.addLayer({id:'sl',type:'line',source:'sites',paint:{'line-color':'#f6a821','line-width':1.6,'line-dasharray':[3,2]}});
  map.addLayer({id:'sn',type:'symbol',source:'sites',layout:{'text-field':['get','name'],'text-size':12,'text-font':['Noto Sans Bold'],'text-transform':'uppercase','text-letter-spacing':.08,'text-offset':[0,3],'text-anchor':'top','text-allow-overlap':true},paint:{'text-color':'#ffc457','text-halo-color':'#0a0c0d','text-halo-width':1.6}});
  map.addSource('route',{type:'geojson',data:{type:'Feature',geometry:{type:'LineString',coordinates:ROUTE}}});
  map.addLayer({id:'rt',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#62c6ff','line-width':4,'line-opacity':.85}});
  map.addSource('dev',{type:'geojson',data:{type:'Feature',geometry:{type:'LineString',coordinates:[ROUTE[3],[-114.0330,51.0262],ROUTE[4]]}}});
  map.addLayer({id:'dv',type:'line',source:'dev',paint:{'line-color':'#e8c45a','line-width':3,'line-dasharray':[1,1.5]}});
  applyLayers();drawMarkers();
 });
 map.on('zoomend',drawMarkers);
}
function applyLayers(){if(!mapObj||!mapObj.getLayer('sf'))return;const v=(ids,on)=>ids.forEach(i=>mapObj.setLayoutProperty(i,'visibility',on?'visible':'none'));v(['sf','sl'],S.lay.fence);v(['rt','dv'],S.lay.route&&inFleet('TR-331'));v(['sn'],S.lay.names)}
function drawMarkers(){
 if(!mapObj)return;Object.values(markers).forEach(m=>m.remove());markers={};
 const list=S.view==='empty'?[]:filtered(),z=mapObj.getZoom();
 const groups={};
 for(const a of list){const key=S.lay.cluster&&z<12.2&&a.st!=='transit'&&a.id!==S.sel?a.site:a.id;(groups[key]=groups[key]||[]).push(a)}
 for(const [key,g] of Object.entries(groups)){
  const el=document.createElement('div');
  if(g.length>1){const s=SITES.find(x=>x.code===key),bad=g.some(a=>a.st==='fault');el.innerHTML=`<div style="width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(16,19,20,.92);border:2px solid ${bad?'var(--crit)':'var(--amber)'};font:600 17px var(--f-display);box-shadow:0 0 0 6px ${bad?'rgba(255,93,82,.16)':'rgba(246,168,33,.14)'};cursor:pointer">${g.length}</div>`;
   el.onclick=()=>mapObj.flyTo({center:s.c,zoom:14.2});markers[key]=new maplibregl.Marker({element:el}).setLngLat(s.c).addTo(mapObj)}
  else{const a=g[0];el.innerHTML=`<div class="pin ${a.st} ${a.id===S.sel?'sel':''}" title="${a.id}">${glyph(a.k)}</div>`;el.onclick=()=>select(a.id);markers[key]=new maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat(a.pos).addTo(mapObj)}
 }
}
function select(id){S.sel=id;$$('[data-id]').forEach(r=>r.classList.toggle('sel',r.dataset.id===id));mapCard();drawMarkers()}
let pk=0;
function playRoute(){const t=byId('TR-331'),btn=$('#playbtn');
 if(tick){clearInterval(tick);tick=null;btn.innerHTML=ic('play')+'Resume route';return}
 if(pk>=1)pk=0;btn.innerHTML=ic('pause')+'Pause route';
 tick=setInterval(()=>{pk=Math.min(pk+.01,1);if(!$('#pbdot')){clearInterval(tick);tick=null;return}
  const f=pk*(ROUTE.length-1),i=Math.min(Math.floor(f),ROUTE.length-2),u=f-i,a=ROUTE[i],b=ROUTE[i+1];t.pos=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
  $('#pbdot').setAttribute('cx',400*pk);$('#pbfill').setAttribute('x2',400*pk);if(markers['TR-331'])markers['TR-331'].setLngLat(t.pos);
  if(S.sel==='TR-331'&&$('#mcpos'))$('#mcpos').textContent=t.pos[1].toFixed(4)+', '+t.pos[0].toFixed(4);
  if(pk>=1){clearInterval(tick);tick=null;btn.innerHTML=ic('play')+'Replay route'}},60)}

/* ---------- system page (also used by the board) ---------- */
import {systemPage} from './system.js';

const SCREENS={dashboard,map:mapScreen,telemetry,alerts,assets,operators,maintenance,ledger,system:systemPage};
function render(){
 const route=(location.hash.replace('#/','')||'dashboard').split('?')[0];const r=SCREENS[route]?route:'dashboard';if(r!=='map')S.q='';
 if(mapObj){try{mapObj.remove()}catch(e){}mapObj=null;markers={}}clearInterval(tick);tick=null;if(r!=='maintenance')S.masset=null;
 $('#app').innerHTML=shell(r);document.body.classList.toggle('ro',S.tenant.id==='bwj');const m=$('#main');m.classList.toggle('flush',r==='map');
 const loadAll=S.view==='loading'&&['dashboard','telemetry','ledger'].includes(r);
 const errAll=S.view==='error'&&['dashboard','telemetry','ledger'].includes(r);
 const empAll=S.view==='empty'&&['dashboard','telemetry','ledger'].includes(r);
 m.innerHTML=loadAll?`<div class="grid" style="grid-template-columns:repeat(5,1fr)">${Array(5).fill(`<div class="card kpi"><div class="sk" style="width:50%"></div><div class="sk" style="height:34px;width:60%"></div><div class="sk" style="width:80%"></div></div>`).join('')}</div><div class="grid" style="grid-template-columns:1.55fr 1fr;margin-top:16px">${Array(2).fill(`<div class="card"><div class="body"><div class="sk" style="height:240px"></div></div></div>`).join('')}</div>`
  :errAll?`<div class="card">${stateBlock('err','alert','This view did not load','The service took too long to answer. Nothing was lost.',`<button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'504 · req_7f3a91')}</div>`
  :empAll?`<div class="card">${stateBlock('empty','inbox','Nothing to show yet','Connect a tracker or import assets to start seeing hours, costs and alerts.',`<button class="btn pri" data-toast="Tracker pairing is out of concept scope">${ic('link')}Connect tracker</button><button class="btn" data-toast="CSV import is out of concept scope">${ic('download')}Import assets CSV</button>`)}</div>`
  :SCREENS[r]();
 if(r==='map'){initMap();mapCard()}
 if(r==='operators'){const m=$('.main tr.sel');m&&m.scrollIntoView({block:'center'})}else S.op=null;
}
document.addEventListener('click',e=>{
 const go=e.target.closest('[data-go]');if(go){S.sel=go.dataset.go;S.focus=true;if(go.getAttribute('href')==='#/map'&&!filtered().some(a=>a.id===S.sel)){S.filter='all';S.q=''}if(go.getAttribute('href')===location.hash)render();return}
 const sv=e.target.closest('[data-svc]');if(sv){S.masset=sv.dataset.svc||null;if(S.masset||sv.dataset.set)S.mtype='All';if(sv.tagName!=='A'||sv.getAttribute('href')===location.hash)render();return}
 const ak=e.target.closest('[data-ack]');if(ak){const a=ALERTS.find(x=>x.id===ak.dataset.ack);if(a.ack)return toast(a.id+' is already acknowledged');a.ack=true;toast('Alert '+a.id+' acknowledged and written to the audit trail');return render()}
 const st=e.target.closest('[data-set]');if(st){const [k,v]=st.dataset.set.split('=');S[k]=v;return render()}
 const t=e.target.closest('[data-toast]');if(t)return toast(t.dataset.toast);
 const ar=e.target.closest('[data-alert]');if(ar){S.alert=ar.dataset.alert;if(ar.tagName==='A')S.cat='All';if(ar.tagName!=='A'||location.hash==='#/alerts')render();return}
 const v=e.target.closest('[data-v]');if(v){S.view=v.dataset.v;return render()}
 const f=e.target.closest('[data-f]');if(f){S.filter=f.dataset.f;if(f.dataset.f==='all')S.q='';const l=filtered();if(l.length&&!l.some(a=>a.id===S.sel))S.sel=l[0].id;return render()}
 const tg=e.target.closest('[data-toggle]');if(tg){const k=tg.dataset.toggle;S.lay[k]=!S.lay[k];tg.classList.toggle('on',S.lay[k]);tg.setAttribute('aria-pressed',S.lay[k]);applyLayers();return drawMarkers()}
 const tn=e.target.closest('[data-t]');if(tn){S.tenant=TENANTS.find(x=>x.id===tn.dataset.t);S.filter='all';S.q='';S.sel=sel().id;toast('Switched workspace: '+S.tenant.name+'. Data is isolated per tenant.');return render()}
 if(e.target.closest('#tenant'))return $('#tenant').classList.toggle('open');
 if(e.target.closest('#playbtn'))return playRoute();
 if(e.target.closest('#dclose'))return $('#drawer').classList.remove('open');
 const row=e.target.closest('[data-id]');if(row){const id=row.dataset.id;if($('#drawer')){S.sel=id;const d=$('#drawer');d.outerHTML=drawer();$$('tr[data-id]').forEach(r=>r.classList.toggle('sel',r.dataset.id===id));requestAnimationFrame(()=>$('#drawer').classList.add('open'))}else{select(id);const a=byId(id);mapObj&&mapObj.flyTo({center:a.pos,zoom:14})}}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){const d=$('#drawer');if(d&&d.classList.contains('open')){d.classList.remove('open');const r=$('tr.sel');r&&r.focus()}$('#tenant')&&$('#tenant').classList.remove('open')}
 if(e.key==='/'&&!/INPUT/.test(document.activeElement.tagName)&&$('#gsearch').offsetParent){e.preventDefault();$('#gsearch').focus()}
 if(e.key==='Enter'&&e.target.matches('[data-id],div[data-alert]')){e.preventDefault();e.target.click();if($('#drawer'))requestAnimationFrame(()=>requestAnimationFrame(()=>{const c=$('#dclose');c&&c.focus()}))}
 if(e.key==='Enter'&&e.target.id==='gsearch'){const q=e.target.value.trim().toLowerCase();if(!q)return;
  const a=fleet().find(x=>x.id.toLowerCase()===q)||fleet().find(x=>(x.id+' '+x.model).toLowerCase().includes(q));if(a){S.sel=a.id;S.focus=true;if(!filtered().some(x=>x.id===a.id)){S.filter='all';S.q=''}if(location.hash==='#/map')render();else location.hash='#/map';return}
  const w=work().flatMap(c=>c.items).find(i=>i[0].toLowerCase()===q);if(w){S.masset=w[1];S.mtype='All';if(location.hash==='#/maintenance')render();else location.hash='#/maintenance';return}
  const o=ops().find(o=>o.name.toLowerCase().includes(q));if(o){S.op=o.id;if(location.hash==='#/operators')render();else location.hash='#/operators';return}
  toast('No asset, operator or work order matches “'+e.target.value.replace(/[<>&]/g,'')+'”')}});
document.addEventListener('input',e=>{if(e.target.id!=='mapq')return;S.q=e.target.value;if(S.view!=='live')return;const l=filtered();if(l.length&&!l.some(a=>a.id===S.sel))S.sel=l[0].id;mapCard();document.querySelector('.mapside .ls').innerHTML=l.length?l.map(mrow).join(''):stateBlock('empty','search','No assets match','Nothing matches "'+S.q.replace(/[<>&"]/g,'')+'".',`<button class="btn" data-f="all">${ic('x')}Clear filters</button>`);drawMarkers()});
addEventListener('hashchange',render);render();
addEventListener('unhandledrejection',e=>{if(e.reason&&e.reason.name==='AbortError')e.preventDefault()});
