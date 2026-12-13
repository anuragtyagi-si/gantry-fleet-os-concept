// Simulated data for the Gantry Fleet OS concept. Nothing here is a real customer, asset or person.
function rng(seed){let s=seed;return()=>((s=(s*1664525+1013904223)%4294967296)/4294967296)}
const r=rng(20261213);
export const TENANTS=[
 {id:'ngc',name:'Northgate Civil',plan:'Scale · 220 assets',av:'NC',role:'Fleet manager'},
 {id:'hal',name:'Halden Plant Hire',plan:'Rental · 64 assets',av:'HP',role:'Rental desk'},
 {id:'bwj',name:'Brightwater JV',plan:'Portal',av:'BW',role:'Customer (read only)'},
];
export const SITES=[
 {id:'S1',name:'Riverbend Crossing',code:'RBC',c:[-114.0719,51.0532],poly:[[-114.0800,51.0570],[-114.0660,51.0575],[-114.0635,51.0505],[-114.0730,51.0488],[-114.0812,51.0520]],budget:4.2,spent:2.9},
 {id:'S2',name:'Eastfield Interchange',code:'EFI',c:[-113.9860,51.0390],poly:[[-113.9960,51.0430],[-113.9790,51.0440],[-113.9760,51.0350],[-113.9930,51.0338]],budget:7.8,spent:6.1},
 {id:'S3',name:'Quarry Road Yard',code:'QRY',c:[-114.0210,50.9960],poly:[[-114.0290,50.9995],[-114.0140,51.0000],[-114.0130,50.9925],[-114.0280,50.9920]],budget:0,spent:0},
 {id:'S4',name:'Ridgeview Reservoir',code:'RVR',c:[-114.1580,51.0820],poly:[[-114.1670,51.0860],[-114.1500,51.0865],[-114.1490,51.0780],[-114.1660,51.0778]],budget:3.1,spent:1.2},
];
const CLASSES=[
 ['excavator','EX','Excavator',['Cat 336','Komatsu PC210','Volvo EC220E','Hitachi ZX350'],185],
 ['dozer','DZ','Dozer',['Cat D6','Komatsu D61'],160],
 ['crane','CR','Crane',['Liebherr LTM 1100','Tadano GR-1000'],340],
 ['loader','LD','Wheel loader',['Volvo L120H','Cat 950'],140],
 ['truck','TR','Haul truck',['Volvo A40G','Mack Granite'],120],
 ['mixer','MX','Concrete mixer',['Kenworth T880'],110],
 ['pickup','PU','Pickup',['Ford F-250','Ram 2500'],28],
 ['generator','GN','Generator',['Atlas QAS 150'],22],
 ['tower','LT','Light tower',['Generac MLT6'],9],
];
const FIRST=['Maya','Dev','Lena','Tomas','Ines','Rafael','Noor','Kofi','Hana','Jonas','Priya','Soren','Amara','Luca','Yuki','Elif','Marek','Zara'];
const LAST=['Okafor','Lindqvist','Reyes','Haddad','Novak','Castell','Brandt','Ishida','Mensah','Varga','Dalton','Solberg','Achebe','Moretti','Kader','Feld','Ruiz','Tanaka'];
export const OPERATORS=FIRST.map((f,i)=>{
 const score=Math.round(72+r()*27);const exp=Math.round(r()*200)-20;
 return {id:'OP-'+(101+i),name:f+' '+LAST[i],ini:f[0]+LAST[i][0],score,hours:Math.round(120+r()*60),idlePct:Math.round(8+r()*22),harsh:Math.round(r()*6),
  certs:[['Excavator Class A',exp],['Rigging & Lifting',Math.round(r()*300)+10],['Site Safety Passport',Math.round(r()*400)+30]],
  status:exp<0?'expired':exp<30?'expiring':'valid',site:SITES[i%4].code,shift:['06:00–14:30','07:00–15:30','14:00–22:30'][i%3]};
});
const ST=['working','working','working','working','idle','idle','transit','fault','offline','working'];
const BASE={EX:200,DZ:220,CR:300,LD:410,TR:330,MX:610,PU:700,GN:510,LT:800};
export const ASSETS=[];
let n=0;
for(const [k,pre,label,models,rate] of CLASSES){
 const count={excavator:9,dozer:4,crane:3,loader:6,truck:8,mixer:4,pickup:6,generator:5,tower:3}[k];
 for(let i=0;i<count;i++){
  const site=SITES[Math.floor(r()*4)];const st=ST[Math.floor(r()*ST.length)];
  const own=['owned','owned','owned','rented-in','rented-in','rented-out'][Math.floor(r()*6)];
  const eng=+(4+r()*5.5).toFixed(1);const idle=+(eng*(0.08+r()*0.3)).toFixed(1);
  const pos=st==='transit'?[site.c[0]+(r()-.5)*.06,site.c[1]+(r()-.5)*.035]:[site.c[0]+(r()-.5)*.012,site.c[1]+(r()-.5)*.006];
  ASSETS.push({id:`${pre}-${BASE[pre]+i+1}`,k,label,model:models[i%models.length],site:site.code,siteName:site.name,st,own,
   pos,eng,idle,prod:+(eng-idle).toFixed(1),fuel:Math.round(18+r()*78),hours:Math.round(900+r()*7200),rate,
   util:Math.round(38+r()*55),op:st==='offline'?null:OPERATORS[Math.floor(r()*OPERATORS.length)],
   svcIn:Math.round(r()*230)+20,seen:st==='offline'?'3 h 12 m ago':Math.floor(r()*5)+' s ago',
   tracker:['Teltonika FMC650','Queclink GV350','CalAmp LMU-3640','BLE tag'][Math.floor(r()*4)],proto:k==='pickup'?'OBD-II':k==='tower'?'BLE':'J1939'});
  n++;
 }
}
// hand-set hero assets used across screens so the story is consistent
Object.assign(ASSETS.find(a=>a.id==='EX-204'),{model:'Cat 336',st:'fault',site:'RBC',siteName:'Riverbend Crossing',own:'rented-in',pos:[-114.0742,51.0527],fuel:42,eng:7.5,idle:2.1,prod:5.4,hours:4127.6,rate:140,util:71,op:OPERATORS[0],svcIn:-12,seen:'2 s ago',tracker:'Teltonika FMC650',proto:'J1939'});
Object.assign(ASSETS.find(a=>a.id==='EX-208'),{st:'idle',site:'QRY',siteName:'Quarry Road Yard',own:'owned',pos:[-114.0205,50.9957],fuel:88});
Object.assign(ASSETS.find(a=>a.id==='TR-331'),{st:'transit',pos:[-114.0420,51.0290]});
export const byId=id=>ASSETS.find(a=>a.id===id);
export const ROUTE=[[-114.0205,50.9957],[-114.0225,51.0040],[-114.0300,51.0130],[-114.0390,51.0230],[-114.0420,51.0290],[-114.0520,51.0370],[-114.0640,51.0450],[-114.0742,51.0527]];
export const ALERTS=[
 {id:'AL-7741',sev:'crit',icon:'flame',t:'Coolant overheat · EX-204',d:'SPN 110 FMI 0 · 108 °C for 4 min at Riverbend Crossing. Trench crew of 6 starts 07:30.',cost:'$1,840 / h exposure',act:'Open alternative plan',time:'06:52',ack:false,cat:'Health'},
 {id:'AL-7739',sev:'crit',icon:'fence',t:'Unauthorised movement · GN-512',d:'Left Eastfield geofence at 02:14, outside approved hours, no operator assigned.',cost:'$31,000 asset value',act:'Notify site security',time:'02:14',ack:true,cat:'Security'},
 {id:'AL-7735',sev:'idle',icon:'clock',t:'Excess idling · LD-414',d:'47 min idle with engine on. Rented-in at $140 / h.',cost:'$109 so far today',act:'Message operator',time:'06:31',ack:false,cat:'Operations'},
 {id:'AL-7733',sev:'idle',icon:'dollar',t:'Rental cap at 92 % · CR-301',d:'184 of 200 contract hours used. 6 working days left on hire.',cost:'$2,720 overage forecast',act:'Extend or off-hire',time:'06:05',ack:false,cat:'Commercial'},
 {id:'AL-7730',sev:'idle',icon:'route',t:'Route deviation · TR-331',d:'1.8 km off the truck-legal corridor near a 3.9 m bridge.',cost:'ETA +11 min',act:'Send corrected route',time:'05:58',ack:false,cat:'Delivery'},
 {id:'AL-7722',sev:'info',icon:'wifiOff',t:'Tracker offline · DZ-222',d:'No position for 3 h 12 m. Backup battery 11 %.',cost:'Hours ledger paused',act:'Schedule device check',time:'03:40',ack:true,cat:'Device'},
 {id:'AL-7718',sev:'info',icon:'wrench',t:'Service due in 18 h · EX-208',d:'500 h service. Parts in stock at Quarry Road Yard.',cost:'2.5 h downtime',act:'Book service bay',time:'Yesterday',ack:true,cat:'Health'},
];
export const PLANS=[
 {rk:1,t:'Move owned EX-208 from Quarry Road Yard',d:'Same class, 34 t. Low-loader TR-331 is 9 km away and truck-legal on Deerfoot corridor.',eta:'38 min',cost:'$412',idle:'$690',pen:'$0',score:91,best:true},
 {rk:2,t:'Short hire from Halden Plant Hire',d:'Volvo EC220E in stock, 22 t (one class down). Delivery slot 08:15.',eta:'1 h 25 min',cost:'$1,180',idle:'$1,560',pen:'$0',score:74},
 {rk:3,t:'Re-sequence: bring forward backfill at Zone C',d:'Uses LD-414 and DZ-221 already on site. Trenching slips to tomorrow.',eta:'Now',cost:'$0',idle:'$230',pen:'$2,400',score:63},
 {rk:4,t:'Field repair, wait on site',d:'Mechanic ETA 55 min, coolant hose in van stock. 60 % first-fix confidence.',eta:'2 h 10 min',cost:'$340',idle:'$2,390',pen:'$0',score:48},
];
export const WORK=[
 {col:'Due',items:[['WO-2291','EX-208','500 h service','in 18 h','info','QRY'],['WO-2290','TR-331','Brake inspection','in 2 d','info','QRY'],['WO-2288','LD-414','Hydraulic filter','in 31 h','info','RBC']]},
 {col:'Overdue',items:[['WO-2274','EX-204','250 h service','12 h over','crit','RBC'],['WO-2269','CR-301','Wire rope inspection','2 d over','crit','EFI']]},
 {col:'In progress',items:[['WO-2281','DZ-222','Tracker power fault','Bay 2 · 40 %','idle','QRY'],['WO-2279','MX-611','Drum motor seal','Bay 1 · 75 %','idle','QRY'],['WO-2277','PU-702','Tyre rotation','Field · 20 %','idle','EFI']]},
 {col:'Done this week',items:[['WO-2268','GN-512','Fuel sender replaced','1.5 h','ok','EFI'],['WO-2266','EX-206','Track tension','0.8 h','ok','RVR']]},
];
export const LEDGER=[
 ['Mon 07 Dec','07:02–15:41',8.6,6.9,1.7,8.0,8.6,'ok','0.6 h overtime at 1.5×'],
 ['Tue 08 Dec','07:10–16:55',9.7,8.1,1.6,8.0,9.7,'ok','1.7 h overtime at 1.5×'],
 ['Wed 09 Dec','—',0,0,0,8.0,8.0,'idle','Standby: site closed (weather)'],
 ['Thu 10 Dec','06:58–14:30',7.5,5.4,2.1,8.0,10.0,'crit','Supplier billed 10.0 h · ledger allows 8.0 h minimum'],
 ['Fri 11 Dec','07:05–15:10',8.1,7.0,1.1,8.0,8.1,'ok','0.1 h overtime at 1.5×'],
];
export const hours24=Array.from({length:24},(_,i)=>{const w=i>6&&i<17?60+r()*35:i>4&&i<19?20+r()*25:3+r()*8;return Math.round(w)});
export const series=(len,base,amp,seed=7)=>{const q=rng(seed);let v=base;return Array.from({length:len},()=>{v+= (q()-.5)*amp;v=Math.max(base-amp*2,Math.min(base+amp*2,v));return +v.toFixed(1)})};

const fix=(id,o)=>Object.assign(byId(id),o);
fix('LD-414',{st:'idle',site:'RBC',siteName:'Riverbend Crossing',own:'rented-in',pos:[-114.0705,51.0540]});
fix('DZ-222',{st:'offline',op:null,seen:'3 h 12 m ago'});
fix('CR-301',{own:'rented-in',site:'EFI',siteName:'Eastfield Interchange'});
fix('GN-512',{st:'fault',site:'EFI',siteName:'Eastfield Interchange'});
fix('EX-208',{svcIn:18});fix('LD-414',{svcIn:31,rate:140});fix('CR-301',{svcIn:-48});fix('TR-331',{svcIn:46,model:'Kenworth T880',label:'Low-loader',site:'QRY',siteName:'Quarry Road Yard'});
fix('DZ-221',{site:'RBC',siteName:'Riverbend Crossing',pos:[-114.0722,51.0519],st:'working'});
fix('GN-512',{op:null});
