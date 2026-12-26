
/* Original low-resolution scenery and weather glyphs for the reading margin.
   All drawings are made locally. No sprite sheets, web fonts or network access. */
(function(g){
'use strict';
const keyMap={
//        paper  edge   ink    sky    horizon water  spruce accent light  daylight
 rain:   '132731 194256 94dbed 395779 82b9c0 305f77 16384c 3e9d99 ffd994 e7f0f3',
 clear:  '182d2b 264c42 ebc982 629ea9 ffe5ad 408482 19443d 83b758 ffe7a0 f7f2e0',
 fireflies:'102821 134534 e5e790 203d48 70ac8d 14565a 0c342f 508353 ffee81 eaf0dc',
 cloudy: '212a35 364453 c8d8e8 617b99 b1c6d8 577695 283f5c 5d8994 ffe2ac eaedf0',
 storm:  '1a2037 30305a c0bcff 3d426e 8c92c4 3c5074 1b294b 56699e bbbcff e9ebf5',
 fog:    '1c2d32 384f56 b8d7d5 7b929f b5c5c3 608589 335463 6a9c97 ffe6b5 e9efed',
 snow:   '1d2e3f 385776 c9ebff 6996b9 d4e9f3 6a96ba 2e5572 70a3ab ffd79f eaf1f7',
 blizzard:'1b2739 344968 b4dbff 465c81 99b6ca 4b6e8c 273e63 63859f ffc58a e4ebf4',
 aurora: '112435 134357 87ecd6 1b3157 58bdb1 285279 132f4d 35796f 98ffc5 e2f0ee',
 blossoms:'34232f 61364b f1b7c7 b8809d ffdfcb 997486 563754 e98b9c ffd8a2 f7ecea',
 leaves: '32281f 5c3c29 f2bf79 b4774d ffdb9a 9d7151 563636 dc7e3c ffdf95 f7eddd',
 stars:  '161f38 2a345e ccbfee 293c75 9886b7 424f81 162547 475d8d ffe1aa ecebf6',
 ash:    '30282d 543838 efb28b 8e5a55 e3a174 845c5b 4b3944 9b5845 ffad63 f3eae3',
 cave:   '192536 253d59 9dd8e5 14253c 5978a0 2a5375 122337 4f7ca9 7cf6ff e8edee',
 room:   '2d2726 4a3733 e2c997 855b50 e4b682 875e5c 44323b 906050 ffd592 f5ede2'
};
const hex=n=>Math.min(255,Math.max(0,Math.round(n))).toString(16).padStart(2,'0');
function mix(a,b,portion){
  const u=parseInt(a.slice(1),16),v=parseInt(b.slice(1),16),s=Math.min(1,Math.max(0,portion)),q=1-s;
  return '#'+hex((u>>16)*q+(v>>16)*s)+hex(((u>>8)&255)*q+((v>>8)&255)*s)+hex((u&255)*q+(v&255)*s);
}
function rng(n){return function(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const names={rain:'雨',clear:'晴',fireflies:'萤火',cloudy:'多云',storm:'雷雨',fog:'雾',snow:'雪',blizzard:'暴风雪',aurora:'极光',blossoms:'落樱',leaves:'落叶',stars:'流星',ash:'火山灰',room:'室内',cave:'洞内微光'};
function palette(k,period,day){
 const [base,edge,marker,sky,hz,water,shrub,tip,light,sheet]=(keyMap[k]||keyMap.clear).split(' ').map(x=>'#'+x);
 const isDim=period==='night'&&!['fireflies','aurora','stars','room','cave'].includes(k),isGold=period==='dusk'&&k!=='room'&&k!=='cave';
 const tint=isDim?'#0e1742':isGold?'#e79060':'#ffdfae';
 const paper=day?mix(sheet,tint,isDim?.035:isGold?.07:0):mix(base,tint,isDim?.22:isGold?.05:0);
 return {day,k,period,paper,edge:day?mix(sheet,tip,.31):mix(edge,tint,isDim?.27:isGold?.12:0),
 marker:day?mix(marker,shrub,.8):marker,soft:day?mix('#212f35',shrub,.28):mix('#e5e5da',marker,.09),
 sky:mix(sky,tint,isDim?.6:isGold?.24:0),hz:mix(hz,tint,isDim?.6:isGold?.4:period==='morning'?.1:0),
 water:mix(water,tint,isDim?.47:isGold?.24:0),tip:mix(tip,tint,isDim?.43:isGold?.1:0),
 shrub:mix(shrub,tint,isDim?.42:0),light};
}
function tools(c,w,h,seed){
 c.width=w;c.height=h;
 const ctx=c.getContext('2d',{alpha:true});ctx.imageSmoothingEnabled=false;
 const r=rng(seed),N=(x=1)=>Math.floor(r()*x),round=Math.round;
 function box(x,y,ww,hh,co,a=1){
   if(a<=0||ww<=0||hh<=0)return;
   ctx.fillStyle=co;ctx.globalAlpha=Math.min(1,a);ctx.fillRect(round(x),round(y),round(ww),round(hh));
 }
 function dot(x,y,co,a=1){box(x,y,1,1,co,a)}
 function seg(x,y,u,v,co,a=1){
   const len=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
   for(let j=0;j<=len;j++)dot(x+(u-x)*j/len,y+(v-y)*j/len,co,a);
 }
 function oval(x,y,rx,ry,co,a=1){
   for(let j=-ry;j<=ry;j++){
     let t=round(rx*Math.sqrt(Math.max(0,1-(j*j)/(ry*ry+.5))));
     box(x-t,y+j,t*2+1,1,co,a);
   }
 }
 function glow(x,y,s,co,a=1){
   const grad=ctx.createRadialGradient(x,y,0,x,y,s);
   grad.addColorStop(0,co);grad.addColorStop(.36,co+'70');grad.addColorStop(1,co+'00');
   box(x-s,y-s,s*2,s*2,grad,a);
 }
 function glint(x,y,co,a=1){
   box(x-1,y,3,1,co,.68*a);box(x,y-2,1,5,co,.62*a);dot(x,y,'#fffce3',a);
 }
 return {ctx,r,N,round,box,dot,seg,oval,glow,glint};
}
/* A 22 × 20 pixel hand-set glyph. The same family is used on the preview and on changes of weather. */
function glyph(canvas,k,day=false){
 const {box:b,dot:d,seg:l,oval:o,glint:t}=tools(canvas,22,20,3);
 let deep=day?'#355468':'#7398af',white=day?'#82a8b7':'#d3eaf3',gold=day?'#df8a28':'#ffcd65',mist=day?'#c9dcea':'#f1f8fa',mint=day?'#3c9696':'#78d8ca';
 function cloud(x,y){
   b(x+1,y+5,15,4,deep);b(x,y+6,17,2,deep);b(x+4,y+2,10,5,deep);b(x+6,y+1,6,1,deep);
   b(x+2,y+4,5,4,white);b(x+5,y+2,8,6,white);b(x+12,y+4,3,4,white);b(x+1,y+6,15,2,white);
   b(x+6,y+1,5,2,mist);b(x+5,y+2,2,3,mist);b(x+2,y+4,3,1,mist);b(x+1,y+5,2,2,mist);b(x+11,y+3,2,1,mist);
 }
 if(k==='clear'){
   for(let j=0;j<8;j++){let x=Math.cos(j*Math.PI/4),y=Math.sin(j*Math.PI/4);l(10+x*7,9+y*7,10+x*9,9+y*9,gold)}
   o(10,9,5,5,'#de8233');o(10,8,5,4,gold);b(8,5,4,1,'#fff2ad');b(7,6,2,2,'#fff2ad');
 }else if(k==='rain'||k==='storm'||k==='cloudy'||k==='fog'){
   if(k==='cloudy'){o(14,6,4,4,gold);cloud(1,6)}
   else if(k==='fog'){cloud(2,2);b(2,13,11,1,deep);b(14,13,5,1,deep);b(6,16,10,1,white)}
   else {cloud(2,1);for(let x of [5,11,17]) if(k!=='storm'||x!==11){l(x+1,12,x,14,'#5eaadd');l(x-1,16,x-2,18,mint)}
     if(k==='storm'){b(11,8,3,2,gold);b(10,10,3,2,gold);b(8,12,6,2,'#ffe08a');l(12,14,9,18,gold);l(11,14,9,17,gold)}}
 }else if(k==='snow'||k==='blizzard'){
   for(let j=0;j<6;j++){const a=j*Math.PI/3,x=Math.sin(a),y=Math.cos(a);l(10,10,10+8*x,10+8*y,day?deep:white);
     for(const v of [-.82,.82])l(10+x*4,10+y*4,10+x*4+3*Math.sin(a+v),10+y*4+3*Math.cos(a+v),day?deep:white)}
   if(k==='blizzard'){b(0,5,7,1,mint);b(14,14,8,1,mint);b(16,16,4,1,mint)}
 }else if(k==='stars'){
   for(let a of [0,3,6])l(8,11+a*.65,18-a*.6,1+a*.55,a?'#9faae8':gold);
   t(5,14,gold);t(17,12,day?deep:white);o(6,13,2,2,gold);d(7,12,'#fff8d7');
 }else if(k==='leaves'){
   for(let a=0;a<15;a++){const z=Math.sin(a*Math.PI/15)*5;b(4+a-z/2,16-a,1+z,1,a%3?'#d37d3e':'#ecac58')}
   l(3,18,15,6,'#904b2e');l(10,11,10,6,'#904b2e');l(7,14,13,13,'#904b2e');
 }else if(k==='blossoms'){
   for(let j=0;j<5;j++){const a=j*Math.PI*.4,x=10+Math.sin(a)*5,y=10-Math.cos(a)*5;o(x,y,3,3,'#cd687c');o(x,y-1,3,2,'#f9adbc');b(x-1,y-3,2,1,'#ffe5db')}
   o(10,10,2,2,gold);
 }else if(k==='aurora'){
   for(let j=1;j<20;j++){let y=9+3*Math.cos(j/4);b(j,y-(j%3)-3,1,5+j%3,mint,.45);b(j,y+1,1,2,mint);b(j,y+4,1,1,'#9986db')}
   t(5,5,white);t(16,15,white);
 }else if(k==='ash'){
   for(let j=0;j<10;j++){b(8-j*.76,8+j,6+j*1.55,1,j%3?'#875357':'#ab7163');b(9,8+j,3,1,'#d37344')}
   b(8,8,6,2,gold);b(5,4,7,2,deep);b(3,2,5,1,white);b(13,3,3,1,deep);d(17,6,gold);
 }else{
   t(10,9,gold);b(8,8,5,3,gold);b(9,7,3,5,'#fff2a5');t(4,14,mint);t(17,5,mint);d(15,15,gold);d(6,4,gold);
 }
}
g.KantoInk={keyMap,names,mix,rng,tools,palette,glyph};
})(window);
// Colours refer to paper, toolbar accent, and animated weather.
// The top illustration has its own, untouched palette.
(function(art){
'use strict';
const tones={
 clear:     'f8f5e6 d9e9bf 669453',
 fog:       'edf5f3 cde3df 5d928e',
 cloudy:    'f1f4f7 d9e5ed 6991a9',
 rain:      'eaf4f9 c4e2ec 498da8',
 storm:     'eef0fb d1d8f2 747fb4',
 snow:      'f1f8fc d5e9f3 6497b6',
 blizzard:  'eaf2fc c8ddf4 5a87b5',
 blossoms:  'fff3f2 fad7df cf768c',
 leaves:    'fff4e4 f7ddb7 c78336',
 fireflies: 'f1f7e7 d5e8c4 74a357',
 stars:     'f2f1fd dbd9f5 8376c3',
 aurora:    'eaf8f6 c3e8e0 489e9a',
 ash:       'fcf3ec efd7c8 b87853'
};
const raw=art.palette,mix=art.mix;
art.tints=tones;
art.palette=(key,period,light)=>{
 const p=raw(key,period,light);
 if(!tones[key])return p;
 const [paper,edge,twig]=tones[key].split(' ').map(x=>'#'+x);
 if(light){
   const warmth=period==='dusk'?.038:period==='morning'?.023:0;
   p.paper=mix(paper,'#ffce89',warmth);
   p.edge=mix(edge,'#ffd8a5',warmth);
   p.shrub=mix(twig,paper,.06);
   p.tip=mix(twig,paper,.13);
   p.marker=mix(twig,'#142b36',.62);
   p.soft=mix('#202d34',p.marker,.14);
 }else{
   p.shrub=mix(twig,p.marker,.32);
   p.tip=mix(twig,p.marker,.24);
   p.edge=mix(p.paper,twig,.18);
 }
 return p;
};
})(window.KantoInk);

// Keep the moving sky details on transparent tiles. Bright atmospheric
// strokes feather to zero on both sides, including their tile boundaries.
(function(art){
 const {tools,mix}=art;
 art.skyTile=function(c,p,which){
   const w=300,h=420,{r,N,box,glint,dot,glow}=tools(c,w,h,249);
   const ink=p.day?p.shrub:p.marker;
   if(which==='spark'){
     for(let i=0;i<134;i++){
       let x=2+N(w-4),y=8+N(h-16);
       if(i%13===4){
         glint(x,y,ink,.78);
         glow(x,y,6,p.day?'#fffef1':ink,.44);
       } else dot(x,y,ink,.23+r()*.51);
     }
   }else if(which==='haze'){
     for(let i=0;i<13;i++){
       const x=7+N(258),y=25+N(h-52),wide=15+N(44);
       const col=p.day?'#ffffff':'#aad5f5';
       for(let j=0;j<7;j++){
         const dx=x+N(wide)-wide/2,dy=y+N(9)-6,len=6+N(17),height=2+N(6);
         for(let t=0;t<height;t++)box(dx-t,dy+t,len+t*2,1,col,(p.day?.11:.021)*(1-Math.abs((t+.5)/height-.5)));
       }
       box(x-wide*.9,y+10,wide,1,ink,.09);
       box(x-wide*.65,y+13,wide*.4,1,ink,.11);
       box(x+wide*.28,y+6,wide*.57,1,ink,.085);
     }
   }else if(which==='boreal'){
     for(let x=0;x<w;x++){
       for(let j=0;j<2;j++){
         const a=x*.038+1.6*j;
         const y=Math.round(109+201*j+14*Math.sin(a)+23*Math.cos(x*.025-1.2*j));
         const amp=.72+.28*Math.cos(x*.054+j),height=35+N(13);
         for(let t=-height;t<=12;t++){
           const z=t<0?1+t/height:1-t/13;
           const g=z*z*amp;
           box(x,y+t,1,1,p.day?'#52bdab':'#58ffcd',g*(p.day?.30:.29));
           box(x,y+t+15-11*Math.sin(x*.029+j*4),1,1,p.day?'#a690ed':'#9775ff',g*(p.day?.19:.22));
         }
       }
     }
   }
 };
})(window.KantoInk);

/* Reading effects for late light, spring petals and autumn leaves.
   The scenery has a separate renderer. No borders, backplates or repeated tiles. */
(function(art){
'use strict';
const PI=Math.PI,TAU=PI*2,clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
const kinds=['fireflies','blossoms','leaves'];
art.softWeather=key=>kinds.includes(key);
const atlas=new Map();
function cell(doc,w,h){
 const c=doc.createElement('canvas');c.width=w;c.height=h;return c;
}
function icon(doc,id,rows,palette){
 if(atlas.has(id))return atlas.get(id);
 const bitmap=cell(doc,rows[0].length,rows.length),cx=bitmap.getContext('2d');
 rows.forEach((row,y)=>{for(let x=0;x<row.length;x++){
   const col=palette[row[x]];if(!col)continue;
   cx.fillStyle=col;cx.fillRect(x,y,1,1);
 }});
 atlas.set(id,bitmap);return bitmap;
}
function petalSprite(doc,variant){
 const colors=variant?{p:'#ef809e',a:'#ffb1c9',b:'#ffd3da',s:'#fff8f0',v:'#f794b1'}:
  {p:'#de6382',a:'#ff9cb3',b:'#ffc4ce',s:'#fff4f0',v:'#ec7791'};
 return icon(doc,'p'+variant,[
  '..pp...pp..',
  '.pbbp.pbap.',
  'pbssbpbbaap',
  'pbsbbbbaaap',
  'pbbbbbbaavp',
  'pbbbbbaaavp',
  '.pbbbaaavp.',
  '.pbbaaavvp.',
  '..pbbaavp..',
  '...pbavp...',
  '....pvp....',
  '.....p.....'
 ],colors);
}
function leaf(doc,variant){
 const co=variant?{p:'#c96830',a:'#ffa332',b:'#ffd776',v:'#e98032',s:'#ffefad'}:
   {p:'#b95425',a:'#f38c3c',b:'#ffbb54',v:'#e36930',s:'#ffe68d'};
 return icon(doc,'a'+variant,[
  '.....p.....',
  '....pap....',
  '...pbbap...',
  '...pbbap...',
  '..pbsbaap..',
  '..pbbbaap..',
  '.pbbabvaap.',
  '.pabbbaavp.',
  'pabbaabavvp',
  'pbaabasvvvp',
  '.paabavvvp.',
  '.pvabavvvp.',
  '..pvaavvp..',
  '...pvavp...',
  '....pvp....',
  '.....p.....',
  '......p....'
 ],co);
}
function maple(doc){
 return icon(doc,'maple',[
  '........p........',
  '.......pap.......',
  '......paabp......',
  '...p..pabbp..p...',
  '...pappabbppap...',
  '...paababbbaap...',
  'p...paabababp...p',
  '.pp.pabaabbap.pp.',
  '.paaapbabbbpbaap.',
  '..pvaaaabaaabap..',
  '...pvabaababvp...',
  '....pvbaaabvp....',
  '...pvaavpvaavp...',
  '..pppp..p..pppp..',
  '........p........',
  '.........p.......',
  '.........p.......'
 ],{p:'#cf622e',a:'#f78b3a',b:'#ffcd67',v:'#dc4e20'});
}
function lantern(doc,day,lime){
 const key='lit'+day+lime;
 if(atlas.has(key))return atlas.get(key);
 const c=cell(doc,132,132),g=c.getContext('2d');
 const tint=day?(lime?'#c1d83b':'#f2b628'):(lime?'#b4ff73':'#ffe15d');
 const halo=g.createRadialGradient(66,66,0,66,66,65);
 for(const [s,color] of [[0,'#fffff4'],[.055,'#ffffef'],[.103,'#fffcb6'],[.146,tint+'d0'],[.25,tint+'79'],[.44,tint+'38'],[.7,tint+'12'],[1,tint+'00']])halo.addColorStop(s,color);
 g.fillStyle=halo;g.fillRect(0,0,132,132);
 atlas.set(key,c);return c;
}
function gleam(g,x,y,r,alpha){
 if(alpha<.03)return;
 g.save();g.translate(x,y);g.globalAlpha=alpha;g.fillStyle='#fffff7';g.beginPath();
 g.moveTo(0,-r);g.quadraticCurveTo(r*.08,-r*.095,r*.78,0);
 g.quadraticCurveTo(r*.08,r*.095,0,r);g.quadraticCurveTo(-r*.08,r*.095,-r*.78,0);
 g.quadraticCurveTo(-r*.08,-r*.095,0,-r);g.fill();g.restore();
}
// Cache type bounds by row. Scrolling only changes a single y offset.
// Re-measure on reflow, theme controls or updated prose, never per particle.
function typeMap(story,base){
 const doc=base.ownerDocument,flow=story.querySelector('.prose-flow');
 const rail=base.parentNode;
 let cells=[],dirty=true,margin=18,lastY=0,stamp=null;
 function measure(){
   if(!flow||!story.isConnected)return;
   cells=[];dirty=false;
   const root=story.getBoundingClientRect(),fx=flow.getBoundingClientRect();
   const x0=root.left+story.clientLeft,y0=root.top+story.clientTop;
   margin=Math.max(12,fx.left-x0+parseFloat(doc.defaultView.getComputedStyle(flow).paddingLeft||'0'));
   function protect(r){
     if(r.height<1||r.width<.5)return;
     const box=[r.left-x0,r.top-y0,r.right-x0,r.bottom-y0];
     for(let y=Math.max(0,(box[1]-36)>>6);y<=((box[3]+36)>>6);y++)(cells[y]||(cells[y]=[])).push(box);
   }
   const walker=doc.createTreeWalker(flow,4);
   const range=doc.createRange();
   let text;
   while((text=walker.nextNode())){
     if(!text.textContent.trim())continue;
     range.selectNodeContents(text);
     for(const box of range.getClientRects())protect(box)
   }
   for(const el of story.querySelectorAll('.story-head,.chapter-mast,.tw-panel,.pkx-track,.ktr-topic,.tw-dropcap,.portrait,.wx-line canvas,figure,.action-block'))protect(el.getBoundingClientRect());
   range.detach?.()
 }
 const refresh=()=>{dirty=true};
 const view=doc.defaultView;
 const ro=new view.ResizeObserver(refresh);
 for(const el of [flow,story,story.querySelector('.chapter-mast')])if(el)ro.observe(el);
 const mo=new view.MutationObserver(refresh);
 if(flow)mo.observe(flow,{subtree:true,childList:true,characterData:true});
 doc.fonts?.ready?.then(refresh);
 return {
   begin(){
     if(dirty)measure();
     const shift=rail===story?'':rail.style.transform;
     if(stamp!==shift){
       lastY=shift?parseFloat(shift.split(',')[1])||0:0;stamp=shift;
     }
     return margin
   },
   distance(x,y){
     y+=lastY;
     const row=cells[y>>6];if(!row)return 40;
     let d=1600;
     for(const b of row){
       const dx=Math.max(b[0]-x,0,x-b[2]),dy=Math.max(b[1]-y,0,y-b[3]);
       d=Math.min(d,dx*dx+dy*dy);if(d===0)break
     }
     return Math.sqrt(d)
   },
   refresh,
   dispose(){ro.disconnect();mo.disconnect();cells=[]}
 }
}
function distribution(key,w,h){
 const isLight=key==='fireflies',petals=key==='blossoms';
 const count=isLight?clamp(Math.round(h/54+w/176),10,23):clamp(Math.round(h/(petals?66:91)+w/225),petals?8:6,petals?19:15);
 const random=art.rng(isLight?678441:petals?50214:89521);
 const out=[];
 for(let i=0;i<count;i++){
   const side=i%2===0?1:-1;
   const band=Math.floor(i/2),offset=side===1?.08:.57;
   const q=(band+offset+.24*random())/Math.ceil(count/2);
   out.push({
     side,q,kind:i%4,lane:random(),inner:random(),phase:TAU*random(),phase2:TAU*random(),
     drift:random(),tone:random(),size:random(),rate:random(),swing:random()
   })
 }
 return out
}


function shimmer(ctx,doc,guard,light,sp,w,h,time,weight){
 const t=time,cycle=(sp.drift+t/(11+5*sp.rate))%1;
 const progress=cycle-.5,edge=sp.side===1;
 const phase=sp.phase+t*(.83+.68*sp.rate);
 const breath=.5+.5*Math.sin(phase);
 const strength=.37+.63*breath*breath*(3-2*breath);
 const peak=ease(.71,.997,breath);
 const y=sp.q*(h-12)+6-progress*(36+sp.size*26);
 const travel=sp.kind===3?w*(.23+.31*sp.lane):12+sp.lane*Math.min(103,w*.182);
 const wall=travel+Math.sin(.45*t+sp.phase2)*(3+5*sp.inner);
 const x=edge?wall:w-wall;
 const radius=(14+12*sp.size)*(1+.13*breath)*(light?1:.94);
 const gap=guard.distance(x,y);
 const free=ease(4+radius*.10,6+radius*.46,gap);
 const gate=ease(0,.15,cycle)*ease(0,.18,1-cycle)*ease(0,18,Math.min(y,h-y));
 const glow=weight*gate*strength*(.029+.97*free);
 if(glow<.014)return;
 ctx.globalAlpha=glow;ctx.imageSmoothingEnabled=true;
 ctx.drawImage(lantern(doc,light,sp.tone>.67),x-radius,y-radius,radius*2,radius*2);
 if(free>.23){
    ctx.fillStyle='#fffff4';ctx.globalAlpha=weight*gate*(.57+.43*breath)*free;
    ctx.beginPath();ctx.arc(x,y,Math.max(1,radius*.088),0,TAU);ctx.fill();
    gleam(ctx,x,y,radius*.39,peak*free*weight*gate*.92)
 }
}
function falling(ctx,doc,guard,p,petal,w,h,margin,t,weight){
 const travel=h+46,speed=(petal?16:21)+(petal?12:16)*p.rate;
 const a=t*(.66+p.swing*.5)+p.phase;
 const b=t*(.41+p.drift*.31)+p.phase2;
 const roll=1.12*a+.31*Math.sin(1.4*b)+p.phase2;
 const swoop=(petal?2.3:4.2)*Math.sin(roll)+1.6*Math.sin(2*a);
 const y=((p.q+speed*t/travel)%1)*travel-23+swoop;
 if(y<0||y>h)return;
 const slim=w<520||margin<27;
 const size=(petal?7.2:9.4)+(petal?5.1:6.2)*p.size;
 const breadth=clamp(margin,16,90);
 const spot=slim?(.31+p.lane*.56)*breadth+2:(.2+p.lane*.59)*breadth;
 const gust=Math.sin(t*.54+y*.004)*Math.pow(.5+.5*Math.cos(.77*t),2);
 const breeze=(.83*lerpSwing(a,b)+.60*gust*p.side)*clamp(breadth*.23,4,17);
 const extra=p.kind===3||p.kind===0;
 const sweep=extra?Math.pow(.5+.5*Math.sin(b),2)*Math.min(50,breadth*.90):0;
 const wall=clamp(spot+breeze+sweep,4.3,w*.28);
 const x=p.side===1?wall:w-wall;
 const turn=.5+.5*Math.sin(roll);
 const depth=.49+.51*turn,angle=(petal?.82:1.03)*Math.sin(a+.42)+p.side*(petal?.41:.25)+.44*Math.cos(b)+.25*gust;
 const proximity=guard.distance(x,y);
 const clearance=ease(size*.54+1,size*.54+(slim?6:11),proximity);
 const fade=ease(0,24,Math.min(y,h-y));
 const strength=weight*fade*clearance;
 if(strength<.015)return;
 const sprite=petal?petalSprite(doc,p.tone>.55):p.tone>.7?maple(doc):leaf(doc,p.tone<.35);
 const inner=1-ease(margin*.82+1,margin+26,wall)*.56;
 ctx.save();
 ctx.translate(x,y);ctx.rotate(angle);
 ctx.imageSmoothingEnabled=true;
 const width=size*sprite.width/sprite.height*depth;
 ctx.globalAlpha=strength*inner*(petal?.74:.63)*(.77+.23*turn);
 ctx.drawImage(sprite,-width/2,-size/2,width,size);
 ctx.restore()
}
function lerpSwing(a,b){return Math.sin(a)*.70+Math.sin(b+.6)*.30}
art.pageWeather=function(base,standard){
 const doc=base.ownerDocument,view=doc.defaultView;
 const story=base.closest('#story'),reduceMotion=view.matchMedia('(prefers-reduced-motion: reduce)');
 if(!story)return standard;
 let guard=null,layer=null,ctx=null,w=0,h=0,density=1;
 let active='',time=0,waiting=true;
 const sets=new Map();
 const start=()=>{
   if(!guard)guard=typeMap(story,base);
   if(!layer){
     layer=cell(doc,1,1);layer.className='paper-wind';
     layer.setAttribute('aria-hidden','true');
     layer.style.cssText='display:block;inset:0;position:absolute;width:100%;height:100%;pointer-events:none;image-rendering:auto;z-index:1';
     base.after(layer);ctx=layer.getContext('2d');
   }
   const scale=Math.min(2,view.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,w*h)));
   const nx=Math.max(1,Math.round(w*scale)),ny=Math.max(1,Math.round(h*scale));
   if(layer.width!==nx||layer.height!==ny){
      layer.width=nx;layer.height=ny;density=scale;
      ctx.setTransform(density,0,0,density,0,0);
      guard.refresh()
   }
 };
 function stop(){
   if(layer){layer.remove();layer.width=1;layer.height=1;layer=null;ctx=null}
   if(guard){guard.dispose();guard=null}
 }
 return {
   resize(width,height){
     standard.resize(width,height);
     const x=Math.round(width),y=Math.round(height);
     if(w===x&&h===y)return;
     w=x;h=y;
     if(layer)start();
     for(const [key,set] of sets)set.parts=distribution(key,w,h)
   },
   setEnv(env){
     standard.setEnv(env);
     const k=art.softWeather(env.weather)?env.weather:'';
     if(active!==k){
       active=k;
       if(k&&!sets.has(k))sets.set(k,{value:waiting?1:0,parts:distribution(k,w,h)});
       if(guard)guard.refresh()
     }
     waiting=false
   },
   setBudget(n){standard.setBudget(n)},
   render(dt,on){
     standard.render(dt,on);
     if(!sets.size||!w||!h)return;
     const reduced=reduceMotion.matches;
     if(!on){
       if(layer)stop();for(const [k,obj] of sets){if(k!==active)sets.delete(k);else obj.value=0}
       return
     }
     start();
     const margin=guard.begin(),light=story.classList.contains('theme-day');
     const delta=Math.min(.10,Math.max(0,dt||0));
     if(!reduced)time+=delta;
     ctx.clearRect(0,0,w+2,h+2);
     for(const [key,set] of sets){
       const to=key===active;
       set.value=reduced?Number(to):clamp(set.value+delta*(to?1.7:-2.1),0,1);
       if(!to&&set.value===0){sets.delete(key);continue}
       const wt=ease(0,1,set.value);
       for(const p of set.parts){
         if(key==='fireflies')shimmer(ctx,doc,guard,light,p,w,h,time,wt);
         else falling(ctx,doc,guard,p,key==='blossoms',w,h,margin,time,wt)
       }
     }
     if(!sets.size)stop()
   }
 }
};
})(window.KantoInk);

