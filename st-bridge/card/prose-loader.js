(function () {
  var VER = 'prose-r37-visible-v6';
  var DEF = 'https://hongshengh4-cmd.github.io/pokemon-battle-new/';
  var base = '', bundled = '';
  (function () {
    var w = window;
    for (var i = 0; i < 9 && w; i++) {
      try { if (!bundled && typeof w.__KANTO_PROSE_R37_c51eead78c2e==='string') bundled=w.__KANTO_PROSE_R37_c51eead78c2e; if (!base && w.PKM_APP_BASE_URL) base = String(w.PKM_APP_BASE_URL); if (w.PKX_PROSE_VER) VER = String(w.PKX_PROSE_VER); } catch (e) {}
      try { if (w === w.parent) break; w = w.parent; } catch (e) { break; }
    }
  })();
  if (!/^https?:\/\//.test(base)) base = DEF;
  base = base.replace(/\/?$/, '/');
  window.PKX_BASE = base;
  var shown = false;
  // 模块下载完成前先显示纯文字，避免空白；加载成功后整块替换
  function plain(tipText) {
    var root = document.getElementById('pkx-root');
    var raw = document.getElementById('pkx-raw').textContent.replace(/<\/?pkm_[a-z]+\b[^>]*>/gi, '').replace(/\n{3,}/g, '\n\n').replace(/^\s+|\s+$/g, '');
    root.innerHTML = '';
    if (tipText) { var tip = document.createElement('div'); tip.className = 'pkx-fail'; tip.textContent = tipText; root.appendChild(tip); }
    var pre = document.createElement('div'); pre.id = 'pkx-fallback'; pre.textContent = raw;
    root.appendChild(pre);
  }
  function fail(msg) {
    if (shown) return; shown = true;
    plain('正文美化模块没有加载成功（' + msg + '），先按纯文字显示。请检查网络连接后刷新页面。');
  }
  plain('');
  window.__pkxFail = fail;
  var url=base+'st-bridge/card/reader.js?h=f421bc7ddc&v='+encodeURIComponent(VER);
  function external(){
    var tag=document.createElement('script');
    tag.src=url;
    tag.onerror=function(){fail('网络或路径错误');};
    tag.onload=function(){if(!window.__PKX_READER__&&!window.__PKX_GATE__)fail('脚本内容不对');};
    document.body.appendChild(tag);
  }
  function prepare(text){
    if(text.includes('r37-visible-v6'))return text;
    var fixes=[["window.__PKX_PERF__=\"r37\"","window.__PKX_PERF__=\"r37-visible-v6\""],["林|山谷|山|洞窟|洞穴|山洞|洞|遗迹|神殿|湖|塔|大会","林|山谷|山|(?:洞窟|洞穴|山洞|洞)营地|洞窟|洞穴|山洞|洞|遗迹|神殿|湖|塔|大会"],["const Q=r[1].replace(/^(那座|这座|那片|这片|那个|这个|一座|一片|附近的|前方的|对面的|远处的)/","const Q=r[1].replace(/^(?:(?:你们|我们|他们|大家)(?:所在的|的)?)?(这处|那处|那座|这座|那片|这片|那个|这个|一座|一片|附近的|前方的|对面的|远处的)/"],["nA.segs=[],nA.track.forEach((A,a)=>{const t=nA.segs[nA.segs.length-1];t&&t.w===A?t.to=a:nA.segs.push({w:A,from:a,to:a}),a>0&&A!==nA.track[a-1]&&(n[a].dataset.wxChange=`\u0024{dA(A,(nA.ptrack[a]||{}).place).icon} 天气转为「\u0024{dA(A,(nA.ptrack[a]||{}).place).cn}」`)}),","nA.segs=[];\nnA.track.forEach((weather,index)=>{\n const place=nA.ptrack[index]?.place||nA.place;\n const label=dA(weather,place)||W.WX.clear;\n const last=nA.segs[nA.segs.length-1];\n if(last&&last.label.cn===label.cn){last.to=index;return;}\n nA.segs.push({w:weather,from:index,to:index,label});\n if(index>0&&weather!==nA.track[index-1]&&place===(nA.ptrack[index-1]?.place||nA.place))n[index].dataset.wxChange=label.icon+' 天气转为「'+label.cn+'」';\n});"],["t.innerHTML=`\u0024{dA(A.w).icon} \u0024{dA(A.w).cn}`","t.textContent=A.label.icon+\" \"+A.label.cn"],["e.segs.map(A=>dA(A.w).cn).join(\"→\")","e.segs.map(segment=>segment.label.cn).join(\"→\")"],["o.segs.map(A=>dA(A.w).cn).join(\"→\")","o.segs.map(segment=>segment.label.cn).join(\"→\")"],["n=A.weather+A.time;e.innerHTML=","n=t.cn+\"|\"+V[A.time];e.innerHTML="],["document.querySelectorAll(\"#pkx-track span\")","document.querySelectorAll(\"#pkx-track span:not(.pl)\")"],["a>0&&A!==nA.ttrack[a-1]","a>0&&V[A]!==V[nA.ttrack[a-1]]"],["if(r.length&&!A.changed||r.push({loc:B(A),from:a}),a>0&&A.changed){","const display=String(B(A)||A.loc||'').trim();\n const key=display.replace(/\\s+/g,'').replace(/^(?:你们|我们|他们|大家)(?:的|所在的)?(?:这处|那处|这座|那座|这个|那个)?/,'').replace(/^(?:这处|那处|这座|那座|这个|那个)/,'');\n if(!display||r.length&&(!A.changed||r[r.length-1].key===key))return;\n r.push({loc:display,key,from:a});\n if(a>0&&A.changed){"],["nA.jumps.forEach((A,a)=>{const t=A.region?","nA.visibleMoves=r.length>1;nA.jumps.forEach((A,a)=>{const t=A.region?"],["const A=(nA.ptrack||[]).some(A=>A.changed)||nA.jumps&&nA.jumps.size>0;","const A=nA.visibleMoves||nA.jumps&&nA.jumps.size>0;"],["E.innerHTML=`\u0024{l}\u003csmall>\u0024{f?f+\" · \":\"\"}\u0024{V[nA.time]}\u003c/small>`,","E.textContent=l,E.append(Object.assign(document.createElement(\"small\"),{textContent:(f?f+\" · \":\"\")+V[nA.time]})),"],["a.innerHTML=`\u003cb>📍 \u0024{kA(t)}\u003c/b>`,","a.replaceChildren(Object.assign(document.createElement(\"b\"),{textContent:\"📍 \"+kA(t)})),"]];
    for(const [before,after] of fixes){
      var at=text.indexOf(before);
      if(at<0||text.indexOf(before,at+before.length)>=0)throw Error('正文版本不匹配');
      text=text.slice(0,at)+after+text.slice(at+before.length);
    }
    return text;
  }
  function install(text){
    var originalOverlay="createOverlay:function(e){const n=A.PixelFx,o=e.getContext(\"2d\");let B,r,Q,E=t,l=[],f=null,pkBud=6,pkCur=0,pkInk=1,pkNew=9;function s(A){l=[];const a=Uo(A).filter(A=>A.ov>0),t=Math.ceil(E/164)+1;for(const A of a)for(let a=0;a\u003ct;a++){const t=n.FX[A.id],e=n.createFx(t,Object.assign({x:t.meta.origin[0],y:t.meta.origin[1]},Go(A.o||{}),{seed:(t.meta.options.seed||1)+17*(a+1)}));e.update(.7*a+.3),l.push({spec:A,inst:e,k:a})}}let g=0;return{resize:function(A,t){const l=Math.max(90,Math.min(900,Math.round(a*t/Math.max(1,A))));l===E&&B||(E=l,e.width=a,e.height=E,B=o.createImageData(a,E),r=new Uint32Array(B.data.buffer),Q=n.createFrame(a,180),pkCur=0,pkInk=0,pkNew=9,f&&s(f))},setEnv:function(A){const a=A.place+\"|\"+A.time+\"|\"+A.weather;if(f&&f.key===a)return;const t=!!f;if(f=Object.assign({},A,{key:a}),!B)return;const e=l.filter(A=>(null==A.w?1:A.w)>.02);e.forEach(A=>{A.out=!0,null==A.w&&(A.w=1)}),s(f),l.forEach(A=>{A.w=t?0:1}),l=e.concat(l)},setBudget:function(A){pkBud=A>0?A:6},render:function(A,t){if(B){g=t?Math.min(1,g+A/.8):Math.max(0,g-A/.5);for(const a of l)a.w=a.out?Math.max(0,(null==a.w?1:a.w)-A/1.4):Math.min(1,(null==a.w?1:a.w)+A/1.4),g>0&&(a.pd=Math.min(.6,(a.pd||0)+A));if(l=l.filter(A=>!(A.out&&A.w\u003c=0)),!(g>0&&l.length)){pkInk&&(pkInk=0,r.fill(0),o.putImageData(B,0,0));return}const pkN=Math.ceil(E/164)+1,pkT=performance.now();let pkD=0;for(;pkD\u003cpkN;pkD++){if(pkD&&performance.now()-pkT>(pkNew>0?3*pkBud:pkBud))break;pkNew>0&&pkNew--;const pkK=(pkCur+pkD)%pkN,pkY0=Math.max(0,164*pkK-6),pkY1=Math.min(E,164*pkK+158);pkY1>pkY0&&r.fill(0,pkY0*a,pkY1*a);for(const t of l){if(t.k!==pkK)continue;if(t.inst.update(t.pd||0),t.pd=0,t.w\u003c=0)continue;n.clearFrame(Q),t.inst.draw(Q,\"front\");const e=164*t.k-6,o=Q.color,B=t.spec.ov*g*t.w;for(let A=0;A\u003c164;A++){const t=A+e;if(!(t\u003c0||t>=E))for(let e=0;e\u003ca;e++){const n=o[A*a+e];if(!n)continue;const Q=Math.min(255,(n>>>24)*B|0);Q\u003c6||(r[t*a+e]=(Q\u003c\u003c24|16777215&n)>>>0)}}}}pkCur=(pkCur+pkD)%pkN,pkInk=1,o.putImageData(B,0,0)}}}}";
    var changes=[];
    function include(pairs){
      var found=[];
      for(const pair of pairs){
        var at=text.indexOf(pair[0]);
        if(at<0)return false;
        found.push([at,at+pair[0].length,pair[1]]);
      }
      changes.push(...found);return true;
    }
    if(window.KantoInk?.pageWeather){
      var nativeOverlay=originalOverlay.slice('createOverlay:'.length).replace('const a=Uo(A).filter(A=>A.ov>0)','const a=window.KantoInk.softWeather(A.weather)?[]:Uo(A).filter(A=>A.ov>0)');
      // 天气层原来由 158 行一条的贴图硬拼，第一道拼缝正好压在页眉和正文之间。
      // 改为 128 行一条，相邻两条用 36 行交叉淡化，拼缝消失，雨雪也不会在半空被截断。
      nativeOverlay=(function(code){
        var steps=[
          ['Math.ceil(E/164)+1;for(const A of a)','Math.ceil(E/128)+1;for(const A of a)'],
          ['const pkN=Math.ceil(E/164)+1,','const pkN=Math.ceil(E/128)+1,'],
          ['let B,r,Q,E=t,','let jrS=new Uint32Array(a*180),jrTail=[],B,r,Q,E=t,'],
          ['pkY0=Math.max(0,164*pkK-6),pkY1=Math.min(E,164*pkK+158);pkY1>pkY0&&r.fill(0,pkY0*a,pkY1*a);','pkY0=Math.max(0,128*pkK-6),pkY1=Math.min(E,128*pkK+122);jrS.fill(0);let jrAny=0;'],
          ['const e=164*t.k-6,o=Q.color,B=t.spec.ov*g*t.w;for(let A=0;A\u003c164;A++){const t=A+e;if(!(t\u003c0||t>=E))for(let e=0;e\u003ca;e++){const n=o[A*a+e];if(!n)continue;const Q=Math.min(255,(n>>>24)*B|0);Q\u003c6||(r[t*a+e]=(Q\u003c\u003c24|16777215&n)>>>0)}}}',
           'const o=Q.color,B=t.spec.ov*g*t.w;jrAny=1;for(let p=0,n=a*180;p\u003cn;p++){const c=o[p];if(!c)continue;const v=Math.min(255,(c>>>24)*B|0);v\u003c6||(jrS[p]=(v\u003c\u003c24|16777215&c)>>>0)}}'+
           'const jrUp=pkK?jrTail[pkK-1]:null;for(let y=pkY0;y\u003cpkY1;y++){const row=y-(128*pkK-6),to=y*a,at=row*a;if(!jrUp||row>=36){r.set(jrS.subarray(at,at+a),to);continue}const u=(row+.5)/36,w=u*u*(3-2*u);for(let x=0;x\u003ca;x++){const p=jrUp[at+x],q=jrS[at+x];if(!p&&!q){r[to+x]=0;continue}const m=(p>>>24)*(1-w),k=(q>>>24)*w,s=m+k;if(s\u003c1.5){r[to+x]=0;continue}const z=k/s,i=1-z;r[to+x]=(Math.round(s)\u003c\u003c24|Math.round((p>>>16&255)*i+(q>>>16&255)*z)\u003c\u003c16|Math.round((p>>>8&255)*i+(q>>>8&255)*z)\u003c\u003c8|Math.round((p&255)*i+(q&255)*z))>>>0}}'+
           'jrTail[pkK]=jrAny?jrS.slice(128*a,164*a):null;']
        ];
        var next=code;
        for(const [from,to] of steps){
          if(next.split(from).length!==2)return code;
          next=next.split(from).join(to);
        }
        return next;
      })(nativeOverlay);
      include([[originalOverlay,'createOverlay:function(c){const engine=('+nativeOverlay+')(c);return window.KantoInk.pageWeather(c,engine)}']]);
    }
    var phaseUpdates=[["if(!a)return null;const t=+a[1];return t>=5&&t\u003c9?","if(!a)return window.KantoInk.periodCue(A,aB)?.t||null;const t=+a[1];return t>=5&&t\u003c9?"],["MA=0,hA=\"\",QA=-1,sA=e+\"|\"+nA.time,FA(),nA}","MA=Math.max(0,Math.min(MA,n.length-1)),hA=\"\",QA=-1,sA=e+\"|\"+nA.time,FA(),nA}"],["\"day\"===a(\"pkx-theme\")&&t(\"btn-theme\").click();",""],["t(\"btn-theme\").addEventListener(\"click\",()=>a(\"pkx-theme\",\u0024.classList.contains(\"theme-day\")?\"day\":\"night\")),",""],["const n=aB(A);return n&&n.t!==t&&(\u0024o[n.t]>\u0024o[t]||n.newDay)?((n.newDay||\u0024o[n.t]\u003c\u0024o[t])&&e.add(a),t=n.t)","const n=window.KantoInk.periodCue(A,aB);return n&&n.t!==t&&(\u0024o[n.t]>\u0024o[t]||n.newDay||n.explicit)?(n.newDay&&e.add(a),t=n.t)"],["function YA(A,a){const t={};","function journalLine(el){return el.matches(\".action-block,.dialogue,.tw-thought,.tw-letter,.tw-offscreen\")?\"\":el.textContent}function YA(A,a){const t={};"],["nA.ttrack=W.timeTrack(n.map(A=>A.textContent),nA.time)","nA.ttrack=W.timeTrack(n.map(journalLine),nA.time)"],["const t=W.timeTrack(a,A.prevTime);","const t=W.timeTrack(n.map(journalLine),A.prevTime);"],["(A,n.map(A=>A.textContent)),n.forEach(A=>{delete A.dataset.wxChange})","(A,n.map(A=>A.textContent)),nA.time=nA.ttrack[0]||nA.time,n.forEach(A=>{delete A.dataset.wxChange})"]];
    var cursorUpdates=[["wxState:()=>nA,parse:","wxState:()=>nA,wxCursor:()=>MA,wxRecheck:GA,wxBusy:__pkBusy,parse:"],["let B=0;for(let a=0;a\u003cA.length&&A[a].getBoundingClientRect().top\u003co;a++)B=a;if(B!==MA){MA=B,FA();","let B=window.KantoReading?.paragraphAt?.(A,o,MA);if(B==null){B=0;for(let a=0;a\u003cA.length&&A[a].getBoundingClientRect().top\u003co;a++)B=a}B=window.KantoReading?.cursor?.(B,o)??B;if(B!==MA){const old=MA;MA=B;if(window.KantoReading?.sameScene?.(old,B)){QA=MA;wA=!0;return}FA();"]];
    var fallbackMode=!window.KantoInk?.periodCue||!include(phaseUpdates);
    if(!include(cursorUpdates)&&text.includes('let MA=0,hA=')){
      include([['wxState:()=>nA,parse:','wxState:()=>nA,wxCursor:()=>MA,wxRecheck:GA,parse:'],['if(B!==MA){MA=B,FA();','B=window.KantoReading?.cursor?.(B,o)??B;if(B!==MA){MA=B,FA();']]);
    }
    include([["function Io(A,e){const n=u[A];","let jrSoon=null;function jrInk(A){return (A=>{const a=new Map;return t=>{let n=a.get(t);return void 0===n&&(n=s(e(t),O.has(A.place)?{time:\"night\"===A.time?\"morning\":\"day\",weather:\"clear\"}:A),a.set(t,n)),n}})(A)}function Io(A,e){const n=u[A];"],["if(h\u003c0){for(let A=0;A\u003ct;A++)","if(h\u003c0){if(B.jrLater)return;for(let A=0;A\u003ct;A++)"],["r.set(po(E),p),r.size>4","if(B.jrLater){jrSoon={key:po(E),scene:n,p};return}r.set(po(E),p),r.size>4"],["Q.T0=r,r&&(Q.T=A=>{const a=r(A);","A.jrOwner=Q,Q.T0=r,r&&(Q.T=A=>{const a=r(A);"],["n.still=function(B,Q,E){if(Kn)return o.call(n,B,Q,E);const l=new Uint32Array(a*t)","n.jrWarm=function(E){const key=po(E);if(Kn||r.has(key)||jrSoon?.key===key)return;const job=Object.assign({},E,{key});n.still({jrLater:true},jrInk(job),job)};n.still=function(B,Q,E){if(Kn)return o.call(n,B,Q,E);const jk=po(E);let held=r.get(jk);if(!held&&B.jrSurface&&jrSoon&&jrSoon.scene===n&&jrSoon.key===jk){held=jrSoon.p;jrSoon=null;r.set(jk,held);if(r.size>4)r.delete(r.keys().next().value)}if(held&&held.jrMask&&B.jrSurface){B.jrSurface(held.out,held.jrMask);return}const l=new Uint32Array(a*t)"],["const p={base:l,out:C,fg:i,bands:d,glow:D(E)?Pn(l,i):null};","const p={base:l,out:C,jrMask:I,fg:i,bands:d,glow:D(E)?Pn(l,i):null};"],["for(let A=0;A\u003ct;A++)for(let t=0;t\u003ca;t++){const e=A*a+t;B.sky=!!I[e],B.px(t,A,C[e])}B.sky=!1},n.anim=","if(B.jrSurface){B.jrSurface(C,I);return}for(let A=0;A\u003ct;A++)for(let t=0;t\u003ca;t++){const e=A*a+t;B.sky=!!I[e],B.px(t,A,C[e])}B.sky=!1},n.anim="],["function c(A,e){const r={sky:!1,px(n,o,B){","function c(A,e){const r={sky:!1,jrSurface(src,mask){for(let p=0;p\u003csrc.length;p++){const v=src[p];if(v){A[p]=v;if(e)e[p]=mask[p]?1:0}}r.sky=false},jrSky(y,lo,hi,f){if(y\u003c0||y>=t)return;const start=y*a,end=start+a,k0=f>E(0,y)?hi:lo,k1=f>E(1,y)?hi:lo,k2=f>E(2,y)?hi:lo,k3=f>E(3,y)?hi:lo;if(k0===k1&&k0===k2&&k0===k3)A.fill(k0,start,end);else for(let p=start;p\u003cend;p+=4){A[p]=k0;A[p+1]=k1;A[p+2]=k2;A[p+3]=k3}if(e)e.fill(r.sky?1:0,start,end);if(r.jrOwner)r.jrOwner.own.fill(0,start,end)},px(n,o,B){"],["for(let e=0;e\u003ca;e++){const a=g>E(e,t)?Math.min(1,s+1/f):s,o=r(Q[B],Q[B+1],a);A.px(e,t,n(o[0],o[1],o[2]))}","const q0=r(Q[B],Q[B+1],s),q1=r(Q[B],Q[B+1],Math.min(1,s+1/f)),lo=n(q0[0],q0[1],q0[2]),hi=n(q1[0],q1[1],q1[2]);if(A.jrSky)A.jrSky(t,lo,hi,g);else for(let e=0;e\u003ca;e++)A.px(e,t,g>E(e,t)?hi:lo)"],["for(const A of __pkP.vars)A.style.setProperty(\"--pkx-top\",B+\"px\"),A.style.setProperty(\"--pkx-vph\",n+\"px\");","for(const A of __pkP.vars){if(A.id===\"pkx-pip\"||A.id===\"pkx-cue\")A.style.setProperty(\"--pkx-top\",B+\"px\");if(Q)A.style.setProperty(\"--pkx-vph\",n+\"px\")}"]]);
    // Match only the move renderer, shared by the embedded reader and the compatible site fallback.
    (function installJourneyMoves(){
      const begin=text.indexOf('createStage:function(a,t){const n=a.getContext("2d");let o=320');
      if(begin<0)return;
      const end=text.indexOf('function j(A,a,t={})',begin);
      if(end<begin||end-begin>48000)return;
      const source=text.slice(begin,end), parts=[];
      for(const [oldPart,newPart] of [["function C(){const t=a.getBoundingClientRect(),e=t.width||640,f=t.height||220,s=Math.max(c.user?c.user.h:0,c.target?c.target.h:0);B=Math.max(120,Math.min(150,s+40)),o=Math.max(220,Math.min(640,Math.round(B*e/f))),a.width=o,a.height=B,r=B-14,Q=A.createFrame(o,B)","let jrEdge=0,jrSeed=0;\nfunction C(){\n const box=a.getBoundingClientRect(),vw=box.width||640,vh=box.height||220;\n c=window.KantoDuel.ref(c);\n B=Math.max(120,Math.min(150,Math.max(c.user?.h||0,c.target?.h||0)+40));\n if(a.closest('#prose-flow .jr-duel')){\n  const track=window.KantoDuel.size(c,vw,vh,B);\n  jrEdge=window.KantoDuel.apply(c,a,track,vw);\n  o=track.x;B=track.y;r=track.floor\n }else{\n  jrEdge=0;o=Math.max(220,Math.min(640,Math.round(B*vw/vh)));r=B-14\n }\n a.width=o,a.height=B,Q=A.createFrame(o,B)"],["const I=()=>Math.round(.22*o),p=()=>Math.round(.78*o);function D(a){","const I=()=>jrEdge||Math.round(.22*o),p=()=>jrEdge?o-jrEdge:Math.round(.78*o);function D(a){"],["const t=Math.max(26,Math.min(56,Math.round(.62*a))),e=Math.max(5,Math.round(t/5));","const t=Math.min(jrEdge?jrEdge-4:56,Math.max(26,Math.min(56,Math.round(.62*a)))),e=Math.max(5,Math.round(t/5));"],["function S(A){P=[],x.user=[],x.target=[],u=null,g=D(A)}","function S(A){jrSeed=A;P=[],x.user=[],x.target=[],u=null,g=D(A)}"],["setActors(A,a){c.user=A,c.target=a},get playing(){return M}","setActors(A,a){c.user=A,c.target=a},jrResize(){\n if(!c.user||!g||!a.isConnected)return;\n C();\n if(!M){J(0,0);return}\n // Refit active effects without replaying earlier cues or resetting the clock.\n const prior=g,now=i,live=P;\n g=D(jrSeed);g.end=prior.end;\n g.cues.forEach((cue,k)=>{cue.done=!!prior.cues[k]?.done});\n g.fx.forEach((fx,k)=>{fx.spawned=!!prior.fx[k]?.spawned});\n P=[];x.user=[];x.target=[];\n for(const fx of live){\n  const next=g.fx[prior.fx.indexOf(fx.f)];\n  if(!next)continue;\n  const count=P.length;\n  i=fx.born;\n  try{R(next)}finally{i=now}\n  if(P.length>count)P[count].inst.update(fx.inst.t);\n }\n J(now,0)\n},get playing(){return M}"],["const s=document.createElement(\"button\");function g(A){const a=A.move;","const s=document.createElement(\"button\"),jr=window.KantoDuel;\nlet jrActive=!t.immediate&&jr.mobileBlock(B),jrCurrent=n[0];\nif(jrActive)B.classList.add(\"jr-duel\");\nfunction g(A){jrCurrent=A;const a=A.move;"],["Q.append(a)}}s.type=\"button\",s.className=\"action-replay\"","Q.append(a)}if(jrActive)jr.decorate(Q,A)}s.type=\"button\",s.className=\"action-replay\""],["function M(A,a,t){const e=document.createElement(\"span\");e.className=\"mv-callout\"","function M(A,a,t){if(jrActive)return jr.cue(f,A,\"user\"===a!=!!t);const e=document.createElement(\"span\");e.className=\"mv-callout\""],["const t=n[A];g(t),c&&c.stop();","const t=n[A];if(!A&&jrActive)jr.reserve(Q,n,g);g(t),c&&c.stop();"],["const w=()=>{i++,f.innerHTML=\"\",h(0,i)};return s.onclick=w,","const w=()=>{i++,jr.reset(f),h(0,i)};\nif(!t.immediate&&!B.classList.contains(\"is-lite\")){\n jr.watch();\n B._jrResize=()=>{\n  const before=jrActive,current=jrCurrent;\n  jrActive=jr.mobileBlock(B);\n  B.classList.toggle(\"jr-duel\",jrActive);\n  if(before!==jrActive)jr.reset(f);\n  Q.style.removeProperty(\"min-height\");delete Q.dataset.sized;\n  if(!jrActive)r.style.removeProperty(\"--stance\");\n  if(jrActive&&c)jr.reserve(Q,n,g);\n  g(current);\n  c?.jrResize()\n }\n}\nreturn s.onclick=w,"]]){
        const i=source.indexOf(oldPart);
        if(i<0||source.indexOf(oldPart,i+1)>=0)return;
        parts.push([begin+i,begin+i+oldPart.length,newPart]);
      }
      if(parts.some(([s,e])=>changes.some(([start,stop])=>s<stop&&e>start)))return;
      // Keep the page's pixels and playback state private to this message frame.
      window.KantoDuel=(()=>{
         const tag=(kind,cls,text)=>{const el=document.createElement(kind);el.className=cls;if(text!=null)el.textContent=text;return el};
 const cueState=new WeakMap();
 function cue(container,text,left){
  let state=cueState.get(container);
  if(!state){state={queue:[]};cueState.set(container,state)}
  const side=left?'left':'right';
  const prev=[...container.children].find(el=>el.dataset.side===side&&el.textContent===text);
  function keep(el){
   clearTimeout(el._hide);
   el._hide=setTimeout(()=>{
    if(!el.isConnected)return;
    el.remove();
    if(state.queue.length)cue(container,...state.queue.shift())
   },1700);
  }
  if(prev){
   for(const a of prev.getAnimations())if(a.currentTime>200)a.currentTime=200;
   keep(prev);return;
  }
  const item=tag('span','mv-callout',text);
  item.dataset.side=side;
  if(!container.childElementCount)container.dataset.anchor=side;
  container.appendChild(item);
  if(container.children.length>1 && (container.children.length>2||[...container.children].reduce((sum,c)=>sum+c.offsetWidth,6)>container.clientWidth)){
   item.remove();
   if(!state.queue.some(c=>c[0]===text&&c[1]===left))state.queue.push([text,left]);
   return
  }
  keep(item)
 }
 function reserve(header,steps,fill){
  if(steps.length<2||header.dataset.sized||!header.isConnected)return;
  // Measure even exceptional long names once, in one browser layout pass.
  const sheet=tag('div','duel-measure');
  sheet.style.cssText='position:absolute;visibility:hidden;inset:0 0 auto;pointer-events:none;height:auto;z-index:-1';
  sheet.setAttribute('aria-hidden','true');
  for(const step of steps){
   fill(step);
   sheet.appendChild(header.cloneNode(true));
  }
  header.appendChild(sheet);
  const tallest=Math.max(...[...sheet.children].map(h=>h.offsetHeight));
  sheet.remove();
  if(tallest){header.style.minHeight=tallest+'px';header.dataset.sized='1'}
 }
 function decorate(header,step){
  const who=header.querySelector('.mv-who'),meta=header.querySelector('.mv-step');
  if(!who&&!meta)return;
  const pair=(who?.textContent||'').split(' → '),rev=step.side==='right';
  const row=tag('span','duel-roles'),line=tag('span','duel-path');
  if(meta)line.appendChild(meta);
  if(who){
   who.remove();
   row.appendChild(tag('span','mv-who attacker '+(rev?'side-b':'side-a'),pair[0]));
   if(pair.length>1){
    row.appendChild(tag('span','mv-who '+(rev?'side-a':'side-b'),pair[1]));
    const arrow=tag('i',rev?'reverse':'forward');arrow.setAttribute('aria-label','攻击方向');line.appendChild(arrow);
   }
   row.setAttribute('aria-label',who.textContent+(meta?'  '+meta.textContent:''));
  }
  row.appendChild(line);header.appendChild(row)
 }
 function size(c,w,h,base){
  const a=c.user?.w||0,b=c.target?.w||0;
  const minSides=(Math.max(a,b)*.5+14)/.235;
  const minGap=(a+b)*.5/.345;
  const x=Math.max(220,Math.min(640,Math.ceil(Math.max(base*w/h,minSides,minGap))));
  const y=Math.round(x*h/w);
  return {x,y,floor:y-14-Math.max(0,Math.round((y-base)*.44))}
 }

         const scaled=new WeakMap(),bases=new WeakMap();
 function shrink(actor){
  if(!actor||bases.has(actor))return actor;
  const key=actor.frames||actor.pixels;
  let result=scaled.get(key);
  if(!result){
   const w=Math.max(1,Math.round(actor.w*.75)), h=Math.max(1,Math.round(actor.h*.75));
   const map=new Uint32Array(w*h);
   for(let y=0;y<h;y++){
    const start=Math.floor((y+.5)*actor.h/h)*actor.w;
    for(let x=0;x<w;x++)map[y*w+x]=start+Math.floor((x+.5)*actor.w/w);
   }
   function raster(frame){
    const pixels=new Uint32Array(w*h),data=new Uint8Array(w*h);
    for(let i=0;i<map.length;i++){
     const at=map[i];
     pixels[i]=frame.pixels[at];
     data[i]=frame.mask.data[at];
    }
    return {pixels,mask:{w,h,data},delay:frame.delay}
   }
   const frames=actor.frames?.map(raster)??null,first=frames?.[0]??raster(actor);
   result={...actor,w,h,frames,mask:first.mask,pixels:first.pixels,x:-Math.floor(w/2),y:-h,head:[0,-h],chest:[0,-Math.round(.55*h)]};
   scaled.set(key,result);
  }
  // Separate time cursors, one cached set of raster frames per species.
  const copy={...result};
  bases.set(copy,actor);
  return copy
 }
 const full=actor=>bases.get(actor)??actor;
 const ref=c=>({user:full(c.user),target:full(c.target)});
 const apply=(c,canvas,track,viewWidth)=>{
  const natural=ref(c),before=Math.max(natural.user?.h||0,natural.target?.h||0);
  c.user=shrink(c.user);c.target=shrink(c.target);
  const after=Math.max(c.user?.h||0,c.target?.h||0);
  track.floor-=Math.round((before-after)*.5);
  const pair=!!(c.user&&c.target);
  const largest=Math.max(c.user?.w||0,c.target?.w||0);
  const safe=largest/2+9+5*track.x/viewWidth;
  const edge=pair?Math.max(Math.round(.176*track.x),Math.ceil(safe)):Math.round(.235*track.x);
  const fraction=edge/track.x;
  const stage=canvas.closest('.action-stage');
  if(stage)stage.style.setProperty('--stance',(fraction*100).toFixed(4)+'%');
  return edge
 };

        const mobile=window.matchMedia('(max-width:640px)');
        function mobileBlock(block) {
          return mobile.matches && !block.classList.contains('is-lite') &&
            (!block.isConnected || !!block.closest('#prose-flow'));
        }
        function reset(box){
          cueState.delete(box);
          box.replaceChildren();
        }
        let watched=false;
        function watch(){
          if(watched)return;
          watched=true;
          let width=innerWidth, timer=0;
          window.addEventListener('resize',()=>{
            if(width===innerWidth)return;
            width=innerWidth;
            clearTimeout(timer);
            timer=setTimeout(()=>{
              for(const block of document.querySelectorAll('#prose-flow .action-block')){
                if(mobile.matches||block.classList.contains('jr-duel'))block._jrResize?.();
              }
            },80);
          },{passive:true});
        }
        return {mobileBlock,watch,size,ref,apply,decorate,reserve,reset,cue};
      })();
      changes.push(...parts);
    })();

    // Assemble the R37 source once instead of copying it after every substitution.
    var pos=0,pieces=[];
    for(const [start,end,part] of changes.sort((a,b)=>a[0]-b[0])){
      if(start<pos)throw Error('阅读器片段重叠');
      pieces.push(text.slice(pos,start),part);pos=end;
    }
    pieces.push(text.slice(pos));
    var tag=document.createElement('script');
    var script=pieces.join('').replace('window.addEventListener("pagehide",o,{once:!0}),window.addEventListener("unload",o,{once:!0})','window.addEventListener("pagehide",o,{once:!0})');
    tag.textContent=fallbackMode?script.split('"pkx-theme"').join('"pkx-theme-kanto-r9a6-fallback"'):script;


    document.body.appendChild(tag);
    tag.remove();
    if(!window.__PKX_GATE__&&!window.__PKX_READER__)external();
  }
  if(bundled){
    try { install(bundled); return; }
    catch(e) { console.warn('[关都旅记] 内置阅读器无法启动，使用原站点。',e); }
  }
  fetch(url,{credentials:'omit'}).then(function(response){
    if(!response.ok)throw Error('HTTP '+response.status);
    return response.text();
  }).then(prepare).then(install).catch(function(error){
    console.warn('正文兼容补丁未加载，使用站点版本',error);
    if(!window.__PKX_GATE__)external();
  });
})();
