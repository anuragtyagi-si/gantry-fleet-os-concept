import {ic,glyph,mark} from './icons.js';
import {stateBlock,skeletonRows} from './states.js';
import {gauge,spark} from './charts.js';
import {series} from './data.js';

const sw=(n,v,l)=>`<div style="display:grid;gap:6px"><div style="height:56px;border-radius:var(--r-2);background:var(${n});border:1px solid var(--line-2)"></div><b style="font-size:12px">${l}</b><span class="mono dim" style="font-size:11px">${v}</span></div>`;
const sec=(n,t,s,b)=>`<section class="card" style="margin-bottom:16px"><header><span class="mono dim">${n}</span><h3>${t}</h3><small>${s}</small></header><div class="body">${b}</div></section>`;
const lab=t=>`<div class="mono dim" style="font-size:10.5px;letter-spacing:.1em;margin-bottom:8px">${t}</div>`;

export function tokensBlock(){return `<div class="grid" style="grid-template-columns:repeat(10,1fr)">
 ${sw('--bg-0','#0A0C0D','Canvas')}${sw('--bg-1','#101314','Surface')}${sw('--bg-3','#1D2225','Raised')}${sw('--tx-1','#EEF1F2','Text')}${sw('--tx-3','#75808A','Muted')}
 ${sw('--amber','#F6A821','Safety amber')}${sw('--ok','#3FD68F','Working')}${sw('--idle','#E8C45A','Idle')}${sw('--crit','#FF5D52','Fault')}${sw('--info','#62C6FF','In transit')}</div>
 <div class="grid" style="grid-template-columns:1.2fr 1fr 1fr;margin-top:24px;align-items:end">
  <div>${lab('DISPLAY · BARLOW CONDENSED 600')}<div style="font:600 56px/1 var(--f-display);letter-spacing:.01em">68% utilised</div></div>
  <div>${lab('BODY · BARLOW 400 / 600')}<div style="font-size:16px">Crew starts 07:30. <b>Move EX-208</b> from Quarry Road Yard.</div></div>
  <div>${lab('DATA · IBM PLEX MONO 500')}<div class="mono" style="font-size:16px">EX-204 · 4,127.6 h · 108 °C</div></div></div>
 <div class="row" style="margin-top:24px;gap:24px;align-items:flex-end">${lab('SPACE · 4 PT')}${[4,8,12,16,24,32,48].map(s=>`<div style="text-align:center"><div style="width:${s}px;height:${s}px;background:var(--amber);border-radius:2px;margin:0 auto 6px"></div><span class="mono dim" style="font-size:10px">${s}</span></div>`).join('')}
  <span style="width:24px"></span>${lab('RADIUS')}${[4,6,10,14].map(r=>`<div style="text-align:center"><div style="width:44px;height:32px;border:1px solid var(--line-3);border-radius:${r}px;margin-bottom:6px"></div><span class="mono dim" style="font-size:10px">${r}</span></div>`).join('')}</div>`}

export function componentsBlock(){return `<div class="grid" style="grid-template-columns:1.3fr 1fr 1fr;gap:28px">
 <div>${lab('BUTTONS · ALWAYS ICON + LABEL')}<div class="row wrap"><button class="btn pri">${ic('check')}Dispatch this plan</button><button class="btn">${ic('download')}Export CSV</button><button class="btn ghost">${ic('gear')}Rules</button><button class="btn danger">${ic('check')}Acknowledge</button></div>
  <div class="row wrap" style="margin-top:10px"><button class="btn pri" style="filter:brightness(1.08)">${ic('plus')}Hover</button><button class="btn pri" style="outline:2px solid var(--amber-hi);outline-offset:2px">${ic('plus')}Focus</button><button class="btn pri" disabled style="opacity:.45;cursor:not-allowed">${ic('plus')}Disabled</button><button class="btn" disabled style="opacity:.8">${ic('refresh')}Saving…</button><button class="btn sm">${ic('eye')}Small</button></div>
  <div style="margin-top:20px">${lab('SEGMENTED · CHIPS')}<div class="row wrap"><div class="seg"><button class="on">Balanced</button><button>Fastest</button><button>Cheapest</button></div><button class="chip on">Working <span class="mono">31</span></button><button class="chip">Idle <span class="mono">8</span></button></div></div>
  <div style="margin-top:20px">${lab('INPUTS · DEFAULT / FOCUS / ERROR')}<div class="row wrap" style="align-items:flex-start"><label class="search" style="width:200px">${ic('search')}<input placeholder="Search asset"></label><label class="search" style="width:200px;border-color:var(--amber);box-shadow:0 0 0 3px var(--amber-wash)">${ic('search')}<input value="EX-2"></label><div><label class="search" style="width:200px;border-color:var(--crit)">${ic('clock')}<input value="26.5 h"></label><div style="color:var(--crit);font-size:11.5px;margin-top:4px">A day has at most 24 engine hours.</div></div></div></div></div>
 <div>${lab('STATUS BADGES')}<div class="row wrap"><span class="bdg ok">Working</span><span class="bdg idle">Idle</span><span class="bdg crit">Fault</span><span class="bdg info">In transit</span><span class="bdg off">Offline</span></div>
  <div style="margin-top:14px">${lab('OWNERSHIP')}<div class="row wrap"><span class="bdg plain off">Owned</span><span class="bdg plain violet">Rented in</span><span class="bdg plain amber">Rented out</span></div></div>
  <div style="margin-top:20px">${lab('MAP PINS · STATUS BY COLOUR AND SHAPE')}<div class="row" style="gap:18px;height:50px;align-items:flex-end">${['working','idle','fault','transit','offline'].map((s,i)=>`<div class="pin ${s}" style="position:relative">${glyph(['excavator','loader','crane','truck','generator'][i])}</div>`).join('')}<div class="pin working sel" style="position:relative">${glyph('dozer')}</div></div></div>
  <div style="margin-top:20px">${lab('EQUIPMENT GLYPHS · ORIGINAL SET')}<div class="row wrap">${['excavator','dozer','crane','loader','truck','mixer','pickup','generator','tower'].map(g=>`<span class="glyph">${glyph(g)}</span>`).join('')}</div></div></div>
 <div>${lab('KPI CARD')}<div class="card kpi hot" style="background:var(--bg-2)"><label>${ic('clock')}Idle cost today</label><div class="v">$1,946</div><div class="d"><span class="down">+$310</span> · 8 machines idling</div>${spark(series(20,30,9,9),'var(--idle)')}</div>
  <div class="row" style="margin-top:16px;gap:20px"><div class="gauge" style="width:130px">${gauge(108,40,120,{warn:98,crit:104})}<div class="val">108</div><small>°C</small><label>Gauge</label></div><div style="flex:1">${lab('PROGRESS')}<div class="bar"><i class="ok" style="width:62%"></i></div><div class="bar" style="margin-top:8px"><i class="crit" style="width:92%"></i></div><div style="margin-top:14px">${lab('TOAST')}<div class="toast show" style="position:static;transform:none;display:inline-flex">${ic('check')}<span>Plan 01 dispatched</span></div></div></div></div></div></div>`}

export function statesBlock(){return `<div class="grid" style="grid-template-columns:repeat(3,1fr)">
 <div class="card" style="background:var(--bg-2)"><header><h3>Loading</h3><small>SKELETON, NEVER A SPINNER ALONE</small></header><table class="t"><tbody>${skeletonRows(5,4)}</tbody></table></div>
 <div class="card" style="background:var(--bg-2)"><header><h3>Empty</h3><small>SAYS WHAT TO DO NEXT</small></header>${stateBlock('empty','truck','No assets in this workspace yet','Add your first machine or connect a tracker and it will appear here within five seconds of its first report.',`<button class="btn pri">${ic('plus')}Add asset</button><button class="btn">${ic('link')}Connect tracker</button>`)}</div>
 <div class="card" style="background:var(--bg-2)"><header><h3>Error</h3><small>CAUSE, REASSURANCE, RETRY, REFERENCE</small></header>${stateBlock('err','alert','Asset list did not load','The request timed out after 8 s. Your data is safe; live positions keep streaming.',`<button class="btn">${ic('refresh')}Retry now</button>`,'GET /v1/assets · 504 · req_7f3a91')}</div></div>
 <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:16px">
 <div class="banner crit">${ic('flame')}<b>Critical.</b><span>Coolant 108 °C for 4 min on EX-204.</span></div>
 <div class="banner" style="border-color:var(--idle);background:var(--idle-wash)">${ic('wifiOff')}<b>Offline.</b><span>Showing cached map pack, 6 min old.</span></div>
 <div class="banner" style="border-color:var(--info);background:var(--info-wash)">${ic('lock')}<b>No access.</b><span>Billing is limited to Finance roles.</span></div></div>`}

export function systemPage(){return sec('01','Foundations','COLOUR ROLES · TYPE · SPACE · RADIUS',tokensBlock())+sec('02','Components','CONTROLS · STATUS · DATA DISPLAY',componentsBlock())+sec('03','States','EVERY LIST AND PANEL SHIPS ALL THREE',statesBlock())+
 `<div class="muted" style="margin-top:4px">Use the Live / Loading / Empty / Error switch in the top bar to see these states on every screen.</div>`}
