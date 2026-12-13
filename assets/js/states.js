import {ic} from './icons.js';
export const stateBlock=(kind,icon,title,text,actions='',code='')=>`<div class="state ${kind}"><span class="ico">${ic(icon,'lg')}</span><h4>${title}</h4><p>${text}</p>${actions?`<div class="row wrap" style="justify-content:center;margin-top:4px">${actions}</div>`:''}${code?`<code>${code}</code>`:''}</div>`;
export const skeletonRows=(rows,cols)=>Array.from({length:rows},(_,i)=>`<tr>${Array.from({length:cols},(_,j)=>`<td><div class="sk" style="width:${[70,45,55,80,60,40,65,35,50][(i+j)%9]}%"></div></td>`).join('')}</tr>`).join('');
