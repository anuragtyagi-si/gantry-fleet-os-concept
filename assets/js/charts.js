export function spark(d,color='var(--amber)',cls='spark'){
 const w=96,h=34,mn=Math.min(...d),mx=Math.max(...d),s=(mx-mn)||1;
 const pts=d.map((v,i)=>[i*(w/(d.length-1)),h-3-((v-mn)/s)*(h-6)]);
 const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
 return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${line}L${w} ${h}L0 ${h}Z" fill="${color}" opacity=".12"/><path d="${line}" fill="none" stroke="${color}" stroke-width="1.6"/></svg>`;
}
export function area(sets,{w=640,h=200,labels=[],max,unit=''}={}){
 const pad={l:36,r:8,t:10,b:22},iw=w-pad.l-pad.r,ih=h-pad.t-pad.b;
 const mx=max||Math.max(...sets.flatMap(s=>s.d))*1.1;
 let g='';for(let i=0;i<=4;i++){const y=pad.t+ih*i/4;g+=`<line x1="${pad.l}" x2="${w-pad.r}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="${i==4?'':'2 4'}"/><text x="${pad.l-8}" y="${y+3}" text-anchor="end" font-size="10" fill="var(--tx-4)" font-family="var(--f-mono)">${Math.round(mx*(1-i/4))}${unit}</text>`}
 labels.forEach((l,i)=>{g+=`<text x="${pad.l+iw*i/(labels.length-1)}" y="${h-5}" text-anchor="middle" font-size="10" fill="var(--tx-4)" font-family="var(--f-mono)">${l}</text>`});
 for(const s of sets){
  const pts=s.d.map((v,i)=>[pad.l+iw*i/(s.d.length-1),pad.t+ih*(1-v/mx)]);
  const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
  if(s.fill)g+=`<path d="${line}L${pad.l+iw} ${pad.t+ih}L${pad.l} ${pad.t+ih}Z" fill="${s.c}" opacity=".13"/>`;
  g+=`<path d="${line}" fill="none" stroke="${s.c}" stroke-width="${s.w||1.8}" ${s.dash?'stroke-dasharray="4 4"':''}/>`;
  if(s.limit!=null){const y=pad.t+ih*(1-s.limit/mx);g+=`<line x1="${pad.l}" x2="${w-pad.r}" y1="${y}" y2="${y}" stroke="var(--crit)" stroke-dasharray="5 4" stroke-width="1"/><text x="${w-pad.r-4}" y="${y-5}" text-anchor="end" font-size="10" fill="var(--crit)" font-family="var(--f-mono)">LIMIT ${s.limit}${unit}</text>`}
 }
 return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block">${g}</svg>`;
}
export function bars(d,{w=640,h=180,labels=[],colors=['var(--ok)','var(--idle)']}={}){
 const pad={l:30,r:6,t:8,b:22},iw=w-pad.l-pad.r,ih=h-pad.t-pad.b,bw=iw/d.length;
 const mx=Math.max(...d.map(x=>x.reduce((a,b)=>a+b,0)))*1.08;let g='';
 for(let i=0;i<=3;i++){const y=pad.t+ih*i/3;g+=`<line x1="${pad.l}" x2="${w-pad.r}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${pad.l-6}" y="${y+3}" text-anchor="end" font-size="10" fill="var(--tx-4)" font-family="var(--f-mono)">${Math.round(mx*(1-i/3))}</text>`}
 d.forEach((st,i)=>{let y=pad.t+ih;st.forEach((v,j)=>{const hh=ih*v/mx;y-=hh;g+=`<rect x="${pad.l+i*bw+bw*.18}" y="${y}" width="${bw*.64}" height="${Math.max(hh-1,0)}" rx="1.5" fill="${colors[j]}"/>`});
  if(labels[i])g+=`<text x="${pad.l+i*bw+bw/2}" y="${h-5}" text-anchor="middle" font-size="10" fill="var(--tx-4)" font-family="var(--f-mono)">${labels[i]}</text>`});
 return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block">${g}</svg>`;
}
export function gauge(v,min,max,{warn,crit,color}={}){
 const f=Math.max(0,Math.min(1,(v-min)/(max-min))),R=52,cx=66,cy=66,a0=Math.PI,pt=t=>[cx+R*Math.cos(a0+t*Math.PI),cy+R*Math.sin(a0+t*Math.PI)];
 const arc=(t0,t1)=>{const [x0,y0]=pt(t0),[x1,y1]=pt(t1);return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`};
 const c=color||(crit!=null&&v>=crit?'var(--crit)':warn!=null&&v>=warn?'var(--idle)':'var(--ok)');
 let ticks='';for(let i=0;i<=10;i++){const t=i/10,[x,y]=pt(t),x2=cx+(R+7)*Math.cos(a0+t*Math.PI),y2=cy+(R+7)*Math.sin(a0+t*Math.PI);ticks+=`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--line-3)" stroke-width="1"/>`}
 const z=crit!=null?`<path d="${arc((crit-min)/(max-min),1)}" stroke="var(--crit)" stroke-width="2" fill="none" opacity=".5" transform="translate(0,-9)"/>`:'';
 return `<svg viewBox="0 0 132 84">${ticks}<path d="${arc(0,1)}" stroke="var(--bg-4)" stroke-width="8" fill="none" stroke-linecap="round"/><path d="${arc(0,Math.max(f,.01))}" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>${z}</svg>`;
}
export function donut(parts,size=132){
 const R=50,C=2*Math.PI*R,tot=parts.reduce((a,p)=>a+p.v,0);let off=0,g='';
 for(const p of parts){const len=C*p.v/tot;g+=`<circle cx="66" cy="66" r="${R}" fill="none" stroke="${p.c}" stroke-width="14" stroke-dasharray="${(len-2).toFixed(1)} ${(C-len+2).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 66 66)"/>`;off+=len}
 return `<svg viewBox="0 0 132 132" style="width:${size}px;height:${size}px">${g}</svg>`;
}
