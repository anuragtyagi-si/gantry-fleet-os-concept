import {ic,glyph,mark} from './icons.js';
import {tokensBlock,componentsBlock,statesBlock} from './system.js';
const h=(n,t,p)=>`<div class="b-h"><span class="n">${n}</span><h2>${t}</h2><p>${p}</p></div>`;
const fig=(f,n,t,d)=>`<figure class="b-fig"><div class="shot"><img src="board/screens/${f}.png" alt="${t}" loading="lazy"></div><figcaption><i>${n}</i><b>${t}</b><span>${d}</span></figcaption></figure>`;
const phone=(small,title,body,tab)=>`<div class="phone"><div class="scr"><div class="sb"><span>06:52</span><span>5G · 84 %</span></div><div class="ph"><small>${small}</small><h5>${title}</h5></div><div class="pb2">${body}</div><div class="tab">${[['truck','My machine'],['check','Checks'],['bell','Alerts'],['user','Me']].map(([i,l],k)=>`<span class="${k===tab?'on':''}">${ic(i)}${l}</span>`).join('')}</div></div></div>`;
const chk=(t,s)=>`<div class="chk ${s}"><i>${s==='ok'?ic('check'):s==='bad'?ic('x'):''}</i><span>${t}</span></div>`;

document.getElementById('board').innerHTML=`
<section class="b-cover"><div><div class="lock">${mark}Gantry Fleet OS</div>
 <h1>Every machine.<br>Every hour.<br><em>Every dollar.</em></h1>
 <p>A multi-tenant platform for construction fleets that own, rent in and rent out equipment. One live picture of where each asset is, what it is doing, what it costs, and what to do when a machine goes down before the crew arrives.</p>
 <div class="facts"><div><b>9</b><span>Product screens</span></div><div><b>4</b><span>Mobile flows</span></div><div><b>4</b><span>States per view</span></div><div><b>5 s</b><span>Position refresh</span></div></div></div>
 <div class="shot"><img src="board/screens/map.png" alt="Live map"></div></section>

<section>${h('01 / STORY','One incident, end to end','The concept follows a single morning: excavator EX-204 overheats 40 minutes before a trench crew starts. Every screen below is a step in resolving it, so the data stays consistent across the product.')}
 <div class="b-flow">
 <div>${ic('flame')}<small>06:48</small><b>Detect</b><p>Coolant passes 104 °C for 4 minutes. One deduplicated critical alert, not a stream.</p></div>
 <div>${ic('dollar')}<small>06:49</small><b>Price it</b><p>Idle crew, hire rate and penalty exposure turn the fault into $1,840 per hour.</p></div>
 <div>${ic('swap')}<small>06:50</small><b>Rank options</b><p>Four alternatives scored on time, cost and risk, with the reasoning visible.</p></div>
 <div>${ic('route')}<small>06:52</small><b>Dispatch</b><p>EX-208 moves on low-loader TR-331 along a truck-legal route. ETA shared with site.</p></div>
 <div>${ic('ledger')}<small>Friday</small><b>Reconcile</b><p>The hours ledger rejects 2.0 overbilled hours on the hire invoice. $280 disputed with evidence.</p></div></div></section>

<section>${h('02 / OPERATE','Command screens','What a fleet manager keeps open all day: the fleet at a glance, the map, and one machine in depth.')}
 <div class="b-2">${fig('dashboard','2.1','Fleet dashboard','Utilisation, idle cost, rental exposure and the three things that need a decision now.')}
 ${fig('map','2.2','Live map','Clustered sites with geofences, per-status pins, route playback with deviation, and a detail card.')}
 ${fig('telemetry','2.3','Machine telemetry','J1939 readings with PGN references, a limit line, shift timeline, fault codes and data-quality flags.')}
 ${fig('alerts','2.4','Alerts and alternative plans','Each alert says what happened, who is affected, what it costs and what to do. Plans are ranked and auditable.')}</div></section>

<section>${h('03 / MANAGE','Vehicles, drivers, maintenance, billing','The registers behind the live view. Owned, rented-in and rented-out assets share one table and one status language.')}
 <div class="b-2">${fig('assets','3.1','Vehicles and equipment','Filter by status or ownership. Fuel, productive and idle hours, and next service on one row.')}
 ${fig('asset_detail','3.2','Asset detail','A drawer keeps the list in context: specs, tracker, rate, and direct links to telemetry, map and service history.')}
 ${fig('operators','3.3','Drivers and operators','Certification expiry, idle share, harsh events and a safety score per person.')}
 ${fig('maintenance','3.4','Maintenance board','Work orders created from engine-hour intervals move from due to done. Overdue is impossible to miss.')}
 ${fig('ledger','3.5','Rental hours ledger','Supplier invoice lines compared with rated engine hours. Adjustments are appended, never edited.')}
 ${fig('tenant','3.6','Tenant switching','Contractor, rental company and joint venture workspaces are isolated. The role changes with the workspace.')}</div></section>

<section>${h('04 / FIELD','Operator mobile','Offline-first flows for the people on the machine: start-of-shift checks, a fault report, and a clear state when there is no signal.')}
 <div class="phones">
 ${phone('Riverbend Crossing · shift 06:00','EX-204<br>Cat 336',`<div class="hero-eq" style="height:120px">${glyph('excavator')}</div><div class="row wrap"><span class="bdg crit">Fault</span><span class="bdg plain violet">Rented in</span></div><div class="banner crit">${ic('flame')}<span><b>Stop work.</b> Coolant 108 °C. Supervisor notified.</span></div><dl class="kv"><dt>Engine hours</dt><dd>4,127.6 h</dd><dt>Fuel</dt><dd>42 %</dd><dt>Today</dt><dd>5.4 / 2.1 h</dd><dt>Replacement</dt><dd>EX-208 · 07:26</dd></dl><span style="flex:1"></span><button class="btn pri">${ic('phone')}Call supervisor</button><button class="btn">${ic('doc')}Report a defect</button>`,0)}
 ${phone('Pre-start inspection · 5 of 7','Daily checks',`${chk('Walk-around: no leaks or damage','ok')}${chk('Tracks and undercarriage','ok')}${chk('Hydraulic oil level','ok')}${chk('Coolant level','bad')}${chk('Seat belt and mirrors','ok')}${chk('Horn and travel alarm','')}${chk('Fire extinguisher charged','')}<span style="flex:1"></span><button class="btn pri">${ic('check')}Submit inspection</button>`,1)}
 ${phone('Loading','Alerts',`${[0,1,2,3,4].map(()=>`<div class="chk" style="flex-direction:column;align-items:stretch;gap:8px"><div class="sk" style="width:45%"></div><div class="sk" style="width:90%"></div><div class="sk" style="width:65%"></div></div>`).join('')}`,2)}
 ${phone('No signal · saved on device','Offline',`<div class="state" style="padding:20px 0"><span class="ico">${ic('wifiOff','lg')}</span><h4>Working offline</h4><p>3 items are saved on this phone and will send when you are back in range.</p></div>${chk('Inspection · EX-204 · 06:02','ok')}${chk('Defect photo · coolant hose','ok')}${chk('Engine hours · 4,127.6 h','ok')}<span style="flex:1"></span><button class="btn">${ic('refresh')}Try to sync now</button>`,3)}
 </div></section>

<section>${h('05 / SYSTEM','Foundations, components, states','Tokens first. Every control is an icon with a label, every status has a colour and a word, and every list ships loading, empty and error.')}
 <div class="b-sys"><div class="card" style="margin-bottom:16px"><header><span class="mono dim">5.1</span><h3>Foundations</h3><small>COLOUR ROLES · TYPE · SPACE · RADIUS</small></header><div class="body">${tokensBlock()}</div></div>
 <div class="card" style="margin-bottom:16px"><header><span class="mono dim">5.2</span><h3>Components</h3><small>CONTROLS · STATUS · DATA DISPLAY</small></header><div class="body">${componentsBlock()}</div></div>
 <div class="card"><header><span class="mono dim">5.3</span><h3>States</h3><small>LOADING · EMPTY · ERROR · BANNERS</small></header><div class="body">${statesBlock()}</div></div></div></section>

<section>${h('06 / STATES IN CONTEXT','The same states on real screens','Not a separate sticker sheet: each state is reachable in the prototype from the switch in the top bar.')}
 <div class="b-2">${fig('assets_loading','6.1','Loading','Skeleton rows keep the table shape so nothing jumps when data lands.')}
 ${fig('assets_empty','6.2','Empty','A new workspace is told exactly how to get its first asset on screen.')}
 ${fig('assets_error','6.3','Error','Plain cause, reassurance, a retry, and a request reference for support.')}
 ${fig('map_error','6.4','Offline map','Tiles fail, the cached site pack takes over, and positions sync later.')}</div></section>

<section>${h('07 / PLATFORM','How it would be built','A proposed architecture for the brief. Figures on this board are design targets, not measured results.')}
 <div class="b-arch">
 <div><h4>${ic('bolt')}Ingest</h4><ul><li>Device gateway<span>Traccar + Go adapters</span></li><li>Protocols<span>J1939 · OBD-II · NMEA</span></li><li>Event bus<span>NATS JetStream</span></li><li>Late data<span>buffered, re-ordered</span></li></ul></div>
 <div><h4>${ic('layers')}Store</h4><ul><li>Core + tenancy<span>PostgreSQL RLS</span></li><li>Geo<span>PostGIS</span></li><li>Time series<span>TimescaleDB</span></li><li>Hot state<span>Redis</span></li></ul></div>
 <div><h4>${ic('pulse')}Serve</h4><ul><li>APIs<span>FastAPI + Go</span></li><li>Live<span>WebSocket / SSE</span></li><li>Web<span>React · TypeScript · MapLibre</span></li><li>Mobile<span>offline-first sync</span></li></ul></div>
 <div><h4>${ic('shield')}Operate</h4><ul><li>Cloud<span>AWS · containers · Terraform</span></li><li>Isolation<span>tenant_id on every row</span></li><li>Audit<span>append-only ledger</span></li><li>Roadmap<span>MVP · billing · planning</span></li></ul></div></div></section>

<div class="b-foot"><span>Gantry Fleet OS · concept</span><span>All names, assets and figures are simulated</span><span>Map data © OpenStreetMap · OpenFreeMap</span></div>`;

const fit=()=>{document.body.style.zoom=Math.min(1,innerWidth/2400)};fit();addEventListener('resize',fit);
