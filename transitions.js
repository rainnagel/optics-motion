(() => {
'use strict';
const W=1600,H=900,N=96, DURATION=1.16, ACTION=1.12;
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const between=(t,a,b)=>ease((t-a)/(b-a)); const ifReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const mixPoints=(a,b,t)=>a.map((v,i)=>[mix(v[0],b[i][0],t),mix(v[1],b[i][1],t)]);
const poly=pts=>'polygon('+pts.map(([x,y])=>x.toFixed(2)+'px '+y.toFixed(2)+'px').join(',')+')';
const bounds=p=>{const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);const x=Math.min(...xs),y=Math.min(...ys);return {x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y}};
function resample(points){const d=[0];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];d.push(d.at(-1)+Math.hypot(b[0]-a[0],b[1]-a[1]))}if(d.at(-1)<.01)throw Error('Empty transition object');let j=0;
 return Array.from({length:N},(_,i)=>{const x=d.at(-1)*i/N;while(d[j+1]<x)j++;const a=points[j],b=points[(j+1)%points.length],t=(x-d[j])/(d[j+1]-d[j]||1);return [mix(a[0],b[0],t),mix(a[1],b[1],t)]})}
function aligned(a,b){const normalize=p=>{const r=bounds(p);return p.map(([x,y])=>[(x-r.x)/(r.w||1)-.5,(y-r.y)/(r.h||1)-.5])};const x=normalize(a),y=normalize(b);let cost=Infinity,start=0,dir=1;
 for(const s of [1,-1])for(let j=0;j<N;j++){let v=0;for(let i=0;i<N;i+=3){const yy=y[(j+s*i+N)%N];v+=(yy[0]-x[i][0])**2+(yy[1]-x[i][1])**2}if(v<cost){cost=v;start=j;dir=s}}return a.map((_,i)=>b[(start+i*dir+N)%N])}
const full=resample([[-28,-28],[W+28,-28],[W+28,H+28],[-28,H+28]]);
function outline(el,frame){const b=frame.getBoundingClientRect(),sc=b.width/W,mat=el.getScreenCTM(),length=el.getTotalLength();
 return resample(Array.from({length:N*3},(_,i)=>{const pt=el.getPointAtLength(i*length/(N*3)).matrixTransform(mat);return [(pt.x-b.left)/sc,(pt.y-b.top)/sc]}))}
function figure(frame){const svg=frame.el.querySelector('.optic-exhibit>svg'),portal=svg.querySelector('[data-portal]');const r=frame.el.getBoundingClientRect(),s=r.width/W,v=svg.getBoundingClientRect(),p=outline(portal,frame.el);
 const fill=getComputedStyle(portal).fill;return {svg,pts:p,box:bounds(p),bounds:{x:(v.x-r.x)/s,y:(v.y-r.y)/s,w:v.width/s,h:v.height/s},color:fill.startsWith('url')?'#bbd8c7':fill}}
let tid=0;
function skin(snap,host){const wrap=document.createElement('div'),plane=document.createElement('div');wrap.style.cssText='position:absolute;inset:0;overflow:hidden;';plane.style.cssText='position:absolute;inset:0;transform-origin:0 0;';wrap.style.background=snap.color;wrap.append(plane);host.append(wrap);const svg=snap.svg.cloneNode(true),m=new Map(),prefix='skin'+(++tid)+'-';
 for(const node of [svg,...svg.querySelectorAll('[id]')])if(node.id){m.set(node.id,prefix+node.id);node.id=prefix+node.id}
 for(const el of svg.querySelectorAll('*'))for(const a of [...el.attributes]){if(a.value.startsWith('data:'))continue;const val=a.value.replace(/url\(#([^)]+)\)/g,(v,k)=>m.has(k)?'url(#'+m.get(k)+')':v).replace(/^#([\w-]+)$/,(v,k)=>m.has(k)?'#'+m.get(k):v);if(val!==a.value)el.setAttribute(a.name,val)}
 const v=snap.bounds;svg.style.cssText='position:absolute;left:'+v.x+'px;top:'+v.y+'px;width:'+v.w+'px;height:'+v.h+'px;';plane.append(svg);
 return {wrap,plane,box:snap.box}}
function fitSkin(skin,b){const a=skin.box,sx=b.w/a.w,sy=b.h/a.h;skin.plane.style.transform='matrix('+sx+',0,0,'+sy+','+(b.x-sx*a.x)+','+(b.y-sy*a.y)+')'}
const rect=(x,y,w,h)=>({x,y,w,h});
function project(page,b,q){const sx=b.w/W,sy=b.h/H, f=Math.min(sx,sy),z=mix(f,1,q);
 const cx=mix(b.x+b.w/2,W/2,q),cy=mix(b.y+b.h/2,H/2,q);page.style.transform='translate('+(cx-z*W/2)+'px,'+(cy-z*H/2)+'px) scale('+z+')'}
let frames,stage,render,host,cur=0,goal=0,edge=null,raf=0,last=0,arrival=null,mounted=false,poses=[],paused=false;
const duration=i=>[2,5,9,13].includes(i)?1.25:DURATION;
function pose(i,t){render(frames[i],t);poses[i]=Math.min(ACTION,t)}
function visible(f,yes){f.el.classList.toggle('live',yes);f.el.setAttribute('aria-hidden',String(!yes));}
function cutout(snap,f){
 const v=f.el.querySelector('.optic-exhibit'),r=v.getBoundingClientRect(),fr=f.el.getBoundingClientRect(),scale=fr.width/W;
 const x=(r.left-fr.left)/scale,y=(r.top-fr.top)/scale,b=snap.box,cx=b.x+b.w/2,cy=b.y+b.h/2;
 const pts=snap.pts.map(([a,b])=>[(a-cx)*1.017+cx-x,(b-cy)*1.017+cy-y]);const points=pts.map(([a,b])=>a.toFixed(2)+'px '+b.toFixed(2)+'px');const h=r.height/scale,ww=r.width/scale;
 return 'polygon(evenodd, 0px 0px,'+ww+'px 0px,'+ww+'px '+h+'px,0px '+h+'px,0px 0px,'+points.join(',')+','+points[0]+',0px 0px)'}
function resetFrame(f){f.el.style.removeProperty('--type-cut');const fig=f.el.querySelector('.optic-exhibit');if(fig)fig.style.clipPath='';f.el.style.clipPath='';f.el.style.zIndex='';let p=f.el.querySelector('.optic-sheet');if(p)p.style.transform=''}
function only(i){if(!mounted)return;for(const [j,f] of frames.entries()){visible(f,i===j);resetFrame(f)}host.replaceChildren();host.style.clipPath='';host.style.display='none';cur=i;stage.dataset.page=String(i+1);stage.dataset.phase='rest'}
function show(i,t=ACTION){only(i);pose(i,t)}
function mount(F,S,fn){if(mounted)return;frames=F;stage=S;render=fn;mounted=true;host=document.createElement('div');host.id='optic-carrier';host.setAttribute('aria-hidden','true');S.append(host);frames.forEach((f,i)=>pose(i,ACTION))}
const families=['glass','glass','screen','sheet','screen','match','glass','match','match','sheet','match','screen','sheet','match','glass'];
function setup(lo,hi,reverse=false){
 if(edge){host.replaceChildren();edge=null}for(const [j,f] of frames.entries()){visible(f,j===lo||j===hi);resetFrame(f)}
 pose(lo,reverse?ACTION:(poses[lo]??ACTION));pose(hi,reverse?(poses[hi]??ACTION):0);
 const a=figure(frames[lo]),b=figure(frames[hi]),frm=frames[hi].el,old=frames[lo].el;const mode=hi-lo===1?families[lo]:'screen';
 const dst=aligned(a.pts,b.pts),all=aligned(a.pts,full);
 const fullX=full.map(v=>[v[0],v[1]]),fc=aligned(dst,fullX);
 host.replaceChildren();host.style.display='block';host.style.zIndex='12';const sa=skin(a,host),sb=mode==='match'?skin(b,host):null;
 if(mode==='match'){frames[lo]._cut=cutout(a,frames[lo]);frames[hi]._cut=cutout(b,frames[hi]);}
 old.style.zIndex='1';frm.style.zIndex='2';edge={lo,hi,a,b,dst,all,fc,sa,sb,mode,old,frm,sheet:frm.querySelector('.optic-sheet'),p:reverse?1:0,dur:duration(lo),reverse};stage.dataset.phase='transition';return edge
}
function draw(e,p){
 p=clamp(p); e.p=p;stage.dataset.phase='transition';stage.dataset.edge=(e.lo+1)+'-'+(e.hi+1);
 e.old.style.setProperty('--type-cut',(100*between(p,.04,.35)).toFixed(2)+'%');
 e.frm.style.setProperty('--type-cut',(100*(1-between(p,.72,1))).toFixed(2)+'%');
 if(e.mode==='match'){
   e.old.querySelector('.optic-exhibit').style.clipPath=p<=.003?'':frames[e.lo]._cut;
   e.frm.querySelector('.optic-exhibit').style.clipPath=p>=.997?'':frames[e.hi]._cut;
 }
 const x=e.a.box,center=[x.x+x.w/2,x.y+x.h/2];const expand=between(p,.055,.97);
 let reveal=mixPoints(e.a.pts,e.all,expand);
 if(e.mode==='glass'){const wob=Math.sin(Math.PI*expand)*.16;reveal=reveal.map(([x,y],i)=>{const f=1+wob*(.52+.48*Math.sin(i/N*Math.PI*4+.8));return [center[0]+(x-center[0])*f,center[1]+(y-center[1])*f]})}
 // A screen's next page first appears inside the physical display and then moves forward with it.
 if(e.mode!=='match'){
  const rb=bounds(reveal),enter=between(p,0,.37);host.style.zIndex='3';host.style.clipPath=poly(reveal);fitSkin(e.sa,rb);
  e.sa.wrap.style.clipPath='inset(0 0 0 '+(100*enter).toFixed(3)+'%)';
  e.frm.style.clipPath=poly(reveal);const q=e.mode==='screen'?between(p,.1,.94):e.mode==='sheet'?between(p,0,.73):between(p,.04,.86);
  if(e.mode==='screen'){project(e.sheet,x,q)}else{const z=1+.105*(1-q);e.sheet.style.transform='translate('+((1-z)*center[0])+'px,'+((1-z)*center[1])+'px) scale('+z+')'}
 }else{
  // Both environments are opaque. The sample, display or file keeps its own silhouette while the surrounding page changes.
  const env=between(p,.04,.8); const win=mixPoints(e.a.pts,e.all,env);e.frm.style.clipPath=poly(win);e.sheet.style.transform='none';
  const travel=between(p,.06,.95),shape=mixPoints(e.a.pts,e.dst,travel),bb=bounds(shape);
  const bulge=Math.sin(Math.PI*travel)*.23,px=bb.x+bb.w/2,py=bb.y+bb.h/2;
  const carrier=shape.map(([x,y])=>[px+(x-px)*(1+bulge),py+(y-py)*(1+bulge)]);
  host.style.clipPath=poly(carrier);const box=bounds(carrier);fitSkin(e.sa,box);fitSkin(e.sb,box);
  e.sb.wrap.style.clipPath='inset(0 '+((1-between(p,.22,.69))*100).toFixed(2)+'% 0 0)';
 }
 if(p===0){e.frm.style.clipPath='inset(100% 0 0 0)';host.style.visibility='hidden'}else{host.style.visibility='visible'}
 if(p>=.99998){e.frm.style.clipPath='none';e.sheet.style.transform='none';host.style.visibility='hidden'}
}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;arrival=null;paused=false}
function schedule(){if(!raf&&!paused)raf=requestAnimationFrame(tick)}
function startAction(i){arrival={i,t:0};pose(i,0);stage.dataset.phase='action';schedule()}
function tick(time){raf=0;if(paused)return;const dt=last?Math.max(0,Math.min((time-last)/1000,.075)):0;last=time;
 if(edge){const e=edge;let dir=goal<=e.lo?-1:1;let u=e.p+dir*dt/e.dur;draw(e,u);
 if((dir>0&&u>=1)||(dir<0&&u<=0)){const id=dir>0?e.hi:e.lo;edge=null;only(id);
 if(id!==goal){begin(goal)}else if(dir>0){startAction(id)}else{pose(id,ACTION);last=0}}}
 else if(arrival){arrival.t+=dt;pose(arrival.i,arrival.t);if(arrival.t>=ACTION){arrival=null;stage.dataset.phase='rest';last=0}}
 if(edge||arrival)schedule()}
function begin(n){if(cur===n||edge)return;arrival=null;const lo=Math.min(cur,n),hi=Math.max(cur,n);const e=setup(lo,hi,n<cur);draw(e,e.p);schedule()}
function select(n,instant=false){if(!mounted)return;n=Math.max(0,Math.min(frames.length-1,n));goal=n;paused=false;
 if(instant||ifReduced()){stop();edge=null;show(n);return}if(edge){if(n>edge.lo&&n<edge.hi){const nearest=edge.p>.5?edge.hi:edge.lo;edge=null;only(nearest)}else {schedule();return}}
 begin(n)}
function seek(n,from,t){if(!mounted)return;stop();goal=n;
 if(from===n||t>=duration(from)){edge=null;show(n,from===n?Math.max(0,t):Math.max(0,t-duration(from)));return}
 const lo=Math.min(n,from),hi=Math.max(n,from);if(!edge||edge.lo!==lo||edge.hi!==hi)setup(lo,hi,n<from);draw(edge,n>from?t/duration(lo):1-t/duration(lo))}
function replay(){if(!mounted)return;stop();edge=null;show(goal,0);startAction(goal)}
function finish(){stop();edge=null;show(goal,ACTION)}
function pause(){paused=!paused;last=0;if(!paused)schedule()}
window.flow={mount,select,seek,replay,finish,pause,duration,start(i){stop();cur=goal=i;edge=null;show(i,ifReduced()?ACTION:0);if(!ifReduced())startAction(i)}};
})();
