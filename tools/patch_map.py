#!/usr/bin/env python3
"""关都旅记 · 状态栏地图（regional-status-core.js 里的 MAP_HTML）性能补丁

用法： python3 patch_map.py <原 regional-status-core.js> <输出 regional-status-core.js> [--html=导出补丁后的地图.html]
只做精确字符串替换；任何一处对不上就报错退出，不会写出半成品。
"""
import json, sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opts = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
src, dst = args[0], args[1]
js = open(src, encoding='utf8').read()
lines = js.split('\n')
PRE = '  const MAP_HTML = '
idx = [i for i, l in enumerate(lines) if l.startswith(PRE)]
if len(idx) != 1:
    sys.exit('找不到 MAP_HTML（%d 处）' % len(idx))
line = lines[idx[0]]
if not line.endswith(';'):
    sys.exit('MAP_HTML 这一行的结尾不是分号')
lit = line[len(PRE):-1]
s = json.loads(lit)
if json.dumps(s, ensure_ascii=False) != lit:
    sys.exit('MAP_HTML 的写法和预期不同，无法原样写回')
if '__PKX_MAP_PERF__' in s:
    sys.exit('这个文件已经打过地图性能补丁了')


def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit('补丁对不上（%d 处，应为 %d 处）：%s…' % (n, count, old[:80]))
    s = s.replace(old, new)


# ---------------------------------------------------------------- 1. 打开地图时只画一次
# 原来：脚本一层层加载时，把默认的「橘子群岛」整张地图完整画了 4 遍，
#       等状态栏告诉它“人在关都”后再把关都画第 5 遍。
# 现在：加载期间先不画，等状态栏的位置消息（最多等 0.4 秒）到了直接画对的那张，只画一次。
rep("function render(anim,vb){\n const old=vp.querySelector('svg.map');",
    "function render(anim,vb){window.__pkDefer=0;\n const old=vp.querySelector('svg.map');")
rep("render(true);southIslands(true);\n</script>",
    "window.__PKX_MAP_PERF__='m1';window.__pkDefer=1;STATE.sel='mandarin_s';\n</script>")
rep("try{if(STATE.level===1)render();else frame();}catch(e){console.warn('[map-l1]',e);}",
    "try{if(window.__pkDefer){}else if(STATE.level===1)render();else frame();}catch(e){console.warn('[map-l1]',e);}")
rep("try{if(STATE.level===1){fixRegion(STATE.region);render();}}catch(e){console.warn('[map-sea]',e);}",
    "try{if(STATE.level===1){fixRegion(STATE.region);window.__pkDefer||render();}}catch(e){console.warn('[map-sea]',e);}")
rep("window.addEventListener('message',e=>{const d=e.data||{};if(d.type!=='pokemap')return;if(d.roles)PokeMap.setRoles(d.roles);if(d.open)PokeMap.open(d.open);if(d.enter)PokeMap.enter(d.enter,d.poi);});",
    "window.__pkMsg=d=>{if(d.roles)PokeMap.setRoles(d.roles);if(d.open)PokeMap.open(d.open);if(d.enter)PokeMap.enter(d.enter,d.poi);};window.__pkHold=[];\n"
    "window.addEventListener('message',e=>{const d=e.data||{};if(d.type!=='pokemap')return;if(window.__pkHold){window.__pkHold.push(d);return;}window.__pkMsg(d);});")
rep("if(ISO.on){try{render();}catch(e){err('first render',e);}}",
    "if(window.__pkDefer){let pkDb=0,pkMs=window.parent===window?1:0,pkDone=0;"
    "const pkGo=()=>{const q=window.__pkHold||[];window.__pkHold=null;for(const d of q){try{window.__pkMsg(d);}catch(e){err('first msg',e);}}"
    "if(window.__pkDefer){window.__pkDefer=0;try{render();}catch(e){err('first render',e);}}},"
    "pkChk=()=>{if(pkDone||!pkDb||!pkMs)return;pkDone=1;pkGo();};"
    "pkBaseLoad().then(()=>{pkDb=1;pkChk();});setTimeout(()=>{pkDb=1;pkChk();},350);"
    "if(!pkMs){window.addEventListener('message',e=>{if('pokemap'===(e.data||{}).type){pkMs=1;pkChk();}});setTimeout(()=>{pkMs=1;pkChk();},400);}}"
    "else{window.__pkHold=null;if(ISO.on){try{render();}catch(e){err('first render',e);}}}")

# ---------------------------------------------------------------- 1b. 一级地形底图存进本机缓存
# 整张地区的地形底图（逐像素光线步进，手机上要一两秒）每次打开都重算。算一次后存进 IndexedDB
# （和替身图同一个库、同一个版本号），下次打开直接用。
rep("function l1Base(region){const TR=l1Terrain(region);if(TR.base)return TR.base;const Wd=projL1(region).__world;const ps=2;\n"
    " const w=Math.ceil(Wd.w/ps),h=Math.ceil(Wd.h/ps);const t0=performance.now();const d=rasterL1(TR,Wd.x,Wd.y,ps,w,h);\n"
    " TR.base={url:pxUrl(d,w,h),x:Wd.x,y:Wd.y,w:w*ps,h:h*ps,ms:Math.round(performance.now()-t0)};return TR.base;}",
    "function l1Base(region){const TR=l1Terrain(region);if(TR.base)return TR.base;const Wd=projL1(region).__world;const ps=2;\n"
    " const w=Math.ceil(Wd.w/ps),h=Math.ceil(Wd.h/ps);\n"
    " {const c=PKB[region];if(c&&c.url&&c.x===Wd.x&&c.y===Wd.y&&c.w===w*ps&&c.h===h*ps){TR.base={url:c.url,x:c.x,y:c.y,w:c.w,h:c.h,ms:0};return TR.base;}}\n"
    " /* 第一次（本机还没缓存）：先用一半精度出图（约 1/4 的计算量），原精度的那张放到后台分片算，算完换上并存进缓存 */\n"
    " const t0=performance.now();const p2=ps*2,w2=Math.ceil(Wd.w/p2),h2_=Math.ceil(Wd.h/p2);const d=rasterL1(TR,Wd.x,Wd.y,p2,w2,h2_);\n"
    " TR.base={url:pxUrl(d,w2,h2_),x:Wd.x,y:Wd.y,w:w2*p2,h:h2_*p2,ms:Math.round(performance.now()-t0),lo:1};pkBaseRefine(region,TR,Wd,ps,w,h);return TR.base;}\n"
    "function pkBaseRefine(region,TR,Wd,ps,w,h){if(TR.pkRef)return;TR.pkRef=1;const out=new Uint32Array(w*h);let j=0;\n"
    " const next=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:900}):setTimeout(()=>f(null),30);\n"
    " const step=dl=>{if(PKA.down&&performance.now()-PKA.t<4000){setTimeout(()=>step(null),150);return;}const t0=performance.now();\n"
    "  try{do{const hb=Math.min(4,h-j);rasterL1(TR,Wd.x,Wd.y,ps,w,h,{out,j0:j,j1:j+hb,spr:0});j+=hb;}\n"
    "  while(j<h&&(dl&&!dl.didTimeout?dl.timeRemaining()>3:performance.now()-t0<6));\n"
    "  if(j<h){next(step);return;}\n"
    "  rasterL1(TR,Wd.x,Wd.y,ps,w,h,{out,j0:h,j1:h,spr:1});\n"
    "  const lo=TR.base,b={url:pxUrl(out,w,h),x:Wd.x,y:Wd.y,w:w*ps,h:h*ps,ms:0};TR.base=b;pkBaseSave(region,b);\n"
    "  document.querySelectorAll('image.iso-l1base').forEach(im=>{if(lo&&im.getAttribute('href')===lo.url){im.setAttribute('href',b.url);im.setAttribute('x',b.x);im.setAttribute('y',b.y);im.setAttribute('width',b.w);im.setAttribute('height',b.h);}});\n"
    "  }catch(e){err('baseRefine',e);}};\n"
    " next(step);}")
rep("function thSave(id,v){",
    "const PKB={},PKB_KEY=THUMB_VER+'|#base-pk1|';\n"
    "function pkBaseLoad(){return thDB().then(db=>new Promise(res=>{if(!db)return res();try{const st=db.transaction('t','readonly').objectStore('t'),R=['kanto','orange','johto','johto-kanto'];let n=0;\n"
    "  R.forEach(r=>{const q=st.get(PKB_KEY+r);q.onsuccess=()=>{if(q.result&&q.result.url)PKB[r]=q.result;++n===R.length&&res();};q.onerror=()=>{++n===R.length&&res();};});}catch(_){res();}})).catch(()=>{});}\n"
    "function pkBaseSave(region,b){thDB().then(db=>{if(!db)return;try{db.transaction('t','readwrite').objectStore('t').put({url:b.url,x:b.x,y:b.y,w:b.w,h:b.h},PKB_KEY+region);}catch(_){}});}\n"
    "function thSave(id,v){")

# rasterL1 可以分行段调用（地形逐行算进同一个缓冲，最后统一画树和房子），这样后台细化出来的底图和一次算完的逐像素相同
rep("function rasterL1(TR,X0,Y0,ps,w,h){const out=new Uint32Array(w*h),P1=L1PAL;",
    "function rasterL1(TR,X0,Y0,ps,w,h,pk){const out=pk?pk.out:new Uint32Array(w*h),P1=L1PAL;")
rep(" for(let j=0;j<h;j++){const wy=Y0+(j+.5)*ps;for(let i=0;i<w;i++){const wx=X0+(i+.5)*ps;const a=wx/TW1;",
    " for(let j=pk?pk.j0:0,pkE=pk?pk.j1:h;j<pkE;j++){const wy=Y0+(j+.5)*ps;for(let i=0;i<w;i++){const wx=X0+(i+.5)*ps;const a=wx/TW1;")
rep(" const vis=(q,m)=>{const sx=(q.sx-X0)/ps,sy=(q.sy-Y0)/ps;return sx>-m&&sy>-m&&sx<w+m&&sy<h+2*m;};\n const pb={d:out,w,h};",
    " if(pk&&!pk.spr)return out;\n const vis=(q,m)=>{const sx=(q.sx-X0)/ps,sy=(q.sy-Y0)/ps;return sx>-m&&sy>-m&&sx<w+m&&sy<h+2*m;};\n const pb={d:out,w,h};")

# ---------------------------------------------------------------- 1c. 地形噪声查表
# 判断“是不是陆地”时每次要算 4 个哈希；格点就那么多，算过的记下来（结果逐位相同）。
rep(" TR.land=(gx,gy)=>TR.bil(occS,gx,gy)+(vnoise(gx*1.7,gy*1.7,7)-.5)*.22>.5;",
    " const pkX0=Math.floor(cx0*1.7)-48,pkY0=Math.floor(cy0*1.7)-48,pkNx=Math.ceil(nx*1.7)+96,pkNy=Math.ceil(ny*1.7)+96,pkT=new Float64Array(pkNx*pkNy).fill(-1);\n"
    " const pkH=(xi,yi)=>{const i=xi-pkX0,j=yi-pkY0;if(i<0||j<0||i>=pkNx||j>=pkNy)return h2(xi,yi,7);const k=j*pkNx+i;let v=pkT[k];if(v<0)v=pkT[k]=h2(xi,yi,7);return v;};\n"
    " const pkVn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=pkH(xi,yi),b=pkH(xi+1,yi),c=pkH(xi,yi+1),d=pkH(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};\n"
    " TR.land=(gx,gy)=>TR.bil(occS,gx,gy)+(pkVn(gx*1.7,gy*1.7)-.5)*.22>.5;")

# ---------------------------------------------------------------- 2. 远观小模型（替身图）的后台生成
# 原来：113 张替身图一张接一张地生成（每张要把整座城镇画一遍），第一次打开地图的头一两分钟主线程被占满，
#       手指拖不动。现在：手指在屏幕上 / 刚操作完 / 地图没显示时暂停；每做一张歇同样长的时间。
rep("const THB={map:new Map(),q:[],busy:false,dbP:null,loaded:false,host:null,region:null};",
    "const THB={map:new Map(),q:[],busy:false,dbP:null,loaded:false,host:null,region:null};\n"
    "const PKA={t:-1e9,down:0};\n"
    "{const a=()=>{PKA.t=performance.now();},o={passive:!0,capture:!0};"
    "window.addEventListener('pointerdown',()=>{PKA.down=1;a();},o);"
    "for(const n of['pointerup','pointercancel'])window.addEventListener(n,()=>{PKA.down=0;a();},o);"
    "for(const n of['wheel','touchstart','touchmove','touchend','keydown'])window.addEventListener(n,a,o);"
    "window.addEventListener('pointermove',e=>{(PKA.down||'mouse'!==e.pointerType)&&a();},o);"
    "window.addEventListener('blur',()=>{PKA.down=0;});}\n"
    "/* 还要等多少毫秒才适合做后台重活（0 = 现在就可以） */\n"
    "function pkQuiet(){if(document.hidden||!vp.clientWidth)return 900;const d=performance.now()-PKA.t;if(PKA.down&&d<4000)return 400;return d<1300?1300-d+20:0;}")
rep("const go=()=>{const wait=(WS.busyUntil||0)-performance.now();if(WS.diving||wait>0){setTimeout(go,Math.max(120,wait+60));return;}\n"
    "  idle(()=>{if(WS.diving||(WS.busyUntil||0)>performance.now()){setTimeout(go,150);return;}\n"
    "   const id=THB.q.shift();if(!id||THB.map.has(id)){THB.busy=false;thPump();return;}\n"
    "   thMake(id,v=>{if(v){THB.map.set(id,v);thSave(id,v);thPlace(id);}THB.busy=false;setTimeout(thPump,30);});});};",
    "const go=()=>{const wait=(WS.busyUntil||0)-performance.now();if(WS.diving||wait>0){setTimeout(go,Math.max(120,wait+60));return;}\n"
    "  const pkQ=pkQuiet();if(pkQ>0){setTimeout(go,pkQ);return;}\n"
    "  idle(()=>{if(WS.diving||(WS.busyUntil||0)>performance.now()||pkQuiet()>0){setTimeout(go,150);return;}\n"
    "   const id=THB.q.shift();if(!id||THB.map.has(id)){THB.busy=false;thPump();return;}const pkT=performance.now();\n"
    "   thMake(id,v=>{if(v){THB.map.set(id,v);thSave(id,v);thPlace(id);}THB.busy=false;setTimeout(thPump,Math.max(60,Math.min(1500,performance.now()-pkT)));});});};")

rep(" const step=dl=>{if(tok&&tok.cancel)return;const t0=performance.now();\n  do{const hb=Math.min(4,h-j);",
    " const step=dl=>{if(tok&&tok.cancel)return;if(!(tok&&tok.urgent)&&PKA.down&&performance.now()-PKA.t<4000){setTimeout(()=>step(null),120);return;}const t0=performance.now();\n  do{const hb=Math.min(4,h-j);")

# ---------------------------------------------------------------- 3. 视图引擎（拖动 / 双指缩放）
# 原来：每个触摸事件都去量一次画布尺寸和位置（每次都逼浏览器把整张 SVG 重新排版），一帧里要排好几遍；
#       缩放时每帧把全部地名标签拆掉重建。
# 现在：尺寸和位置只在变化时量一次；标签重建的频率跟着它自己的耗时走（快设备照旧每帧，慢设备自动放慢）。
rep(" V.apply=()=>{svg.setAttribute('viewBox',`${V.vb.x} ${V.vb.y} ${V.vb.w} ${V.vb.h}`);if(svg.clientWidth&&svg.clientHeight)V.viewport={w:svg.clientWidth,h:svg.clientHeight};};\n"
    " V.k=()=>svg.clientWidth/V.vb.w;",
    " let pkW=0,pkH=0,pkR=null;const pkDrop=()=>{pkW=0;pkR=null;},pkSz=()=>{if(!pkW){pkW=svg.clientWidth;pkH=svg.clientHeight;if(!pkW||!pkH)pkW=0;return svg.clientWidth;}return pkW;},"
    "pkRect=()=>{if(!pkR){pkR=svg.getBoundingClientRect();if(!pkR.width)pkR=null;return svg.getBoundingClientRect();}return pkR;};\n"
    " try{new ResizeObserver(pkDrop).observe(svg);}catch(_){}\n"
    " {const o={passive:!0,capture:!0},f=()=>{svg.isConnected?pkDrop():(window.removeEventListener('resize',f,o),window.removeEventListener('scroll',f,o));};window.addEventListener('resize',f,o);window.addEventListener('scroll',f,o);}\n"
    " V.apply=()=>{svg.setAttribute('viewBox',`${V.vb.x} ${V.vb.y} ${V.vb.w} ${V.vb.h}`);if(pkSz()&&pkW)V.viewport={w:pkW,h:pkH};};\n"
    " V.k=()=>pkSz()/V.vb.w;")
rep(" V.fit=(pad)=>{pad=pad||{t:56,b:52,l:12,r:12};V.fitPad=pad;const W=svg.clientWidth||800,",
    " V.fit=(pad)=>{pkDrop();pad=pad||{t:56,b:52,l:12,r:12};V.fitPad=pad;const W=svg.clientWidth||800,")
rep(" V.zoomAt=(f,cx,cy)=>{V.stop();const r=svg.getBoundingClientRect();",
    " V.zoomAt=(f,cx,cy)=>{V.stop();const r=pkRect();")
rep(" let raf=0;const sched=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;onZoom&&onZoom();});};",
    " let raf=0,pkZt=0,pkZc=0;const sched=()=>{if(raf)return;raf=1;const go=()=>requestAnimationFrame(()=>{raf=0;const t=performance.now();onZoom&&onZoom();pkZt=performance.now();pkZc+=(pkZt-t-pkZc)*.4;}),"
    "w=Math.min(180,3*pkZc)-(performance.now()-pkZt);w>12?setTimeout(go,w):go();};")
rep(" svg.addEventListener('pointerdown',e=>{if(e.button>0)return;V.stop();ptrs.set(",
    " svg.addEventListener('pointerdown',e=>{if(e.button>0)return;V.stop();pkDrop();ptrs.set(")
rep(" svg.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const r=svg.getBoundingClientRect();",
    " svg.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const r=pkRect();")
rep(" V.resize=()=>{const w=svg.clientWidth,h=svg.clientHeight,old=V.viewport;",
    " V.resize=()=>{pkDrop();const w=svg.clientWidth,h=svg.clientHeight,old=V.viewport;")

# ---------------------------------------------------------------- 4. 选中地点的脉冲圈
# 这个圈的动画让整张 SVG 每秒重画 60 次（地图不动时主线程也被占掉一大半）。触屏设备上改成每秒 12 步。
rep(".fx-selring{transform-box:fill-box;transform-origin:center;animation:fxRing 1.5s ease-out infinite}",
    ".fx-selring{transform-box:fill-box;transform-origin:center;animation:fxRing 1.5s ease-out infinite}\n"
    "@media (pointer:coarse){.fx-selring{animation-timing-function:steps(18,end)}}")

# ---------------------------------------------------------------- 5. 宝可梦闲逛 / 场景小动画的节奏
# 原来：当前场景和周围场景各有各的 30 帧节拍，两边错开，结果整张 SVG 每秒被弄脏、重画 60 次（二级地图里一直如此）。
# 现在：所有场景踩同一个节拍（电脑 30 帧，触屏 20 帧）；设备掉帧时自动降到 15 / 10 帧，手指拖动时 10 帧。
rep("let ANIM=null;\nfunction startAnim(A){",
    "let ANIM=null;\n"
    "const PKG={last:-1e9,cur:-1e9,seen:-1e9,ema:16.7,lv:0,hold:0,base:(()=>{try{return matchMedia('(pointer:coarse)').matches?50:33;}catch(_){return 33;}})()};\n"
    "function pkGate(){const tl=document.timeline,f=tl&&null!=tl.currentTime?tl.currentTime:performance.now();\n"
    " if(f>=PKG.cur&&f-PKG.cur<6)return!0;\n"
    " if(f-PKG.seen>=6){const d=f-PKG.seen;PKG.seen=f;if(d<300)PKG.ema+=(d-PKG.ema)*.08;\n"
    "  if(PKG.ema>42&&PKG.lv<2){PKG.lv=2;PKG.hold=f+6000;}else if(PKG.ema>26&&PKG.lv<1){PKG.lv=1;PKG.hold=f+6000;}else if(PKG.lv&&f>PKG.hold&&PKG.ema<20){PKG.lv--;PKG.hold=f+6000;}}\n"
    " let gap=Math.max(PKG.base,2===PKG.lv?100:1===PKG.lv?66:0);if(PKA.down&&performance.now()-PKA.t<4000)gap=100;\n"
    " if(f-PKG.last<gap-3)return!1;PKG.last=PKG.cur=f;return!0;}\n"
    "function startAnim(A){")
rep("  if(document.hidden)return;const dt=Math.min(.1,(now-A.last)/1000);if(dt<1/30)return;A.last=now;\n",
    "  if(document.hidden||!pkGate())return;const dt=Math.min(.1,(now-A.last)/1000);if(dt<=0)return;A.last=now;\n")

# 二级地图：周围场景里不在屏幕上的宝可梦不用动（原来 20 多只全在每帧改位置）
rep("if(host&&host.isConnected&&(lv!==1||+host.style.opacity>0)){for(const n of host.children){const S=WS.slots.get(n.dataset.sid);if(S&&S.A)try{stepAnim(S.A,now);}catch(_){}}}}",
    "if(host&&host.isConnected&&(lv!==1||+host.style.opacity>0)){const pkW=lv!==1&&WS.w2,pkM=pkW&&(pkW.pkM||(pkW.pkM=new Map(pkW.list.map(c=>[c.id,c.a])))),pkS=WS.s;"
    "for(const n of host.children){const S=WS.slots.get(n.dataset.sid);if(!S||!S.A)continue;"
    "if(pkM){const a=pkM.get(n.dataset.sid);if(a){const px=pkW.c2[0]+(a[0]-pkW.A[0])/pkS,py=pkW.c2[1]+(a[1]-pkW.A[1])/pkS;"
    "if(Math.abs(px-(v.x+v.w/2))>v.w/2+SLOT_HW*1.15||Math.abs(py-(v.y+v.h/2))>v.h/2+SLOT_HH*2.6)continue;}}"
    "try{stepAnim(S.A,now);}catch(_){}}}}")

# ---------------------------------------------------------------- 6. 原代码里被"慢"掩盖的一个问题
# “放大到头自动进入二级地图”的判断写的是 now-(WS.wantIn||0)<450：wantIn 还没设过时，只要页面打开不到 450ms 就成立。
# 原来首帧出得慢碰不到；现在出图快了（尤其是有缓存时），会一打开就自己钻进旁边的二级地图。改成必须真的有过“想进去”的手势。
rep("if(now>WS.cool&&now-(WS.wantIn||0)<450&&!svg.classList.contains('drag')){WS.wantIn=0;",
    "if(now>WS.cool&&WS.wantIn&&now-WS.wantIn<450&&!svg.classList.contains('drag')){WS.wantIn=0;")

rep("if(now>WS.cool&&now-(WS.wantOut||0)<450){WS.wantOut=0;seamExit();return;}",
    "if(now>WS.cool&&WS.wantOut&&now-WS.wantOut<450){WS.wantOut=0;seamExit();return;}")

out = json.dumps(s, ensure_ascii=False)
lines[idx[0]] = PRE + out + ';'
open(dst, 'w', encoding='utf8').write('\n'.join(lines))
if 'html' in opts:
    open(opts['html'], 'w', encoding='utf8').write(s)
print('ok', len(js), '->', len('\n'.join(lines)))
