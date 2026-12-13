import {ic,glyph,mark} from './icons.js';
import {TENANTS,SITES,ASSETS,OPERATORS,ALERTS,PLANS,WORK,LEDGER,ROUTE,byId,hours24,series} from './data.js';
import {spark,area,bars,gauge,donut} from './charts.js';
import {stateBlock,skeletonRows} from './states.js';

const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const S={tenant:TENANTS[0],sel:'EX-204',filter:'all',cls:'all',view:new URLSearchParams(location.search).get('state')||'live'};
const STL={working:['ok','Working'],idle:['idle','Idle'],fault:['crit','Fault'],offline:['off','Offline'],transit:['info','In transit']};
const bdg=st=>`<span class="bdg ${STL[st][0]}">${STL[st][1]}</span>`;
const OWN={owned:['plain off','Owned'],'rented-in':['plain violet','Rented in'],'rented-out':['plain amber','Rented out']};
const own=o=>`<span class="bdg ${OWN[o][0]}">${OWN[o][1]}</span>`;
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const cnt=st=>ASSETS.filter(a=>a.st===st).length;
const toast=m=>{const t=$('#toast');t.innerHTML=ic('check')+`<span>${m}</span>`;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2400)};
const NAV=[['Operate',[['dashboard','dash','Fleet dashboard'],['map','map','Live map'],['telemetry','pulse','Telemetry'],['alerts','bell','Alerts & plans',ALERTS.filter(a=>!a.ack).length,'c']]],
 ['Manage',[['assets','truck','Vehicles & equipment',ASSETS.length],['operators','users','Drivers & operators'],['maintenance','wrench','Maintenance',2,'c'],['ledger','ledger','Rental ledger']]],
 ['Design',[['system','layers','System & states']]]];
const TITLES={dashboard:'Fleet dashboard',map:'Live map',telemetry:'Machine telemetry',alerts:'Alerts & alternative plans',assets:'Vehicles & equipment',operators:'Drivers & operators',maintenance:'Maintenance',ledger:'Rental hours ledger',system:'System & states'};

function shell(route){
 const t=S.tenant;
 return `<aside class="side">
  <a class="brand" href="#/dashboard">${mark}<div><b>Gantry</b><span>FLEET OS</span></div></a>
  <button class="tenant" id="tenant" aria-haspopup="listbox"><span class="av">${t.av}</span><span><b>${t.name}</b><small>${t.plan}</small></span>${ic('chev')}
   <div class="tmenu" role="listbox">${TENANTS.map(x=>`<div data-t="${x.id}" role="option"><span>${x.name}</span><span class="dim mono">${x.role}</span></div>`).join('')}</div></button>
  <nav class="nav">${NAV.map(([h,items])=>`<h6>${h}</h6>`+items.map(([r,i,l,n,c])=>`<a href="#/${r}" class="${r===route?'on':''}">${ic(i)}<span>${l}</span>${n?`<em class="${c||''}">${n}</em>`:''}</a>`).join('')).join('')}</nav>
  <div class="foot"><span class="av">AK</span><div><b>Asha Kolar</b><div class="dim" style="font-size:11.5px">${t.role}</div></div></div>
 </aside>
 <header class="top"><div><div class="crumb">${t.name} / ${route==='system'?'Design':'Operations'}</div><h1>${TITLES[route]}</h1></div><span class="sp"></span>
  <label class="search">${ic('search')}<input placeholder="Search asset, operator, work order" aria-label="Search"><kbd>/</kbd></label>
  <span class="live"><i></i>LIVE · 5 S</span>
  <div class="seg" id="viewstate" title="Preview screen states">${['live','loading','empty','error'].map(v=>`<button data-v="${v}" class="${S.view===v?'on':''}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div>
  <a class="btn" href="#/alerts">${ic('bell')}Alerts <span class="bdg crit plain">${ALERTS.filter(a=>!a.ack).length}</span></a>
 </header>
 <main class="main" id="main"></main>`;
}

/* ---------- screens ---------- */
const kpi=(l,i,v,d,sp,hot)=>`<div class="card kpi ${hot?'hot':''}"><label>${ic(i)}${l}</label><div class="v">${v}</div><div class="d">${d}</div>${sp||''}</div>`;
const alertRow=a=>`<div><span class="sev ${a.sev}">${ic(a.icon)}</span><div style="min-width:0"><b>${a.t}</b><p>${a.d}</p><div class="row" style="margin-top:8px"><span class="bdg plain ${a.sev}">${a.cost}</span><a class="btn sm" href="#/alerts">${ic('right')}${a.act}</a></div></div><time>${a.time}</time></div>`;

function dashboard(){
 const w=cnt('working'),i=cnt('idle'),f=cnt('fault'),o=cnt('offline'),tr=cnt('transit');
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 return `<div class="grid" style="grid-template-columns:repeat(5,1fr)">
  ${kpi('Assets reporting','truck',`${ASSETS.length-o}<small>/ ${ASSETS.length}</small>`,`<span class="up">${w} working</span> · ${tr} in transit`,spark(series(20,44,2,3),'var(--ok)'))}
  ${kpi('Utilisation today','pulse','68<small>%</small>',`<span class="up">+4.2 pt</span> vs plan 64 %`,spark(series(20,62,5,5)))}
  ${kpi('Idle cost today','clock','$1,946',`<span class="down">+$310</span> · ${i} machines idling`,spark(series(20,30,9,9),'var(--idle)'),true)}
  ${kpi('Rental exposure','dollar','$84.2<small>k / mo</small>',`2 hires near cap · 1 invoice disputed`,spark(series(20,70,6,11),'var(--violet)'))}
  ${kpi('Open critical','alert',`${f}`,`<span class="down">${ALERTS.filter(a=>!a.ack).length} awaiting ack</span> · p95 delivery 41 s`,spark(series(20,3,2,13),'var(--crit)'))}
 </div>
 <div class="grid" style="grid-template-columns:1.55fr 1fr;margin-top:16px">
  <div class="card"><header><h3>Productive vs idle hours</h3><small>THIS WEEK · ALL SITES</small><span class="sp"></span><div class="legend"><span><i style="background:var(--ok)"></i>Productive</span><span><i style="background:var(--idle)"></i>Idle</span></div><button class="btn sm ghost" data-toast="Export queued: utilisation.csv">${ic('download')}Export CSV</button></header>
   <div class="body">${bars([[212,48],[236,52],[198,71],[244,44],[229,58],[96,21],[40,9]],{labels:days,h:190})}</div></div>
  <div class="card"><header><h3>Fleet status</h3><small>${ASSETS.length} ASSETS</small></header><div class="body row" style="gap:24px">
   <div style="position:relative">${donut([{v:w,c:'var(--ok)'},{v:i,c:'var(--idle)'},{v:tr,c:'var(--info)'},{v:f,c:'var(--crit)'},{v:o,c:'var(--off)'}])}<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div><div style="font:600 30px/1 var(--f-display)">${Math.round(w/ASSETS.length*100)}%</div><div class="dim mono" style="font-size:10px">WORKING</div></div></div></div>
   <dl class="kv" style="flex:1">${[['working',w],['idle',i],['transit',tr],['fault',f],['offline',o]].map(([s,n])=>`<dt>${bdg(s)}</dt><dd>${n}</dd>`).join('')}</dl></div>
   <div class="body" style="border-top:1px solid var(--line)"><div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="dim mono" style="font-size:11px">OWNERSHIP MIX</span><span class="mono muted" style="font-size:11px">${['owned','rented-in','rented-out'].map(k=>ASSETS.filter(a=>a.own===k).length).join(' / ')}</span></div>
   <div class="split">${[['owned','var(--off)'],['rented-in','var(--violet)'],['rented-out','var(--amber)']].map(([k,c])=>`<i style="width:${ASSETS.filter(a=>a.own===k).length/ASSETS.length*100}%;background:${c}"></i>`).join('')}</div>
   <div class="legend" style="margin-top:10px"><span><i style="background:var(--off)"></i>Owned</span><span><i style="background:var(--violet)"></i>Rented in</span><span><i style="background:var(--amber)"></i>Rented out</span></div></div></div>
 </div>
 <div class="grid" style="grid-template-columns:1.1fr 1fr 1fr;margin-top:16px">
  <div class="card"><header><h3>Needs attention</h3><span class="sp"></span><a class="btn sm ghost" href="#/alerts">${ic('right')}View all alerts</a></header><div class="list">${ALERTS.slice(0,3).map(alertRow).join('')}</div></div>
  <div class="card"><header><h3>Projects</h3><small>PLANNED VS ACTUAL</small></header><div class="body" style="display:flex;flex-direction:column;gap:16px">
   ${SITES.filter(s=>s.budget).map((s,k)=>{const p=Math.round(s.spent/s.budget*100);const n=ASSETS.filter(a=>a.site===s.code).length;return `<div><div class="row" style="justify-content:space-between"><b>${s.name}</b><span class="mono muted">${money(s.spent*1e5)} / ${money(s.budget*1e5)}</span></div><div class="bar" style="margin:8px 0 6px"><i class="${p>75?'crit':'ok'}" style="width:${p}%"></i></div><div class="row dim mono" style="font-size:11px;justify-content:space-between"><span>${n} assets · util ${[71,64,58][k]} % (plan ${[66,70,60][k]} %)</span><span>${p} % of equipment budget</span></div></div>`}).join('')}
   <a class="btn sm" href="#/map" style="align-self:flex-start">${ic('map')}Open sites on map</a></div></div>
  <div class="card"><header><h3>Fleet activity</h3><small>ENGINES ON · LAST 24 H</small></header><div class="body">${area([{d:hours24,c:'var(--amber)',fill:true}],{h:150,w:420,labels:['00','06','12','18','24']})}
   <dl class="kv" style="margin-top:12px"><dt>Fuel burned today</dt><dd>3,412 L</dd><dt>Deliveries on time</dt><dd>21 / 24</dd><dt>Services due in 7 days</dt><dd>9</dd><dt>Trackers stale &gt; 15 min</dt><dd>${o}</dd></dl></div></div>
 </div>`;
}

function assetRows(list){return list.map(a=>`<tr data-id="${a.id}" class="${a.id===S.sel?'sel':''}"><td><div class="asset-cell"><span class="glyph">${glyph(a.k)}</span><div><b>${a.id}</b><small>${a.model} · ${a.label}</small></div></div></td><td>${bdg(a.st)}</td><td>${own(a.own)}</td><td>${a.siteName}</td><td>${a.op?a.op.name:'<span class="dim">Unassigned</span>'}</td><td class="r mono">${a.prod} / ${a.idle} h</td><td><div class="row" style="gap:8px"><div class="bar" style="width:70px"><i class="${a.fuel<25?'crit':''}" style="width:${a.fuel}%"></i></div><span class="mono muted">${a.fuel}%</span></div></td><td class="r mono ${a.svcIn<0?'down':''}">${a.svcIn<0?Math.abs(a.svcIn)+' h over':a.svcIn+' h'}</td><td class="mono dim">${a.seen}</td></tr>`).join('')}
function filtered(){return ASSETS.filter(a=>(S.filter==='all'||a.st===S.filter||a.own===S.filter)&&(S.cls==='all'||a.k===S.cls))}
function assets(){
 const head=`<div class="toolbar">${[['all','All'],['working','Working'],['idle','Idle'],['fault','Fault'],['offline','Offline'],['rented-in','Rented in'],['rented-out','Rented out']].map(([k,l])=>`<button class="chip ${S.filter===k?'on':''}" data-f="${k}">${l} <span class="mono">${k==='all'?ASSETS.length:ASSETS.filter(a=>a.st===k||a.own===k).length}</span></button>`).join('')}<span class="sp"></span><button class="btn" data-toast="Filter panel is out of concept scope">${ic('filter')}More filters</button><button class="btn" data-toast="Export queued: assets.csv">${ic('download')}Export CSV</button><button class="btn pri" data-toast="Add-asset flow is out of concept scope">${ic('plus')}Add asset</button></div>`;
 const th=`<thead><tr><th>Asset</th><th>Status</th><th>Ownership</th><th>Site</th><th>Operator</th><th class="r">Prod / idle today</th><th>Fuel</th><th class="r">Next service</th><th>Last seen</th></tr></thead>`;
 let body;
 if(S.view==='loading')body=`<table class="t">${th}<tbody>${skeletonRows(9,9)}</tbody></table>`;
 else if(S.view==='empty')body=stateBlock('empty','truck','No assets in this workspace yet','Add your first machine or connect a tracker and it will appear here within five seconds of its first report.',`<button class="btn pri">${ic('plus')}Add asset</button><button class="btn">${ic('link')}Connect tracker</button>`);
 else if(S.view==='error')body=stateBlock('err','alert','Asset list did not load','The request timed out after 8 s. Your data is safe; live positions keep streaming.',`<button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'GET /v1/assets · 504 · req_7f3a91');
 else {const l=filtered();body=l.length?`<div style="max-height:calc(100vh - 190px);overflow:auto"><table class="t">${th}<tbody>${assetRows(l)}</tbody></table></div>`:stateBlock('empty','filter','No assets match these filters','Try a different status or clear the filters.',`<button class="btn" data-f="all">${ic('x')}Clear filters</button>`)}
 return head+`<div class="card">${body}</div>`+drawer();
}
function drawer(){const a=byId(S.sel);return `<aside class="drawer" id="drawer"><div class="hd"><span class="glyph">${glyph(a.k)}</span><div><b class="mono">${a.id}</b><div class="dim">${a.model} · ${a.label}</div></div><span style="flex:1"></span><button class="btn sm ghost" id="dclose">${ic('x')}Close</button></div>
 <div class="bd"><div class="hero-eq">${glyph(a.k)}</div><div class="row wrap">${bdg(a.st)}${own(a.own)}<span class="bdg plain off">${a.proto}</span></div>
 <dl class="kv"><dt>Site</dt><dd>${a.siteName}</dd><dt>Operator</dt><dd>${a.op?a.op.name:'Unassigned'}</dd><dt>Engine hours</dt><dd>${a.hours.toLocaleString()} h</dd><dt>Today productive / idle</dt><dd>${a.prod} / ${a.idle} h</dd><dt>Fuel</dt><dd>${a.fuel} %</dd><dt>Rate</dt><dd>$${a.rate} / h</dd><dt>Tracker</dt><dd>${a.tracker}</dd><dt>Last report</dt><dd>${a.seen}</dd></dl>
 <div class="row wrap"><a class="btn pri" href="#/telemetry">${ic('pulse')}Open telemetry</a><a class="btn" href="#/map">${ic('map')}Show on map</a><a class="btn" href="#/maintenance">${ic('wrench')}Service history</a></div></div></aside>`}

function telemetry(){
 const a=byId('EX-204');const lab=['06:00','06:15','06:30','06:45','07:00'];
 const coolant=series(40,86,3,21).map((v,i)=>i>30?v+(i-30)*2.4:v);
 const g=(v,mn,mx,l,u,o={})=>`<div class="gauge">${gauge(v,mn,mx,o)}<div class="val">${v}</div><small>${u}</small><label>${l}</label></div>`;
 return `<div class="toolbar"><div class="asset-cell"><span class="glyph">${glyph('excavator')}</span><div><b>${a.id}</b><small>${a.model} · ${a.siteName} · ${a.op.name}</small></div></div>${bdg('fault')}${own(a.own)}<span class="bdg plain off">J1939 · 250 kbit/s</span><span class="sp"></span><div class="seg"><button>1 h</button><button class="on">Shift</button><button>7 d</button></div><button class="btn" data-toast="Raw readings export queued">${ic('download')}Export raw readings</button><a class="btn pri" href="#/alerts">${ic('swap')}Open alternative plan</a></div>
 <div class="banner crit" style="margin-bottom:16px">${ic('flame')}<b>Coolant 108 °C for 4 min.</b><span>Engine derate active. Estimated exposure $1,840 / h while the trench crew waits.</span><span class="sp"></span><button class="btn sm danger" data-toast="Alert AL-7741 acknowledged">${ic('check')}Acknowledge</button></div>
 <div class="grid" style="grid-template-columns:1fr 1.5fr">
  <div class="card"><header><h3>Live readings</h3><small>UPDATED 2 S AGO</small></header><div class="body grid" style="grid-template-columns:repeat(3,1fr);gap:4px">
   ${g(1840,0,2600,'Engine speed','RPM · PGN 61444',{warn:2200,crit:2400})}${g(108,40,120,'Coolant','°C · PGN 65262',{warn:98,crit:104})}${g(42,0,100,'Fuel level','% · PGN 65276',{color:'var(--amber)'})}
   ${g(27.4,20,30,'Battery','V · SPN 168',{color:'var(--ok)'})}${g(64,0,100,'Engine load','% · SPN 92',{warn:85,crit:95})}${g(21.3,0,40,'Fuel rate','L/h · PGN 65266',{color:'var(--info)'})}</div></div>
  <div class="card"><header><h3>Coolant temperature</h3><small>°C · 30 S SAMPLES</small><span class="sp"></span><div class="legend"><span><i style="background:var(--crit)"></i>EX-204</span><span><i style="background:var(--tx-3)"></i>Class median</span></div></header><div class="body">${area([{d:series(40,84,2,5),c:'var(--tx-3)',dash:true,w:1.3},{d:coolant,c:'var(--crit)',fill:true,limit:104}],{h:230,labels:lab,max:120,unit:'°'})}</div></div>
 </div>
 <div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:16px">
  <div class="card"><header><h3>Shift timeline</h3><small>RULE: IDLE = ENGINE ON, LOAD &lt; 20 %, &gt; 3 MIN</small><span class="sp"></span><div class="legend"><span><i style="background:var(--ok)"></i>Productive 5.4 h</span><span><i style="background:var(--idle)"></i>Idle 2.1 h</span><span><i style="background:var(--bg-4)"></i>Off</span><span><i style="background:var(--crit)"></i>Fault</span></div></header>
   <div class="body"><div class="tl">${[['bg-4',6],['ok',14],['idle',4],['ok',18],['idle',6],['ok',12],['bg-4',5],['ok',16],['idle',7],['ok',6],['crit',3],['bg-4',3]].map(([c,w])=>`<i style="width:${w}%;background:var(--${c})"></i>`).join('')}</div><div class="axis"><span>06:00</span><span>08:00</span><span>10:00</span><span>12:00</span><span>14:00</span></div>
   <div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:16px">${[['Engine hours','7.5 h','PGN 65253'],['Distance','1.2 km','PGN 65217'],['Fuel used','158 L','21.1 L/h avg'],['Idle cost','$294','at $140 / h']].map(([l,v,s])=>`<div><div class="dim mono" style="font-size:10.5px;letter-spacing:.1em">${l.toUpperCase()}</div><div style="font:600 26px var(--f-display)">${v}</div><div class="dim mono" style="font-size:11px">${s}</div></div>`).join('')}</div></div></div>
  <div class="card"><header><h3>Faults & data quality</h3><small>DM1 ACTIVE</small></header><table class="t"><thead><tr><th>Code</th><th>Meaning</th><th>Since</th><th>Quality</th></tr></thead><tbody>
   <tr><td class="dtc down">SPN 110 · FMI 0</td><td>Coolant temp above normal</td><td class="mono">06:48</td><td><span class="bdg ok">Valid</span></td></tr>
   <tr><td class="dtc" style="color:var(--idle)">SPN 111 · FMI 17</td><td>Coolant level low</td><td class="mono">06:41</td><td><span class="bdg ok">Valid</span></td></tr>
   <tr><td class="dtc dim">SPN 96 · FMI 19</td><td>Fuel level: 3 readings excluded</td><td class="mono">05:12</td><td><span class="bdg idle">Out of range</span></td></tr>
   <tr><td class="dtc dim">GNSS</td><td>HDOP 0.9 · 14 satellites</td><td class="mono">live</td><td><span class="bdg ok">Valid</span></td></tr></tbody></table></div>
 </div>`;
}

function operators(){
 const cs={valid:['ok','Certified'],expiring:['idle','Expiring'],expired:['crit','Expired']};
 return `<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
  ${kpi('On shift now','users','12<small>/ 18</small>','3 start at 14:00')}${kpi('Avg safety score','shield','86','<span class="up">+2</span> vs last week')}${kpi('Certifications at risk','alert',`${OPERATORS.filter(o=>o.status!=='valid').length}`,'expiring within 30 days or expired',null,true)}${kpi('Unassigned machines','truck','4','engine on without operator: 0')}</div>
 <div class="card"><header><h3>Operators</h3><small>${OPERATORS.length} PEOPLE</small><span class="sp"></span><button class="btn sm" data-toast="Export queued: operators.csv">${ic('download')}Export CSV</button><button class="btn sm pri" data-toast="Invite flow is out of concept scope">${ic('plus')}Invite operator</button></header>
 ${S.view==='loading'?`<table class="t"><tbody>${skeletonRows(8,7)}</tbody></table>`:S.view==='empty'?stateBlock('empty','users','No operators yet','Invite operators so machine hours and inspections carry a name.',`<button class="btn pri">${ic('plus')}Invite operator</button>`):S.view==='error'?stateBlock('err','alert','Operators did not load','We could not reach the roster service.',`<button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'GET /v1/operators · 503'):
 `<div style="max-height:calc(100vh - 330px);overflow:auto"><table class="t"><thead><tr><th>Operator</th><th>Site · shift</th><th>Certification</th><th>Next expiry</th><th class="r">Hours (30 d)</th><th>Idle share</th><th class="r">Harsh events</th><th class="r">Safety score</th></tr></thead><tbody>
 ${OPERATORS.map(o=>{const [c,l]=cs[o.status];const e=o.certs[0];return `<tr><td><div class="person"><span class="av">${o.ini}</span><div><b>${o.name}</b><div class="dim mono" style="font-size:11px">${o.id}</div></div></div></td><td>${o.site} <span class="dim mono">· ${o.shift}</span></td><td><span class="bdg ${c}">${l}</span></td><td class="mono ${e[1]<0?'down':''}">${e[0]} · ${e[1]<0?Math.abs(e[1])+' d ago':'in '+e[1]+' d'}</td><td class="r mono">${o.hours}</td><td><div class="row" style="gap:8px"><div class="bar" style="width:80px"><i class="${o.idlePct>22?'crit':'ok'}" style="width:${o.idlePct*3}%"></i></div><span class="mono muted">${o.idlePct}%</span></div></td><td class="r mono">${o.harsh}</td><td class="r"><span class="score" style="color:${o.score>=85?'var(--ok)':o.score>=78?'var(--idle)':'var(--crit)'}">${o.score}</span></td></tr>`}).join('')}</tbody></table></div>`}</div>`;
}

function maintenance(){
 return `<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
  ${kpi('Overdue services','alert','2','EX-204 · CR-301',null,true)}${kpi('Due in 7 days','cal','9','parts reserved for 7')}${kpi('Fleet availability','check','93.4<small>%</small>','<span class="up">+1.1 pt</span> this month',spark(series(20,92,1.5,31),'var(--ok)'))}${kpi('Downtime cost (MTD)','dollar','$18,260','41 h unplanned · 63 h planned',spark(series(20,40,8,33),'var(--idle)'))}</div>
 <div class="toolbar"><div class="seg"><button class="on">${ic('layers')}Board</button><button>${ic('cal')}Calendar</button></div><button class="chip on">All sites</button><button class="chip">Preventive</button><button class="chip">Defects</button><button class="chip">Inspections</button><span class="sp"></span><button class="btn pri" data-toast="Work order draft created">${ic('plus')}New work order</button></div>
 ${S.view==='loading'?`<div class="kan">${[0,1,2,3].map(()=>`<div class="col"><div class="sk" style="width:40%;margin:8px"></div>${[0,1].map(()=>`<div class="wo"><div class="sk" style="width:30%"></div><div class="sk" style="width:80%"></div><div class="sk" style="width:55%"></div></div>`).join('')}</div>`).join('')}</div>`:S.view==='empty'?`<div class="card">${stateBlock('empty','wrench','No work orders','Service intervals create work orders automatically once engine hours start reporting.',`<button class="btn pri">${ic('plus')}New work order</button>`)}</div>`:S.view==='error'?`<div class="card">${stateBlock('err','alert','Maintenance board did not load','Try again, or check status if this keeps happening.',`<button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'GET /v1/work-orders · 500')}</div>`:
 `<div class="kan">${WORK.map(c=>`<div class="col"><h4>${c.col}<em>${c.items.length}</em></h4>${c.items.map(([id,a,t,w,s,site])=>{const as=byId(a);return `<div class="wo"><div class="row" style="justify-content:space-between"><span class="id">${id}</span><span class="bdg plain ${s}">${w}</span></div><b>${t}</b><div class="asset-cell"><span class="glyph" style="width:28px;height:28px">${glyph(as?as.k:'truck')}</span><div><b>${a}</b><small>${as?as.model:''} · ${site}</small></div></div></div>`}).join('')}</div>`).join('')}</div>`}`;
}

function alerts(){
 return `<div class="grid" style="grid-template-columns:420px 1fr;align-items:start">
  <div class="card"><header><h3>Alert queue</h3><small>${ALERTS.length} OPEN</small><span class="sp"></span><button class="btn sm ghost" data-toast="Rule builder is out of concept scope">${ic('gear')}Rules</button></header>
   <div class="body row wrap" style="border-bottom:1px solid var(--line);padding:10px 16px">${['All','Health','Security','Operations','Commercial','Device'].map((c,i)=>`<button class="chip ${i?'':'on'}">${c}</button>`).join('')}</div>
   ${S.view==='empty'?stateBlock('empty','check','All clear','No open alerts. Informational events are in the daily summary.',''):S.view==='error'?stateBlock('err','alert','Alert stream disconnected','Reconnecting in 5 s. Critical alerts still reach SMS and push.',`<button class="btn" data-v="live">${ic('refresh')}Reconnect now</button>`,'WSS · code 1006'):S.view==='loading'?`<div class="body" style="display:grid;gap:14px">${[0,1,2,3].map(()=>`<div class="sk" style="height:54px"></div>`).join('')}</div>`:
   `<div class="list">${ALERTS.map((a,i)=>`<div style="${i?'':'background:var(--bg-2);box-shadow:inset 3px 0 0 var(--crit)'}"><span class="sev ${a.sev}">${ic(a.icon)}</span><div style="min-width:0"><b>${a.t}</b><p>${a.d}</p><div class="row" style="margin-top:8px"><span class="bdg plain ${a.sev}">${a.cost}</span>${a.ack?'<span class="bdg plain off">Acknowledged</span>':'<span class="bdg plain amber">Needs ack</span>'}</div></div><time>${a.time}</time></div>`).join('')}</div>`}</div>
  <div class="grid">
   <div class="card"><header><span class="sev crit">${ic('flame')}</span><div><h3>Coolant overheat · EX-204</h3><small>AL-7741 · CRITICAL · ESCALATES TO SITE MANAGER IN 04:12</small></div><span class="sp"></span><button class="btn sm" data-toast="Snoozed for 15 min">${ic('clock')}Snooze 15 min</button><button class="btn sm danger" data-toast="Alert AL-7741 acknowledged">${ic('check')}Acknowledge</button></header>
    <div class="body grid" style="grid-template-columns:repeat(4,1fr)">${[['What happened','108 °C for 4 min, derate active'],['Who is affected','Trench crew of 6, starts 07:30'],['Cost if nothing changes','$1,840 / h idle crew + hire'],['Recommended','Move EX-208 from Quarry Road Yard']].map(([l,v])=>`<div><div class="dim mono" style="font-size:10.5px;letter-spacing:.1em;margin-bottom:4px">${l.toUpperCase()}</div><b>${v}</b></div>`).join('')}</div></div>
   <div class="card"><header><h3>Alternative plans</h3><small>RANKED BY WEIGHTED SCORE · TIME 40 % · COST 35 % · RISK 25 %</small><span class="sp"></span><div class="seg"><button class="on">Balanced</button><button>Fastest</button><button>Cheapest</button></div></header>
    <div class="body" style="display:grid;gap:12px">${PLANS.map(p=>`<div class="opt ${p.best?'best':''}"><div class="rk">0${p.rk}</div><div><div class="row"><b style="font-size:14px">${p.t}</b>${p.best?'<span class="bdg plain amber">Best ranked</span>':''}</div><div class="muted" style="margin-top:2px">${p.d}</div><div class="nums"><span><b>${p.eta}</b>on site</span><span><b>${p.cost}</b>move / hire</span><span><b>${p.idle}</b>idle crew</span><span><b>${p.pen}</b>penalty exposure</span><span><b>${p.score}</b>score</span></div></div>
     ${p.best?`<button class="btn pri" data-toast="Plan 01 dispatched: TR-331 assigned, crew notified">${ic('check')}Dispatch this plan</button>`:`<button class="btn" data-toast="Plan 0${p.rk} selected for review">${ic('eye')}Review plan</button>`}</div>`).join('')}
    <div class="dim mono" style="font-size:11px">Decision, selector and revised ETA are written to the audit trail when a plan is dispatched.</div></div></div>
  </div></div>`;
}

function ledger(){
 return `<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:16px">
  ${kpi('Supplier invoice','doc','$6,216','INV-4831 · Halden Plant Hire')}${kpi('Ledger allows','ledger','$5,936','44.4 h rated from engine hours')}${kpi('Disputed','alert','$280','2.0 h on Thu 10 Dec',null,true)}${kpi('Contract cap','clock','184<small>/ 200 h</small>','92 % used · 6 working days left')}</div>
 <div class="grid" style="grid-template-columns:1fr">
 <div class="card"><header><h3>EX-204 · hire HPH-2291</h3><small>IMMUTABLE HOURS LEDGER · $140 / H · 8 H MINIMUM · OVERTIME 1.5×</small><span class="sp"></span><button class="btn sm" data-toast="Accounting export queued">${ic('download')}Export for accounting</button></header>
 <table class="t"><thead><tr><th>Day</th><th>Engine on</th><th class="r">Engine h</th><th class="r">Productive</th><th class="r">Idle</th><th class="r">Ledger h</th><th class="r">Supplier h</th><th>Result</th><th>Evidence</th></tr></thead><tbody>
 ${LEDGER.map(([d,t,e,p,i,min,s,st,note])=>{const led=Math.max(e,min);return `<tr class="${st==='crit'?'sel':''}"><td><b>${d}</b></td><td class="mono muted">${t}</td><td class="r mono">${e.toFixed(1)}</td><td class="r mono">${p.toFixed(1)}</td><td class="r mono">${i.toFixed(1)}</td><td class="r mono">${led.toFixed(1)}</td><td class="r mono ${s>led?'down':''}">${s.toFixed(1)}</td><td><span class="bdg ${st==='crit'?'crit':st==='idle'?'idle':'ok'}">${st==='crit'?'Overbilled':st==='idle'?'Standby':'Matched'}</span> <span class="muted">${note}</span></td><td><a class="btn sm ghost" href="#/telemetry">${ic('link')}Readings</a></td></tr>`}).join('')}
 </tbody></table><div class="body row" style="justify-content:flex-end;gap:10px"><span class="muted">Every invoice line links to raw readings with timestamps and quality flags.</span><button class="btn" data-toast="Approved 4 matched lines">${ic('check')}Approve matched lines</button><button class="btn pri" data-toast="Dispute raised with supplier: $280">${ic('alert')}Dispute $280</button></div></div>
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
 return `<div class="mapwrap"><div class="mapside"><div class="hd"><label class="search" style="width:auto">${ic('search')}<input placeholder="Filter by ID or model" aria-label="Filter assets"></label>
  <div class="row wrap">${[['all','All'],['working','Working'],['idle','Idle'],['fault','Fault'],['offline','Offline']].map(([k,l])=>`<button class="chip ${S.filter===k?'on':''}" data-f="${k}">${l} <span class="mono">${k==='all'?ASSETS.length:cnt(k)}</span></button>`).join('')}</div></div>
  <div class="ls">${S.view==='loading'?Array(9).fill(`<div class="mrow"><div class="sk" style="width:34px;height:34px"></div><div style="flex:1;display:grid;gap:6px"><div class="sk" style="width:40%"></div><div class="sk" style="width:70%"></div></div></div>`).join(''):S.view==='empty'||!list.length?stateBlock('empty','map','No assets to show','No tracker has reported in this workspace or filter.',`<button class="btn" data-f="all">${ic('x')}Clear filters</button>`):list.map(a=>`<div class="mrow ${a.id===S.sel?'sel':''}" data-id="${a.id}"><span class="glyph">${glyph(a.k)}</span><div class="asset-cell"><div><b>${a.id}</b><small>${a.model} · ${a.site}</small></div></div><div class="m">${bdg(a.st)}<div style="margin-top:4px">${a.seen}</div></div></div>`).join('')}</div></div>
  <div class="mapstage"><div id="mapgl"></div>
   ${S.view==='error'?`<div class="mapui" style="inset:0;display:grid;place-items:center;background:rgba(10,12,13,.75)"><div class="glass" style="max-width:420px">${stateBlock('err','wifiOff','Map tiles unavailable','You are offline. The cached map pack for Riverbend Crossing (42 MB) is ready, and positions will sync when you reconnect.',`<button class="btn pri" data-v="live">${ic('download')}Use offline map pack</button><button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'Last position sync 06:52:14')}</div></div>`:''}
   <div class="mapui tl"><div class="glass row" style="padding:6px">${[['fence','Geofences',1],['route','Routes',1],['layers','Cluster',1],['eye','Satellite',0]].map(([i,l,on])=>`<button class="chip ${on?'on':''}" data-toggle>${ic(i)}${l}</button>`).join('')}</div></div>
   <div class="mapui tr glass" id="mapcard"></div>
   <div class="mapui bl glass pb"><button class="btn sm pri" id="playbtn">${ic('play')}Play route</button><div><b class="mono">TR-331</b> <span class="dim">Quarry Road Yard → Riverbend Crossing</span></div><div class="track"><svg viewBox="0 0 400 26" preserveAspectRatio="none"><line x1="0" x2="400" y1="13" y2="13" stroke="var(--line-3)" stroke-width="3"/><line id="pbfill" x1="0" x2="230" y1="13" y2="13" stroke="var(--info)" stroke-width="3"/><circle id="pbdot" cx="230" cy="13" r="6" fill="var(--info)" stroke="var(--bg-1)" stroke-width="2"/><rect x="262" y="6" width="3" height="14" fill="var(--idle)"/></svg></div><span class="mono muted">ETA 07:26 · <span style="color:var(--idle)">+11 min deviation</span></span></div>
  </div></div>`;
}
function mapCard(){const a=byId(S.sel),el=$('#mapcard');if(!el)return;
 el.innerHTML=`<div style="padding:14px;display:grid;gap:12px"><div class="row"><span class="glyph">${glyph(a.k)}</span><div><b class="mono">${a.id}</b><div class="dim">${a.model}</div></div><span style="flex:1"></span>${bdg(a.st)}</div>
 <dl class="kv"><dt>Site</dt><dd>${a.siteName}</dd><dt>Operator</dt><dd>${a.op?a.op.name:'Unassigned'}</dd><dt>Productive / idle</dt><dd>${a.prod} / ${a.idle} h</dd><dt>Fuel</dt><dd>${a.fuel} %</dd><dt>Position</dt><dd>${a.pos[1].toFixed(4)}, ${a.pos[0].toFixed(4)}</dd><dt>Last report</dt><dd>${a.seen}</dd></dl>
 ${a.st==='fault'?`<div class="banner crit">${ic('flame')}<span>Coolant 108 °C · crew starts 07:30</span></div>`:''}
 <div class="row"><a class="btn sm pri" href="#/telemetry">${ic('pulse')}Telemetry</a><a class="btn sm" href="#/alerts">${ic('swap')}Alternative plan</a></div></div>`}
function initMap(){
 if(S.view==='loading'||!window.maplibregl)return;
 const map=mapObj=new maplibregl.Map({container:'mapgl',style:'https://tiles.openfreemap.org/styles/dark',center:[-114.052,51.030],zoom:11.35,attributionControl:{compact:true},preserveDrawingBuffer:true});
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
  drawMarkers();
 });
 map.on('zoomend',drawMarkers);
}
function drawMarkers(){
 if(!mapObj)return;Object.values(markers).forEach(m=>m.remove());markers={};
 const list=S.view==='empty'?[]:filtered(),z=mapObj.getZoom();
 const groups={};
 for(const a of list){const key=z<12.2&&a.st!=='transit'&&a.id!==S.sel?a.site:a.id;(groups[key]=groups[key]||[]).push(a)}
 for(const [key,g] of Object.entries(groups)){
  const el=document.createElement('div');
  if(g.length>1){const s=SITES.find(x=>x.code===key),bad=g.some(a=>a.st==='fault');el.innerHTML=`<div style="width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(16,19,20,.92);border:2px solid ${bad?'var(--crit)':'var(--amber)'};font:600 17px var(--f-display);box-shadow:0 0 0 6px ${bad?'rgba(255,93,82,.16)':'rgba(246,168,33,.14)'};cursor:pointer">${g.length}</div>`;
   el.onclick=()=>mapObj.flyTo({center:s.c,zoom:14.2});markers[key]=new maplibregl.Marker({element:el}).setLngLat(s.c).addTo(mapObj)}
  else{const a=g[0];el.innerHTML=`<div class="pin ${a.st} ${a.id===S.sel?'sel':''}" title="${a.id}">${glyph(a.k)}</div>`;el.onclick=()=>select(a.id);markers[key]=new maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat(a.pos).addTo(mapObj)}
 }
}
function select(id){S.sel=id;$$('[data-id]').forEach(r=>r.classList.toggle('sel',r.dataset.id===id));mapCard();drawMarkers()}
function playRoute(){const t=byId('TR-331');let k=0;const btn=$('#playbtn');clearInterval(tick);btn.innerHTML=ic('pause')+'Playing';
 tick=setInterval(()=>{k+=.01;if(k>=1||!$('#pbdot')){clearInterval(tick);if(btn.isConnected)btn.innerHTML=ic('play')+'Play route';return}
  const f=k*(ROUTE.length-1),i=Math.floor(f),u=f-i,a=ROUTE[i],b=ROUTE[i+1];t.pos=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
  $('#pbdot').setAttribute('cx',400*k);$('#pbfill').setAttribute('x2',400*k);if(markers['TR-331'])markers['TR-331'].setLngLat(t.pos)},60)}

/* ---------- system page (also used by the board) ---------- */
import {systemPage} from './system.js';

const SCREENS={dashboard,map:mapScreen,telemetry,alerts,assets,operators,maintenance,ledger,system:systemPage};
function render(){
 const route=(location.hash.replace('#/','')||'dashboard').split('?')[0];const r=SCREENS[route]?route:'dashboard';
 if(mapObj){mapObj.remove();mapObj=null;markers={}}clearInterval(tick);
 $('#app').innerHTML=shell(r);const m=$('#main');m.classList.toggle('flush',r==='map');
 const loadAll=S.view==='loading'&&['dashboard','telemetry','ledger'].includes(r);
 const errAll=S.view==='error'&&['dashboard','telemetry','ledger'].includes(r);
 const empAll=S.view==='empty'&&['dashboard','telemetry','ledger'].includes(r);
 m.innerHTML=loadAll?`<div class="grid" style="grid-template-columns:repeat(5,1fr)">${Array(5).fill(`<div class="card kpi"><div class="sk" style="width:50%"></div><div class="sk" style="height:34px;width:60%"></div><div class="sk" style="width:80%"></div></div>`).join('')}</div><div class="grid" style="grid-template-columns:1.55fr 1fr;margin-top:16px">${Array(2).fill(`<div class="card"><div class="body"><div class="sk" style="height:240px"></div></div></div>`).join('')}</div>`
  :errAll?`<div class="card">${stateBlock('err','alert','This view did not load','The service took too long to answer. Nothing was lost.',`<button class="btn" data-v="live">${ic('refresh')}Retry now</button>`,'504 · req_7f3a91')}</div>`
  :empAll?`<div class="card">${stateBlock('empty','inbox','Nothing to show yet','Connect a tracker or import assets to start seeing hours, costs and alerts.',`<button class="btn pri">${ic('link')}Connect tracker</button><button class="btn">${ic('download')}Import assets CSV</button>`)}</div>`
  :SCREENS[r]();
 if(r==='map'){initMap();mapCard()}
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-toast]');if(t)return toast(t.dataset.toast);
 const v=e.target.closest('[data-v]');if(v){S.view=v.dataset.v;return render()}
 const f=e.target.closest('[data-f]');if(f){S.filter=f.dataset.f;return render()}
 const tg=e.target.closest('[data-toggle]');if(tg)return tg.classList.toggle('on');
 const tn=e.target.closest('[data-t]');if(tn){S.tenant=TENANTS.find(x=>x.id===tn.dataset.t);toast('Switched workspace: '+S.tenant.name+'. Data is isolated per tenant.');return render()}
 if(e.target.closest('#tenant'))return $('#tenant').classList.toggle('open');
 if(e.target.closest('#playbtn'))return playRoute();
 if(e.target.closest('#dclose'))return $('#drawer').classList.remove('open');
 const row=e.target.closest('[data-id]');if(row){const id=row.dataset.id;if($('#drawer')){S.sel=id;const d=$('#drawer');d.outerHTML=drawer();$$('tr[data-id]').forEach(r=>r.classList.toggle('sel',r.dataset.id===id));requestAnimationFrame(()=>$('#drawer').classList.add('open'))}else{select(id);const a=byId(id);mapObj&&mapObj.flyTo({center:a.pos,zoom:14})}}
});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT/.test(document.activeElement.tagName)){e.preventDefault();$('.search input').focus()}});
addEventListener('hashchange',render);render();
