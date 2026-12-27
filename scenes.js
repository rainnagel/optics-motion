window.opticScenes = {};
(() => {
  'use strict';
  const ink = '#15352F', teal = '#087D74', gold = '#BE9342', coral = '#CA6C4E';
  const muted = '#4E6C60', pale = '#E9F0E8', ruler = '#B5CABB', blue = '#397FA4';
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = t => { const s = clamp(t); return s*s*(3-2*s); };
  const phase = (t,start,end) => ease((t-start)/(end-start));
  const set = (node, attributes) => Object.entries(attributes).forEach(([k,v]) => node.setAttribute(k, v));
  const at = (svg, key) => svg.querySelector('[data-a="'+key+'"]');
  const val = x => Number(x.toFixed(2));
  function txt(x,y,s,opt={}) {
    return `<text x="${x}" y="${y}" font-size="${opt.size||26}" font-weight="${opt.weight||500}" text-anchor="${opt.center?'middle':opt.end?'end':'start'}" fill="${opt.fill||ink}">${s}</text>`;
  }
  function line(x1,y1,x2,y2,color,width,extra='') {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
  }
  function rect(x,y,w,h,fill,extra='') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  }
  function path(d,color='none',stroke='none',width=0,extra='') {
    return `<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  }
  function circle(x,y,r,fill,extra='') {return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;}
  function canvas(n,description,inside,defs='') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" role="img" aria-label="${description}" font-family="'Microsoft YaHei','PingFang SC',sans-serif" shape-rendering="geometricPrecision">
      <defs>${defs}</defs>
      ${rect(0,0,1000,600,pale)}
      ${inside}
    </svg>`;
  }
  const strokeCol = '#527E6B';
  const spectrum = ['#C76850','#D69853','#CCB76A','#8CB893','#62A6B0','#6E93B9'];
  const prismDefs = `<linearGradient id="a1-prismLight" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#FFFFFF" stop-opacity=".88"/><stop offset=".58" stop-color="#E9F8EA" stop-opacity=".20"/><stop offset="1" stop-color="#5C9A80" stop-opacity=".4"/></linearGradient>
    <linearGradient id="a1-spectrum" x1="0%" x2="0%" y1="0%" y2="100%"><stop stop-color="#CE7962"/><stop offset=".23" stop-color="#DBAD68"/><stop offset=".46" stop-color="#D6C87D"/><stop offset=".65" stop-color="#98BA90"/><stop offset=".85" stop-color="#7BAFB6"/><stop offset="1" stop-color="#7997B9"/></linearGradient>`;
  const a1 = canvas(1,'玻璃棱镜旋入光路，把入射光展开成光谱',`
    <ellipse cx="508" cy="492" rx="228" ry="16" fill="#B8CABC" opacity=".5" data-a="shadow"/>
    <g data-a="prism">
      ${path('M277 466 L457 122 L538 85 L355 429 Z','#E3F1E4',strokeCol,2.4)}
      ${path('M457 122 L538 85 L744 431 L665 466 Z','#A7CDB8',strokeCol,2.4)}
      ${path('M277 466 L457 122 L665 466 Z','#BDDCC6',strokeCol,3.2,'data-portal=""')}
      ${path('M277 466 L457 122 L665 466 Z','url(#a1-prismLight)')}
      ${path('M277 466 L457 122 L665 466 Z','none',strokeCol,3)}
      ${line(300,449,453,157,'#F6FBF4',2.4)}
    </g>
    ${path('M32 220 L369 291','none','#FAF9EA',11)}
    ${path('M32 220 L369 291','none','#B99D66',2.6)}
    <g data-a="through">
      ${path('M369 291 L563 296 L570 309 Z','#FBF5D5')}
      ${path('M367 289 L564 297','none','#E7CD8F',3)}
    </g>
    <g data-a="fan" opacity="1">
      ${path('M563 295 L999 326 L999 493 L570 310 Z','url(#a1-spectrum)')}
      ${spectrum.map((c,i)=>line(563+i*1.2,295+i*3,999,326+i*33.4,c,2)).join('')}
    </g>`,prismDefs);
  function play1(svg,t) {
    const p=phase(t,0,.72), q=phase(t,.3,1);
    set(at(svg,'prism'),{transform:`translate(${val(-25*(1-p))},${val(15*(1-p))}) rotate(${val(-12*(1-p))} 460 320)`});
    set(at(svg,'shadow'),{rx:val(180+48*p),opacity:val(.28+.22*p)});
    set(at(svg,'through'),{opacity:val(phase(t,.16,.59))});
    set(at(svg,'fan'),{opacity:val(.1+.9*q),transform:`translate(563 300) scale(${val(.16+.84*q)},${val(.15+.85*q)}) translate(-563 -300)`});
  }

  const focal=[{x:630,c:blue,k:'F',nm:'486.1'},{x:740,c:gold,k:'d',nm:'587.6'},{x:850,c:coral,k:'C',nm:'656.3'}];
  function lensD(s) {
    return `M328 92 Q${val(380+40*s)} 256 328 423 Q${val(277-43*s)} 256 328 92 Z`;
  }
  const a2=canvas(2,'会聚透镜将 F、d、C 三色光聚焦到三个位置',`
    ${line(44,256,951,256,muted,1.5,'stroke-dasharray="8 8"')}
    ${txt(945,241,'光轴', {size:23,end:true,fill:muted})}
    ${[166,346].map(y=>line(44,y,310,y,'#C6B37D',3.5)).join('')}
    ${path(lensD(1),'#BCDCC9',teal,3.3,'data-portal="" data-a="lens"')}
    ${path('M321 111 Q267 259 319 408','none','#F8FBF5',3,'data-a="glint"')}
    ${focal.map((f,i)=>`<g data-a="focus${i}">
      ${path('','none',f.c,3.7,'data-a="rays'+i+'"')}
      ${circle(f.x,256,6.5,f.c,'data-a="p'+i+'"')}
      ${line(f.x,276,f.x,369,f.c,1.7,'stroke-dasharray="5 6"')}
      ${txt(f.x,413,f.k,{size:35,center:true,weight:700,fill:f.c})}
      ${txt(f.x,451,f.nm,{size:23,center:true})}
    </g>`).join('')}
    ${txt(328,502,'同一片透镜',{center:true,fill:muted})}
    ${txt(740,505,'波长（nm）',{size:24,center:true,fill:muted})}`);
  function play2(svg,t) {
    const p=phase(t,0,.9);
    set(at(svg,'lens'),{d:lensD(p)});set(at(svg,'glint'),{opacity:val(.2+.8*p)});
    focal.forEach((f,i)=>{
      const x=val(741+(f.x-741)*p), edge=val(346+13*p);
      const yA=166,yB=346;
      set(at(svg,'rays'+i),{d:`M${edge} ${yA} L${x} 256 L${edge} ${yB}`});
      set(at(svg,'p'+i),{cx:x});const g=at(svg,'focus'+i);
      const stalk=g.querySelector('line');
      set(stalk,{x1:x,x2:x,opacity:val(phase(t,.12,.83))});
      g.querySelectorAll('text').forEach(node=>set(node,{opacity:val(phase(t,.34,1))}));
    });
  }

  const products=[
    {x:28,y:27,name:'Metricon',model:'2010/M',method:'棱镜耦合',acc:'±(2–5)×10⁻⁴',price:'约 85 万元'},
    {x:508,y:27,name:'ATAGO',model:'DR-M2 / M4',method:'多波长阿贝',acc:'±2×10⁻⁴',price:'15–20 万元/台'},
    {x:28,y:310,name:'Rudolph',model:'J457',method:'自动临界角',acc:'±2×10⁻⁵',price:'20–30 万元'},
    {x:508,y:310,name:'上海仪电',model:'WYV-S',method:'V 棱镜偏折',acc:'±5×10⁻⁵',price:'单机约 11 万元'}
  ];
  const a3 = canvas(3,'四款设备的型号、测量方法、准确度与估算价格',`
    ${line(25,293,974,293,ruler,1.7)}
    ${line(497,41,497,560,ruler,1.7)}
    ${products.map((o,i)=>`<g data-a="slot${i}">
      ${rect(o.x+2,o.y+37,190,157,i===0?'#C7DDCD':'#DAE6DC',i===0?'rx="7" data-portal=""':'rx="7"')}
      ${rect(o.x+8,o.y+43,178,145,'#FFFFFF','rx="3"')}
      <g transform="translate(${o.x+97} ${o.y+113})">
        ${[
          '<path d="M-56 16H56L0-50Z" fill="#c2ded2" stroke="#387468" stroke-width="3"/><path d="M-76-19L0 16 76-19" fill="none" stroke="#cb7653" stroke-width="5"/><path d="M-58 25H58" stroke="#34776e" stroke-width="8"/>',
          '<circle r="52" fill="#b9dbd5"/><path d="M-52 0A52 52 0 0 0 52 0Z" fill="#235c54"/><path d="M0-60V60M-62 0H62" stroke="#c78e35" stroke-width="3"/>',
          '<path d="M-58 0A58 58 0 0 0 58 0Z" fill="#b7dacf"/><path d="M0-49Q-42 0 0-4Q42 0 0-49" fill="#5098ac"/><path d="M-57 34L0 0 57 34" fill="none" stroke="#c57542" stroke-width="4"/>',
          '<path d="M-66-40H-40L0 7 40-40H66V46H-66Z" fill="#9bc8b7"/><path d="M-78-13H-20L22-20 78-34" stroke="#d06d47" stroke-width="4" fill="none"/>'
        ][i]}
      </g>
      ${txt(o.x+207,o.y+51,o.name,{weight:700,size:30})}
      ${txt(o.x+207,o.y+87,o.model,{size:i===2?21.5:25,fill:muted})}
      ${txt(o.x+207,o.y+134,o.method,{size:25})}
      ${txt(o.x+207,o.y+173,o.acc,{size:25,fill:teal,weight:650})}
      ${txt(o.x+207,o.y+214,o.price,{size:23,fill:muted})}
    </g>`).join('')}`);
  function play3(svg,t) {
    const p=phase(t,0,.92);
    products.forEach((o,i)=>{
      const right=i%2, bottom=i>1;
      const x=o.x+191,y=o.y+124;
      set(at(svg,'slot'+i),{transform:`translate(${val((right?36:-36)*(1-p))} ${val((bottom?19:-19)*(1-p))}) translate(${x} ${y}) scale(${val(.93+.07*p)}) translate(${-x} ${-y})`,opacity:val(.63+.37*p)});
    });
  }

  const xN=n=>278+(n-1)*403;
  const scaleValues=[1.0,1.4,1.8,2.2,2.6];
  const ranges = [
    {label:'Metricon 系列',range:'1.00–2.65',lo:1,hi:2.65,y:137,c:'#61977E'},
    {label:'拟配 P-3 + P-2',range:'1.40–2.45',lo:1.4,hi:2.45,y:217,c:teal},
    {label:'WYV-S',range:'1.30–1.95，定制至 2.10',lo:1.30,hi:1.95,y:297,c:'#91AD98'},
    {label:'ATAGO 两机组合',range:'1.30–1.87',lo:1.30,hi:1.87,y:377,c:'#91AD98'},
    {label:'Rudolph J457',range:'1.26–1.72',lo:1.26,hi:1.72,y:457,c:'#91AD98'}
  ];
  const a4=canvas(4,'把五组量程放到同一折射率坐标系与必覆盖区间比较',`
    ${rect(xN(1.4),68,xN(2.2)-xN(1.4),432,'#D8E7D8')}
    ${line(xN(1.4),68,xN(2.2),68,teal,2.6)}
    ${line(xN(1.4),68,xN(1.4),501,'#9AB3A1',1.5,'stroke-dasharray="6 6"')}
    ${line(xN(2.2),68,xN(2.2),501,'#548970',2,'stroke-dasharray="6 6"')}
    ${txt((xN(1.4)+xN(2.2))/2,48,'项目要求 1.40–2.20',{center:true,weight:650,fill:teal,size:25})}
    ${ranges.map((r,i)=>`
      ${txt(24,r.y-2,r.label,{size:25,weight:i===1?700:550,fill:i===1?teal:ink})}
      ${txt(24,r.y+28,r.range,{size:i===2?20:22,fill:muted})}
      ${line(276,r.y,955,r.y,'#D0DDD1',1.1)}
      ${rect(xN(r.lo),r.y-(i===1?13:8),xN(r.hi)-xN(r.lo),i===1?26:16,r.c,`rx="3" data-a="bar${i}" ${i===1?'data-portal=""':''}`)}
    `).join('')}
    ${rect(xN(1.95),289,xN(2.10)-xN(1.95),16,'url(#a4-hatch)','data-a="custom"')}
    ${line(xN(1.0),505,xN(2.65),505,muted,2.2)}
    ${scaleValues.map(v=>line(xN(v),505,xN(v),516,muted,2)+txt(xN(v),550,v.toFixed(1),{size:22,center:true,fill:muted})).join('')}
    ${txt(959,585,'折射率 n',{size:23,fill:muted,end:true})}`,
    `<pattern id="a4-hatch" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#CDDACB"/><path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" stroke="#6E8D76" stroke-width="2"/></pattern>`);
  function play4(svg,t){
    const p=phase(t,.01,.94);
    ranges.forEach((r,i)=>set(at(svg,'bar'+i),{width:val((xN(r.hi)-xN(r.lo))*(.06+.94*p))}));
    const q=phase(t,.62,.99);set(at(svg,'custom'),{width:val(q*(xN(2.1)-xN(1.95))),opacity:q});
  }

  const a5=canvas(5,'棱镜转台逐角扫描，光电探测器将反射光强送到计算机',`
    ${rect(49,413,880,13,'#BCCFC0','rx="6"')}
    ${rect(70,426,19,21,'#9CB49F')}${rect(890,426,19,21,'#9CB49F')}
    ${line(105,189,105,411,muted,6)}${line(271,234,271,411,muted,5)}
    ${line(732,239,732,410,muted,5)}
    ${line(882,357,882,412,muted,5)}${line(854,411,911,411,muted,5)}
    <g transform="translate(112 182) rotate(21)">
      ${rect(-69,-30,131,60,'#B9CFBD',`rx="5" stroke="${muted}" stroke-width="3"`)}
      ${rect(53,-16,32,32,'#85AB92',`rx="3" stroke="${muted}" stroke-width="2"`)}
      ${line(-48,-11,-11,-11,teal,3)}${line(-48,-2,-17,-2,teal,3)}
    </g>
    <g transform="translate(274 244) rotate(21)">
      ${path('M0 -50 Q37 0 0 50 Q-36 0 0 -50 Z','#D4EADC',teal,2.5)}
      ${line(26,-39,26,39,muted,4)}
    </g>
    <g data-a="turn">
      ${path('M455 328 L515 171 L575 328 Z','#BADAC8',teal,3.2)}
      ${rect(450,334,130,11,'#DBC0A0')}${rect(450,346,130,14,'#92B39B')}
      ${path('M435 363 H595 L581 383 H450 Z','#AAC4AF',muted,2.4)}
    </g>
    ${path('M468 405 Q515 425 562 405','none','#86A38C',3)}
    ${line(517,385,517,413,muted,5)}
    <g data-a="beam">
      ${path('M188 211 L516 328 L713 243','none',coral,3.8,'data-a="light"')}
    </g>
    <g data-a="sensor">
      <g transform="translate(731 237) rotate(-23)">
        ${rect(-27,-38,64,77,'#B7CFBF',`rx="4" stroke="${muted}" stroke-width="3"`)}
        ${rect(-32,-26,12,53,ink,'rx="2"')}${rect(36,-14,13,28,'#8DAA94')}
      </g>
    </g>
    ${path('M772 236 Q792 236 792 259 V336 Q792 345 801 345 H808','none','#A78248',3.3)}
    ${rect(803,250,158,112,'#7B9783',`rx="6" stroke="${muted}" stroke-width="2.8"`)}
    ${rect(812,259,140,86,'#DBEDE1','rx="3" data-portal=""')}
    ${line(822,323,943,323,'#B1CDB8',1.2)}
    ${path('M819 281 H843 Q847 281 848 290 Q853 320 857 289 Q858 281 863 281 H878 Q883 282 884 294 Q888 331 895 286 Q896 281 901 281 H919 Q922 282 923 289 Q927 319 931 288 Q931 281 935 281 H945','none',teal,3,'pathLength="1" data-a="trace" stroke-dasharray="1 1"')}
    ${txt(110,503,'光源',{center:true,size:27,weight:650})}
    ${txt(276,503,'准直与偏振',{center:true,size:26,weight:650})}
    ${txt(516,503,'耦合与测角',{center:true,size:26,weight:650})}
    ${txt(733,503,'光电探测',{center:true,size:26,weight:650})}
    ${txt(883,503,'数据处理',{center:true,size:26,weight:650})}
    ${txt(512,108,'棱镜转台',{center:true,size:25,fill:muted})}
    ${line(515,119,515,156,'#91AC98',1.5)}
    ${txt(886,220,'角度谱',{center:true,size:25,fill:muted})}`);
  function play5(svg,t){
    const p=phase(t,0,.98),deg=val(-12*(1-p)),dy=val(31*(1-p));
    set(at(svg,'turn'),{transform:`rotate(${deg} 516 328)`});
    set(at(svg,'sensor'),{transform:`translate(0 ${dy})`});
    set(at(svg,'light'),{d:`M188 211 L516 328 L713 ${val(243+dy)}`,opacity:val(.57+.43*p)});
    set(at(svg,'trace'),{'stroke-dashoffset':val(1-p)});
  }
  Object.assign(window.opticScenes,{
    1:{svg:a1,play:play1},2:{svg:a2,play:play2},3:{svg:a3,play:play3},
    4:{svg:a4,play:play4},5:{svg:a5,play:play5}
  });
})();


(() => {
  const ink = "#15352F", teal = "#087D74", gold = "#BE9342", coral = "#CA6C4E";
  const paper = "#FBFCF6", sage = "#E9F0E8", edge = "#9BB4A5", muted = "#4E695D";
  function scene(title, body, defs = "") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" role="img" aria-label="${title}" font-family="Microsoft YaHei, PingFang SC, sans-serif" fill="${ink}">
      <defs>${defs}</defs>${body}</svg>`;
  }
  function text(x, y, content, size = 25, color = ink, weight = 500, align = "start") {
    return `<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" font-weight="${weight}" fill="${color}">${content}</text>`;
  }
  function line(x1,y1,x2,y2,color,width = 2,attrs = "") {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${attrs}/>`;
  }
  function dot(x,y,r,color,attrs = "") {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${attrs}/>`;
  }
  function poly(points,fill,stroke = "none",width = 2,attrs = "") {
    return `<polygon points="${points}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" ${attrs}/>`;
  }
  function ease(t, a = 0, b = 1) {
    const s = Math.min(1,Math.max(0,(t-a)/(b-a)));
    return s*s*(3-2*s);
  }
  function move(svg, selector, x, y) {
    svg.querySelector(selector).setAttribute("transform",`translate(${x.toFixed(2)} ${y.toFixed(2)})`);
  }
  function opacity(svg, selector, value) {
    svg.querySelector(selector).setAttribute("opacity",value.toFixed(3));
  }
  function dip(x) {
    return 233 + [[646,72,9],[743,90,12],[845,110,11]].reduce(
      (v,[p,h,w]) => v+h*Math.exp(-0.5*((x-p)/w)**2),0);
  }
  const mcurve = [];
  for (let x=570;x<=926;x+=2) mcurve.push(`${x===570?"M":"L"}${x},${dip(x).toFixed(2)}`);
  const scanD = mcurve.join(" ");
  function dispersionY(x) { return 139 + 250*(1-Math.exp(-(x-149)/350)); }
  const fx = 277, dx = 602, cx = 821;
  const indices = [
    {x:fx,s:"F",nm:"486.1",color:"#367D9F",id:"f"},
    {x:dx,s:"d",nm:"587.6",color:"#9D782A",id:"d"},
    {x:cx,s:"C",nm:"656.3",color:"#B85843",id:"c"}
  ];
  let curveD = "";
  for (let x=149;x<=880;x+=3) curveD += `${x===149?"M":"L"}${x} ${dispersionY(x).toFixed(2)} `;
  function dispPoint({x,s,nm,color,id}) {
    const y = dispersionY(x);
    return `${line(x,y,x,449,edge,2,'stroke-dasharray="6 8"')}
      ${line(x,446,x,460,ink,2)}${text(x,489,nm,25,ink,600,"middle")}
      <g id="b7-${id}">${dot(x,y,17,paper,'stroke="'+color+'" stroke-width="4"')}${dot(x,y,8,color)}
       ${text(x+3,y-32,s,31,color,700,"middle")}</g>`;
  }
  const scene6 = scene("薄膜靠近棱镜后，扫角曲线上出现三个模式的共振谷",`
    ${text(60,70,"棱镜与样品",31,ink,700)}${text(60,108,"纳米级空气隙",24,muted)}
    ${poly("82,306 277,102 476,306","#BDD9C8",ink,3)}
    ${poly("277,102 310,90 505,292 476,306","#A6C8B5",ink,2)}
    ${line(277,165,277,330,muted,2,'stroke-dasharray="6 7"')}
    <path d="M84 189 L277 306 L456 191" fill="none" stroke="${gold}" stroke-width="7" stroke-linejoin="round"/>
    ${poly("205,256 193,240 188,252",gold)}${poly("405,224 389,227 396,237",gold)}
    <g id="b6-field" opacity="0"><ellipse cx="277" cy="310" rx="54" ry="30" fill="url(#b6-ev)"/>
      <path d="M246 307 Q259 339 277 311 Q290 337 307 306" stroke="${teal}" fill="none" stroke-width="3"/></g>
    <g id="b6-sample">
     ${poly("83,321 474,321 501,307 111,307","#91C2A9",ink,2)}
     <rect x="83" y="321" width="391" height="16" fill="#3D9182" stroke="${ink}" stroke-width="2"/>
     <rect x="83" y="337" width="391" height="74" fill="#CBD8C9" stroke="${ink}" stroke-width="2"/>
     ${poly("474,321 501,307 501,395 474,411","#A7BCA9",ink,2)}
     <path id="b6-guided" d="M185 330 Q203 323 221 330 T257 330 T293 330 T329 330 T365 330 T401 330" fill="none" stroke="#FBE39F" stroke-width="4"/>
     ${text(278,385,"基底",25,ink,500,"middle")}
    </g>
    ${line(91,438,152,438,teal,6)}${text(165,448,"波导薄膜",25)}
    <g><rect data-portal="scan-display" x="521" y="106" width="433" height="350" rx="21" fill="${ink}"/>
      <rect x="534" y="119" width="407" height="325" rx="12" fill="${paper}"/>
      ${text(554,165,"反射光强",25,ink,600)}
      ${[232,296,361].map(y=>line(566,y,925,y,"#D5E0D6",1.5)).join("")}
      ${line(566,193,566,386,ink)}${line(566,386,927,386,ink)}
      ${text(922,423,"入射角 θ",23,muted,500,"end")}
      <path d="M570 233 H926" fill="none" stroke="#B6C5B8" stroke-width="3" stroke-dasharray="5 6"/>
      <clipPath id="b6-scanclip"><rect id="b6-mask" x="569" y="194" width="358" height="190"/></clipPath>
      <path clip-path="url(#b6-scanclip)" d="${scanD}" fill="none" stroke="${teal}" stroke-width="6" stroke-linecap="round"/>
      <g id="b6-read"><rect x="-9" y="-9" width="18" height="18" rx="4" fill="${coral}" stroke="${paper}" stroke-width="3"/></g>
    </g>
    ${text(521,509,"三个共振谷对应三个导模",27,ink,600)}${text(521,548,"角扫描示意",23,muted)}
    `,`<linearGradient id="b6-ev" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#61BD9F" stop-opacity=".9"/><stop offset="1" stop-color="#61BD9F" stop-opacity="0"/></linearGradient>`);
  const scene7 = scene("三个波长的折射率标记落在同一条正常色散曲线上",`
    <rect data-portal="optical-display" x="47" y="40" width="903" height="506" rx="26" fill="#D0E0D3" stroke="${ink}" stroke-width="3"/>
    <rect x="60" y="53" width="877" height="480" rx="17" fill="${paper}"/>
    ${text(91,100,"折射率  n",28,ink,650)}${text(891,101,"正常色散示意",23,muted,450,"end")}
    ${[180,265,350,445].map(y=>line(126,y,893,y,"#D5E0D6",1.5)).join("")}
    ${line(126,135,126,449,ink,3)}${line(126,449,897,449,ink,3)}
    <path d="${curveD}" fill="none" stroke="${teal}" stroke-width="6" stroke-linecap="round"/>
    ${indices.map(dispPoint).join("")}
    ${text(900,521,"波长 / nm",23,muted,500,"end")}
    ${text(506,588,"同一样品、同一测点",24,muted,600,"middle")}
  `);
  const scene8 = scene("阿贝仪的明暗边界与十字线相交，同时直角样品与 V 槽贴合",`
    ${text(224,65,"阿贝临界角法",29,ink,700,"middle")}${text(729,65,"V 棱镜偏折法",29,ink,700,"middle")}
    <circle cx="231" cy="266" r="146" fill="#B6C8BA" stroke="${ink}" stroke-width="3"/>
    <circle cx="231" cy="266" r="130" fill="#F8F8DF" stroke="${ink}" stroke-width="4"/>
    <g clip-path="url(#b8-eyepiece)"><g id="b8-field"><path d="M64 266 H399 V435 H64Z" fill="#536C63"/>
      ${line(70,266,392,266,"#E7D681",3)}</g></g>
    ${line(117,266,345,266,ink,2)}${line(231,154,231,378,ink,2)}
    ${dot(231,266,6,"none",'stroke="'+paper+'" stroke-width="2"')}
    ${text(231,462,"临界角对应明暗边界",25,ink,550,"middle")}
    <path data-portal="v-block" d="M484 189 H587 L718 320 L849 189 H944 V400 H484 Z" fill="#9ABCA9" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M944 400 L965 385 V183 L944 189 Z" fill="#789C8A" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
    <g id="b8-sample">${poly("591,187 845,187 718,314","#D3E5DA",ink,3)}
      ${text(718,231,"90° 样块",24,ink,600,"middle")}
      <path d="M702 297 L718 281 L734 297" stroke="${teal}" stroke-width="2" fill="none"/>
    </g>
    ${line(443,263,972,263,muted,2,'stroke-dasharray="7 7"')}
    <g id="b8-ray"><path d="M445 263 L661 263 L814 224 L976 155" fill="none" stroke="${gold}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      ${poly("971,157 954,159 959,169",gold)}</g>
    ${text(716,462,"出射光的偏向角",25,ink,550,"middle")}
    ${line(62,504,944,504,edge)}
    ${text(65,562,"椭偏法",27,teal,700)}${text(183,562,"测量偏振态变化 Ψ、Δ，拟合薄膜 n、k 与厚度",25)}
  `,`<clipPath id="b8-eyepiece"><circle cx="231" cy="266" r="128"/></clipPath>`);
  const checks=[
    ["每日","标准片单点核查"],["每月","低、中、高点复核"],["每年","按适用方法校准"],["换棱镜后","重标零位与棱镜"]
  ];
  const scene9=scene("折射率标准片沿定位导轨滑入核查位，旁列四个核查时机",`
    ${text(62,68,"标准片装夹与核查",30,ink,700)}
    ${text(655,68,"核查时机",29,ink,700)}
    <path d="M72 375 L210 266 L571 266 L434 375Z" fill="#C4D4C6" stroke="${ink}" stroke-width="3"/>
    ${poly("72,375 434,375 434,451 72,451","#AEC4B2",ink,3)}
    ${poly("434,375 571,266 571,343 434,451","#839C8B",ink,3)}
    ${poly("93,367 215,274 546,274 424,367","#729081",ink,2)}
    ${line(110,355,213,279,"#E1EBDD",5)}${line(424,355,527,279,"#E1EBDD",5)}
    <g id="b9-plate">
      ${poly("103,344 244,215 559,215 418,344","url(#b9-glass)",ink,3,'data-portal="reference-sample"')}
      ${poly("103,344 418,344 418,357 103,357","#81A89A",ink,2)}
      ${poly("418,344 559,215 559,228 418,357","#6E9387",ink,2)}
      <path d="M149 323 L260 226 M180 325 L289 229" fill="none" stroke="#FBFFF6" stroke-width="5" opacity=".75"/>
      ${text(339,290,"折射率标准片",27,ink,650,"middle")}
    </g>
    <rect x="105" y="396" width="109" height="24" rx="6" fill="${ink}"/>
    <g id="b9-light">${dot(125,408,5,"#92E3A7")}${line(145,408,194,408,"#CFE6C9",3)}</g>
    ${text(71,531,"核对波长、温度和标准值",26,ink,600)}
    ${line(662,131,662,491,edge,3)}
    ${checks.map(([a,b],i)=>`<g>${dot(662,145+i*107,12,paper,'stroke="'+teal+'" stroke-width="3"')}
      <circle id="b9-k${i}" cx="662" cy="${145+i*107}" r="6" fill="${teal}"/>
      ${text(690,146+i*107,a,27,teal,700)}${text(690,182+i*107,b,23,muted)}</g>`).join("")}
  `,`<linearGradient id="b9-glass" x1="0%" y1="0%" x2="100%" y2="100%"><stop stop-color="#F3FFEE"/><stop offset="1" stop-color="#9CC5B5"/></linearGradient>`);
  const scene10=scene("光学主机与工控机落在同一实验台；背后和右侧留下维护空间",`
    ${text(63,70,"光学测量实验室示意",30,ink,700)}
    <path d="M69 224 L209 141 H943" fill="none" stroke="${edge}" stroke-width="3"/>
    ${text(848,128,"后墙",23,muted)}
    ${poly("71,419 207,307 941,307 805,419","#A8C1AB",ink,3,'data-portal="bench"')}
    ${poly("71,419 805,419 805,449 71,449","#87A38E",ink,3)}
    ${poly("805,419 941,307 941,335 805,449","#6D8976",ink,3)}
    ${poly("91,448 118,448 118,532 91,532","#668073",ink,2)}
    ${poly("753,448 779,448 779,532 753,532","#668073",ink,2)}
    ${poly("894,377 916,358 916,456 894,473","#668073",ink,2)}
    <g id="b10-instruments">
      ${poly("145,277 200,237 448,237 393,277","#D9E3D4",ink,3)}
      ${poly("145,277 393,277 393,380 145,380","#C2D4C4",ink,3)}
      ${poly("393,277 448,237 448,339 393,380","#91AC96",ink,3)}
      <rect x="163" y="301" width="162" height="48" rx="8" fill="#829F8F" stroke="${ink}" stroke-width="2"/>
      <ellipse cx="242" cy="324" rx="53" ry="12" fill="#4B6659"/>
      ${poly("208,323 243,301 274,324","#A4D1BD",ink,2)}
      ${dot(353,329,8,teal)}${line(163,365,249,365,"#829B89",3)}
      ${text(275,266,"光学主机",23,ink,650,"middle")}
      <rect x="574" y="278" width="16" height="51" fill="#739481" stroke="${ink}" stroke-width="2"/>
      ${poly("526,337 546,323 610,323 626,337","#7C9884",ink,2)}
      <rect x="479" y="162" width="199" height="122" rx="9" fill="${ink}"/>
      <rect x="488" y="171" width="181" height="99" rx="4" fill="#E2EDDC"/>
      <path d="M501 191 V253 H657 M503 205 H534 Q540 205 543 232 Q547 253 553 205 H575 Q583 205 587 232 Q592 250 597 205 H649" stroke="${teal}" stroke-width="2.5" fill="none"/>
      ${poly("490,352 509,339 650,339 634,352","#9BB5A2",ink,2)}
      ${line(512,346,621,346,"#6A8679",3)}
    </g>
    <g id="b10-dims">
      ${line(361,227,444,157,gold,3)}${line(353,222,370,232,gold,3)}${line(436,153,452,163,gold,3)}
      <rect x="178" y="146" width="215" height="45" rx="12" fill="${paper}" stroke="${edge}" stroke-width="1.5"/>
      ${text(285,177,"背后 ≥ 0.3 m",24,ink,600,"middle")}
      ${line(666,371,850,371,gold,3)}${line(666,361,666,382,gold,3)}${line(850,361,850,382,gold,3)}
      ${text(759,356,"右侧 ≥ 0.8 m",24,ink,600,"middle")}
    </g>
    ${text(473,559,"台面 ≥ 1.8 m × 0.8 m",27,ink,650,"middle")}
  `);
  Object.assign(window.opticScenes,{
    6:{svg:scene6,play(svg,t) {
      const insertion=ease(t,0,.48), scan=ease(t,.41,.99);
      move(svg,"#b6-sample",0,74*(1-insertion));
      opacity(svg,"#b6-field",ease(t,.29,.59));
      opacity(svg,"#b6-guided",ease(t,.35,.64));
      svg.querySelector("#b6-mask").setAttribute("width",(1+357*scan).toFixed(2));
      const x=570+356*scan;move(svg,"#b6-read",x,dip(x));
    }},
    7:{svg:scene7,play(svg,t) {
      indices.forEach(({id},i)=>{
        const u=ease(t,.05+.16*i,.53+.16*i);
        move(svg,`#b7-${id}`,-26*(1-u),68*(1-u));
        opacity(svg,`#b7-${id}`,.20+.80*u);
      });
    }},
    8:{svg:scene8,play(svg,t) {
      const u=ease(t,.04,.66), v=ease(t,.22,.80);
      svg.querySelector("#b8-field").removeAttribute("transform");
      move(svg,"#b8-sample",0,-78*(1-v));
      opacity(svg,"#b8-ray",.13+.87*ease(t,.57,.95));
    }},
    9:{svg:scene9,play(svg,t) {
      const u=ease(t,.03,.61);
      move(svg,"#b9-plate",-25*(1-u),-91*(1-u));
      opacity(svg,"#b9-light",.18+.82*ease(t,.51,.74));
      for(let i=0;i<4;i++) opacity(svg,`#b9-k${i}`,ease(t,.49+.09*i,.67+.09*i));
    }},
    10:{svg:scene10,play(svg,t) {
      const u=ease(t,.01,.73);
      move(svg,"#b10-instruments",-38*(1-u),-78*(1-u));
      opacity(svg,"#b10-dims",.18+.82*ease(t,.52,.98));
    }}
  });
})();

(() => {
  'use strict';
  const ink = '#15352F', teal = '#087D74', gold = '#BE9342', coral = '#CA6C4E';
  const paper = '#FBFCF7', sage = '#E9F0E8', pale = '#D4E4DA', rule = '#B3C9BA';
  const secondary = '#4A6459', deep = '#245B50';
  const font = 'Microsoft YaHei, PingFang SC, Noto Sans CJK SC, sans-serif';
  const mono = 'Bahnschrift, Arial, Microsoft YaHei, sans-serif';
  const svg = (title, body) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" width="100%" height="100%" role="img" aria-label="'+title+'" font-family="'+font+'">'+body+'</svg>';
  const tx = (x,y,s,size=26,color=ink,weight=500,extra='') => '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" '+extra+'>'+s+'</text>';
  const numeral = (x,y,s,size=35,color=ink,extra='') => tx(x,y,s,size,color,700,'font-family="'+mono+'" '+extra);
  const rect = (x,y,w,h,fill,rx=0,extra='') => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" '+extra+'/>';
  const circle = (cx,cy,r,fill,extra='') => '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
  const path = (d,fill,extra='') => '<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
  const poly = (points,fill,extra='') => '<polygon points="'+points+'" fill="'+fill+'" '+extra+'/>';
  const line = (x1,y1,x2,y2,color=rule,w=2,extra='') => '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+w+'" '+extra+'/>';
  const grp = (id,body) => '<g id="'+id+'">'+body+'</g>';
  const frame = (x,y,w,h,color=paper,r=16) => rect(x,y,w,h,color,r,'stroke="'+rule+'" stroke-width="2"');
  const bound = v => Math.max(0,Math.min(1,v));
  const ease = v => {v=bound(v);return v*v*(3-2*v);};
  const target = (s,id) => s.querySelector('#'+id);
  const move = (s,id,str) => target(s,id).setAttribute('transform',str);
  const transform = (x,y,angle,cx,cy) => 'translate('+x+' '+y+') rotate('+angle+' '+cx+' '+cy+')';
  const pages = {};

  // The calendar sheet unfolds into the fourth operation of the acceptance plan.
  const ops = ['开箱验收','安装调试','共同初测','连续考机','第三方计量','终验归档'];
  const checklist = ops.map((v,i) => {
    const y=106+i*65, selected = i===3;
    return (selected ? rect(40,y-36,365,53,pale,11) : '')+
      circle(72,y-9,18,selected ? teal : paper,selected?'':'stroke="'+rule+'" stroke-width="2"')+
      numeral(72,y-2,String(i+1).padStart(2,'0'),18,selected?'white':secondary,'text-anchor="middle"')+
      tx(111,y,v,29,selected?teal:ink,selected?700:500);
  }).join('');
  const daily = Array.from({length:7},(_,i) => {
    const x = 540+i*47;
    return rect(x,374,37,47,i===6?gold:pale,7)+numeral(x+18.5,405,String(i+1),23,ink,'text-anchor="middle"');
  }).join('');
  pages[11] = {
    svg:svg('六步验收与七天连续考机日历',
      line(72,101,72,421,rule,3)+checklist+
      rect(500,111,411,347,'#B9CDC0',20)+rect(489,102,411,347,'#CDDCD1',20)+
      grp('c11-sheet',rect(477,91,411,347,paper,19,'data-portal stroke="'+deep+'" stroke-width="3"')+
        path('M 496 91 H 869 Q 888 91 888 110 V 163 H 477 V 110 Q 477 91 496 91 Z',deep)+
        tx(514,141,'连续考机',28,'#FFF',700)+
        rect(551,72,14,46,gold,7)+rect(796,72,14,46,gold,7)+
        numeral(544,336,'7',156,teal)+tx(665,329,'天',55,ink,700)+daily)+
      tx(496,512,'通过第三方计量后终验归档',25,secondary)),
    play(s,t) {
      const a=1-ease(t);
      move(s,'c11-sheet',transform(18*a,-45*a,-8*a,683,250));
    }
  };

  const ledgers = [
    ['主机',55,teal],['激光选件',12,'#438D76'],['P-2 棱镜',6,'#74AB8E'],
    ['标准片',4,'#A6C3A0'],['运输、保险及税费',4,gold],['安装培训',2,'#D8B77A'],['预备费',2,coral]
  ];
  let endX=535;
  const slices = ledgers.map((item,i) => {
    const width=item[1]/85*330, x=endX;
    endX+=width;
    return {x,width,startX:418-x,startY:124+i*54-354};
  });
  const costs = ledgers.map(([label,value,c],i) => {
    const y=125+i*54;
    return rect(47,y-21,13,21,c,3)+tx(77,y,label,26)+numeral(437,y,String(value),30,ink,'text-anchor="end"')+
      line(46,y+14,438,y+14,rule,1.2);
  }).join('');
  const pieces = ledgers.map((item,i)=>grp('c12-piece-'+i,rect(slices[i].x,354,slices[i].width,27,item[2],0))).join('');
  pages[12] = {
    svg:svg('七项预算合计八十五万元',
      tx(45,58,'配置明细',29,ink,700)+tx(438,58,'万元',23,secondary,500,'text-anchor="end"')+
      line(46,78,438,78,deep,2)+costs+
      grp('c12-receipt',rect(509,137,383,289,deep,20,'data-portal')+
        tx(543,194,'预算控制价',27,'#DAEADF',600)+numeral(542,320,'85',117,'#FBFCF7')+tx(714,304,'万元',40,'#FBFCF7',600)+
        rect(535,353,330,29,'#DCE8D9',0))+
      pieces+tx(525,483,'以供应商正式报价为准',25,secondary)),
    play(s,t) {
      const stamp=ease((t-.35)/.65);
      move(s,'c12-receipt',transform(0,11*(1-stamp),1.6*(1-stamp),700,280));
      slices.forEach((p,i)=>{
        const u=ease((t-i*.05)/.68), a=1-u;
        move(s,'c12-piece-'+i,'translate('+p.startX*a+' '+(p.startY*a-32*Math.sin(Math.PI*u))+')');
      });
    }
  };

  const base=460, unit=3.22;
  const stack = [
    {x:278,a:85,b:20,model:'2010/M',sum:'105'},
    {x:526,a:13.5,b:8,model:'WYV-S 定制',sum:'21.5'},
    {x:765,a:40,b:15,model:'ATAGO 两台',sum:'55'}
  ];
  // The lower and upper pieces are attached to one baseline, so bar lengths keep their values.
  const grid=[0,30,60,90,120].map(v=>{
    const y=base-v*unit;
    return line(103,y,900,y,v===0?deep:rule,v===0?2:1.25)+
      numeral(84,y+7,String(v),22,secondary,'text-anchor="end"');
  }).join('');
  const columns=stack.map((d,i)=>{
    const low=base-d.a*unit,top=low-d.b*unit,w=122;
    return grp('c13-col-'+i,
      grp('c13-low-'+i,rect(d.x-w/2,low,w,d.a*unit,teal,0,i===0?'data-portal':'')+
        numeral(d.x,low+(d.a*unit)/2+9,String(d.a),d.a<20?22:29,'#FFF','text-anchor="middle"'))+
      grp('c13-cap-'+i,rect(d.x-w/2,top,w,d.b*unit,'#D8B774')+
        numeral(d.x,top+d.b*unit/2+8,String(d.b),d.b<10?21:25,ink,'text-anchor="middle"')+
        numeral(d.x,top-13,d.sum,40,ink,'text-anchor="middle"')))+
      tx(d.x,505,d.model,28,ink,650,'text-anchor="middle"');
  }).join('');
  pages[13] = {
    svg:svg('三种方案的购置费和五年运行费堆叠比较',
      tx(44,47,'万元',24,secondary)+
      rect(515,21,20,20,teal,4)+tx(545,40,'购置费',23,ink)+
      rect(667,21,20,20,'#D8B774',4)+tx(697,40,'五年运行费',23,ink)+
      grid+columns),
    play(s,t) {
      stack.forEach((d,i)=>{
        const u=ease((t-i*.065)/.82), k=.73+.27*u;
        move(s,'c13-low-'+i,'translate(0 '+base+') scale(1 '+k+') translate(0 '+(-base)+')');
        const movingTop=base-d.a*unit*k;
        const restTop=base-d.a*unit;
        move(s,'c13-cap-'+i,'translate(0 '+(movingTop-restTop-42*(1-u))+')');
      });
    }
  };

  const gauge = (x,y,w,portion) => {
    const xa=x+w*portion;
    return rect(x,y,w,15,'#DCE6D9',5)+rect(x,y,w*portion,15,teal,5)+
      (portion<1?rect(xa,y,w*(1-portion),15,coral,3):'')+
      line(x,y+19,x,y+29,secondary,2)+line(x+w,y+19,x+w,y+29,secondary,2)+
      numeral(x,y+58,'1.40',22,secondary)+numeral(x+w,y+58,'2.20',22,secondary,'text-anchor="end"');
  };
  const decision = (x,isLead) => {
    const y=103, w=421;
    const top = isLead?teal:'#8D7040';
    const main = isLead ? 'Metricon 2010/M':'上海仪电 WYV-S';
    return frame(x+8,y+10,w,346,'#DCE7DB',15)+
      grp(isLead?'c14-primary':'c14-secondary',
        rect(x,y,w,346,paper,15,'stroke="'+(isLead?teal:rule)+'" stroke-width="'+(isLead?3:2)+'" '+(isLead?'data-portal':''))+
        path('M '+(x+15)+' '+y+' H '+(x+w-15)+' Q '+(x+w)+' '+y+' '+(x+w)+' '+(y+15)+' V '+(y+65)+' H '+x+' V '+(y+15)+' Q '+x+' '+y+' '+(x+15)+' '+y+' Z',top)+
        tx(x+25,y+43,isLead?'首选方案':'预算受限方案',27,'#FFF',700)+
        tx(x+25,y+114,main,34,ink,700)+
        tx(x+25,y+165,isLead?'1.40–2.20 整段覆盖':'1.40–2.10 定制 V 块',28,ink,550)+
        gauge(x+28,y+198,w-56,isLead?1:.875)+
        line(x+25,y+277,x+w-25,y+277,rule,1.5)+
        tx(x+25,y+320,isLead?'拟购配置 85 万元':'配置估算 13.5 万元',26,top,650));
  };
  pages[14] = {
    svg:svg('首选棱镜耦合和国产分段备选方案',
      decision(507,false)+decision(49,true)+
      rect(507,485,18,18,coral,4)+tx(542,503,'2.10–2.20 由最小偏向角平台补测',23,secondary)),
    play(s,t) {
      const a=1-ease(t);
      move(s,'c14-primary',transform(79*a,28*a,8*a,257,296));
    }
  };

  const archive=[
    {x:152,y:80,number:'13',label:'项附件',color:teal,dy:161,dx:166,angle:9},
    {x:378,y:62,number:'10',label:'条文献',color:deep,dy:173,dx:0,angle:0},
    {x:605,y:83,number:'2',label:'份附录',color:coral,dy:158,dx:-161,angle:-9}
  ];
  const documents=archive.map((d,i)=>grp('c15-doc-'+i,
    frame(d.x,d.y,216,291,paper,12)+rect(d.x+23,d.y+23,39,6,d.color,3)+
    numeral(d.x+22,d.y+122,d.number,75,d.color)+tx(d.x+25,d.y+172,d.label,31,ink,650)+
    line(d.x+25,d.y+206,d.x+183,d.y+206,rule,2.3)+line(d.x+25,d.y+228,d.x+155,d.y+228,rule,2.3)
  )).join('');
  pages[15] = {
    svg:svg('资料归档、附件数量与正式报价状态',
      path('M 100 208 Q 100 193 117 193 H 299 L 335 221 H 875 Q 894 221 894 241 V 493 Q 894 513 874 513 H 120 Q 100 513 100 493 Z','#739C86')+
      documents+
      grp('c15-face',path('M 87 318 Q 85 302 104 302 H 381 L 415 324 H 902 Q 920 324 916 341 L 892 500 Q 890 513 870 513 H 125 Q 108 513 105 499 Z',teal,'data-portal')+
        tx(160,421,'正式报价单',31,'#FFF',700)+rect(561,372,204,69,'#F2E4C2',9)+tx(663,416,'待核实',31,ink,700,'text-anchor="middle"'))),
    play(s,t) {
      const u=ease(t);
      archive.forEach((d,i)=>{
        const a=1-ease((t-i*.045)/.9);
        move(s,'c15-doc-'+i,transform(d.dx*a,d.dy*a,d.angle*a,d.x+108,d.y+245));
      });
      move(s,'c15-face','translate(0 513) scale(1 '+(1.25-.25*u)+') translate(0 -513)');
    }
  };

  // The final keyframe uses one physical prism and a single spectral fan, as on the cover.
  const rays=[
    ['#CA6658',-38,-10],['#DC9C61',-10,12],['#D9B858',12,34],
    ['#9AB27A',34,56],['#5C9D92',56,78],['#6D90BA',78,100],['#8C89B0',100,122]
  ];
  const fan=rays.map(([c,a,b])=>poly('607,287 945,'+(310+a)+' 945,'+(310+b)+' 607,292',c)).join('');
  pages[16] = {
    svg:svg('白光进入玻璃棱镜并展开为可见光谱',
      grp('c16-optic',
        '<ellipse cx="511" cy="463" rx="212" ry="24" fill="#BACDBD" opacity=".55"/>'+
        poly('337,406 503,100 565,74 397,381','#BAD6C9')+
        poly('503,100 683,405 739,376 565,74','#9FBFB5','stroke="#649488" stroke-width="3"')+
        poly('337,406 683,405 739,376 397,381','#B0CBBE')+
        fan+
        poly('337,406 503,100 683,405','#D1E5DB','data-portal stroke="'+deep+'" stroke-width="4" stroke-linejoin="round"')+
        poly('35,264 414,249 429,262 35,283','#FFF6C8','stroke="#C3A057" stroke-width="1.6"')+
        poly('414,249 610,283 617,297 429,262','#F9E5A6')+
        line(503,100,565,74,deep,2.6)+line(683,405,739,376,deep,2.6)+
        tx(62,225,'入射白光',27,secondary,600)+tx(798,250,'可见光谱',27,secondary,600))),
    play(s,t) {
      const a=1-ease(t);
      move(s,'c16-optic',transform(0,18*a,-3.1*a,495,301));
    }
  };
  Object.assign(window.opticScenes,pages);
})();
