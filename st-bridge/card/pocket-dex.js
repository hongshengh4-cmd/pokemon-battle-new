// 关都之旅 · 随身图鉴 R8 测试版（含悬浮球飞出落位 + 关都/城都/丰缘三机型 3D 翻盖亮屏与熄屏合盖动画）
// 悬浮窗负责训练家与图鉴，楼层负责背包、好感、地图和附近。
(() => {
  'use strict';
  const owner = window;
  let host = owner;
  try {
    for (let i=0;i<10 && host.parent!==host && host.parent.document;i++) host=host.parent;
  } catch {}
  const doc=host.document, key='__pkmJourneyPocketDexR2', posKey='pkm.journey.pocketDex.pos.v2';
  const labels={kanto:'关都图鉴',johto:'城都图鉴',hoenn:'丰缘图鉴'};
  const art="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 96 96\" aria-hidden=\"true\"><defs id=\"journey-parts\">\n      <linearGradient id=\"j-crimson\" x2=\".34\" y2=\"1\"><stop stop-color=\"#ff7270\"/><stop offset=\".24\" stop-color=\"#f13c4c\"/><stop offset=\".73\" stop-color=\"#d61c3e\"/><stop offset=\"1\" stop-color=\"#9f183d\"/></linearGradient>\n      <linearGradient id=\"j-tangerine\" x2=\".35\" y2=\"1\"><stop stop-color=\"#ffd088\"/><stop offset=\".2\" stop-color=\"#ff9e4b\"/><stop offset=\".69\" stop-color=\"#f2752e\"/><stop offset=\"1\" stop-color=\"#ca532a\"/></linearGradient>\n      <linearGradient id=\"j-chrome\" x2=\".24\" y2=\"1\"><stop stop-color=\"#ffffef\"/><stop offset=\".43\" stop-color=\"#e7f5fa\"/><stop offset=\"1\" stop-color=\"#7c97ad\"/></linearGradient>\n      <linearGradient id=\"j-graphite\" x2=\".5\" y2=\"1\"><stop stop-color=\"#5e6974\"/><stop offset=\".35\" stop-color=\"#2c3850\"/><stop offset=\"1\" stop-color=\"#182338\"/></linearGradient>\n      <radialGradient id=\"j-glass\" cx=\".31\" cy=\".27\" r=\".74\"><stop stop-color=\"#fbffff\"/><stop offset=\".24\" stop-color=\"#74f5ff\"/><stop offset=\".64\" stop-color=\"#18bee9\"/><stop offset=\"1\" stop-color=\"#0969af\"/></radialGradient>\n      <g id=\"j-lens\">\n        <circle r=\"11.5\" cy=\".8\" fill=\"#2b182b\"/><circle r=\"10.8\" fill=\"url(#j-chrome)\"/>\n        <circle r=\"8.1\" stroke=\"#15294c\" stroke-width=\"1.6\" fill=\"url(#j-glass)\"/>\n        <ellipse cx=\"-3\" cy=\"-3.3\" rx=\"3.3\" ry=\"2.3\" fill=\"white\" opacity=\".9\" transform=\"rotate(-28)\"/>\n      </g>\n      <g id=\"j-kanto\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n        <rect x=\"16\" y=\"5.5\" width=\"64\" height=\"85\" rx=\"9\" fill=\"#781834\" stroke=\"#391b37\" stroke-width=\"3.2\"/>\n        <rect x=\"16.5\" y=\"4.5\" width=\"63\" height=\"82\" rx=\"8\" fill=\"url(#j-crimson)\" stroke=\"#511f39\" stroke-width=\"2\"/>\n        <path d=\"M19.5 24V13q0-5 6-5h44\" fill=\"none\" stroke=\"#ffada2\" stroke-width=\"2.6\"/>\n        <path d=\"M17 34h27l9-8h26\" fill=\"none\" stroke=\"#6e1433\" stroke-width=\"3\"/>\n        <path d=\"M18 36h27l9-8h23\" fill=\"none\" stroke=\"#fe7475\" stroke-width=\"1.6\"/>\n        <use href=\"#j-lens\" x=\"33\" y=\"20\"/>\n        <g stroke=\"#6f2435\" stroke-width=\"1.5\"><circle cx=\"50.2\" cy=\"14.3\" r=\"3.25\" fill=\"#ff5361\"/><circle cx=\"60.1\" cy=\"14.3\" r=\"3.25\" fill=\"#ffda4d\"/><circle cx=\"70\" cy=\"14.3\" r=\"3.25\" fill=\"#88f893\"/></g>\n        <path d=\"M24 39Q24 37 27 37H69Q72 37 72 40V68Q72 72 68 72H32L24 64Z\" fill=\"url(#j-chrome)\" stroke=\"#672036\" stroke-width=\"2\"/>\n        <rect x=\"28\" y=\"40.5\" width=\"40\" height=\"26\" rx=\"3.3\" fill=\"#b6e8e6\" stroke=\"#182841\" stroke-width=\"2.1\"/>\n        <path d=\"M30 42h18L31 60Z\" fill=\"white\" opacity=\".55\"/>\n        <path d=\"M33 46h5m-5 0v4m25-4h5v4M33 58v4h5m20 0h5v-4\" stroke=\"#4c9398\" stroke-width=\"1.9\" fill=\"none\"/>\n        <path d=\"M34 54h7l3-5 5 10 4-8 3 3h6\" fill=\"none\" stroke=\"#157478\" stroke-width=\"2.5\"/>\n        <circle cx=\"30\" cy=\"79\" r=\"4.7\" fill=\"#272c43\" stroke=\"#4d1428\" stroke-width=\"1.5\"/><path d=\"M42 78h10\" stroke=\"#ffcc52\" stroke-width=\"3.5\"/>\n        <path d=\"M61 79h11m-5.5-5.5v11\" stroke=\"#222639\" stroke-width=\"5\"/>\n      </g>\n      <g id=\"j-johto\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n        <path d=\"M32 15l6-10h20l6 10\" stroke=\"#262a36\" stroke-width=\"8\" fill=\"none\"/>\n        <path d=\"M32 15l6-10h20l6 10\" stroke=\"url(#j-chrome)\" stroke-width=\"4\" fill=\"none\"/>\n        <rect x=\"14.5\" y=\"11.5\" width=\"67\" height=\"79.5\" rx=\"8\" fill=\"#a64b26\" stroke=\"#412637\" stroke-width=\"3.2\"/>\n        <rect x=\"15\" y=\"11\" width=\"66\" height=\"76\" rx=\"6\" fill=\"url(#j-tangerine)\" stroke=\"#783926\" stroke-width=\"1.9\"/>\n        <path d=\"M18 54V19q0-5 5-5h50\" stroke=\"#ffe1a1\" stroke-width=\"2.3\" fill=\"none\"/>\n        <path d=\"M35 12h26v46H35z\" fill=\"url(#j-graphite)\" stroke=\"#1c2636\" stroke-width=\"2\"/>\n        <path d=\"M39 13v42m18-42v42\" stroke=\"#7c8786\" stroke-width=\"1.3\"/>\n        <path d=\"M15.7 58H80\" stroke=\"#753620\" stroke-width=\"3\"/>\n        <path d=\"M17 60h62\" stroke=\"#ffbb64\" stroke-width=\"1.6\"/>\n        <path d=\"M43.5 20h9m-9 5h9m-9 5h9\" stroke=\"#111c2a\" stroke-width=\"2.9\"/>\n        <path d=\"M43.5 21h9m-9 5h9m-9 5h9\" stroke=\"#778586\" stroke-width=\"1.3\"/>\n        <path d=\"M44 39l4 4 4-4\" fill=\"none\" stroke=\"#fac967\" stroke-width=\"2.6\"/>\n        <path d=\"M26 59a22 22 0 0 0 44 0\" stroke=\"#9e4826\" stroke-width=\"3\" fill=\"none\"/>\n        <path d=\"M29 60a19 19 0 0 0 38 0\" stroke=\"#ffbd74\" stroke-width=\"1.6\" fill=\"none\"/>\n        <use href=\"#j-lens\" transform=\"translate(48 58) scale(.8)\"/>\n        <path d=\"M21 31v13m54-13v13M22 78h4m44 0h4\" stroke=\"#9a4828\" stroke-width=\"2.8\"/>\n        <circle cx=\"25\" cy=\"20.5\" r=\"2.9\" fill=\"#86ffb0\" stroke=\"#4d4732\" stroke-width=\"1.5\"/>\n      </g>\n      <g id=\"j-hoenn\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n        <path d=\"M34 18H83q7 0 7 8v44q0 9-7 9H34C-7 79-7 18 34 18Z\" fill=\"#ad4e23\" stroke=\"#38293a\" stroke-width=\"3.4\"/>\n        <path d=\"M34 16H81q7 0 7 8v43q0 8-7 8H34C-6 75-6 16 34 16Z\" fill=\"url(#j-tangerine)\" stroke=\"#5e2e24\" stroke-width=\"2\"/>\n        <path d=\"M8 39q3-19 27-20h45\" stroke=\"#ffe39b\" fill=\"none\" stroke-width=\"3\"/>\n        <path d=\"M8 33h78v26H8Q3 46 8 33Z\" fill=\"url(#j-graphite)\" stroke=\"#2e2b32\" stroke-width=\"2\"/>\n        <circle cx=\"30\" cy=\"46\" r=\"23\" fill=\"url(#j-chrome)\" stroke=\"#332839\" stroke-width=\"2.7\"/>\n        <circle cx=\"30\" cy=\"46\" r=\"18\" fill=\"url(#j-graphite)\" stroke=\"#637386\" stroke-width=\"1.2\"/>\n        <circle cx=\"30\" cy=\"46\" r=\"15.4\" fill=\"url(#j-chrome)\" stroke=\"#101f33\" stroke-width=\"1.2\"/>\n        <circle cx=\"30\" cy=\"46\" r=\"8.1\" fill=\"url(#j-graphite)\" stroke=\"#43596a\" stroke-width=\"1.5\"/>\n        <circle cx=\"30\" cy=\"46\" r=\"5.5\" fill=\"url(#j-glass)\" stroke=\"#0f3147\" stroke-width=\"1.4\"/>\n        <path d=\"M30 32l-3 4h6ZM30 60l-3-4h6ZM16 46l4-3v6ZM44 46l-4-3v6Z\" fill=\"#334555\"/>\n        <rect x=\"52\" y=\"33\" width=\"26\" height=\"26\" rx=\"4\" fill=\"url(#j-graphite)\" stroke=\"#192331\" stroke-width=\"1.6\"/>\n        <rect x=\"55.5\" y=\"37\" width=\"19\" height=\"17\" rx=\"2\" fill=\"url(#j-glass)\" stroke=\"#112738\" stroke-width=\"1.5\"/>\n        <path d=\"M58 46h3l2-4 3 7 2-4h4\" fill=\"none\" stroke=\"white\" stroke-width=\"1.6\"/>\n        <rect x=\"82\" y=\"19\" width=\"9\" height=\"54\" rx=\"3\" fill=\"url(#j-graphite)\" stroke=\"#322639\" stroke-width=\"2.8\"/>\n        <path d=\"M83 30h7m-7 32h7\" stroke=\"#c2c7c3\" stroke-width=\"3.2\"/>\n        <path d=\"M55 25h12\" stroke=\"#a84622\" stroke-width=\"3\"/><circle cx=\"74\" cy=\"25\" r=\"3\" stroke=\"#564035\" fill=\"#adff75\" stroke-width=\"1.6\"/>\n        <path d=\"M55 67h8m6 0h7\" stroke=\"#483a40\" stroke-width=\"4\"/>\n      </g>\n    </defs><use data-current-device=\"\" href=\"#j-kanto\"/></svg>";
  /* 悬浮球：玻璃舱（底座 / 图鉴 / 玻璃高光三层），图鉴能单独离舱、归舱 */
  const capsule={
    base:`<svg viewBox="0 0 96 96"><defs>
      <linearGradient id="c-rim" x1=".15" y1="0" x2=".8" y2="1"><stop stop-color="#fdfeff"/><stop offset=".28" stop-color="#c9d3df"/><stop offset=".55" stop-color="#6d7b8d"/><stop offset=".8" stop-color="#aab6c4"/><stop offset="1" stop-color="#3f4a59"/></linearGradient>
      <linearGradient id="c-ring" x1=".2" y1="0" x2=".75" y2="1"><stop style="stop-color:var(--oa)"/><stop offset=".38" style="stop-color:var(--ob)"/><stop offset="1" style="stop-color:var(--oc)"/></linearGradient>
      <radialGradient id="c-dark" cx=".5" cy=".3" r=".78"><stop stop-color="#4b5973"/><stop offset=".45" stop-color="#212b3d"/><stop offset="1" stop-color="#0a0d16"/></radialGradient>
      <radialGradient id="c-glow" cx=".5" cy=".98" r=".7"><stop style="stop-color:var(--og)" stop-opacity=".95"/><stop offset=".45" style="stop-color:var(--og)" stop-opacity=".36"/><stop offset="1" style="stop-color:var(--og)" stop-opacity="0"/></radialGradient></defs>
      <circle cx="48" cy="48" r="46.6" fill="#080a10"/><circle cx="48" cy="48" r="45.6" fill="url(#c-rim)"/><circle cx="48" cy="48" r="42.6" fill="#10141d"/>
      <circle cx="48" cy="48" r="42" fill="url(#c-ring)"/><circle cx="48" cy="48" r="38.2" fill="#07090f"/><circle cx="48" cy="48" r="37.4" fill="url(#c-dark)"/><circle cx="48" cy="48" r="37.4" fill="url(#c-glow)"/>
      <path d="M12.500 44a36 36 0 0 0 0 8M83.500 44a36 36 0 0 1 0 8" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none"/>
      <ellipse class="seat" cx="48" cy="77" rx="22" ry="3.800" fill="#000" opacity=".5"/></svg>`,
    glass:`<svg viewBox="0 0 96 96"><defs><linearGradient id="c-dome" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient></defs>
      <path d="M13.600 42.500C16 24.600 30.600 12.200 48 12.200S80 24.600 82.400 42.500C72 34 61 30.500 48 30.500S24 34 13.600 42.500Z" fill="url(#c-dome)" opacity=".3"/>
      <path d="M22.500 25a34.500 34.500 0 0 1 17.500-10.300" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".88"/>
      <path d="M78.500 62a34 34 0 0 1-14 16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".42"/></svg>`
  };
  // 图鉴缩影在舱内的位置与大小：[中心x, 中心y, 宽, 高]（原图坐标），舱内缩放 .66
  const mini={kanto:[48,47.5,67,88],johto:[48,46.5,70,91],hoenn:[45.5,47.5,90,65]},MINI=.66;
  const miniPose=k=>`translate(48 ${k==='hoenn'?47.5:48}) scale(${MINI}) translate(${-mini[k][0]} ${-mini[k][1]})`;

  /* 关都整机盖板：沿表头台阶线裁出外形，按机身实际尺寸现画，任何屏幕都严丝合缝 */
  function kantoCover(w,h,z){
    const n=v=>+(v*z).toFixed(2),L=n(4),R=w-n(6),B=h-n(15),top=n(3),low=n(26),a=w*.28,b=w*.364;
    const shape=(i,r1=8,r2=13,r3=25,r4=30)=>{
      const l=L+n(i),r=R-n(i),bt=B-n(i),t=top+n(i),y=low+n(i),A=a+n(i*.42),C=b+n(i*.42),c=n(8);
      return `M${l+n(r1)} ${y}H${A-c}Q${A} ${y} ${A+c*.62} ${y-c*.95}L${C-c*.62} ${t+c*.95}Q${C} ${t} ${C+c} ${t}H${r-n(r2)}Q${r} ${t} ${r} ${t+n(r2)}V${bt-n(r3)}Q${r} ${bt} ${r-n(r3)} ${bt}H${l+n(r4)}Q${l} ${bt} ${l} ${bt-n(r4)}V${y+n(r1)}Q${l} ${y} ${l+n(r1)} ${y}Z`;
    };
    const cx=w*.52,cy=low+(B-low)*.43,Q=Math.min(w*.185,(B-low)*.2),ax=L+n(34),ay=cy,s=n(15);
    const screw=(x,y,t)=>`<g transform="translate(${x} ${y}) rotate(${t}) scale(${z})"><circle r="4.200" fill="#5e0b1b"/><circle r="3.300" cy="-.4" fill="url(#k-screw)"/><path d="M-2.300 0h4.600" stroke="#4a0915" stroke-width="1.300"/></g>`;
    const size=`xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"`;
    return {
      path:shape(0),
      front:`<svg ${size}><defs>
        <linearGradient id="k-red" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w*.82}" y2="${h}"><stop stop-color="#ff6a6c"/><stop offset=".13" stop-color="#ee3d4a"/><stop offset=".5" stop-color="#d32639"/><stop offset="1" stop-color="#a01629"/></linearGradient>
        <linearGradient id="k-lit" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}"><stop stop-color="#ffd0c8"/><stop offset=".34" stop-color="#ff8f8f" stop-opacity=".7"/><stop offset=".62" stop-color="#7d1023" stop-opacity=".5"/><stop offset="1" stop-color="#48060f"/></linearGradient>
        <linearGradient id="k-shine" gradientUnits="userSpaceOnUse" x1="${w*.18}" y1="${h*.2}" x2="${w*.78}" y2="${h*.5}"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".17"/><stop offset=".52" stop-color="#fff" stop-opacity=".23"/><stop offset=".6" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="k-side" gradientUnits="userSpaceOnUse" x1="${w*.84}" y1="0" x2="${w}" y2="0"><stop stop-color="#4a0510" stop-opacity="0"/><stop offset="1" stop-color="#4a0510" stop-opacity=".4"/></linearGradient>
        <radialGradient id="k-dish" cx=".5" cy=".42" r=".62"><stop stop-color="#c62338"/><stop offset=".72" stop-color="#b41c30"/><stop offset="1" stop-color="#8d1125"/></radialGradient>
        <radialGradient id="k-gem" cx=".34" cy=".28" r=".8"><stop stop-color="#f4ffff"/><stop offset=".24" stop-color="#8eeaff"/><stop offset=".6" stop-color="#1f9ddb"/><stop offset="1" stop-color="#0a4c86"/></radialGradient>
        <linearGradient id="k-steel" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#cdd6de"/><stop offset="1" stop-color="#6f7f8e"/></linearGradient>
        <linearGradient id="k-amber" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#fff3a8"/><stop offset=".4" stop-color="#ffd23d"/><stop offset="1" stop-color="#e79a14"/></linearGradient>
        <radialGradient id="k-screw" cx=".35" cy=".3" r=".8"><stop stop-color="#ff9a98"/><stop offset="1" stop-color="#8f1526"/></radialGradient>
        <filter id="k-soft" x="-20%" width="140%"><feGaussianBlur stdDeviation="${n(3)} 0"/></filter><clipPath id="k-clip"><path d="${shape(0)}"/></clipPath></defs>
        <path d="${shape(0)}" transform="translate(0 ${n(6)})" fill="#5a0817"/><path d="${shape(0)}" transform="translate(0 ${n(4.500)})" fill="#7c1023"/>
        <path d="${shape(0)}" fill="url(#k-red)"/>
        <g clip-path="url(#k-clip)">
          <path d="M${w*.6} 0H${w*.93}L${w*.44} ${h}H${w*.02}Z" fill="url(#k-shine)" filter="url(#k-soft)"/>
          <rect width="${w}" height="${h}" fill="url(#k-side)"/>
          <path d="${shape(0)}" fill="none" stroke="#3f050f" stroke-opacity=".35" stroke-width="${n(9)}" transform="translate(${n(-2.500)} ${n(-3)})"/>
        </g>
        <path d="${shape(1.300)}" fill="none" stroke="url(#k-lit)" stroke-width="${n(2.200)}"/><path d="${shape(0)}" fill="none" stroke="#5a0a19" stroke-width="${n(1.200)}"/>
        <path d="${shape(15,9,10,18,20)}" fill="none" stroke="#ff8d8d" stroke-opacity=".42" stroke-width="${n(1.400)}" transform="translate(0 ${n(1.500)})"/><path d="${shape(15,9,10,18,20)}" fill="none" stroke="#7a0f22" stroke-opacity=".85" stroke-width="${n(1.800)}"/>
        <g><circle cx="${cx}" cy="${cy+n(1.800)}" r="${Q}" fill="none" stroke="#ff9a98" stroke-opacity=".5" stroke-width="${n(2)}"/><circle cx="${cx}" cy="${cy}" r="${Q}" fill="url(#k-dish)" stroke="#6c0c1e" stroke-width="${n(2.200)}"/>
          <path d="M${cx-Q} ${cy}A${Q} ${Q} 0 0 1 ${cx+Q} ${cy}Z" fill="#ff8a86" opacity=".12"/>
          <path d="M${cx-Q+n(1)} ${cy-n(4.500)}H${cx+Q-n(1)}V${cy+n(4.500)}H${cx-Q+n(1)}Z" fill="#7d1024"/><path d="M${cx-Q+n(2)} ${cy+n(5.300)}H${cx+Q-n(2)}" stroke="#ff8f8d" stroke-opacity=".5" stroke-width="${n(1.300)}"/>
          <circle cx="${cx}" cy="${cy}" r="${Q*.36}" fill="#6c0c1e"/><circle cx="${cx}" cy="${cy-n(.6)}" r="${Q*.315}" fill="url(#k-steel)"/><circle cx="${cx}" cy="${cy}" r="${Q*.215}" fill="#12304f"/><circle class="gem" cx="${cx}" cy="${cy}" r="${Q*.18}" fill="url(#k-gem)"/><ellipse cx="${cx-Q*.06}" cy="${cy-Q*.075}" rx="${Q*.06}" ry="${Q*.036}" fill="#fff" opacity=".9" transform="rotate(-28 ${cx-Q*.06} ${cy-Q*.075})"/></g>
        <g><path d="M${ax+s*.75} ${ay-s}V${ay+s}L${ax-s*.85} ${ay}Z" fill="#6c0c1e" stroke="#6c0c1e" stroke-width="${n(6)}" stroke-linejoin="round"/><path d="M${ax+s*.75} ${ay-s}V${ay+s}L${ax-s*.85} ${ay}Z" fill="url(#k-amber)" stroke="#ffe27a" stroke-width="${n(1.800)}" stroke-linejoin="round"/></g>
        <g font-family="Arial,Helvetica,sans-serif" text-anchor="middle" font-weight="900"><text x="${cx}" y="${cy+Q+n(45)}" font-size="${n(21)}" font-style="italic" letter-spacing="${n(3.400)}" fill="#ff9c98" fill-opacity=".55">POKÉDEX</text><text x="${cx}" y="${cy+Q+n(43.500)}" font-size="${n(21)}" font-style="italic" letter-spacing="${n(3.400)}" fill="#8a1226">POKÉDEX</text>
          <text x="${cx}" y="${cy+Q+n(61)}" font-size="${n(8)}" letter-spacing="${n(3)}" fill="#8a1226" font-family="ui-monospace,Consolas,monospace">KANTO · TYPE-01</text></g>
        <g stroke-linecap="round" stroke-width="${n(3.200)}">${[0,1,2].map(i=>`<path d="M${w-n(46)+n(i*9)} ${B-n(66)}v${n(34)}" stroke="#7a0f22"/><path d="M${w-n(44.600)+n(i*9)} ${B-n(65)}v${n(33)}" stroke="#ff8d8d" stroke-opacity=".4" stroke-width="${n(1.100)}"/>`).join('')}</g>
        ${screw(L+n(26),low+n(27),24)}${screw(R-n(27),top+n(27),-32)}${screw(L+n(30),B-n(29),64)}</svg>`
    };
  }

  /* 飞行轨迹：把弹簧曲线采成关键帧交给合成器，全程只有位移、缩放、旋转和透明度 */
  const spring=(u,k,f)=>u<=0?0:u>=1?1:1-Math.exp(-k*u)*(Math.cos(f*u)+k/f*Math.sin(f*u));
  const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u);};
  const timeScale=()=>{
    const r=Number(host.__PKM_DEX_ANIM_RATE__);
    return Number.isFinite(r)&&r>0.1&&r<=4?r:1;
  };
  let slot=null;
  try{slot=owner.frameElement;}catch{}
  const start=()=>{
    host[key]?.dispose?.();
    const node=doc.createElement('div');
    node.id='pkm-journey-pocket-dex';
    node.style.cssText='all:initial;position:fixed;left:0;top:0;z-index:2147481600;pointer-events:none;width:0;height:0;';
    const ui=node.attachShadow({mode:'open'});
    ui.innerHTML=`<style>
    *{box-sizing:border-box} [hidden]{display:none!important}
    button{color:inherit;font:inherit;border:0;padding:0;cursor:pointer;background:none;-webkit-tap-highlight-color:transparent}
    button:focus-visible{outline:3px solid #72eaff;outline-offset:3px}
    /* 悬浮球：玻璃舱 */
    .orb,.twin{--oa:#ffb3a8;--ob:#f0384c;--oc:#9c1130;--og:#ff4d63}
    :is(.orb,.twin)[data-region=johto]{--oa:#ffe0a0;--ob:#f58a34;--oc:#a8471b;--og:#ff9f3f}
    :is(.orb,.twin)[data-region=hoenn]{--oa:#ffc48e;--ob:#f3602a;--oc:#a1300f;--og:#ff7438}
    .orb{position:fixed;z-index:5;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;display:block;width:62px;height:62px;border-radius:50%;isolation:isolate}
    .orb>span{position:absolute;inset:0;display:block;border-radius:50%;pointer-events:none}
    .orb svg,.twin svg{width:100%;height:100%;display:block;overflow:visible;shape-rendering:geometricPrecision}
    .orb .base{box-shadow:0 1.5px 2px #05061c80,0 5px 9px -1px #05061c66,0 12px 20px -6px #05061c73;transition:transform .2s cubic-bezier(.3,1.4,.5,1),opacity .2s}
    .orb .art{transition:transform .24s cubic-bezier(.3,1.5,.5,1)}
    .orb .glass{transition:transform .2s cubic-bezier(.3,1.4,.5,1),opacity .2s}
    .orb .ring{inset:-1px;opacity:0;border:2.5px solid var(--oa);box-shadow:0 0 9px var(--og),inset 0 0 7px var(--og)}
    @media(hover:hover){.orb:hover .art{transform:translateY(-1.5px) scale(1.09)}}
    .orb:active .art{transform:scale(.9)}.orb:active :is(.base,.glass){transform:scale(.95)}.orb.moving{cursor:grabbing}
    .orb[aria-expanded=true]{pointer-events:none}
    .orb.empty .art,.orb.empty .seat{opacity:0;transition:none}
    .orb.away :is(.base,.glass){opacity:0;transform:scale(.72)}
    .orb.away{visibility:hidden;transition:visibility 0s .22s}
    .twin{position:fixed;z-index:6;pointer-events:none;opacity:0;visibility:hidden;width:124px;height:124px;will-change:transform,opacity}

    .stage{position:fixed;z-index:2;pointer-events:none;display:grid;grid-template:100% / 100%;place-items:center;scroll-padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
    .panel{position:relative;pointer-events:none;isolation:isolate;display:flex;flex-direction:column;max-height:100%;min-width:0;width:min(562px,100%);background:transparent;border:0;padding:0;color:#fff;font:14px/1.45 system-ui,"Microsoft YaHei",sans-serif;--plastic:#ed3648;--rim:#8c1530;--lip:#ff9b8e}
    .panel:is([data-model=johto],[data-model=hoenn]){--plastic:#f68a34;--rim:#9d431c;--lip:#ffcf7d}
    .panel[data-model=johto]{width:min(474px,100%)}
    .panel.flying{will-change:transform,opacity}
    .panel[inert],.panel[inert] *,.panel.flying :is(.viewport,.lid){pointer-events:none!important}
    .name{position:absolute;overflow:hidden;clip-path:inset(50%);white-space:nowrap;width:1px;height:1px}
    /* 机身落在页面上的影子 */
    .shade{position:absolute;z-index:-1;pointer-events:none;border-radius:34px;background:#04060e59;box-shadow:0 10px 26px 2px #04060e8c,0 34px 90px 26px #04060e85;transition:top calc(.42s / var(--pk-rate,1)) cubic-bezier(.4,.1,.3,1) calc(.16s / var(--pk-rate,1)),height calc(.42s / var(--pk-rate,1)) cubic-bezier(.4,.1,.3,1) calc(.16s / var(--pk-rate,1))}
    .panel.shut .shade{transition-delay:0s}
    .cap{position:absolute;top:var(--cap-top,0px);align-self:center;z-index:3;display:flex;align-items:center;gap:4px;padding:2px 6px;height:33px;translate:0 0;transform:translateX(min(26%,3vw));background:linear-gradient(var(--lip),var(--plastic) 18%,var(--plastic) 82%,var(--rim));border:1.5px solid var(--rim);box-shadow:inset 0 1px 0 #fff6,0 2px 3px #45132440;border-radius:13px 13px 7px 7px;pointer-events:auto;touch-action:none;user-select:none;transition:translate calc(.56s / var(--pk-rate,1)) cubic-bezier(.3,.8,.3,1)}
    .panel[data-model=hoenn] .cap{transform:translateX(-37%);--plastic:#ff732b}
    .panel[data-model=johto] .cap{margin-left:var(--crown-offset,54%);transform:translateY(29px);border-radius:10px;width:84px;gap:1px;padding:0 2px}
    .panel.shut .cap{translate:0 var(--case-drop,0px);transition-duration:calc(.42s / var(--pk-rate,1));transition-timing-function:cubic-bezier(.4,.1,.4,1)}
    .panel.direct :is(.cap,.shade){transition:none}
    /* 城都上盖会整个掀起：提手标签先隐去，等盖子停稳再出现，不会脱离机身飘着 */
    .panel[data-model=johto] .cap{transition:none;animation:cap-up calc(.66s / var(--pk-rate,1)) both}
    .panel[data-model=johto].shut .cap{animation:cap-down calc(.46s / var(--pk-rate,1)) both}
    .panel.direct .cap{animation:none!important}
    @keyframes cap-up{0%,68%{opacity:0;translate:0 9px}100%{opacity:1;translate:0 0}}
    @keyframes cap-down{0%{opacity:0;translate:0 var(--case-drop,0px)}72%{opacity:0;translate:0 calc(var(--case-drop,0px) - 6px)}100%{opacity:1;translate:0 var(--case-drop,0px)}}
    .handle,.fold{display:grid;place-items:center;min-height:29px;position:relative;border-radius:9px;touch-action:manipulation}
    .handle{width:48px;color:var(--rim);pointer-events:none;cursor:default}
    .panel[data-model=johto] .handle{width:38px}
    .handle:before{content:'';width:32px;height:10px;background:radial-gradient(circle,var(--rim) 1.5px,transparent 1.7px) 0 0/6px 5px;filter:drop-shadow(0 1px #fff5)}
    .fold{width:36px;color:#21343f}
    .fold:before{content:'';position:absolute;inset:4px 0;border-radius:12px;border:1px solid var(--rim);background:linear-gradient(#fff,#dfe8ee 45%,#aebfc9);box-shadow:0 2px var(--rim),inset 0 1px #fff}
    .fold:after{content:'';width:13px;height:3px;border-radius:2px;background:currentColor;z-index:1;pointer-events:none}
    .fold:active{transform:translateY(1px)}
    .viewport{overflow:hidden;overscroll-behavior:contain;min-height:0;height:100%;scrollbar-width:none;pointer-events:auto;background:transparent}
    .viewport::-webkit-scrollbar{display:none}
    iframe{display:block;width:100%;height:100%!important;border:none;margin:0;background:transparent;color-scheme:normal}
    /* 关都整机盖板：独立一层，翻起来不会被图鉴窗口裁断 */
    .lid{position:absolute;z-index:2;pointer-events:none;perspective:var(--depth,1500px);perspective-origin:calc(100% + 3px) 46%}
    .lid.shut{pointer-events:auto;cursor:pointer}
    .lid .cast,.leaf,.leaf>*{position:absolute;inset:0}
    .lid .cast{background:linear-gradient(90deg,#1405081a,#14050899 55%,#140508d9);opacity:0}
    .leaf{transform-style:preserve-3d;transform-origin:calc(100% + 3px) 50%}
    .leaf>.front{transform:translateZ(7px)}
    .leaf>.edge{right:auto;width:7px;transform-origin:0 50%;transform:rotateY(-90deg);background:linear-gradient(90deg,#a3172b,#ff8a86 46%,#d42a3d);border-radius:3px}
    .leaf svg{display:block}
    .front .dusk{position:absolute;inset:0;background:#1d0209;opacity:0}
    .sheen{position:absolute;z-index:2;pointer-events:none;overflow:hidden;opacity:0;visibility:hidden}
    .sheen i{position:absolute;top:-20%;bottom:-20%;left:0;width:46%;background:linear-gradient(90deg,#fff0,#ffffff70 46%,#ffffffb0 52%,#ffffff40 60%,#fff0);transform:translateX(-130%) skewX(-18deg);will-change:transform}
    .wait{margin:13px auto 0;max-width:94%;padding:36px 18px;border-radius:21px;display:grid;justify-items:center;gap:14px;text-align:center;color:#fff;background:var(--plastic);border:2px solid var(--rim)}
    .retry{font-size:13px;min-height:40px;padding:0 14px;border-radius:14px;background:#77203666}
    @media(max-width:520px),(max-height:480px){.orb{width:54px;height:54px}.twin{width:108px;height:108px}.handle,.fold{min-height:39px}.fold{width:42px}.fold:before{inset:7px 2px}.cap{height:38px;gap:8px}}
    @media(prefers-reduced-motion:reduce){.orb,.orb *,.panel,.panel *{transition:none!important;animation:none!important}}
    </style>
    <button type="button" class="orb" aria-controls="dock" aria-haspopup="dialog" aria-expanded="false"><span class="ring" aria-hidden="true"></span><span class="base" aria-hidden="true">${capsule.base}</span><span class="art" aria-hidden="true"></span><span class="glass" aria-hidden="true">${capsule.glass}</span></button>
    <span class="twin" aria-hidden="true"></span>
    <div class="stage"><section class="panel" id="dock" role="dialog" aria-labelledby="caption" aria-modal="false" style="visibility:hidden" inert>
    <div class="shade" aria-hidden="true"></div>
    <div class="cap"><span class="name" id="caption" aria-live="polite"></span><button class="handle" type="button" aria-hidden="true" tabindex="-1" inert></button><button class="fold" type="button" aria-label="收起图鉴" title="收起图鉴"></button></div>
    <div class="viewport"><div class="wait" role="status"><span></span><button type="button" class="retry" hidden>重新连接</button></div></div>
    <div class="lid" aria-hidden="true" hidden><div class="cast"></div><div class="leaf"><div class="front"></div><i class="edge"></i></div></div>
    <div class="sheen" aria-hidden="true"><i></i></div>
    </section></div>`;
    doc.body.append(node);
    const $=s=>ui.querySelector(s);
    const button=$('.orb'),ring=$('.ring'),face=$('.art'),stage=$('.stage'),panel=$('.panel'),scroll=$('.viewport'),fold=$('.fold'),wait=$('.wait'),retry=$('.retry');
    let region='',open=false,dead=false,drag=null,point=null,skip=false,frame=null,root=null,watch=null,controller=null,regional=null;
    let loading=0,navJob=0,navRaf=0,waitJob=0,prewarmJob=0,openTimer=0,closeTimer=0,job=0,chatKey=null,unhook=null,lateCheck=0;
    const reduce=()=>host.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const events=new host.AbortController();
    const listen=(target,type,fn,options={})=>target?.addEventListener(type,fn,{...options,signal:events.signal});
    const limit=n=>Math.min(1,Math.max(0,n));
    const viewport=()=>{const v=host.visualViewport;return {x:v?.offsetLeft||0,y:v?.offsetTop||0,w:v?.width||doc.documentElement.clientWidth||host.innerWidth,h:v?.height||doc.documentElement.clientHeight||host.innerHeight};};
    try{
      const p=JSON.parse(host.localStorage.getItem(posKey)||'null');
      if(Number.isFinite(p?.x)&&Number.isFinite(p?.y))point={x:limit(p.x),y:limit(p.y)};
    }catch{}
    function bounds(){
      const v=viewport(),s=button.offsetWidth||62;
      return {x:v.x+8,y:v.y+8,w:Math.max(1,v.w-s-16),h:Math.max(1,v.h-s-16),s};
    }
    function place(b=bounds()){
      let x=b.x+b.w*(point?.x??1),y=b.y+b.h*(point?.y??.47);
      if(!point){
        const t=doc.getElementById('pkm-kanto-ball')?.getBoundingClientRect();
        if(t?.width && x<t.right+4 && x+b.s>t.left-4 && y<t.bottom+4 && y+b.s>t.top-4){
          if(t.top-b.s-8>=b.y)y=t.top-b.s-8;else x=b.x;
        }
      }
      const l=Math.round(x)+'px',t=Math.round(y)+'px';
      if(button.style.left!==l)button.style.left=l;
      if(button.style.top!==t)button.style.top=t;
    }
    function layout(){
      place();
      // R6 精灵球 placePanel 的可见聊天区域和安全边距。只取同一中心点，原机身按自身长宽比适配。
      const v=viewport(),chat=chatAnchor(),r=chat?.getBoundingClientRect();
      let l=v.x,t=v.y,b=v.y+v.h,rt=v.x+v.w;
      if(r){
        const x0=Math.max(l,r.left),x1=Math.min(rt,r.right),y0=Math.max(t,r.top),y1=Math.min(b,r.bottom);
        if(x1-x0>160&&y1-y0>160){l=x0;rt=x1;t=y0;b=y1}
      }
      const width=rt-l,compact=width<=680||(width<1000&&host.matchMedia('(pointer:coarse)').matches);
      const edge=compact?8:14,style=host.getComputedStyle(stage);
      const safe=key=>Math.max(edge,parseFloat(style[key])||0);
      l+=safe('scrollPaddingLeft');rt-=safe('scrollPaddingRight');
      t+=safe('scrollPaddingTop');b-=safe('scrollPaddingBottom');
      Object.assign(stage.style,{left:l+'px',top:t+'px',width:Math.max(1,rt-l)+'px',height:Math.max(1,b-t)+'px'});
      if(root)fitDevice();
    }
    let layoutId=0;
    function resized(){if(!layoutId)layoutId=host.requestAnimationFrame(()=>{layoutId=0;if(!dead)layout()})}
    listen(host,'resize',resized);
    const anchorObserver=new host.ResizeObserver(resized);
    let anchor=null;
    function chatAnchor(){
      const next=doc.getElementById('chat')||doc.getElementById('chat-container')||doc.querySelector('.chat');
      if(next!==anchor){
        anchorObserver.disconnect();anchor=next;
        if(anchor)anchorObserver.observe(anchor);
        if(open)resized();
      }
      return anchor;
    }
    listen(host,'scroll',()=>{if(open)resized()},{passive:true});
    listen(host.visualViewport,'resize',resized);
    listen(host.visualViewport,'scroll',resized);
    listen(button,'pointerdown',e=>{
      if(e.button!==0||e.isPrimary===false||drag||open)return;
      skip=false;
      const r=button.getBoundingClientRect();
      clearTapFrame();drag={id:e.pointerId,pressed:e.timeStamp,x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,moved:false,old:point};
      try{button.setPointerCapture(e.pointerId);}catch{}
    });
    let placeFrame=0,tapFrame=0,afterMove=false;
    function clearTapFrame(){
      if(tapFrame)host.cancelAnimationFrame(tapFrame);
      tapFrame=0;
    }
    function placeDrag(){
      placeFrame=0;
      if(!drag?.moved||dead)return;
      const b=bounds();
      point={x:limit((drag.px-drag.dx-b.x)/b.w),y:limit((drag.py-drag.dy-b.y)/b.h)};
      place(b);
    }
    listen(host,'pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
      if(!drag.moved){drag.moved=true;skip=true;button.classList.add('moving');}
      drag.px=e.clientX;drag.py=e.clientY;
      if(!placeFrame)placeFrame=host.requestAnimationFrame(placeDrag);
    },{capture:true});
    function endDrag(e){
      if(!drag||drag.id!==e.pointerId)return;
      if(placeFrame){
        host.cancelAnimationFrame(placeFrame);placeFrame=0;
        if(e.type!=='pointercancel')placeDrag();
      }
      const done=drag;drag=null;button.classList.remove('moving');
      if(done.moved)afterMove=true;
      else if(afterMove&&e.type==='pointerup'&&e.pointerType==='touch'&&e.timeStamp-done.pressed<480&&Math.hypot(e.clientX-done.x,e.clientY-done.y)<5){
        // 手机拖动后偶尔只发出下一次点按的 down/up。正常 click 会先取消这一帧的补偿。
        afterMove=false;
        tapFrame=host.requestAnimationFrame(()=>{
          tapFrame=0;
          if(dead||open||drag||!button.isConnected)return;
          skip=true;byKey=false;show();
        });
      }
      if(e.type==='pointercancel'){point=done.old;place();skip=true;}
      else if(done.moved){try{host.localStorage.setItem(posKey,JSON.stringify(point));}catch{}}
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(host,type,endDrag,{capture:true});
    listen(button,'contextmenu',e=>e.preventDefault());
    let byKey=false;
    const focusOn=el=>el.focus({preventScroll:true,focusVisible:byKey});
    listen(button,'click',e=>{clearTapFrame();if(skip&&e.detail){skip=false;return;}afterMove=false;byKey=!e.detail;show();});
    listen(fold,'click',e=>{byKey=!e.detail;hide();});
    listen(retry,'click',()=>connect(false,false));
    function escape(e){
      if(!open||e.defaultPrevented||e.key!=='Escape'||doc.fullscreenElement||doc.querySelector('#pkx-mapfs,#pkm-regional-dex-confirm,#pkm-kanto-modal,[role=dialog][aria-modal=true]:not([hidden])'))return;
      e.preventDefault();byKey=true;hide();
    }
    listen(host,'keydown',escape);
    const context=()=>{try{return host.SillyTavern?.getContext?.()||owner.SillyTavern?.getContext?.()||{};}catch{return {};}};
    function current(){
      const messages=context().chat;
      let data;
      for(let i=(messages?.length||0)-1;i>=0;i--){
        const m=messages[i];data=m?.variables?.[m.swipe_id??0]?.stat_data?.pkm;
        if(data)break;
      }
      if(!data){try{data=host.PKMKanto?.read?.();}catch{}}
      const k=data?.integration?.activeRegionalDex;
      const n=Number(data?.player?.bag?.[labels[k]]);
      return (k==='johto'||k==='hoenn')&&Number.isFinite(n)&&n>0?k:'kanto';
    }
    /* ===== 出舱、翻盖、归舱 ===== */
    const twin=$('.twin'),shade=$('.shade'),sheen=$('.sheen'),lidBox=$('.lid'),leaf=$('.leaf'),cast=$('.cast');
    let air=null,lidArt='',lidRun=[],lidShut=false;
    const ms=n=>Math.round(n/timeScale());
    // 合拢后的整机在面板里的位置。城都取折叠后的机身，丰缘取带转盘的外壳，关都就是整机。
    function caseRect(){
      const row=root?.querySelector('.regional-native-status:not([hidden])')||root,dex=row?.querySelector('.pkdex');
      const el=dex?.querySelector('#johtoCard .jc-body,#hoennCard .hc-device')||dex,r=el?.getBoundingClientRect();
      return r?.width>30?{x:r.left,y:r.top,w:r.width,h:r.height}:{x:0,y:0,w:panel.offsetWidth||300,h:panel.offsetHeight||300};
    }
    const fitShadeSoon=open=>host.requestAnimationFrame(()=>{if(!dead&&root)fitShade(open);});
    function fitShade(open){
      const c=caseRect();
      if(region==='johto'){
        if(open){const h=panel.offsetHeight;c.y=h*.07;c.h=h*.86;}
        else{
          // 折叠还在进行时，机身正往中间移动：按它最终停下的位置算。
          const jc=root?.querySelector('.regional-native-status:not([hidden]) #johtoCard'),z=Number(jc?.closest('.regional-native-status').style.zoom)||1,v=k=>Number.parseFloat(root.style.getPropertyValue(k))||0;
          const now=jc&&host.getComputedStyle(jc.querySelector('.jc-assembly')).transform,ty=now&&now!=='none'?Number(now.match(/[-\d.e]+/g).slice(-3)[now.startsWith('matrix3d')?0:2])||0:0;
          if(jc)c.y+=((v('--jr-flap-height')-v('--jr-lid-height'))*.5+9-ty)*z;
        }
      }
      const r=region==='hoenn'?Math.round(c.h/2):0;
      Object.assign(shade.style,{left:c.x+10+'px',top:c.y+14+'px',width:c.w-20+'px',height:c.h-22+'px',borderRadius:r?`${r}px 26px 26px ${r}px`:region==='johto'?'20px':'34px'});
    }
    const orbAt=()=>{const r=button.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,k:button.offsetWidth/96*MINI};};
    function sweep(delay,time){
      const c=caseRect();
      Object.assign(sheen.style,{left:c.x+'px',top:c.y+'px',width:c.w+'px',height:c.h+'px',
        borderRadius:region==='kanto'?'22px 13px 20px 28px':region==='johto'?'10px':`${c.h*.5}px 10px 10px ${c.h*.5}px`});
      const span=(c.w/(c.w*.46))*100+40;
      sheen.style.visibility='visible';
      const a=sheen.firstElementChild.animate([{transform:'translateX(-130%) skewX(-18deg)'},{transform:`translateX(${span}%) skewX(-18deg)`}],{duration:ms(time),delay:ms(delay),easing:'cubic-bezier(.4,0,.5,1)',fill:'both'});
      const b=sheen.animate([{opacity:0},{opacity:.75,offset:.3},{opacity:.55,offset:.7},{opacity:0}],{duration:ms(time),delay:ms(delay),fill:'both'});
      b.onfinish=()=>{a.cancel();b.cancel();sheen.style.visibility='hidden';};
      return [a,b];
    }
    function flight(enter,done){
      const mid=air?.pose();air?.stop();
      const c=caseRect(),p=panel.getBoundingClientRect(),o=orbAt(),m=mini[region]||mini.kanto;
      const cx=c.x+c.w/2,cy=c.y+c.h/2,dx=o.x-p.left-cx,dy=o.y-p.top-cy;
      const s0=Math.sqrt(m[2]*o.k/c.w*(m[3]*o.k/c.h)),side=dx<0?-1:1,far=Math.hypot(dx,dy);
      const dock={x:dx,y:dy,l:Math.log(s0),rx:-20,ry:-34*side,rz:13*side},home={x:0,y:0,l:0,rx:0,ry:0,rz:0};
      const A=mid||(enter?dock:home),B=enter?home:dock,lift=mid?0:Math.min(92,26+far*.14),N=34,time=ms(enter?700:430);
      const pose=u=>{
        let e,g,t;
        if(enter){e=spring((u-.02)/.98,6.3,4.2);g=spring(u,5.7,4.3);t=spring((u-.02)/.98,5.1,5);}
        else{
          const v=Math.max(0,(u-.13)/.87),pre=u<.26?Math.sin(Math.PI*u/.26):0;
          e=Math.pow(v,2.25);g=Math.pow(v,1.85)-.006*pre;t=Math.pow(v,1.5)-.02*pre;
        }
        const mix=(k,w)=>A[k]+(B[k]-A[k])*w,arc=Math.sin(Math.PI*Math.min(1,Math.max(0,e)));
        return {x:mix('x',e),y:mix('y',e)-lift*arc,l:mix('l',g),rx:mix('rx',t),ry:mix('ry',t),rz:mix('rz',t)};
      };
      const css=(q,k,x,y)=>`translate(${(q.x+x).toFixed(2)}px,${(q.y+y).toFixed(2)}px) perspective(1200px) rotateX(${q.rx.toFixed(2)}deg) rotateY(${q.ry.toFixed(2)}deg) rotateZ(${q.rz.toFixed(2)}deg) scale(${(Math.exp(q.l)*k).toFixed(5)})`;
      const ramp=(u,a,b)=>smooth((u-a)/(b-a)),body=[],mark=[],dark=[];
      for(let i=0;i<=N;i++){
        const u=i/N,q=pose(u);
        // 小图标和真机走同一条轨迹、同一个大小，在最小的时候交接，看起来始终是同一台机器。
        body.push({transform:css(q,1,0,0),opacity:mid?1:enter?ramp(u,.02,.11):1-ramp(u,.87,.97)});
        mark.push({transform:css(q,.5/s0,-dx,-dy),opacity:mid&&enter?0:enter?1-ramp(u,.09,.2):ramp(u,.8,.9)});
        dark.push({opacity:enter?ramp(u,.16,.62):1-ramp(u,.12,.6)});
      }
      panel.style.transformOrigin=cx+'px '+cy+'px';
      const half=(button.offsetWidth||62);
      Object.assign(twin.style,{left:o.x-half+'px',top:o.y-half+'px',visibility:'visible'});
      panel.classList.add('flying');
      const opt={duration:time,easing:'linear',fill:'both'},runs=[panel.animate(body,opt),twin.animate(mark,opt),shade.animate(dark,opt)];
      const self={
        pose:()=>pose(Math.min(1,Math.max(0,(Number(runs[0].currentTime)||0)/time))),
        stop(){if(air===self)air=null;runs[0].onfinish=null;for(const r of runs)r.cancel();twin.style.visibility='hidden';panel.classList.remove('flying');panel.style.transformOrigin='';}
      };
      air=self;
      runs[0].onfinish=()=>{if(air!==self)return;self.stop();done?.();};
      return self;
    }
    /* 球舱的反应：弹出时被蹬一下、光圈外扩；接住时压扁再回弹。 */
    function ripple(wide,time){
      ring.animate([{transform:'scale(.86)',opacity:.85},{transform:`scale(${wide})`,opacity:0}],{duration:ms(time),easing:'cubic-bezier(.16,.7,.3,1)'});
    }
    function leaveOrb(){
      button.classList.add('empty');button.classList.remove('away');
      for(const el of button.querySelectorAll('.base,.glass'))el.animate([{transform:'scale(.95)'},{transform:'scale(.88)',offset:.22},{transform:'scale(1.07)',offset:.6},{transform:'none'}],{duration:ms(300),easing:'ease-out'});
      ripple(1.9,520);
      host.clearTimeout(orbTimer);
      orbTimer=host.setTimeout(()=>{orbTimer=0;if(open&&!dead)button.classList.add('away');},ms(230));
    }
    function awaitOrb(){
      host.clearTimeout(orbTimer);orbTimer=0;
      button.classList.add('empty');button.classList.remove('away');
    }
    function dockOrb(){
      host.clearTimeout(orbTimer);orbTimer=0;
      button.classList.remove('empty','away');
      if(reduce())return;
      const hit=[{transform:'scale(1.13,.86)'},{transform:'scale(.93,1.08)',offset:.3},{transform:'scale(1.04,.97)',offset:.58},{transform:'scale(.99,1.01)',offset:.8},{transform:'none'}];
      for(const el of button.querySelectorAll('.base,.glass'))el.animate(hit,{duration:ms(440),easing:'ease-out'});
      face.animate([{transform:'translateY(5px) scale(1.04,.86)'},{transform:'translateY(-5px) scale(.96,1.07)',offset:.34},{transform:'translateY(1.500px) scale(1.02,.98)',offset:.64},{transform:'none'}],{duration:ms(520),easing:'ease-out'});
      ripple(1.62,460);
    }
    let orbTimer=0;
    /* 关都盖板：绕右侧铰链开合。角度、受光、投影一起算，厚度由侧边补上。 */
    function sizeLid(dex,z){
      const r=dex.getBoundingClientRect(),w=Math.round(r.width),t=Math.round(38*z),h=Math.round(r.height)-t;
      if(w<60||h<80)return;
      Object.assign(lidBox.style,{left:r.left+'px',top:r.top+t+'px',width:w+'px',height:h+'px'});
      lidBox.style.setProperty('--depth',Math.round(Math.max(1300,w*3.7))+'px');
      const key=w+'/'+h+'/'+z;
      if(key===lidArt)return;
      lidArt=key;
      const art=kantoCover(w,h,z);
      $('.front').innerHTML=art.front+'<i class="dusk"></i>';
      for(const el of [$('.dusk'),cast])el.style.clipPath=`path("${art.path}")`;
      Object.assign($('.edge').style,{left:4*z+'px',top:30*z+'px',bottom:22*z+'px'});
    }
    const LIFT=90;
    function kantoLid(shut,still){
      for(const a of lidRun)a.cancel();
      lidRun=[];lidShut=shut;
      lidBox.classList.toggle('shut',shut);
      lidBox.hidden=false;
      if(still){lidBox.hidden=!shut;return;}
      const N=30,time=ms(shut?390:580),turn=[],lit=[],drop=[],seen=[];
      for(let i=0;i<=N;i++){
        const u=i/N,e=shut?1-Math.pow(u,1.8):smooth(Math.pow(u,.9)),a=LIFT*e,s=Math.sin(a*Math.PI/180);
        turn.push({transform:`rotateY(${a.toFixed(2)}deg)`});
        lit.push({opacity:(.66*Math.pow(s,1.25)).toFixed(3)});
        drop.push({opacity:Math.max(0,1-a/80).toFixed(3)});
        seen.push({opacity:(1-smooth((a-79)/10.5)).toFixed(3)});
      }
      const opt={duration:time,easing:'linear',fill:'both'};
      lidRun=[leaf.animate(turn,opt),$('.dusk').animate(lit,opt),cast.animate(drop,opt),lidBox.animate(seen,opt)];
      const mine=lidRun;
      lidRun[0].onfinish=()=>{
        if(lidRun!==mine)return;
        for(const a of mine)a.cancel();
        lidRun=[];lidBox.hidden=!lidShut;
        if(lidShut&&open)thud();
      };
    }
    const thud=()=>panel.animate([{transform:'none'},{transform:'translateY(2.500px) scale(.994)',offset:.3},{transform:'none'}],{duration:ms(210),easing:'ease-out'});
    listen(lidBox,'click',()=>{if(open&&lidShut)watch?.toggleLid?.();});
    function paint(k){
      if(!Object.hasOwn(labels,k)||region===k)return;
      const first=!region;region=k;
      button.dataset.region=k;button.title=labels[k]+' · 点击打开，拖动移位';
      button.setAttribute('aria-label','打开'+labels[k]);
      if(!face.firstElementChild)face.innerHTML=art;
      const use=face.querySelector('[data-current-device]');
      use.setAttribute('href','#j-'+k);use.setAttribute('transform',miniPose(k));
      twin.dataset.region=k;twin.innerHTML=`<svg viewBox="0 0 96 96"><use href="#j-${k}" transform="${miniPose(k)}"/></svg>`;
      $('.name').textContent=labels[k];panel.dataset.model=k;
      if(frame)frame.title=labels[k];
      if(!first&&!open&&!reduce())face.animate?.([{transform:'scale(.72) rotate(-10deg)'},{transform:'scale(1.1) rotate(4deg)',offset:.68},{transform:'none'}],{duration:310,easing:'ease-out'});
    }
    const popupPages=['tr','dex'],statusPages=['bag','aff','map','near'];
    const screens=new Map();
    let previousPocket='dex';
    function markPage(p){previousPocket=p;}
        const gearStyle="@property --jr-bg-top{syntax:\"*\";inherits:false;}@property --jr-bg-bot{syntax:\"*\";inherits:false;}@property --jr-rim{syntax:\"*\";inherits:false;}@property --jr-gloss{syntax:\"*\";inherits:false;}@property --jr-lip{syntax:\"*\";inherits:false;}@property --jr-edge{syntax:\"*\";inherits:false;}@property --jr-h{syntax:\"*\";inherits:false;}@property --jr-well{syntax:\"*\";inherits:false;}@property --jr-fold-h{syntax:\"*\";inherits:false;}@layer jrGear{\n@supports (contain-intrinsic-block-size:auto 58px){\n #pkdex-v121-root .jr-panel .items .item:nth-child(n+13){content-visibility:auto!important;contain-intrinsic-block-size:auto 58px!important}\n #pkdex-v121-root .jr-panel .aff-list .aff:nth-child(n+13){content-visibility:auto!important;contain-intrinsic-block-size:auto 92px!important}\n}\n#pkdex-v121-root[data-journey-view=status]{display:flow-root!important}\n#pkdex-v121-root[data-journey-view=status]>.regional-native-status:not([hidden]){display:flow-root!important;margin:0!important;padding:0!important;border:none!important}\n.jr-panel,.jr-panel *{box-sizing:border-box!important}\n.jr-panel{\n --jr-bg-top:rgb(250 251 253);--jr-bg-bot:rgb(226 232 242);--jr-ink:rgb(26 32 44);--jr-muted:rgba(26,32,44,.66);--jr-rim:rgba(255,255,255,.94);--jr-border:rgba(40,50,68,.16);\n --jr-edge:rgba(34,44,64,.34);--jr-well:rgba(255,255,255,.9);--jr-fog:rgba(250,251,254,1);--jr-rail:rgba(226,52,68,.065);--jr-card:rgba(255,255,255,.84);--jr-card-hover:rgba(255,255,255,.96);\n --jr-tab-on-bg:rgba(255,255,255,.98);--jr-tab-on-fg:rgb(26 32 44);--jr-badge-bg:rgba(228,52,68,.11);--jr-badge-fg:rgb(186 26 44);--jr-map-b:#c23c2a;--jr-led:rgb(236 52 68);\n --jr-pill-top:#ff5f6e;--jr-pill-bot:#dc2c3e;--jr-pill-border:#76121e;--jr-pill-shadow:#680f1a;--jr-pill-glow:rgba(235,52,70,.42);--jr-pill-fg:#fff;--jr-pill-in:rgba(255,235,238,.68);\n --jr-pad:8px;--jr-r:24px;--jr-in:calc(var(--jr-r) - var(--jr-pad));\n --jr-cap:clamp(236px,calc(var(--pkdex-view-height,800px)*.52),420px);\n --jr-map:min(calc(230px + 32cqi),max(300px,var(--jr-room,calc(var(--pkdex-view-height,800px)*.78))));\n display:flex!important;flex-direction:column!important;isolation:isolate!important;position:relative!important;transform:none!important;inset:auto!important;\n width:calc(100% - 4px)!important;height:auto!important;max-width:760px!important;max-height:none!important;min-width:0!important;min-height:0!important;\n margin:8px auto 14px!important;padding:0 var(--jr-pad) var(--jr-pad)!important;gap:0!important;border:0!important;border-radius:var(--jr-r)!important;\n background:\n  radial-gradient(120% 92px at 50% 0,rgba(255,255,255,var(--jr-gloss,.5)),transparent 100%),\n  linear-gradient(180deg,var(--jr-bg-top) 0%,var(--jr-bg-bot) 100%)!important;\n color:var(--jr-ink)!important;\n box-shadow:0 0 0 1px var(--jr-edge),inset 0 1.5px 0 var(--jr-rim),inset 0 0 0 1px rgba(255,255,255,var(--jr-lip,.34)),inset 0 -2px 3px rgba(6,14,30,.12),\n  0 1px 1px 1px rgba(4,10,22,.10),0 6px 12px -5px rgba(4,10,22,.24),0 22px 34px -22px rgba(4,10,22,.46)!important;\n overflow:hidden!important;overflow:clip!important;user-select:none!important;-webkit-user-select:none!important;container-type:inline-size!important;\n font:400 14px/1.5 \"PingFang SC\",\"Hiragino Sans GB\",\"Microsoft YaHei\",system-ui,sans-serif!important\n}\n.jr-panel::before,.jr-panel::after,.jr-panel .dx-head::before,.jr-panel .dx-head::after{display:none!important}\n.jr-panel [data-jr-through]{display:contents!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;overflow:visible!important;transform:none!important;clip-path:none!important;animation:none!important}\n.jr-panel [data-jr-through]::before,.jr-panel [data-jr-through]::after,.jr-panel>:not([data-jr-through],.dx-tabs,.dx-head,.dx-screen),.jr-panel [data-jr-through]>:not([data-jr-through],.dx-tabs,.dx-head,.dx-screen){display:none!important}\n.jr-panel .dx-head{order:0!important;display:flex!important;flex:none!important;align-items:center!important;position:relative!important;inset:auto!important;gap:10px!important;margin:0!important;width:auto!important;height:auto!important;min-height:48px!important;padding:8px 2px 2px 8px!important;background:transparent!important;border:0!important;box-shadow:none!important;color:var(--jr-ink)!important;transform:none!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}\n.jr-panel .dx-head>*:not(.jr-title,.dx-fold){display:none!important}\n.jr-panel .jr-title{flex:1!important;min-width:0!important;display:flex!important;align-items:center!important;gap:10px!important;color:var(--jr-ink)!important;line-height:1.35!important}\n.jr-panel .at-ball{width:30px!important;height:30px!important;flex:none!important;border-radius:50%!important;position:relative!important;display:grid!important;place-items:center!important;background:none!important;box-shadow:0 0 0 1px var(--jr-edge),0 4px 8px -2px rgba(8,14,28,.38)!important;will-change:transform!important}\n.jr-panel .at-ball svg{width:100%!important;height:100%!important;display:block!important;overflow:visible!important}\n.jr-panel .at-place{flex:1!important;min-width:0!important;font-size:16px!important;font-weight:800!important;letter-spacing:.03em!important;color:var(--jr-ink)!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}\n.jr-panel .at-time{flex:none!important;max-width:56%!important;display:inline-flex!important;align-items:center!important;gap:7px!important;padding:4px 11px!important;border-radius:999px!important;background:var(--jr-rail)!important;border:0!important;box-shadow:inset 0 0 0 1px var(--jr-border),inset 0 1.5px 2px rgba(0,0,0,.08)!important;color:var(--jr-ink)!important;font:700 12px/1.35 \"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif!important;font-variant-numeric:tabular-nums!important}\n.jr-panel .at-time[hidden]{display:none!important}\n.jr-panel .at-time-dot{width:6px!important;height:6px!important;border-radius:50%!important;flex:none!important;background:var(--jr-led)!important;box-shadow:0 0 6px var(--jr-led)!important}\n.jr-panel .at-time span{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}\n.jr-panel .dx-head .dx-fold{position:relative!important;inset:auto!important;grid-area:auto!important;justify-self:auto!important;align-self:center!important;flex:none!important;width:34px!important;min-width:34px!important;height:34px!important;min-height:34px!important;display:grid!important;place-items:center!important;place-content:center!important;border-radius:50%!important;border:0!important;background:transparent!important;box-shadow:none!important;color:var(--jr-ink)!important;cursor:pointer!important;padding:0!important;margin:0!important;font-size:0!important;transform:none!important;appearance:none!important;touch-action:manipulation!important;transition:background .16s ease!important}\n.jr-panel .dx-head .dx-fold::after{content:\"\"!important;position:absolute!important;inset:-5px!important}\n.jr-panel .dx-head .dx-fold:hover{background:var(--jr-card)!important}\n.jr-panel .dx-head .dx-fold:focus-visible{outline:2px solid var(--jr-led)!important;outline-offset:1px!important}\n.jr-panel .dx-head .dx-fold::before{display:block!important;position:static!important;content:\"\"!important;width:8px!important;height:8px!important;border:solid currentColor!important;border-width:0 2px 2px 0!important;border-radius:1px!important;background:none!important;opacity:.72!important;transform:translateY(3px) rotate(225deg)!important;transition:transform .26s cubic-bezier(.3,1.3,.5,1)!important}\n.jr-panel.folded .dx-head .dx-fold::before{transform:translateY(-3px) rotate(45deg)!important}\n.jr-panel .dx-tabs{--pk-pad-x:15px;--pk-pad-t:10px;--pk-pad-b:14px;order:1!important;position:relative!important;inset:auto!important;z-index:1!important;isolation:isolate!important;contain:layout paint style!important;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;grid-template-rows:1fr!important;align-items:stretch!important;flex:none!important;width:auto!important;min-height:0!important;height:var(--jr-tab-h,clamp(92px,15.4cqi,112px))!important;margin:0 calc(var(--jr-pad)*-1)!important;padding:var(--pk-pad-t) var(--pk-pad-x) var(--pk-pad-b)!important;gap:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;overflow:hidden!important;cursor:pointer!important;touch-action:pan-y!important;user-select:none!important;pointer-events:auto!important;opacity:1!important;transform:none!important;-webkit-tap-highlight-color:transparent!important}\n.jr-panel .dx-tabs::before,.jr-panel .dx-tabs::after{display:none!important}\n.jr-panel .dx-tabs.jr-dragging,.jr-panel .dx-tabs.jr-dragging button[data-t]{cursor:grabbing!important}\n#pkdex-v121-root .jr-panel.folded:not([data-jr-folding]) :is(.dx-tabs,.dx-screen){display:none!important}\n.jr-panel[data-jr-folding]{max-height:var(--jr-fold-h)!important}\n.jr-panel.folded .dx-head{padding-bottom:0!important}\n.jr-panel .pk-dive-canvas{position:absolute!important;inset:0!important;left:0!important;top:0!important;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;display:block!important;z-index:0!important;pointer-events:none!important;image-rendering:pixelated!important}\n.jr-panel .dx-tabs button[data-t]{position:relative!important;inset:auto!important;z-index:2!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;min-width:0!important;max-width:none!important;min-height:0!important;width:100%!important;height:100%!important;margin:0!important;padding:3px 2px 2px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;cursor:pointer!important;appearance:none!important;-webkit-appearance:none!important;transform:none!important;text-shadow:none!important;touch-action:pan-y!important;pointer-events:auto!important}\n.jr-panel .dx-tabs button[data-t]>*{pointer-events:none!important}\n.jr-panel .dx-tabs button[data-t] small,.jr-panel .dx-tabs button:is([data-t=\"tr\"],[data-t=\"dex\"]),.jr-panel .dx-tabs button[data-t]::before,.jr-panel .dx-tabs button[data-t]::after{display:none!important}\n.jr-panel .dx-tabs button[data-t]:focus-visible{outline:2px solid #ffe169!important;outline-offset:-3px!important;border-radius:16px!important}\n.jr-panel .jr-icon{width:32px!important;height:32px!important;display:block!important;flex:none!important;stroke:none!important;fill:none!important;shape-rendering:crispEdges!important;filter:drop-shadow(0 2px 0 rgba(10,22,36,.52)) drop-shadow(0 0 5px rgba(210,248,255,.34))!important;transition:transform .22s cubic-bezier(.22,1.25,.36,1),filter .2s ease!important}\n.jr-panel .dx-tabs button[data-t]:hover .jr-icon{transform:translateY(-2px) scale(1.06)!important}\n.jr-panel .dx-tabs:not([data-preview]) button.on[data-t] .jr-icon,.jr-panel .dx-tabs[data-preview] button.jr-preview[data-t] .jr-icon{transform:translateY(-2px) scale(1.1)!important;filter:drop-shadow(0 3px 0 rgba(10,22,36,.58)) drop-shadow(0 0 9px rgba(255,240,165,.68))!important}\n.jr-panel .jr-key{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:20px!important;padding:2px 11px!important;border-radius:999px!important;background:rgba(12,28,44,.72)!important;border:0!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.26),0 2px 5px rgba(0,0,0,.26)!important;color:#fff!important;font:800 12.5px/1.2 \"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif!important;letter-spacing:.04em!important;white-space:nowrap!important;transition:background .18s ease,color .18s ease,transform .18s ease,box-shadow .18s ease!important}\n.jr-panel .dx-tabs:not([data-preview]) button.on[data-t] .jr-key,.jr-panel .dx-tabs[data-preview] button.jr-preview[data-t] .jr-key{background:linear-gradient(180deg,var(--jr-pill-top) 0%,var(--jr-pill-bot) 100%)!important;color:var(--jr-pill-fg)!important;box-shadow:0 0 0 1.5px var(--jr-pill-border),0 3px 0 .5px var(--jr-pill-shadow),0 5px 12px var(--jr-pill-glow),inset 0 1px 0 var(--jr-pill-in)!important;transform:scale(1.03)!important}\n#pkdex-v121-root .jr-panel .dx-screen{\n order:2!important;position:relative!important;inset:auto!important;display:block!important;flex:none!important;contain:layout paint style!important;\n width:100%!important;min-width:0!important;max-width:none!important;height:var(--jr-h,180px)!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;transform:none!important;\n border:0!important;border-radius:14px 14px var(--jr-in) var(--jr-in)!important;background:var(--jr-well)!important;background-image:none!important;color:var(--jr-ink)!important;box-shadow:none!important;\n overflow:hidden!important;overflow-anchor:none!important;scrollbar-gutter:auto!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important\n}\n#pkdex-v121-root .jr-panel .dx-screen::after{content:\"\"!important;display:block!important;position:absolute!important;inset:0!important;z-index:9!important;border-radius:inherit!important;pointer-events:none!important;background:none!important;box-shadow:inset 0 0 0 1px var(--jr-line,rgba(20,30,48,.2)),inset 0 2px 4px rgba(6,14,30,.16),inset 0 -1px 0 1px rgba(255,255,255,.05)!important}\n#pkdex-v121-root .jr-panel .dx-screen::before{content:\"\"!important;display:block!important;position:absolute!important;left:1px!important;right:1px!important;bottom:1px!important;top:auto!important;height:30px!important;z-index:8!important;border-radius:0 0 calc(var(--jr-in) - 1px) calc(var(--jr-in) - 1px)!important;pointer-events:none!important;background:linear-gradient(to top,var(--jr-fog),transparent)!important;opacity:0!important;transition:opacity .18s ease!important}\n#pkdex-v121-root .jr-panel .dx-screen[data-jr-more]:not([data-jr-follow])::before{opacity:1!important}\n.jr-panel .dx-screen>.pane:is([data-p=\"tr\"],[data-p=\"dex\"]){display:none!important}\n#pkdex-v121-root .jr-panel .dx-screen .pane[data-p]{\n position:absolute!important;inset:0 0 auto 0!important;width:100%!important;height:auto!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:var(--jr-cap)!important;\n margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;color:var(--jr-ink)!important;transform:none;\n overflow:hidden auto!important;overflow-anchor:none!important;scrollbar-width:thin!important;scrollbar-color:var(--jr-border) transparent!important;touch-action:pan-y;overscroll-behavior-y:auto;-webkit-overflow-scrolling:touch\n}\n#pkdex-v121-root .jr-panel .dx-screen .pane[data-p].on{display:block!important}\n#pkdex-v121-root .jr-panel .dx-screen .pane[data-p]:not(.on){display:none!important}\n#pkdex-v121-root .jr-panel .dx-screen .pane:is([data-p=map],[data-p=near]){max-height:none!important;overflow:hidden!important}\n#pkdex-v121-root .jr-panel .dx-screen .pane:is([data-p=map],[data-p=near])[data-built]:not(.on){display:block!important;visibility:hidden!important;pointer-events:none!important}\n#pkdex-v121-root[data-journey-view=status] .jr-panel .dx-screen[data-jr-follow]{isolation:isolate!important}\n#pkdex-v121-root[data-journey-view=status] .jr-panel .dx-screen[data-jr-follow]::after{pointer-events:auto!important}\n#pkdex-v121-root .jr-panel .dx-screen[data-jr-follow] .pane[data-p]:not([data-jr-moving]){visibility:hidden!important;pointer-events:none!important}\n#pkdex-v121-root[data-journey-view=status] .jr-panel .dx-screen[data-jr-follow] .pane[data-p][data-jr-moving]{display:block!important;visibility:visible!important;opacity:1!important;will-change:transform;transition:none!important;animation:none!important;backface-visibility:hidden}\n#pkdex-v121-root .jr-panel .dx-screen[data-jr-follow] .pane[data-jr-wait]:empty{min-height:150px!important}\n#pkdex-v121-root .jr-panel .dx-screen[data-jr-follow] .pane[data-jr-wait]:empty:before{content:attr(data-jr-wait);display:grid;place-items:center;height:150px;font:600 13px/1.6 system-ui;color:var(--jr-ink);letter-spacing:.03em}\n#pkdex-v121-root .jr-panel .dx-screen .bag{display:flex!important;flex-flow:column nowrap!important;gap:0!important;padding:0!important;height:auto!important;max-height:var(--jr-cap)!important;min-height:0!important;overflow:hidden!important}\n#pkdex-v121-root .jr-panel .dx-screen .pockets{display:flex!important;flex:none!important;flex-flow:row nowrap!important;align-items:stretch!important;justify-content:stretch!important;gap:3px!important;margin:9px 10px 2px!important;padding:3px!important;width:auto!important;height:auto!important;border:0!important;border-radius:12px!important;background:var(--jr-rail)!important;box-shadow:inset 0 1px 2px rgba(6,14,30,.07)!important;overflow:hidden!important}\n.jr-panel .dx-screen .pockets button{display:inline-flex!important;flex:1 1 auto!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:6px!important;min-width:0!important;min-height:32px!important;padding:4px 8px!important;border-radius:9px!important;border:0!important;background:transparent!important;box-shadow:none!important;color:var(--jr-muted)!important;font:700 13px/1.2 \"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif!important;white-space:nowrap!important;cursor:pointer!important;transition:background .16s ease,color .16s ease!important}\n.jr-panel .dx-screen .pockets button small{display:inline!important;color:inherit!important;opacity:.62!important;font:700 11.5px/1 ui-monospace,SFMono-Regular,Menlo,monospace!important;margin:0!important}\n.jr-panel .dx-screen .pockets button:hover{color:var(--jr-ink)!important}\n.jr-panel .dx-screen .pockets button.on{background:var(--jr-tab-on-bg)!important;color:var(--jr-tab-on-fg)!important;box-shadow:0 0 0 .5px var(--jr-border),0 2px 5px rgba(6,14,30,.13)!important}\n.jr-panel .dx-screen .pockets button.on::before{content:\"\"!important;width:6px!important;height:6px!important;flex:none!important;border-radius:50%!important;background:var(--jr-led)!important;box-shadow:0 0 5px var(--jr-led)!important}\n#pkdex-v121-root .jr-panel .dx-screen .items{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-auto-rows:max-content!important;align-content:start!important;gap:0 18px!important;flex:0 1 auto!important;min-height:0!important;max-height:none!important;height:auto!important;width:100%!important;border:0!important;border-radius:0!important;background:transparent!important;overflow:hidden auto!important;padding:4px 14px 8px!important;scrollbar-width:thin!important;scrollbar-color:var(--jr-border) transparent!important}\n.jr-panel .dx-screen .item{position:relative!important;display:grid!important;grid-template-columns:38px minmax(0,1fr) auto!important;align-items:center!important;gap:12px!important;min-height:56px!important;padding:8px 2px!important;width:100%!important;margin:0!important;border:0!important;border-radius:10px!important;background:transparent!important;color:var(--jr-ink)!important;box-shadow:none!important;text-align:left!important;transition:background .14s ease!important}\n.jr-panel .dx-screen .item::after{content:\"\"!important;position:absolute!important;left:52px!important;right:0!important;bottom:0!important;height:1px!important;background:var(--jr-border)!important;opacity:.75!important}\n.jr-panel .dx-screen .item:last-child::after{display:none!important}\n.jr-panel .dx-screen .bag .item[data-use-item]{cursor:pointer!important}\n@media(hover:hover){.jr-panel .dx-screen .bag .item[data-use-item]:hover{background:var(--jr-rail)!important;box-shadow:0 0 0 6px var(--jr-rail)!important;clip-path:inset(0 -6px)!important}}\n.jr-panel .dx-screen .ico{display:grid!important;place-items:center!important;width:38px!important;height:38px!important;border-radius:11px!important;border:0!important;background:var(--jr-rail)!important;box-shadow:inset 0 0 0 1px var(--jr-border)!important}\n.jr-panel .dx-screen .ico:empty::before{content:\"\"!important;display:block!important;width:21px!important;height:19.5px!important;background:center/contain no-repeat url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 13' shape-rendering='crispEdges'%3E%3Cpath fill='%23a3a9b8' d='M4 0h6v1h-6zM2 1h2v1h-2zM10 1h2v1h-2zM1 2h1v1h-1zM12 2h1v1h-1zM1 3h1v1h-1zM12 3h1v1h-1zM0 4h1v1h-1zM5 4h4v1h-4zM13 4h1v1h-1zM0 5h1v1h-1zM5 5h1v1h-1zM8 5h1v1h-1zM13 5h1v1h-1zM0 6h6v1h-6zM8 6h6v1h-6zM0 7h1v1h-1zM5 7h4v1h-4zM13 7h1v1h-1zM0 8h1v1h-1zM13 8h1v1h-1zM1 9h1v1h-1zM12 9h1v1h-1zM1 10h1v1h-1zM12 10h1v1h-1zM2 11h2v1h-2zM10 11h2v1h-2zM4 12h6v1h-6z'/%3E%3Cpath fill='%23cfd3dd' d='M4 1h6v1h-6zM2 2h10v1h-10zM2 3h10v1h-10zM1 4h4v1h-4zM9 4h4v1h-4zM1 5h4v1h-4zM9 5h4v1h-4z'/%3E%3C/svg%3E\")!important;opacity:.8!important}\n.jr-panel .dx-screen .item b{font:700 14px/1.4 \"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif!important;color:var(--jr-ink)!important}\n.jr-panel .dx-screen .item p{margin:1px 0 0!important;color:var(--jr-muted)!important;font-size:12px!important;line-height:1.45!important}\n.jr-panel .dx-screen .item em{display:inline-block!important;min-width:38px!important;white-space:nowrap!important;text-align:center!important;font-style:normal!important;padding:3px 9px!important;border-radius:999px!important;font:800 12.5px/1.35 ui-monospace,SFMono-Regular,Menlo,monospace!important;background:var(--jr-badge-bg)!important;border:0!important;color:var(--jr-badge-fg)!important}\n@container (min-width:620px){\n #pkdex-v121-root .jr-panel .dx-screen .items:has(>.item:nth-child(5)){grid-template-columns:repeat(2,minmax(0,1fr))!important}\n .jr-panel .dx-screen .items:has(>.item:nth-child(5))>.item:nth-last-child(2):nth-child(odd)::after{display:none!important}\n}\n.jr-panel .dx-screen .empty{padding:26px 16px!important;text-align:center!important;font-size:13px!important;color:var(--jr-muted)!important}\n#pkdex-v121-root .jr-panel .dx-screen .pane[data-p=aff]>.aff-bar{position:sticky!important;top:0!important;z-index:1!important;display:flex!important;justify-content:space-between!important;align-items:center!important;flex-wrap:nowrap!important;gap:8px!important;margin:0!important;padding:11px 14px 8px!important;background:linear-gradient(180deg,var(--jr-fog) 72%,transparent)!important;border:0!important;color:var(--jr-ink)!important;font-size:12.5px!important;font-weight:700!important}\n#pkdex-v121-root .jr-panel .dx-screen .aff-list{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(214px,1fr))!important;gap:8px!important;padding:2px 10px 11px!important;margin:0!important}\n.jr-panel .dx-screen .aff{display:grid!important;grid-template-columns:42px minmax(0,1fr)!important;align-items:start!important;gap:11px!important;padding:11px 12px!important;border:0!important;border-radius:13px!important;background:var(--jr-card)!important;color:var(--jr-ink)!important;box-shadow:0 0 0 1px var(--jr-border),0 3px 7px -4px rgba(60,10,40,.22)!important}\n.jr-panel .dx-screen .aff .av{box-shadow:0 0 0 2px rgba(255,255,255,.75),0 3px 7px -1px rgba(20,10,30,.3)!important}\n.jr-panel .dx-screen .aff h4{gap:6px!important;color:var(--jr-ink)!important}\n.jr-panel .dx-screen .aff h4 small{white-space:nowrap!important}\n.jr-panel .dx-screen .aff .role,.jr-panel .dx-screen .aff .note{color:var(--jr-muted)!important}\n.jr-panel .dx-screen .pane[data-p=\"map\"] .map-loc{display:none!important}\n.jr-panel .dx-screen .pane[data-p=\"map\"] .map-wrap{width:100%!important;flex:none!important;border:0!important;border-radius:0!important;background:#1c4f97!important;overflow:hidden!important;line-height:0!important}\n#pkdex-v121-root .jr-panel .dx-screen .pane[data-p=\"map\"] iframe.map-fr{display:block!important;width:100%!important;max-width:100%!important;height:var(--jr-map)!important;min-height:0!important;max-height:none!important;border:0!important;transform:none!important}\n.jr-panel .dx-screen .pane[data-p=\"map\"] iframe:not(.map-fr){width:100%!important;max-width:100%!important;border:0!important}\n.jr-panel .dx-screen .pane[data-p=\"map\"] :is(.map-tip,.pk-note){display:block!important;margin:0!important;padding:7px 14px 9px!important;text-align:center!important;text-wrap:balance;font-size:11.5px!important;line-height:1.5!important;color:var(--jr-muted)!important}\n.jr-panel .dx-screen .pane[data-p=\"near\"] iframe{display:block!important;width:100%!important;max-width:100%!important;height:var(--jr-near,120px)!important;border:0!important;background:transparent!important;color-scheme:normal}\n.jr-panel .dx-screen .near-row{background:var(--jr-card)!important;border-color:var(--jr-border)!important;color:var(--jr-ink)!important}\n.jr-panel .dx-screen .demo-line{color:var(--jr-ink)!important;border-bottom-color:var(--jr-border)!important}\n.jr-panel .dx-screen .demo-line span:last-child{color:var(--jr-muted)!important}\n@container (max-width:520px){\n .jr-panel .dx-head{min-height:46px!important;padding:7px 0 1px 6px!important;gap:6px!important}\n .jr-panel .jr-title{display:grid!important;grid-template-columns:30px minmax(0,1fr)!important;column-gap:9px!important;row-gap:0!important}\n .jr-panel .at-ball{grid-row:1/3!important}\n .jr-panel .at-place{grid-column:2!important;font-size:15px!important;line-height:1.35!important}\n .jr-panel .at-time{grid-column:2!important;justify-self:start!important;max-width:100%!important;padding:0!important;gap:5px!important;background:none!important;box-shadow:none!important;color:var(--jr-muted)!important;font-size:11.5px!important}\n .jr-panel .jr-title:has(.at-time[hidden]) .at-place{grid-row:1/3!important}\n .jr-panel .dx-tabs{--pk-pad-x:12px;--pk-pad-t:8px;--pk-pad-b:12px;height:var(--jr-tab-h,clamp(84px,24cqi,92px))!important}\n .jr-panel .jr-icon{width:26px!important;height:26px!important}\n .jr-panel .jr-key{min-height:19px!important;padding:1px 8px!important;font-size:12px!important;letter-spacing:.02em!important}\n #pkdex-v121-root .jr-panel .dx-screen .pockets{margin:7px 7px 1px!important;gap:2px!important}\n .jr-panel .dx-screen .pockets button{padding:4px 5px!important;gap:4px!important;font-size:12.5px!important}\n .jr-panel .dx-screen .pockets button.on::before{display:none!important}\n #pkdex-v121-root .jr-panel .dx-screen .items{padding:2px 11px 6px!important}\n .jr-panel .dx-screen .item{grid-template-columns:36px minmax(0,1fr) auto!important;gap:10px!important;min-height:54px!important}\n .jr-panel .dx-screen .item::after{left:46px!important}\n .jr-panel .dx-screen .ico{width:36px!important;height:36px!important}\n #pkdex-v121-root .jr-panel .dx-screen .aff-list{grid-template-columns:minmax(0,1fr)!important;gap:7px!important;padding:1px 8px 9px!important}\n #pkdex-v121-root .jr-panel .dx-screen .pane[data-p=aff]>.aff-bar{padding:10px 12px 7px!important}\n .jr-panel .dx-screen .pane[data-p=\"map\"] :is(.map-tip,.pk-note){padding:6px 10px 8px!important;font-size:11px!important}\n}\n@container (max-width:430px){.jr-panel .dx-screen{--x:0}}\n@media(max-width:480px){.jr-panel{--jr-pad:6px;--jr-r:21px}}\n@media(prefers-reduced-motion:reduce){.jr-panel *{transition-duration:.01ms!important}}\n}\n\n@property --jr-floor-pad{syntax:\"*\";inherits:false;}\nbody:has(>#pkdex-v121-root[data-journey-view=\"status\"]){padding-bottom:var(--jr-floor-pad,28px)!important;overflow-anchor:none!important}\n",trackSkin={"land": "<canvas class=\"pk-dive-canvas\" width=\"680\" height=\"190\" aria-hidden=\"true\"></canvas>", "icons": {"bag": "<svg class=\"jr-icon\" viewBox=\"0 0 16 16\" aria-hidden=\"true\">\n              <path fill=\"#152233\" d=\"M6 1h4v1h1v2h2v2h2v7h-1v2H2v-2H1V6h2V4h2V2h1V1z\"/>\n              <path fill=\"#58c7b8\" d=\"M6 2h4v2H9V3H7v1H6V2z\"/>\n              <path fill=\"#58c7b8\" d=\"M2 7h1v5H2V7zm11 0h1v5h-1V7z\"/>\n              <path fill=\"#35968d\" d=\"M2 10h1v2H2v-2zm11 0h1v2h-1v-2z\"/>\n              <path fill=\"#ffd659\" d=\"M4 4h8v3H4V4z\"/>\n              <path fill=\"#f5a623\" d=\"M4 7h8v6H4V7z\"/>\n              <path fill=\"#c97a12\" d=\"M4 12h8v1H4v-1z\"/>\n              <path fill=\"#152233\" d=\"M3 7h10v2H3V7z\"/>\n              <path fill=\"#ffffff\" d=\"M7 7h2v2H7V7z\"/>\n              <path fill=\"#e33747\" d=\"M7 7h2v1H7V7z\"/>\n              <path fill=\"#ffe58f\" d=\"M5 5h4v1H5V5zm1 5h4v1H6v-1z\"/>\n            </svg>", "aff": "<svg class=\"jr-icon\" viewBox=\"0 0 16 16\" aria-hidden=\"true\">\n              <path fill=\"#152233\" d=\"M3 2h3v1h1v1h2V3h1V2h3v1h1v2h1v3h-1v2h-1v1h-1v1h-1v1H9v1H7v-1H5v-1H4v-1H3v-1H2V8H1V5h1V3h1V2z\"/>\n              <path fill=\"#ff7398\" d=\"M3 3h3v1h1v1h2V4h1V3h3v2h1v3h-1v1H3V8H2V5h1V3z\"/>\n              <path fill=\"#ef3b69\" d=\"M3 7h10v2h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4V9H3V7z\"/>\n              <path fill=\"#be1f49\" d=\"M5 11h6v1H9v1H7v-1H5v-1z\"/>\n              <path fill=\"#ffffff\" d=\"M3 4h2v2H3V4zm2 2h1v1H5V6zm6-1h1v1h-1V5z\"/>\n            </svg>", "map": "<svg class=\"jr-icon\" viewBox=\"0 0 16 16\" aria-hidden=\"true\">\n              <path fill=\"#152233\" d=\"M10 1h4v1h1v4h-1v8h-3v1H8v-1H5v1H2v-1H1V4h2V3h3v1h3V2h1V1z\"/>\n              <path fill=\"#87df62\" d=\"M2 5h3v8H2V5zm4 0h3v8H6V5z\"/>\n              <path fill=\"#52b544\" d=\"M2 9h3v4H2V9zm8-3h3v7h-3V6z\"/>\n              <path fill=\"#48b8ea\" d=\"M3 7h6v2H3V7zm5 2h4v3H8V9z\"/>\n              <path fill=\"#ffe38c\" d=\"M2 6h2v1H2V6zm4 3h2v3H6V9z\"/>\n              <path fill=\"#2d5f4c\" d=\"M5 5h1v8H5V5zm4 1h1v7H9V6z\"/>\n              <path fill=\"#ef3345\" d=\"M10 2h4v4h-1v2h-2V6h-1V2z\"/>\n              <path fill=\"#ffffff\" d=\"M11 3h2v2h-2V3z\"/>\n            </svg>", "near": "<svg class=\"jr-icon\" viewBox=\"0 0 16 16\" aria-hidden=\"true\">\n              <path fill=\"#152233\" d=\"M4 2h3v2h2V2h3v3h1v2h1v6h-1v1H9v-2H7v2H3v-1H2V7h1V5h1V2z\"/>\n              <path fill=\"#f7a828\" d=\"M5 3h1v2H5V3zm4 0h1v2H9V3zM7 5h2v3H7V5z\"/>\n              <path fill=\"#627d9c\" d=\"M4 5h3v4H4V5zm5 0h3v4H9V5z\"/>\n              <path fill=\"#425873\" d=\"M3 7h3v3H3V7zm7 0h3v3h-3V7z\"/>\n              <path fill=\"#329ad6\" d=\"M3 9h4v4H3V9zm6 0h4v4H9V9z\"/>\n              <path fill=\"#96f6ff\" d=\"M4 10h2v2H4v-2zm6 0h2v2h-2v-2z\"/>\n              <path fill=\"#ffffff\" d=\"M4 10h1v1H4v-1zm6 0h1v1h-1v-1z\"/>\n            </svg>"}, "head": "\n            <span class=\"at-ball\" title=\"精灵球 · 背包\" aria-hidden=\"true\">\n              <svg viewBox=\"0 0 32 32\">\n                <defs>\n                  <clipPath id=\"pb-top-clip-__UID__\">\n                    <path d=\"M1 16 A15 15 0 0 1 31 16 Z\"/>\n                  </clipPath>\n                  <clipPath id=\"pb-round-clip-__UID__\">\n                    <circle cx=\"16\" cy=\"16\" r=\"15\"/>\n                  </clipPath>\n                  <radialGradient id=\"pb-bot-grad-__UID__\" cx=\"38%\" cy=\"32%\" r=\"72%\">\n                    <stop offset=\"0%\" stop-color=\"#ffffff\"/>\n                    <stop offset=\"68%\" stop-color=\"#eef2f7\"/>\n                    <stop offset=\"100%\" stop-color=\"#cfd8e3\"/>\n                  </radialGradient>\n                  <radialGradient id=\"pb-poke-grad-__UID__\" cx=\"36%\" cy=\"28%\" r=\"70%\">\n                    <stop offset=\"0%\" stop-color=\"#ff7885\"/>\n                    <stop offset=\"52%\" stop-color=\"#eb3648\"/>\n                    <stop offset=\"100%\" stop-color=\"#b51929\"/>\n                  </radialGradient>\n                  <radialGradient id=\"pb-love-grad-__UID__\" cx=\"36%\" cy=\"28%\" r=\"70%\">\n                    <stop offset=\"0%\" stop-color=\"#ffa1cb\"/>\n                    <stop offset=\"54%\" stop-color=\"#ea5294\"/>\n                    <stop offset=\"100%\" stop-color=\"#b82565\"/>\n                  </radialGradient>\n                  <radialGradient id=\"pb-great-grad-__UID__\" cx=\"36%\" cy=\"28%\" r=\"70%\">\n                    <stop offset=\"0%\" stop-color=\"#64b8ff\"/>\n                    <stop offset=\"55%\" stop-color=\"#246ed4\"/>\n                    <stop offset=\"100%\" stop-color=\"#133e85\"/>\n                  </radialGradient>\n                  <radialGradient id=\"pb-ultra-grad-__UID__\" cx=\"36%\" cy=\"28%\" r=\"70%\">\n                    <stop offset=\"0%\" stop-color=\"#535c73\"/>\n                    <stop offset=\"55%\" stop-color=\"#262b38\"/>\n                    <stop offset=\"100%\" stop-color=\"#11141c\"/>\n                  </radialGradient>\n                </defs>\n\n                <g clip-path=\"url(#pb-round-clip-__UID__)\">\n                  <!-- 珍珠白下半球底座 -->\n                  <circle cx=\"16\" cy=\"16\" r=\"15\" fill=\"url(#pb-bot-grad-__UID__)\"/>\n\n                  <!-- ① 精灵球（经典绯红上半球） -->\n                  <g class=\"pb-shell\" data-ball=\"0\" clip-path=\"url(#pb-top-clip-__UID__)\" style=\"opacity:1\">\n                    <rect x=\"0\" y=\"0\" width=\"32\" height=\"17\" fill=\"url(#pb-poke-grad-__UID__)\"/>\n                  </g>\n\n                  <!-- ② 甜蜜球（樱粉上半球 + 完整露出锁扣上方的甜心白粉爱心纹） -->\n                  <g class=\"pb-shell\" data-ball=\"1\" clip-path=\"url(#pb-top-clip-__UID__)\" style=\"opacity:0\">\n                    <rect x=\"0\" y=\"0\" width=\"32\" height=\"17\" fill=\"url(#pb-love-grad-__UID__)\"/>\n                    <path d=\"M16 10.9 C13.3 8.9 10.9 7.1 10.9 5.1 C10.9 3.6 12.1 2.6 13.6 2.6 C14.6 2.6 15.5 3.2 16 4.0 C16.5 3.2 17.4 2.6 18.4 2.6 C19.9 2.6 21.1 3.6 21.1 5.1 C21.1 7.1 18.7 8.9 16 10.9 Z\" fill=\"#ffe8f2\" stroke=\"#ffffff\" stroke-width=\"0.65\"/>\n                  </g>\n\n                  <!-- ③ 超级球（蔚蓝上半球 + 标志性双绯红斜鳍） -->\n                  <g class=\"pb-shell\" data-ball=\"2\" clip-path=\"url(#pb-top-clip-__UID__)\" style=\"opacity:0\">\n                    <rect x=\"0\" y=\"0\" width=\"32\" height=\"17\" fill=\"url(#pb-great-grad-__UID__)\"/>\n                    <path d=\"M4.2 13.5 L9.8 3.6 L13.1 4.9 L8.3 14.3 Z\" fill=\"#f03a4c\"/>\n                    <path d=\"M27.8 13.5 L22.2 3.6 L18.9 4.9 L23.7 14.3 Z\" fill=\"#f03a4c\"/>\n                  </g>\n\n                  <!-- ④ 高级球（曜黑上半球 + 标志性鎏金 H 双翼纹） -->\n                  <g class=\"pb-shell\" data-ball=\"3\" clip-path=\"url(#pb-top-clip-__UID__)\" style=\"opacity:0\">\n                    <rect x=\"0\" y=\"0\" width=\"32\" height=\"17\" fill=\"url(#pb-ultra-grad-__UID__)\"/>\n                    <path d=\"M6.4 15.2 V6.2 A9.8 9.8 0 0 1 25.6 6.2 V15.2 H22.1 V7.3 A6.5 6.5 0 0 0 9.9 7.3 V15.2 Z\" fill=\"#f7c538\"/>\n                    <path d=\"M6.4 15.2 V6.5 A9.8 9.8 0 0 1 25.6 6.5\" fill=\"none\" stroke=\"#fff09e\" stroke-width=\"0.7\" opacity=\"0.75\"/>\n                  </g>\n\n                  <!-- 球体中轴黑曜束带 -->\n                  <rect x=\"0\" y=\"14.4\" width=\"32\" height=\"3.2\" fill=\"#1e2530\"/>\n                  <!-- 顶部球面弧形高光与底部环境反光 -->\n                  <ellipse cx=\"12.2\" cy=\"6.6\" rx=\"5.6\" ry=\"2.5\" transform=\"rotate(-18 12.2 6.6)\" fill=\"#ffffff\" opacity=\"0.38\"/>\n                  <path d=\"M5 24.5 A13 13 0 0 0 27 24.5\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.1\" opacity=\"0.55\"/>\n                </g>\n\n                <!-- 外圈精工描边与中轴锁扣按钮 -->\n                <circle cx=\"16\" cy=\"16\" r=\"15\" fill=\"none\" stroke=\"#1e2530\" stroke-width=\"1.7\"/>\n                <circle cx=\"16\" cy=\"16\" r=\"4.7\" fill=\"#f8fafc\" stroke=\"#1e2530\" stroke-width=\"1.7\"/>\n                <circle cx=\"16\" cy=\"16\" r=\"2.3\" fill=\"var(--jr-led)\"/>\n                <circle cx=\"15.2\" cy=\"15.2\" r=\"0.85\" fill=\"#ffffff\" opacity=\"0.85\"/>\n              </svg>\n            </span>\n            <span class=\"at-place\"></span>\n            <span class=\"at-time\" title=\"\">\n              <i class=\"at-time-dot\" aria-hidden=\"true\"></i>\n              <span></span>\n            </span>\n          ", "near": "html,body{margin:0!important;padding:0!important;background:transparent!important;overflow:hidden!important}\n#near-root{color:#cdc4a9;font:13px/1.6 \"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif}\n#near-root:not(:has(.pkdex)){padding:22px 16px;text-align:center}\n.pkb.pkdex{margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:#f1ead6!important;font:13px/1.55 \"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif!important}\n.pkdex:not(.pkdex-fishing) .pkdex-screen{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;margin:0!important;padding:11px 11px 12px!important;border:0!important;border-radius:0!important;background:none!important;min-height:0!important}\n.pkdex:not(.pkdex-fishing) .pkdex-screen>*{grid-column:1/-1;margin:0!important}\n.pkdex .pkdex-screen .pk-note{color:#a9a08a!important;font-size:11.5px!important;line-height:1.6!important;padding:0 3px!important}\n.pkdex .pkdex-screen>.pk-note:first-child{flex-wrap:nowrap!important;gap:12px!important;font-size:12px!important;color:#c3baa1!important}\n.pkdex .pkdex-screen>.pk-note:first-child>button{flex:none}\n.pkdex .pkdex-screen .near-row~.pk-note{padding-top:1px!important}\n.pkdex .pkdex-screen .pk-note[style*=\"fff4cf\"]{padding:9px 12px!important;color:#ffe08c!important;background:rgba(246,196,60,.12)!important;border:1px solid rgba(246,196,60,.36)!important;border-radius:11px!important}\n.pkdex .pkdex-screen .pk-note[style*=\"e8f5eb\"]{padding:9px 12px!important;color:#a6e6ba!important;background:rgba(90,200,130,.11)!important;border:1px solid rgba(110,210,150,.32)!important;border-radius:11px!important}\n.pkdex .pkdex-screen .near-row{display:flex!important;grid-template-columns:none!important;align-items:center!important;gap:10px!important;min-width:0;padding:7px 10px 7px 8px!important;border:0!important;border-radius:13px!important;color:#f6efdb!important;\n background:linear-gradient(180deg,rgba(255,246,218,.105),rgba(255,246,218,.055))!important;box-shadow:inset 0 0 0 1px rgba(246,204,96,.17),inset 0 1px 0 rgba(255,244,210,.10),0 3px 7px -4px rgba(0,0,0,.5)!important;transition:background .16s ease,box-shadow .16s ease}\n.pkdex .pkdex-screen .near-wild{grid-column:auto}\n.pkdex .pkdex-screen .near-wild:nth-last-child(1 of .near-wild):nth-child(odd of .near-wild){grid-column:1/-1}\n@media(hover:hover){.pkdex .pkdex-screen .near-wild:hover{background:linear-gradient(180deg,rgba(255,240,196,.17),rgba(255,240,196,.09))!important;box-shadow:inset 0 0 0 1px rgba(246,204,96,.42),0 4px 10px -4px rgba(0,0,0,.6)!important}}\n.pkdex .pkdex-screen .near-wild:focus-visible{outline:2px solid #f6c43c;outline-offset:1px}\n.pkdex .pkdex-screen .near-wild .pk-spr{width:50px!important;height:50px!important;max-width:50px!important;padding:3px!important;border-radius:11px!important;\n background:radial-gradient(60% 26% at 50% 86%,rgba(0,0,0,.42),transparent),linear-gradient(180deg,#46604a 0,#5f8a55 58%,#4c7446 100%)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),inset 0 2px 5px rgba(0,0,0,.28)!important}\n.pkdex .pkdex-screen .near-fish-locked .pk-spr{background:radial-gradient(60% 26% at 50% 86%,rgba(0,0,0,.35),transparent),linear-gradient(180deg,#36566f 0,#3f7f9c 58%,#2f6780 100%)!important;filter:saturate(.75) brightness(.9)}\n.pkdex .pkdex-screen .near-row .grow{flex:1 1 auto!important;min-width:0!important;line-height:1.45!important;overflow-wrap:anywhere}\n.pkdex .pkdex-screen .near-row b{color:#fff7e2!important;font-size:14px!important;font-weight:750!important}\n.pkdex .pkdex-screen .muted{color:#b3a98e!important}\n.pkdex .pkdex-screen .near-row .acts{display:flex!important;flex:none!important;gap:6px!important}\n.pkdex .pkdex-screen button{min-height:32px;padding:5px 13px!important;border:0!important;border-radius:999px!important;font:750 12.5px/1.3 \"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif!important;white-space:nowrap;transition:filter .14s ease,transform .1s ease}\n.pkdex .pkdex-screen button:active:not(:disabled){transform:translateY(1px)}\n.pkdex .pkdex-screen button.red{color:#fff!important;background:linear-gradient(180deg,#f4586a,#cf2a40)!important;box-shadow:0 0 0 1px rgba(80,6,20,.75),0 2px 0 .5px #7a1020,inset 0 1px 0 rgba(255,220,224,.5)!important}\n.pkdex .pkdex-screen button.blue{color:#2b2006!important;background:linear-gradient(180deg,#ffe58a,#efb634)!important;box-shadow:0 0 0 1px rgba(70,46,4,.8),0 2px 0 .5px #7d560a,inset 0 1px 0 rgba(255,252,226,.85)!important}\n.pkdex .pkdex-screen button.ghost{color:#e9dcb4!important;background:rgba(255,246,218,.08)!important;box-shadow:inset 0 0 0 1px rgba(246,204,96,.36)!important;opacity:1!important}\n.pkdex .pkdex-screen button:disabled{color:#978e76!important;background:rgba(255,246,218,.06)!important;box-shadow:inset 0 0 0 1px rgba(255,246,218,.13)!important;opacity:1!important;cursor:default}\n.pkdex .pkdex-screen .pk-note:first-child>button:disabled{min-height:26px;padding:3px 11px!important;font-weight:600!important;font-size:11.5px!important}\n.pkdex .pkdex-screen .tag{background:rgba(255,246,218,.14)!important;color:#efe3bf!important}\n.pkdex .pkdex-screen .tag.gold{background:rgba(246,196,60,.24)!important;color:#ffdf86!important}\n.pkdex .pkdex-screen .tag.green{background:rgba(90,200,130,.2)!important;color:#a6e6ba!important}\n.pkdex .pkdex-screen :is(.empty,.pk-note){text-wrap:pretty}\n.pkdex .pkdex-screen .empty{display:flex!important;align-items:center!important;gap:14px!important;text-align:left!important;padding:12px 16px 12px 14px!important;border-radius:13px!important;color:#cdc4a9!important;font-size:13px!important;line-height:1.65!important;\n background:rgba(255,246,218,.05)!important;box-shadow:inset 0 0 0 1px rgba(246,204,96,.14)!important}\n.pkdex .pkdex-screen .empty::before{content:\"\";flex:none;width:70px;height:33px;image-rendering:pixelated;background:center/contain no-repeat url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 13' shape-rendering='crispEdges'%3E%3Cpath fill='%23a6dc7c' d='M6 1h1v1h-1zM16 1h1v1h-1zM6 2h1v1h-1zM11 2h1v1h-1zM16 2h1v1h-1zM23 2h1v1h-1zM2 3h1v1h-1zM11 3h1v1h-1zM15 3h1v1h-1zM23 3h1v1h-1zM2 4h1v1h-1zM5 4h1v1h-1zM8 4h1v1h-1zM15 4h1v1h-1zM19 4h1v1h-1zM22 4h1v1h-1zM26 4h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM13 5h1v1h-1zM19 5h1v1h-1zM26 5h1v1h-1zM1 6h1v1h-1zM4 6h1v1h-1zM13 6h1v1h-1zM18 6h1v1h-1zM21 6h1v1h-1zM25 6h1v1h-1zM3 8h1v1h-1zM7 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM17 8h1v1h-1zM20 8h1v1h-1zM24 8h1v1h-1zM0 9h1v1h-1zM27 9h1v1h-1z'/%3E%3Cpath fill='%235aa653' d='M6 3h1v1h-1zM16 3h1v1h-1zM6 4h1v1h-1zM11 4h1v1h-1zM16 4h1v1h-1zM23 4h1v1h-1zM2 5h1v1h-1zM5 5h2v1h-2zM11 5h1v1h-1zM15 5h2v1h-2zM22 5h2v1h-2zM2 6h1v1h-1zM5 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM15 6h1v1h-1zM19 6h1v1h-1zM22 6h1v1h-1zM26 6h1v1h-1zM1 7h2v1h-2zM4 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM13 7h1v1h-1zM18 7h2v1h-2zM21 7h1v1h-1zM25 7h1v1h-1zM1 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM13 8h1v1h-1zM16 8h1v1h-1zM18 8h1v1h-1zM21 8h1v1h-1zM23 8h1v1h-1zM25 8h1v1h-1zM1 9h1v1h-1zM3 9h2v1h-2zM6 9h2v1h-2zM10 9h1v1h-1zM12 9h2v1h-2zM16 9h2v1h-2zM20 9h2v1h-2zM23 9h2v1h-2zM0 10h1v1h-1zM3 10h1v1h-1zM6 10h1v1h-1zM12 10h1v1h-1zM16 10h1v1h-1zM20 10h1v1h-1zM24 10h1v1h-1zM27 10h1v1h-1zM0 11h1v1h-1z'/%3E%3Cpath fill='%232f6a3e' d='M6 6h1v1h-1zM11 6h1v1h-1zM16 6h1v1h-1zM23 6h1v1h-1zM5 7h2v1h-2zM11 7h1v1h-1zM15 7h2v1h-2zM22 7h2v1h-2zM26 7h1v1h-1zM2 8h1v1h-1zM5 8h1v1h-1zM9 8h1v1h-1zM11 8h1v1h-1zM15 8h1v1h-1zM19 8h1v1h-1zM22 8h1v1h-1zM26 8h1v1h-1zM2 9h1v1h-1zM5 9h1v1h-1zM8 9h2v1h-2zM11 9h1v1h-1zM14 9h2v1h-2zM18 9h2v1h-2zM22 9h1v1h-1zM25 9h2v1h-2zM1 10h2v1h-2zM4 10h2v1h-2zM7 10h5v1h-5zM13 10h3v1h-3zM17 10h3v1h-3zM21 10h3v1h-3zM25 10h2v1h-2zM1 11h27v1h-27zM1 12h4v1h-4zM6 12h6v1h-6zM13 12h7v1h-7zM21 12h6v1h-6z'/%3E%3C/svg%3E\");filter:drop-shadow(0 2px 0 rgba(0,0,0,.35))}\n.pkdex.pkdex-fishing{padding:0!important;border-radius:0!important;background:none!important}\n.pkdex-fishing .pkdex-screen{border-radius:0!important}\n.pkdex-fishing .pkm-fishing{height:468px!important;min-height:0!important;border:0!important;box-shadow:none!important}\n@media(max-width:560px){\n .pkdex-fishing .pkm-fishing{height:max(440px,calc(100vw + 60px))!important}\n .pkdex:not(.pkdex-fishing) .pkdex-screen{grid-template-columns:minmax(0,1fr)!important;gap:7px!important;padding:9px 8px 10px!important}\n .pkdex .pkdex-screen .near-wild:nth-last-child(1 of .near-wild):nth-child(odd of .near-wild){grid-column:auto}\n .pkdex .pkdex-screen>.pk-note:first-child{flex-wrap:wrap!important;gap:6px 10px!important}\n .pkdex .pkdex-screen .near-row{gap:8px!important;padding:6px 8px 6px 6px!important}\n .pkdex .pkdex-screen .near-wild .pk-spr{width:46px!important;height:46px!important;max-width:46px!important}\n .pkdex .pkdex-screen .near-row .acts{grid-column:auto!important;gap:5px!important}\n .pkdex .pkdex-screen .near-row .acts button{min-width:0!important;min-height:34px;padding:5px 11px!important}\n .pkdex .pkdex-screen .empty{gap:11px!important;padding:11px 12px!important;font-size:12.5px!important}\n .pkdex .pkdex-screen .empty::before{width:56px;height:26px}\n}\n", "map": ":root{--line:#123a72}\nhtml,body{background:#1c4f97!important}\n#app{background:#3f86cf!important}\n#hdr{height:46px!important;gap:8px!important;padding:0 10px!important;background:linear-gradient(180deg,#3a83d3 0,#2867b4 52%,#1f58a2 100%)!important;border-bottom:0!important;box-shadow:inset 0 1px 0 rgba(214,238,255,.35),0 1px 0 #0d2f63,0 3px 8px rgba(5,20,50,.34)!important}\n#ttl{text-shadow:0 1px 1px rgba(6,24,58,.55)!important}\n#ttl b{font-size:15.5px!important;letter-spacing:.06em!important;line-height:1.3!important}\n#crumb{font-size:11px!important;opacity:.82!important;line-height:1.35!important}\n#back,#locbtn,#sbtn,#musicbtn{width:32px!important;height:32px!important;border:0!important;border-radius:50%!important;box-shadow:0 0 0 1px rgba(8,34,78,.7),0 2px 5px -1px rgba(4,18,46,.5),inset 0 1px 0 rgba(255,255,255,.9)!important;background:linear-gradient(180deg,#fff,#dbe9f8)!important;color:#1c4a89!important}\n#back{font-size:20px!important;line-height:28px!important}\n#back:disabled{display:none!important}\n#locbtn{background:linear-gradient(180deg,#ffe88a,#f7c33a)!important;font-size:15px!important}\n#sbtn svg{stroke:#1c4a89}\n#musicvol-wrap{color:#d9ecff!important}\n#musicvol-wrap input{accent-color:#ff5c6c!important}\n.box{border-width:1.5px!important;box-shadow:0 0 0 1px rgba(255,255,255,.75) inset,0 3px 9px -2px rgba(6,22,52,.5)!important}\n.chip{border-width:1.5px!important;box-shadow:0 2px 6px -1px rgba(6,22,52,.45)!important}\n#lvchip{padding:4px 11px!important;font-size:12.5px!important}\n#lvchip i{background:#d9364a!important}\n#zoom button{height:34px!important;width:38px!important}\n#roles{background:linear-gradient(180deg,#1d4f95,#18437f)!important;border-top:0!important;box-shadow:inset 0 1px 0 rgba(160,208,255,.28)!important;color:#dcecff!important}\n#roles *{color:#dcecff}\n#vp{box-shadow:none!important}\n@media(max-width:440px){\n #hdr{gap:7px!important;padding:0 8px!important}\n #locbtn,#sbtn,#musicbtn{width:30px!important;height:30px!important}\n #musicvol-wrap{display:none!important}\n #lvchip{left:8px!important;top:8px!important;padding:3px 9px!important;font-size:12px!important}\n #zoom{right:8px!important;top:8px!important}\n #zoom button{width:33px!important;height:31px!important}\n}\n@media(max-width:300px){#lvchip{left:5px!important;gap:4px!important;padding-inline:5px!important;font-size:11.5px!important;white-space:nowrap}#lvchip i{padding-inline:4px!important}#zoom{right:5px!important}#zoom button{width:clamp(26px,calc(20vw - 23px),33px)!important}}@keyframes fxBan{0%{transform:translate(-50%,-160%)}14%{transform:translate(-50%,0)}82%{transform:translate(-50%,0);opacity:1}100%{transform:translate(-50%,-260%);opacity:0}}\n", "mapFit": "(function(){ if(typeof makeView!=='function'||typeof L1R!=='object')return; var mk=makeView,auto=0; if(typeof locatePlayer==='function'){var lp=locatePlayer;locatePlayer=function(manual){if(!manual)auto=performance.now()+600;return lp.apply(this,arguments);};} makeView=function(svg,world){  var V=mk.apply(this,arguments),fit=V.fit;  var fly=V.fly;  V.fit=function(pad){try{if(STATE.level===1)pad=whole(svg,world)||pad;}catch(_){}return fit.call(V,pad);};  V.fly=function(){if(STATE.level===1&&performance.now()<auto)return V.fit();return fly.apply(V,arguments);};  return V; }; if(typeof placeLabels==='function'){  var pl=placeLabels;  placeLabels=function(layer,items,k,opt){   try{    if(STATE.level===1&&VIEW&&Math.abs(k/VIEW.fitK-1)<.03){     var v=VIEW.vb,s=Math.min(2.4,Math.max(.7,1/Math.pow(k,.8))),e=3/k,cx=v.x+v.w/2,cy=v.y+v.h/2,wall=function(x,y,R){return {x:x,y:y,r:R/s,text:'',size:1,pri:1e9,cls:''};};     items=items.concat([wall(v.x+e-v.h,cy,v.h),wall(v.x+v.w-e+v.h,cy,v.h),wall(cx,v.y+v.h-e+v.w,v.w)]);    }   }catch(_){}   return pl.call(this,layer,items,k,opt);  }; } function whole(svg,world){  var W=svg.clientWidth,H=svg.clientHeight,a=(L1R.items||[]).filter(function(i){return i.cls!=='game';});  if(!W||!H||a.length<4)return null;  var slim=W<560,side=slim?5:9,top=slim?72:46,low=slim?6:8;  function span(k){   var s=Math.min(2.4,Math.max(.7,1/Math.pow(k,.8)))*k*Math.min(1,1.5/k),l=1e9,r=-1e9,t=1e9,b=-1e9;   a.forEach(function(i){    var f=i.size*s,w=String(i.text||'').length*f*.51,q=Math.max(9,(i.r||10)*s);    l=Math.min(l,i.x*k-Math.max(q,w));r=Math.max(r,i.x*k+Math.max(q,w));    t=Math.min(t,i.y*k-q);b=Math.max(b,i.y*k+q+f*1.25);   });   return {l:l,r:r,t:t,b:b};  }  var lo=.02,hi=4,m,z;  for(var n=0;n<26;n++){m=(lo+hi)/2;z=span(m);if(z.r-z.l<=W-side*2&&z.b-z.t<=H-top-low)lo=m;else hi=m;}  z=span(lo);  var aw=lo*world.w,ah=lo*world.h,x=(W-z.l-z.r)/2,y=top+(H-top-low-z.t-z.b)/2;  var l=x+world.x*lo,t=y+world.y*lo;  return aw>=100&&ah>=100?{l:l,r:W-l-aw,t:t,b:H-t-ah}:null; }})();"};
    let ballUid=0;
    function trackGesture(tabs,select){
      const names=['bag','aff','map','near'];
      const BALL_NAMES=['精灵球 · 背包','甜蜜球 · 好感','超级球 · 地图','高级球 · 附近'];
      const fd=tabs.ownerDocument,w=fd.defaultView;
      const dex=tabs.closest('.jr-panel')||tabs.parentElement;
      const screen=dex.querySelector('.dx-screen');
      let tabBtns=names.map(nm=>tabs.querySelector('button[data-t="'+nm+'"]'));
      const cv=tabs.querySelector('.pk-dive-canvas');
      let cornerBall=dex.querySelector('.at-ball');
      let ballShells=cornerBall?Array.from(cornerBall.querySelectorAll('.pb-shell')):[];
      const clamp=(v,a,b)=>v<a?a:v>b?b:v;
      const sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
      const SCH=44,BZ=4.4;

      /* ===== 1. 1:1 纯正方像素四球生态横截面长卷 ===== */
      const Scene=(()=>{
        let W=340,H=44,N=W*H;
        let A=new Int32Array(N),E=new Uint8Array(N);
        let LR=new Float32Array(N),LG=new Float32Array(N),LB=new Float32Array(N);
        let lit=new Uint8Array(N*4),dark=new Uint8Array(N*4);
        let surf=new Int16Array(W),bed=new Int16Array(W),dayX=new Float32Array(W);
        const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
        const mixc=(a,b,t)=>{
          const ar=(a>>16)&255,ag=(a>>8)&255,ab=a&255;
          return ((ar+(((b>>16)&255)-ar)*t+.5)|0)<<16|((ag+(((b>>8)&255)-ag)*t+.5)|0)<<8|((ab+((b&255)-ab)*t+.5)|0);
        };
        const hash=(x,y)=>{
          let h=(Math.imul(x,374761393)+Math.imul(y,668265263))|0;
          h=Math.imul(h^(h>>>13),1274126177);
          return ((h^(h>>>16))>>>0)/4294967296;
        };
        const fishes=Array.from({length:6},(_,i)=>({
          a:(i/6)*Math.PI*2,r:.7+(i%3)*.18,x:0,y:34,vx:0,vy:0,dir:1,
          col:i%2===0?0xff8c4a:0xffd54f
        }));
        function rebuildDay(){
          for(let x=0;x<W;x++){
            const u=x/Math.max(1,W-1);
            dayX[x]=1-.42*sm(.48,.96,u);
          }
        }
        function resize(nw,nh=44){
          nw=clamp(Math.round(nw),140,520);nh=clamp(Math.round(nh),38,56);
          if(nw===W&&nh===H)return false;
          W=nw;H=nh;N=W*H;backdrop=null;
          A=new Int32Array(N);E=new Uint8Array(N);
          LR=new Float32Array(N);LG=new Float32Array(N);LB=new Float32Array(N);
          lit=new Uint8Array(N*4);dark=new Uint8Array(N*4);
          surf=new Int16Array(W);bed=new Int16Array(W);dayX=new Float32Array(W);
          rebuildDay();
          fishes.forEach((f,i)=>{f.x=W*.60+(i-2.5)*4;f.y=34+(i%3)*2;});
          return true;
        }
        rebuildDay();

        function px(x,y,c,e=0){
          x=Math.round(x);y=Math.round(y);
          if(x<0||y<0||x>=W||y>=H)return;
          const i=y*W+x;A[i]=c;
          if(e>0)E[i]=Math.max(E[i],Math.min(255,(e*255)|0));
        }
        function rect(x,y,rw,rh,c,e=0){
          const x0=Math.round(x),y0=Math.round(y),x1=x0+Math.round(rw),y1=y0+Math.round(rh);
          for(let yy=y0;yy<y1;yy++)for(let xx=x0;xx<x1;xx++)px(xx,yy,c,e);
        }
        function disc(cx,cy,r,c,e=0){
          const r2=r*r,icx=Math.round(cx),icy=Math.round(cy);
          for(let dy=-Math.ceil(r);dy<=Math.ceil(r);dy++)for(let dx=-Math.ceil(r);dx<=Math.ceil(r);dx++)if(dx*dx+dy*dy<=r2)px(icx+dx,icy+dy,c,e);
        }
        // 整数中心的光斑共用距离表。浮动粒子继续用原坐标。
        const halos=new Map();
        function light(cx,cy,rad,r,g,b,k){
          if(Number.isInteger(cx)&&Number.isInteger(cy)&&Number.isInteger(rad)){
            let mask=halos.get(rad);
            if(!mask){
              mask=[];halos.set(rad,mask);
              for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++){
                const d=Math.hypot(x,y)/rad;
                if(d<1)mask.push(x,y,(1-d)*(1-d));
              }
            }
            for(let j=0;j<mask.length;j+=3){
              const x=cx+mask[j],y=cy+mask[j+1];if(x<0||x>=W||y<0||y>=H)continue;
              const i=y*W+x,f=mask[j+2]*k;
              LR[i]+=r*f;LG[i]+=g*f;LB[i]+=b*f;
            }
            return;
          }
          const x0=Math.max(0,Math.floor(cx-rad)),x1=Math.min(W-1,Math.ceil(cx+rad));
          const y0=Math.max(0,Math.floor(cy-rad)),y1=Math.min(H-1,Math.ceil(cy+rad));
          for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
            const d=Math.hypot(x-cx,y-cy)/rad;
            if(d<1){const f=(1-d)*(1-d)*k,i=y*W+x;LR[i]+=r*f;LG[i]+=g*f;LB[i]+=b*f;}
          }
        }
        const stamps=new WeakMap();
        function sprite(ox,oy,rows,pal,flip=false,ol=0x162838,em=.15){
          if(rows.length<7)return paintSprite(ox,oy,rows,pal,flip,ol,em,px);
          let pair=stamps.get(rows);
          if(!pair){pair=[];stamps.set(rows,pair);}
          const facing=flip?1:0;
          let dots=pair[facing];
          if(!dots){
            dots=pair[facing]=[];
            paintSprite(0,0,rows,pal,flip,ol,em,(x,y,c,e=0)=>dots.push(x,y,c,e));
          }
          ox=Math.round(ox);oy=Math.round(oy);
          for(let i=0;i<dots.length;i+=4)px(ox+dots[i],oy+dots[i+1],dots[i+2],dots[i+3]);
        }
        function paintSprite(ox,oy,rows,pal,flip,ol,em,plot){
          ox=Math.round(ox);oy=Math.round(oy);
          const h=rows.length,rw=rows[0].length;
          const at=(i,j)=>{
            if(j<0||j>=h||i<0||i>=rw)return '.';
            const ch=rows[j][flip?rw-1-i:i];
            return pal[ch]!==undefined?ch:'.';
          };
          if(ol>=0){
            for(let j=-1;j<=h;j++)for(let i=-1;i<=rw;i++){
              if(at(i,j)!=='.')continue;
              if(at(i-1,j)!=='.'||at(i+1,j)!=='.'||at(i,j-1)!=='.'||at(i,j+1)!=='.')plot(ox+i,oy+j,ol);
            }
          }
          for(let j=0;j<h;j++)for(let i=0;i<rw;i++){
            const ch=at(i,j);if(ch==='.')continue;
            let col=pal[ch];
            if(at(i,j-1)==='.')col=mixc(col,0xfffce6,.24);
            else if(at(i,j+1)==='.')col=mixc(col,0x142440,.20);
            plot(ox+i,oy+j,col,em);
          }
        }
        function drawTree(cx,gy,sc=1,nt=0){
          cx=Math.round(cx);gy=Math.round(gy);
          const th=Math.round(7*sc);
          rect(cx-1,gy-th,3,th+1,mixc(0x6b4832,0x2b3654,nt));
          const rM=5.2*sc,rS=3.8*sc,cy=gy-th-2;
          const cD=mixc(0x1f6b58,0x164452,nt),cM=mixc(0x3ca862,0x246e6c,nt),cT=mixc(0x8ee86d,0x4bc49a,nt);
          disc(cx-3*sc,cy+1,rS,cD);disc(cx+3*sc,cy+1,rS,cD);
          disc(cx,cy,rM,mixc(cD,cM,.4));
          disc(cx-2.2*sc,cy-.5,rS*.82,cM);disc(cx+2*sc,cy-.4,rS*.78,cM);
          disc(cx-.4,cy-1.2,rM*.8,cM);disc(cx-1.2,cy-2.6*sc,rM*.46,cT,.18*nt);
          px(cx-3,cy+1,0x48c4ff,.45);px(cx+2,cy,0xff859d,.45);
        }
        function drawBush(cx,gy,kind=0,glow=false){
          cx=Math.round(cx);gy=Math.round(gy);
          disc(cx-2,gy-2,2.6,glow?0x1b575c:0x237558);
          disc(cx+2,gy-2,2.5,glow?0x1b575c:0x237558);
          disc(cx,gy-3,3,glow?0x2b8a78:0x3da860);
          disc(cx-.8,gy-4.2,1.6,glow?0x62e3b0:0x7fe068,glow?.4:0);
          const bc=kind===0?0x42c2ff:0xff7da0;
          px(cx-2,gy-2,bc,.55);px(cx+2,gy-3,bc,.55);px(cx,gy-1,bc,.55);
        }

        const PIKA=['k........k.','ky......yk.','.yy....yy..','..yyyyyy...','..ykyyky...','..ryyyyry..','..yyyyyy..y','...yyyyy.yy','..yyybyy.y.','...yy..yy..'];
        const PIKA_P={k:0x182633,y:0xffd844,r:0xf04452,b:0x8c5528};
        const EEVEE=['d......d..','db....bd..','.bbbbbb...','.bkbbkbb.c','..bbbbbbcc','.cccccccb.','..bbbbbb..','..bb..bb..'];
        const EEVEE_P={d:0x472916,b:0xc98043,k:0x182633,c:0xfff1d0};
        const LAPRAS=['...pp.......','..pbbp......','..pbkbc.....','...bb.......','...bb.ssss..','..bbbssssss.','.bbbbccccccb','..ccccccccc.'];
        const LAPRAS_P={p:0xe3f0fc,b:0x4db3f0,k:0x182633,c:0xfff4cf,s:0x6f829c};
        const ODDISH=['.g..g..g.','gg.ggg.gg','.ggggggg.','..nnnnn..','.nnrnnrn.','..nnnnn..','...n.n...'];
        const ODDISH_P={g:0x63eb78,n:0x3e58a3,r:0xff5470};

        const SKY=[
          [0,0x6ec3f0,0xfde6ea],
          [.35,0x86ccf2,0xffe3ef],
          [.68,0x2e7ed4,0x9adbf7],
          [1,0x1c2336,0x303e59]
        ];
        function skyAt(x,y){
          const u=x/Math.max(1,W-1),v=clamp(y/30,0,1);
          let a=SKY[0],b=SKY[SKY.length-1],f=0;
          for(let i=1;i<SKY.length;i++){
            if(u<=SKY[i][0]){a=SKY[i-1];b=SKY[i];f=(u-a[0])/(b[0]-a[0]);break;}
          }
          return mixc(mixc(a[1],b[1],f),mixc(a[2],b[2],f),v);
        }

        const parts=[];
        let time=0,normP=0,kv=0,grab=0,heartAcc=0,sporeAcc=0,wakeAcc=0,lapPhase=0;

        function terrainY(x,bayL,bayR){
          if(x<bayL)return 29.2-1.5*Math.sin(x*.055)+.8*Math.cos(x*.13)+sm(bayL-12,bayL,x)*5.5;
          if(x<=bayR){const u=(x-bayL)/Math.max(1,bayR-bayL);return 34.8+Math.sin(u*Math.PI)*6.8+.5*Math.sin(x*.45);}
          return 29+(1-sm(bayR,bayR+11,x))*5.2+1.2*Math.sin(x*.08+1.4);
        }

        // 尺寸变化时重建固定地形。光束仍逐像素、逐帧计算，按行拆分正弦相位。
        let backdrop;
        function buildBackdrop(m12,m23,bayL,bayR){
          const beams=new Int32Array(W*32);
          const s1=new Float64Array(m23),c1=new Float64Array(m23);
          const s2=new Float64Array(m23),c2=new Float64Array(m23);
          E.fill(0);
          for(let x=0;x<W;x++){
            bed[x]=Math.round(terrainY(x,bayL,bayR));
            const u=x/Math.max(1,W-1),dusk=sm(.55,.95,u);
            const mt1=23-Math.max(0,9.5-Math.abs(x-(m12+4))*.36);
            const farY=Math.round(Math.min(mt1,23.5+2*Math.sin(x*.045)+Math.cos(x*.11)));
            const tl=Math.round(25.2+1.5*Math.sin(x*.14+.8)+.8*Math.cos(x*.31));
            if(x<m23){
              s1[x]=Math.sin(x*.11);c1[x]=Math.cos(x*.11);
              s2[x]=Math.sin(x*.27)*.5;c2[x]=Math.cos(x*.27)*.5;
            }
            for(let y=0;y<Math.min(farY,tl);y++){
              const i=y*W+x;
              A[i]=skyAt(x,y);
              if(x<m23)beams[i]=mixc(A[i],0xfffce2,.13*(1-y/34)*(1-sm(m12,m23,x)));
            }
            for(let y=Math.max(11,farY);y<31;y++){
              const snow=y<=farY+1&&mt1<17&&Math.abs(x-(m12+4))<5;
              px(x,y,snow?0xf5fbff:mixc(0x88c1d4,0x2b5570,dusk));
            }
            for(let y=tl;y<=bed[x];y++)px(x,y,y===tl?mixc(0x69b89e,0x2b6e72,dusk):mixc(0x519c8a,0x1e525c,dusk));
          }
          for(let x=0;x<W;x++){
            const by=bed[x],dusk=sm(.58,.95,x/Math.max(1,W-1));
            const inBay=x>=bayL&&x<=bayR;
            for(let y=Math.max(0,by);y<H;y++){
              const d=y-by,h=hash(x,y);
              if(inBay){
                px(x,y,d===0?0xead496:d<3?0xd1b372:0xae8e56);
              }else if(Math.abs(x-bayL)<4||Math.abs(x-bayR)<4){
                px(x,y,mixc(d===0?0xf6e4aa:0xd9bb7c,0x4b7478,dusk*.65));
              }else{
                const topC=mixc(0x8de662,0x42c492,dusk),midC=mixc(0x5cc44e,0x26826c,dusk),lowC=mixc(0x439c49,0x195954,dusk),soil=mixc(0x5d4b3b,0x163c46,dusk);
                if(d===0)px(x,y,((x+(y&1))%5===0)?mixc(0xadf272,0x6ef7c4,dusk):topC,dusk*.22);
                else if(d<3)px(x,y,midC);
                else if(d<6)px(x,y,lowC);
                else px(x,y,h>.65?soil:lowC);
              }
            }
          }
          lit.fill(255);dark.fill(255);
          return {colors:A.slice(),emission:E.slice(),beams,s1,c1,s2,c2,
            level:new Uint8Array(N),lastP:-1,colorsAt:new Int32Array(N),shaded:new Uint8Array(N)};
        }

        function drawEcology(){
          const c0=Math.round(W*.125),c1=Math.round(W*.375),c2=Math.round(W*.625),c3=Math.round(W*.875);
          const gap=c1-c0,m01=Math.round((c0+c1)*.5),m12=Math.round((c1+c2)*.5),m23=Math.round((c2+c3)*.5);
          const kx=c0+(c3-c0)*normP;
          const bayL=Math.round(m12-gap*.12),bayR=Math.round(m23-gap*.02);
          if(!backdrop)backdrop=buildBackdrop(m12,m23,bayL,bayR);
          const b=backdrop;
          A.set(b.colors);E.set(b.emission);LR.fill(0);LG.fill(0);LB.fill(0);
          for(let y=0;y<27;y++){
            const a1=time*.25-y*.68*.11,a2=-time*.18-y*.68*.27;
            const s1=Math.sin(a1),c1=Math.cos(a1),s2=Math.sin(a2),c2=Math.cos(a2);
            for(let x=0,i=y*W;x<m23;x++,i++){
              if(b.beams[i]&&b.s1[x]*c1+b.c1[x]*s1+b.s2[x]*c2+b.c2[x]*s2>.85)A[i]=b.beams[i];
            }
          }
          const sunX=Math.round(c1+gap*.32);
          disc(sunX,8,5.2,0xfff6be,.5);disc(sunX,8,3.5,0xfffef2,.85);
          for(let i=0;i<14;i++){
            const sx=Math.round(m23+8+((i*19)%Math.max(12,W-m23-14))),sy=3+((i*7+2)%13);
            const tw=.5+.5*Math.sin(time*2.6+i*1.5);
            if(tw>.45&&sx<W-4)px(sx,sy,i%2===0?0xffe785:0xeef6ff,tw*.88);
          }
          const cloudSpan=m23+20;
          for(const [sp,off,cy,cw] of [[1.2,16,6,16],[.9,115,10,13]]){
            const cx=Math.floor((time*sp+off)%Math.max(40,cloudSpan))-14;
            if(cx<m23){rect(cx+3,cy,cw-6,2,0xffffff,.15);rect(cx,cy+2,cw,2,0xf5fcff,.12);}
          }
          for(let b=0;b<2;b++){
            const bx=Math.floor((time*4.6+b*72+16)%Math.max(30,m23-10))+8;
            const by=7+b*3+Math.round(Math.sin(time*2.4+b)),flap=((time*6.5+b)|0)&1;
            px(bx,by,0x355c75);px(bx-1,by+(flap?-1:0),0x487692);px(bx+1,by+(flap?-1:0),0x487692);
          }
          for(let x=bayL;x<=bayR;x++){
            const by=bed[x],sy=surf[x]=Math.round(29.5+.65*Math.sin(x*.36-time*2.3)+.35*Math.cos(x*.19+time*1.4));
            for(let y=sy;y<Math.min(H,by);y++){
              if(y===sy){
                const foam=Math.sin(x*1.4+time*2.5)+Math.cos(x*.6-time*1.5)>-.35;
                px(x,y,foam?0xf2ffff:0xb8f4f2,.45);continue;
              }
              const depth=(y-sy)/13;
              let wc=depth<.28?0x5ad8dc:depth<.58?0x34b4cf:depth<.85?0x218eb8:0x186c99;
              const rq=x-(y-sy)*.62,gr=Math.sin(rq*.38+time*.9)+.5*Math.sin(rq*.82-time*.6);
              if(gr>.72)wc=mixc(wc,0xc2fff8,.32*(1-depth*.6));
              px(x,y,wc,.14);
            }
            for(let d=0;d<2;d++){
              const caus=Math.sin(x*.8+time*2+d)+Math.sin(x*.43-time*1.3);
              if(caus>.85)px(x,by+d,0xfff8c8,.35);
            }
          }

          const bagH=1-sm(6,gap*.55,Math.abs(kx-c0));
          const tx0=Math.max(9,Math.round(c0-gap*.34));
          drawTree(tx0,bed[tx0],1,0);
          if(gap>=54){drawTree(m01-6,bed[m01-6],1.12,0);drawBush(m01+5,bed[m01+5],0,false);}
          else drawBush(m01,bed[m01],0,false);
          const ballX=Math.max(12,Math.round(c0+gap*.24));
          const ballY=bed[ballX]-4-(bagH>.45&&((time*5)|0)%3===0?1:0);
          sprite(ballX,ballY,['.rrr.','rrrrr','kkkkk','wwkww','.www.'],{r:0xe83848,k:0x182633,w:0xffffff},false,0x182633,.25);
          const bfX=Math.round(m01-1+Math.sin(time*1.4)*5),bfY=Math.round(13+Math.cos(time*2.1)*2.2);
          if(((time*7)|0)&1)sprite(bfX,bfY,['ww.ww','wpkpw','.wkw.'],{w:0xf7fbff,p:0xd9a6f5,k:0x3b3561},false,0x242847,.3);
          else sprite(bfX+1,bfY,['.ww.','.pk.','.wk.'],{w:0xf7fbff,p:0xd9a6f5,k:0x3b3561},false,0x242847,.3);

          const bondH=1-sm(6,gap*.55,Math.abs(kx-c1));
          for(let fx=Math.max(6,Math.round(c0+10));fx<bayL-4;fx+=5){
            const fy=bed[fx],sw=Math.round(Math.sin(time*1.8+fx*.5)*.6);
            px(fx,fy-1,0x3ca652);
            px(fx+sw,fy-2,fx%3===0?0xff739c:fx%3===1?0xffe46b:0xffffff,.25);
          }
          const hop1=bondH>.25?Math.max(0,Math.round(Math.sin(time*7.2)*1.5)):0;
          const hop2=bondH>.25?Math.max(0,Math.round(Math.sin(time*7.2+2)*1.4)):0;
          if(gap>=58){
            const p1=Math.round(c1-Math.min(24,gap*.31)),p2=Math.round(c1+Math.min(17,gap*.23));
            sprite(p1,bed[p1+4]-9-hop1,PIKA,PIKA_P,false,0x182633,.25);
            sprite(p2,bed[p2+4]-7-hop2,EEVEE,EEVEE_P,true,0x182633,.22);
          }else{
            const p1=Math.round(m01+2);
            sprite(p1,bed[p1+4]-9-hop1,PIKA,PIKA_P,false,0x182633,.25);
          }

          for(let wx=bayL+7;wx<bayR-6;wx+=8){
            const by=bed[wx];if(by<=surf[wx]+4)continue;
            const wh=Math.min(6,by-surf[wx]-2);
            for(let h=0;h<wh;h++){
              const ox=Math.round(Math.sin(time*1.7+wx+h*.5)*(h>2?1:0));
              px(wx+ox,by-1-h,h>=wh-1?0x9cf58e:0x2ea66a,.2);
            }
            if(wx%16<8&&by-surf[wx]>=7){
              const cx2=wx+4,cy2=bed[cx2]-1;
              px(cx2,cy2,0xe86b96,.35);px(cx2-1,cy2-1,0xff94b8,.45);px(cx2+1,cy2-1,0xff94b8,.45);
            }
          }
          for(const f of fishes){
            const fx=Math.round(f.x),fy=Math.round(f.y);
            if(fx>bayL+3&&fx<bayR-3&&fy>surf[fx]+1&&fy<bed[fx]-1){
              px(fx,fy,f.col,.45);px(fx+(f.dir>0?1:-1),fy,0xfff0a6,.55);px(fx-(f.dir>0?1:-1),fy,f.col,.45);
            }
          }
          const lapSpan=Math.max(4,(c2-16)-(bayL+5));
          const lapX=Math.round(bayL+5+(Math.sin(lapPhase)*.5+.5)*lapSpan);
          if(c2-bayL>=20)sprite(lapX,surf[clamp(lapX+5,0,W-1)]-6,LAPRAS,LAPRAS_P,Math.cos(lapPhase)<0,0x182633,.28);

          const nearH=1-sm(6,gap*.55,Math.abs(kx-c3));
          if(bayR-c2>=16){const padX=bayR-9,padY=surf[padX];rect(padX,padY,5,1,0x52d98b,.35);px(padX+2,padY-1,0xffa8d8,.75);}
          drawTree(W-10,bed[W-10],.95,.8);
          if(gap>=56){const bx2=Math.round(c3+gap*.25);drawBush(bx2,bed[bx2],1,true);}
          const oddX=Math.round(bayR+Math.max(7,gap*.14));
          const peek=nearH>.25?2+Math.round(Math.abs(Math.sin(time*6.2))):0;
          if(oddX+10<c3-12){
            sprite(oddX,bed[oddX+4]-6-peek,ODDISH,ODDISH_P,false,0x122233,.48);
            light(oddX+4,bed[oddX+4]-4-peek,12,.95,.82,.35,.32+.28*nearH);
          }
          for(let gx=bayR+5;gx<W-6;gx+=4){
            const gy=bed[gx],rs=Math.round(Math.sin(time*(nearH>.3?9.5:2.2)+gx*.55)*(nearH>.3?1.2:.45)),gh=4+(gx%3);
            for(let h=0;h<gh;h++)px(gx+(h>2?rs:0),gy-1-h,h>=gh-1?0x72f6b8:h>=gh-3?0x35b57c:0x1d705c,h>=gh-1?.42:.12);
          }
          if(nearH>.38&&oddX+10<c3-12){
            const bob=((time*6)|0)&1;
            sprite(oddX+3,bed[oddX+4]-15-bob,['aa','aa','aa','..','aa'],{a:0xffe45e},false,0x182633,.95);
          }
          for(const p of parts){
            const f=1-p.age/p.life;
            if(p.kind==='heart')sprite(p.x,p.y,['hh.hh','hhhhh','.hhh.','..h..'],{h:0xff5c8a},false,0x182633,.85);
            else if(p.kind==='spore'){px(p.x,p.y,p.col,f*.9);if(p.glow)light(p.x,p.y,4,.95,.82,.35,.22*f);}
            else{px(p.x,p.y,p.col,f*.95);if(p.big)px(p.x+1,p.y,0xffffff,f*.9);}
          }
        }

        // 日照和 Bayer 抖动共用量化表。一旦透镜停稳，仍逐帧更新生物、发光及水面。
        const tone=(v,a)=>Float64Array.from({length:8},(_,i)=>v+a*(i/7));
        const toneR=tone(.44,.56),toneG=tone(.48,.52),toneB=tone(.54,.46);
        function shade(){
          const kx=W*.125+W*.75*normP,power=.22+.28*normP,level=backdrop.level;
          const moved=normP!==backdrop.lastP;
          const colorsAt=backdrop.colorsAt,shaded=backdrop.shaded;
          backdrop.lastP=normP;
          for(let y=0,i=0;y<H;y++){
            const dy=(y-H*.5)*1.1,dy2=dy*dy;
            for(let x=0;x<W;x++,i++){
              const gr=Math.min(1,LR[i]),gg=Math.min(1,LG[i]),gb=Math.min(1,LB[i]);
              const glow=gr>0||gg>0||gb>0;
              let qr=7,qg=7,qb=7,L=dayX[x];
              if(L<1){
                if(moved||glow){
                  const b0=BAY[(x&3)|((y&3)<<2)],d2=(x-kx)*(x-kx)+dy2;
                  if(d2<46*46){
                    const spot=Math.min(1,1.18*(1-Math.sqrt(d2)/46));
                    L+=power*spot*Math.sqrt(Math.sqrt(spot));
                  }
                  const q=level[i]=Math.min(7,(L*7+b0)|0);
                  if(glow){
                    qr=Math.min(7,((L+gr)*7+b0)|0);
                    qg=Math.min(7,((L+gg)*7+b0)|0);
                    qb=Math.min(7,((L+gb)*7+b0)|0);
                  }else qr=qg=qb=q;
                }else qr=qg=qb=level[i];
              }
              // 颜色、发光强度、日照级别全相同的点直接保留上一帧的两组字节。
              // 动态光源覆盖过的点一律重算，光移开时也会重算。
              const c=A[i],signature=c|(E[i]<<24);
              if(glow)shaded[i]=0;
              else{
                if(shaded[i]===qr+1&&colorsAt[i]===signature)continue;
                shaded[i]=qr+1;colorsAt[i]=signature;
              }
              const cr=(c>>16)&255,cg=(c>>8)&255,cb=c&255,o=i<<2;
              lit[o]=Math.min(255,(cr*1.04+gr*34+3)|0);
              lit[o+1]=Math.min(255,(cg*1.04+gg*34+4)|0);
              lit[o+2]=Math.min(255,(cb*1.04+gb*34+5)|0);
              let r=cr*toneR[qr]+gr*36,g=cg*toneG[qg]+gg*38,b=cb*toneB[qb]+gb*40;
              const e=E[i];
              if(e){const f=e/255;r+=(cr-r)*f;g+=(cg-g)*f;b+=(cb-b)*f;}
              dark[o]=r>255?255:(r|0);dark[o+1]=g>255?255:(g|0);dark[o+2]=b>255?255:(b|0);
            }
          }
        }

        function step(dt,st){
          time+=dt;normP=clamp(st.t,0,1);kv=st.kv;grab=st.grab;lapPhase+=dt*.75;
          const c0=W*.125,c1=W*.375,c2=W*.625,c3=W*.875,gap=c1-c0;
          const m12=(c1+c2)*.5,m23=(c2+c3)*.5,bayL=m12-gap*.12,bayR=m23-gap*.02,kx=c0+(c3-c0)*normP;
          const scX=(bayL+bayR)*.52+Math.sin(time*.4)*5;
          for(const f of fishes){
            f.a+=dt*.95;
            const tx=scX+Math.cos(f.a)*(gap*.24)*f.r,ty=34.5+Math.sin(f.a*1.3)*2.6*f.r;
            let ax=(tx-f.x)*10-f.vx*5,ay=(ty-f.y)*10-f.vy*5;
            const dk=f.x-kx;
            if(Math.abs(dk)<22){
              const push=(1-Math.abs(dk)/22)*(.45+.55*grab);
              ax+=(dk>=0?1:-1)*push*380;ay+=Math.sin(f.a*5)*35*push;
            }
            f.vx+=ax*dt;f.vy+=ay*dt;
            f.x=clamp(f.x+f.vx*dt,bayL+5,bayR-5);f.y=clamp(f.y+f.vy*dt,31.5,39.5);
            if(Math.abs(f.vx)>.6)f.dir=f.vx>0?1:-1;
          }
          sporeAcc+=dt*3.2;
          while(sporeAcc>=1){
            sporeAcc-=1;const inN=Math.random()<.55;
            parts.push({
              kind:'spore',
              x:inN?(bayR+4+Math.random()*Math.max(10,W-bayR-10)):(8+Math.random()*Math.max(20,bayL-12)),
              y:inN?(22+Math.random()*14):(12+Math.random()*16),
              vx:inN?(Math.random()-.5)*2.8:(2+Math.random()*2.4),
              vy:inN?(-2.2-Math.random()*2.8):(-.7-Math.random()*1.2),
              age:0,life:1.9+Math.random()*1.5,glow:inN,
              col:inN?(Math.random()>.3?0xffd95e:0x76ffd2):0xffe6f0
            });
          }
          const bondH=1-sm(6,gap*.5,Math.abs(kx-c1));
          if(bondH>.4){
            heartAcc+=dt*1.3*bondH;
            while(heartAcc>=1){
              heartAcc-=1;
              const hx=gap>=58?c1-Math.min(20,gap*.28):(c0+c1)*.5+4;
              parts.push({kind:'heart',x:hx+(Math.random()-.5)*5,y:18,vx:(Math.random()-.5)*2.2,vy:-5.2,age:0,life:1.1});
            }
          }
          const sp=Math.abs(kv),dir=kv>=0?1:-1;
          if(sp>6){
            wakeAcc+=dt*Math.min(34,sp*.32);
            while(wakeAcc>=1){
              wakeAcc-=1;
              parts.push({
                kind:'wake',x:kx-dir*(10+Math.random()*10),y:6+Math.random()*(H-12),
                vx:-dir*(4+Math.random()*8),vy:(Math.random()-.55)*6,age:0,life:.45+Math.random()*.45,
                big:Math.random()<.28,col:normP>.66?0xffe57f:normP>.35?0x8cf6ff:0xffb8d2
              });
            }
          }
          for(let i=parts.length-1;i>=0;i--){
            const p=parts[i];p.age+=dt;p.x+=(p.vx+Math.sin(time*2.5+i))*dt;p.y+=p.vy*dt;
            if(p.age>=p.life||p.x<2||p.x>=W-2||p.y<2||p.y>=H-2){parts[i]=parts[parts.length-1];parts.pop();}
          }
          if(parts.length>90)parts.splice(0,parts.length-90);
        }
        return {
          resize,step,draw(){drawEcology();shade();},
          get W(){return W;},get H(){return H;},get lit(){return lit;},get dark(){return dark;}
        };
      })();

      /* ===== 2. WebGL2 模具边框 + 同心嵌入式透明水晶滑块着色器（含自动 2D 降级） ===== */
      const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
      const FS=`#version 300 es
precision highp float;
uniform vec2 uRes,uOrg,uTrack,uTex;
uniform float uK;
uniform vec4 uKnob,uFx;
uniform vec3 uPage;
uniform sampler2D uLit,uDark;
out vec4 frag;
const float BZ=4.4;
float sdPill(vec2 p,vec2 h){p=abs(p);p.x=max(p.x-max(h.x-h.y,0.),0.);return length(p)-h.y;}
vec2 nPill(vec2 p,vec2 h){float e=max(h.x-h.y,0.);p.x-=clamp(p.x,-e,e);float l=length(p);return l>1e-4?p/l:vec2(0.,-1.);}
float sdCaps(vec2 p,vec2 h){float r=min(h.x,h.y)*.94;vec2 d=abs(p)-(h-vec2(r));return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec2 nCaps(vec2 p,vec2 h){float e=.35,dx=sdCaps(p+vec2(e,0.),h)-sdCaps(p-vec2(e,0.),h),dy=sdCaps(p+vec2(0.,e),h)-sdCaps(p-vec2(0.,e),h);return vec2(dx,dy)/max(length(vec2(dx,dy)),1e-4);}
vec3 pixels(vec2 p,float lit){
  float sx=clamp(p.x/max(uTrack.x,1.),0.,.9999)*uTex.x;
  float sy=clamp(p.y/max(uTrack.y,1.),0.,.9999)*uTex.y;
  ivec2 ip=ivec2(clamp(floor(vec2(sx,sy)),vec2(0.),uTex-vec2(1.)));
  return lit>.5?texelFetch(uLit,ip,0).rgb:texelFetch(uDark,ip,0).rgb;
}
vec3 bezel(vec2 p,vec2 tc,vec2 th,float dT){
  float pos=uFx.y;
  vec3 c0=vec3(.955,.964,.980),c1=vec3(.968,.812,.888),c2=vec3(.235,.520,.845),c3=vec3(.155,.175,.235);
  vec3 base=mix(c0,c1,smoothstep(0.,.33,pos));
  base=mix(base,c2,smoothstep(.34,.68,pos));
  base=mix(base,c3,smoothstep(.68,1.,pos));
  float ultra=smoothstep(.70,1.,pos);
  vec2 n=nPill(p-tc,th);
  float u=clamp(dT/BZ,0.,1.);
  float slope=(1.-smoothstep(0.,.42,u))*1.5-smoothstep(.50,1.,u)*1.9;
  vec3 N=normalize(vec3(-n*slope,1.)),L=normalize(vec3(-.40,-.74,.54));
  float dif=dot(N,L),nh=max(dot(N,normalize(L+vec3(0.,0.,1.))),0.);
  float shade=clamp(.80+(dif-.54)*.95,0.,1.);
  vec3 lo=base*mix(vec3(.72,.74,.80),vec3(.32,.36,.48),smoothstep(.35,1.,pos));
  vec3 hi=base*mix(1.06,1.38,smoothstep(.35,1.,pos))+mix(vec3(0.),vec3(.09,.07,.02),ultra);
  vec3 c=mix(lo,hi,shade);
  vec3 spec=mix(vec3(.52,.46,.49),vec3(.52,.78,1.),smoothstep(.34,.68,pos));
  spec=mix(spec,vec3(.98,.80,.32),ultra);
  c+=pow(nh,58.)*spec;
  c*=1.-.05*(p.y-tc.y)/(th.y+BZ);
  return c;
}
float knobShadow(vec2 p){
  vec2 q=p-uKnob.xy-vec2(1.8,2.4);q.x-=uFx.x*q.y;
  return (1.-smoothstep(-5.5,4.2,sdCaps(q,uKnob.zw)))*.24;
}
vec4 under(vec2 p,float lit,float sh){
  vec2 th=uTrack*.5,tc=th;float aa=.75/uK;
  float dT=sdPill(p-tc,th),dO=dT-BZ;
  vec3 px=vec3(0.);
  if(dT<aa){
    px=pixels(p,lit);
    float top=sdPill(p-tc-vec2(0.,2.4),th),ins=smoothstep(-5.2,.5,top);
    px*=1.-.30*ins*ins;
    px*=1.-.18*smoothstep(-1.2,0.,dT);
    if(dT<=-aa)return vec4(px*(1.-sh*knobShadow(p)),1.);
  }
  float ds=sdPill(p-tc-vec2(0.,2.5),th+BZ);
  float a1=clamp(1.-max(ds,0.)/9.,0.,1.);
  a1=a1*a1*a1*mix(.22,.46,uFx.y);
  float a2=(1.-smoothstep(-.5,2.2,sdPill(p-tc-vec2(0.,.8),th+BZ)))*.16;
  float sa=min(a1+a2,.88);
  vec3 sc=mix(vec3(.08,.12,.20),vec3(0.,.02,.05),smoothstep(.3,.9,uFx.y));
  vec4 page=vec4(sc*sa,sa);
  if(dO>aa)return page;
  vec3 col=bezel(p,tc,th,dT)*(1.-.28*smoothstep(-1.1,0.,-dT));
  if(dT<aa)col=mix(px,col,smoothstep(-aa,aa,dT));
  col*=1.-sh*knobShadow(p);
  float a=smoothstep(-aa,aa,-dO);
  return vec4(col*a,a)+page*(1.-a);
}
void main(){
  vec2 fc=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 p=(fc-uOrg)/uK,th=uTrack*.5,tc=th;
  float aa=.75/uK,pos=uFx.y,grab=uFx.z;
  vec4 col=under(p,0.,1.);
  float dInner=sdPill(p-tc,th-vec2(.7));
  vec2 kc=uKnob.xy,kh=uKnob.zw,q=p-kc;
  q.x-=uFx.x*q.y;
  float d=max(sdCaps(q,kh),dInner);
  if(d<aa){
    vec2 n=nCaps(q,kh);
    float inset=max(-d,0.),t=clamp(inset/6.2,0.,1.),rim=pow(1.-t,2.25);
    vec2 at=kc+(p-kc)/1.13,off=-n*rim*2.55;
    vec4 sg=under(at+off,1.,0.),sr=sg,sb=sg;
    if(rim>0.){
      sr=under(at+off*.86,1.,0.);
      sb=under(at+off*1.14,1.,0.);
    }
    vec3 g=vec3(sr.r+uPage.r*(1.-sr.a),sg.g+uPage.g*(1.-sg.a),sb.b+uPage.b*(1.-sb.a));
    vec3 gt=mix(vec3(1.,.93,.94),vec3(1.,.89,.95),smoothstep(0.,.33,pos));
    gt=mix(gt,vec3(.78,.92,1.),smoothstep(.34,.68,pos));
    gt=mix(gt,vec3(1.,.89,.58),smoothstep(.68,1.,pos));
    float fall=(inset-3.4)/2.2,glint=(inset-3.5)/1.25;
    float gather=smoothstep(.18,.95,n.y)*exp(-fall*fall);
    g+=(g*.19+gt*.055)*gather;
    g*=mix(.97,1.04,smoothstep(-1.,1.,q.y/max(kh.y,1.)));
    float bandD=smoothstep(.45,1.5,inset)*(1.-smoothstep(1.5,4.4,inset));
    g*=1.-.18*bandD;
    g=mix(g,gt,pow(1.-t,3.2)*.14);
    float facing=dot(n,normalize(vec2(-.55,-.83)));
    float edge=1.-smoothstep(0.,1.15,inset);
    float edgeI=.18+.48*pow(max(facing,0.),1.6)+.26*pow(max(-facing,0.),2.5);
    g+=edge*edgeI*gt*(.44+.14*grab);
    float sMask=smoothstep(.20,.86,dot(n,normalize(vec2(-.76,-.65))))*(1.-smoothstep(-.22*kh.y,.34*kh.y,q.y));
    g+=exp(-glint*glint)*sMask*(.30+.12*grab);
    g+=smoothstep(-1.6,-.4,-length(q-vec2(kh.x*.56,kh.y*.56)))*.36;
    vec3 baseRgb=col.rgb+uPage*(1.-col.a);
    frag=vec4(mix(baseRgb,g,smoothstep(-aa,aa,-d)),1.);
    return;
  }
  frag=col;
}`;

      let gl=null,glOK=false,U={},glRes={tex:[],buf:null,vao:null,prog:null};
      let ctx2d=null,off2d=null,offCtx=null,fallback=null,litImage=null,darkImage=null,uniformsDirty=true;
      let dpr=1,k=2,trackW=280,texW=280,orgX=22,orgY=5,padXCss=22;

      function ensure2D(){
        if(!ctx2d){
          ctx2d=cv.getContext('2d');
          // 已创建 WebGL 的画布不能复用成 2D 上下文。保留原节点接收恢复事件。
          if(!ctx2d){
            fallback=cv.cloneNode(false);cv.after(fallback);
            cv.style.setProperty('visibility','hidden','important');
            ctx2d=fallback.getContext('2d');
          }
        }
        if(!off2d){off2d=fd.createElement('canvas');offCtx=off2d.getContext('2d');}
        if(!litImage||litImage.data.buffer!==Scene.lit.buffer){
          off2d.width=Scene.W;off2d.height=SCH;
          const view=buf=>new w.ImageData(new w.Uint8ClampedArray(buf.buffer,buf.byteOffset,buf.length),Scene.W,SCH);
          litImage=view(Scene.lit);darkImage=view(Scene.dark);
        }
      }
      function allocGLTex(tw,th){
        if(!glOK)return;
        for(let i=0;i<2;i++){
          gl.activeTexture(gl.TEXTURE0+i);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,tw,th,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        }
      }
      function initGL(){
       try{
        gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
        if(gl){
          const comp=(tp,src)=>{
            const s=gl.createShader(tp);gl.shaderSource(s,src);gl.compileShader(s);
            if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
            return s;
          };
          const prog=gl.createProgram(),vs=comp(gl.VERTEX_SHADER,VS),fs=comp(gl.FRAGMENT_SHADER,FS);
          gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.bindAttribLocation(prog,0,'a');gl.linkProgram(prog);
          gl.deleteShader(vs);gl.deleteShader(fs);
          if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
          gl.useProgram(prog);
          const vao=gl.createVertexArray(),buf=gl.createBuffer();
          gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
          gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
          gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
          for(const nm of ['uRes','uK','uOrg','uTrack','uTex','uKnob','uFx','uPage','uLit','uDark'])U[nm]=gl.getUniformLocation(prog,nm);
          gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
          const tex=[];
          for(let i=0;i<2;i++){
            const t=gl.createTexture();tex.push(t);
            gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,Scene.W,SCH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
          }
          gl.uniform1i(U.uLit,0);gl.uniform1i(U.uDark,1);
          glRes={tex,buf,vao,prog};glOK=true;uniformsDirty=true;
        }
       }catch{gl=null;glOK=false;}
      }
      initGL();
      if(!glOK)ensure2D();

      function onContextLost(e){e.preventDefault();glOK=false;gl=null;ensure2D();dirty=true;queue();}
      function onContextRestored(){
        if(stopped)return;
        initGL();
        if(glOK){
          fallback?.remove();fallback=null;ctx2d=null;
          cv.style.removeProperty('visibility');
          layout(true);dirty=true;queue();
        }
      }
      cv.addEventListener('webglcontextlost',onContextLost);
      cv.addEventListener('webglcontextrestored',onContextRestored);

      /* ===== 3. 四款宝可梦球联动色板（精灵球 → 甜蜜球 → 超级球 → 高级球） ===== */
      const STOPS=[
        {
          p:0,top:[251,252,254],bot:[222,228,239],rimA:.96,border:[40,50,68,.13],edge:[42,54,78,.36],line:[24,36,60,.2],gloss:.55,lip:.4,
          well:[255,255,255,.93],rail:[226,52,68,.065],card:[255,255,255,.84],cardHover:[255,255,255,.96],
          tabBg:[255,255,255,.98],badgeBg:[228,52,68,.11],badgeFg:[186,26,44],led:[236,52,68],
          pillTop:[255,95,110],pillBot:[220,44,62],pillBorder:[118,18,30],pillShadow:[104,15,26],
          pillGlow:[235,52,70,.42],pillFg:'#ffffff',pillIn:'rgba(255,235,238,0.68)'
        },
        {
          p:.33,top:[255,199,222],bot:[241,166,203],rimA:.9,border:[204,58,126,.2],edge:[128,28,78,.42],line:[142,30,86,.24],gloss:.42,lip:.34,
          well:[255,246,251,.9],rail:[228,66,142,.095],card:[255,252,254,.78],cardHover:[255,255,255,.93],
          tabBg:[255,255,255,.96],badgeBg:[226,62,136,.14],badgeFg:[172,28,96],led:[238,68,146],
          pillTop:[255,122,182],pillBot:[222,60,134],pillBorder:[122,22,69],pillShadow:[106,18,60],
          pillGlow:[234,70,146,.44],pillFg:'#ffffff',pillIn:'rgba(255,236,246,0.70)'
        },
        {
          p:.67,top:[52,126,208],bot:[20,66,132],rimA:.34,border:[162,216,255,.24],edge:[6,28,66,.72],line:[4,22,54,.62],gloss:.2,lip:.13,
          well:[10,34,74,.52],rail:[8,24,54,.36],card:[255,255,255,.12],cardHover:[255,255,255,.19],
          tabBg:[235,247,255,.20],badgeBg:[245,78,98,.26],badgeFg:[255,226,230],led:[255,92,108],
          pillTop:[255,255,255],pillBot:[220,238,255],pillBorder:[216,48,68],pillShadow:[168,30,48],
          pillGlow:[96,190,255,.45],pillFg:'#13376b',pillIn:'rgba(255,255,255,0.95)'
        },
        {
          p:1,top:[50,54,68],bot:[17,19,27],rimA:.4,border:[245,198,70,.22],edge:[0,0,0,.72],line:[250,205,92,.3],gloss:.1,lip:.07,
          well:[10,11,16,.62],rail:[245,196,62,.085],card:[255,248,226,.08],cardHover:[255,248,226,.15],
          tabBg:[246,196,60,.20],badgeBg:[246,196,60,.18],badgeFg:[255,224,120],led:[248,198,56],
          pillTop:[255,232,124],pillBot:[240,180,42],pillBorder:[94,62,8],pillShadow:[78,50,6],
          pillGlow:[246,194,56,.46],pillFg:'#181c24',pillIn:'rgba(255,252,224,0.85)'
        }
      ];

      let pageRGB=[242/255,244/255,249/255];
      let T=0,P=0,V=0,lean=0,leanV=0,sq=0,sqV=0,prevSpd=0,grab=0,grabT=0,dragging=false;
      let drag=null,mute=0,last=0,request=0,stopped=false,visible=true,dirty=true,initial=true;
      let lastCssW=0,lastCssH=0,lastDpr=0,lastTheme=-1;
      const appliedVars=Object.create(null);
      const linear=Float64Array.from({length:256},(_,i)=>{const c=i/255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);});
      const motionQ=w.matchMedia('(prefers-reduced-motion: reduce)');
      const motion={matches:motionQ.matches,addEventListener:(t,f)=>motionQ.addEventListener?.(t,f),removeEventListener:(t,f)=>motionQ.removeEventListener?.(t,f)};
      const motionSync=()=>{motion.matches=motionQ.matches;};
      motionQ.addEventListener?.('change',motionSync);

      function clearPreview(){
        if(!tabs.hasAttribute('data-preview'))return;
        delete tabs.dataset.preview;
        for(const b of tabBtns)b?.classList.remove('jr-preview');
      }
      function setPreview(idx){
        const nm=names[idx]||'bag';
        if(tabs.dataset.preview===nm)return;
        tabs.dataset.preview=nm;
        for(let i=0;i<tabBtns.length;i++)tabBtns[i]?.classList.toggle('jr-preview',i===idx);
      }

      let arrival=null;
      function enterPane(name,previous){
        arrival?.cancel();arrival=null;
        const pane=screen?.querySelector('.pane[data-p="'+name+'"]');
        if(!pane?.animate||motion.matches||!previous)return;
        const sign=names.indexOf(name)>names.indexOf(previous)?1:-1;
        const movement=pane.animate([{translate:(sign*14)+'px 0',opacity:.53},{translate:'0 0',opacity:1}],{duration:210,easing:'cubic-bezier(.22,1,.36,1)'});
        arrival=movement;
        movement.onfinish=()=>{if(arrival===movement)arrival=null;};
      }

      /* 实时翻页不改变原生选中项。移动中只给相邻两页写合成位移。 */
      let panes=names.map(name=>screen.querySelector('.pane[data-p="'+name+'"]'));
      const here=tabs.closest('.regional-native-status');
      const makeSlot=el=>({el,at:NaN,old:el.style.getPropertyValue('transform'),priority:el.style.getPropertyPriority('transform')});
      let slots=panes.map(makeSlot);
      let following=false,slide=0,snap=null;
      let warmId=0,idleId=0,interest=false,lastInput=0,seenViewport=false;
      const pendingViews=new Map();
      let coolId=0;
      function usePage(i){
        pendingViews.delete(panes[i]);
      }
      // 仅回收由本次预热创建、且从未选中过的外屏页。用户开过的页面保留在原位。
      function dropUnused(){
        coolId=0;
        if(visible&&!stopped)return;
        for(const [el,frame] of pendingViews){
          if(!el.classList.contains('on')&&el.contains(frame)&&el.dataset.built==='1'){
            delete el.dataset.built;
            el.replaceChildren();
          }
        }
        pendingViews.clear();interest=false;
      }
      const missing=()=>panes.some(p=>!p.firstElementChild);
      const mayPrepare=()=>!stopped&&!fd.hidden&&visible&&tabs.isConnected&&
        !here?.hidden&&!dex.classList.contains('folded')&&names.includes(tabs.dataset.view);
      function stopWarm(){
        if(warmId)w.clearTimeout(warmId);
        if(idleId)w.cancelIdleCallback?.(idleId);
        warmId=idleId=0;
      }
      function latestFloor(){
        const f=w.frameElement,m=f?.closest('.mes');
        if(!m)return true;
        const id=Number(m.getAttribute('mesid')),list=context().chat;
        if(!Number.isInteger(id)||!list?.length)return !m.nextElementSibling;
        for(let n=list.length-1;n>id;n--)if(!list[n]?.is_user&&!list[n]?.is_system)return false;
        return true;
      }
      // 原生服务只在第一次选择时填入数据。等可见楼层空闲后调用一次原生渲染器，
      // 在同一任务内恢复选择。不会给未浏览的历史楼层逐一启动地图。
      function warmNative(fast=false){
        if(fast!==true)warmId=idleId=0;
        if(!mayPrepare()||!missing()||(fast!==true&&!interest&&!latestFloor()))return;
        if(fast!==true&&((drag&&(!dragging||w.performance.now()-lastInput<100))||snap)){
          scheduleWarm(145);return;
        }
        if(screen.contains(fd.activeElement)&&fd.activeElement!==screen)return;
        const start=names.indexOf(tabs.dataset.view);
        if(start<0||typeof tabBtns[start]?.onclick!=='function')return;
        const old=panes[start],items=old.querySelector('.items');
        const y=old.scrollTop,listY=items?.scrollTop;
        let changed=false;
        try{
          for(const i of fast===true?[0,1]:[0,1,3,2]){
            if(i===start||panes[i].firstElementChild||typeof tabBtns[i]?.onclick!=='function')continue;
            changed=true;
            tabBtns[i].onclick();
            if(i>=2){
              const f=panes[i].querySelector('iframe');
              if(f)pendingViews.set(panes[i],f);
            }
          }
        }finally{
          if(changed&&tabs.isConnected){
            tabBtns[start].onclick();
            old.scrollTop=y;
            if(listY!=null){const list=old.querySelector('.items');if(list)list.scrollTop=listY;}
          }
        }
      }
      function scheduleWarm(ms=420){
        if(warmId||idleId||!mayPrepare()||!missing())return;
        warmId=w.setTimeout(()=>{
          warmId=0;
          if(w.requestIdleCallback)idleId=w.requestIdleCallback(warmNative,{timeout:270});
          else warmNative();
        },ms);
      }
      function intend(){
        if(stopped)return;
        interest=true;
        if(missing()){stopWarm();scheduleWarm(55);}
      }
      function freeSlot(s){
        if(!Number.isFinite(s.at))return;
        s.el.removeAttribute('data-jr-moving');
        s.el.removeAttribute('data-jr-wait');
        if(s.old)s.el.style.setProperty('transform',s.old,s.priority);
        else s.el.style.removeProperty('transform');
        s.at=NaN;
      }
      function stopFollow(){
        snap=null;if(!following)return;
        for(const s of slots)freeSlot(s);
        screen.removeAttribute('data-jr-follow');
        following=false;tendMap();
      }
      function follow(at){
        at=clamp(at,0,3);
        if(following&&at===slide)return;
        if(!following){
          arrival?.cancel();arrival=null;
          screen.setAttribute('data-jr-follow','');following=true;holdH=shellH;
        }
        slide=at;tendMap();
        const left=Math.floor(at),right=Math.min(3,left+1);
        for(let i=0;i<4;i++){
          const s=slots[i],d=i-at;
          if(i!==left&&i!==right){freeSlot(s);continue;}
          if(!Number.isFinite(s.at)){
            s.el.setAttribute('data-jr-moving','');
            if(!s.el.firstElementChild){
              const loc=dex.querySelector('.at-place')?.textContent?.trim();
              s.el.dataset.jrWait=(i>1&&loc?loc+' · ':'')+['背包','好感','地图','附近'][i]+'加载中…';
            }
          }
          if(s.at!==d){
            s.at=d;
            s.el.style.setProperty('transform','translate3d('+(d*100).toFixed(4)+'%,0,0)','important');
          }
        }
      }
      function releaseTo(idx){
        if(!following)return;
        const dist=Math.abs(idx-slide);
        if(motion.matches||dist<.001){stopFollow();P=idx/3;V=0;return;}
        snap={from:slide,to:idx,start:w.performance.now(),ms:Math.min(225,105+135*dist)};
      }
      function followFrame(now){
        if(dragging){
          follow(T*3);
          return T;
        }
        if(snap){
          const u=clamp((now-snap.start)/snap.ms,0,1);
          if(u<1&&!motion.matches){
            const t=1-(1-u)*(1-u)*(1-u);
            follow(snap.from+(snap.to-snap.from)*t);
            return slide/3;
          }
          P=snap.to/3;V=0;stopFollow();
        }
        return clamp(P,0,1);
      }
      function cancelFollow(){
        if(!drag&&!following&&!dragging)return;
        const g=drag;drag=null;dragging=false;grabT=0;
        if(g)try{dex.releasePointerCapture(g.id)}catch{}
        clearPreview();tabs.classList.remove('jr-dragging');stopFollow();
        const current=names.indexOf(tabs.dataset.view);
        P=T=Math.max(0,current)/3;V=0;dirty=true;queue();
      }
      function resetPageWork(){
        letGo();stopWarm();cancelFollow();
        if(coolId)w.clearTimeout(coolId);
        if(stopped)dropUnused();
        else if(!visible&&pendingViews.size)coolId=w.setTimeout(dropUnused,1800);
      }
      w.addEventListener('blur',cancelFollow);


      let mapNap=0;
      const resting=new WeakMap();
      function restGuest(on){
        try{
          const g=panes[2]?.querySelector('iframe.map-fr')?.contentWindow,d=g?.document;
          if(!d||(on&&d.readyState!=='complete'))return false;
          let s=resting.get(d);
          if(!s){
            if(!on)return true;
            const ask=g.requestAnimationFrame.bind(g),drop=g.cancelAnimationFrame.bind(g),held=new Map();
            let calm=false,seq=1e9,timer=0;
            const pass=()=>{timer=0;ask(t=>{const jobs=[...held];held.clear();for(const [,fn] of jobs)try{fn(t);}catch(e){g.console.error(e);}});};
            g.requestAnimationFrame=fn=>{if(!calm)return ask(fn);held.set(++seq,fn);if(!timer)timer=g.setTimeout(pass,330);return seq;};
            g.cancelAnimationFrame=id=>{if(!held.delete(id))drop(id);};
            s={set(v){if(calm===v)return;calm=v;if(!v&&held.size){g.clearTimeout(timer);pass();}}};
            resting.set(d,s);
          }
          s.set(on);return true;
        }catch{return true;}
      }
      const mapShown=()=>!stopped&&visible&&!fd.hidden&&!dex.classList.contains('folded')&&(tabs.dataset.view==='map'||(following&&slide>1.02&&slide<2.98));
      let mapAwake=null;
      function tendMap(){
        const on=mapShown();
        if(on){if(mapNap){w.clearTimeout(mapNap);mapNap=0;}if(mapAwake!==true){mapAwake=true;restGuest(false);}return;}
        if(mapAwake===false||mapNap)return;
        mapNap=w.setTimeout(()=>{mapNap=0;if(mapShown())return;if(restGuest(true))mapAwake=false;else tendMap();},2600);
      }

      /* ===== 4. 外壳跟随内容：四页各自回报高度，切页时在两者之间平滑过渡 ===== */
      const pageH=[0,0,0,0],box=dex.closest('#pkdex-v121-root')||dex;
      let shellH=0,shellV=0,holdH=0,followChat=0,pressAt=-1e4,foldRun=0;
      const live=()=>visible&&seenViewport&&!stopped&&!fd.hidden&&!motion.matches&&!dex.classList.contains('folded');
      // 保留原有 28px 余量。外壳其余部分只在布局变化时测量，切页时与屏幕高度一起写入。
      const frame=w.frameElement;
      let frameBase=0,reading=null,floorChanged=false,framePad=28;
      function writeFloor(h){
        if(!frame||h<=35||frame.style.height===h+'px')return;
        frame.style.height=h+'px';
        floorChanged=true;
        if(reading?.first){reading.first=false;alignChat();}
      }
      function fitFloor(){
        if(!frame||here?.hidden||stopped)return;
        const h=Math.ceil(trueBox().height+28);
        if(!foldRun&&!dex.classList.contains('folded')&&shellH)frameBase=h-Math.round(shellH);
        writeFloor(h);
      }
      function rememberFloor(entries){
        if(!frame||here?.hidden||stopped)return;
        const entry=entries[0],actual=entry.borderBoxSize?.[0]?.blockSize??trueBox().height;
        const h=Math.ceil(actual+28);
        // 原生高度向上取整，酒馆助手读的是取整后的 body.scrollHeight。
        // 只补齐最末端的不足一个像素，不改变根节点和机身尺寸。
        const pad=h-actual;
        if(framePad!==pad){framePad=pad;fd.body.style.setProperty('--jr-floor-pad',pad+'px');}
        if(!foldRun&&!dex.classList.contains('folded')&&shellH&&actual>36){
          frameBase=h-(parseFloat(appliedVars.__h)||0);
          writeFloor(h);
        }
        if(reading)alignChat();
      }
      const trueBox=()=>w.Element.prototype.getBoundingClientRect.call(box);
      const quickBox=el=>{el.getBoundingClientRect=()=>{
        if((following||snap||shellV||foldRun)&&!here?.hidden&&!stopped){
          const h=(parseFloat(frame.style.height)||0)-28;
          if(h>36)return {x:0,y:0,left:0,top:0,right:lastCssW,bottom:h,width:lastCssW,height:h};
        }
        return w.Element.prototype.getBoundingClientRect.call(el);
      };};
      if(frame)for(const el of new Set([box,here]))if(el)quickBox(el);
      const floorRO=w.ResizeObserver?new w.ResizeObserver(rememberFloor):null;
      floorRO?.observe(box);
      function wantedH(){
        if(following&&!snap){
          // 手指还在滑轨上时只增高、不收缩，滑轨不会从指尖下跑开。
          const l=Math.floor(slide),r=Math.min(3,l+1),a=pageH[l]||pageH[r],b=pageH[r]||a;
          return Math.max(holdH,a+(b-a)*sm(0,1,slide-l));
        }
        return pageH[snap?snap.to:names.indexOf(tabs.dataset.view)]||0;
      }
      function paintShell(){
        const v=Math.round(shellH)+'px';
        if(appliedVars.__h===v)return;
        appliedVars.__h=v;screen.style.setProperty('--jr-h',v);
        if(frameBase&&floorRO&&!foldRun&&!dex.classList.contains('folded'))writeFloor(frameBase+Math.round(shellH));
        else fitFloor();
      }
      function stepShell(dt){
        floorChanged=false;
        const to=wantedH();if(!to)return;
        if(!shellH||motion.matches){shellH=to;shellV=0;}
        else if(shellH!==to||shellV){
          const om=following&&!snap?30:17.5,d=shellH-to,c=shellV+om*d,e=Math.exp(-om*dt);
          shellH=to+(d+c*dt)*e;shellV=(shellV-om*c*dt)*e;
          if(Math.abs(shellH-to)<.5&&Math.abs(shellV)<8){shellH=to;shellV=0;}
        }
        // 前一次尚在收起就重新按下时，避免它越过聊天区可滚动的极限。
        if(drag&&reading&&Math.round(shellH)<reading.minH){shellH=reading.minH;shellV=0;}
        paintShell();showWhole(dt);
      }
      // 屏幕内的四页照旧缩放。拖动与回退时守住按下时的阅读位置，
      // 仅在确认切换后，为实际被遮住的部分平滑让位，不追踪中间经过的页面。
      function pinChat(){
        reading=null;followChat=0;
        const chat=host.document.getElementById('chat');
        if(!frame||!chat?.contains(frame)||!visible||here?.hidden)return;
        const c=chat.getBoundingClientRect(),p=frame.getBoundingClientRect(),d=dex.getBoundingClientRect();
        guardInput();
        const y=chat.scrollTop,gap=Math.max(0,chat.scrollHeight-chat.clientHeight-y);
        reading={chat,y,goal:y,first:true,minH:Math.max(0,Math.round(shellH)-Math.floor(gap)),room:Math.max(0,p.top+d.top-8-c.top),
          over:p.top+d.bottom+10-c.bottom-(parseFloat(appliedVars.__h)||0),until:0};
      }
      function alignChat(){
        const a=reading;
        if(!a||!a.chat.isConnected||stopped||here?.hidden)return;
        if(!drag&&a.until&&w.performance.now()>=a.until){letGo();return;}
        // 浏览器在上一页缩小时曾截断的 scrollTop，下一次变高时可能又会回写。
        const current=a.chat.scrollTop;
        if(Math.abs(current-a.goal)<.51)return;
        const cap=Math.max(0,a.chat.scrollHeight-a.chat.clientHeight);
        const next=Math.min(cap,a.goal);
        if(Math.abs(current-next)>=.51)a.chat.scrollTo({top:next,behavior:'instant'});
      }
      function showWhole(dt){
        if(!reading&&!followChat)return;
        const now=w.performance.now();
        if(followChat&&now>followChat)followChat=0;
        if(!reading&&followChat){const deadline=followChat;pinChat();followChat=reading?deadline:0;}
        if(!reading||drag||dragging)return;
        const a=reading;
        if(followChat){
          const end=Math.min(Math.round(shellH),wantedH()||Math.round(shellH));
          const desire=a.y+clamp(a.over+end,0,a.room),need=desire-a.goal;
          if(need>0){
            a.goal+=Math.min(need,Math.max(1,need*(1-Math.exp(-15*dt))));
            if(!floorChanged||!floorRO)alignChat();
          }else if(!shellV&&!snap)followChat=0;
        }
        if(!followChat&&!snap&&!shellV&&Math.abs(shellH-wantedH())<.5){
          if(!a.until)a.until=now+65;
          if(now>=a.until)letGo();
        }else a.until=0;
      }
      let inputGuard=null;
      function letGo(){
        followChat=0;reading=null;pressAt=-1e4;
        inputGuard?.abort();inputGuard=null;
      }
      function guardInput(){
        if(inputGuard)return;
        inputGuard=new host.AbortController();
        const opts={capture:true,passive:true,signal:inputGuard.signal};
        for(const type of ['wheel','touchmove','pointerdown','keydown'])host.document.addEventListener(type,letGo,opts);
        for(const type of ['wheel','pointerdown','keydown'])fd.addEventListener(type,letGo,opts);
        host.addEventListener('resize',letGo,opts);
      }
      function markMore(){
        const pane=panes[names.indexOf(tabs.dataset.view)],list=pane?.querySelector('.items')||pane;
        const more=!!list&&!list.querySelector('iframe')&&list.scrollHeight-list.clientHeight-list.scrollTop>8;
        if(screen.hasAttribute('data-jr-more')!==more)screen.toggleAttribute('data-jr-more',more);
      }
      let wasArt=false;
      function measured(){
        for(let i=0;i<4;i++){const h=panes[i]?.offsetHeight;if(h>1)pageH[i]=h;}
        markMore();
        const to=wantedH();if(!to)return;
        // 在好感页内开合插图只改一次机身高度，滑动切页仍使用原本的过渡。
        const art=!!panes[1]?.classList.contains('pkav-grow');
        const resizeArt=tabs.dataset.view==='aff'&&!following&&!snap&&(art||wasArt);
        wasArt=art;
        if(resizeArt||!shellH||!live()){shellH=to;shellV=0;paintShell();}
        else if(shellH!==to){dirty=true;queue();}
      }
      const sizer=w.ResizeObserver?new w.ResizeObserver(measured):null;
      function watchPages(){
        sizer?.disconnect();
        for(const p of panes)if(p)sizer?.observe(p);
        if(!sizer)measured();
      }
      screen.addEventListener('scroll',markMore,{passive:true,capture:true});

      /* 地图与附近各在自己的 iframe 里：把外壳的配色接进去，附近的高度由内容回报。 */
      const dressed=new WeakSet();
      function dressNear(f){
        const d=f.contentDocument,r=d?.getElementById('near-root');
        if(!r||dressed.has(r))return;
        dressed.add(r);
        guests.observe(r,{childList:true});
        const s=d.createElement('style');s.id='jr-near-skin';s.textContent=trackSkin.near;(d.body||d.documentElement).append(s);
        const say=()=>{const h=Math.ceil(r.getBoundingClientRect().height);if(h>20)f.style.setProperty('--jr-near',h+'px');};
        if(f.contentWindow.ResizeObserver)new f.contentWindow.ResizeObserver(say).observe(r);
        say();
      }
      // 地图已有的空闲队列在切页结束后继续制作城镇缩略图。地图动画、缩放与交互照常运行。
      let nextWindow=0;
      function shareFrameBudget(ms=320){
        const now=w.performance.now();
        if(ms===320&&now<nextWindow)return;
        try{
          const guest=panes[2]?.querySelector('iframe.map-fr')?.contentWindow,jobs=guest?.__RY_ISO?.api?.WS;
          if(!jobs)return;
          jobs.busyUntil=Math.max(jobs.busyUntil||0,guest.performance.now()+ms);
          nextWindow=now+100;
        }catch{}
      }
      function dressMap(f){
        if(dressed.has(f))return;
        dressed.add(f);
        const skin='<style id="jr-map-skin">'+trackSkin.map+'</style>',src=f.srcdoc||'';
        if(src.includes('jr-map-skin'))return;
        const d=f.contentDocument;
        if(d?.getElementById('hdr')){
          d.head.insertAdjacentHTML('beforeend',skin);
          w.requestAnimationFrame(()=>{if(d.querySelector('svg.map'))d.getElementById('zfit')?.click();});
        }else if(src.includes('</head>')){
          // 首次载入前把配色和“整张铺满”的取景一起放进去，地图只渲染一次。
          const at=src.lastIndexOf('</body>');
          f.srcdoc=(at<0?src:src.slice(0,at)+'<script>'+trackSkin.mapFit+'<\/script>'+src.slice(at)).replace('</head>',()=>skin+'</head>');
        }
      }
      function dressPages(){
        mapAwake=null;tendMap();
        const m=panes[2]?.querySelector('iframe.map-fr'),n=panes[3]?.querySelector('iframe');
        try{if(m)dressMap(m);}catch{}
        if(n){
          if(!dressed.has(n)){dressed.add(n);n.addEventListener('load',()=>{try{dressNear(n);}catch{}});}
          try{dressNear(n);}catch{}
        }
      }
      const guests=new w.MutationObserver(records=>{
        if(records.some(r=>r.target.id==='near-root')){
          const title=dex.querySelector('.jr-title');
          if(title&&dex.isConnected&&!stopped)labelJourney(fd,title);
        }
        if(records.some(r=>r.target.id!=='near-root'&&[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('iframe')||n.querySelector('iframe')))))dressPages();
      });
      guests.observe(screen,{childList:true,subtree:true});
      // 地图连同表头、滑轨一起放得进聊天区：矮屏上把地图压矮，取景跟着缩小，不截断。
      let mapW=0,roomH=0;
      const refitMap=()=>{try{const d=panes[2]?.querySelector('iframe.map-fr')?.contentDocument;if(d?.querySelector('svg.map'))d.getElementById('zfit')?.click();}catch{}};
      function fitRoom(){
        const chat=host.document.getElementById('chat'),high=chat?.contains(w.frameElement)?chat.clientHeight:host.innerHeight;
        const rest=(dex.querySelector('.dx-head')?.offsetHeight||48)+(tabs.offsetHeight||100)+(panes[2]?.querySelector('.map-tip')?.offsetHeight||40)+34;
        const room=Math.max(300,Math.round(high-rest));
        if(!high||Math.abs(room-roomH)<20)return;
        const first=!roomH;roomH=room;dex.style.setProperty('--jr-room',room+'px');
        if(!first)w.requestAnimationFrame(()=>w.requestAnimationFrame(refitMap));
      }
      host.addEventListener('resize',fitRoom);
      // 只有宽度真的变了（转屏、拉窗口）才让地图重新铺满，平时保留玩家自己的缩放。
      const mapSizer=w.ResizeObserver?new w.ResizeObserver(es=>{
        const n=Math.round(es[0].contentRect.width);
        if(n<80)return;
        if(mapW&&Math.abs(n-mapW)>24)refitMap();
        mapW=n;fitRoom();
      }):null;
      mapSizer?.observe(screen);

      /* 收起和展开走同一条高度曲线：卷帘式收到表头，内容原地不动。 */
      let foldFrom=0;
      function foldStart(e){if(e.target?.closest?.('.dx-fold')){letGo();shareFrameBudget(700);foldFrom=dex.getBoundingClientRect().height;}}
      function foldEnd(){
        w.cancelAnimationFrame(foldRun);foldRun=0;
        dex.removeAttribute('data-jr-folding');dex.style.removeProperty('--jr-fold-h');fitFloor();
      }
      function foldPlay(e){
        if(!e.target?.closest?.('.dx-fold')||!foldFrom)return;
        const from=foldFrom,shut=dex.classList.contains('folded');
        foldFrom=0;w.cancelAnimationFrame(foldRun);foldRun=0;
        dex.removeAttribute('data-jr-folding');
        const to=dex.getBoundingClientRect().height;
        if(!shut){last=0;layout();dirty=true;queue();}
        if(motion.matches||Math.abs(to-from)<12){fitFloor();return;}
        dex.setAttribute('data-jr-folding','');
        dex.style.setProperty('--jr-fold-h',from+'px');
        const ms=clamp(190+Math.abs(to-from)*.26,220,330),t0=w.performance.now(),rest=trueBox().height-from+28;
        const run=now=>{
          const u=clamp((now-t0)/ms,0,1),t=1-Math.pow(1-u,3.4);
          const now2=(from+(to-from)*t).toFixed(1);
          dex.style.setProperty('--jr-fold-h',now2+'px');writeFloor(Math.ceil(rest+Number(now2)));
          if(u<1&&!stopped)foldRun=w.requestAnimationFrame(run);else foldEnd();
        };
        fitFloor();foldRun=w.requestAnimationFrame(run);
      }
      dex.addEventListener('click',foldStart,true);
      dex.addEventListener('click',foldPlay);
      function dropShell(){
        sizer?.disconnect();mapSizer?.disconnect();guests.disconnect();foldEnd();host.removeEventListener('resize',fitRoom);
        screen.removeEventListener('scroll',markMore,{capture:true});screen.removeAttribute('data-jr-more');
        dex.removeEventListener('click',foldStart,true);dex.removeEventListener('click',foldPlay);
        floorRO?.disconnect();letGo();
        if(!here?.hidden)fd.body?.style.removeProperty('--jr-floor-pad');
      }

      // Shared colors still inherit. Keep the moving shell, rail and screen updates local.
      const localVars=['--jr-edge','--jr-border','--jr-rail','--jr-card','--jr-card-hover','--jr-led','--jr-line','--jr-fog','--jr-well','--jr-badge-bg','--jr-tab-on-bg','--jr-tab-on-fg','--jr-badge-fg','--jr-map-b','--jr-pill-top','--jr-pill-bot','--jr-pill-border','--jr-pill-shadow','--jr-pill-glow','--jr-pill-fg','--jr-pill-in'];
      let timeInk,foldInk;
      function bindInks(){
        timeInk=dex.querySelector('.at-time')?.style;
        foldInk=dex.querySelector('.dx-fold')?.style;
        for(const key of localVars)delete appliedVars[key];
      }
      bindInks();
      // 会传给每一行文字和卡片的颜色：移动途中约每秒 11 次，停下时补齐
      const inkVars=new Set(['--jr-ink','--jr-muted','--jr-border','--jr-rail','--jr-card','--jr-card-hover','--jr-led','--jr-line','--jr-fog','--jr-tab-on-bg','--jr-tab-on-fg','--jr-badge-bg','--jr-badge-fg','--jr-map-b']);
      let themeAt=0,inkAt=0,skipInk=false;
      function setV(k,v){
        if(appliedVars[k]===v||(skipInk&&inkVars.has(k)))return;
        appliedVars[k]=v;
        switch(k){
          case '--jr-edge':
            cornerBall?.style.setProperty(k,v);dex.style.setProperty(k,v);return;
          case '--jr-led':
            foldInk?.setProperty(k,v); // LED also colors the time dot and item marker.
          case '--jr-border':case '--jr-rail':
            timeInk?.setProperty(k,v);screen.style.setProperty(k,v);return;
          case '--jr-card':
            foldInk?.setProperty(k,v);screen.style.setProperty(k,v);return;
          case '--jr-well':case '--jr-line':case '--jr-fog':case '--jr-tab-on-bg':case '--jr-badge-bg':case '--jr-card-hover':
            screen.style.setProperty(k,v);return;
          case '--jr-tab-on-fg':case '--jr-badge-fg':(panes[0]||screen).style.setProperty(k,v);return;
          case '--jr-map-b':(panes[2]||screen).style.setProperty(k,v);return;
          case '--jr-pill-top':case '--jr-pill-bot':case '--jr-pill-border':case '--jr-pill-shadow':case '--jr-pill-glow':case '--jr-pill-fg':case '--jr-pill-in':tabs.style.setProperty(k,v);return;
          default:dex.style.setProperty(k,v);
        }
      }
      function syncTheme(p,hold=false){
        p=clamp(p,0,1);
        if(cornerBall){
          const rot='rotate('+(-lean*105).toFixed(1)+'deg)';
          if(appliedVars.__rot!==rot){appliedVars.__rot=rot;cornerBall.style.transform=rot;}
        }
        for(let i=0;i<ballShells.length;i++){
          const op=clamp(1-Math.abs(p*3-i),0,1).toFixed(3);
          if(appliedVars[i]!==op){appliedVars[i]=op;ballShells[i].style.opacity=op;}
        }
        if(lastTheme===p)return;
        const themeNow=w.performance.now();
        if(hold&&themeNow-themeAt<30)return;
        themeAt=themeNow;lastTheme=p;
        skipInk=hold&&themeNow-inkAt<90;
        if(skipInk)lastTheme=-1;else inkAt=themeNow;
        let a=STOPS[0],b=STOPS[STOPS.length-1],f=0;
        for(let i=1;i<STOPS.length;i++){
          if(p<=STOPS[i].p){a=STOPS[i-1];b=STOPS[i];f=(p-a.p)/Math.max(.0001,b.p-a.p);break;}
        }
        const mix=(u,v)=>u+(v-u)*f;
        const rgb=(u,v)=>`rgb(${Math.round(mix(u[0],v[0]))} ${Math.round(mix(u[1],v[1]))} ${Math.round(mix(u[2],v[2]))})`;
        const rgba=(u,v)=>`rgba(${Math.round(mix(u[0],v[0]))}, ${Math.round(mix(u[1],v[1]))}, ${Math.round(mix(u[2],v[2]))}, ${mix(u[3],v[3]).toFixed(2)})`;
        const midR=Math.round((mix(a.top[0],b.top[0])+mix(a.bot[0],b.bot[0]))*.5);
        const midG=Math.round((mix(a.top[1],b.top[1])+mix(a.bot[1],b.bot[1]))*.5);
        const midB=Math.round((mix(a.top[2],b.top[2])+mix(a.bot[2],b.bot[2]))*.5);
        pageRGB=[midR/255,midG/255,midB/255];

        const ballPos=p*3,nearest=clamp(Math.round(ballPos),0,3);
        for(let i=0;i<ballShells.length;i++){
          const op=clamp(1-Math.abs(ballPos-i),0,1).toFixed(3);
          if(appliedVars[i]!==op){appliedVars[i]=op;ballShells[i].style.opacity=op;}
        }
        if(cornerBall){
          if(cornerBall.title!==BALL_NAMES[nearest])cornerBall.title=BALL_NAMES[nearest];
        }

        const lum=.2126*linear[midR]+.7152*linear[midG]+.0722*linear[midB];
        const lightInk=lum<.215;
        const ink=lightInk?(p>.82?[250,246,236]:[242,249,255]):(p>.18?[54,18,38]:[26,32,44]);

        setV('--jr-bg-top',rgb(a.top,b.top));
        setV('--jr-bg-bot',rgb(a.bot,b.bot));
        setV('--jr-ink',`rgb(${ink[0]} ${ink[1]} ${ink[2]})`);
        setV('--jr-muted',`rgba(${ink[0]}, ${ink[1]}, ${ink[2]}, ${lightInk?.78:.68})`);
        setV('--jr-rim',p>.74?`rgba(255, 235, 175, ${mix(a.rimA,b.rimA).toFixed(2)})`:`rgba(255, 255, 255, ${mix(a.rimA,b.rimA).toFixed(2)})`);
        setV('--jr-border',rgba(a.border,b.border));
        setV('--jr-edge',rgba(a.edge,b.edge));setV('--jr-line',rgba(a.line,b.line));
        setV('--jr-gloss',mix(a.gloss,b.gloss).toFixed(2));setV('--jr-lip',mix(a.lip,b.lip).toFixed(2));
        const wa=mix(a.well[3],b.well[3]),fog=i=>Math.round(mix(a.bot[i],b.bot[i])*(1-wa)+mix(a.well[i],b.well[i])*wa);
        setV('--jr-fog',`rgb(${fog(0)} ${fog(1)} ${fog(2)})`);
        setV('--jr-well',rgba(a.well,b.well));
        setV('--jr-rail',rgba(a.rail,b.rail));
        setV('--jr-card',rgba(a.card,b.card));
        setV('--jr-card-hover',rgba(a.cardHover,b.cardHover));
        setV('--jr-tab-on-bg',rgba(a.tabBg,b.tabBg));
        setV('--jr-tab-on-fg',lightInk?(p>.82?'rgb(255 236 165)':'rgb(244 251 255)'):`rgb(${ink[0]} ${ink[1]} ${ink[2]})`);
        setV('--jr-badge-bg',lightInk?rgba(a.badgeBg,b.badgeBg):(p>.36?'rgba(36, 28, 58, 0.13)':rgba(a.badgeBg,b.badgeBg)));
        setV('--jr-badge-fg',lightInk?(p>.82?'rgb(255 224 120)':'rgb(218 242 255)'):(p>.18?'rgb(168 32 96)':'rgb(176 28 48)'));
        setV('--jr-map-b',lightInk?'#ffd97d':'#c23c2a');
        setV('--jr-led',rgb(a.led,b.led));

        if(appliedVars.__pill===nearest)return;
        appliedVars.__pill=nearest;
        const ps=STOPS[nearest];
        setV('--jr-pill-top',`rgb(${ps.pillTop.join(' ')})`);
        setV('--jr-pill-bot',`rgb(${ps.pillBot.join(' ')})`);
        setV('--jr-pill-border',`rgb(${ps.pillBorder.join(' ')})`);
        setV('--jr-pill-shadow',`rgb(${ps.pillShadow.join(' ')})`);
        setV('--jr-pill-glow',`rgba(${ps.pillGlow.join(', ')})`);
        setV('--jr-pill-fg',ps.pillFg);
        setV('--jr-pill-in',ps.pillIn);
      }

      let railW=0;
      function layout(force=false){
        if(stopped||!tabs.isConnected)return;
        const nextDpr=Math.max(1,w.devicePixelRatio||1);
        const wide=tabs.clientWidth;
        if(wide!==railW&&wide>40){railW=wide;tabs.style.removeProperty('--jr-tab-h');tabs.style.setProperty('--jr-tab-h',tabs.getBoundingClientRect().height+'px');}
        const rect=tabs.getBoundingClientRect();
        const cssW=Math.round(rect.width||tabs.clientWidth);
        const cssH=Math.round(rect.height||tabs.clientHeight);
        if(cssW<40||cssH<30)return;
        if(!force&&cssW===lastCssW&&cssH===lastCssH&&nextDpr===lastDpr)return;
        lastCssW=cssW;lastCssH=cssH;lastDpr=nextDpr;dpr=nextDpr;
        const cs=w.getComputedStyle(tabs);
        const pt=parseFloat(cs.paddingTop)||5;
        const pb=parseFloat(cs.paddingBottom)||8;
        padXCss=parseFloat(cs.paddingLeft)||22;
        if(drag)drag.rect=rect;
        const cw=Math.round(cssW*dpr),ch=Math.round(cssH*dpr);
        if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}
        if(fallback&&(fallback.width!==cw||fallback.height!==ch)){fallback.width=cw;fallback.height=ch;}
        const innerH=Math.max(46,cssH-pt-pb),innerW=Math.max(150,cssW-padXCss*2);
        k=(innerH*dpr)/SCH;
        trackW=(innerW*dpr)/k;
        const targetW=clamp(Math.round(trackW),140,520);
        if(Scene.resize(targetW,SCH)||texW!==Scene.W){
          texW=Scene.W;
          if(glOK)allocGLTex(texW,SCH);
        }
        orgX=padXCss*dpr;orgY=pt*dpr;
        if(glOK){gl.viewport(0,0,cw,ch);uniformsDirty=true;}
        dirty=true;queue();
      }

      function render2D(kx,hw,hh,p){
        ensure2D();
        const c=ctx2d;
        const rrect=(x,y,rw,rh,r)=>{
          c.beginPath();const rr=Math.min(r,rw/2,rh/2);
          c.moveTo(x+rr,y);c.arcTo(x+rw,y,x+rw,y+rh,rr);c.arcTo(x+rw,y+rh,x,y+rh,rr);
          c.arcTo(x,y+rh,x,y,rr);c.arcTo(x,y,x+rw,y,rr);c.closePath();
        };
        c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
        c.setTransform(k,0,0,k,orgX,orgY);c.imageSmoothingEnabled=false;
        c.fillStyle=`rgb(${Math.round(pageRGB[0]*245)},${Math.round(pageRGB[1]*245)},${Math.round(pageRGB[2]*245)})`;
        rrect(-BZ,-BZ,trackW+2*BZ,SCH+2*BZ,SCH/2+BZ);c.fill();
        c.save();rrect(0,0,trackW,SCH,SCH/2);c.clip();offCtx.putImageData(darkImage,0,0);c.drawImage(off2d,0,0,trackW,SCH);
        rrect(kx-hw,SCH/2-hh,hw*2,hh*2,Math.min(hw,hh)*.94);c.clip();offCtx.putImageData(litImage,0,0);
        c.drawImage(off2d,kx-kx*1.13,(SCH*.5)*(1-1.13),trackW*1.13,SCH*1.13);c.restore();
        c.save();c.setTransform(k,0,0,k,orgX,orgY);
        rrect(.7,.7,trackW-1.4,SCH-1.4,(SCH-1.4)/2);c.clip();
        rrect(kx-hw,SCH/2-hh,hw*2,hh*2,Math.min(hw,hh)*.94);
        c.strokeStyle=p>.72?'rgba(255,224,130,0.52)':'rgba(255,255,255,0.48)';c.lineWidth=.85;c.stroke();c.restore();
      }

      function render(cursor=P,fresh=true){
        if(!cv.width||!cv.height)layout();
        if(!cv.width||!cv.height)return;
        const travel=Math.max(60,trackW*.75),spd=Math.abs(V)*travel;
        const sx=clamp(1+Math.min(.12,spd/2300)+sq,.93,1.18)*(1+.025*grab);
        const sy=(1+.025*grab)*(1+.025*grab)/sx;
        const baseHH=SCH*.5-1.3,baseHW=Math.max(baseHH,trackW*.125-1.3);
        const hw=baseHW*sx,hh=Math.min(SCH*.5-.7,baseHH*sy);
        const kx=trackW*(.125+.75*cursor);
        if(glOK){
          if(fresh||uniformsDirty){
          gl.activeTexture(gl.TEXTURE0);
          gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,Scene.W,SCH,gl.RGBA,gl.UNSIGNED_BYTE,Scene.lit);
          gl.activeTexture(gl.TEXTURE1);
          gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,Scene.W,SCH,gl.RGBA,gl.UNSIGNED_BYTE,Scene.dark);
          }
          if(uniformsDirty){
            gl.uniform2f(U.uRes,cv.width,cv.height);
            gl.uniform1f(U.uK,k);
            gl.uniform2f(U.uOrg,orgX,orgY);
            gl.uniform2f(U.uTrack,trackW,SCH);
            gl.uniform2f(U.uTex,Scene.W,SCH);
            uniformsDirty=false;
          }
          gl.uniform4f(U.uKnob,kx,SCH*.5,hw,hh);
          gl.uniform4f(U.uFx,lean,clamp(cursor,0,1),grab,(w.performance.now()/1000)%1000);
          gl.uniform3f(U.uPage,pageRGB[0],pageRGB[1],pageRGB[2]);
          gl.drawArrays(gl.TRIANGLES,0,3);
        }else render2D(kx,hw,hh,clamp(cursor,0,1));
      }

      function physics(dt){
        if(!(dt>0))return;
        if(motion.matches){P=T;V=0;lean=0;sq=0;grab=grabT;return;}
        const travel=Math.max(60,trackW*.75);
        const steps=Math.max(1,Math.ceil(dt*220)),h=dt/steps;
        const om=dragging?35:13.5,ze=dragging?.80:.83;
        for(let i=0;i<steps;i++){
          const acc=om*om*(T-P)-2*ze*om*V;
          V+=acc*h;P+=V*h;
          if(P<-.025){P=-.025;if(V<0)V*=-.25;}
          else if(P>1.025){P=1.025;if(V>0)V*=-.25;}
          const apx=acc*travel,spd=Math.abs(V)*travel,dsp=(spd-prevSpd)/h;
          prevSpd=spd;
          leanV+=(-340*lean-8.4*leanV-apx*.0085)*h;lean+=leanV*h;
          sqV+=(-660*sq-10.6*sqV+clamp(dsp,-8500,8500)*.014)*h;sq+=sqV*h;
        }
        lean=clamp(lean,-.21,.21);sq=clamp(sq,-.07,.07);
        if(!dragging&&Math.abs(P-T)<.0004&&Math.abs(V)<.002){P=T;V=0;}
        grab+=(grabT-grab)*Math.min(1,dt*14);
      }

      let nap=0,sceneT=0;
      function drift(){
        if(nap||request||stopped||!visible||fd.hidden||dex.classList.contains('folded'))return;
        nap=w.setTimeout(()=>{nap=0;queue();},26);
      }
      function queue(){
        if(nap){w.clearTimeout(nap);nap=0;}
        if(!request&&!stopped&&visible&&!fd.hidden&&!dex.classList.contains('folded'))request=w.requestAnimationFrame(update);
      }
      function update(now){
        request=0;
        if(stopped||!visible||fd.hidden||!tabs.isConnected||dex.classList.contains('folded'))return;
        const dt=last?Math.min((now-last)/1000,.05):.033;
        const moving=dragging||!!snap||!!shellV||!!followChat||Math.abs(shellH-wantedH())>.5||Math.abs(T-P)>.0004||Math.abs(V)>.002||Math.abs(lean)>.004||Math.abs(sq)>.001||Math.abs(grab-grabT)>.01;
        if(!motion.matches&&!dirty&&!moving&&dt<.029){drift();return;}
        last=now;
        if(drag)shareFrameBudget();
        if(dragging)setPreview(clamp(Math.round(T*3),0,3));
        physics(dt);
        const p=followFrame(now);
        syncTheme(p,moving&&!motion.matches);stepShell(dt);
        sceneT+=dt;
        const fresh=!moving||uniformsDirty||sceneT>=.0145;
        if(fresh){Scene.step(Math.min(sceneT,.05),{kv:V*(Scene.W*.75),t:p,grab});Scene.draw();sceneT=0;}
        render(following?p:P,fresh);
        dirty=false;
        if(moving)queue();else if(!motion.matches)drift();
      }

      function set(name){
        const idx=names.indexOf(name);if(idx<0)return;
        usePage(idx);
        const prevView=tabs.dataset.view;
        if(prevView!==name)tabs.dataset.view=name;
        if(!dragging){clearPreview();T=idx/3;}
        if(snap&&snap.to!==idx)stopFollow();
        if(initial||(motion.matches&&!dragging&&prevView!==name)){
          initial=false;P=idx/3;V=0;lean=0;sq=0;
          syncTheme(P);layout(true);Scene.step(.016,{kv:0,t:P,grab:0});Scene.draw();render();
        }else if(!following&&!dragging&&prevView&&prevView!==name){
          enterPane(name,prevView);
        }
        if(prevView&&prevView!==name){
          shareFrameBudget(1050);
          if(w.performance.now()-pressAt<1600)followChat=w.performance.now()+900;
        }
        measured();tendMap();
        if(seenViewport&&!drag&&!following)scheduleWarm();
        dirty=true;queue();
      }

      function ptrNorm(clientX,r){
        const innerW=Math.max(1,r.width-padXCss*2);
        return clamp(((clientX-r.left-padXCss)/innerW-.125)/.75,0,1);
      }
      function down(e){
        if((e.pointerType==='mouse'&&e.button!==0)||e.isPrimary===false||drag)return;
        mute=0;intend();pressAt=w.performance.now();pinChat();shareFrameBudget(450);
        const rect=tabs.getBoundingClientRect(),norm=ptrNorm(e.clientX,rect);
        
        drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,off:Math.abs(norm-(following?slide/3:P))<.18?norm-(following?slide/3:P):0,moved:false,rect,key:e.target?.closest?.('button[data-t]')?.dataset.t};
        grabT=1;dirty=true;queue();
      }
      function move(e){
        if(!drag||e.pointerId!==drag.id)return;
        const dx=Math.abs(e.clientX-drag.x0),dy=Math.abs(e.clientY-drag.y0);
        if(!drag.moved){
          if(dy>dx&&dy>6){letGo();drag=null;dragging=false;grabT=0;clearPreview();tabs.classList.remove('jr-dragging');return;}
          if(dx<5)return;
          snap=null;drag.moved=true;dragging=true;tabs.classList.add('jr-dragging');
          try{dex.setPointerCapture(e.pointerId);}catch{}
        }
        // 同一帧的高频触摸仅更新目标值。布局在按下和尺寸变化时读取。
        lastInput=w.performance.now();T=clamp(ptrNorm(e.clientX,drag.rect)-drag.off,0,1);
        dirty=true;queue();
      }
      function end(e){
        if(!drag||e.pointerId!==drag.id)return;
        // 触屏把隐式捕获从子按钮转交给滑轨时，子按钮也会冒泡一次 lostpointercapture。
        if(e.type==='lostpointercapture'&&e.target!==dex)return;
        const g=drag;drag=null;dragging=false;grabT=0;tabs.classList.remove('jr-dragging');
        clearPreview();
        const canceled=e.type!=='pointerup';
        // 极短的触屏甩动可能在下一次合帧前就已抬手，仍按最终位置判定。
        if(!g.moved){
          const dx=Math.abs(e.clientX-g.x0),dy=Math.abs(e.clientY-g.y0);
          if(canceled||dx<5||dy>dx){
            // 移动浏览器可能吞掉甩动后的首个合成 click。以实际松手为准，保留键盘和鼠标点击。
            if(!canceled&&e.pointerType==='touch'&&dx<5&&dy<7&&names.includes(g.key)){
              mute=Date.now()+400;
              if(tabs.dataset.view!==g.key){select(g.key);set(g.key);}
            }
            
            dirty=true;queue();return;
          }
        }
        mute=Date.now()+400;
        const proj=canceled?(names.indexOf(tabs.dataset.view||'bag')/3):clamp(ptrNorm(e.clientX,g.rect)-g.off,0,1);
        const dest=names[clamp(Math.round(proj*3),0,3)]||'bag';
        const wasLive=following;pressAt=w.performance.now();shareFrameBudget(1050);
        if(!canceled&&dest!==tabs.dataset.view){
          select(dest);
        }
        if(wasLive)releaseTo(names.indexOf(dest));
        set(dest);
        if(wasLive){arrival?.cancel();arrival=null;}
        scheduleWarm();
      }
      function block(e){if(e.detail&&Date.now()<mute){e.preventDefault();e.stopImmediatePropagation();}}
      function wake(){layout();dirty=true;queue();}

      function onVis(){
        tendMap();
        if(fd.hidden||!visible){resetPageWork();return;}
        if(coolId){w.clearTimeout(coolId);coolId=0;}
        last=0;wake();
        if(!drag&&!snap&&(!panes[0].firstElementChild||!panes[1].firstElementChild))warmNative(true);
        scheduleWarm();
      }
      // 状态数据刷新会换掉按钮和列表，但外壳与地图不变。让外壳继续捕获手指，
      // 将同一画布、当前进度和回弹速度交给新滑轨，保留新按钮自带的事件。
      function bindRail(add){
        const method=add?'addEventListener':'removeEventListener';
        tabs[method]('pointerdown',down,true);
        tabs[method]('click',block,true);
        tabs[method]('pointerenter',intend,{passive:true});
        tabs[method]('focusin',intend);
      }
      const hooks=[['pointermove',move],['pointerup',end],['pointercancel',end],['lostpointercapture',end]];
      for(const [nm,fn]of hooks)dex.addEventListener(nm,fn,true);
      bindRail(true);
      function rebind(next){
        const page=tabs.dataset.view||next.querySelector('button.on[data-t]')?.dataset.t,at=slide;
        stopWarm();arrival?.cancel();arrival=null;
        bindRail(false);ro?.unobserve(tabs);io?.unobserve(tabs);
        for(const s of slots)freeSlot(s);
        railW=0;tabs=next;tabBtns=names.map(n=>tabs.querySelector('button[data-t="'+n+'"]'));
        cornerBall=dex.querySelector('.at-ball');
        ballShells=cornerBall?Array.from(cornerBall.querySelectorAll('.pb-shell')):[];
        for(let i=0;i<4;i++)delete appliedVars[i];
        delete appliedVars.__rot;delete appliedVars.__pill;lastTheme=-1;bindInks();
        panes=names.map(n=>screen.querySelector('.pane[data-p="'+n+'"]'));
        slots=panes.map(makeSlot);watchPages();dressPages();
        const blank=tabs.querySelector('.pk-dive-canvas');
        if(blank&&blank!==cv){blank.replaceWith(cv);if(fallback)cv.after(fallback);}
        if(page)tabs.dataset.view=page;
        bindRail(true);ro?.observe(tabs);io?.observe(tabs);
        if(dragging){
          tabs.classList.add('jr-dragging');
          setPreview(clamp(Math.round(T*3),0,3));
        }
        if(following){
          slide=-1;
          follow(at);
          if(missing())warmNative(true);
        }
        syncTheme(following?at/3:clamp(P,0,1));
        dirty=true;queue();
      }

      const ro=w.ResizeObserver?new w.ResizeObserver(()=>layout()):null;
      ro?.observe(tabs);
      const io=w.IntersectionObserver?new w.IntersectionObserver(es=>{visible=es[0].isIntersecting;seenViewport=true;onVis();}):null;
      io?.observe(tabs);if(!io){seenViewport=true;w.queueMicrotask(onVis);}
      fd.addEventListener('visibilitychange',onVis);
      motion.addEventListener?.('change',wake);
      syncTheme(0);layout(true);watchPages();dressPages();

      return {
        set,
        rebind,get pos(){return P;},
        dispose(){
          stopped=true;resetPageWork();arrival?.cancel();clearPreview();dropShell();
          screen.style.removeProperty('--jr-h');
          for(const key of localVars){tabs.style.removeProperty(key);panes[0]?.style.removeProperty(key);panes[2]?.style.removeProperty(key);screen.style.removeProperty(key);timeInk?.removeProperty(key);foldInk?.removeProperty(key);}
          cornerBall?.style.removeProperty('--jr-edge');
          bindRail(false);
          w.removeEventListener('blur',cancelFollow);
          ro?.disconnect();io?.disconnect();w.cancelAnimationFrame(request);
          cv.removeEventListener('webglcontextlost',onContextLost);
          cv.removeEventListener('webglcontextrestored',onContextRestored);
          fallback?.remove();fallback=null;
          cv.style.removeProperty('visibility');
          fd.removeEventListener('visibilitychange',onVis);
          motion.removeEventListener?.('change',wake);motion.removeEventListener('change',motionSync);w.clearTimeout(nap);w.clearTimeout(mapNap);restGuest(false);for(const el of [box,here])if(el)delete el.getBoundingClientRect;
          for(const [nm,fn]of hooks)dex.removeEventListener(nm,fn,true);
          if(gl){
            try{
              for(const t of glRes.tex)gl.deleteTexture(t);
              if(glRes.buf)gl.deleteBuffer(glRes.buf);
              if(glRes.vao)gl.deleteVertexArray(glRes.vao);
              if(glRes.prog)gl.deleteProgram(glRes.prog);
              gl.getExtension('WEBGL_lose_context')?.loseContext();
            }catch{}
            gl=null;glOK=false;
          }
        }
      };
    }
    function labelJourney(fd,title){
      const chat=context().chat||[];
      let id;
      try{id=host.PKMRegionalDex?.mesId?.(fd.defaultView);}catch{}
      if(!Number.isInteger(id)){
        const m=fd.defaultView.frameElement?.closest?.('.mes')?.getAttribute('mesid');
        if(m!=null&&m!==''&&Number.isInteger(Number(m)))id=Number(m);
      }
      const end=Number.isInteger(id)&&id>=0?Math.min(chat.length,id+1):chat.length;
      const val={};
      for(let i=end-1;i>=0&&i>=end-6;i--){
        if(chat[i]?.is_user)continue;
        const tags=String(chat[i]?.mes||'').match(/<pkm_state>[\s\S]*?<\/pkm_state>/gi);
        if(!tags?.length)continue;
        const body=tags[tags.length-1].replace(/<\/?pkm_state>/gi,'');
        for(const s of body.split(/\r?\n/)){
          const pair=s.match(/^\s*(时间|地点)\s*[:：]\s*(.+)$/);
          if(pair)val[pair[1]]=pair[2].trim();
        }
        break;
      }
      let world;
      if(!val.时间||!val.地点){
        for(let i=end-1;i>=0&&i>=end-40;i--){
          const msg=chat[i],opt={type:'message',message_id:i};
          let vars;
          try{vars=(owner.Mvu||host.Mvu)?.getMvuData?.(opt);}catch{}
          if(!vars?.stat_data?.pkm){try{vars=owner.getVariables?.(opt);}catch{}}
          const raw=msg?.variables?.[msg.swipe_id??0];
          world=(vars?.stat_data?.pkm||raw?.stat_data?.pkm)?.world;
          if(world&&(world.location||world.time))break;
        }
        if(!world&&end===chat.length){try{world=host.PKMKanto?.read?.()?.world;}catch{}}
      }
      const location=String(val.地点||world?.location||'关都之旅').trim();
      const time=String(val.时间||world?.time||'').trim();
      const place=title.querySelector('.at-place'),clock=title.querySelector('.at-time');
      if(place.title===location&&clock.title===time)return;
      place.textContent=location;place.title=location;clock.hidden=!time;
      clock.querySelector('span').textContent=time;
      clock.title=time;
    }
    // 复用原先四个切页按钮及其点击事件；地图、背包、好感、附近内部 DOM 与逻辑零改动。
    function styleGear(dex,bars,select,fd){
      const tabs=dex.querySelector('.dx-tabs'),head=dex.querySelector('.dx-head'),screen=dex.querySelector('.dx-screen');
      if(!tabs||!head||!screen)return;
      const old=bars.get(dex);
      if(old&&old.tabs===tabs&&old.head===head&&old.screen===screen&&old.path===screen.parentElement&&tabs.querySelector('.pk-dive-canvas')){
        labelJourney(fd,old.title);
        return;
      }
      const carry=old&&old.screen===screen?old.track:null;
      old?.release(!!carry);
      const marks=new Set();
      for(const leaf of [tabs,head,screen]){
        for(let el=leaf.parentElement;el&&el!==dex;el=el.parentElement){
          if(el.inert)el.inert=false;
          el.setAttribute('data-jr-through','');marks.add(el);
        }
      }
      dex.classList.add('jr-panel');
      const uid='u'+(++ballUid);
      const title=fd.createElement('div');title.className='jr-title';
      title.innerHTML=trackSkin.head.replace(/__UID__/g,uid);
      head.prepend(title);labelJourney(fd,title);
      const bg=fd.createElement('template');bg.innerHTML=trackSkin.land;
      const art=Array.from(bg.content.children);
      tabs.prepend(bg.content);
      const buttons=[];
      for(const name of statusPages){
        const b=tabs.querySelector('button[data-t="'+name+'"]');
        if(!b)continue;
        const t=fd.createElement('template');t.innerHTML=trackSkin.icons[name];
        const icon=t.content.firstElementChild,span=fd.createElement('span');
        span.className='jr-key';
        const node=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
        if(node){node.replaceWith(span);span.append(node);}
        else{span.textContent=({bag:'背包',aff:'好感',map:'地图',near:'附近'})[name];b.append(span);}
        b.prepend(icon);
        buttons.push(()=>{icon.remove();if(node)span.replaceWith(node);else span.remove();});
      }
      const track=carry||trackGesture(tabs,p=>select(p,true));
      if(carry)carry.rebind(tabs);
      const release=(keepTrack=false)=>{
        if(!keepTrack)track.dispose();tabs.classList.remove('jr-dragging');
        if(!keepTrack)delete tabs.dataset.view;title.remove();for(const a of art)a.remove();
        for(const dispose of buttons)dispose();
        if(keepTrack)return;
        dex.classList.remove('jr-panel');
        for(const prop of ['--jr-bg-top','--jr-bg-bot','--jr-ink','--jr-muted','--jr-rim','--jr-border','--jr-well','--jr-rail','--jr-card','--jr-card-hover','--jr-tab-on-bg','--jr-tab-on-fg','--jr-badge-bg','--jr-badge-fg','--jr-map-b','--jr-led','--jr-pill-top','--jr-pill-bot','--jr-pill-border','--jr-pill-shadow','--jr-pill-glow','--jr-pill-fg','--jr-pill-in','--jr-edge','--jr-line','--jr-gloss','--jr-lip','--jr-fog','--jr-h','--jr-room'])dex.style.removeProperty(prop);
        for(const el of marks)el.removeAttribute('data-jr-through');
      };
      bars.set(dex,{tabs,head,screen,title,path:screen.parentElement,track,release});
    }
    // 位置跟随 visualViewport，拖动只影响未展开时的图鉴缩影。
    let fitStamp='';
    const panelObserver=new host.ResizeObserver(()=>{if(!dead)fitDevice()});
    panelObserver.observe(stage);
    function fitDevice(force=false){
      if(!root||!frame)return;
      const model=root.dataset.activeDex||region;
      const row=root.querySelector('.regional-native-status:not([hidden])')||root;
      const machine=row.querySelector('.pkdex');
      if(!machine||row.dataset.nativeRegion&&row.dataset.nativeRegion!==model)return;
      // 只加属性、不改文字：网站模块会把文字写回去，两边对改会卡死
      const tag=machine.querySelector('[data-device-trainer]');
      if(tag&&!tag.dataset.jrNamed){
        tag.dataset.jrNamed='1';
        const mark=()=>{
          const n=/^\{+\s*user\s*\}+$/.test(tag.textContent)&&context().name1||'';
          if((tag.dataset.jrName||'')===n)return;
          if(n)tag.dataset.jrName=n;else delete tag.dataset.jrName;
        };
        mark();new host.MutationObserver(mark).observe(tag,{childList:true});
      }
      const h=stage.clientHeight,w=stage.clientWidth;
      if(h<80||w<100)return;
      const stamp=model+'/'+w+'/'+h;
      if(!force&&fitStamp===stamp&&machine.dataset.fitStamp===stamp)return;
      fitStamp=stamp;machine.dataset.fitStamp=stamp;
      // 预留原版握柄、铰链和底部阴影，不改变内屏的素材或布局。
      const edge=model==='johto'?22:model==='kanto'?18:24;
      const room=Math.max(h-edge*2,34);
      const px=(n,val)=>root.style.setProperty(n,Math.round(val)+'px');
      const scale=(v)=>row.style.zoom=String(Math.floor(v*1000)/1000);
      let ratio=1;
      if(model==='johto'){
        ratio=Math.min(1,Math.max(.8,(room-60)/740));
        const body=Math.max(270,Math.min(520,Math.floor((room/ratio-58)/2.04)));
        px('--jr-johto-height',body);
        px('--jr-lid-height',body*.85);
        px('--jr-flap-height',body*.19);
        root.toggleAttribute('data-small-lcd',body<355);
      }
      if(model==='kanto'){
        ratio=Math.min(1,Math.max(.82,room/640));
        px('--jr-kanto-height',330);
      }
      scale(ratio);
      if(model==='hoenn'){
        px('--jr-hoenn-height',260);
        const lcd=row.querySelector('#hcFrame'),extra=machine.offsetHeight-260,wide=lcd?.offsetWidth||260;
        px('--jr-hoenn-height',Math.max(150,Math.min(room-extra-2,wide*1.5,480)));
      }
      if(model==='kanto'){
        const extra=machine.offsetHeight-330;
        px('--jr-kanto-height',Math.max(205,Math.min(620,Math.floor(room/ratio-extra-3))));
      }
      for(let n=0;n<3;n++){
        const full=machine.offsetHeight;
        if(full*ratio<=room+1)break;
        ratio=Math.max(.09,Math.min(ratio,(room-2)/full));scale(ratio);
      }
      const mh=machine.offsetHeight;
      panel.style.height=Math.min(h,Math.ceil(mh*ratio+edge*2))+'px';
      const body=Number.parseFloat(root.style.getPropertyValue('--jr-johto-height'))||0;
      const drop=model==='johto'?(.52*body+9):0;
      panel.style.setProperty('--case-drop',Math.round(drop*ratio)+'px');
      panel.style.setProperty('--crown-offset',Math.min(panel.clientWidth*.54,ratio*260)+'px');
      panel.style.setProperty('--cap-top',(model==='hoenn'?Math.max(0,(Math.min(h,Math.ceil(mh*ratio+edge*2))-mh*ratio)/2-20):0)+'px');
      if(model==='kanto')sizeLid(machine,ratio);else{lidBox.hidden=true;lidArt='';}
      if(!panel.classList.contains('shut'))fitShade(true);
    }
    function syncFrameNow(){fitDevice()}
    function placePanel(){fitDevice()}


    /* 悬浮窗专用：统一内外层 BFC 高度消除真机 37px 高度拉锯 + 锁定关都物理内屏高度 + 独立 3D 裁剪翻盖 */
    const POCKET_ANIM_CSS=`
      html body #pkdex-v121-root[data-journey-view="pocket"]{--pk-rate:1;display:flow-root!important;padding-top:0!important;padding-bottom:0!important}
      html body #pkdex-v121-root[data-journey-view="pocket"]>.regional-native-status:not([hidden]){display:flow-root!important;margin:0!important;padding:0!important}
      html body #pkdex-v121-root[data-journey-view="pocket"]>[data-native-region="kanto"]>.pkdex[data-skin="hardware"],
      html body #pkdex-v121-root[data-journey-view="pocket"]>.pkdex[data-skin="hardware"]{
        --case-grain:none!important;
        margin-top:4px!important;margin-bottom:4px!important
      }
      html body #pkdex-v121-root[data-journey-view="pocket"] [data-native-region="kanto"]>.pkdex[data-skin="hardware"] .dx-screen,
      html body #pkdex-v121-root[data-journey-view="pocket"]>.pkdex[data-skin="hardware"] .dx-screen{
        height:clamp(315px,calc(var(--pkdex-view-height,844px) * .45),424px)!important;
        max-height:424px!important;min-height:0!important;overflow-y:auto!important
      }
      html body #pkdex-v121-root[data-journey-view="pocket"] .dex-grid .cell{
        content-visibility:auto;contain-intrinsic-size:74px 92px
      }
      html body #pkdex-v121-root[data-journey-view="pocket"] [data-pk-no-anim],
      html body #pkdex-v121-root[data-journey-view="pocket"] [data-pk-no-anim] *{transition:none!important;animation:none!important}
      html body #pkdex-v121-root[data-journey-view="pocket"] .pk-kanto-boot{
        position:absolute;inset:0;z-index:16;pointer-events:none!important;border-radius:8px;
        background:#0c1c1e;opacity:0;visibility:hidden;overflow:hidden;contain:layout paint style;will-change:opacity
      }
      html body #pkdex-v121-root[data-journey-view="pocket"] .pk-kanto-boot::before{
        content:"";position:absolute;left:0;right:0;top:calc(50% - 2px);height:4px;
        background:linear-gradient(180deg,#8cf8e5,#e9fffb 50%,#8cf8e5);opacity:0;will-change:transform,opacity
      }
      html body #pkdex-v121-root[data-journey-view="pocket"] .pkdex[data-pk-lid="closed"] .pk-kanto-boot{opacity:1;visibility:visible}
      html body #pkdex-v121-root[data-journey-view="pocket"] .pkdex[data-pk-lid="opening"] .pk-kanto-boot{
        visibility:visible;animation:pk-k-boot-on calc(.40s / var(--pk-rate,1)) ease-out both
      }
      html body #pkdex-v121-root[data-journey-view="pocket"] .pkdex[data-pk-lid="opening"] .pk-kanto-boot::before{
        animation:pk-k-beam-on calc(.40s / var(--pk-rate,1)) ease-out both
      }
      html body #pkdex-v121-root[data-journey-view="pocket"] .pkdex[data-pk-lid="closing"] .pk-kanto-boot{
        visibility:visible;animation:pk-k-boot-off calc(.22s / var(--pk-rate,1)) ease-in both
      }
      html body #pkdex-v121-root[data-journey-view="pocket"] .pkdex[data-pk-lid="closing"] .pk-kanto-boot::before{
        animation:pk-k-beam-off calc(.22s / var(--pk-rate,1)) ease-in both
      }
      @keyframes pk-k-boot-on{0%,20%{opacity:1}52%{opacity:.55}100%{opacity:0}}
      @keyframes pk-k-beam-on{0%{opacity:0;transform:scale(.08,1)}26%{opacity:1;transform:scale(1,1.4)}62%{opacity:.72;transform:scale(1,36)}100%{opacity:0;transform:scale(1,68)}}
      @keyframes pk-k-boot-off{0%{opacity:0}55%{opacity:.92}100%{opacity:1}}
      @keyframes pk-k-beam-off{0%{opacity:0;transform:scale(1,1)}32%{opacity:1;transform:scale(1,1)}100%{opacity:0;transform:scale(.04,1)}}

    `+"html,html body{width:100%;height:100%;padding:0!important;margin:0!important;overflow:hidden!important;overscroll-behavior:none;-webkit-text-size-adjust:100%}\nhtml body #pkdex-v121-root[data-journey-view=pocket]{display:grid!important;place-items:center;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);width:100%;height:100%;min-height:0!important;padding:0 6px!important}\nhtml body #pkdex-v121-root[data-journey-view=pocket]>.regional-native-status:not([hidden]){width:100%;min-width:0;display:flow-root}\nhtml body #pkdex-v121-root[data-journey-view=pocket] [data-native-region=kanto]>.pkdex[data-skin=hardware] .dx-screen{\n height:var(--jr-kanto-height,330px)!important;min-height:0!important;max-height:none!important\n}\nhtml body #pkdex-v121-root[data-journey-view=pocket] [data-native-region=kanto] .dx-head{z-index:30}\nhtml body #pkdex-v121-root[data-journey-view=pocket] [data-native-region=kanto] .dx-fold{position:relative}\nhtml body #pkdex-v121-root[data-journey-view=pocket] [data-native-region=kanto] .dx-fold:after{content:'';position:absolute;inset:-9px}\nhtml body #pkdex-v121-root[data-journey-view=pocket] [data-native-region=kanto] .pkdex[data-pk-lid=opening] .pk-kanto-boot,\nhtml body #pkdex-v121-root[data-journey-view=pocket] [data-native-region=kanto] .pkdex[data-pk-lid=opening] .pk-kanto-boot::before{animation-delay:calc(.24s / var(--pk-rate,1));animation-duration:calc(.46s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] [data-native-region=kanto] .pkdex[data-pk-lid=closing] .pk-kanto-boot,\nhtml body #pkdex-v121-root[data-journey-view=pocket] [data-native-region=kanto] .pkdex[data-pk-lid=closing] .pk-kanto-boot::before{animation-duration:calc(.17s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] [data-native-region=kanto]>.pkdex{box-shadow:inset 2px 3px 3px #ff959a78,inset -4px -5px 6px #580b23a6,inset 0 -2px 1px #f2586188,0 5px 0 #891529,0 8px 0 #640d21,0 10px 0 #3d0d1a!important}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard{--t:calc(.62s / var(--pk-rate,1));--e:cubic-bezier(.32,1.12,.42,1)}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard.closed{--t:calc(.44s / var(--pk-rate,1));--e:cubic-bezier(.5,.04,.62,.94)}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard .jc-model{height:calc(var(--lid-h) + var(--body-h) + var(--flap-h) + 70px);perspective:2100px;transition:none}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard .jc-assembly{top:calc(var(--lid-h) + 37px);transition:transform var(--t) cubic-bezier(.3,.7,.2,1)}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard.closed .jc-assembly{transform:translateY(calc((var(--flap-h) - var(--lid-h)) * .5 + 9px))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard .jc-upper{transition:transform var(--t) var(--e) calc(.05s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard.closed .jc-upper{transition-delay:0s}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard .jc-flap{transition:transform calc(var(--t) * .86) var(--e)}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard.closed .jc-flap{transition-delay:calc(.09s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard .jc-face:after{content:\"\";position:absolute;inset:-3px;z-index:20;border-radius:inherit;pointer-events:none;opacity:0;background:linear-gradient(180deg,#2a0c04d9,#2a0c0480);transition:opacity var(--t) cubic-bezier(.4,.1,.5,1)}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard :is(.jc-upper-outside,.jc-flap-outside):after{opacity:.9}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard.closed :is(.jc-upper-outside,.jc-flap-outside):after{opacity:0}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard.closed :is(.jc-upper-inside,.jc-flap-inside):after{opacity:.9}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard .jc-lcd:after{content:\"\";position:absolute;inset:0;z-index:12;pointer-events:none;background:linear-gradient(160deg,#1d2a20,#0d150f 60%);opacity:0;transition:opacity calc(.34s / var(--pk-rate,1)) ease-out calc(.3s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard .jc-upper .jc-lcd:after{transition-delay:calc(.4s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #johtoCard.closed .jc-lcd:after{opacity:1;transition:opacity calc(.12s / var(--pk-rate,1)) ease-in}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .hc-device{perspective:1500px;perspective-origin:100% 46%}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .hc-lid{transform:rotateY(91deg);transition:transform calc(.56s / var(--pk-rate,1)) cubic-bezier(.42,.02,.3,1),filter calc(.5s / var(--pk-rate,1)) cubic-bezier(.5,0,.6,1),visibility 0s linear calc(.56s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard.closed .hc-lid{transform:rotateY(0deg);transition:transform calc(.43s / var(--pk-rate,1)) cubic-bezier(.5,.03,.74,.6),filter calc(.43s / var(--pk-rate,1)) linear,visibility 0s}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .hc-shade{transition:opacity calc(.56s / var(--pk-rate,1)) cubic-bezier(.4,.1,.3,1)}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .hc-hinge i:nth-of-type(2){transition:background-position calc(.56s / var(--pk-rate,1)) cubic-bezier(.42,.02,.3,1)}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard.opening :is(.hc-boot,.hc-boot-logo,.hc-boot-bar em){animation-duration:calc(.78s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard.closing .hc-boot{animation-duration:calc(.16s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard.closing .hc-boot:before{animation-duration:calc(.16s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard.opening .hc-boot:before{animation-duration:calc(.78s / var(--pk-rate,1))}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-small-lcd] #johtoCard .jc-frame{top:25px;bottom:27px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-small-lcd] #johtoCard .jc-upper .jc-frame{top:20px;bottom:30px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-small-lcd] #johtoCard .dex-bar{flex-wrap:nowrap;gap:4px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-small-lcd] #johtoCard .dex-bar input{min-width:50px;width:100%}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-small-lcd] #johtoCard .dex-bar .seg{flex:none;width:auto}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-small-lcd] #johtoCard .dex-bar .seg button{flex:none}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .hc-latch:after{content:'';position:absolute;inset:-9px -5px -6px}\n@media(prefers-reduced-motion:reduce){\n html body #pkdex-v121-root[data-journey-view=pocket] .pkdex,html body #pkdex-v121-root[data-journey-view=pocket] .pkdex *{animation-duration:.01ms!important;transition-duration:0s!important;transition-delay:0s!important}\n}\n\nhtml body #pkdex-v121-root[data-journey-view=pocket]>[data-native-region=kanto]{max-width:778px}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .dex-bar{flex-wrap:wrap}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .dex-bar .seg{max-width:100%}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .dex-bar .seg button{white-space:nowrap}\n@media(max-width:360px){\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .dex-bar .seg{width:100%}\nhtml body #pkdex-v121-root[data-journey-view=pocket] #hoennCard .dex-bar .seg button{flex:auto;padding:3px 2px}\n}\n"+"html body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .dex-bar{gap:6px;margin-bottom:6px;flex-wrap:wrap}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .dex-bar input{flex:1 1 84px;min-width:78px;min-height:32px;height:32px;padding:4px 9px;border-width:1px;font-size:12.5px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .dex-bar .seg{flex:0 0 auto;width:auto;padding:2px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .dex-bar .seg button{flex:auto;padding:4px 7px;min-height:28px;font-size:12px;white-space:nowrap}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .dex-grid{gap:5px;padding:2px 1px 3px;grid-template-columns:repeat(auto-fill,minmax(66px,1fr))}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .cell{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:13px 48px auto;justify-items:center;align-content:start;gap:1px;min-height:0;height:auto;padding:3px 2px 4px;border-width:1px;border-radius:8px;contain-intrinsic-size:66px 86px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .cell>.no{justify-self:start;font-size:10.5px;line-height:13px;padding-left:3px;color:#6d7880}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .cell>img:not(.own){width:52px;height:48px;margin:0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .cell>.nm{width:100%;font-size:12px;line-height:16px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .cell .own{right:3px;top:2px;width:15px;height:15px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .dex-info.show,html body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #upperContent>.dex-info:not([hidden]){\ndisplay:grid!important;grid-template-columns:minmax(92px,37%) minmax(0,1fr);grid-template-rows:auto auto auto auto minmax(0,1fr);\ncolumn-gap:11px;align-items:start;align-content:start;text-align:left}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>*{grid-column:1/-1;min-width:0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-top{grid-row:1;min-height:30px;margin-bottom:5px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-pic{grid-column:1;grid-row:2/5;align-self:stretch;float:none;width:auto;height:auto;min-height:112px;margin:0;border-radius:10px;overflow:hidden}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-pic img{width:100%;height:100%;max-width:116px;max-height:112px;object-fit:contain;object-position:center}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-sw{grid-column:1;grid-row:5;margin:5px 0 0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-sw button{padding:4px 9px;min-height:26px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-name{grid-column:2;grid-row:2;text-align:left;font-size:20px;line-height:1.3}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-types{grid-column:2;grid-row:3;justify-content:flex-start;margin:4px 0 6px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-meta{grid-column:2;grid-row:4/6;margin:0;gap:4px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-meta div{padding:3px 6px;line-height:1.4}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-meta div:not(:last-child){white-space:nowrap}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-lock{margin-top:7px;padding:5px 8px;border-radius:7px;background:#7d8a7a14;font-size:12px;line-height:1.55}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>:is(.di-types,.di-name)+.di-lock{grid-column:2;grid-row:4/6;margin:0;text-align:left}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.stat{margin:2px 0;grid-template-columns:30px 26px minmax(0,1fr);line-height:1.5}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-meta+.stat{margin-top:9px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-met{margin-top:7px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto]>.pkdex[data-skin=hardware]{padding:9px 9px 13px 8px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .case-seam{height:72px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .case-hinge{top:74px;bottom:30px;right:-9px;width:13px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-head{display:flex;align-items:flex-start;gap:9px;min-height:60px;padding:0 1px 0 3px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .lens{flex:none;width:45px;height:45px;margin:1px 0 0;padding:4px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .lens i:before{width:14px;height:9px;left:5px;top:4px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .leds{position:absolute;left:58px;top:2px;margin:0;gap:5px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .leds b{width:7px;height:7px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-title{flex:1 1 auto;padding-top:11px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-title .wordmark{font-size:19px;letter-spacing:1.3px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-count{flex:none;display:flex;flex-flow:row nowrap;gap:4px;margin-top:11px;align-self:flex-start}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-count span{height:19px;padding:0 5px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-count b{font-size:13px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-fold{flex:none;width:23px;height:19px;margin-top:11px;align-self:flex-start}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .screen-assembly{padding:4px 5px 3px;border-radius:8px 8px 9px 18px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .plate-top{display:none}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .glass-frame{border-width:3px;border-radius:5px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .monitor-status{height:18px;padding:0 7px;font-size:8px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .plate-bottom{height:12px;padding:3px 4px 0 11px;font-size:6px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .plate-bottom .speaker-grille{gap:1px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .plate-bottom .speaker-grille i{height:1px;width:26px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-tabs{margin:7px 0 9px;gap:6px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-tabs button{padding:0 2px;min-height:34px;font-size:13px;line-height:1.3}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .hardware-console{min-height:0;padding:0 4px 3px;gap:10px;align-items:center}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .console-cluster{flex:1 1 auto;min-width:0;display:grid;grid-template-columns:36px minmax(76px,124px) 34px;grid-template-rows:auto;gap:9px;align-items:center}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .rubber-knob{grid-column:1;grid-row:1;width:36px;height:36px;margin:0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .mini-lcd{grid-column:2;grid-row:1;height:38px;padding:4px 7px 3px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .mini-lcd>span{display:none}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .mini-lcd strong{margin:0;font-size:13px;line-height:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .mini-lcd strong[data-jr-name]{font-size:0;letter-spacing:0;line-height:0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .mini-lcd strong[data-jr-name]:after{content:attr(data-jr-name);font-size:13px;letter-spacing:2px;display:block;line-height:15px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .mini-lcd small{position:static;display:block;max-width:none;margin-top:1px;font-size:7.5px;line-height:11px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .quick-keys{grid-column:3;grid-row:1;flex-direction:column;gap:7px;padding:0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .quick-keys>div{gap:4px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .quick-key{width:34px;height:7px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .quick-key:after{content:\"\";position:absolute;inset:-7px -6px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .hardware-dpad{width:57px;height:57px;grid-template:repeat(3,19px)/repeat(3,19px)}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .hardware-dpad button{width:19px;height:19px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .hardware-dpad button:not(.dpad-center):after{content:\"\";position:absolute;inset:-6px;z-index:-1}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dpad-unit>span{display:none}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-foot{margin:3px 0 0;padding:0 4px 0 12px;font-size:9px;line-height:13px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] [data-p=dex],html body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] [data-p=tr]{padding:7px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard{--circle:66px;--ring:88px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .jc-model{margin:0 13px 0 9px;height:calc(var(--lid-h) + var(--body-h) + var(--flap-h) + 48px)}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .jc-frame{left:9px;right:9px;top:21px;bottom:11px;padding:2px;border-width:2px;border-radius:6px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .jc-upper .jc-frame{left:9px;right:9px;top:10px;bottom:23px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .jc-light{bottom:11px;width:8px;height:8px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .jc-upperbar{height:18px;flex-basis:18px;padding:1px 9px;border-bottom-width:1px;font-size:9px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .jc-tabs{flex:0 0 36px;border-top-width:1px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .jc-tabs button{flex-direction:row;gap:6px;min-height:0;padding:0 4px;font-size:13px;letter-spacing:.05em}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .jc-tabs svg{width:15px;height:15px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard [data-p=dex],html body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard [data-p=tr]{padding:6px!important}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .dex-bar{flex-wrap:nowrap}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .dex-grid{gap:5px;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));grid-auto-rows:max-content}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .cell{grid-template-rows:12px 42px auto;min-height:0;padding:3px 2px 3px;contain-intrinsic-size:62px 78px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard .cell>img:not(.own){width:48px;height:42px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent{padding:5px 9px 7px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent>.dex-info:not([hidden]){column-gap:12px;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:auto auto auto auto}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-top{grid-column:3/-1;min-height:18px;margin:0;padding:0;background:transparent}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-pic{grid-column:1/3;grid-row:1/4;width:auto;height:auto;min-height:86px;margin:0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-pic img{width:100%;height:100%;max-height:88px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-sw{grid-column:1/3;grid-row:4;margin:4px 0 0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-name{grid-column:3/-1;grid-row:2;font-size:19px;line-height:27px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-types{grid-column:3/-1;grid-row:2;justify-self:end;align-self:center;margin:0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-meta{grid-column:3/-1;grid-row:3/5;display:grid;grid-template-columns:auto auto minmax(0,1fr);gap:3px;margin:2px 0 0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-meta div{grid-column:auto!important;padding:2px 5px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-lock{grid-column:1/-1;grid-row:auto}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-types+.di-lock{grid-column:3/-1;grid-row:3/5}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .stat{grid-column:span 3;margin:1px 0}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-meta+.stat,html body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent .di-meta+.stat+.stat{margin-top:6px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent :is(.di-met,.di-shiny){margin-top:5px;padding:4px 8px;line-height:1.5}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent :is(.di-met,.di-shiny) br{display:none}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #johtoCard #upperContent :is(.di-met,.di-shiny) b{margin-right:7px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard{--scr-h:var(--jr-hoenn-height,260px);--dial:clamp(54px,15.5vw,88px);--ov:.24;--neck:4px;--bz:4px;--col:4px;--gap:5px;--grn:22px;--led:8px;--ax:.38;--ay:.925;--hinge:12px;--top-h:27px;--bot-h:40px;--lead:calc(var(--dial) * .7);padding:14px 0 2px;\n--shape:calc(var(--dial) * 1.15) 13px 13px calc(var(--dial) * 1.15) / min(34%,150px) 13px 13px min(34%,150px)}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .hc-band{--keys:19px!important}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .hc-key{width:15px!important;height:44px;border-width:1.5px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .hc-key:after{content:\"\";position:absolute;inset:-5px -9px -5px -3px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .hc-key{position:relative}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .hc-keys span{display:none}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .hc-bottom{padding-right:8px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .hc-tabs{gap:6px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .hc-tabs button{flex-direction:row;gap:6px;min-height:31px;padding:2px 6px;font-size:12.5px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .hc-tabs svg{width:14px;height:14px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard [data-p=dex],html body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard [data-p=tr]{padding:6px!important}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .dex-grid{gap:4px;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));grid-auto-rows:max-content}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .cell{grid-template-rows:12px 44px auto;min-height:0;padding:3px 2px 3px;contain-intrinsic-size:60px 80px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .cell>img:not(.own){width:48px;height:44px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .dex-info>.di-pic{height:auto;min-height:108px}\n@media(max-width:345px){\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .pkdex .dex-bar .seg button{padding:4px 5px;font-size:11.5px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .dx-title .wordmark{font-size:17px;letter-spacing:.6px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .console-cluster{gap:7px;grid-template-columns:34px minmax(70px,1fr) 30px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .rubber-knob{width:34px;height:34px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] [data-native-region=kanto] .quick-key{width:30px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] .dex-info>.di-name{font-size:18px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .tcard{padding:9px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .tcard>.tc-ava{left:9px;top:10px;width:38px;height:46px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .tc-identity{padding-right:0;min-height:52px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .tc-identity .tc-id{white-space:nowrap;margin-left:46px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .tc-identity :is(.tc-name,.tc-title){white-space:nowrap;margin-left:46px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .trainer-travel-field[data-trainer-world=time]{position:static;grid-column:1/-1;width:auto;text-align:left}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .dex-info{column-gap:8px}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view] #hoennCard .di-meta div{padding:2px 3px}\n}\nhtml body #pkdex-v121-root[data-journey-view=pocket][data-journey-view][data-jr-rest] :is(.lens i,.hc-led){animation-play-state:paused}";

    function splitScreen(container,pocket){
      if(!pocket)try{host.PKMArtBind?.(container);}catch(e){console.warn('[关都之旅] 插图初始化失败',e);}
      const fd=container.ownerDocument;
      const allowed=pocket?popupPages:statusPages;
      const forbidden=pocket?statusPages:popupPages;
      const group=pocket?'pocket':'status';
      const home=pocket?'tr':'bag';
      const first=pocket?'dex':'bag';
      const tabSel='.dx-tabs button[data-t],[data-native-tab]';
      const keyOf=b=>b?.dataset.nativeTab||b?.dataset.t;
      const css=fd.createElement('style');
      const skip=forbidden.flatMap(p=>['.dx-tabs [data-t="'+p+'"]','[data-native-tab="'+p+'"]','.pane[data-p="'+p+'"]']);
      if(pocket)skip.push('[data-regional-dex-return]');
      const prefix='html body #pkdex-v121-root[data-journey-view="'+group+'"] ';
      css.textContent=skip.map(s=>prefix+s).join(',')+'{display:none!important;pointer-events:none!important}'+
        (pocket?prefix+':is(.jc-tabs,.hc-tabs){grid-template-columns:repeat(2,minmax(0,1fr))!important}'+
         prefix+':is(.dx-head,.jc-upperbar,.hc-top,.hc-bar,.jc-hinge,.hc-hinge,.case-hinge,.case-seam){touch-action:manipulation;-webkit-user-select:none;user-select:none}'+
         prefix+'#johtoCard{--body-h:var(--jr-johto-height)!important;--lid-h:var(--jr-lid-height)!important;--flap-h:var(--jr-flap-height)!important}'+
         prefix+':is(.jc-bottom-note,.hc-note){display:none!important}'+
         prefix+'#hoennCard .hc-band{--keys:clamp(25px,7vw,42px)!important}'+
         prefix+'#hoennCard .hc-keys{display:flex!important}'+
         prefix+'#hoennCard .hc-key{width:clamp(19px,5vw,25px)!important}'+POCKET_ANIM_CSS:gearStyle);
      fd.head.append(css);
      container.dataset.journeyView=group;
      let selected=pocket?previousPocket:first,previous=null,ready=false,disposed=false;

      const originalLabels=new Map(),bars=new Map();

      const visibleRoot=()=>container.querySelector('.regional-native-status:not([hidden])')||
        (container.querySelector('.regional-native-status')?null:container);
      const activeDex=()=>visibleRoot()?.querySelector('.pkdex')||null;
      const pageIn=d=>d?.querySelector('.pane.on[data-p]')?.dataset.p||d?.querySelector('.dx-tabs button.on[data-t]')?.dataset.t;
      const raw=(dex,p)=>dex.querySelector('.dx-tabs button[data-t="'+p+'"]');
      const outer=(dex,p)=>dex.querySelector('[data-native-tab="'+p+'"]');

      function ensureKantoCover(dex){
        if(!pocket||!dex||dex.querySelector('#johtoCard,#hoennCard'))return null;
        const gf=dex.querySelector('.glass-frame')||dex.querySelector('.screen-assembly');
        if(gf&&!gf.querySelector('.pk-kanto-boot')){
          const boot=fd.createElement('div');
          boot.className='pk-kanto-boot';
          boot.setAttribute('aria-hidden','true');
          gf.append(boot);
        }
      }

      const timers=new Set();
      let activeShell=null,closingUntil=0;
      function clearShellJobs(){
        for(const t of timers)host.clearTimeout(t);
        timers.clear();
      }
      function later(ms,fn){
        const t=host.setTimeout(()=>{timers.delete(t);if(!disposed)fn()},Math.round(ms/timeScale()));
        timers.add(t);
      }
      function lid(close,instant=false){
        if(!pocket||disposed)return 0;
        const dex=activeDex();if(!dex)return 0;
        const jc=dex.querySelector('#johtoCard'),hc=dex.querySelector('#hoennCard');
        const shell=jc||hc||dex,rate=timeScale(),now=host.performance.now();
        const same=activeShell===shell&&shell.dataset.intent===(close?'shut':'open');
        if(same&&!instant)return close?Math.max(0,Math.ceil(closingUntil-now)):0;
        clearShellJobs();
        activeShell=shell;
        container.style.setProperty('--pk-rate',String(rate));panel.style.setProperty('--pk-rate',String(rate));
        const still=instant||reduce();
        const closed=shell.classList.contains('closed');
        if(still)panel.classList.add('direct');
        panel.classList.toggle('shut',close);
        shell.dataset.intent=close?'shut':'open';
        if(still) shell.setAttribute('data-pk-no-anim','');
        let delay=0;
        const disable=(q,on)=>{const el=shell.querySelector(q);if(el)el.inert=on};
        const expand=(b,on,title)=>{
          b.setAttribute('aria-expanded',String(on));b.setAttribute('aria-label',title);b.title=title;
        };
        if(jc){
          fd.defaultView.__johtoCaseClosed=close;
          jc.classList.toggle('closed',close);
          for(const b of jc.querySelectorAll('[data-case-toggle]')){
            const on=b.dataset.caseToggle===(close?'closed':'open');
            b.disabled=!on;b.inert=!on;b.tabIndex=on?0:-1;
            b.setAttribute('aria-hidden',String(!on));expand(b,!close,close?'翻开图鉴':'合上图鉴');
          }
          disable('#upperInside',close);disable('#lowerLcd',close);disable('#blueUnlock',!close);
          jc.querySelector('#blueUnlock').tabIndex=close?0:-1;
          delay=450;
        }else if(hc){
          // 对齐 regional-presentation.js 的卡扣、屏幕断电、落盖和触底时间。
          fd.defaultView.__hoennCaseClosed=close;
          hc.classList.remove('opening','closing','thunk','unlatch');
          for(const b of hc.querySelectorAll('[data-hc-toggle]'))expand(b,!close,close?'翻开图鉴':'合上图鉴');
          disable('#hcLcd',close);disable('#hcBody',close);disable('#hcLid',!close);
          hc.querySelector('#hcLens').tabIndex=close?0:-1;
          if(still||closed===close)hc.classList.toggle('closed',close);
          else if(close){
            hc.classList.add('closing');
            later(120,()=>hc.classList.add('closed'));
            later(560,()=>{hc.classList.remove('closing');hc.classList.add('thunk')});
            later(1020,()=>hc.classList.remove('thunk'));
            delay=520;
          }else{
            hc.classList.add('unlatch');
            later(70,()=>{hc.classList.remove('closed','unlatch');hc.classList.add('opening')});
            later(900,()=>hc.classList.remove('opening'));
          }
        }else{
          ensureKantoCover(dex);
          const button=dex.querySelector('.dx-fold');
          if(button){button.textContent=close?'▸':'▾';expand(button,!close,close?'展开屏幕':'折叠屏幕')}
          for(const q of ['.dx-shell','.hardware-console','.dx-foot'])disable(q,close);
          sizeLid(dex,Number(dex.closest('.regional-native-status')?.style.zoom)||1);kantoLid(close,still);
          if(still){
            if(close)dex.dataset.pkLid='closed';else delete dex.dataset.pkLid;
          }else{
            dex.dataset.pkLid=close?'closing':'opening';
            later(close?400:900,()=>{if(close)dex.dataset.pkLid='closed';else delete dex.dataset.pkLid});
          }
          delay=385;
        }
        if(still){
          void shell.offsetWidth;
          void panel.offsetWidth;
          panel.classList.remove('direct');
          shell.removeAttribute('data-pk-no-anim');delay=0;
        }
        fitShadeSoon(!close);
        closingUntil=close?now+Math.ceil(delay/rate):0;
        return Math.ceil(delay/rate);
      }
      function stageClosed(){lid(true,true)}
      function animateOpen(){lid(false)}
      function animateClose(){return lid(true)}
      function tapLid(e){
        const dex=activeDex();
        if(!open||!dex||!pocket)return;
        const target=e.target;
        if(!dex.contains(target)){hide();return}
        const toggle=target.closest?.('[data-case-toggle],[data-hc-toggle],#hcLid,#blueUnlock,.dx-fold');
        const shell=dex.querySelector('#johtoCard,#hoennCard')||dex;
        const shut=shell.dataset.intent==='shut';
        if(!toggle&&!(shut&&target.closest?.('[data-hc-step],[data-hc-home]')))return;
        e.preventDefault();e.stopImmediatePropagation();
        host.clearTimeout(openTimer);openTimer=0;
        lid(!shut);
      }
      if(pocket)fd.addEventListener('click',tapLid,true);


      function remember(p){
        if(!allowed.includes(p))return;
        selected=p;
        if(pocket&&previousPocket!==p){markPage(p);scroll.scrollTop=0;}
      }
      function select(p,unlock=false){
        if(disposed||!allowed.includes(p))return false;
        const dex=activeDex();
        if(!dex||!raw(dex,p)){selected=p;return false;}
        const skin=outer(dex,p);
        const needOpen=unlock&&dex.querySelector('#johtoCard.closed,#hoennCard.closed');
        if(pageIn(dex)!==p||needOpen){
          if(pocket&&skin&&!skin.disabled&&unlock)skin.click();
          if(pageIn(dex)!==p)raw(dex,p)?.click();
          if(needOpen&&!skin)dex.querySelector('#johtoCard.closed #blueUnlock,#hoennCard.closed #hcLid')?.click();
        }
        const now=pageIn(dex);
        if(now&&dex.dataset.skin==='hardware'&&dex.dataset.nativePane!==now)dex.dataset.nativePane=now;
        if(allowed.includes(now))remember(now);
        return now===p;
      }
      function sync(){
        if(disposed)return false;
        if(pocket&&container.dataset.activeDex){paint(container.dataset.activeDex);fitDevice();}
        const dex=activeDex();
        if(!dex||!raw(dex,first))return false;
        if(pocket&&dex.classList.contains('folded'))dex.classList.remove('folded');
        if(pocket){
          ensureKantoCover(dex);
          if(dex!==previous){fitDevice(true);lid(!open,true);}
        }
        if(!pocket)styleGear(dex,bars,select,fd);
        const current=pageIn(dex);
        if(!pocket){
          for(const h of dex.querySelectorAll('[data-hw="home"],[data-hc-home]')){
            if(originalLabels.has(h))continue;
            originalLabels.set(h,[h.getAttribute('title'),h.getAttribute('aria-label')]);
            h.title='返回背包';h.setAttribute('aria-label','返回背包');
          }
        }
        if(!previous&&!pocket&&allowed.includes(current))selected=current;
        if(dex!==previous||!allowed.includes(current)){
          previous=dex;
          ready=select(selected);
        }else{remember(current);ready=true;}
        if(!pocket)bars.get(dex)?.track?.set(selected);
        return ready;
      }
      function stop(e){e.preventDefault();e.stopImmediatePropagation();}
      function control(e){
        if(disposed)return;
        const b=e.target?.closest?.(tabSel+',[data-hw],[data-hc-page],[data-hc-home]');
        if(!b||!container.contains(b))return;
        const dex=b.closest('.pkdex');
        if(!dex)return;
        const t=keyOf(b);
        if(t&&!allowed.includes(t)){stop(e);return;}
        const keyboard=e.type==='keydown';
        const hw=b.dataset.hw;
        const back=b.hasAttribute('data-hc-home');
        if(keyboard){
          if(!t||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        }else{
          if(t)return;
          if(back&&(pocket||dex.querySelector('#hoennCard.closed')))return;
          if(!back&&!b.hasAttribute('data-hc-page')&&!['prev','next','home'].includes(hw))return;
        }
        stop(e);
        if(dex!==activeDex())return;
        const controls=[...dex.querySelectorAll('[data-native-tab]')].filter(x=>allowed.includes(keyOf(x)));
        const order=pocket&&controls.length===2?controls.map(keyOf):allowed;
        let p;
        if(keyboard&&e.key==='Home')p=order[0];
        else if(keyboard&&e.key==='End')p=order[order.length-1];
        else if(!keyboard&&(back||hw==='home'))p=home;
        else{
          const n=order.indexOf(t||pageIn(dex));
          const delta=keyboard?(e.key==='ArrowLeft'?-1:1):(hw==='prev'||Number(b.dataset.hcPage)<0?-1:1);
          p=order[(Math.max(0,n)+delta+order.length)%order.length];
        }
        select(p,true);
        if(keyboard)(pocket&&b.dataset.nativeTab?outer(dex,p):raw(dex,p))?.focus({preventScroll:true});
      }
      container.addEventListener('click',control,true);
      container.addEventListener('keydown',control,true);
      const observer=new host.MutationObserver(records=>{
        if(records.some(r=>{
          if(r.target===container)return r.type==='childList'||container.dataset.activeDex!==region;
          if(r.type==='attributes'){
            if(pocket&&r.target.matches('.pkdex'))return r.target.classList.contains('folded');
            return r.target.matches('.regional-native-status,.pkdex,.pane[data-p]');
          }
          if(r.type==='childList'&&pocket&&[...r.addedNodes,...r.removedNodes].every(n=>n.nodeType===1&&n.matches?.('.pk-kanto-cover-clip,.pk-kanto-cover,.pk-kanto-boot')))return false;
          return r.target.matches?.('.regional-native-status,.pkdex,.dx-tabs,.dx-screen,.dx-shell,.hc-tabs,.jc-tabs');
        }))sync();
      });
      observer.observe(container,{childList:true,subtree:true,attributes:true,attributeFilter:['data-active-dex','class','hidden']});
      function disconnect(){
        if(disposed)return;
        disposed=true;clearShellJobs();observer.disconnect();
        container.removeEventListener('click',control,true);
        container.removeEventListener('keydown',control,true);
        for(const [el,values]of originalLabels)for(const [i,key]of ['title','aria-label'].entries()){
          if(values[i]===null)el.removeAttribute(key);else el.setAttribute(key,values[i]);
        }
        if(pocket)fd.removeEventListener('click',tapLid,true);
        for(const bar of bars.values())bar.release();
        bars.clear();originalLabels.clear();
        for(const el of container.querySelectorAll('.pk-kanto-cover-clip,.pk-kanto-cover,.pk-kanto-boot'))el.remove();
        css.remove();delete container.dataset.journeyView;
      }
      sync();
      const toggleLid=()=>{const dex=activeDex(),shell=dex?.querySelector('#johtoCard,#hoennCard')||dex;if(!shell)return;host.clearTimeout(openTimer);openTimer=0;lid(shell.dataset.intent!=='shut');};
      return {select,sync,stageClosed,animateOpen,animateClose,toggleLid,openNow:()=>lid(false,true),disconnect};
    }
    function scanStatus(){
      if(dead)return;
      for(const [f,old] of screens){
        let valid=false;
        try{valid=f.isConnected&&old.el.isConnected&&old.el.ownerDocument===f.contentDocument&&!!f.closest('#chat');}catch{}
        if(!valid){old.view.disconnect();screens.delete(f);}
      }
      for(const f of doc.querySelectorAll('#chat iframe')){
        if(screens.has(f))continue;
        let el;
        try{el=f.contentDocument?.getElementById('pkdex-v121-root');}catch{}
        if(el&&el!==root)screens.set(f,{el,view:splitScreen(el,false)});
      }
    }
    listen(doc,'load',e=>{if(e.target?.matches?.('#chat iframe'))scanStatus();},{capture:true});
    function revealDex(playLid=false,launchFlight=false,freshMount=false){
      host.clearTimeout(navJob);host.cancelAnimationFrame(navRaf);
      navJob=0;navRaf=0;
      let tries=0;
      function go(){
        navJob=0;navRaf=0;
        if(!open||!root||dead)return;
        if(watch?.sync()){
          host.clearTimeout(waitJob);waitJob=0;
          /* 先按展开态选好目标页并一次性锁定 iframe 高度与面板坐标，彻底消除首帧 260px->730px 跳变与 6px 高度拉锯 */
          watch.select(previousPocket,false);
          fitDevice();syncFrameNow();placePanel();
          scroll.scrollTop=0;
          const rate=timeScale();
          if(playLid&&!reduce()){
            
            watch.stageClosed();
          }else watch.openNow();
          const startMotion=()=>{
            if(!open||dead)return;
            panel.style.transform='';
            panel.style.opacity='';
            panel.style.visibility='visible';
            if(launchFlight)transition(true);else panel.classList.remove('flying');
            if(playLid&&!reduce()){
              host.clearTimeout(openTimer);
              openTimer=host.setTimeout(()=>{openTimer=0;if(open&&!dead)watch?.animateOpen();},Math.round((region==='johto'?320:region==='hoenn'?290:285)/rate));
            }
            focusOn(fold);
          };
          if(launchFlight&&freshMount&&!reduce()){
            /* 冷启动刚建完数百格 DOM，等待两帧让布局与首轮栅格化彻底落稳后再满帧起飞 */
            panel.style.opacity='0';
            panel.style.visibility='visible';
            navRaf=host.requestAnimationFrame(()=>{
              navRaf=host.requestAnimationFrame(()=>{navRaf=0;startMotion();});
            });
          }else{
            startMotion();
          }
          return;
        }
        if(++tries<=14)navRaf=host.requestAnimationFrame(go);
        else if(tries<85)navJob=host.setTimeout(go,120);
        else{
          host.clearTimeout(waitJob);waitJob=0;
          unmount();wait.hidden=false;panel.style.opacity='';panel.style.visibility='visible';
          wait.firstElementChild.textContent='未能连接原生页面，请检查状态栏版本。';retry.hidden=false;
        }
      }
      go();
    }

    function clearAnimTimers(){
      host.clearTimeout(openTimer);host.clearTimeout(closeTimer);host.clearTimeout(waitJob);
      host.cancelAnimationFrame(navRaf);
      openTimer=0;closeTimer=0;waitJob=0;navRaf=0;
    }

    function unmount(){
      host.clearTimeout(loading);host.clearTimeout(navJob);host.clearTimeout(prewarmJob);clearAnimTimers();
      loading=0;navJob=0;prewarmJob=0;
      watch?.disconnect();watch=null;
      if(frame){
        const w=frame.contentWindow;
        try{w?.removeEventListener('keydown',escape);if(w)w.dispatchEvent(new w.Event('pagehide'));}catch{}
        frame.remove();
      }
      frame=null;root=null;controller=null;regional=null;
    }
    function mountPocketFrame(){
      const api=host.PKMKantoLegacyStatus,manager=host.PKMRegionalDex;
      if(typeof api?.mountDex!=='function'||!manager?.mount)return false;
      try{
        frame=doc.createElement('iframe');frame.title=labels[region];
        scroll.append(frame);
        const fd=frame.contentDocument,w=frame.contentWindow;
        fd.open();
        fd.write(`<!doctype html><html lang="zh-CN" data-pk-kind="state"><head><meta charset="utf-8"><style>
          html,body{padding:0;margin:0;background:transparent;overflow-x:hidden}
          body::before,body::after{display:none!important;background:none!important;content:none!important}
          #pkdex-v121-root{min-height:36px;padding:0 6px;display:flow-root}
          #pkdex-v121-root>.regional-native-status:not([hidden]){display:flow-root;margin:0;padding:0}
        </style></head><body><div id="pkdex-v121-root"></div></body></html>`);
        fd.close();
        root=fd.getElementById('pkdex-v121-root');
        w.addEventListener('keydown',escape);
        if(api.mountDex(w,root)!==false){
          controller=api;regional=manager;wait.hidden=true;
          watch=splitScreen(root,true);
          paint(root.dataset.activeDex||current());
          return true;
        }
      }catch(err){host.console.warn('[随身图鉴] 连接暂不可用',err);}
      unmount();
      return false;
    }
    function prewarmPocket(){
      if(dead||open||root||loading||doc.hidden)return;
      if(typeof host.PKMKantoLegacyStatus?.mountDex!=='function'||!host.PKMRegionalDex?.mount)return;
      if(mountPocketFrame()&&watch?.sync()){
        watch.select(previousPocket,false);fitDevice();watch.stageClosed();
      }
    }
    function connect(playLid=false,launchFlight=false){
      if(dead||!open)return;
      host.clearTimeout(prewarmJob);prewarmJob=0;
      if(root&&controller===host.PKMKantoLegacyStatus&&regional===host.PKMRegionalDex){
        regional?.refresh?.();revealDex(playLid,launchFlight,false);return;
      }
      unmount();wait.hidden=false;retry.hidden=true;
      wait.firstElementChild.textContent='正在连接图鉴…';
      if(launchFlight){
        host.clearTimeout(waitJob);
        waitJob=host.setTimeout(()=>{
          waitJob=0;
          if(open&&!dead&&panel.style.visibility==='hidden'){
            placePanel();panel.style.opacity='';panel.style.visibility='visible';
          }
        },180);
      }
      let count=0;
      const attempt=()=>{
        loading=0;
        if(!open||dead)return;
        if(mountPocketFrame()){
          revealDex(playLid,launchFlight,true);
          return;
        }
        if(++count<100){loading=host.setTimeout(attempt,250);return;}
        host.clearTimeout(waitJob);waitJob=0;
        panel.style.opacity='';panel.style.visibility='visible';
        wait.firstElementChild.textContent='暂时无法连接。请检查角色卡的桥接和状态栏脚本。';
        retry.hidden=false;
      };
      attempt();
    }
    function transition(enter,onDone){
      if(reduce()||!panel.animate){air?.stop();if(enter)button.classList.add('empty','away');else dockOrb();onDone?.();return;}
      if(enter){leaveOrb();fitShade(false);sweep(225,380);}else awaitOrb();
      flight(enter,()=>{if(!enter)dockOrb();onDone?.();});
    }
    function show(){
      if(open||dead)return;
      clearAnimTimers();
      check();
      if(dead)return;
      open=true;
      panel.inert=false;root?.removeAttribute('data-jr-rest');
      if(!air)panel.style.visibility='hidden';
      scroll.scrollTop=0;
      button.setAttribute('aria-expanded','true');
      layout();
      connect(!reduce(),true);
    }
    function hide(instant=false){
      if(!open&&!instant)return;
      clearAnimTimers();
      open=false;panel.inert=true;
      host.clearTimeout(loading);host.clearTimeout(navJob);loading=0;navJob=0;
      if(instant||reduce()||!panel.animate){
        air?.stop();host.clearTimeout(orbTimer);orbTimer=0;
        panel.style.opacity='';panel.style.visibility='hidden';lidBox.hidden=true;
        button.classList.remove('empty','away');
        button.setAttribute('aria-expanded','false');
        return;
      }
      /* 第一段：图鉴屏幕熄灭并合上 3D 翻盖；第二段：合拢后的图鉴顺滑飞回悬浮球并触发弹性接球波纹 */
      const rate=timeScale();
      
      const lead=watch?.animateClose?.()??0;
      closeTimer=host.setTimeout(()=>{
        closeTimer=0;
        if(open||dead)return;
        transition(false,()=>{
          if(!open&&!dead){
            root?.setAttribute('data-jr-rest','');
            panel.style.opacity='';panel.style.visibility='hidden';lidBox.hidden=true;
            button.setAttribute('aria-expanded','false');
            focusOn(button);
          }
        });
      },lead);
    }
    function reset(){
      clearTapFrame();afterMove=false;hide(true);unmount();markPage('dex');paint(current());
    }
    function check(){
      if(dead)return;
      if(!node.isConnected||(slot&&!slot.isConnected)){dispose();return;}
      const ctx=context();
      if(!unhook&&ctx.eventSource?.on&&ctx.eventTypes?.CHAT_CHANGED){
        const bus=ctx.eventSource,type=ctx.eventTypes.CHAT_CHANGED;
        const changed=()=>{if(!dead){chatKey=null;reset();}};
        bus.on(type,changed);unhook=()=>{(bus.off||bus.removeListener)?.call(bus,type,changed);};
      }
      const id=JSON.stringify([ctx.characterId??null,ctx.groupId??null,ctx.chatId??null]);
      if(chatKey!==null&&id!==chatKey)reset();
      chatKey=id;
      if(doc.hidden)return;
      if(open)chatAnchor();
      scanStatus();
      if(root&&(controller!==host.PKMKantoLegacyStatus||regional!==host.PKMRegionalDex||!frame?.isConnected)){
        unmount();if(open)connect(false);
      }
      paint(root?.dataset.activeDex||current());
      if(!point&&!drag&&!open)place();
      if(!open&&!root&&!loading&&!prewarmJob){
        const ready=typeof host.PKMKantoLegacyStatus?.mountDex==='function'&&host.PKMRegionalDex?.mount;
        prewarmJob=host.setTimeout(()=>{prewarmJob=0;if(ready)prewarmPocket();else check();},ready?60:140);
      }
    }
    function dispose(){
      if(dead)return;
      dead=true;host.clearInterval(job);host.clearTimeout(lateCheck);host.clearTimeout(prewarmJob);clearAnimTimers();
      try{unhook?.();}catch{}
      for(const old of screens.values())old.view.disconnect();
      screens.clear();
      clearTapFrame();host.cancelAnimationFrame(placeFrame);panelObserver.disconnect();anchorObserver.disconnect();host.cancelAnimationFrame(layoutId);events.abort();air?.stop();host.clearTimeout(orbTimer);unmount();node.remove();
      if(host[key]?.dispose===dispose)delete host[key];
    }
    host[key]={dispose};
    listen(owner,'pagehide',dispose,{once:true});
    listen(host,'focus',check);listen(doc,'visibilitychange',check);
    listen(doc,'click',e=>{
      if(!e.target?.closest?.('[data-dex-confirm]'))return;
      host.clearTimeout(lateCheck);lateCheck=host.setTimeout(check,100);
    },{capture:true});
    layout();placePanel();check();job=host.setInterval(check,850);
  };
  if(doc.body)start();else doc.addEventListener('DOMContentLoaded',start,{once:true});
})();
