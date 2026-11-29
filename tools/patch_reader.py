#!/usr/bin/env python3
"""关都旅记 · 正文美化 reader.js 性能补丁（prose-r34 → prose-r35）

用法： python3 patch_reader.py <原 reader.js> <输出 reader.js>
只做精确字符串替换；任何一处对不上（说明 reader.js 已经不是 r34）就报错退出，不会写出半成品。
"""
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf8').read()
if '__PKX_PERF__' in s:
    sys.exit('这个 reader.js 已经打过性能补丁了')


def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit('补丁对不上（%d 处，应为 %d 处）：%s…' % (n, count, old[:70]))
    s = s.replace(old, new)


# ---------------------------------------------------------------- 0. 标记
rep('window.__PKX_STYLED__=1,window.__PKX_READER__="prose-v1";',
    'window.__PKX_STYLED__=1,window.__PKX_READER__="prose-v1",window.__PKX_PERF__="r35";')

# ---------------------------------------------------------------- 1. CSS
# · 酒馆里：正文背景的柔光雾带不再做 32 秒无限漂移，也不再单独占一个合成层
#   （它和整层正文一样高，漂移会让屏幕上所有美化楼层一直按 60 帧重新合成）。
# · 非当前楼层（pkx-dormant）：待机循环动画暂停；一次性的登场动画不受影响。
CSS = ('/* perf-r35 */'
       '.pkx-st .story::before{animation:none;will-change:auto}'
       '.story.pkx-dormant .enter-sprite.is-bobbing,.story.pkx-dormant .legend-sprite.legend-hover,'
       '.story.pkx-dormant .enter-arena::after{animation-play-state:paused}')
assert "'" not in CSS and '\\' not in CSS
rep("',(document.head||document.documentElement).appendChild(A);var a=document.getElementById(\"pkx-root\")",
    CSS + "',(document.head||document.documentElement).appendChild(A);var a=document.getElementById(\"pkx-root\")")

# ---------------------------------------------------------------- 2. 天气覆盖层
# 原来：每一拍把视口从上到下的每一条（164 行一条，手机竖屏 5~6 条）全部重画，晴天也整张清空再上传。
# 现在：按时间预算轮流重画（预算内画得完就全画，和原来一样；画不完的留到下一拍），没东西可画时不碰画布。
OLD_OV = ('render:function(A,t){if(B){g=t?Math.min(1,g+A/.8):Math.max(0,g-A/.5),r.fill(0);for(const a of l)a.w=a.out?Math.max(0,(null==a.w?1:a.w)-A/1.4):Math.min(1,(null==a.w?1:a.w)+A/1.4);'
          'if(l=l.filter(A=>!(A.out&&A.w<=0)),g>0)for(const t of l){if(t.inst.update(A),t.w<=0)continue;n.clearFrame(Q),t.inst.draw(Q,"front");const e=164*t.k-6,o=Q.color,B=t.spec.ov*g*t.w;'
          'for(let A=0;A<164;A++){const t=A+e;if(!(t<0||t>=E))for(let e=0;e<a;e++){const n=o[A*a+e];if(!n)continue;const Q=Math.min(255,(n>>>24)*B|0);Q<6||(r[t*a+e]=(Q<<24|16777215&n)>>>0)}}}o.putImageData(B,0,0)}}}},')
NEW_OV = ('setBudget:function(A){pkBud=A>0?A:6},'
          'render:function(A,t){if(B){g=t?Math.min(1,g+A/.8):Math.max(0,g-A/.5);'
          'for(const a of l)a.w=a.out?Math.max(0,(null==a.w?1:a.w)-A/1.4):Math.min(1,(null==a.w?1:a.w)+A/1.4),g>0&&(a.pd=Math.min(.6,(a.pd||0)+A));'
          'if(l=l.filter(A=>!(A.out&&A.w<=0)),!(g>0&&l.length)){pkInk&&(pkInk=0,r.fill(0),o.putImageData(B,0,0));return}'
          'const pkN=Math.ceil(E/164)+1,pkT=performance.now();let pkD=0;'
          'for(;pkD<pkN;pkD++){if(pkD&&performance.now()-pkT>(pkNew>0?3*pkBud:pkBud))break;pkNew>0&&pkNew--;const pkK=(pkCur+pkD)%pkN,pkY0=Math.max(0,164*pkK-6),pkY1=Math.min(E,164*pkK+158);pkY1>pkY0&&r.fill(0,pkY0*a,pkY1*a);'
          'for(const t of l){if(t.k!==pkK)continue;if(t.inst.update(t.pd||0),t.pd=0,t.w<=0)continue;n.clearFrame(Q),t.inst.draw(Q,"front");const e=164*t.k-6,o=Q.color,B=t.spec.ov*g*t.w;'
          'for(let A=0;A<164;A++){const t=A+e;if(!(t<0||t>=E))for(let e=0;e<a;e++){const n=o[A*a+e];if(!n)continue;const Q=Math.min(255,(n>>>24)*B|0);Q<6||(r[t*a+e]=(Q<<24|16777215&n)>>>0)}}}}'
          'pkCur=(pkCur+pkD)%pkN,pkInk=1,o.putImageData(B,0,0)}}}},')
rep(OLD_OV, NEW_OV)
rep('createOverlay:function(e){const n=A.PixelFx,o=e.getContext("2d");let B,r,Q,E=t,l=[],f=null;',
    'createOverlay:function(e){const n=A.PixelFx,o=e.getContext("2d");let B,r,Q,E=t,l=[],f=null,pkBud=6,pkCur=0,pkInk=1,pkNew=9;')
# 画布尺寸变了：新的 ImageData 是全透明的，但画布本身也被清空了，状态一致，从第 0 条重新轮起
rep('B=o.createImageData(a,E),r=new Uint32Array(B.data.buffer),Q=n.createFrame(a,180),f&&s(f))},',
    'B=o.createImageData(a,E),r=new Uint32Array(B.data.buffer),Q=n.createFrame(a,180),pkCur=0,pkInk=0,pkNew=9,f&&s(f))},')

# ---------------------------------------------------------------- 3. 主循环
# 原来：requestAnimationFrame 每帧都回调（60 次/秒），攒够 50ms 才真正画一拍。
# 现在：定时器 + 一次 rAF，按“这一拍实际花了多久”自动拉开间隔（主线程占用压在 1/5 左右）；
#       酒馆正在滚动 / 正在打字 / 正在生成回复时，把节奏放慢、把预算让给酒馆。
OLD_LOOP = ('__pkP.on=!0,requestAnimationFrame(__pkP.loop=function t(e){if(!ta||document.hidden||!__pkP.pri)return void(__pkP.on=!1);requestAnimationFrame(t);'
            'const n=Math.min(.12,(e-ea)/1e3);if(ea=e,na+=n,na<.05)return;const o=na;if(na=0,__pkSync(),')
NEW_LOOP = '__pkGov(function(o){if(__pkSync(),'
rep(OLD_LOOP, NEW_LOOP)

GOV = (
    # 0=空闲 1=用户在打字 / 酒馆在生成 2=酒馆聊天区在滚动
    'function __pkBusy(){const n=Date.now();if(n-__pkP.ls<200)return 2;if(n-(__pkP.lk||0)<700)return 1;'
    'if(n-(__pkP.gc||0)>400){__pkP.gc=n;try{__pkP.gen=!(!A||"true"!==A.doc.body.dataset.generating)}catch(e){__pkP.gen=!1}}return __pkP.gen?1:0}\n'
    'function __pkGov(body){const G=__pkP.g={c:0,gap:50,n:0,b:0};__pkP.on=!0;requestAnimationFrame(__pkP.loop=function f(e){'
    'if(!ta||document.hidden||!__pkP.pri)return void(__pkP.on=!1);'
    'const b=__pkBusy(),gap=Math.max(2===b?130:1===b?110:50,Math.min(220,5*(G.c+(window.__pkxMv||0))));G.gap=window.__pkxGap=gap;G.b=b;'
    'setTimeout(function(){requestAnimationFrame(f)},Math.max(0,gap-10));'
    'const dt=Math.min(.24,Math.max(.001,(e-ea)/1e3));ea=e;'
    'try{tA.setBudget(b?3:6)}catch(e){}'
    'const t0=performance.now();body(dt);const c=Math.min(60,performance.now()-t0);G.c+=(c-G.c)*(c>G.c?.5:.2);G.n++})}\n'
)
rep('function __pkWake(){', GOV + 'function __pkWake(){')

# ---------------------------------------------------------------- 4. 滚动时的贴合 + 打字感知
# 当前楼层的天气层 / 天色层原来只在主循环里（20 次/秒）贴回可视区，滚动时会一顿一顿地追；
# 现在每个滚动帧贴一次（只是几次取位置 + 改 transform，不重画）。
OLD_SC = 'n=()=>{A.fe.isConnected?(__pkP.ls=Date.now(),__pkWake(),clearTimeout(__pkP.st),__pkP.st=setTimeout(__pkWake,180),GA()):o()},o=()=>{try{a.removeEventListener("scroll",n,{capture:!0}),t.removeEventListener("resize",e)}catch(A){}};a.addEventListener("scroll",n,{passive:!0,capture:!0}),'
NEW_SC = ('pkKey=()=>{__pkP.lk=Date.now()},'
          'n=()=>{A.fe.isConnected?(__pkP.ls=Date.now(),__pkWake(),__pkP.pri&&ta&&!__pkP.sq&&(__pkP.sq=requestAnimationFrame(()=>{__pkP.sq=0;try{__pkSync()}catch(A){}})),clearTimeout(__pkP.st),__pkP.st=setTimeout(__pkWake,180),GA()):o()},'
          'o=()=>{try{a.removeEventListener("scroll",n,{capture:!0}),a.removeEventListener("keydown",pkKey,{capture:!0}),t.removeEventListener("resize",e)}catch(A){}};a.addEventListener("scroll",n,{passive:!0,capture:!0}),a.addEventListener("keydown",pkKey,{passive:!0,capture:!0}),')
rep(OLD_SC, NEW_SC)

# ---------------------------------------------------------------- 5. 招式面板的待机循环
# 招式演完后，面板里两只宝可梦的待机动画原来靠 requestAnimationFrame 每帧回调（60 次/秒，
# 不在屏幕上、不是当前楼层时也一直空转）。改成定时器节奏，非当前楼层 / 看不见时每半秒才看一眼。
rep('const o=n=>{A!==q||M||(e+=Math.min(.2,(n-t)/1e3),t=n,e>=.05&&(!1!==a._mvVis&&!1!==a.isConnected&&J(0,e),e=0),!1!==a.isConnected&&(N=requestAnimationFrame(o)))};N=requestAnimationFrame(o)',
    'const o=n=>{if(A!==q||M)return;const pkL=!1!==a._mvVis&&!1!==a.isConnected&&!1!==window.__pkxLive&&!document.hidden;'
    'if(pkL){const pkT=performance.now();J(0,Math.min(.2,Math.max(0,(n-t)/1e3)));const pkC=performance.now()-pkT,pkM=window.__pkxMv||0;window.__pkxMv=pkM+(pkC-pkM)*.2}else window.__pkxMv=0;t=n,!1!==a.isConnected&&setTimeout(()=>{A!==q||M||(N=requestAnimationFrame(o))},pkL?Math.max(40,(window.__pkxGap||50)-10):500)};N=requestAnimationFrame(o)')
rep('p!==__pkP.pri&&(__pkP.pri=p,$.classList.toggle("pkx-dormant",!p),p&&GA());',
    'p!==__pkP.pri&&(__pkP.pri=p,window.__pkxLive=p,$.classList.toggle("pkx-dormant",!p),p&&GA());')

# ---------------------------------------------------------------- 6. 噪声贴图（雾 / 云 / 极光等天气第一次出现时的卡顿）
# 原来每个像素、每个倍频要算 6 次哈希（带展开参数的函数调用）；格点其实只有几十个，
# 先把格点值算好再插值，结果逐位相同，速度快一个数量级。
rep('l=(a,t)=>w(E(a,n),E(t,o),A,n);for(let A=0;A<t;A++)for(let n=0;n<a;n++){let Q=n/e,E=A/t*o,f=Math.floor(Q),s=Math.floor(E),g=Q-f,c=E-s,i=g*g*(3-2*g),M=c*c*(3-2*c),h=l(f,s)+(l(f+1,s)-l(f,s))*i,w=l(f,s+1)+(l(f+1,s+1)-l(f,s+1))*i;B[A*a+n]+=(h+(w-h)*M)*r}Q+=r,r*=.5}',
    'pkW=n+2,pkG=new Float64Array(pkW*(o+2));for(let t=0;t<o+2;t++)for(let a=0;a<pkW;a++)pkG[t*pkW+a]=w(E(a,n),E(t,o),A,n);'
    'for(let A=0;A<t;A++){let E=A/t*o,s=Math.floor(E),c=E-s,M=c*c*(3-2*c),pk0=s*pkW,pk1=pk0+pkW;'
    'for(let n=0;n<a;n++){let Q=n/e,f=Math.floor(Q),g=Q-f,i=g*g*(3-2*g),pkA=pkG[pk0+f],pkB=pkG[pk1+f],h=pkA+(pkG[pk0+f+1]-pkA)*i,w=pkB+(pkG[pk1+f+1]-pkB)*i;B[A*a+n]+=(h+(w-h)*M)*r}}Q+=r,r*=.5}')

# ---------------------------------------------------------------- 7. 重的天气：场景和天气层隔拍轮流画
# 雾 / 暴雨这类一拍要画 20ms 以上的天气，原来场景 + 天气层挤在同一拍里，滚动时每拍都卡一下。
# 一拍超过 16ms 时改成“这一拍画场景、下一拍画天气层”，每拍的阻塞时间减半；轻的天气不变。
rep('__pkStage(o),wA=!1,A||ba(),ma(),__pkCol(o),function(){const A=_.getBoundingClientRect()',
    '(__pkP.sa=(__pkP.sa||0)+o,(!__pkP.g.h||1&__pkP.g.n||wA)&&(__pkStage(Math.min(.3,__pkP.sa)),__pkP.sa=0)),wA=!1,A||ba(),ma(),__pkCol(o),function(){const A=_.getBoundingClientRect()')
rep('tA.render(o,"on"===eA),$.classList.toggle("pkx-flash",!!aA.flash())})',
    '(__pkP.oa=(__pkP.oa||0)+o,__pkP.g.h&&1&__pkP.g.n||(tA.render(Math.min(.3,__pkP.oa),"on"===eA),__pkP.oa=0)),$.classList.toggle("pkx-flash",!!aA.flash())})')
rep('const t0=performance.now();body(dt);const c=Math.min(60,performance.now()-t0);G.c+=(c-G.c)*(c>G.c?.5:.2);G.n++})}',
    'const t0=performance.now();body(dt);const c=Math.min(60,performance.now()-t0);G.c+=(c-G.c)*(c>G.c?.5:.2);G.h?G.c<5&&(G.h=0):G.c>16&&(G.h=1);G.n++})}')

# ---------------------------------------------------------------- 8. 传说宝可梦登场卡的氛围动画
# 原来只要卡片在屏幕上就每帧（60 次/秒）重画；改成约 30 次/秒，非当前楼层 / 标签页在后台时约 8 次/秒。
rep('function yA(A){if(f=0,!i)return;if(!e._visible)return void(c=0);const a=c?Math.min(.05,(A-c)/1e3):1/60;c=A,xA(a),mA(),M.quake&&(M.quake=!1,e.classList.remove("is-quake"),e.offsetWidth,e.classList.add("is-quake")),f=requestAnimationFrame(yA)}',
    'function yA(A){if(f=0,!i)return;if(!e._visible)return void(c=0);const pkL=!1!==window.__pkxLive&&!document.hidden,a=c?Math.min(pkL?.05:.12,(A-c)/1e3):1/60;c=A,xA(a),mA(),M.quake&&(M.quake=!1,e.classList.remove("is-quake"),e.offsetWidth,e.classList.add("is-quake")),f=-1,yA.t=setTimeout(()=>{f=i?requestAnimationFrame(yA):0},pkL?24:110)}')
rep('stop(){i=!1,f&&cancelAnimationFrame(f),f=0,l=[],M={},j=[],IA=null,',
    'stop(){i=!1,f&&cancelAnimationFrame(f),clearTimeout(yA.t),f=0,l=[],M={},j=[],IA=null,')

open(dst, 'w', encoding='utf8').write(s)
print('ok', len(s))
