/* Layout adapter, not a replacement dex/bag/NPC/trainer renderer.
   The original status.js owns each pane, event handler, UI state and poll. */
(()=>{'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const labels={dex:'宝可梦图鉴',bag:'旅行背包',map:'旅途地图',near:'附近探索',aff:'好感',tr:'训练家资料'};
 function ensureShell(win,el){
  if(el.dataset.nativeRegion!=='johto')return;
  const dex=el.firstElementChild;if(!dex?.classList.contains('pkdex'))return;
  if(!dex.querySelector('#johtoCard')){
   dex.insertAdjacentHTML('beforeend',window.PKMRegionalPresentationAssets.exterior);
   const card=dex.querySelector('#johtoCard'),toggles=[...card.querySelectorAll('[data-case-toggle]')],unlock=card.querySelector('#blueUnlock');
   const setClosed=closed=>{
    closed=!!closed;const restoreFocus=toggles.includes(win.document.activeElement)||win.document.activeElement===unlock;
    win.__johtoCaseClosed=closed;card.classList.toggle('closed',closed);
    for(const button of toggles){const active=button.dataset.caseToggle===(closed?'closed':'open');button.disabled=!active;button.inert=!active;button.tabIndex=active?0:-1;button.setAttribute('aria-hidden',String(!active));button.setAttribute('aria-expanded',String(!closed));button.setAttribute('aria-label',closed?'展开图鉴':'收起图鉴');button.title=closed?'点击顶部凸起展开图鉴':'点击顶部凸起收起图鉴';}
    card.querySelector('#upperInside').inert=closed;card.querySelector('#lowerLcd').inert=closed;unlock.inert=!closed;unlock.tabIndex=closed?0:-1;
    if(restoreFocus)win.requestAnimationFrame(()=>toggles.find(button=>!button.disabled)?.focus({preventScroll:true}));report(win,el);
   };
   toggles.forEach(button=>button.onclick=()=>setClosed(!card.classList.contains('closed')));unlock.onclick=()=>setClosed(false);setClosed(!!win.__johtoCaseClosed);
   const buttons=[...card.querySelectorAll('[data-native-tab]')];
   buttons.forEach(b=>{b.onclick=()=>{const native=dex.querySelector('.dx-tabs [data-t="'+b.dataset.nativeTab+'"]');if(native){setClosed(false);native.click();}};b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=buttons.indexOf(b),n=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[n].click();buttons[n].focus({preventScroll:true});};});
  }
  const slot=dex.querySelector('#nativeSlot'),shell=dex.querySelector('.dx-shell');if(slot&&shell&&shell.parentNode!==slot)slot.append(shell);
 }
 /* —— 丰缘图鉴外壳（hoenn-dex-v1）——
    和城都外壳一样只做“摆放”：原版 .dx-shell 整块搬进丰缘机身的屏幕里，
    六个页面的内容、事件和存档读写仍由原版状态栏负责。 */
 const hoennOrder=['dex','bag','map','near','aff','tr'];
 const hoennTitle={dex:'POKéDEX',bag:'ITEMS',map:'HOENN MAP',near:'NEARBY',aff:'BONDS',tr:'TRAINER CARD'};
 function ensureHoenn(win,el){
  if(el.dataset.nativeRegion!=='hoenn')return;
  const dex=el.firstElementChild;if(!dex?.classList.contains('pkdex'))return;
  const exterior=window.PKMRegionalPresentationAssets?.exteriors?.hoenn;if(!exterior)return;
  if(!dex.querySelector('#hoennCard')){
   dex.insertAdjacentHTML('beforeend',exterior);
   const card=dex.querySelector('#hoennCard'),lens=card.querySelector('#hcLens'),toggles=[...card.querySelectorAll('[data-hc-toggle]')];
   const tabNow=()=>dex.querySelector('.dx-tabs [data-t].on')?.dataset.t||'dex';
   const openTab=t=>{const native=dex.querySelector('.dx-tabs [data-t="'+t+'"]');if(native){setClosed(false);native.click();}};
   // 翻盖的开合分几步走：按下卡扣 → 盖子绕右侧转轴翻开 → 屏幕点亮；合上时反过来。
   // 机身大小始终不变，所以消息框高度不需要跟着改。
   const lid=card.querySelector('#hcLid'),phases=['opening','closing','thunk','unlatch'];
   let target=null,ticket=0;
   const setClosed=(closed,instant)=>{
    closed=!!closed;if(target===closed&&!instant)return;
    target=closed;win.__hoennCaseClosed=closed;
    const mine=++ticket,later=(ms,fn)=>win.setTimeout(()=>{if(mine===ticket)fn();},ms),was=card.classList.contains('closed');
    card.classList.remove(...phases);
    for(const b of toggles){b.setAttribute('aria-expanded',String(!closed));b.setAttribute('aria-label',closed?'翻开图鉴':'合上图鉴');}
    for(const id of['hcLcd','hcBody'])card.querySelector('#'+id).inert=closed;
    lid.inert=!closed;lens.tabIndex=closed?0:-1;
    const still=instant||was===closed||!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if(still)card.classList.toggle('closed',closed);
    else if(closed){
     card.classList.add('closing');                                   // 屏幕先熄灭
     later(230,()=>card.classList.add('closed'));                     // 盖子落下
     later(230+580,()=>{card.classList.remove('closing');card.classList.add('thunk');}); // 合拢的一下轻震
     later(230+580+460,()=>card.classList.remove('thunk'));
    }else{
     card.classList.add('unlatch');                                   // 卡扣按下
     later(130,()=>{card.classList.remove('closed','unlatch');card.classList.add('opening');}); // 盖子翻开，屏幕启动
     later(130+1500,()=>card.classList.remove('opening'));
    }
    report(win,el);
   };
   toggles.forEach(b=>b.onclick=()=>setClosed(!target));
   lid.onclick=()=>setClosed(false);
   const tabs=[...card.querySelectorAll('[data-native-tab]')];
   tabs.forEach(b=>{b.onclick=()=>openTab(b.dataset.nativeTab);b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=tabs.indexOf(b),n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[n].click();tabs[n].focus({preventScroll:true});};});
   // 右侧两枚灰色键：翻到上一个 / 下一个页面。
   card.querySelectorAll('[data-hc-page]').forEach(b=>b.onclick=()=>{const i=hoennOrder.indexOf(tabNow());openTab(hoennOrder[(i+Number(b.dataset.hcPage)+hoennOrder.length)%hoennOrder.length]);});
   // 转盘：图鉴页里逐只翻看；其他页面上下滚动屏幕。
   const scroller=()=>{const pane=dex.querySelector('.pane.on');for(const n of[pane?.querySelector('.dex-info.show'),pane?.querySelector('.dex-wrap'),pane?.querySelector('.dex-grid'),pane?.querySelector('.items'),dex.querySelector('.dx-screen')])if(n&&n.scrollHeight>n.clientHeight+2&&win.getComputedStyle(n).overflowY!=='visible')return n;return null;};
   const keepVisible=()=>{const grid=dex.querySelector('[data-p=dex] .dex-grid'),cell=grid?.querySelector('.cell.sel');if(!grid||!cell||!grid.clientHeight)return;const g=grid.getBoundingClientRect(),c=cell.getBoundingClientRect();if(c.top<g.top)grid.scrollTop-=g.top-c.top+6;else if(c.bottom>g.bottom)grid.scrollTop+=c.bottom-g.bottom+6;};
   const step=delta=>{
    if(target){setClosed(false);return;}
    if(tabNow()==='dex'){
     const cells=[...dex.querySelectorAll('[data-p=dex] .dex-grid .cell[data-n]')];if(!cells.length)return;
     const i=cells.findIndex(c=>c.classList.contains('sel')),next=cells[i<0?0:Math.max(0,Math.min(cells.length-1,i+delta))];
     if(next&&!next.classList.contains('sel'))next.click();win.requestAnimationFrame(keepVisible);return;
    }
    const s=scroller();if(s)s.scrollBy({top:delta*Math.max(120,s.clientHeight*.7),behavior:'smooth'});
   };
   card.querySelectorAll('[data-hc-step]').forEach(b=>b.onclick=()=>step(Number(b.dataset.hcStep)));
   card.querySelector('[data-hc-home]').onclick=()=>{
    if(target){setClosed(false);return;}
    if(tabNow()!=='dex'){openTab('dex');return;}
    const back=dex.querySelector('[data-p=dex].detail-page .di-close');if(back)back.click();else win.requestAnimationFrame(keepVisible);
   };
   setClosed(!!win.__hoennCaseClosed,true);
  }
  const slot=dex.querySelector('#hcNativeSlot'),shell=dex.querySelector('.dx-shell');if(slot&&shell&&shell.parentNode!==slot)slot.append(shell);
 }
 function hoennInfo(win,el,UI,I){
  // 选中的宝可梦换了：先更新屏幕标题栏里的编号，再换底色。
  const title=el.querySelector('#hcTitle'),text='POKéDEX / No.'+String(UI.sel).padStart(3,'0');
  if(title&&UI.tab==='dex'&&UI.sel&&title.textContent!==text)title.textContent=text;
  hoennTint(win,I);
 }
 function hoennTint(win,I){
  // 屏幕底色跟随第一属性（参考动画：草绿、橙、浅蓝的纯色底）。
  const chip=I?.querySelector('.di-types>*');if(!chip)return;
  const c=win.getComputedStyle(chip).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)'&&I.style.getPropertyValue('--hc-tint')!==c)I.style.setProperty('--hc-tint',c);
 }
 function hoennAfter(win,el,UI,S){
  const card=el.querySelector('#hoennCard');if(!card)return;
  const put=(id,text)=>{const n=card.querySelector('#'+id);text=String(text??'');if(n&&n.textContent!==text)n.textContent=text;};
  if(card.dataset.tab!==UI.tab)card.dataset.tab=UI.tab;
  card.querySelectorAll('[data-native-tab]').forEach(b=>{const on=b.dataset.nativeTab===UI.tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
  put('hcTitle',(hoennTitle[UI.tab]||'POKéDEX')+' / '+(UI.tab==='dex'&&UI.sel?'No.'+String(UI.sel).padStart(3,'0'):'HOENN'));
  put('hcHint',UI.tab==='dex'?'丰缘地区 · No.252–386':(S?.world?.location||'丰缘地区 · 共享旅程存档'));
  const counts=el.querySelectorAll('.dx-head .dx-count b');
  ['hcSeen','hcCaught','hcShiny'].forEach((id,i)=>put(id,counts[i]?.textContent?.trim()||'0'));
  put('hcTrainer',S?.player?.name||'—');put('hcTrainerNo','NO. '+(S?.player?.id||'—'));
  const led=card.querySelector('#hcLed'),fresh=!!el.querySelector('[data-p=dex] .cell.new');if(led&&led.hasAttribute('data-new')!==fresh)led.toggleAttribute('data-new',fresh);
  hoennTint(win,el.querySelector('[data-p=dex] .dex-info'));
 }
 function beforeDraw(win,el){
  // Put the actual detail node back before the native data redraw replaces its
  // dex pane. No cloning, hand-recreated detail HTML, or stale event handlers.
  const dex=el.firstElementChild,detail=dex?.querySelector('#upperContent>.dex-info'),wrap=dex?.querySelector('[data-p=dex] .dex-wrap');
  if(detail){if(wrap)wrap.append(detail);else detail.remove();}
 }
 function decorateTrainer(win,el){
  const card=el.querySelector('[data-p=tr] .tcard');if(!card)return;
  const body=card.children[1];if(body&&!body.classList.contains('tc-body'))body.classList.add('tc-body');
  if(body&&!body.querySelector('.tc-identity')){
   const identity=win.document.createElement('div');identity.className='tc-identity';
   const nodes=['.tc-id','.tc-name','.tc-title'].map(s=>body.querySelector(s)).filter(Boolean);if(nodes[0])nodes[0].before(identity);nodes.forEach(n=>identity.append(n));
  }
 }
 function info(win,el,UI,S,I){
  if(el.dataset.nativeRegion==='hoenn'){hoennInfo(win,el,UI,I);return;}
  if(el.dataset.nativeRegion!=='johto')return;
  ensureShell(win,el);const upper=el.querySelector('#upperContent');if(!upper||!I)return;
  for(const old of upper.querySelectorAll(':scope>.dex-info'))if(old!==I)old.remove();
  if(I.parentNode!==upper)upper.append(I);
  I.hidden=UI.tab!=='dex';I.setAttribute('aria-label','原版图鉴完整宝可梦资料');
  const hint=el.querySelector('#upperHint');if(hint)hint.textContent='原版完整资料 · 可滚动';
  const title=el.querySelector('#upperModeTitle');if(title)title.textContent='POKÉDEX / No.'+String(UI.sel).padStart(3,'0');
  const summary=upper.querySelector('.native-upper-summary');if(summary)summary.hidden=true;
  el.querySelector('[data-p=dex] .dex-grid')?.querySelectorAll('.cell').forEach(c=>{c.setAttribute('aria-pressed',String(+c.dataset.n===UI.sel));});
 }
 function upperSummary(win,el,UI,S){
  const upper=el.querySelector('#upperContent');if(!upper)return;
  const detail=upper.querySelector(':scope>.dex-info');if(detail)detail.hidden=true;
  let summary=upper.querySelector('.native-upper-summary');if(!summary){summary=win.document.createElement('div');summary.className='native-upper-summary';upper.append(summary);}summary.hidden=false;
  const region='城都',p=S.player,w=S.world;
  const title=el.querySelector('#upperModeTitle'),hint=el.querySelector('#upperHint');title.textContent=({bag:'ITEMS',map:'REGIONAL MAP',near:'NEARBY',aff:'好感',tr:'TRAINER CARD'})[UI.tab]||'JOHTO';hint.textContent='城都地区 · 共享旅程存档';
  let body='';
  if(UI.tab==='bag')body='<p>四个口袋、库存、道具确认与长按拖用，全部由原生背包处理。</p><div class="native-upper-facts"><span>持有金钱</span><b>₽ '+p.money.toLocaleString()+'</b><span>库存种类</span><b>'+p.bag.reduce((n,a)=>n+a.length,0)+' 种</b></div>';
  else if(UI.tab==='map')body='<p>'+esc(w.location||'—')+'</p><p>下屏为原生三级地图。浏览城市、建筑与室内；商店和中心操作仍由原版地图处理。</p>';
  else if(UI.tab==='near')body='<p>'+esc(w.location||'—')+'</p><p>原版遭遇、野生对战、捕捉与垂钓条件均保留。</p>'+(w.repel&&!w.repel.expired?'<div class="repel-line '+esc(w.repel.tone)+'">'+esc(w.repel.item)+' · '+esc(w.repel.text)+(w.repel.lv?' · Lv'+w.repel.lv:'')+'</div>':'');
  else if(UI.tab==='aff')body='<p>已结识 <b>'+S.npcs.length+'</b> 人。沿用关都的好感阶段、变化原因、最近增减和女性筛选。</p><p>读取同一份原有 NPC 关系记录，不另建一套存档。</p>';
  else body='<div class="native-upper-trainer"><div class="tc-ava">'+esc(p.name[0])+'</div><div><div class="tc-id">TRAINER CARD · ID No.'+esc(p.id)+'</div><div class="tc-name">'+esc(p.name)+'</div><span class="tc-title">'+esc(p.title)+'</span></div></div><p>'+esc(region)+'地区记录 · 同一支同行队伍与同一份旅程</p>';
  const html='<small class="native-upper-kicker">JOHTO / NATIVE KANTO RUNTIME</small><h2>'+esc(labels[UI.tab])+'</h2>'+body;
  if(summary.__html!==html){summary.__html=html;summary.innerHTML=html;}
 }
 function afterRender(win,el,UI,S){
  ensureShell(win,el);ensureHoenn(win,el);decorateTrainer(win,el);
  const region=el.dataset.nativeRegion||'kanto';el.firstElementChild.dataset.region=region;
  const nativeButtons=el.querySelectorAll('.dx-tabs [data-t]');nativeButtons.forEach(b=>{b.setAttribute('role','tab');b.setAttribute('aria-selected',String(b.dataset.t===UI.tab));});
  if(region==='johto'){
   el.querySelectorAll('[data-native-tab]').forEach(b=>{const on=b.dataset.nativeTab===UI.tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
   if(UI.tab==='dex'){const I=el.querySelector('[data-p=dex] .dex-info')||el.querySelector('#upperContent>.dex-info');info(win,el,UI,S,I);}
   else upperSummary(win,el,UI,S);
  }
  else if(region==='hoenn')hoennAfter(win,el,UI,S);
  const cells=el.querySelectorAll('[data-p=dex] .cell');cells.forEach(c=>{c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','No.'+String(c.dataset.n).padStart(3,'0')+' '+(c.querySelector('.nm')?.textContent||''));c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click();}};});
  if(!el.__pkmRegionalObserved){el.__pkmRegionalObserved=true;const observer=new win.ResizeObserver(()=>report(win,el));observer.observe(el);win.addEventListener('pagehide',()=>observer.disconnect(),{once:true});}
  report(win,el);
 }
 function report(win,el){
  const manager=(window.PKMRegionalHost||window).PKMRegionalDex;if(manager){manager.report(win);return;}
  win.requestAnimationFrame(()=>{const frame=win.frameElement;if(!frame||!el.isConnected||el.hidden)return;const h=Math.ceil(el.getBoundingClientRect().height+28);if(h>35&&Math.abs((parseFloat(frame.style.height)||0)-h)>8)frame.style.height=h+'px';});
 }
 (window.PKMRegionalHost||window).PKMRegionalPresentation=Object.freeze({beforeDraw,afterRender,info});
})();
