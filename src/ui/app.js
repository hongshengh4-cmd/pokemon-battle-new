// Escape exits the host battle even when keyboard focus is inside this iframe.
if(window.parent!==window)document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();window.parent.postMessage({type:'PKM_BATTLE_EXIT'},'*');}},true);
import {localSprite,shinySprite,installSpriteRecovery} from '../../st-bridge/sprite-recovery.js?v=1.3.31';
installSpriteRecovery(document);
import {planOmitted,exhibition} from '../ai/circuit/prep.mjs?v=crown-72';
import {BrowserBattleAI,showAIStatus,AI_BUILD,TIER_WIRING_BUILD,COMMAND_BUILD,REPLACEMENT_BUILD,resolveTrainerAI} from '../ai/browser-ai.mjs?v=npc-tier-wiring-v1&replacement=public-reserves-v71&cmd=kanto-crown-v72&features=seven-tier-v71&expert=human-prior-v2';
import {mountOfficialCatalog} from './official-catalog.mjs?v=seven-tier-v71';
import {summarizeBattle,battleGrade} from './battle-summary.mjs?v=settle-v3';
import {loadRewardTables,estimateRewards,levelProgress,expAtProgress,STAT_KEYS as REWARD_STATS,STAT_ZH as REWARD_STAT_ZH} from './battle-rewards.mjs?v=settle-v3';
import {AI_TEST_UI_BUILD,legacyDifficultyForTest,profileForTestUI} from './ai-test-controls.mjs?v=ai-test-ui-v2-compact&cmd=kanto-crown-v72&features=seven-tier-v71';
/* Browser UI + SillyTavern host bridge (postMessage). Engine lives in PKMBattle. */
(function () {
  'use strict';
  const OFFICIAL_NAMES=window.PKMOfficialNames, OPPONENT_TRAINING=window.PKMOpponentTraining;
  if(OFFICIAL_NAMES?.version!=='official-simplified-v1'||OPPONENT_TRAINING?.version!=='tier-pokemon-ev-v71')throw Error('名称名录或敌方培养模块未就绪，请完整安装新版。');
  let buildingProfile=null, buildWarnings=[];
  /* @battle-touch-scroll-begin */
  // The host can rotate the entire iframe by 90 degrees. Some mobile engines then
  // hand native scrolling to the wrong screen axis. Touch client coordinates are
  // already in this document's LOCAL axes: never rotate or swap them a second time.
  function installBattleTouchScroll(doc, win) {
    const version = '20261118-mobile-scroll-v1';
    const selector = '#log, .command-panel, .mi-body, .roster-list';
    const listeners = [];
    let gesture = null, momentum = 0, lastDrag = null;
    const now = () => win.performance.now();
    const stopMomentum = () => { if (momentum) win.cancelAnimationFrame(momentum); momentum = 0; };
    const clampTop = (el, top) => Math.max(0, Math.min(Math.max(0, el.scrollHeight - el.clientHeight), top));
    const findScroller = target => {
      let node = target?.nodeType === 1 ? target : target?.parentElement;
      if (!node?.closest || node.closest('input, select, textarea, [contenteditable="true"]')) return null;
      node = node.closest(selector);
      while (node) {
        if (node.scrollHeight > node.clientHeight + 1 && /^(auto|scroll)$/.test(win.getComputedStyle(node).overflowY)) return node;
        node = node.parentElement?.closest(selector);
      }
      return null;
    };
    const rememberDrag = el => { lastDrag = { el, until: now() + 500 }; };
    function start(e) {
      stopMomentum(); gesture = null; lastDrag = null;
      if (e.touches.length !== 1) return; // Let browser pinch/zoom and multi-touch work normally.
      const el = findScroller(e.target), t = e.touches[0];
      if (!el) return;
      gesture = { el, id: t.identifier, x: t.clientX, y: t.clientY,
        lastY: t.clientY, time: now(), velocity: 0, dragged: false };
    }
    function move(e) {
      const g = gesture;
      if (!g) return;
      if (e.touches.length !== 1 || !g.el.isConnected) { gesture = null; return; }
      const t = Array.from(e.touches).find(t => t.identifier === g.id);
      if (!t) { gesture = null; return; }
      if (!g.dragged) {
        const dx = Math.abs(t.clientX - g.x), dy = Math.abs(t.clientY - g.y);
        if (Math.max(dx, dy) < 8) return; // A stationary tap still reaches the original button handler.
        if (dy <= dx) { gesture = null; return; }
        g.dragged = true;
      }
      // Cancel only a real one-finger vertical drag in one of these scroll boxes.
      // Never block touches globally, wheel/keyboard scrolling, inputs, or ordinary taps.
      if (!e.cancelable) { rememberDrag(g.el); gesture = null; return; }
      e.preventDefault();
      const stamp = now(), before = g.el.scrollTop;
      g.el.scrollTop = clampTop(g.el, before + g.lastY - t.clientY);
      const elapsed = Math.max(8, stamp - g.time);
      g.velocity = .25 * g.velocity + .75 * (g.el.scrollTop - before) / elapsed;
      g.lastY = t.clientY; g.time = stamp;
      rememberDrag(g.el);
    }
    function coast(el, velocity) {
      if (Math.abs(velocity) < .04 || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      let previous = now(), started = previous;
      const step = stamp => {
        momentum = 0;
        if (!el.isConnected || doc.visibilityState === 'hidden' || stamp - started > 900) return;
        const dt = Math.max(1, Math.min(40, stamp - previous)), before = el.scrollTop;
        el.scrollTop = clampTop(el, before + velocity * dt);
        velocity *= Math.exp(-dt / 180); previous = stamp;
        if (Math.abs(el.scrollTop - before) < .1 || Math.abs(velocity) < .02) return;
        momentum = win.requestAnimationFrame(step);
      };
      momentum = win.requestAnimationFrame(step);
    }
    function end(e) {
      const g = gesture;
      if (!g || Array.from(e.touches).some(t => t.identifier === g.id)) return;
      gesture = null;
      if (!g.dragged) return;
      if (e.cancelable) e.preventDefault();
      rememberDrag(g.el);
      if (now() - g.time < 80) coast(g.el, g.velocity);
    }
    function cancel() { gesture = null; stopMomentum(); }
    function click(e) {
      if (!lastDrag || now() > lastDrag.until || e.detail === 0) return;
      if (lastDrag.el.contains(e.target)) {
        e.preventDefault(); e.stopImmediatePropagation(); lastDrag = null;
      }
    }
    const on = (target, type, fn, options) => {
      target.addEventListener(type, fn, options); listeners.push(() => target.removeEventListener(type, fn, options));
    };
    on(doc, 'touchstart', start, { capture: true, passive: true });
    on(doc, 'touchmove', move, { capture: true, passive: false });
    on(doc, 'touchend', end, { capture: true, passive: false });
    on(doc, 'touchcancel', cancel, { capture: true, passive: true });
    on(doc, 'click', click, true);
    on(win, 'blur', cancel);
    on(doc, 'visibilitychange', () => { if (doc.visibilityState === 'hidden') cancel(); });
    return { version, destroy() { cancel(); lastDrag = null; listeners.splice(0).forEach(off => off()); } };
  }
  /* @battle-touch-scroll-end */
  const battleTouchScroll = installBattleTouchScroll(document, window);
  window.addEventListener('pagehide', e => { if (!e.persisted) battleTouchScroll.destroy(); });
  const $ = id => document.getElementById(id);
  const browserAI = new BrowserBattleAI();
  document.documentElement.dataset.aiTestUi = AI_TEST_UI_BUILD;
  document.documentElement.dataset.aiReplacement = REPLACEMENT_BUILD;
  window.addEventListener('pagehide', () => browserAI.dispose(), {once:true});
  const BATTLE_MUSIC_TRACKS = [
    { name: '宝可梦无印战斗 BGM-2', url: 'https://archive.org/download/BGM-5/%E5%AE%9D%E5%8F%AF%E6%A2%A6%E6%97%A0%E5%8D%B0%E6%88%98%E6%96%97BGM-2.mp3' },
    { name: '宝可梦无印战斗 BGM-3', url: 'https://archive.org/download/BGM-5/%E5%AE%9D%E5%8F%AF%E6%A2%A6%E6%97%A0%E5%8D%B0%E6%88%98%E6%96%97BGM-3.mp3' },
    { name: '宝可梦无印战斗 BGM-4', url: 'https://archive.org/download/BGM-5/%E5%AE%9D%E5%8F%AF%E6%A2%A6%E6%97%A0%E5%8D%B0%E6%88%98%E6%96%97BGM-4.mp3' },
    { name: '宝可梦无印战斗 BGM-5', url: 'https://archive.org/download/BGM-5/%E5%AE%9D%E5%8F%AF%E6%A2%A6%E6%97%A0%E5%8D%B0%E6%88%98%E6%96%97BGM-5.mp3' },
    { name: '宝可梦无印战斗 BGM-6', url: 'https://archive.org/download/BGM-5/%E5%AE%9D%E5%8F%AF%E6%A2%A6%E6%97%A0%E5%8D%B0%E6%88%98%E6%96%97BGM-6.mp3' },
    { name: '宝可梦无印战斗 BGM-7', url: 'https://archive.org/download/BGM-5/%E5%AE%9D%E5%8F%AF%E6%A2%A6%E6%97%A0%E5%8D%B0%E6%88%98%E6%96%97BGM-7.mp3' },
    { name: '宝可梦无印战斗 BGM', url: 'https://archive.org/download/BGM-5/%E5%AE%9D%E5%8F%AF%E6%A2%A6%E6%97%A0%E5%8D%B0%E6%88%98%E6%96%97BGM.mp3' },
  ];
  const BATTLE_BGM_VOLUME_KEY = 'pkmKantoBattleBgmVolume';
  const BATTLE_BGM_MAX_GAIN = 0.38;
  const readBattleBgmVolume = () => { try { const n = Number(localStorage.getItem(BATTLE_BGM_VOLUME_KEY)); return localStorage.getItem(BATTLE_BGM_VOLUME_KEY) == null || !Number.isFinite(n) ? 50 : Math.max(0, Math.min(100, n)); } catch (_) { return 50; } };
  // 局内不再提供音量调节：固定 50%（原音轨的 19%）。
  let battleMusicLevel = 0.5, battleMusicVolume = battleMusicLevel * BATTLE_BGM_MAX_GAIN, battleMusicRamp = 0;
  let battleMusicAudio = null, battleMusicPlaying = false, battleMusicTrack = null, battleMusicQueue = [], battleMusicLast = '';
  function rampBattleMusicVolume(target, duration = 130) {
    if (!battleMusicAudio) return;
    clearInterval(battleMusicRamp);
    const from = Number.isFinite(battleMusicAudio.volume) ? battleMusicAudio.volume : target;
    const started = performance.now();
    const tick = () => {
      if (!battleMusicAudio) return;
      const t = Math.min(1, (performance.now() - started) / duration);
      battleMusicAudio.volume = from + (target - from) * t;
      if (t >= 1) { clearInterval(battleMusicRamp); battleMusicRamp = 0; }
    };
    tick(); battleMusicRamp = setInterval(tick, 30);
  }
  function applyBattleMusicVolume(duration = 130) {
    rampBattleMusicVolume(battleMusicVolume, duration);
  }
  function setupBattleMusicVolume() {
    const slider = $('battle-music-volume'), readout = $('battle-music-volume-value');
    if (!slider) return;
    slider.value = String(Math.round(battleMusicLevel * 100));
    if (readout) readout.textContent = `${slider.value}%`;
    slider.addEventListener('input', () => {
      const n = Math.max(0, Math.min(100, Number(slider.value) || 0));
      battleMusicLevel = n / 100; battleMusicVolume = battleMusicLevel * BATTLE_BGM_MAX_GAIN;
      try { localStorage.setItem(BATTLE_BGM_VOLUME_KEY, String(n)); } catch (_) {}
      if (readout) readout.textContent = `${n}%`;
      applyBattleMusicVolume(80);
    });
  }
  setupBattleMusicVolume();
  function shuffleBattleMusic() {
    const queue = [...BATTLE_MUSIC_TRACKS];
    for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j], queue[i]]; }
    if (queue.length > 1 && queue[0].name === battleMusicLast) [queue[0], queue[1]] = [queue[1], queue[0]];
    return queue;
  }
  async function playNextBattleMusic() {
    if (!battleMusicQueue.length) battleMusicQueue = shuffleBattleMusic();
    const track = battleMusicQueue.shift(), button = $('battle-music-toggle');
    if (!track || !battleMusicAudio) return;
    battleMusicTrack = track; battleMusicLast = track.name; battleMusicAudio.src = track.url; battleMusicAudio.volume = battleMusicVolume; battleMusicAudio.load();
    try {
      await battleMusicAudio.play(); battleMusicPlaying = true;
      button.textContent = '♫'; button.classList.add('is-playing');
      button.title = `正在播放：${track.name}（点击暂停）`; button.setAttribute('aria-label', `暂停战斗音乐：${track.name}`);
    } catch (_) {
      battleMusicPlaying = false; button.textContent = '♪'; button.classList.remove('is-playing');
      button.title = `浏览器未能自动播放：${track.name}；点击重试`; button.setAttribute('aria-label', '重试战斗音乐'); retryBattleMusicOnGesture();
    }
  }
  // 默认开启：浏览器拦截自动播放时，在下一次点击／触摸时自动重试。
  function retryBattleMusicOnGesture() { document.addEventListener('pointerdown', () => { if (!battleMusicPlaying && battle && battle.winner === null) void startBattleMusic(); }, { once: true, capture: true }); }
  async function startBattleMusic() {
    if (battleMusicPlaying || !battleMusicAudio) return;
    if (battleMusicTrack) {
      try { await battleMusicAudio.play(); battleMusicPlaying = true; const b = $('battle-music-toggle'); b.textContent = '♫'; b.classList.add('is-playing'); b.title = `正在播放：${battleMusicTrack.name}（点击暂停）`; }
      catch (_) { $('battle-music-toggle').title = '浏览器未能自动播放'; retryBattleMusicOnGesture(); }
    } else await playNextBattleMusic();
  }
  function pauseBattleMusic() {
    if (!battleMusicAudio || !battleMusicPlaying) return;
    const endedTrack = battleMusicTrack?.name || '战斗音乐';
    battleMusicAudio.pause(); battleMusicPlaying = false; battleMusicTrack = null;
    const b = $('battle-music-toggle'); if (b) { b.textContent = '♪'; b.classList.remove('is-playing'); b.title = `战斗结束：${endedTrack}`; b.setAttribute('aria-label', '战斗音乐已暂停'); }
  }
  function initBattleMusic() {
    const button = $('battle-music-toggle');
    if (!button) return;
    button.disabled = true; button.title = '进入战斗后随机播放七首战斗 BGM';
    button.setAttribute('aria-label', '进入战斗后随机播放战斗音乐');
    battleMusicAudio = new Audio(); battleMusicAudio.preload = 'none'; battleMusicAudio.volume = battleMusicVolume;
    battleMusicAudio.addEventListener('ended', () => { if (battleMusicPlaying) void playNextBattleMusic(); });
    battleMusicAudio.addEventListener('error', () => { battleMusicPlaying = false; button.textContent = '♪'; button.classList.remove('is-playing'); button.title = '战斗音乐载入失败，请点击重试'; });
    button.onclick = async () => {
      if (battleMusicPlaying) { battleMusicAudio.pause(); battleMusicPlaying = false; button.textContent = '♪'; button.classList.remove('is-playing'); button.title = `已暂停：${battleMusicTrack?.name || '战斗音乐'}`; button.setAttribute('aria-label', '继续播放战斗音乐'); }
      else await startBattleMusic();
    };
  }
  initBattleMusic();
  const normId = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  let battle = null, moveCache = {}, selectedMechanic = null, animating = false, selectedAnime = null;
  // ---- 动漫指挥（anime-command-v2）：开关在技能栏最上方；选择记在本浏览器，下一场自动沿用上一场的模式。
  // 规则仍由 Showdown 内核结算；对手只有馆主及以上档位会下指令，野生宝可梦永远不会。
  const ANIME_KEY = 'pkm-anime-mode-v1';
  const animeLocal = () => { try { return localStorage.getItem(ANIME_KEY) === '1'; } catch (_) { return false; } };
  const animeHasPref = () => { try { return localStorage.getItem(ANIME_KEY) !== null; } catch (_) { return false; } };
  let animeScene = null;
  function animeDouble() { animeScene = { double: true }; return null; }
  function animeOptions(cfg, team, tier, force) {
    const AM = window.AnimeMode; if (!AM) return null;
    const c = cfg?.anime ?? cfg?.rules?.anime;
    animeScene = { cfg, team, tier, forcedOff: c === false };
    if (c === false) return null;
    const on = force ?? (animeHasPref() ? animeLocal() : !!c);
    if (!on) return null;
    const hap = team.length ? team.reduce((s, p) => s + (typeof p.happiness === 'number' ? p.happiness : 160), 0) / team.length : 160;
    const o = typeof c === 'object' && c ? c : {};
    return { env: AM.inferEnv({ ...(cfg || {}), ...(o.env ? { animeEnv: o.env } : {}) }), tier: tier === 'wild' ? null : (tier || null),
      bond: [o.bond ?? Math.round(35 + hap / 255 * 55), o.foeBond], aiRate: o.aiRate ?? 1 };
  }
  function setAnimePreference(on) {
    try { localStorage.setItem(ANIME_KEY, on ? '1' : '0'); } catch (_) {}
    if (battle && battle.winner === null && !battle.double && !animeScene?.forcedOff && typeof battle.setAnime === 'function') {
      battle.setAnime(on ? animeOptions(animeScene?.cfg || null, animeScene?.team || [], animeScene?.tier, true) : null);
    }
    if (!on) selectedAnime = null;
    render();
  }
  { const chk = $('chk-anime'); if (chk) { chk.checked = animeLocal(); chk.onchange = () => setAnimePreference(chk.checked); } }
  function renderAnimeBar() {
    const strip = $('anime-strip'), bar = $('anime-bar'), chk = $('chk-anime'), foeTag = $('anime-foe'); if (!strip || !bar || !chk) return;
    const AM = window.AnimeMode, A = battle?.anime;
    const show = !!battle && !!AM && menuView === 'fight' && battle.winner === null && !battle.double; // 双打不支持，直接不显示
    strip.hidden = !show;
    if (!show) { if (!A || menuView === 'fight') selectedAnime = null; return; }
    const blocked = battle.double ? '双打不支持动漫指挥' : animeScene?.forcedOff ? '本场剧情设定为不使用动漫指挥' : '';
    const lock = animating || battle.pendingSwitch !== null;
    chk.checked = !blocked && !!A;
    chk.disabled = !!blocked || animating;
    strip.title = blocked || (A ? '动漫指挥：开启（下一场自动沿用）' : '动漫指挥：关闭（下一场自动沿用）。勾选后从下一回合起生效，双方都可以下指令。');
    strip.classList.toggle('on', !!A); strip.classList.toggle('blocked', !!blocked);
    bar.hidden = !A; if (foeTag) foeTag.hidden = true;
    if (!A) { selectedAnime = null; bar.innerHTML = ''; return; }
    const pips = (n, foe) => `<span class="ab-pips${foe ? ' foe' : ''}">${Array.from({ length: AM.SPIRIT_MAX }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
    if (selectedAnime && battle.animeReason(selectedAnime, null)) selectedAnime = null;
    const E = AM.ENV[A.env], nm = id => id ? (id === 'terrain' ? E.cmdName : AM.CMDS[id].zh) : '—', last = A.last || [];
    const foeLabel = A.foeCmd ? (AM.TIER_CMD[A.tier]?.label || '对手') : '';
    const foeInfo = A.foeCmd ? `对手（${foeLabel}）斗志 ${A.spirit[1]}/${AM.SPIRIT_MAX} · ${A.foeSkill}` : battle.encounterType === 'wild' ? '野生宝可梦不会下指令' : '这个档位的对手不会下指令（馆主及以上才会）';
    const info = `地形：${E.zh}\n${E.lines.join('\n')}\n我方斗志 ${A.spirit[0]}/${AM.SPIRIT_MAX}（每回合+1；被效果绝佳/要害命中+1）\n${foeInfo}${last[0] || last[1] ? `\n上回合：我方 ${nm(last[0])} · 对手 ${nm(last[1])}` : ''}`;
    bar.innerHTML = `<span class="ab-side" title="">${pips(A.spirit[0])}</span>`;
    bar.querySelector('.ab-side').title = info;
    for (const c of Object.values(AM.CMDS)) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ab-cmd';
      const name = c.id === 'terrain' ? E.cmdName : c.zh, why = battle.animeReason(c.id, null);
      b.innerHTML = `<span class="ab-ic" aria-hidden="true">${c.icon}</span><span class="ab-nm">${name}</span><span class="ab-cost">${c.cost}</span>`;
      b.setAttribute('aria-label', `${name}（斗志 ${c.cost}）`);
      b.title = `${name} · 斗志 ${c.cost}\n${c.id === 'terrain' ? E.lines.join('\n') : c.desc}${why ? '\n— ' + why : ''}`;
      b.setAttribute('aria-pressed', String(selectedAnime === c.id)); b.disabled = lock || (!!why && selectedAnime !== c.id);
      b.onclick = () => { selectedAnime = selectedAnime === c.id ? null : c.id; commandMessage = selectedAnime ? `已准备指令「${name}」：再选择一个招式（${c.short || ''}）。` : ''; render(); };
      bar.appendChild(b);
    }
    if (foeTag) { foeTag.hidden = false; foeTag.title = foeInfo; foeTag.className = 'anime-foe' + (A.foeCmd ? '' : ' none');
      foeTag.innerHTML = A.foeCmd ? `<span class="af-lb">${foeLabel}</span>${pips(A.spirit[1], true)}` : `<span class="af-lb">${battle.encounterType === 'wild' ? '野生·无指令' : '对手无指令'}</span>`; }
  }
  // 野生战斗"逃离"的不同原因：玩偶 / 野生宝可梦瞬间移动逃走 / 被吼叫·吹飞赶走
  function escapeTitle() {
    const r = battle?.escapeReason;
    return r === 'wildFled' ? '野生宝可梦逃走了' : r === 'forceSwitch' ? '野生宝可梦被赶走了' : r === 'blownAway' ? '被赶出了战斗' : '已逃离野生战斗';
  }
  function escapeDetail() {
    const r = battle?.escapeReason, wild = battle?.cur?.(1), nm = wild ? displayPokemonName(wild) : '野生宝可梦';
    return r === 'wildFled' ? `${nm} 用瞬间移动逃走了，战斗结束。` : r === 'forceSwitch' ? `${nm} 被赶开了，战斗结束。它还在附近，可以回去再战。`
      : r === 'blownAway' ? `我方宝可梦被 ${nm} 赶出了战斗，战斗结束。${nm} 还在附近，可以回去再战。` : '已成功逃离野生战斗。';
  }
  let doubleActionSlot = 0, doubleActions = [null, null], pendingDoubleTarget = null;
  let menuView = 'home', commandMessage = '', encounterId = '', collectionLimit = 48, announcedBattle = null;
  let worldStorage = null; try { worldStorage = window.localStorage; } catch (_) {}
  let worldStore = new PKMWorldSave.Store(new URLSearchParams(location.search).has('fxpreview') ? memoryStorage() : worldStorage);
  // v1.3.2: 外置桥接（SillyTavern 角色卡）嵌入模式：?embed=1
  const EMBED = new URLSearchParams(location.search).has('embed');
  if (EMBED) document.documentElement.classList.add('embed');
  let practiceReturnStore=null;
  let dataReady = false, pendingHostConfig = null, hostTag = null, hostMode = false;
  const APP_VERSION = '20261116-ps-move-scripts-v1';
  const hostVersions = () => ({commandVersion:window.PKMBattle?.commandVersion===COMMAND_BUILD?COMMAND_BUILD:'',fieldInteractionVersion:window.PKMBattle?.fieldInteractionVersion===window.PKMFieldEnvironment?.version&&window.PKMFieldFX?.version===window.PKMFieldEnvironment?.version?window.PKMFieldEnvironment?.version:'',aiVersion:window.PKMBattle?.aiVersion===AI_BUILD?AI_BUILD:'',tierWiringVersion:TIER_WIRING_BUILD,replacementVersion:window.PKMBattle?.replacementVersion===REPLACEMENT_BUILD?REPLACEMENT_BUILD:'',testUiVersion:AI_TEST_UI_BUILD,officialNamesVersion:OFFICIAL_NAMES.version,opponentTrainingVersion:OPPONENT_TRAINING.version,featureVersion:'seven-tier-v71',aiRuntime:'browser-worker-wasm',mobileScrollVersion:battleTouchScroll.version===getComputedStyle(document.documentElement).getPropertyValue('--pkm-mobile-scroll-version').trim()?battleTouchScroll.version:'',flinchPatchVersion:window.PKMBattle?.flinchPatchVersion||'',rulesPatchVersion:window.PKMBattle?.rulesPatchVersion||'',showdownCommit:window.PKMBattle?.rulesEngine?.commit||'',showdownReady:window.PKMBattle?.rulesEngine?.ready===true,version:APP_VERSION,engineVersion:window.PKMBattle?.version||'',moveScriptsVersion:window.PKMMoveScripts?.VERSION||'',lifecycleVersion:window.PKMMoveLifecycle?.version||'',selectionVersion:window.PKMTeamSelection?.version||'',normalAbilityVersion:window.PKMNormalAbility?.version||'',gearVersion:window.PKMGearResolve?.version||'',gearDataVersion:window.PKMBattleGear?.fixVersion||'',genderVersion:window.PKMGender?.version||''});
  let formatTag = '', formatRule = ''; // v1.3.8：角色卡发来的赛制（例：3v3、3只 vs 1只），显示在行动菜单的标签上
  let typeLabel = ''; // v1.3.9：角色卡发来的对战类型（道馆战 / 训练家对战 / 劲敌对战 / 火箭队……），标签第一段
  // 宿主模式：球袋来自角色卡变量（MVU），只存在本页内存里，不读写本机存档。
  function memoryStorage() { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } }; }
  function useHostStore(balls) {
    const store = new PKMWorldSave.Store(memoryStorage());
    const clean = {};
    for (const id of Object.keys(PKMWorldSave.INITIAL_BALLS)) { const n = Number(balls?.[id]); clean[id] = Number.isInteger(n) && n >= 0 ? Math.min(n, 9999) : 0; }
    store.write({ version: 1, balls: clean, box: [] });
    worldStore = store; hostMode = true;
  }
  function postHost(type, payload) {
    const msg = { type, payload, hostTag };
    try { window.parent?.postMessage(msg, '*'); } catch (_) {}
    try { if (window.top && window.top !== window.parent) window.top.postMessage(msg, '*'); } catch (_) {}
  }
  let ZH = { species: {}, moves: {}, abilities: {}, natures: {}, types: {}, categories: {} };
  let SPRITES = {};
  let SPRITE_FEET = {};
  let SPRITE_FEETX = {};
  let SPRITE_BODY = {};
  let SPRITE_MOUTH = {}; // v0.9.5: 嘴部锚点（离线测量，tools/measure-mouth-anchors.py）
  let textPairs = [], speciesZhToId = {}, textMap = new Map(), textRegex = null;
  const zhType = t => ZH.types?.[t] || PKMMechanics.TYPE_ZH[t] || t || '无属性';
  const zhCat = c => ZH.categories?.[c] || ({ Physical: '物理', Special: '特殊', Status: '变化' }[c] || c || '变化');
  const zhSpecies = (id, fallback = '') => OFFICIAL_NAMES.name('species',id) || '物种名称未收录';
  const zhMove = (id, fallback = '') => OFFICIAL_NAMES.name('moves',id) || '招式名称未收录';
  const zhAbility = (idOrName, fallback = '特性名称未收录') => OFFICIAL_NAMES.name('abilities',OFFICIAL_NAMES.resolve('abilities',idOrName)) || fallback;
  const zhNature = id => !id ? '无修正' : (ZH.natures?.[normId(id)] || '未知性格');
  const appearancePokemon = p => p?.illusion ? { ...p, ...p.illusion, originalSpeciesId:p.illusion.speciesId, illusion:null } : p;
  const displayPokemonName = p => { p=appearancePokemon(p);return p.hasNickname ? p.name : zhSpecies(p.speciesId, p.speciesName || p.name); };
  const displayItemName = item => !item ? '' : (OFFICIAL_NAMES.name('items',item.id) || '道具名称未收录');
  const hasCjk = s => /[\u3400-\u9fff]/.test(String(s || ''));
  function displayMoveName(shown, base) {
    return OFFICIAL_NAMES.name('moves',shown?.id) || OFFICIAL_NAMES.name('moves',shown?._baseId||base?.id) || '招式名称未收录';
  }
  function buildTextPairs() {
    const pairs = [];
    speciesZhToId = {};
    for (const [id, name] of Object.entries(ZH.species || {})) if (name && !speciesZhToId[name]) speciesZhToId[name] = id;
    if (PKMBattle._dex) for (const [id, sp] of Object.entries(PKMBattle._dex)) {
      const zh = zhSpecies(id, sp.name);
      pairs.push([sp.name, zh], [id, zh]);
    }
    if (PKMBattle._moves) for (const [id, mv] of Object.entries(PKMBattle._moves)) pairs.push([mv.name, zhMove(id, mv.name)], [id, zhMove(id, mv.name)]);
    const abilityNames = new Set();
    if (PKMBattle._dex) for (const sp of Object.values(PKMBattle._dex)) for (const a of sp.abilities || []) abilityNames.add(a);
    for (const a of abilityNames) pairs.push([a, zhAbility(a, a)]);
    for (const t of PKMMechanics.TYPES) pairs.push([t, zhType(t)]);
    pairs.push(['Z·', 'Ｚ招式·'], ['Gigantamax', '超极巨化'], ['Dynamax', '极巨化'], ['G-Max', '超极巨'], ['Mega', '超级'], ['Z-Move', 'Ｚ招式'], ['Z Move', 'Ｚ招式'], ['PP', '招式点数'], ['HP', '体力'], ['VS', '对'], ['Lv.', '等级 '], ['Mega Evolution', '超级进化']);
    textPairs = pairs.filter(([a, b]) => a && b && a !== b).sort((x, y) => y[0].length - x[0].length);
    textMap = new Map(textPairs);
    const esc = x => x.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    textRegex = new RegExp(textPairs.map(([from]) => esc(from)).join('|'), 'g');
  }
  function translateText(text) {
    const out = String(text ?? '');
    return OFFICIAL_NAMES.displayText(textRegex ? out.replace(textRegex, match => textMap.get(match) || match) : out);
  }

  const spriteFailed = new Set();
  const spriteSlugFromName = name => String(name || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace('-mega-x', '-megax').replace('-mega-y', '-megay').replace('-mega-z', '-megaz');
  const spriteIdFromSpeciesId = id => String(id || '')
    .replace(/(mega)([xyz])$/, '-$1$2')
    .replace(/mega$/, '-mega')
    .replace(/gmax$/, '-gmax');
  function spriteCandidates(p) {
    const form = [], base = [];
    const add = (list, value) => { const v = String(value || '').trim(); if (v && !list.includes(v)) list.push(v); };
    add(form, spriteIdFromSpeciesId(p.speciesId));
    add(form, spriteSlugFromName(p.speciesName));
    add(form, p.speciesId);
    add(base, spriteIdFromSpeciesId(p.originalSpeciesId));
    const baseDex = PKMBattle._dex?.[normId(p.originalSpeciesId)];
    if (baseDex) add(base, spriteSlugFromName(baseDex.name));
    add(base, p.originalSpeciesId);
    const currentDex = PKMBattle._dex?.[normId(p.speciesId)];
    if (currentDex?.baseSpecies) {
      const dexBaseId = normId(currentDex.baseSpecies);
      const dexBase = PKMBattle._dex?.[dexBaseId];
      if (dexBase) add(base, spriteSlugFromName(dexBase.name));
      add(base, spriteSlugFromName(currentDex.baseSpecies));
      add(base, dexBaseId);
    }
    const nameSlug = spriteSlugFromName(p.speciesName);
    for (const suffix of ['-gmax', '-megax', '-megay', '-megaz', '-mega']) {
      if (nameSlug.endsWith(suffix)) add(base, nameSlug.slice(0, -suffix.length));
    }
    // Some combined forms only have an animated sprite under their base form.
    for (const id of [...base]) if (!form.includes(id)) form.push(id);
    return { form: form.slice(0, 3), base };
  }
  function spriteAttempts(p, back) {
    const { form, base } = spriteCandidates(p);
    const attempts = [];
    const add = (dir, id, ext) => {
      const originalUrl = `https://play.pokemonshowdown.com/sprites/${dir}/${id}.${ext}`;
      const url = localSprite(p.shiny?shinySprite(originalUrl):originalUrl);
      if (!attempts.includes(url)) attempts.push(url);
    };
    if (back) {
      form.forEach(id => add('ani-back', id, 'gif'));
      base.forEach(id => add('ani-back', id, 'gif'));
      form.forEach(id => add('gen5-back', id, 'png'));
      base.forEach(id => add('gen5-back', id, 'png'));
      form.forEach(id => add('ani', id, 'gif'));
      base.forEach(id => add('ani', id, 'gif'));
      form.forEach(id => add('gen5', id, 'png'));
      base.forEach(id => add('gen5', id, 'png'));
    } else {
      form.forEach(id => add('ani', id, 'gif'));
      base.forEach(id => add('ani', id, 'gif'));
      form.forEach(id => add('gen5', id, 'png'));
      base.forEach(id => add('gen5', id, 'png'));
      form.forEach(id => add('ani-back', id, 'gif'));
      base.forEach(id => add('ani-back', id, 'gif'));
    }
    const fresh = attempts.filter(url => !spriteFailed.has(url));
    return fresh.length ? fresh : attempts;
  }
  // Size is semantic (dex height), not the GIF's canvas size. Layout dimensions
  // change independently from transform animations, so attacks/entry keep working.
  function applySpriteSize(img, p) {
    if (!img || !p) return;
    img._spriteState = { speciesId: normId(p.speciesId), originalSpeciesId: normId(p.originalSpeciesId || p.speciesId),
      dynamaxed: !!p.dynamaxed, dynamaxForm:p.dynamaxForm || '', isMega: !!p.isMega };
    const profile = PKMSpriteSizing.profile(PKMBattle._dex, img._spriteState.speciesId, img._spriteState);
    img.style.setProperty('--body-ratio', String(profile.ratio));
    img.dataset.species = img._spriteState.speciesId;
    img.dataset.sizeCategory = profile.category;
    img.parentElement?.classList.toggle('is-dynamax', !!p.dynamaxed);
    img.parentElement?.classList.toggle('is-mega', !!p.isMega);
  }
  // 元素相对祖先的布局位置（沿 offsetParent 链累加），忽略所有 CSS transform / 动画。
  function layoutOffsetWithin(el, ancestor) {
    let left = 0, top = 0, node = el;
    while (node && node !== ancestor) {
      left += node.offsetLeft; top += node.offsetTop;
      const parent = node.offsetParent;
      if (!parent || (parent !== ancestor && !ancestor.contains(parent))) {
        // 场地不在 offsetParent 链上：退回到矩形差（极少见）
        const a = ancestor.getBoundingClientRect(), r = el.getBoundingClientRect();
        return { left: r.left - a.left, top: r.top - a.top };
      }
      if (parent !== ancestor) { left += parent.clientLeft; top += parent.clientTop; }
      else { left += ancestor.clientLeft; top += ancestor.clientTop; }
      node = parent;
    }
    return { left, top };
  }
  // Keep the measured feet unchanged; project them through the new layout size.
  function groundAlign(img, url) {
    const box = img?.parentElement;
    if (!box || !img.naturalWidth || !img.naturalHeight || !img.clientHeight) return;
    const mapped = SPRITES[img.dataset.species];
    const back = box.id === 'p-sprite' || box.closest('.fighter')?.dataset.side === '0';
    const feet = SPRITE_FEET[url] ?? mapped?.[back ? 'backFeet' : 'frontFeet'] ?? .94;
    const feetX = SPRITE_FEETX[url] ?? mapped?.[back ? 'backFeetX' : 'frontFeetX'] ?? .5;
    const style = getComputedStyle(img);
    const inputs = {
      imageLeft: img.offsetLeft, imageTop: img.offsetTop,
      width: img.clientWidth, height: img.clientHeight,
      naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight,
      boxWidth: box.clientWidth, boxHeight: box.clientHeight,
      feet, feetX, flip: parseFloat(style.getPropertyValue('--flip')) < 0,
      permanentScale: 1,
    };
    let geometry = PKMSpriteSizing.ground(inputs);
    if (!geometry) return;
    const giant=!!img._spriteState?.dynamaxed;
    let permanentScale=giant?(img._spriteState.dynamaxForm==='gmax'?1.55:1.4):(img._spriteState?.isMega?1.07:1),shiftX=0,shiftY=0;
    const arena=box.closest('.arena');
    if(giant&&arena){
      // 必须用布局坐标：极巨化过场时 PS 动画/入场动画会给精灵框加 transform（缩放到 0 再弹出），
      // getBoundingClientRect 读到的是变形中的位置，算出的位移会把宝可梦整只推出场地。
      const bo=layoutOffsetWithin(box,arena),arW=arena.offsetWidth,arH=arena.offsetHeight,pivot=geometry.originY/100*img.clientHeight;
      const floor=bo.top+box.clientHeight-27,below=img.clientHeight-pivot;
      permanentScale=Math.min(permanentScale,(arH-36)/img.clientHeight,(arW-28)/img.clientWidth);
      const safeFloor=Math.max(pivot*permanentScale+18,Math.min(arH-below*permanentScale-18,floor));
      shiftY=safeFloor-floor;
      const half=img.clientWidth*permanentScale*.5,center=bo.left+img.offsetLeft+img.clientWidth*.5;
      shiftX=Math.max(half+14,Math.min(arW-half-14,center))-center;
    }
    img.style.setProperty('--sprite-scale',String(permanentScale));
    geometry=PKMSpriteSizing.ground({...inputs,permanentScale,giantShadow:giant,shadowMaxWidth:giant&&arena?arena.clientWidth*.88:undefined,shadowMaxHeight:giant?92:undefined});
    img.style.translate = `${shiftX.toFixed(2)}px ${(geometry.translateY+shiftY).toFixed(2)}px`;
    // Mega/Dynamax scale around the actual floor point rather than the GIF edge.
    img.style.transformOrigin = `50% ${geometry.originY}%`;
    box.style.setProperty('--ground-shift',`${shiftY.toFixed(2)}px`);
    box.style.setProperty('--shadow-x', `${(geometry.shadowX+shiftX).toFixed(2)}px`);
    box.style.setProperty('--shadow-width', `${geometry.shadowWidth.toFixed(2)}px`);
    box.style.setProperty('--shadow-height', `${geometry.shadowHeight.toFixed(2)}px`);
    box.style.setProperty('--aura-width', `${Math.min(box.clientWidth*1.3,img.clientWidth*1.15).toFixed(2)}px`);
    box.style.setProperty('--aura-height', `${(img.clientHeight*permanentScale*1.05).toFixed(2)}px`);
    box.style.setProperty('--giant-height',`${(img.clientHeight*permanentScale*.92).toFixed(2)}px`);
  }
  // v1.3.72 极巨化位置：巨大化时的落地/防出界位移是按“精灵框在场地里的位置”算的。
  // 以前只监听精灵图本身的尺寸；切换招式菜单、名字换成“超极巨化××”、横竖屏或宿主窗口变化时，
  // 场地高度和精灵框位置变了，精灵图却没变，旧位移被沿用，宝可梦就被推到场地外面。
  // 现在场地、精灵框、窗口任何一个尺寸变化，都在下一帧把所有精灵重新对齐。
  let spriteRealignFrame = 0;
  function realignAllSprites() {
    if (spriteRealignFrame) return;
    const run = () => {
      spriteRealignFrame = 0;
      document.querySelectorAll('.arena [data-role="sprite"] > img').forEach(img => {
        if (img.isConnected && img.complete && img.naturalWidth) groundAlign(img, img.currentSrc || img.src);
      });
    };
    spriteRealignFrame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(run) : setTimeout(run, 16);
  }
  const spriteResizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(entries => {
    let layoutChanged = false;
    for (const entry of entries) {
      if (entry.target.tagName !== 'IMG') { layoutChanged = true; continue; }
      if (entry.target.isConnected) groundAlign(entry.target, entry.target.currentSrc || entry.target.src);
    }
    if (layoutChanged) realignAllSprites();
  });
  function observeSpriteLayout() {
    if (!spriteResizeObserver) return;
    document.querySelectorAll('.arena, .arena [data-role="sprite"]').forEach(el => spriteResizeObserver.observe(el));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observeSpriteLayout, { once: true }); else observeSpriteLayout();
  window.addEventListener('resize', realignAllSprites);
  window.visualViewport?.addEventListener('resize', realignAllSprites);
  function setSprite(el, p, back) {
    p=appearancePokemon(p);
    // HP/menu redraws must not destroy and reload the animated GIF every time.
    const visualKey = JSON.stringify([p.speciesId, p.originalSpeciesId, !!back, !!p.dynamaxed,
      p.dynamaxForm, !!p.isMega, !!p.terastallized, p.teraType, !!p.shiny, p.gender]);
    if (el.dataset.visualKey === visualKey && el.querySelector(':scope > img')) return;
    el.dataset.visualKey = visualKey;
    const previousImg = el.querySelector(':scope > img');
    if (previousImg) spriteResizeObserver?.unobserve(previousImg);
    el.innerHTML = '';
    el.classList.toggle('is-mega', !!p.isMega);
    el.classList.toggle('is-dynamax', !!p.dynamaxed);
    el.classList.toggle('is-gmax', !!p.dynamaxed && p.dynamaxForm === 'gmax');
    const mapped = SPRITES[normId(p.speciesId)] || null;
    const mappedRaw=mapped?(back?mapped.back:mapped.front):null;
    const mappedUrl=mappedRaw?localSprite(p.shiny?shinySprite(mappedRaw):mappedRaw):null;
    let attempts = spriteAttempts(p, back);
    if (mappedUrl) attempts = [mappedUrl, ...attempts.filter(url => url !== mappedUrl)];
    let idx = 0;
    const img = new Image();
    img.alt = displayPokemonName(p);
    img.onload = () => {
      const url = img.currentSrc || img.src || attempts[idx] || '';
      const isMapped = !!mappedUrl && new URL(mappedUrl, document.baseURI).href === url;
      let flip = 1;
      if (back && ((isMapped && mapped?.backFallback === 'front') || /\/sprites\/(ani|gen5)\//.test(url))) flip = -1;
      if (!back && /\/sprites\/(ani-back|gen5-back)\//.test(url)) flip = -1;
      img.style.setProperty('--flip', String(flip));
      groundAlign(img, url);
    };
    img.onerror = () => {
      if (attempts[idx]) spriteFailed.add(attempts[idx]);
      idx += 1;
      if (idx < attempts.length) { img.src = attempts[idx]; return; }
      img.remove();
      const s = document.createElement('span');
      s.className = 'fallback'; s.textContent = '？'; el.appendChild(s);
    };
    applySpriteSize(img, p);
    img.src = attempts[idx];
    el.appendChild(img);
    spriteResizeObserver?.observe(img);
    spriteResizeObserver?.observe(el);
    if (p.dynamaxed) img.classList.add('state-dynamax');
    if (p.terastallized) { img.classList.add('state-tera'); img.style.setProperty('--mech', FX_TYPE_COLORS[p.teraType] || '#67e8f9'); }
    if (p.dynamaxed) {
      const aura=document.createElement('span');aura.className='dynamax-aura';aura.setAttribute('aria-hidden','true');el.prepend(aura);
      const clouds = document.createElement('span');
      clouds.className = 'dynamax-clouds' + (p.dynamaxForm === 'gmax' ? ' gmax' : '');
      clouds.setAttribute('aria-hidden', 'true');
      clouds.innerHTML = '<i></i><i></i><i></i>';
      el.appendChild(clouds);
    }
    if (p.terastallized) {
      const jewel = document.createElement('span');
      jewel.className = `tera-jewel type-${String(p.teraType || 'Normal').toLowerCase()}`;
      jewel.setAttribute('aria-hidden', 'true');
      el.appendChild(jewel);
    }
  }
  const hpClass = ratio => ratio <= 0.2 ? 'hpfill crit' : ratio <= 0.5 ? 'hpfill low' : 'hpfill';

  /* ---------- 战斗动画表现 ---------- */
  function snapPokemon(p) {
    p=appearancePokemon(p);
    return p ? {
      speciesId: p.speciesId, originalSpeciesId: p.originalSpeciesId, rawName: p.name, name: displayPokemonName(p), hp: p.hp, maxHp: p.maxHp,
      fainted: p.fainted, status: p.status, isMega: p.isMega, dynamaxed: p.dynamaxed, shiny: !!p.shiny,
      nameText: displayPokemonName(p) + (p.status ? `（${PKMBattle.STATUS_NAMES[p.status] || p.status}）` : ''),
      dynamaxForm: p.dynamaxForm, terastallized: p.terastallized, teraType: p.teraType, mechanic: p.mechanic, zType: p.zType,
    } : null;
  }
  function snapshotBattle() {
    if (!battle) return null;
    return { weather: battle.weather, field: { ...battle.field }, active: battle.active.slice(), activeSlots: battle.activeSlots.map(x => x.slice()), winner: battle.winner, teams: battle.teams.map(team => team.map(snapPokemon)) };
  }
  /* ---------- Showdown battle animations inside the original layout (src/ui/ps/ps-theater.js) ----------
     The engine resolves a whole turn synchronously and records an ordered, presentation-only event stream.
     While it plays, render() draws the fighters from theaterState (the state as of the current event) and
     the log only up to the current event; the final state is drawn once playback ends. */
  let theater = null, theaterState = null;
  const theaterOn = () => !!(battle && !window.PKMPreview && window.PKMPSTheater?.isReady() && !PKMPSTheater.reducedMotion());
  const cloneMon = p => p ? { ...p, stages: { ...(p.stages || {}) } } : null;
  function theaterCapture() {
    if (!theaterOn() || typeof battle.animReset !== 'function') return null;
    battle.animReset();
    return { teams: battle.teams.map(team => team.map(cloneMon)), activeSlots: battle.activeSlots.map(x => x.slice()), logLimit: battle.log.length };
  }
  function theaterArm(cap) {
    if (!cap || !battle) return null;
    const events = battle.animFlush().slice();
    battle._animOn = false;
    if (!events.length) return null;
    theaterState = {
      teams: cap.teams, activeSlots: cap.activeSlots, logLimit: cap.logLimit,
      get mons() { return [0, 1].map(side => [0, 1].map(slot => { const i = this.activeSlots[side]?.[slot]; return i != null && i >= 0 ? this.teams[side][i] || null : null; })); },
    };
    return events;
  }
  function getTheater() {
    if (theater) return theater;
    theater = PKMPSTheater.create({
      arena: () => document.querySelector('.arena'),
      fighter: (side, slot) => fighterEl(side, slot),
      rawBox: (side, slot) => spriteEl(side, slot),
      spriteBox: (side, slot) => { const f = fighterEl(side, slot); return f && !f.hidden ? spriteEl(side, slot) : null; },
      boxRect: (side, slot) => {
        if (slot === 1 && !battle?.double) return null;
        const f = fighterEl(side, slot), box = spriteEl(side, slot);
        if (!f || !box) return null;
        const hidden = f.hidden;
        if (hidden) { f.hidden = false; f.style.visibility = 'hidden'; }
        const t = box.style.transform; box.style.transform = '';
        const r = box.getBoundingClientRect();
        box.style.transform = t;
        if (hidden) { f.hidden = true; f.style.visibility = ''; }
        return r;
      },
      perspective: (side, slot) => { const box = spriteEl(side, slot); return box ? parseFloat(getComputedStyle(box).getPropertyValue('--perspective-size')) || 0 : 0; },
      bodyPoint: (side, slot) => { const pt = spritePointAt(side, slot, 'body'); return pt ? { x: pt.x, y: pt.y } : null; },
      state: () => theaterState,
      renderFighters: () => { if (battle) renderFighters(); },
      revealLog: n => { if (!theaterState || !battle) return; const next = Math.min(battle.log.length, n); if (next > theaterState.logLimit) { theaterState.logLimit = next; renderLog(); } },
      updateMon: (side, index, fn) => { const m = theaterState?.teams?.[side]?.[index]; if (m) fn(m); },
      setActive: (side, slot, index, mon) => {
        if (!theaterState) return;
        const slots = theaterState.activeSlots[side];
        while (slots.length <= slot) slots.push(-1);
        slots[slot] = index;
        if (mon) theaterState.teams[side][index] = cloneMon(mon);
      },
      statusName: code => PKMBattle.STATUS_NAMES?.[code] || code,
      statName: k => ({ atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度', accuracy: '命中', evasion: '闪避' })[k] || k,
      typeName: t => zhType(t),
    });
    return theater;
  }
  if (window.PKMPSTheater && !window.PKMPreview) PKMPSTheater.load().catch(err => console.warn('[ps-theater] animations unavailable, using built-in effects', err));
  function ensureDoubleFighters() {
    for (const side of [0, 1]) {
      const selector = side === 0 ? '.fighter.player' : '.fighter.enemy';
      const first = document.querySelector(selector);
      if (!first || first.dataset.doubleReady) continue;
      first.dataset.side = String(side); first.dataset.slot = '0'; first.dataset.doubleReady = '1';
      first.querySelector('.sprite')?.setAttribute('data-role', 'sprite');
      const second = first.cloneNode(true);
      second.dataset.side = String(side); second.dataset.slot = '1'; second.dataset.doubleReady = '1'; second.classList.add('double-extra');
      second.querySelector('.sprite')?.setAttribute('data-role', 'sprite');
      // Keep a separate mechanism control attached to each doubles slot.
      second.querySelector('.teamrow')?.remove();
      second.querySelectorAll('[id]').forEach(el => { el.id = el.id === 'mechanics' ? 'mechanics-slot-2' : `${el.id}-2`; });
      first.after(second);
    }
  }
  ensureDoubleFighters();
  const fighterEl = (side, slot = 0) => document.querySelector(`.fighter[data-side="${side}"][data-slot="${slot}"]`);
  const spriteEl = (side, slot = 0) => fighterEl(side, slot)?.querySelector('[data-role="sprite"]');
  function addClassTemp(el, className, ttl = 900) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    setTimeout(() => el.classList.remove(className), ttl);
  }
  function animateImg(side, className, ttl = 900) {
    const box = spriteEl(side);
    const img = box?.querySelector('img');
    if (img) addClassTemp(img, className, ttl);
    if (box) addClassTemp(box, className, ttl);
  }
  function addFx(side, className, text = '', ttl = 1100) {
    const box = spriteEl(side);
    if (!box) return;
    const fx = document.createElement('div');
    fx.className = `fx ${className}`;
    if (text) fx.textContent = text;
    box.appendChild(fx);
    setTimeout(() => fx.remove(), ttl);
  }
  // v0.9.5: 命中闪光落在目标的身体锚点上（而不是精灵框的固定位置），与远程特效的终点一致
  function addImpact(side, ttl = 650) {
    const box = spriteEl(side);
    if (!box) return;
    const fx = document.createElement('div');
    fx.className = 'fx fx-impact';
    fx.setAttribute('aria-hidden', 'true');
    const point = spritePoint(side, 'body');
    if (point && point.kind === 'body') {
      const br = box.getBoundingClientRect(), stage = point.arena.getBoundingClientRect();
      const sx = br.width / (box.offsetWidth || 1) || 1, sy = br.height / (box.offsetHeight || 1) || 1;
      fx.style.left = `${(point.x + stage.left - br.left) / sx - box.clientLeft}px`;
      fx.style.top = `${(point.y + stage.top - br.top) / sy - box.clientTop}px`;
    }
    box.appendChild(fx);
    setTimeout(() => fx.remove(), ttl);
  }
  function showBanner(text, className = '') {
    const arena = document.querySelector('.arena');
    if (!arena || !text) return;
    arena.querySelector('.fx-banner')?.remove();
    const banner = document.createElement('div');
    banner.className = `fx-banner ${className}`;
    banner.textContent = text;
    arena.appendChild(banner);
    setTimeout(() => banner.remove(), 1550);
  }
  const FX_TYPE_COLORS = { Normal: '#a8a77a', Fire: '#f08030', Water: '#6390f0', Electric: '#f7d02c', Grass: '#7ac74c', Ice: '#96d9d6', Fighting: '#c22e28', Poison: '#a33ea1', Ground: '#e2bf65', Flying: '#a98ff3', Psychic: '#f95587', Bug: '#a6b91a', Rock: '#b6a136', Ghost: '#735797', Dragon: '#6f35fc', Dark: '#705746', Steel: '#b7b7ce', Fairy: '#d685ad', Stellar: '#7dd3fc' };
  const MECHANIC_ICON_SRC = {
    mega: './src/ui/icons/mega.svg?v=0.9.0',
    dynamax: './src/ui/icons/dynamax.svg?v=0.9.0',
    gmax: './src/ui/icons/gigantamax.svg?v=0.9.0',
    gigantamax: './src/ui/icons/gigantamax.svg?v=0.9.0',
    tera: './src/ui/icons/tera.svg?v=0.9.0',
    z: './src/ui/icons/z.svg?v=0.9.0',
  };
  function spriteUrlForSnapshot(snap, side) {
    if (!snap?.speciesId) return '';
    const back = side === 0;
    const mapped = SPRITES[normId(snap.speciesId)];
    if (mapped) {const u=back?mapped.back:mapped.front;return localSprite(snap.shiny?shinySprite(u):u);}
    const pseudo = { speciesId: snap.speciesId, originalSpeciesId: snap.originalSpeciesId || snap.speciesId, speciesName: snap.rawName || snap.speciesId };
    return spriteAttempts(pseudo, back)[0] || '';
  }
  const waitMs = ms => new Promise(resolve => setTimeout(resolve, ms));
  const TRANSFORM_BANNERS = {
    mega: ['超级进化！', 'fx-mega-banner'],
    dynamax: ['极巨化！', 'fx-dynamax-banner'],
    gmax: ['超极巨化！', 'fx-dynamax-banner'],
    tera: ['太晶化！', 'fx-tera-banner'],
  };
  function showMechanicIcon(side, kind, ttl = 900) {
    const box = spriteEl(side);
    const spriteImg = box?.querySelector(':scope > img');
    if (!box || !spriteImg) return;
    box.querySelectorAll('.transform-icon-pop').forEach(el => el.remove());
    const pop = document.createElement('span');
    pop.className = 'transform-icon-pop icon-' + kind;
    pop.setAttribute('aria-hidden', 'true');
    pop.style.setProperty('--icon-duration', `${ttl}ms`);
    const icon = new Image();
    icon.alt = '';
    icon.src = MECHANIC_ICON_SRC[kind];
    pop.appendChild(icon);
    box.appendChild(pop);
    let frame = 0, lastSize = '', lastUrl = '';
    const follow = () => {
      if (!pop.isConnected || !spriteImg.isConnected) return;
      const url = spriteImg.currentSrc || spriteImg.src;
      if (spriteImg.complete && spriteImg.naturalWidth) {
        // Resize and source swaps can change the foot translation. Never reuse the old shape's geometry.
        const size = `${spriteImg.clientWidth}/${spriteImg.clientHeight}`;
        if (size !== lastSize || url !== lastUrl) {
          groundAlign(spriteImg, url);
          lastSize = size; lastUrl = url;
        }
        const br = box.getBoundingClientRect();
        const ir = spriteImg.getBoundingClientRect();
        const flip = parseFloat(getComputedStyle(spriteImg).getPropertyValue('--flip')) < 0;
        // Body-core measurements exclude transparent margins and downweight thin tails/wing tips.
        // Unmeasured fallback URLs use the known standing point, not an unrelated species' anchor.
        const anchor = SPRITE_BODY[url] || [SPRITE_FEETX[url] ?? .5, .5];
        const point = PKMSpriteAnchor.project({ rect: ir, width: spriteImg.clientWidth,
          height: spriteImg.clientHeight, naturalWidth: spriteImg.naturalWidth,
          naturalHeight: spriteImg.naturalHeight, anchor, flip });
        const sx = br.width / box.offsetWidth, sy = br.height / box.offsetHeight;
        if (point && sx > 0 && sy > 0) {
          pop.style.left = `${(point.x - br.left) / sx - box.clientLeft}px`;
          pop.style.top = `${(point.y - br.top) / sy - box.clientTop}px`;
          const extent = Math.max(point.contentWidth / sx, point.contentHeight / sy);
          const sizePx = PKMSpriteAnchor.iconSize(extent, kind);
          pop.style.width = pop.style.height = `${sizePx}px`;
          pop.style.visibility = 'visible';
        }
      } else pop.style.visibility = 'hidden';
      frame = requestAnimationFrame(follow);
    };
    follow();
    setTimeout(() => { cancelAnimationFrame(frame); pop.remove(); }, ttl);
  }
  function swapSpriteSrc(img, url, state) {
    if (!img || !url) return;
    if (state) applySpriteSize(img, state);
    if (img.src === url) { groundAlign(img, url); return; }
    const originalOnError = img.onerror;
    img.onerror = () => { img.onerror = originalOnError; };
    img.src = url;
    img.addEventListener('load', () => groundAlign(img, url), { once: true });
    setTimeout(() => { img.onerror = originalOnError; }, 500);
  }
  // 与参考卡相同的思路（自研实现）：同一张精灵图上 剪影 → 白光爆发时换图 → 冷却发光
  async function runTransformPhases(side, kind, opts = {}) {
    const box = spriteEl(side);
    const img = box?.querySelector('img');
    if (!box || !img) return;
    if (kind === 'mega') {
      img.classList.add('evo-silhouette');
      showMechanicIcon(side, 'mega', 1500);
      await waitMs(880);
      img.classList.remove('evo-silhouette');
      img.classList.add('evo-burst');
      await waitMs(110);
      if (opts.newUrl) swapSpriteSrc(img, opts.newUrl, opts.nextSprite);
      if (opts.prefix && opts.readyName) $(opts.prefix + '-name').textContent = opts.readyName;
      showBanner(...TRANSFORM_BANNERS.mega);
      await waitMs(230);
      img.classList.remove('evo-burst');
      img.classList.add('evo-finish');
      await waitMs(760);
      img.classList.remove('evo-finish');
    } else if (kind === 'dynamax') {
      applySpriteSize(img, { ...img._spriteState, dynamaxed: true, dynamaxForm:opts.gmax?'gmax':'' });
      box.classList.toggle('is-gmax',!!opts.gmax);
      box.classList.add('is-dynamax');
      groundAlign(img, img.currentSrc || img.src);
      img.classList.add('dynamax-burst');
      if(opts.gmax){addClassTemp(box,'gmax-arrival',1400);addFx(side,'gmax-groundwave','',1200);}
      showMechanicIcon(side, opts.gmax ? 'gmax' : 'dynamax', 950);
      setTimeout(() => showBanner(...TRANSFORM_BANNERS[opts.gmax ? 'gmax' : 'dynamax']), 200);
      if (opts.newUrl) {
        await waitMs(500);
        swapSpriteSrc(img, opts.newUrl, opts.nextSprite);
        if (opts.prefix && opts.readyName) $(opts.prefix + '-name').textContent = opts.readyName;
        await waitMs(340);
      } else await waitMs(840);
      if(opts.gmax)await waitMs(300);
      img.classList.remove('dynamax-burst');
      groundAlign(img, img.currentSrc || img.src); realignAllSprites();
    } else if (kind === 'tera') {
      img.style.setProperty('--mech', FX_TYPE_COLORS[opts.teraType] || '#67e8f9');
      img.classList.add('tera-burst');
      showMechanicIcon(side, 'tera', 950);
      showBanner(...TRANSFORM_BANNERS.tera);
      await waitMs(840);
      img.classList.remove('tera-burst');
      img.classList.add('state-tera');
    }
  }
  // Ｚ招式蓄势（自研表现）：精灵金色辉光颤动蓄满 + 身后光柱升起 + 脚下光环扩散 + 金色火花上升
  function playMechanicCharge(side, type) {
    const box = spriteEl(side);
    if (!box) return;
    const img = box.querySelector('img');
    if (img) {
      img.classList.remove('z-charge');
      void img.offsetWidth;
      img.classList.add('z-charge');
      setTimeout(() => img.classList.remove('z-charge'), 1080);
    }
    const pillar = document.createElement('div');
    pillar.className = 'fx-z-pillar';
    pillar.setAttribute('aria-hidden', 'true');
    box.appendChild(pillar);
    setTimeout(() => pillar.remove(), 1120);
    const ring = document.createElement('div');
    ring.className = 'fx-z-ring';
    ring.setAttribute('aria-hidden', 'true');
    box.appendChild(ring);
    setTimeout(() => ring.remove(), 1060);
    for (let i = 0; i < 6; i++) {
      const spark = document.createElement('span');
      spark.className = 'fx-z-spark';
      spark.textContent = '✦';
      spark.setAttribute('aria-hidden', 'true');
      spark.style.left = `${32 + Math.random() * 36}%`;
      spark.style.top = `${54 + Math.random() * 20}%`;
      spark.style.fontSize = `${19 + Math.random() * 14}px`;
      spark.style.animationDelay = `${i * 105 + Math.random() * 70}ms`;
      box.appendChild(spark);
      setTimeout(() => spark.remove(), 1900);
    }
    showMechanicIcon(side, 'z', 1020);
    showBanner('Ｚ招式！', 'fx-z-banner');
  }
  function showBeam(fromSide, type = 'Normal', big = false, points = null) {
    // v0.9.5: 光束从攻击方的嘴部（或身体）射向对方身体，而不是精灵框中心连线
    const from = points?.from || spritePoint(fromSide, fxOriginKind({ type }));
    const to = points?.to || spritePoint(fromSide === 0 ? 1 : 0, 'body');
    if (!from || !to) return;
    const arena = from.arena;
    const x1 = from.x, y1 = from.y, x2 = to.x, y2 = to.y;
    const dx = x2 - x1, dy = y2 - y1;
    const beam = document.createElement('div');
    beam.className = `fx-beam type-${String(type || 'Normal').toLowerCase()}${big ? ' fx-beam-big' : ''}`;
    beam.style.left = `${x1}px`;
    beam.style.top = `${y1 - (big ? 9.5 : 5)}px`; // 光束厚度的一半，让光束中心线正好穿过嘴部
    beam.style.width = `${Math.hypot(dx, dy)}px`;
    beam.style.transform = `rotate(${Math.atan2(dy, dx) * 180 / Math.PI}deg)`;
    arena.appendChild(beam);
    setTimeout(() => beam.remove(), big ? 900 : 680);
  }
  /* ---------- 招式特效：按属性生成不同的弹道/命中表现（自研粒子） ---------- */
  const TYPE_FX = {
    Fire: { travel: 'flame', shape: '', colors: ['#fff3a6', '#fb923c', '#dc2626'] },
    Water: { travel: 'stream', shape: 'bubble', colors: ['#e0f2fe', '#0ea5e9', '#1d4ed8'] },
    Electric: { travel: 'bolt', shape: 'star', colors: ['#fef9c3', '#facc15', '#f59e0b'] },
    Grass: { travel: 'proj', shape: 'leaf', colors: ['#dcfce7', '#4ade80', '#15803d'] },
    Ice: { travel: 'proj', shape: 'shard', colors: ['#ffffff', '#22d3ee', '#0369a1'] },
    Fighting: { travel: 'burst', shape: 'star', colors: ['#ffedd5', '#fb923c', '#c2410c'] },
    Poison: { travel: 'proj', shape: 'bubble', colors: ['#f3e8ff', '#c084fc', '#7e22ce'] },
    Ground: { travel: 'rain', shape: 'rock', colors: ['#fef3c7', '#d97706', '#92400e'] },
    Flying: { travel: 'slash', shape: 'feather', colors: ['#ffffff', '#c7d2fe', '#6366f1'] },
    Psychic: { travel: 'wave', shape: '', colors: ['#fce7f3', '#f472b6', '#a21caf'] },
    Bug: { travel: 'proj', shape: '', colors: ['#fef9c3', '#a3e635', '#4d7c0f'] },
    Rock: { travel: 'rain', shape: 'rock', colors: ['#f5f5f4', '#a8a29e', '#44403c'] },
    Ghost: { travel: 'proj', shape: 'wisp', colors: ['#ede9fe', '#8b5cf6', '#4c1d95'] },
    Dragon: { travel: 'beam', shape: '', colors: ['#ede9fe', '#818cf8', '#6d28d9'] },
    Dark: { travel: 'slash', shape: 'shard', colors: ['#c4b5fd', '#6d28d9', '#171321'] },
    Steel: { travel: 'proj', shape: 'shard', colors: ['#ffffff', '#cbd5e1', '#475569'] },
    Fairy: { travel: 'proj', shape: 'star', colors: ['#fdf2f8', '#f9a8d4', '#db2777'] },
    Normal: { travel: 'proj', shape: '', colors: ['#ffffff', '#e5e7eb', '#6b7280'] },
    Stellar: { travel: 'proj', shape: 'star', colors: ['#fef08a', '#f472b6', '#0284c7'] },
  };
  const fxRand = (a, b) => a + Math.random() * (b - a);
  /* v0.9.5: 技能特效的起点/终点取自精灵本体上的锚点，而不是精灵框（345×320 网格格子）的中心。
     - 'mouth'：嘴部锚点（离线用 tools/measure-mouth-anchors.py 测量，写入 sprite-map.json 的 frontMouth/backMouth）
     - 'body' ：身体核心锚点（与捕捉/机制图标共用的 frontBody/backBody）
     锚点是 GIF 画布的比例坐标，PKMSpriteAnchor.project 会把 object-fit 留白、缩放、位移和 --flip 一并算进去。 */
  const MOUTH_TYPES = new Set(['Fire', 'Water', 'Ice', 'Dragon', 'Normal', 'Poison', 'Steel']);
  const fxOriginKind = move => (MOUTH_TYPES.has(move?.type) ? 'mouth' : 'body');
  const isBackSpriteUrl = url => /-back\//.test(String(url || ''));
  function spriteAnchor(url, kind) {
    const body = SPRITE_BODY[url] || [.5, .5];
    if (kind !== 'mouth') return body;
    if (Array.isArray(SPRITE_MOUTH[url])) return SPRITE_MOUTH[url];
    // 未测量的图：头部通常在身体核心的斜上方、朝向对手的一侧
    const back = isBackSpriteUrl(url);
    return [Math.max(0, Math.min(1, body[0] + (back ? .2 : -.15))), Math.max(0, body[1] - .25)];
  }
  function spritePoint(side, kind = 'body') { return spritePointAt(side, 0, kind); }
  function spritePointAt(side, slot, kind = 'body') {
    const arena = document.querySelector('.arena');
    const el = spriteEl(side, slot);
    if (!arena || !el) return null;
    const stage = arena.getBoundingClientRect(), r = el.getBoundingClientRect();
    const base = { arena, w: arena.clientWidth, h: arena.clientHeight };
    const boxCenter = { ...base, kind: 'box', x: r.left + r.width / 2 - stage.left, y: r.top + r.height / 2 - stage.top };
    const img = el.querySelector('img');
    if (!img || !img.naturalWidth || !img.clientWidth) return boxCenter;
    const url = img.currentSrc || img.src;
    const point = PKMSpriteAnchor.project({ rect: img.getBoundingClientRect(), width: img.clientWidth, height: img.clientHeight,
      naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, anchor: spriteAnchor(url, kind),
      flip: parseFloat(getComputedStyle(img).getPropertyValue('--flip')) < 0 });
    if (!point) return boxCenter;
    return { ...base, kind, x: point.x - stage.left, y: point.y - stage.top };
  }
  function spawnP(arena, x, y, o) {
    const p = document.createElement('span');
    p.className = 'fx-p' + (o.shape ? ' ' + o.shape : '');
    p.setAttribute('aria-hidden', 'true');
    const size = o.size || 12;
    p.style.left = `${x}px`; p.style.top = `${y}px`;
    p.style.width = `${size}px`; p.style.height = `${size}px`;
    p.style.background = `radial-gradient(circle at 38% 32%, ${o.colors[0]}, ${o.colors[1]} 55%, ${o.colors[2]})`;
    p.style.setProperty('--dx', `${o.dx || 0}px`);
    p.style.setProperty('--dy', `${o.dy || 0}px`);
    p.style.setProperty('--s', String(o.s || 1));
    p.style.setProperty('--rot', `${o.rot ?? fxRand(-70, 70)}deg`);
    p.style.setProperty('--dur', `${o.dur || 0.55}s`);
    if (o.delay) p.style.animationDelay = `${o.delay}ms`;
    arena.appendChild(p);
    setTimeout(() => p.remove(), (o.dur || 0.55) * 1000 + (o.delay || 0) + 120);
  }
  function burstAt(arena, x, y, cfg, big = false, n = 10) {
    const count = Math.round(n * (big ? 1.6 : 1));
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + fxRand(-0.3, 0.3);
      const dist = fxRand(38, 92) * (big ? 1.35 : 1);
      spawnP(arena, x, y, { shape: cfg.shape, colors: cfg.colors, size: fxRand(8, 17) * (big ? 1.3 : 1), dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist - 8, dur: fxRand(0.42, 0.62), s: fxRand(0.7, 1.15) });
    }
  }
  function playMoveFx(fromSide, move, opts = {}) {
    if (!move) return;
    const big = !!opts.big;
    const cfg = TYPE_FX[move.type] || TYPE_FX.Normal;
    const targetSelf = /self|ally|field/.test(move.target || '') || move.target === 'all';
    const foeSide = fromSide === 0 ? 1 : 0;
    // 远程特效从嘴部（火/水/冰/龙/一般/毒/钢）或身体（其余属性）发出，终点是目标的身体核心
    const from = spritePoint(fromSide, fxOriginKind(move)), to = spritePoint(targetSelf ? fromSide : foeSide, 'body');
    if (!from || !to) return;
    const arena = from.arena;
    const dx = to.x - from.x, dy = to.y - from.y;
    const burstLater = ms => setTimeout(() => burstAt(arena, to.x, to.y, cfg, big), ms);
    if (move.category === 'Status') {
      const host = spriteEl(targetSelf ? fromSide : foeSide);
      if (host) {
        const ring = document.createElement('div');
        ring.className = 'fx fx-status-aura';
        ring.style.setProperty('--sc', cfg.colors[1]);
        ring.setAttribute('aria-hidden', 'true');
        host.appendChild(ring);
        setTimeout(() => ring.remove(), 950);
      }
      for (let i = 0; i < 6; i++) spawnP(arena, to.x + fxRand(-46, 46), to.y + fxRand(6, 42), { shape: cfg.shape, colors: cfg.colors, size: fxRand(7, 12), dx: fxRand(-8, 8), dy: fxRand(-72, -40), dur: fxRand(0.6, 0.85), delay: i * 60 });
      return;
    }
    if (move.category === 'Physical') { burstAt(arena, to.x, to.y, cfg, big, 12); return; }
    switch (cfg.travel) {
      case 'flame': {
        const n = big ? 22 : 15;
        for (let i = 0; i < n; i++) {
          const t = 0.25 + 0.75 * (i / n) + fxRand(-0.05, 0.05);
          spawnP(arena, from.x, from.y, { shape: 'flame', colors: cfg.colors, size: fxRand(19, 36) * (big ? 1.35 : 1), dx: dx * t + fxRand(-14, 14), dy: dy * t + fxRand(-20, 4), dur: fxRand(0.34, 0.5), delay: i * 21, s: fxRand(0.8, 1.25) });
        }
        burstLater(big ? 420 : 330);
        break;
      }
      case 'bolt': {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'fx-bolt');
        svg.setAttribute('viewBox', `0 0 ${from.w} ${from.h}`);
        const jag = jit => { const pts = []; const seg = 7; for (let i = 0; i <= seg; i++) { const t = i / seg; pts.push(`${(from.x + dx * t + (i && i < seg ? fxRand(-jit, jit) : 0)).toFixed(1)},${(from.y + dy * t + (i && i < seg ? fxRand(-jit, jit) : 0)).toFixed(1)}`); } return pts.join(' '); };
        svg.innerHTML = `<polyline points="${jag(15)}" fill="none" stroke="#facc15" stroke-width="${big ? 7 : 5}" stroke-linejoin="round" opacity="0.85"/><polyline points="${jag(15)}" fill="none" stroke="#fffbe6" stroke-width="2.2" stroke-linejoin="round"/>`;
        arena.appendChild(svg);
        setTimeout(() => svg.remove(), 560);
        burstLater(210);
        break;
      }
      case 'rain': {
        const n = big ? 13 : 9;
        for (let i = 0; i < n; i++) spawnP(arena, to.x + fxRand(-58, 58), to.y - fxRand(105, 150), { shape: 'rock', colors: cfg.colors, size: fxRand(11, 20) * (big ? 1.3 : 1), dx: fxRand(-8, 8), dy: fxRand(130, 165), dur: fxRand(0.4, 0.55), delay: i * 36, rot: fxRand(90, 260) });
        burstLater(430);
        break;
      }
      case 'slash': {
        for (let i = 0; i < (big ? 4 : 3); i++) {
          const sEl = document.createElement('div');
          sEl.className = 'fx-slash';
          sEl.setAttribute('aria-hidden', 'true');
          sEl.style.left = `${to.x - 58}px`; sEl.style.top = `${to.y + (i - 1) * 22}px`;
          sEl.style.setProperty('--sc', cfg.colors[1]);
          sEl.style.setProperty('--r', `${[-26, 10, -42, 20][i]}deg`);
          sEl.style.animationDelay = `${i * 95}ms`;
          arena.appendChild(sEl);
          setTimeout(() => sEl.remove(), 800);
        }
        burstLater(300);
        break;
      }
      case 'wave': {
        for (let i = 0; i < 3; i++) {
          const ringEl = document.createElement('div');
          ringEl.className = 'fx-wave-ring';
          ringEl.setAttribute('aria-hidden', 'true');
          ringEl.style.left = `${to.x}px`; ringEl.style.top = `${to.y}px`;
          ringEl.style.setProperty('--sc', cfg.colors[1]);
          ringEl.style.animationDelay = `${i * 100}ms`;
          arena.appendChild(ringEl);
          setTimeout(() => ringEl.remove(), 950);
        }
        for (let i = 0; i < 5; i++) { const ox = fxRand(-85, 85), oy = fxRand(-60, 60); spawnP(arena, to.x + ox, to.y + oy, { colors: cfg.colors, size: fxRand(9, 14), dx: -ox * 0.85, dy: -oy * 0.85, dur: 0.5, delay: i * 45 }); }
        burstLater(380);
        break;
      }
      case 'beam': {
        showBeam(fromSide, move.type, big, { from, to });
        const n = big ? 10 : 7;
        for (let i = 0; i < n; i++) spawnP(arena, from.x, from.y, { colors: cfg.colors, size: fxRand(9, 15) * (big ? 1.3 : 1), dx: dx * fxRand(0.55, 1), dy: dy * fxRand(0.55, 1) + fxRand(-12, 12), dur: fxRand(0.4, 0.55), delay: i * 30 });
        burstLater(330);
        break;
      }
      default: {
        const n = big ? 14 : 11;
        for (let i = 0; i < n; i++) spawnP(arena, from.x, from.y, { shape: cfg.shape, colors: cfg.colors, size: (cfg.shape === 'shard' ? fxRand(16, 27) : cfg.shape === 'bubble' ? fxRand(12, 20) : fxRand(10, 18)) * (big ? 1.35 : 1), dx: dx + fxRand(-16, 16), dy: dy + fxRand(-34, 6), dur: fxRand(0.48, 0.66), delay: i * 22 });
        burstLater(360);
      }
    }
    if (big) setTimeout(() => burstAt(arena, to.x, to.y, TYPE_FX.Stellar, true, 8), 430);
  }
  function castImg(side, type) {
    const img = spriteEl(side)?.querySelector('img');
    if (!img) return;
    img.style.setProperty('--mech', FX_TYPE_COLORS[type] || '#facc15');
    addClassTemp(img, 'fx-cast', 540);
  }
  // 退场：精灵闪烁着沉降消失（参考角色卡的节奏，自研实现），随后保持隐藏直到被换下
  function playRecall(side, slot = 0) {
    const img = spriteEl(side, slot)?.querySelector('img');
    if (!img) return;
    img.classList.remove('fx-gone', 'fx-blip');
    void img.offsetWidth;
    img.classList.add('fx-blip');
    setTimeout(() => { img.classList.remove('fx-blip'); img.classList.add('fx-gone'); }, 730);
  }
  // 登场：我方自下而上弹簧升起、敌方自上而下坠落站稳（参考角色卡的节奏，自研实现）
  function playSendOut(side, slot = 0) {
    const img = spriteEl(side, slot)?.querySelector('img');
    if (!img) return;
    const cls = side === 0 ? 'fx-enter-rise' : 'fx-enter-drop';
    img.classList.remove('fx-gone', 'fx-enter-rise', 'fx-enter-drop');
    void img.offsetWidth;
    img.classList.add(cls);
    setTimeout(() => img.classList.remove(cls), side === 0 ? 600 : 700);
  }
  function playDoubleAnimations(before, chosen, logStart) {
    const afterSnap = snapshotBattle(); if (!before || !afterSnap) return 1300;
    const duration = 1250, actions = chosen?.actions || [], turnLogs = battle.log.slice(logStart || 0);
    const animateBox = (side, slot, cls, ms = 700) => {
      const img = spriteEl(side, slot)?.querySelector('img'); if (img) addClassTemp(img, cls, ms);
    };
    for (const side of [0, 1]) for (let slot = 0; slot < 2; slot++) {
      const oldIndex = before.activeSlots?.[side]?.[slot], nextIndex = afterSnap.activeSlots?.[side]?.[slot];
      if (oldIndex == null || oldIndex < 0) continue;
      const oldMon = before.teams[side]?.[oldIndex], nextMon = nextIndex == null ? null : afterSnap.teams[side]?.[nextIndex];
      if (oldIndex !== nextIndex) {
        // After render the sprite box already contains the entrant; recalling it would hide the new sprite.
        setTimeout(() => playSendOut(side, slot), 230);
      } else if (oldMon && nextMon) {
        if (!oldMon.fainted && nextMon.fainted) setTimeout(() => playRecall(side, slot), 150);
        else if (nextMon.hp < oldMon.hp) setTimeout(() => animateBox(side, slot, 'fx-hit'), 260);
        else if (nextMon.hp > oldMon.hp) setTimeout(() => animateBox(side, slot, 'fx-heal'), 260);
        const img = spriteEl(side, slot)?.querySelector('img');
        if (img && nextMon.isMega && !oldMon.isMega) { setTimeout(() => addClassTemp(img, 'evo-burst', 380), 80); setTimeout(() => addClassTemp(img, 'evo-finish', 800), 390); }
        if (img && nextMon.dynamaxed && !oldMon.dynamaxed) setTimeout(() => addClassTemp(img, 'dynamax-burst', 900), 80);
        if (img && nextMon.terastallized && !oldMon.terastallized) setTimeout(() => addClassTemp(img, 'tera-burst', 900), 80);
        if (nextMon.status && nextMon.status !== oldMon.status) addFxAt(side, slot, 'fx-status', PKMBattle.STATUS_NAMES[nextMon.status] || '异常', 1200);
      }
    }
    for (let slot = 0; slot < 2; slot++) {
      const oldIndex = before.activeSlots?.[1]?.[slot], enemy = oldIndex == null ? null : before.teams[1]?.[oldIndex];
      if (enemy && turnLogs.some(line => line.includes(`${enemy.rawName} 使用了`))) setTimeout(() => animateBox(1, slot, 'fx-attack', 650), 150 + slot * 90);
    }
    actions.forEach((action, slot) => {
      if (action?.kind !== 'move') return;
      const at = 120 + slot * 110;
      setTimeout(() => {
        animateBox(0, slot, action.mechanic === 'z' ? 'z-charge' : action.category === 'Physical' ? 'fx-attack' : 'fx-cast', action.mechanic === 'z' ? 1050 : 650);
        const targetSide = action.target?.side ?? 1, targetSlot = action.target?.slot ?? 0;
        if (targetSide === 0 && targetSlot === slot) return;
        setTimeout(() => animateBox(targetSide, targetSlot, 'fx-hit', 700), 300);
      }, at);
    });
    return duration;
  }
  function addFxAt(side, slot, className, text = '', ttl = 1100) {
    const box = spriteEl(side, slot); if (!box) return;
    const fx = document.createElement('div'); fx.className = `fx ${className}`; if (text) fx.textContent = text;
    box.appendChild(fx); setTimeout(() => fx.remove(), ttl);
  }
  function playTurnAnimations(before, chosen, logStart) {
    if (!before || !battle) return;
    if (battle.double) return playDoubleAnimations(before, chosen, logStart);
    const afterSnap = snapshotBattle();
    if (!afterSnap) return;
    const logs = battle.log.slice(logStart || 0);
    const beforeActive = side => before.teams[side]?.[before.active[side]];
    const afterActive = side => afterSnap.teams[side]?.[afterSnap.active[side]];
    let delay = 40;
    // 变身處理：先在第一幀繪製前把精靈切回舊形態剪影，避免新形態先閃現出來
    // The engine resolves end-of-turn expiry before animation playback. Keep the
    // previous giant form through its final attack; restore only after all FX.
    const expiringGiants = [];
    for (const side of [0, 1]) {
      const b = beforeActive(side), a = afterActive(side);
      if (b?.dynamaxed && a && !a.dynamaxed && before.active[side] === afterSnap.active[side]) {
        setSprite(spriteEl(side), b, side === 0);
        expiringGiants.push({side, a, b});
      }
    }
    const transforms = {};
    for (const side of [0, 1]) {
      const afterIdx = afterSnap.active[side];
      const b = before.teams[side]?.[afterIdx], a = afterSnap.teams[side]?.[afterIdx];
      if (!b || !a) continue;
      let kind = null;
      if (a.isMega && !b.isMega) kind = 'mega';
      else if (a.dynamaxed && !b.dynamaxed) kind = 'dynamax';
      else if (a.terastallized && !b.terastallized) kind = 'tera';
      if (!kind) {
        // Expiry is deferred until the attack and hit animations have finished.
        continue;
      }
      if (side === 0 && chosen?.preAnimated) continue;
      transforms[side] = { kind, b, a };
      const box = spriteEl(side), img = box?.querySelector('img');
      if (!img) continue;
      if (kind === 'mega' || (kind === 'dynamax' && normId(b.speciesId) !== normId(a.speciesId))) {
        transforms[side].newUrl = img.currentSrc || img.src;
        const oldUrl = spriteUrlForSnapshot(b, side);
        if (oldUrl && oldUrl !== transforms[side].newUrl) swapSpriteSrc(img, oldUrl, b);
        $(side === 0 ? 'p-name' : 'e-name').textContent = b.nameText || b.name;
      }
      if (kind === 'mega') img.classList.add('evo-silhouette');
      if (kind === 'tera') img.style.setProperty('--mech', FX_TYPE_COLORS[a.teraType] || '#67e8f9');
    }
    for (const side of [0, 1]) {
      const t = transforms[side];
      if (t) {
        const at = delay, prefix = side === 0 ? 'p' : 'e';
        if (t.kind === 'mega') { setTimeout(() => runTransformPhases(side, 'mega', { newUrl: t.newUrl, nextSprite: t.a, prefix, readyName: t.a.nameText || t.a.name }), at); delay += 1500; }
        else if (t.kind === 'dynamax') { setTimeout(() => runTransformPhases(side, 'dynamax', { gmax: t.a.dynamaxForm === 'gmax', newUrl: t.newUrl, nextSprite: t.a, prefix, readyName: t.a.nameText || t.a.name }), at); delay += t.a.dynamaxForm==='gmax'?1280:980; }
        else if (t.kind === 'tera') { setTimeout(() => runTransformPhases(side, 'tera', { teraType: t.a.teraType }), at); delay += 980; }
      }
      if (before.active[side] !== afterSnap.active[side]) {
        const at = delay + 60;
        // 被击败后自动换上的：先把倒下的旧精灵切回来播回收，再送出新精灵
        const oldMon = afterSnap.teams[side]?.[before.active[side]]; // 回合后同一只的状态（是否刚被击败）
        const img0 = spriteEl(side)?.querySelector('img');
        if (oldMon?.fainted && chosen?.kind !== 'switch' && img0) {
          const newUrl = img0.currentSrc || img0.src;
          const oldUrl = spriteUrlForSnapshot(oldMon, side);
          if (oldUrl && oldUrl !== newUrl) {
            swapSpriteSrc(img0, oldUrl, oldMon);
            setTimeout(() => playRecall(side), at + 240);
            setTimeout(() => { swapSpriteSrc(img0, newUrl, afterSnap.teams[side]?.[afterSnap.active[side]]); playSendOut(side); }, at + 1000);
          } else setTimeout(() => playSendOut(side), at);
        } else setTimeout(() => playSendOut(side), at);
      }
    }

    const foeBefore = beforeActive(1), foeAfter = afterActive(1);
    const meBefore = beforeActive(0), meAfter = afterActive(0);
    const foeDamaged = !!(foeBefore && foeAfter && before.active[1] === afterSnap.active[1] && foeAfter.hp < foeBefore.hp);
    const meDamaged = !!(meBefore && meAfter && before.active[0] === afterSnap.active[0] && meAfter.hp < meBefore.hp);
    if (chosen?.kind === 'move') {
      const at = delay + 70;
      const isZ = chosen.mechanic === 'z';
      setTimeout(() => {
        if (isZ) {
          playMechanicCharge(0, chosen.type);
          setTimeout(() => {
            playMoveFx(0, chosen, { big: true });
            if (foeDamaged) setTimeout(() => { animateImg(1, 'fx-hit', 720); addImpact(1); }, 340);
          }, 980);
        } else {
          if (chosen.category === 'Physical') animateImg(0, 'fx-attack', 680);
          else castImg(0, chosen.type);
          playMoveFx(0, chosen);
          if (foeDamaged) setTimeout(() => { animateImg(1, 'fx-hit', 720); addImpact(1); }, 330);
        }
      }, at);
      delay = at + (isZ ? 1500 : 470);
    } else if (chosen?.kind === 'switch') {
      delay += 180;
    }

    const foeRaw = foeBefore?.rawName || '';
    const enemyUsedMove = foeRaw && logs.some(line => line.includes(`${foeRaw} 使用了`));
    if (enemyUsedMove && afterSnap.winner === null) {
      const enemyLine = logs.find(line => line.includes(`${foeRaw} 使用了`)) || '';
      const enemyMoveName = /使用了\s+([^!！。]+)/.exec(enemyLine)?.[1]?.trim();
      const enemyMove = enemyMoveName ? Object.values(PKMBattle._moves || {}).find(move => move.name === enemyMoveName) : null;
      const at = delay + 120;
      setTimeout(() => {
        const mv = enemyMove || { type: 'Normal', category: 'Physical', target: 'normal' };
        if (mv.category === 'Physical') animateImg(1, 'fx-attack', 680);
        else castImg(1, mv.type);
        playMoveFx(1, mv);
        if (meDamaged) setTimeout(() => { animateImg(0, 'fx-hit', 720); addImpact(0); }, 330);
      }, at);
      delay = at + 360;
    }

    setTimeout(() => {
      for (const side of [0, 1]) {
        const b = beforeActive(side), a = afterActive(side);
        if (!b || !a || before.active[side] !== afterSnap.active[side]) continue;
        if (a.fainted && !b.fainted) playRecall(side);
        else if (a.hp > b.hp) { animateImg(side, 'fx-heal', 900); addFx(side, 'fx-heal-plus', '＋', 900); }
        else if (a.hp < b.hp && !((side === 1 && foeDamaged) || (side === 0 && meDamaged))) animateImg(side, 'fx-hit', 650);
        if (a.status && a.status !== b.status) addFx(side, 'fx-status', PKMBattle.STATUS_NAMES[a.status] || '异常', 1200);
      }
    }, delay + 260);
    if (expiringGiants.length) {
      setTimeout(() => {
        for (const {side, a, b} of expiringGiants) {
          const oldImg=spriteEl(side).querySelector('img');
          const oldSize = oldImg ? oldImg.clientWidth*(parseFloat(getComputedStyle(oldImg).scale)||1) : 1;
          const nextProfile = PKMSpriteSizing.profile(PKMBattle._dex, a.speciesId, a);
          const nextSize = (oldImg?.clientWidth||1)/PKMSpriteSizing.profile(PKMBattle._dex,b.speciesId,b).ratio*nextProfile.ratio*(a.isMega?1.07:1);
          setSprite(spriteEl(side), a, side === 0);
          spriteEl(side).querySelector('img')?.style.setProperty('--shrink-from', String(oldSize / nextSize));
          animateImg(side, 'fx-shrink', 700);
        }
      }, delay + 1300);
    }
    return delay + (expiringGiants.length ? 2160 : 1560);
  }

  /* ---------- Action hierarchy / prototype world save ---------- */
  function openCollection() {
    renderCollection();
    $('collection-section').open = true;
    $('collection-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function showCommand(view) {
    if (!battle || animating || (battle.pendingSwitch !== null && view !== 'switch')) return;
    menuView = view;
    if (view !== 'fight') selectedMechanic = null;
    render();
  }
  // v0.9.1: a resolved action keeps the player on the panel they acted from. Moves and every
  // kind of switch land on the move list (the next thing to pick is almost always a move);
  // a failed throw keeps the ball bag open. Faint / battle end still override in renderCommands.
  function panelForAction(action) { return action?.kind === 'capture' ? 'balls' : 'fight'; }
  function viewAfterAction(action) { return battle && battle.pendingSwitch !== null ? 'switch' : panelForAction(action); }
  function renderCommands() {
    if (!battle) return;
    const ended = battle.winner !== null && !animating;
    const musicButton = $('battle-music-toggle'); if (musicButton) musicButton.disabled = ended;
    if (ended) pauseBattleMusic();
    if (battle.pendingSwitch !== null && !animating) menuView = 'switch';
    if (ended) menuView = 'end';
    const view = menuView;
    for (const [id, value] of [['command-home','home'],['command-fight-panel','fight'],['command-switch-panel','switch'],['command-balls-panel','balls'],['command-items-panel','items'],['command-end','end']]) $(id).hidden = view !== value;
    $('command-title').textContent = animating ? '行动进行中…' : ended ? (battle.outcome === 'captured' ? '收服成功！' : battle.outcome === 'escaped' ? escapeTitle() : '本场战斗已结束')
      : battle.pendingSwitch !== null ? (battle.selectionKind() === 'revive' ? '复生祈祷 · 选择一只濒死队友' : battle.double ? `请为${battle.pendingSwitch + 1}号位（${displayPokemonName(battle.cur(0,battle.pendingSwitch))}）选择替补` : '请选择下一只出战宝可梦') : ({home: `${displayPokemonName(battle.cur(0))}，要做什么？`, fight: `${displayPokemonName(battle.cur(0, battle.double ? doubleActionSlot : 0))} · 选择招式`, switch: battle.double && battle.pendingSwitch === null ? `为${displayPokemonName(battle.cur(0, doubleActionSlot))}选择替补` : '选择出战宝可梦', balls: '选择精灵球', items: '选择战斗道具'}[view]);
    const isWild = battle.encounterType === 'wild';
    const shownTurn = battle._turnState ? battle.turnCount : battle.turnCount + (ended ? 0 : 1);
    $('encounter-tag').textContent = `${typeLabel || (isWild ? '野生遭遇' : '训练家对战')}${formatTag ? ' · ' + formatTag : ''}${battle.double ? ' · 双打' : ''} · 第 ${shownTurn} 回合`;
    $('encounter-tag').title = formatRule || '';
    $('encounter-tag').classList.toggle('wild', isWild);
    $('command-back').hidden = view === 'home' || view === 'end' || battle.pendingSwitch !== null;
    $('command-back').disabled = animating;
    for (const id of ['command-fight','command-switch','command-balls','command-items']) $(id).disabled = animating || ended;
    $('capture-availability').textContent = isWild ? '投出精灵球 / 捕获伙伴' : '训练家的宝可梦不可捕获';
    $('command-balls').classList.toggle('capture-unavailable', !isWild || battle.double);
    $('command-balls').disabled = $('command-balls').disabled || !!battle.double;
    $('command-items').disabled = $('command-items').disabled || !Object.values(battle.itemStock||{}).some(n=>n>0);
    const current = battle.cur(0, battle.double ? doubleActionSlot : 0) || battle.cur(0);
    const actionLock = battle.pendingSwitch === null ? battle.lockInfo(current) : null;
    if (actionLock) {
      selectedMechanic = null;
      for (const id of ['command-switch', 'command-balls', 'command-items']) $(id).disabled = true;
      document.querySelectorAll('.mechanic-slot button').forEach(b => { b.disabled = true; });
    }
    const mst = animating || ended ? null : mechanicState(current);
    const fightHint = pendingDoubleTarget ? '请选择本次招式的目标；可以点上方出战位切换行动者。' : battle.double ? `双打：请为${displayPokemonName(current)}选择行动${doubleActions.some(Boolean) ? '；再为另一只选择行动' : ''}。${mst?.state === 'armed' ? `已装备${mst.name}。` : ''}` : mst?.state === 'armed' ? `已装备${mst.name}：选择招式后发动${mst.short}；再点道具可取消。` : mst?.state === 'ready' ? `点击血条框左侧的${mst.name}可${mst.short}；选中招式后才开始行动。` : '返回不消耗回合；选中招式后才开始行动。';
    $('command-status').textContent = commandMessage || (actionLock && !animating ? actionLock.reason : '') || (animating ? '请等待当前演出结束。' : view === 'home' ? '先选择行动，再决定招式、队友或精灵球。' : view === 'fight' ? fightHint : '');
    if (ended && hostMode) $('command-end-text').textContent = battle.outcome === 'captured'
      ? `收服了${displayPokemonName(battle.cur(1))}！结果已回传角色卡，手机返回／电脑按 Esc 退出后继续。`
      : battle.outcome === 'escaped' ? `${escapeDetail()}${battle.escapeReason && battle.escapeReason !== 'doll' ? '结果' : '玩偶消耗'}已回传角色卡。手机返回／电脑按 Esc 退出后继续。`
      : '对战结束，结果已回传角色卡。手机返回／电脑按 Esc 退出后继续。';
    else if (ended) $('command-end-text').textContent = battle.outcome === 'captured'
      ? `${displayPokemonName(battle.cur(1))} 已收入仓库${worldStore.error ? '（当前仅临时保存，请导出）' : '并保存到本机'}。可在仓库选择位置加入下场编队。`
      : battle.outcome === 'escaped' ? escapeDetail() 
      : isWild ? '这次遭遇结束了。可以继续寻找新的野生宝可梦。' : '对战结束。也可以进入野生遭遇，收服新的伙伴。';
    for (const id of ['btn-start','btn-wild','btn-next-wild','btn-config','sel-enemy','sel-diff','btn-supply','btn-import-save','btn-box','btn-end-box']) $(id).disabled = animating;
    if (animating) document.querySelectorAll('.mechanic-slot button, #moves button, #switches button, #ball-list button').forEach(b => { b.disabled = true; });
    $('action-card').classList.toggle('double-actions',!!battle.double);
    $('action-card').setAttribute('aria-busy', String(animating));
    renderAnimeBar();
  }
  // ---------- 胜利与结算界面（settle-v3）：只读战斗结果，不改任何战斗状态 ----------
  let lastLaunch = 'start';
  for (const [id, kind] of [['btn-start','start'],['league-start','league'],['btn-wild','wild'],['btn-next-wild','wild']]) $(id)?.addEventListener('click', () => { lastLaunch = kind; }, true);
  function settleSprite(p) {
    const box = document.createElement('span'); box.className = 'settle-sprite';
    try {
      p = appearancePokemon(p);
      const mapped = SPRITES[normId(p.speciesId)] || null, mappedUrl = mapped?.front ? localSprite(p.shiny ? shinySprite(mapped.front) : mapped.front) : null;
      let urls = spriteAttempts(p, false); if (mappedUrl) urls = [mappedUrl, ...urls.filter(u => u !== mappedUrl)];
      const rank = u => u === mappedUrl ? 0 : /\/sprites\/gen5\//.test(u) ? 1 : /\/sprites\/ani\//.test(u) ? 2 : 3;
      urls = urls.filter(u => !spriteFailed.has(u) && !/-back\//.test(u)).sort((x, y) => rank(x) - rank(y));
      if (!urls.length) { box.textContent = '？'; return box; }
      let i = 0; const img = new Image(); img.alt = displayPokemonName(p); img.decoding = 'async';
      img.onerror = () => { i++; if (i < urls.length) img.src = urls[i]; else { img.remove(); box.textContent = '？'; } };
      img.src = urls[0]; box.appendChild(img);
    } catch (_) { box.textContent = '？'; }
    return box;
  }
  function closeSettlement() { const el = $('battle-settle'); if (el) { el.classList.add('closing'); setTimeout(() => el.remove(), 260); } }
  function countUp(el, to, ms = 900) {
    const start = performance.now(), n = Math.max(0, Math.round(to));
    const tick = t => { const k = Math.min(1, (t - start) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = String(Math.round(n * e)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  // ---------- settle-v3：经验值／努力值增加动画 ----------
  // 角色卡模式显示角色卡真实写入存档的数值（PKM_BATTLE_REWARDS）；独立网页模式按同一公式本地预览，不写入任何数据。
  window.addEventListener('message', ev => {
    const d = ev.data || {};
    if (d.type !== 'PKM_BATTLE_REWARDS' || !d.payload || !battle || (hostTag && d.hostTag !== hostTag)) return;
    battle._rewards = { ...d.payload, saved: true };
    const el = $('battle-settle'); if (el && el._settleBattle === battle) renderSettleRewards(el, battle, battle._rewards);
  });
  function settleEarns(b, isWild) { return b.outcome === 'captured' ? isWild : (b.winner === 0 && b.outcome !== 'escaped'); }
  function wireSettleRewards(el, b, { captured, win, isWild }) {
    el._settleBattle = b;
    if (!settleEarns(b, isWild)) return;
    const head = el.querySelector('.settle-rewards-head'); head.hidden = false;
    head.innerHTML = '<span class="settle-rw-title">获得经验值</span><span class="settle-rw-wait">正在结算经验值与努力值…</span>';
    if (b._rewards || b._rewardsLocal) { const v = b._rewards || b._rewardsLocal; setTimeout(() => renderSettleRewards(el, b, v), b._rewardsAnimated ? 0 : 1350); return; }
    const local = () => loadRewardTables().then(tables => {
      if (b._rewards || !el.isConnected) return;
      const view = estimateRewards(b, tables, { outcome: captured ? 'captured' : 'victory', isWild, dex: PKMBattle._dex, calcStats: PKMBattle.calcStats, name: displayPokemonName });
      view.estimated = hostMode; b._rewardsLocal = view;
      renderSettleRewards(el, b, view);
    }).catch(e => console.warn('[settle rewards]', e));
    // 角色卡模式：等待角色卡回传真实结果；旧版角色卡不回传时 8 秒后改用估算。
    if (hostMode) setTimeout(() => { if (!b._rewards && el.isConnected) local(); }, 8000);
    else setTimeout(local, 1350);
  }
  function renderSettleRewards(el, b, view) {
    if (!el.isConnected || el._rewardsDone === view) return;
    const again = !!el._rewardsDone; el._rewardsDone = view;
    const animate = !again && !b._rewardsAnimated && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    b._rewardsAnimated = true;
    const head = el.querySelector('.settle-rewards-head'); head.hidden = false; head.textContent = '';
    const xs = view.experience || [], evs = view.effort || [];
    const best = Math.max(0, ...xs.map(x => Number(x.exp) || 0));
    const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    head.append(mk('span', 'settle-rw-title', '获得经验值'));
    const total = mk('b', 'settle-rw-exp', '+0'); head.append(total);
    if (animate) settleCount(total, best, 1100, v => `+${v.toLocaleString()}`); else total.textContent = `+${best.toLocaleString()}`;
    head.append(mk('span', 'settle-rw-share', '出场全额 · 未出场 50%'));
    const evSum = evs.length ? evs[0].changes.reduce((n, c) => n + c.gain, 0) : 0;
    if (evSum) head.append(mk('span', 'settle-rw-ev', `努力值 +${evSum}`));
    if (view.prize) head.append(mk('span', 'settle-rw-prize', `奖金 ¥${Number(view.prize).toLocaleString()}`));
    head.append(mk('span', 'settle-rw-tag ' + (view.saved ? 'saved' : 'preview'), view.saved ? '已写入存档' : view.estimated ? '估算 · 角色卡未回传' : '独立模式 · 预览不存档'));
    const rows = new Map([...el.querySelectorAll('.settle-mon')].map(r => [r.dataset.slot, r]));
    const extra = [];
    xs.forEach((x, k) => {
      const row = rows.get(String(x.slot));
      if (!row) { extra.push(x); return; }
      const ev = evs.find(e => String(e.slot) === String(x.slot));
      settleGainRow(row, x, ev, animate, 250 + k * 140);
    });
    // 有努力值但没有经验记录（满级）的成员
    for (const e of evs) if (!xs.some(x => String(x.slot) === String(e.slot))) { const row = rows.get(String(e.slot)); if (row) settleGainRow(row, null, e, animate, 250); }
    // 未上场但在队伍里的伙伴（角色卡模式：队伍全员获得经验）
    el.querySelector('.settle-bench')?.remove();
    if (extra.length) {
      const bench = mk('div', 'settle-bench'); bench.append(mk('span', 'settle-foes-label', '队伍其他成员'));
      for (const x of extra) {
        const ev = evs.find(e => String(e.slot) === String(x.slot));
        const chip = mk('span', 'settle-bench-chip' + (x.to > x.from ? ' up' : ''));
        chip.append(mk('b', '', x.name), mk('span', '', ` +${x.exp} EXP`));
        if (x.to > x.from) chip.append(mk('em', '', ` Lv.${x.from}→${x.to}`));
        if (ev) chip.append(mk('small', '', ' ' + ev.changes.map(c => `${REWARD_STAT_ZH[c.stat]}+${c.gain}`).join(' ')));
        bench.append(chip);
      }
      el.querySelector('.settle-team').after(bench);
    }
    if (view.warnings?.length) { const w = mk('p', 'settle-rw-warn', view.warnings.join(' ')); head.after(w); }
  }
  function settleCount(node, to, ms, fmt = v => String(v)) {
    const start = performance.now(), n = Math.max(0, Math.round(to));
    const tick = t => { const k = Math.min(1, (t - start) / ms), e = 1 - Math.pow(1 - k, 3); node.textContent = fmt(Math.round(n * e)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  function settleGainRow(row, x, ev, animate, delay) {
    const box = row.querySelector('.settle-gain'); if (!box) return;
    box.hidden = false; box.textContent = '';
    const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    const lvEl = row.querySelector('.settle-lv');
    if (x) {
      const line = mk('div', 'settle-exp');
      const label = mk('span', 'settle-exp-label', 'EXP');
      const bar = mk('div', 'settle-exp-bar'); const fill = mk('i'); bar.append(fill);
      const gain = mk('b', 'settle-exp-gain', '+0');
      line.append(label, bar, gain); box.append(line);
      const sub = mk('div', 'settle-exp-sub'); box.append(sub);
      const t = x.thresholds || [], from = levelProgress(x.expFrom, t), to = levelProgress(x.expTo, t);
      const setPos = pos => {
        const lvNow = x.from + Math.min(Math.floor(pos + 1e-9), x.to - x.from);
        const frac = lvNow >= 100 ? 1 : pos - (lvNow - x.from);
        fill.style.width = `${(Math.max(0, Math.min(1, frac)) * 100).toFixed(1)}%`;
        if (lvEl && lvEl.dataset.lv !== String(lvNow)) {
          const first = lvEl.dataset.lv == null; lvEl.dataset.lv = String(lvNow); lvEl.textContent = `Lv.${lvNow}`;
          if (!first && lvNow > x.from) settleLevelUp(row, lvNow);
        }
      };
      const finish = () => {
        setPos(to); gain.textContent = `+${Number(x.exp).toLocaleString()}`;
        const next = x.to < 100 && t[x.to - x.from + 1] != null ? t[x.to - x.from + 1] - x.expTo : 0;
        sub.textContent = x.to >= 100 ? '已达最高等级' : `下一级还需 ${Math.max(0, next).toLocaleString()} 经验${x.entered ? '' : ' · 未出场 50%'}`;
        if (x.to > x.from) { const tag = mk('span', 'lvup-tag', `Lv.${x.from}→${x.to}`); sub.prepend(tag); }
        const extras = [];
        if (x.to > x.from && x.statsFrom && x.statsTo) {
          const st = mk('div', 'settle-lvup-stats');
          st.append(mk('span', 'settle-lvup-tag', `Lv.${x.from}→${x.to}`));
          for (const k of REWARD_STATS) { const d = (x.statsTo[k] || 0) - (x.statsFrom[k] || 0); if (!d) continue; const c = mk('span', 'settle-stat-up s-' + k); c.append(mk('small', '', REWARD_STAT_ZH[k]), mk('b', '', `${x.statsTo[k]}`), mk('em', '', `+${d}`)); st.append(c); }
          extras.push(st);
        }
        const notes = [...(x.evolutions || []).map(n => `进化为 ${n}！`), ...(x.learned || []).map(n => `学会了 ${n}`), ...(x.pending || []).map(n => `想学 ${n}（请在角色卡中处理）`)];
        if (notes.length) { const n = mk('div', 'settle-gain-notes'); notes.forEach(s => n.append(mk('span', '', s))); extras.push(n); }
        extras.forEach((n, k) => { box.append(n); if (animate) n.style.animationDelay = `${k * 120}ms`; });
        if (ev) settleEvChips(box, ev, animate);
      };
      lvEl && delete lvEl.dataset.lv; setPos(from);
      if (!animate) { finish(); return; }
      const levels = Math.max(0, to - from), ms = 900 + 650 * Math.min(4, Math.floor(to) - Math.floor(from));
      setTimeout(() => {
        row.classList.add('gaining');
        const start = performance.now();
        const tick = now => {
          const k = Math.min(1, (now - start) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          setPos(from + levels * e); gain.textContent = `+${Math.round(x.exp * e).toLocaleString()}`;
          if (k < 1) requestAnimationFrame(tick); else { row.classList.remove('gaining'); finish(); }
        };
        requestAnimationFrame(tick);
      }, delay);
    } else if (ev) settleEvChips(box, ev, animate);
  }
  function settleLevelUp(row, lv) {
    row.classList.remove('lvup'); void row.offsetWidth; row.classList.add('lvup');
    const pop = document.createElement('span'); pop.className = 'settle-lvup-pop'; pop.textContent = 'LEVEL UP!';
    row.appendChild(pop); setTimeout(() => pop.remove(), 1500);
  }
  function settleEvChips(box, ev, animate) {
    const wrap = document.createElement('div'); wrap.className = 'settle-ev';
    const lab = document.createElement('span'); lab.className = 'settle-ev-label'; lab.textContent = '努力值'; wrap.append(lab);
    ev.changes.forEach((c, k) => {
      const chip = document.createElement('span'); chip.className = 'settle-ev-chip s-' + c.stat; if (animate) chip.style.animationDelay = `${120 + k * 110}ms`;
      chip.textContent = `${REWARD_STAT_ZH[c.stat]} +${c.gain}`; chip.title = `${REWARD_STAT_ZH[c.stat]} 努力值 ${c.total}/252`; wrap.append(chip);
    });
    const tot = document.createElement('span'); tot.className = 'settle-ev-total'; tot.textContent = `${ev.total}/510`; tot.title = '努力值合计'; wrap.append(tot);
    if (!animate) wrap.classList.add('still');
    box.append(wrap);
  }
  function maybeShowSettlement() {
    if (!battle || battle.winner === null || animating || battle._settleShown || window.PKMPreview) return;
    if (battle.outcome === 'escaped') return;
    battle._settleShown = true; const ref = battle;
    setTimeout(() => { if (battle === ref) showSettlement(ref); }, 650);
  }
  function showSettlement(b) {
    $('battle-settle')?.remove();
    const host = document.querySelector('.battle-screen'); if (!host) return;
    let sum; try { sum = summarizeBattle(b); } catch (e) { console.warn('[settle]', e); sum = null; }
    const captured = b.outcome === 'captured', draw = b.outcome === 'draw' || b.winner === -1, win = !draw && (captured || b.winner === 0);
    const kind = captured ? 'capture' : draw ? 'draw' : win ? 'victory' : 'defeat';
    const isWild = b.encounterType === 'wild', foe = b.cur(1) || b.teams[1][0];
    const prof = b.aiProfile || {}, foeName = isWild ? `野生的${displayPokemonName(foe)}` : String(prof.opponent && prof.opponent !== '对手' ? prof.opponent : ($('e-side-label')?.textContent || '对手'));
    const tierTag = !isWild && prof.label ? prof.label : '';
    const el = document.createElement('div'); el.id = 'battle-settle'; el.className = `settle settle-${kind}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '战斗结算');
    const kicker = {victory: 'VICTORY', defeat: 'DEFEAT', draw: 'DRAW', capture: 'GOTCHA!'}[kind];
    const title = {victory: '胜利！', defeat: '败北……', draw: '平局', capture: '收服成功！'}[kind];
    const sub = captured ? `${displayPokemonName(foe)} 成为了新的伙伴` : draw ? '双方同时倒下，请人工裁定' : win ? `击败了 ${foeName}` : `输给了 ${foeName}`;
    const grade = kind === 'victory' && sum ? battleGrade(sum) : null;
    const elapsed = b._startedAt ? Math.max(0, Math.round((Date.now() - b._startedAt) / 1000)) : 0;
    const mmss = elapsed ? `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}` : '—';
    el.innerHTML = `<div class="settle-backdrop"></div><div class="settle-rays" aria-hidden="true"></div><div class="settle-confetti" aria-hidden="true">${'<i></i>'.repeat(kind === 'victory' || kind === 'capture' ? 28 : 0)}</div>
      <div class="settle-stage">
        <header class="settle-hero"><span class="settle-kicker">${kicker}</span><h2 class="settle-title">${title}</h2><p class="settle-sub"></p></header>
        <section class="settle-card">
          <div class="settle-top">
            ${grade ? `<div class="settle-grade grade-${grade.grade}" title="评价分 ${grade.score}：剩余体力 60 + 未倒下 25 + 速度 15"><b>${grade.grade}</b><small>评价</small></div>` : ''}
            <div class="settle-meta"><span class="settle-chip-tag"></span><span>第 <b>${sum ? sum.turns : b.turnCount}</b> 回合结束</span><span>用时 <b>${mmss}</b></span><span>${b.double ? '双打' : '单打'} ${b.teams[0].length}v${b.teams[1].length}</span></div>
          </div>
          <div class="settle-stats"></div>
          <div class="settle-rewards-head" hidden></div>
          <div class="settle-team"></div>
          <div class="settle-foes"><span class="settle-foes-label">${captured ? '新伙伴' : win ? '击败的对手' : '对手队伍'}</span><div class="settle-foes-row"></div></div>
          <p class="settle-note"></p>
          <div class="settle-actions"></div>
        </section>
      </div>`;
    el.querySelector('.settle-sub').textContent = sub;
    el.querySelectorAll('.settle-confetti i').forEach((c, k) => { const r = Math.random; c.style.cssText = `--x:${(r() * 100).toFixed(1)}%;--delay:${(r() * 1.6).toFixed(2)}s;--dur:${(2.6 + r() * 2.2).toFixed(2)}s;--rot:${Math.round(r() * 720 - 360)}deg;--c:${['#ffd166','#ff6b9a','#5ee7df','#a78bfa','#fff3b0','#7ae582'][k % 6]};--w:${6 + Math.round(r() * 6)}px`; });
    el.querySelector('.settle-chip-tag').textContent = [typeLabel || (isWild ? '野生遭遇' : '训练家对战'), tierTag].filter(Boolean).join(' · ');
    // 统计卡片
    const stats = el.querySelector('.settle-stats');
    const S = sum?.side?.[0], T = sum?.side?.[1];
    const chips = [['击倒', sum ? sum.fainted[1] : 0, '只'], ['造成伤害', S?.dealt || 0, ''], ['会心一击', S?.crits || 0, '次'], ['效果绝佳', S?.se || 0, '次'], ['承受伤害', T ? (sum.side[0].taken) : 0, '']];
    for (const [k, v, unit] of chips) {
      const c = document.createElement('div'); c.className = 'settle-stat';
      const n = document.createElement('b'); n.textContent = '0'; const u = document.createElement('small'); u.textContent = unit;
      const l = document.createElement('span'); l.textContent = k; const row = document.createElement('div'); row.append(n, u);
      c.append(row, l); stats.appendChild(c); setTimeout(() => countUp(n, sum?.exact || k === '击倒' ? v : 0), 700);
      if (!sum?.exact && k !== '击倒') n.textContent = '—';
    }
    // 我方队伍
    const team = el.querySelector('.settle-team');
    b.teams[0].forEach((p, i) => {
      const m = sum?.mons?.[0]?.[i] || {}, ratio = p.maxHp ? Math.max(0, p.hp) / p.maxHp : 0, down = p.fainted || p.hp <= 0;
      const row = document.createElement('div'); row.className = 'settle-mon' + (down ? ' down' : '') + (sum?.mvp === i && win ? ' mvp' : ''); row.dataset.slot = String(p.hostSlot ?? i);
      row.style.setProperty('--d', `${900 + i * 90}ms`);
      const info = document.createElement('div'); info.className = 'settle-mon-info';
      const nm = document.createElement('strong'); nm.textContent = displayPokemonName(p);
      const lv = document.createElement('small'); lv.className = 'settle-lv'; lv.textContent = `Lv.${p.level}`;
      const head = document.createElement('div'); head.className = 'settle-mon-head'; head.append(nm, lv);
      if (sum?.mvp === i && win) { const crown = document.createElement('em'); crown.className = 'settle-mvp'; crown.textContent = 'MVP'; head.appendChild(crown); }
      const bar = document.createElement('div'); bar.className = 'settle-hp'; const fill = document.createElement('i'); fill.className = ratio <= .2 ? 'crit' : ratio <= .5 ? 'low' : ''; fill.style.setProperty('--w', `${(ratio * 100).toFixed(1)}%`); bar.appendChild(fill);
      const line = document.createElement('div'); line.className = 'settle-mon-line';
      line.textContent = down ? '失去战斗能力' : `体力 ${Math.max(0, p.hp)}/${p.maxHp}`;
      info.append(head, bar, line);
      const nums = document.createElement('div'); nums.className = 'settle-mon-nums';
      nums.innerHTML = `<span><b></b><small>击倒</small></span><span><b></b><small>伤害</small></span>`;
      const bs = nums.querySelectorAll('b'); bs[0].textContent = String(m.kos || 0); bs[1].textContent = sum?.exact ? String(m.dealt || 0) : '—';
      const gainBox = document.createElement('div'); gainBox.className = 'settle-gain'; gainBox.hidden = true;
      row.append(settleSprite(p), info, nums, gainBox); team.appendChild(row);
    });
    // 对手
    const foes = el.querySelector('.settle-foes-row');
    b.teams[1].forEach(p => { const down = p.fainted || p.hp <= 0; const f = document.createElement('span'); f.className = 'settle-foe' + (down ? ' down' : ''); f.title = `${displayPokemonName(p)} Lv.${p.level}${down ? ' · 已倒下' : ''}`; f.appendChild(settleSprite(p)); foes.appendChild(f); });
    if (captured) { el.querySelector('.settle-foes').classList.add('caught'); const tag = document.createElement('b'); tag.className = 'settle-caught-name'; tag.textContent = `${displayPokemonName(foe)} Lv.${foe.level}`; foes.appendChild(tag); }
    // 说明与按钮
    const note = el.querySelector('.settle-note');
    note.textContent = hostMode ? (captured ? '收服结果已回传角色卡。' : '对战结果已回传角色卡，奖金与后续由剧情结算。') + '手机返回／电脑按 Esc 退出后继续。'
      : captured ? `${displayPokemonName(foe)} 已收入仓库${worldStore.error ? '（当前仅临时保存，请导出）' : ''}。` : '';
    note.hidden = !note.textContent;
    const actions = el.querySelector('.settle-actions');
    const btn = (text, cls, fn) => { const x = document.createElement('button'); x.type = 'button'; x.className = cls; x.textContent = text; x.onclick = fn; actions.appendChild(x); return x; };
    if (!hostMode) {
      if (isWild) { btn('下一次野生遭遇', 'settle-primary', () => { closeSettlement(); $('btn-next-wild').click(); }); btn('查看仓库', 'settle-ghost', () => { closeSettlement(); $('btn-end-box').click(); }); }
      else btn(win ? '再来一场' : '再次挑战', 'settle-primary', () => { closeSettlement(); (lastLaunch === 'league' ? $('league-start') : $('btn-start')).click(); });
    }
    btn('查看战场', 'settle-ghost', closeSettlement).focus?.();
    host.appendChild(el);
    wireSettleRewards(el, b, { captured, win, isWild });
    requestAnimationFrame(() => { if (EMBED) return; const r = host.getBoundingClientRect(); if (r.top < -40 || r.top > innerHeight * 0.35) host.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    requestAnimationFrame(() => el.classList.add('open'));
    const endRow = document.querySelector('#command-end > div');
    if (endRow && !$('btn-settle-reopen')) { const r = document.createElement('button'); r.type = 'button'; r.id = 'btn-settle-reopen'; r.textContent = '查看结算'; r.onclick = () => { if (battle && battle.winner !== null && battle.outcome !== 'escaped') showSettlement(battle); }; endRow.prepend(r); }
  }
  const BATTLE_ITEM_NAMES={xattack:'力量强化',xdefense:'防御强化',xspatk:'特攻强化',xspdef:'特防强化',xspeed:'速度强化',xaccuracy:'命中强化',guardspec:'能力防守',direhit:'击中要害',pokemondoll:'宝可梦玩偶'};
  const BATTLE_ITEM_DESC={xattack:'我方当前宝可梦攻击提高 2 级',xdefense:'我方当前宝可梦防御提高 2 级',xspatk:'我方当前宝可梦特攻提高 2 级',xspdef:'我方当前宝可梦特防提高 2 级',xspeed:'我方当前宝可梦速度提高 2 级',xaccuracy:'我方当前宝可梦命中提高 2 级',guardspec:'防止我方能力被对手降低，持续 5 回合',direhit:'提高击中要害率，持续至离场',pokemondoll:'立即从野生战斗中逃走'};
  function renderBattleItems(){
    const root=$('battle-item-list');if(!root||!battle)return;root.replaceChildren();
    const ids=Object.keys(BATTLE_ITEM_NAMES).filter(id=>(battle.itemStock?.[id]||0)>0);
    const otherItem=battle.double&&doubleActions.some((a,i)=>i!==doubleActionSlot&&a?.kind==='item');
    for(const id of ids){const b=document.createElement('button');b.type='button';b.className='ball-choice';b.title=otherItem?'同一训练家每回合最多使用一次背包道具。':'';b.disabled=otherItem||animating||battle.winner!==null||battle.pendingSwitch!==null||!!battle.actionReason(battle.cur(0,battle.double?doubleActionSlot:0),{kind:'item'})||(id==='pokemondoll'&&battle.encounterType!=='wild');b.innerHTML=`<strong>${BATTLE_ITEM_NAMES[id]} ×${battle.itemStock[id]}</strong><small>${BATTLE_ITEM_DESC[id]}${id==='pokemondoll'&&battle.encounterType!=='wild'?' · 仅限野生战斗':''}</small>`;b.onclick=()=>chooseBattleAction({kind:'item',id});root.appendChild(b);}
    if(!ids.length){const p=document.createElement('p');p.className='capture-hint';p.textContent='背包里没有可在战斗中使用的道具。';root.appendChild(p);}
  }
  function renderBalls() {
    const root = $('ball-list'); root.replaceChildren();
    const reason = worldStore.blocked ? worldStore.error : worldStore.state.box.length >= 1000 ? '仓库已满，暂不能继续捕获。' : battle.captureReason();
    $('capture-hint').textContent = reason || '原型规则：体力越低越容易捕获，异常状态也有加成。投球失败会消耗本回合。';
    for (const ball of Object.values(PKMCapture.BALLS)) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'ball-choice'; button.dataset.ball = ball.id;
      const mark = document.createElement('span'); mark.className = 'mini-ball ball-' + ball.id; mark.setAttribute('aria-hidden','true');
      const body = document.createElement('span');
      const title = document.createElement('strong'); title.textContent = ball.name;
      const desc = document.createElement('small'); desc.textContent = ball.description;
      const stock = document.createElement('b'); stock.textContent = `×${battle.ballStock[ball.id] || 0}`;
      const odds = document.createElement('em'); odds.textContent = reason ? '不可捕获' : `约 ${Math.round(PKMCapture.chance(battle.cur(1),ball.id,{...(battle.captureContext||{}),moveCount:battle.moveCount||0})*100)}% · 投出`;
      body.append(title,desc); button.append(mark,body,stock,odds);
      button.disabled = animating || !!reason || !!battle.captureReason(ball.id);
      button.title = reason || battle.captureReason(ball.id) || '确认使用一枚' + ball.name;
      button.onclick = () => captureAction(ball.id);
      root.appendChild(button);
    }
  }
  function unlockAfterAnimations(before, action, logStart, events) {
    const ref = battle;
    if (events && theaterState) {
      const done = () => {
        theaterState = null;
        if (battle !== ref) return;
        animating = false; commandMessage = ''; menuView = viewAfterAction(action); after();
      };
      getTheater().play(events).catch(err => console.warn('[ps-theater]', err)).finally(done);
      return;
    }
    theaterState = null;
    const duration = playTurnAnimations(before, action, logStart) || 1400;
    setTimeout(() => {
      if (battle !== ref) return;
      animating = false; commandMessage = ''; menuView = viewAfterAction(action); after();
    }, duration);
  }
  async function captureAction(ball) {
    if (!battle || animating || worldStore.blocked || worldStore.state.box.length >= 1000) return;
    battle.ballStock = { ...worldStore.state.balls };
    const reason = battle.captureReason(ball);
    if (reason) { commandMessage = reason; render(); return; }
    const ref = battle, before = snapshotBattle(), logStart = battle.log.length;
    const img = $('e-sprite').querySelector(':scope > img'), player = $('p-sprite').querySelector(':scope > img');
    animating = true; commandMessage = '正在投出精灵球…'; renderCommands();
    await browserAI.prepare(ref); // Does not receive the ball or player command.
    if (battle !== ref) return;
    battle.turn({ kind: 'capture', ball });
    const attempt = battle.lastCapture;
    if (!attempt?.allowed) { animating = false; commandMessage = attempt?.reason || '暂时无法投球。'; render(); return; }
    const record = attempt.success ? { id: `${encounterId}:${battle.turnCount}`, caughtAt: new Date().toISOString(), ball,
      spec: battle.capture.spec, hpAtCapture: battle.capture.hpAtCapture, statusAtCapture: battle.capture.statusAtCapture } : null;
    // Commit before the async animation: reload/double-click cannot repeat the reward.
    worldStore.recordAttempt(battle.ballStock, record);
    // 捕获结果已经确定，先通知宿主结算，再播放演出；避免玩家提前返回时丢失收服。
    if (attempt.success) announceResult();
    for (const id of Object.keys(PKMCapture.BALLS)) {
      const count = document.querySelector(`[data-ball="${id}"] > b`);
      if (count) count.textContent = `×${battle.ballStock[id]}`;
    }
    try {
      if (img?.naturalWidth && player?.naturalWidth) {
        const r = img.getBoundingClientRect();
        const point = PKMSpriteAnchor.project({ rect:r, width:img.clientWidth, height:img.clientHeight,
          naturalWidth:img.naturalWidth, naturalHeight:img.naturalHeight,
          anchor:SPRITE_BODY[img.currentSrc || img.src], flip:parseFloat(getComputedStyle(img).getPropertyValue('--flip'))<0 });
        await PKMCaptureFX.play({ arena:document.querySelector('.arena'), player, target:img, point:point || {x:r.left+r.width/2,y:r.top+r.height/2}, attempt,
          name:displayPokemonName(ref.cur(1)), onPhase:text=>{ commandMessage=text; $('command-status').textContent=text; } });
      } else await waitMs(600);
    } catch (error) { console.warn('[PKM] capture animation fallback', error); }
    if (battle !== ref) return;
    selectedMechanic = null;
    renderCollection();
    if (attempt.success) {
      animating = false; commandMessage = worldStore.error || ''; menuView = 'end'; after();
    } else {
      commandMessage = '没有抓住，野生宝可梦开始行动。'; menuView = 'balls'; after();
      unlockAfterAnimations(before, { kind:'capture' }, logStart);
    }
  }
  function renderCollection() {
    if (!$('collection-list')) return;
    $('box-count').textContent = $('collection-count').textContent = String(worldStore.state.box.length);
    $('bag-summary').textContent = Object.values(PKMCapture.BALLS).map(b=>`${b.name} ×${worldStore.state.balls[b.id]}`).join(' · ');
    $('save-warning').hidden = !worldStore.error; $('save-warning').textContent = worldStore.error;
    const root = $('collection-list'); root.replaceChildren();
    if (!worldStore.state.box.length) {
      const empty = document.createElement('div'); empty.className = 'collection-empty';
      empty.innerHTML = '<span class="mini-ball" aria-hidden="true"></span><h4>第一位新伙伴，等你相遇</h4><p>点击上方“野生遭遇”，在战斗中选择“精灵球”。捕获成功后会出现在这里。</p>';
      root.appendChild(empty); return;
    }
    const team = $('editor-player')?.children.length ? readEditor('player') : [];
    const newest = worldStore.state.box.slice().reverse();
    for (const record of newest.slice(0, collectionLimit)) {
      const card = document.createElement('article'); card.className = 'box-card'; card.dataset.captureId = record.id;
      const art = document.createElement('div'); art.className = 'box-art';
      const image = new Image(); image.alt = zhSpecies(record.spec.species, record.spec.species); image.loading = 'lazy';
      image.src = SPRITES[record.spec.species]?.front || ''; image.onerror = () => { image.remove(); art.textContent = '？'; }; art.appendChild(image);
      const content = document.createElement('div'); content.className='box-info';
      const title = document.createElement('h4'); title.textContent = record.spec.nickname || zhSpecies(record.spec.species,record.spec.species);
      const sub = document.createElement('p'); sub.textContent = `等级 ${record.spec.level} · ${PKMCapture.BALLS[record.ball]?.name || '捕获记录'}`;
      const moves = document.createElement('small'); moves.textContent = record.spec.moves.map(id=>zhMove(id,id)).join(' / ');
      const actions = document.createElement('div'); actions.className='box-actions';
      const select = document.createElement('select'); select.setAttribute('aria-label','选择加入的队伍位置');
      const placeholder = document.createElement('option'); placeholder.value=''; placeholder.textContent='选择队伍位置'; select.appendChild(placeholder);
      for (let i=0;i<Math.min(6,team.length+1);i++) { const o=document.createElement('option'); o.value=String(i); o.textContent=`#${i+1} ${team[i] ? zhSpecies(team[i].species,team[i].species) : '空位'}`; select.appendChild(o); }
      const add = document.createElement('button'); add.type='button'; add.textContent='加入编队'; add.disabled=true;
      select.onchange=()=>{add.disabled=select.value==='';};
      add.onclick=()=>{
        if (animating) { $('collection-message').textContent='请等待当前行动结束再调整编队。'; return; }
        const index=Number(select.value), specs=readEditor('player');
        if (select.value==='' || index<0 || index>5 || index>specs.length) return;
        if (specs[index] && !confirm(`替换编队第${index+1}位的${zhSpecies(specs[index].species,specs[index].species)}？仅下场对战生效，捕获记录仍保留在仓库。`)) return;
        const spec=JSON.parse(JSON.stringify(record.spec)); spec.captureId = record.id;
        spec.ability=PKMBattle._dex[spec.species]?.abilities?.find(a=>normId(a)===normId(spec.ability)) || spec.ability;
        specs[index]=spec; renderEditor('player',specs); $('chk-custom-player').checked=true;
        const saved=saveEditorSpecs(false); showValidate('捕获伙伴已加入编队，下场对战生效。');
        $('collection-message').textContent=saved ? `已把${title.textContent}加入第${index+1}位，下一场开始时使用；仓库保留捕获记录。` : '已修改本页编队，但写入本机失败；请勿关闭页面。';
        renderCollection();
      };
      actions.append(select,add); content.append(title,sub,moves,actions); card.append(art,content); root.appendChild(card);
    }
    if (newest.length>collectionLimit) {const more=document.createElement('button');more.type='button';more.textContent=`加载更多（共${newest.length}只）`;more.onclick=()=>{collectionLimit+=48;renderCollection();};root.appendChild(more);}
  }
  function beginWild() {
    if (animating) return;
    $('sel-enemy').value='wild'; $('chk-custom-enemy').checked=false;
    startBattle(null);
    document.querySelector('.battle-screen').scrollIntoView({ behavior:'smooth',block:'start' });
  }
  function initWorldControls() {
    $('command-fight').onclick=()=>showCommand('fight'); $('command-switch').onclick=()=>showCommand('switch');
    $('command-balls').onclick=()=>showCommand('balls'); $('command-items').onclick=()=>showCommand('items'); $('command-back').onclick=()=>showCommand('home');
    for(const id of ['btn-box','btn-end-box']) $(id).onclick=openCollection;
    for(const id of ['btn-wild','btn-next-wild']) $(id).onclick=beginWild;
    $('btn-supply').onclick=()=>{
      if(animating || worldStore.blocked) return;
      if(!confirm('领取原型测试补给？球袋补至精灵球20、超级球10、高级球5，仓库不会清空。'))return;
      worldStore.supply(); if(battle)battle.ballStock={...worldStore.state.balls}; renderCollection(); if(battle)render();
    };
    $('btn-export-save').onclick=()=>{
      let text=JSON.stringify(worldStore.state,null,2);
      if(worldStore.blocked){try{text=worldStore.storage.getItem(PKMWorldSave.KEY)||text;}catch(_) {}}
      const blob=new Blob([text],{type:'application/json;charset=utf-8'}), url=URL.createObjectURL(blob), link=document.createElement('a');
      link.href=url;link.download=worldStore.blocked?'pokemon-world-原始存档备份.json':'pokemon-world-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
    $('btn-import-save').onclick=()=>{if(!animating)$('file-import-save').click();};
    $('file-import-save').onchange=async()=>{
      const file=$('file-import-save').files[0];$('file-import-save').value='';if(!file)return;
      try {
        if(file.size>3*1024*1024)throw new Error('存档文件过大。');
        const imported=PKMWorldSave.validate(JSON.parse(await file.text()));
        for(const record of imported.box)if(!PKMBattle._dex[record.spec.species] || record.spec.moves.some(id=>!PKMBattle._moves[id]))throw new Error('存档包含当前版本不认识的物种或招式。');
        if(animating)throw new Error('请等当前行动结束后再导入。');
        if(!confirm(`导入将替换当前球袋和仓库（${imported.box.length}只）。不会替换编辑队伍。确定继续？`))return;
        worldStore.import(imported);if(battle)battle.ballStock={...worldStore.state.balls};renderCollection();if(battle)render();
        $('collection-message').textContent=worldStore.error || '存档已导入。';
      }catch(e){$('collection-message').textContent='导入失败：'+e.message;}
    };
    renderCollection();
  }

  // v0.9.2: 战斗机制不再是招式栏里的按钮，而是挂在我方血条框左侧的"道具"——
  // 超级进化石 / Ｚ晶石 / 极巨腕带 / 太晶珠。点一下装备（本回合出招时发动），再点一次取消。
  // v0.9.3: 道具图标优先用 Pokémon Showdown 的 itemicons-sheet（与精灵图同一 CDN）；预加载失败则退回矢量图。
  let psItemSheet = 'pending';
  function preloadItemSheet() {
    if (!globalThis.PKMMechanicItems || psItemSheet !== 'pending' || typeof Image === 'undefined') return;
    const img = new Image();
    img.onload = () => { psItemSheet = 'ok'; };
    img.onerror = () => { psItemSheet = 'error'; if (battle) render(); };
    img.src = PKMMechanicItems.PS_SHEET.url;
  }
  function mechanicArt(st) {
    const icon = st.icon;
    if (icon && icon.kind === 'sheet' && psItemSheet !== 'error') {
      return `<span class="ps-item-icon" style="--ix:${icon.x};--iy:${icon.y}" data-item="${PKMMechanicItems.esc(icon.item || '')}"></span>`;
    }
    if (icon && icon.kind === 'pixel') return icon.svg;
    return st.svg;
  }
  function mechanicState(me, slot = battle?.double ? doubleActionSlot : 0) {
    if (!battle || !me || me.fainted || !me.mechanic || !globalThis.PKMMechanicItems) return null;
    const rawInfo = PKMMechanicItems.describe(me, PKMBattle._dex);
    if (!rawInfo) return null;
    const info={...rawInfo,name:me.mechanic==='z'?(OFFICIAL_NAMES.name('items',PKMMechanics.zCrystalForType(me.zType))||'Ｚ招式'):me.mechanic==='mega'?(OFFICIAL_NAMES.name('items',me.item)||'超级进化'):rawInfo.name};
    const kind = me.mechanic;
    const spentFlag = !!battle.mechanicUsed[0][kind] || (kind === 'mega' && me.isMega) || (kind === 'tera' && me.terastallized);
    const active = !battle.double || slot === doubleActionSlot;
    const queued = battle.double && doubleActions[slot]?.mechanic === kind;
    const reserved = battle.double && doubleActions.some((a, i) => i !== slot && a?.mechanic === kind);
    let state, label = info.name, title;
    if (kind === 'dynamax' && me.dynamaxed) {
      state = 'in-effect'; label = `${info.short}中`; title = `${info.short}进行中。`;
    } else if (spentFlag) {
      state = 'spent'; label = '已发动'; title = `${info.name}本场战斗已经使用过了。`;
    } else if (battle.mechanicReason?.(me, kind)) {
      state = 'waiting'; title = battle.mechanicReason(me, kind);
    } else if (kind === 'z' && !me.moves.some(m => m.type === me.zType)) {
      state = 'waiting'; title = `需要有「${zhType(me.zType)}」属性的招式才能使用${info.name}。`;
    } else if (reserved) {
      state = 'reserved'; label = '另一只已选'; title = `另一只宝可梦已预定${info.short}；每队每场只能使用一次。`;
    } else if (active && selectedMechanic === kind) {
      state = 'armed'; label = `✓ ${info.short}`; title = `已选${info.name}：选择招式后发动${info.short}；再点一次取消。`;
    } else if (queued) {
      state = 'queued'; label = '已选'; title = `该出战位已选择${info.short}；点击可重新选择行动。`;
    } else {
      state = 'ready'; title = `${info.name}：点击后选择招式，本回合发动${info.short}。`;
    }
    return { ...info, state, label, title };
  }
  function renderMechanicItem(me, over, slot = 0) {
    const root = $(slot === 0 ? 'mechanics' : 'mechanics-slot-2');
    if (!root) return;
    root.replaceChildren();
    // In singles only slot 0 is active. Rendering the hidden empty second
    // slot must not clear the special mechanic the player just selected.
    const active = battle.double ? slot === doubleActionSlot : slot === 0;
    const st = mechanicState(me, slot);
    if (!st) { if (active && selectedMechanic) selectedMechanic = null; return; }
    if (active && !['armed','ready','queued'].includes(st.state)) selectedMechanic = null;
    const b = document.createElement('button');
    b.type = 'button'; b.className = `mechanic-item kind-${st.kind}`;
    b.dataset.kind = st.kind; b.dataset.state = st.state; b.dataset.slot = String(slot);
    b.disabled = over || animating || battle.pendingSwitch !== null || !['ready','armed','queued'].includes(st.state);
    b.title = st.title; b.setAttribute('aria-label', `${battle.double ? (slot + 1) + '号位 ' : ''}${st.name}（${st.label}）`);
    b.setAttribute('aria-pressed', String(st.state === 'armed' || st.state === 'queued'));
    b.innerHTML = `<span class="mechanic-art">${mechanicArt(st)}</span><span class="mechanic-label">${PKMMechanicItems.esc(st.label)}</span>`;
    b.onclick = () => {
      if (!battle || animating || battle.winner !== null || battle.pendingSwitch !== null) return;
      const changedSlot = battle.double && doubleActionSlot !== slot;
      if (changedSlot) { doubleActionSlot = slot; pendingDoubleTarget = null; selectedMechanic = null; }
      if (battle.double && doubleActions[slot]) doubleActions[slot] = null;
      selectedMechanic = !changedSlot && selectedMechanic === st.kind ? null : st.kind;
      if (selectedMechanic && menuView !== 'fight') menuView = 'fight';
      render();
    };
    root.appendChild(b);
  }
  function renderFighters() {
    if (!battle) return;
    const fill = (fighter, p, side, slot) => {
      const info = fighter?.querySelector('.fighter-info');
      if (!fighter || !p || p.fainted) { if (fighter) fighter.hidden = true; return; }
      fighter.hidden = false;
      const visible=appearancePokemon(p), hiddenInfo=!!p.illusion;
      const name = info.querySelector('.name'), sub = info.querySelector('.sub');
      const hp = info.querySelector('.hpfill'), hpText = info.querySelector('.hptext');
      name.textContent = displayPokemonName(p) + (p.status ? `（${PKMBattle.STATUS_NAMES[p.status] || p.status}）` : '');
      // Keep the sex visible in both single and doubles (where .sub is hidden).
      // An unknown value is not the same as a genderless Pokémon.
      const genderBadge = info.querySelector('.battle-gender'), gender = window.PKMGender?.normalize(visible.gender);
      const genderLabel = window.PKMGender?.label(visible.gender) || '性别未记录';
      if (genderBadge) {
        genderBadge.textContent = gender === 'M' ? '♂' : gender === 'F' ? '♀' : genderLabel;
        genderBadge.dataset.gender = gender || 'unknown'; genderBadge.title = genderLabel;
        genderBadge.setAttribute('aria-label', genderLabel);
      }
      const ab = PKMMechanics.abilityInfo(p.ability), it = p.item ? PKMMechanics.itemInfo(p.item) : null;
      const badges = [];
      if (p.captured) badges.push('已收服'); if (p.isMega) badges.push('超级进化');
      if (p.terastallized) badges.push(`太晶·${zhType(p.teraType)}`);
      if (p.dynamaxed) badges.push(`${p.dynamaxForm === 'gmax' ? '超极巨' : '极巨'}·${p.dynamaxTurns}回合`);
      const speciesText = visible.hasNickname ? ` · ${zhSpecies(visible.speciesId, visible.speciesName)}` : '';
      const abilityText = hiddenInfo ? '未公开' : zhAbility(p.ability), shownTypes=visible.types.map(zhType).join('/');
      sub.textContent = `等级 ${p.level} · ${shownTypes} · 特性 ${abilityText}${speciesText}${badges.length ? ' · ' + badges.join(' · ') : ''}${p.choiceLockedMove ? ' · 锁定中' : ''}`;
      sub.title = `等级 ${p.level} · ${shownTypes} · ${zhSpecies(visible.speciesId, visible.speciesName)} · 特性 ${abilityText}${!hiddenInfo&&it ? ' · 道具 ' + displayItemName(it) : ''}`;
      const ratio = p.hp / p.maxHp; hp.style.width = (ratio * 100).toFixed(1) + '%'; hp.className = hpClass(ratio);
      hpText.textContent = `体力 ${p.hp} / ${p.maxHp}`;
      const sprite = fighter.querySelector('[data-role="sprite"]');
      setSprite(sprite, p, side === 0);
      sprite.classList.toggle('is-captured', side === 1 && battle.outcome === 'captured');
    };
    const view = theaterState ? theaterState.mons : null;
    for (const side of [0, 1]) for (let slot = 0; slot < 2; slot++) fill(fighterEl(side, slot), view ? view[side][slot] : battle.cur(side, slot), side, slot);
    const teamRow = (side, el) => {
      el.innerHTML = '';
      const team = theaterState ? theaterState.teams[side] : battle.teams[side];
      const activeSlots = theaterState ? theaterState.activeSlots[side] : battle.activeSlots[side];
      team.forEach((p, i) => {
        const s = document.createElement('span');
        s.className = 'pip' + (activeSlots.includes(i) ? ' active' : '') + (p.fainted ? ' fainted' : '');
        s.title = `${displayPokemonName(p)}，体力 ${p.hp}/${p.maxHp}`; s.setAttribute('aria-label', s.title); el.appendChild(s);
      });
    };
    teamRow(0, $('p-team')); teamRow(1, $('e-team'));
  }
  function renderLog() {
    const log = $('log');
    if (!log || !battle) return;
    const logWasAtBottom = log.scrollHeight - log.clientHeight - log.scrollTop <= 28;
    const logScrollTop = log.scrollTop;
    log.textContent = (theaterState ? battle.log.slice(0, theaterState.logLimit) : battle.log).map(translateText).join('\n');
    if (logWasAtBottom) log.scrollTop = log.scrollHeight;
    else log.scrollTop = Math.min(logScrollTop, Math.max(0, log.scrollHeight - log.clientHeight));
  }
  function render() {
    if (!battle) return;
    if (battle.double && (!battle.cur(0, doubleActionSlot) || battle.cur(0, doubleActionSlot).fainted || battle.skipAction?.(battle.cur(0, doubleActionSlot)))) {
      const nextSlot = [0, 1].find(slot => battle.cur(0, slot) && !battle.cur(0, slot).fainted && !battle.skipAction?.(battle.cur(0, slot)));
      if (nextSlot !== undefined) doubleActionSlot = nextSlot;
    }
    const activePlayer = battle.cur(0, battle.double ? doubleActionSlot : 0) || battle.cur(0);
    const me = activePlayer, foe = battle.cur(1);
    const arena = document.querySelector('.arena');
    arena.classList.toggle('is-doubles', !!battle.double);
    renderFighters();
    PKMFieldFX.sync(document.querySelector('.arena'), battle);
    const fieldParts = [];
    const weatherNames = { sun: '☀️ 大晴天', rain: '🌧️ 下雨', sand: '🌪️ 沙暴', snow: '❄️ 下雪', hail: '🧊 冰雹', harshsun: '☀️ 大日照', heavyrain: '🌧️ 大雨', strongwinds: '🌬️ 乱流' };
    const terrainNames = { electric: '⚡ 电气场地', grassy: '🌿 青草场地', misty: '🌫️ 薄雾场地', psychic: '🔮 精神场地' };
    const weatherKey = PKMFieldFX.normalize('weather',battle.weatherId || battle.weather);
    if (weatherKey) fieldParts.push(weatherNames[weatherKey] + (battle.weatherTurns ? `（${battle.weatherTurns}）` : '') + (battle.weatherSuppressed ? '（效果被抑制）' : ''));
    if (battle.field.terrain) fieldParts.push(terrainNames[battle.field.terrain] + (battle.field.terrainTurns ? `（${battle.field.terrainTurns}）` : ''));
    if (battle.field.trickRoom > 0) fieldParts.push(`🌀 戏法空间（${battle.field.trickRoom}）`);
    if (battle.field.gravity > 0) fieldParts.push(`重力（${battle.field.gravity}）`);
    if (battle.field.magicRoom > 0) fieldParts.push(`魔法空间（${battle.field.magicRoom}）`);
    if (battle.field.wonderRoom > 0) fieldParts.push(`奇妙空间（${battle.field.wonderRoom}）`);
    const sideText = (sc, label) => {
      const a = [];
      if (sc.stealthrock) a.push('隐形岩'); if (sc.spikes) a.push(`撒菱×${sc.spikes}`); if (sc.toxicspikes) a.push(`毒菱×${sc.toxicspikes}`); if (sc.stickyweb) a.push('黏黏网');
      if (sc.reflect) a.push(`反射壁${sc.reflect}`); if (sc.lightscreen) a.push(`光墙${sc.lightscreen}`); if (sc.auroraveil) a.push(`极光幕${sc.auroraveil}`); if (sc.tailwind) a.push(`顺风${sc.tailwind}`);
      if (a.length) fieldParts.push(label + '：' + a.join('、'));
    };
    sideText(battle.field.sides[0], '我方'); sideText(battle.field.sides[1], '敌方');
    $('field-state').textContent = '战场：' + (fieldParts.length ? fieldParts.join(' · ') : '无特殊效果');

    renderLog();

    const over = battle.winner !== null;
    if (battle.pendingSwitch !== null) selectedMechanic = null;
    renderMechanicItem(battle.cur(0, 0), over, 0);
    renderMechanicItem(battle.double ? battle.cur(0, 1) : null, over, 1);

    const moves = $('moves');
    moves.innerHTML = '';
    const foeNow = battle.cur(1, 0);
    const actionLock = battle.pendingSwitch === null ? battle.lockInfo(me) : null;
    me.moves.forEach((m, i) => {
      const shown = (PKMBattle.prepareMove || (( _u, _t, x) => x))(me, foeNow, PKMBattle.transformMove(me, m, selectedMechanic));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `move-btn type-${String(shown.type || '').toLowerCase()}`;
      const forcedMatch = actionLock?.id === m.id;
      b.disabled = over || animating || battle.pendingSwitch !== null || (!!actionLock && !forcedMatch) || (!actionLock && !!battle.moveReason(me, i, selectedMechanic));
      b.innerHTML = `${displayMoveName(shown, m)}<small>${zhType(shown.type)} · ${zhCat(shown.category)}${shown.basePower ? ' · 威力 ' + PKMBattle.effectiveBasePower(me, foeNow, shown) : ''}${forcedMatch ? ' · 连续行动' : ''} · 招式点数 ${m.ppLeft}/${m.pp}</small>`;
      const mech = selectedMechanic;
      const useIt = () => chooseBattleAction({ kind: 'move', index: i, mechanic: mech });
      b.onclick = () => { if (Date.now() < suppressMoveClickUntil) return; useIt(); };
      // v1.3.5：长按招式 / 点 ⓘ 查看详细说明
      const ctxFn = () => ({ move: shown, base: m, user: me, foe: foeNow, mechanic: mech, name: displayMoveName(shown, m), foeName: foeNow ? displayPokemonName(foeNow) : '', usable: !b.disabled, onUse: useIt });
      moves.appendChild(moveCell(b, ctxFn));
    });
    // v1.3.4：招式点数会跨战斗继承；全部用完时只能“挣扎”
    if (!over && battle.pendingSwitch === null && actionLock && (actionLock.kind === 'recharge' || !me.moves.some(m => m.id === actionLock.id))) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'move-btn type-normal';
      b.dataset.forcedAction = actionLock.kind;
      b.disabled = animating; b.textContent = actionLock.kind === 'recharge' ? '恢复行动（本回合休息）' : '继续行动 · ' + translateText(actionLock.label);
      b.onclick = () => chooseBattleAction(battle.forcedAction(me)); moves.appendChild(b);
    }
    if (!over && battle.pendingSwitch === null && !actionLock && battle.needsStruggle(me, selectedMechanic)) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'move-btn type-normal';
      b.disabled = animating;
      b.innerHTML = `挣扎<small>招式点数已经用完 · 威力 50 · 会受到反作用力伤害</small>`;
      const useIt = () => chooseBattleAction({ kind: 'move', index: 0, struggle: true });
      b.onclick = () => { if (Date.now() < suppressMoveClickUntil) return; useIt(); };
      const sm = { id: 'struggle', ...(PKMBattle._moves?.struggle || { name: 'Struggle', type: 'Normal', category: 'Physical', basePower: 50, accuracy: true, pp: 1, priority: 0, target: 'normal' }), ppLeft: 1, pp: 1 };
      moves.appendChild(moveCell(b, () => ({ move: sm, base: sm, user: me, foe: foeNow, name: '挣扎', foeName: foeNow ? displayPokemonName(foeNow) : '', usable: !b.disabled, onUse: useIt })));
    }
    renderAnimeBar();
    const sw = $('switches');
    sw.innerHTML = '';
    battle.teams[0].forEach((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'switch-btn';
      const title = document.createElement('strong'); title.textContent = displayPokemonName(p);
      const detail = document.createElement('small'); detail.textContent = battle.activeSlots[0].includes(i) ? `出战中 · ${p.hp}/${p.maxHp}` : p.fainted ? '失去战斗能力' : `等级 ${p.level} · 体力 ${p.hp}/${p.maxHp}`;
      const dot = document.createElement('span'); dot.className = 'party-dot' + (p.fainted ? ' down' : battle.activeSlots[0].includes(i) ? ' active' : '');
      const label = document.createElement('span'); label.append(title,detail); b.append(dot,label);
      b.title = `换上${displayPokemonName(p)}，体力 ${p.hp}/${p.maxHp}`;
      const reserved = battle.double && battle.pendingSwitch === null && doubleActions.some((a, slot) => slot !== doubleActionSlot && a?.kind === 'switch' && a.index === i);
      if (reserved) { detail.textContent = '另一只已选为替补'; b.title = '另一出战位已选这只宝可梦'; }
      const selecting = battle.pendingSwitch !== null, reviving = selecting && battle.selectionKind() === 'revive';
      if (reviving) { detail.textContent = p.fainted ? '可复活 · 回复一半体力' : '只能选择失去战斗能力的队友'; b.title = '复活 ' + displayPokemonName(p); }
      b.disabled = over || animating || reserved || (selecting ? !battle.replacementOptions().includes(i) : !!battle.actionReason(me, { kind: 'switch', index: i }));
      b.onclick = () => {
        if (animating) return;
        if (battle.pendingSwitch !== null) {
          const before = snapshotBattle(), logStart = battle.log.length, cap = theaterCapture();
          const ok = battle.forceSwitch(i), events = ok ? theaterArm(cap) : null;
          if (!ok && battle) battle._animOn = false;
          if (ok) { animating = true; commandMessage = ''; menuView = 'fight'; after(); requestAnimationFrame(() => unlockAfterAnimations(before, { kind: 'switch' }, logStart, events)); }
        }
        else chooseBattleAction({ kind: 'switch', index: i });
      };
      sw.appendChild(b);
    });
    const res = $('result');
    if (over) {
      res.classList.toggle('hidden', battle.outcome !== 'escaped' && !window.PKMPreview);
      res.textContent = battle.outcome === 'captured' ? '收服成功！' : battle.outcome === 'escaped' ? escapeTitle() : battle.outcome === 'draw' ? '双方同时倒下，请人工裁定' : battle.winner === 0 ? '🏆 胜利！' : '💀 败北……';
    } else if (battle.pendingSwitch !== null) {
      res.classList.remove('hidden');
      res.textContent = battle.selectionKind() === 'revive' ? '复生祈祷：请选择一只失去战斗能力的队友' : battle.double ? `请为${battle.pendingSwitch + 1}号位选择替补` : '请选择下一只宝可梦出战';
    } else res.classList.add('hidden');
    renderDoubleControls();
    renderBalls(); renderBattleItems(); renderCommands(); maybeShowSettlement();
  }

  function renderDoubleControls() {
    const actors = $('double-actors'), targets = $('double-targets');
    if (!actors || !targets) return;
    const panel={fight:$('command-fight-panel'),switch:$('command-switch-panel'),items:$('command-items-panel')}[menuView];
    if(panel&&actors.parentElement!==panel)panel.prepend(actors);
    const active=!!battle?.double&&!!panel&&!animating&&battle.pendingSwitch===null;
    actors.hidden=!active;targets.hidden=!active||menuView!=='fight'||!pendingDoubleTarget;
    actors.replaceChildren(); targets.replaceChildren();
    if (!active) return;
    for (let slot = 0; slot < 2; slot++) {
      const p = battle.cur(0, slot); if (!p || p.fainted || battle.skipAction?.(p)) continue; const b = document.createElement('button');
      b.type = 'button'; b.className = 'double-actor' + (slot === doubleActionSlot ? ' selected' : '') + (doubleActions[slot] ? ' chosen' : '');
      b.disabled = false;
      b.textContent = `${slot + 1}号位：${p ? displayPokemonName(p) : '空位'}${doubleActions[slot] ? ' ✓' : ''}`;
      b.onclick = () => { doubleActionSlot = slot; selectedMechanic = null; pendingDoubleTarget = null; render(); };
      actors.appendChild(b);
    }
    if (pendingDoubleTarget) {
      const move = pendingDoubleTarget.move;
      const options = move.target === 'adjacentAlly'
        ? [0, 1].filter(slot => slot !== pendingDoubleTarget.slot).map(slot => ({ side: 0, slot }))
        : move.target === 'adjacentAllyOrSelf' ? [0, 1].map(slot => ({ side: 0, slot }))
        : ['any', 'normal'].includes(move.target) ? [...[0, 1].map(slot => ({ side: 1, slot })), ...[0, 1].filter(slot => slot !== pendingDoubleTarget.slot).map(slot => ({ side: 0, slot }))]
        : [0, 1].map(slot => ({ side: 1, slot }));
      const title = document.createElement('strong'); title.className = 'double-target-title'; title.textContent = '选择目标'; targets.appendChild(title);
      for (const option of options) {
        const p = battle.cur(option.side, option.slot); if (!p || p.fainted) continue;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'double-target';
        b.textContent = `${option.side === 0 ? '我方' : '敌方'}${option.slot + 1}号位 · ${displayPokemonName(p)}`;
        const pending = pendingDoubleTarget, actor = battle.cur(0, pending.slot);
        const base = pending.action.struggle ? { id: 'struggle' } : actor.moves[pending.action.index];
        appendMovePreview(b, damagePreviewsFor({ user: actor, move, base, mechanic: pending.action.mechanic }, p));
        b.onclick = () => { const pending = pendingDoubleTarget; pending.action.target = option; queueDoubleAction(pending.slot, pending.action); };
        targets.appendChild(b);
      }
    }
  }

  function chooseBattleAction(action) {
    if (!battle?.double) { act(action); return; }
    if (battle.pendingSwitch !== null || animating || battle.winner !== null) return;
    const slot = doubleActionSlot;
    if (action.kind === 'move') {
      const forced = battle.forcedAction?.(battle.cur(0, slot));
      if (forced) { queueDoubleAction(slot, forced); return; }
      const user = battle.cur(0, slot), base = action.struggle ? { target: 'normal' } : user?.moves[action.index];
      if (!base) return;
      const shown = action.struggle ? { ...base, target: 'normal' } : PKMBattle.transformMove(user, base, action.mechanic || selectedMechanic);
      const targetKind = shown.target || base.target || 'normal';
      if (['normal', 'adjacentFoe', 'any', 'adjacentAlly', 'adjacentAllyOrSelf'].includes(targetKind)) {
        pendingDoubleTarget = { slot, action, move: { ...shown, target: targetKind } }; menuView = 'fight'; render(); return;
      }
    }
    queueDoubleAction(slot, action);
  }
  function queueDoubleAction(slot, action) {
    doubleActions[slot] = { ...action, slot };
    pendingDoubleTarget = null;
    const livingSlots = [0, 1].filter(i => battle.cur(0, i) && !battle.cur(0, i).fainted && !battle.skipAction?.(battle.cur(0, i)));
    const next = livingSlots.find(i => !doubleActions[i]);
    if (next !== undefined) { selectedMechanic = null; doubleActionSlot = next; menuView = 'fight'; render(); return; }
    act({ kind: 'double', actions: [doubleActions[0] || { kind: 'pass', slot: 0 }, doubleActions[1] || { kind: 'pass', slot: 1 }] });
  }

  // ---------- v1.3.5：招式详细说明（长按招式 / 点 ⓘ / 右键） ----------
  let suppressMoveClickUntil = 0;
  function damagePreviewsFor(c, selectedTarget = null) {
    if (!battle || !window.PKMDamagePreview || !c?.user || !c.base || battle.winner !== null || battle.pendingSwitch !== null) return [];
    const session = PKMDamagePreview.createSession(battle), user = c.user;
    let targets;
    if (selectedTarget) targets = [selectedTarget];
    else if (!battle.double || c.move.category === 'Status') targets = [c.foe || battle.cur(1, 0) || user];
    else {
      const kind = c.move.target || 'normal';
      if (kind === 'adjacentAlly') targets = battle.activeMons(0).filter(p => p !== user);
      else if (kind === 'adjacentAllyOrSelf') targets = battle.activeMons(0);
      else if (kind === 'self') targets = [user];
      else targets = [...battle.activeMons(1), ...(['allAdjacent','any','normal'].includes(kind) ? battle.activeMons(0).filter(p => p !== user) : [])];
    }
    return targets.filter(p => p && !p.fainted && p.hp > 0).map(target => {
      const side = target._side, slot = battle.activeSlots[side].indexOf(battle.teams[side].indexOf(target));
      const label = (battle.double ? `${side === 0 ? '我方' : '敌方'}${slot + 1}号位 · ` : '') + displayPokemonName(target);
      return { label, shortLabel: battle.double ? `${side === 0 ? '我' : '敌'}${slot + 1}` : '', side, info: session.estimate(user, target, c.base, c.mechanic || null) };
    });
  }
  function appendMovePreview(btn, previews) {
    if (!previews?.length || !window.PKMDamagePreview) return;
    const block = document.createElement('span'); block.className = 'move-damage-preview';
    btn.classList.add('has-damage-preview');
    if (btn.classList.contains('move-btn') && !btn.querySelector('.move-preview-header')) {
      const header = document.createElement('span'); header.className = 'move-preview-header';
      const name = document.createElement('span'); name.className = 'move-preview-name';
      const meta = btn.querySelector('small');
      for (const node of [...btn.childNodes]) if (node !== meta) name.appendChild(node);
      header.appendChild(name); if (meta) header.appendChild(meta); btn.appendChild(header);
    }
    // Ally previews are available in details AND on the actual target button;
    // the compact move grid gives priority to the two opponents.
    const shown = previews.some(p => p.side === 1) ? previews.filter(p => p.side === 1) : previews;
    if (shown.length > 1) block.classList.add('multi-targets');
    for (const preview of shown) {
      const line = document.createElement('span'); line.className = 'move-damage-line';
      line.textContent = (shown.length > 1 ? preview.shortLabel + ' ' : '') + PKMDamagePreview.summary(preview.info);
      block.appendChild(line);
    }
    const severity = { ko: 9, risk: 8, critical: 7, residual: 6, caution: 5, unknown: 4, survives: 2, zero: 1, neutral: 0 };
    const worst = [...shown].sort((a,b) => (severity[b.info.risk] || 0) - (severity[a.info.risk] || 0))[0]?.info;
    block.dataset.risk = worst?.risk || 'unknown';
    const warning = PKMDamagePreview.caution(worst);
    if (warning) { const line = document.createElement('span'); line.className = 'move-damage-caution'; line.textContent = warning; block.appendChild(line); }
    if (battle.double && shown.length > 1) { const line = document.createElement('span'); line.className = 'move-damage-target-hint'; line.textContent = '以实际所选目标为准'; block.appendChild(line); }
    btn.appendChild(block);
  }
  function moveInfoOf(c) {
    const info=PKMMoveInfo.describe(c.move, { user: c.user, foe: c.foe, baseMove: c.base, name: displayMoveName(c.move,c.base), foeName: c.foeName, zhType, zhCat, damagePreviews: damagePreviewsFor(c) });
    return {...info,name:displayMoveName(c.move,c.base),desc:translateText(info.desc),effects:info.effects.map(translateText),notes:info.notes.map(translateText),warns:info.warns.map(translateText)};
  }
  function moveCell(btn, ctxFn) {
    const cell = document.createElement('div');
    cell.className = 'move-cell';
    cell.appendChild(btn);
    if (!window.PKMMoveInfo) return cell;
    try { const info = moveInfoOf(ctxFn()); btn.title = PKMMoveInfo.tooltip(info); appendMovePreview(btn, info.matchup); } catch (_) {}
    const badge = document.createElement('span');
    badge.className = 'move-info-btn'; badge.textContent = 'i';
    badge.setAttribute('role', 'button'); badge.tabIndex = 0;
    badge.setAttribute('aria-label', '查看招式说明'); badge.title = '查看招式说明';
    const openNow = e => { if (e) { e.preventDefault(); e.stopPropagation(); } openMoveInfo(ctxFn()); };
    badge.addEventListener('pointerdown', e => e.stopPropagation());
    badge.addEventListener('click', openNow);
    badge.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openNow(e); });
    let timer = null, sx = 0, sy = 0;
    const cancel = () => { if (timer) clearTimeout(timer); timer = null; };
    cell.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('.move-info-btn')) return;
      sx = e.clientX; sy = e.clientY; cancel();
      timer = setTimeout(() => {
        timer = null;
        // 手指 / 鼠标还按着：松开之前产生的点击（包括落在弹出卡片上的那一下）都忽略，松开后再保护 400ms
        suppressMoveClickUntil = Date.now() + 60000;
        const release = () => { suppressMoveClickUntil = Date.now() + 400; document.removeEventListener('pointerup', release, true); document.removeEventListener('pointercancel', release, true); };
        document.addEventListener('pointerup', release, true); document.addEventListener('pointercancel', release, true);
        openMoveInfo(ctxFn());
        try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
      }, 450);
    });
    cell.addEventListener('pointermove', e => { if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) cancel(); });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) cell.addEventListener(t, cancel);
    cell.addEventListener('contextmenu', e => { e.preventDefault(); cancel(); suppressMoveClickUntil = Date.now() + 400; openMoveInfo(ctxFn()); });
    cell.appendChild(badge);
    return cell;
  }
  function closeMoveInfo() {
    const old = document.getElementById('move-info-sheet');
    if (old) old.remove();
    document.removeEventListener('keydown', moveInfoKey, true);
  }
  function moveInfoKey(e) { if (e.key === 'Escape') { e.preventDefault(); closeMoveInfo(); } }
  function openMoveInfo(c) {
    if (!window.PKMMoveInfo || !c || !c.move) return;
    closeMoveInfo();
    let info;
    try { info = moveInfoOf(c); } catch (err) { console.warn('[move-info]', err); return; }
    const wrap = document.createElement('div');
    wrap.id = 'move-info-sheet'; wrap.className = 'move-sheet';
    const card = document.createElement('div');
    card.className = `move-sheet-card type-${String(c.move.type || '').toLowerCase()}`;
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', '招式说明：' + info.name);
    card.innerHTML = `<div class="mi-body">${PKMMoveInfo.html(info)}</div><div class="mi-actions">${c.usable && !animating ? '<button type="button" class="mi-use">使用这个招式</button>' : ''}<button type="button" class="mi-close">关闭</button></div>`;
    wrap.appendChild(card);
    wrap.addEventListener('click', e => {
      if (Date.now() < suppressMoveClickUntil) return; // 长按松手时那一下点击不算
      if (e.target === wrap || e.target.closest('.mi-close')) { closeMoveInfo(); return; }
      if (e.target.closest('.mi-use')) { closeMoveInfo(); if (c.onUse) c.onUse(); }
    });
    wrap.addEventListener('contextmenu', e => e.preventDefault());
    document.body.appendChild(wrap);
    document.addEventListener('keydown', moveInfoKey, true);
    const btn = card.querySelector('.mi-use') || card.querySelector('.mi-close');
    try { btn.focus({ preventScroll: true }); } catch (_) {}
  }

  function announceResult() {
    // 战斗引擎已有最终胜负时立即提交；画面动画结束后重绘不会重复提交。
    if (!battle || battle.winner === null || announcedBattle === battle) return;
    announcedBattle = battle;
    const payload = battle.result();
    payload.hostTag = hostTag;
    // v1.3.74：把逐回合日志（与战斗画面显示的中文一致）交给角色卡，供正文详细描写战斗经过。
    payload.log = (payload.log || []).map(line => translateText(line));
    payload.turnMarks = Array.isArray(payload.turnMarks) ? payload.turnMarks : [];
    const indiv = src => ({ nature: src.nature || '', ivs: { ...src.ivs }, stats: { ...(battle.persistentPokemon?.(src)?.stats || src.stats) } });
    payload.playerTeam.forEach((p, i) => { const src = battle.teams[0][i]; if (src) { Object.assign(p, indiv(src)); p.level = src.level; p.hostSlot = src.hostSlot ?? null; p.name = src.name; p.moves = battle.persistentPokemon?.(src)?.moves || src.moves.map(m => ({ id: m.id, ppLeft: m.ppLeft, pp: m.pp })); p.participated = !!src._participated; } });
    payload.enemyTeam.forEach((p, i) => { const src = battle.teams[1][i]; if (src) { Object.assign(p, indiv(src)); p.level = src.level; p.name = src.name; p.shiny = !!src.shiny; p.gender = src.gender || null; } });
    postHost('PKM_BATTLE_RESULT', payload);
  }
  function after() { render(); announceResult(); if (battle && battle.winner === null) void browserAI.prepare(battle); }
  async function actDouble(actions) {
    if (!battle || !battle.double || animating || battle.winner !== null || battle.pendingSwitch !== null) return;
    for (let slot = 0; slot < actions.length; slot++) {
      const reason = battle.actionReason(battle.cur(0, slot), actions[slot]);
      if (reason) { commandMessage = reason; renderCommands(); return; }
    }
    animating = true; commandMessage = ''; renderCommands();
    const ref = battle, before = snapshotBattle(), logStart = battle.log.length;
    await browserAI.prepare(ref);
    if (battle !== ref) return;
    const cap = theaterCapture();
    battle.turn({ kind: 'double', actions });
    const events = theaterArm(cap);
    selectedMechanic = null; doubleActionSlot = 0; doubleActions = [null, null]; pendingDoubleTarget = null;
    menuView = battle.pendingSwitch !== null ? 'switch' : 'fight'; after();
    requestAnimationFrame(() => unlockAfterAnimations(before, { kind: 'double', actions }, logStart, events));
  }
  async function act(a) {
    if (a?.kind === 'double') { actDouble(a.actions || []); return; }
    if (!battle || animating || battle.winner !== null || battle.pendingSwitch !== null) return;
    const reason = battle.actionReason(battle.cur(0), a);
    if (reason) { commandMessage = reason; renderCommands(); return; }
    if (battle.anime && selectedAnime) {
      if (a.kind === 'move') { const why = battle.animeReason(selectedAnime, a); if (why) { commandMessage = why; renderCommands(); return; } a = { ...a, anime: selectedAnime }; }
      selectedAnime = null;
    }
    animating = true; commandMessage = ''; renderCommands();
    const battleRef = battle;
    await browserAI.prepare(battleRef); // No selected action is passed to AI.
    if (battle !== battleRef) return;
    const before = snapshotBattle();
    const logStart = battle.log.length;
    let chosen = { kind: a.kind, ...(a.id ? { id: a.id } : {}) };
    let mech = null;
    if (a.kind === 'move') {
      const me = battle.cur(0), base = me?.moves[a.index];
      mech = a.mechanic || selectedMechanic;
      if (a.struggle) chosen = { kind: 'move', mechanic: null, type: 'Normal', category: 'Physical', target: 'normal', name: '挣扎' };
      else if (base) {
        const shown = PKMBattle.transformMove(me, base, mech);
        chosen = { kind: 'move', mechanic: mech, type: shown.type, category: shown.category, target: shown.target || base.target || 'normal', name: displayMoveName(shown, base) };
      }
    }
    const finishTurn = () => {
      if (battle !== battleRef) return;
      const cap = theaterCapture();
      battle.turn(a);
      const events = theaterArm(cap);
      selectedMechanic = null; menuView = panelForAction(a); // stay on the move list while the turn plays out
      after();
      if (events) { requestAnimationFrame(() => unlockAfterAnimations(before, chosen, logStart, events)); return; }
      for (const side of [0, 1]) {
        const old = before.teams[side]?.[before.active[side]], current = battle.cur(side);
        if (old?.dynamaxed && current && !current.dynamaxed && before.active[side] === battle.active[side]) {
          setSprite(spriteEl(side), old, side === 0);
        }
      }
      requestAnimationFrame(() => unlockAfterAnimations(before, chosen, logStart));
    };
    // 玩家变身：先在当前精灵上播完变身动画，再结算回合（顺序与参考卡一致）
    const meP = battle.cur(0);
    const willTransform = a.kind === 'move' && mech && mech !== 'z' && meP && meP.mechanic === mech
      && !battle.mechanicUsed[0][mech]
      && !(mech === 'mega' && meP.isMega) && !(mech === 'dynamax' && meP.dynamaxed) && !(mech === 'tera' && meP.terastallized);
    // Showdown playback animates mega/dynamax/tera and the recall in turn order from the event stream.
    if (theaterOn()) finishTurn();
    else if (willTransform) {
      chosen.preAnimated = true;
      animating = true;
      const newSpeciesId = mech === 'mega' ? meP.megaForm
        : (mech === 'dynamax' && meP.dynamaxForm === 'gmax' ? `${meP.originalSpeciesId}gmax` : null);
      const newUrl = newSpeciesId
        ? spriteUrlForSnapshot({ speciesId: newSpeciesId, originalSpeciesId: meP.originalSpeciesId, rawName: PKMBattle._dex?.[normId(newSpeciesId)]?.name || newSpeciesId }, 0)
        : '';
      runTransformPhases(0, mech, { newUrl, nextSprite: { ...meP, speciesId: newSpeciesId || meP.speciesId, isMega: mech === 'mega' || meP.isMega, dynamaxed: mech === 'dynamax' || meP.dynamaxed }, gmax: meP.dynamaxForm === 'gmax', teraType: meP.teraType })
        .catch(() => {})
        .finally(() => { finishTurn(); });
    } else if (a.kind === 'switch' && meP && !meP.fainted && battle.pendingSwitch === null) {
      // 主动换人：先把当前宝可梦收回精灵球，再执行换人
      animating = true;
      playRecall(0);
      setTimeout(() => { finishTurn(); }, 700);
    } else finishTurn();
  }

  function createBattlePokemon(species,level,moves,options={},opponent=false,profile=buildingProfile) {
    OFFICIAL_NAMES.validateBattleSpec({...options,species,moves},{warnings:buildWarnings});
    const sid=OFFICIAL_NAMES.resolve('species',species);
    if(!sid||!PKMBattle._dex[sid])throw Error('所选物种不在官方宝可梦名录中，已阻止开战。');
    const mids=OFFICIAL_NAMES.normalizeMoves(moves,{warnings:buildWarnings});
    if(!mids.length)throw Error('没有可用的官方招式，请重新配招。');
    const opts={...options};
    if(opts.item)opts.item=OFFICIAL_NAMES.normalizeItem(opts.item,{warnings:buildWarnings});
    let training=null;
    if(opponent){training=OPPONENT_TRAINING.forSpec({...opts,level},sid,mids,profile||{}, {dex:PKMBattle._dex,moves:PKMBattle._moves});opts.evs=training.evs;}
    const p=PKMBattle.createPokemon(sid,level,mids,opts);
    if(training)p._opponentTraining={...training.info,evs:{...training.evs}};
    return p;
  }
  function buildFromPreset(trainer,opponent=false) {
    return trainer.party.map(p => createBattlePokemon(p.species, p.level, p.moves, { ...p, generateIdentity: true },opponent));
  }
  // Names are migrated at import only; the editor/search expose canonical labels.
  function resolveMoveId(text) { return OFFICIAL_NAMES.resolve('moves',text); }
  const STATUS_ALIASES = { par: 'par', brn: 'brn', psn: 'psn', tox: 'tox', slp: 'slp', frz: 'frz', '麻痹': 'par', '灼伤': 'brn', '烧伤': 'brn', '中毒': 'psn', '剧毒': 'tox', '睡眠': 'slp', '睡着': 'slp', '冰冻': 'frz' };
  // Preserve M/F/N (including legacy Chinese/English aliases); N is genderless, not an omitted field.
  function buildFromConfigParty(party, identity = {}) {
    // Party entries: "Species" | {name|species:Species, lv|level, moves:[...], hp, maxHp, status}
    const out = [];
    let individualIndex = 0;
    for (const entry of party) {
      const spec = typeof entry === 'string' ? { name: entry } : (entry || {});
      OFFICIAL_NAMES.validateBattleSpec(spec,{warnings:buildWarnings});
      const rawSpecies = spec.species || spec.name;
      const species = resolveSpeciesId(rawSpecies);
      if (!PKMBattle._dex[species]) throw new Error('对战配置含未收录物种，已阻止开战；请从官方宝可梦名录重新选择。');
      const level = Math.max(1, Math.min(100, parseInt(spec.lv || spec.level || 50, 10) || 50));
      // v1.3.4：宿主传来的剩余 PP。pp 可以是 {招式名: 剩余} 或与 moves 对齐的数组；缺省 = 满
      const ppById = {};
      const rawMoves = Array.isArray(spec.moves) ? spec.moves : [];
      if (Array.isArray(spec.pp)) rawMoves.forEach((mv, i) => { const id = mv ? resolveMoveId(mv) : null; const v = spec.pp[i]; if (id && v !== null && v !== undefined && Number.isFinite(Number(v)) && !(id in ppById)) ppById[id] = Number(v); });
      else if (spec.pp && typeof spec.pp === 'object') for (const [mv, v] of Object.entries(spec.pp)) { const id = resolveMoveId(mv); if (id && v !== null && Number.isFinite(Number(v))) ppById[id] = Number(v); }
      let moves = OFFICIAL_NAMES.normalizeMoves(rawMoves,{warnings:buildWarnings});
      moves = [...new Set(moves)].slice(0, 4);
      let prep=null;
      if (!moves.length&&!rawMoves.some(Boolean)&&identity.prep){prep=planOmitted({...identity.prep,opponent:identity.opponent,species,level,authored:rawMoves,seed:identity.seed+'#'+individualIndex,knownPartners:out.flatMap(p=>p.moves.map(m=>m.id)),ability:OFFICIAL_NAMES.resolve('abilities',spec.ability),item:OFFICIAL_NAMES.resolve('items',spec.item||spec.heldItem||spec.held_item)}, {dex:PKMBattle._dex,moves:PKMBattle._moves,learnsets:PKMBattle._circuitLearnsets,levelup:LEVELUP,official:id=>OFFICIAL_NAMES.has('moves',id)});if(prep)moves=prep.moves;}
      if (!moves.length) moves = identity.opponent ? naturalOpponentMoves(species,level) : hostMode ? levelUpMoves(species, level) : autoMoves(species, level);
      const opts = { ...spec };
      const resolveItem = value => OFFICIAL_NAMES.normalizeItem(value,{warnings:buildWarnings});
      const gear = PKMGearResolve.resolve(spec, species, moves, { resolveItem, resolveMove: resolveMoveId, resolveSpecies: resolveSpeciesId });
      delete opts.item; delete opts.heldItem; delete opts.held_item; delete opts.mechanic;
      delete opts.megaForm; delete opts.mega; delete opts.zType; delete opts.zMoveType; delete opts.teraType; delete opts.dynamaxForm;
      Object.assign(opts, gear);
      delete opts.species; delete opts.moves; delete opts.hp; delete opts.maxHp; delete opts.status; delete opts.pp; delete opts.hostSlot;
      if (opts.ivs && typeof opts.ivs === 'object') { const iv = {}; for (const k of ['hp', 'atk', 'def', 'spa', 'spd', 'spe']) { const v = Number(opts.ivs[k]); if (Number.isInteger(v) && v >= 0 && v <= 31) iv[k] = v; } opts.ivs = iv; }
      else delete opts.ivs;
      // 宿主模式下没给个体值的（旧版桥接 / AI 自写的阵容）随机生成，避免同种同级数值完全相同
      if (hostMode && !opts.ivs) opts.ivs = Object.fromEntries(['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(k => [k, Math.floor(Math.random() * 32)]));
      opts.ability = PKMNormalAbility.findLegal(opts.ability, PKMBattle._dex[species].abilities || [], ZH.abilities || {}) || undefined;
      opts.generateIdentity = identity.opponent === true;
      if (opts.generateIdentity) opts.identitySeed = `${identity.seed || encounterId}#${individualIndex}#${species}`;
      individualIndex++;
      if (opts.nature) { const want = String(opts.nature); const hit = Object.entries(ZH.natures || {}).find(([id, zh]) => zh === want || id === normId(want)); opts.nature = hit ? hit[0] : ''; }
      opts.gender = window.PKMGender?.normalize(opts.gender) || null;
      if (opts.nickname === rawSpecies) delete opts.nickname;
      const p = createBattlePokemon(species, level, moves, opts,identity.opponent===true,identity.profile);
      if(prep)p._circuitPrepared={source:prep.source,pool:prep.pool};
      for (const mv of p.moves) if (mv.id in ppById) mv.ppLeft = Math.max(0, Math.min(mv.pp ?? 10, Math.round(ppById[mv.id])));
      const maxHp = Number(spec.maxHp), hp = Number(spec.hp);
      if (spec.hp !== null && spec.hp !== undefined && Number.isFinite(hp)) {
        const ratio = Number.isFinite(maxHp) && maxHp > 0 ? hp / maxHp : hp / p.maxHp;
        p.hp = Math.max(0, Math.min(p.maxHp, Math.round(ratio * p.maxHp)));
        if (hp > 0 && p.hp === 0) p.hp = 1;
        if (p.hp === 0) p.fainted = true;
      }
      const st = STATUS_ALIASES[String(spec.status || '').trim()];
      if (st && !p.fainted) { p.status = st; if (st === 'slp') p.sleepTurns = Number.isInteger(spec.sleepTurns) && spec.sleepTurns > 0 ? Math.min(4, spec.sleepTurns) : 0; } // PS initializes an unspecified sleep counter, not the old 1–3 approximation.
      if (spec.hostSlot !== undefined) p.hostSlot = spec.hostSlot;
      out.push(p);
    }
    return out;
  }
  // v1.3.2：宿主（角色卡）模式下没写招式的宝可梦，按“升级招式表”取等级以内最近学会的 4 招，
  // 而不是对战向的最强配招（否则 Lv3 的野生波波会用出大爆炸）。
  let LEVELUP = {};
  // Omitted trainer/wild moves are not an excuse to add an unlearnable attack
  // (e.g. Lv.5 Magikarp). Explicit story moves never enter this fallback.
  function naturalOpponentMoves(species,level){const ok=id=>PKMBattle._moves[id]&&OFFICIAL_NAMES.has('moves',id);let ms=(LEVELUP[species]||[]).filter(([l,id])=>l>=0&&l<=level&&ok(id)).map(x=>x[1]);if(!ms.length)ms=PKMTeam.legalMoves(species,level).filter(m=>m.learn?.level>0&&m.learn.level<=level&&ok(m.id)).sort((a,b)=>a.learn.level-b.learn.level).map(m=>m.id);if(!ms.length)throw Error('未查到此物种当前等级可确认的升级招式，请在配置里明确配招。');return [...new Set(ms)].slice(-4);}
  function levelUpMoves(speciesId, level) {
    const sid = normId(speciesId);
    const lv = Math.max(1, level || 1);
    let list = (LEVELUP[sid] || []).filter(([l, id]) => l <= lv && PKMBattle._moves?.[id]).map(([, id]) => id);
    if (!list.length) {
      list = PKMTeam.legalMoves(sid, lv).filter(m => m.learn?.level && m.learn.level <= lv)
        .sort((a, b) => a.learn.level - b.learn.level).map(m => m.id);
    }
    const uniq = [...new Set(list)];
    const picked = uniq.slice(-4);
    if (!picked.some(id => PKMBattle._moves[id]?.basePower > 0)) {
      const dmg = uniq.filter(id => PKMBattle._moves[id]?.basePower > 0).pop() || (PKMBattle._moves.tackle ? 'tackle' : null);
      if (dmg) { if (picked.length >= 4) picked.shift(); picked.push(dmg); }
    }
    return picked.length ? picked : autoMoves(sid, lv);
  }
  function autoMoves(speciesId, level) {
    return PKMTeam.chooseAutoMoves(speciesId, level || 50);
  }

  let rosterChoice = null;
  function chooseBattleRoster(team, limit) {
    if (rosterChoice) return Promise.resolve(null);
    return new Promise(resolve => {
      const chosen = [], count = PKMTeamSelection.required(team, limit), previousFocus = document.activeElement;
      const overlay = document.createElement('div'); overlay.className = 'roster-overlay'; overlay.id = 'battle-roster-picker';
      const card = document.createElement('section'); card.className = 'roster-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true');
      card.setAttribute('aria-labelledby', 'roster-title');
      const title = document.createElement('h2'); title.id = 'roster-title'; title.textContent = `选择本场参赛的 ${count} 只宝可梦`;
      const hint = document.createElement('p'); hint.textContent = '从完整队伍中选择；点选顺序就是出场顺序，第 1 只是首发。未参赛成员不会被删除。';
      const list = document.createElement('div'); list.className = 'roster-list'; list.setAttribute('aria-label', '参赛名单，可上下滑动');
      const footer = document.createElement('div'); footer.className = 'roster-footer';
      const status = document.createElement('p'); status.setAttribute('aria-live', 'polite');
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = '取消对战';
      const confirm = document.createElement('button'); confirm.type = 'button'; confirm.className = 'roster-confirm';
      const buttons = team.map((p, index) => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'roster-pick'; button.dataset.index = String(index);
        const order = document.createElement('span'); order.className = 'roster-order';
        const text = document.createElement('span'); const name = document.createElement('strong'); name.textContent = displayPokemonName(p);
        const detail = document.createElement('small'); detail.textContent = `队伍第 ${(p.hostSlot ?? index) + 1} 格 · Lv${p.level} · HP ${p.hp}/${p.maxHp} · ${PKMGender.label(p.gender)}`;
        text.append(name, detail); button.append(order, text);
        button.onclick = () => { const at = chosen.indexOf(index); if (at >= 0) chosen.splice(at, 1); else if (chosen.length < count) chosen.push(index); update(); };
        list.appendChild(button); return button;
      });
      const update = () => {
        buttons.forEach((button, index) => {
          const rank = chosen.indexOf(index), p = team[index]; button.classList.toggle('selected', rank >= 0); button.setAttribute('aria-pressed', String(rank >= 0));
          button.disabled = p.fainted || p.hp <= 0 || (rank < 0 && chosen.length >= count);
          button.querySelector('.roster-order').textContent = rank >= 0 ? String(rank + 1) : '＋';
        });
        status.textContent = `已选择 ${chosen.length}/${count}；首发：${chosen.length ? displayPokemonName(team[chosen[0]]) : '未选择'}。`;
        confirm.textContent = `开始对战（${chosen.length}/${count}）`; confirm.disabled = chosen.length !== count;
      };
      const finish = value => {
        overlay.remove(); document.removeEventListener('keydown', key, true); rosterChoice = null;
        if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true }); resolve(value);
      };
      const key = e => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); finish(null); }
        if (e.key === 'Tab') {
          const focusable = [...card.querySelectorAll('button:not(:disabled)')];
          if (e.shiftKey && document.activeElement === focusable[0]) { e.preventDefault(); focusable.at(-1)?.focus(); }
          else if (!e.shiftKey && document.activeElement === focusable.at(-1)) { e.preventDefault(); focusable[0]?.focus(); }
        }
      };
      cancel.onclick = () => finish(null); confirm.onclick = () => { if (!confirm.disabled) finish(PKMTeamSelection.validate(team, chosen, limit)); };
      footer.append(status, cancel, confirm); card.append(title, hint, list, footer); overlay.appendChild(card); document.body.appendChild(overlay);
      rosterChoice = overlay; document.addEventListener('keydown', key, true); update(); buttons.find(b => !b.disabled)?.focus();
    });
  }

  function battleModeFromConfig(cfg) {
    if (!cfg || cfg.encounter?.type === 'wild') return false;
    const truthyDouble = cfg.double === true || cfg.doubles === true || cfg.rules?.double === true || cfg.rules?.doubles === true;
    if (truthyDouble) return true;
    const structured = [cfg.battleMode, cfg.battleFormat, cfg.mode, cfg.formatType, cfg.format,
      cfg.rules?.battleMode, cfg.rules?.battleFormat, cfg.rules?.formatMode, cfg.rules?.format, cfg.rules?.mode]
      .filter(v => typeof v === 'string').map(v => v.trim().toLowerCase());
    if (structured.some(v => /^(double|doubles|doublebattle|double-battle|双打)$/.test(v))) return true;
    if (cfg.single === true || cfg.rules?.single === true || cfg.double === false || cfg.doubles === false || cfg.rules?.double === false || cfg.rules?.doubles === false
      || structured.some(v => /^(single|singles|singlebattle|single-battle|单打)$/.test(v))) return false;
    const ruleText = [cfg.rule, cfg.rules?.rule, cfg.rules?.text, cfg.rules?.description, cfg.rules?.battleRule,
      cfg.battleRule, cfg.formatDescription, cfg.description, cfg.intro, cfg.title, cfg.rules?.tag, cfg.rules?.label]
      .filter(v => typeof v === 'string').join(' ');
    const deniedDouble = /(?:不采用|不是|禁止|并非|不按)\s*(?:双打|double)/i.test(ruleText);
    const deniedSingle = /(?:不采用|不是|禁止|并非|不按)\s*(?:单打|single)/i.test(ruleText);
    const strongDouble = /双打|\bdoubles?\b|\bdouble\s*(?:battle|format)\b|(?:双方各|每方|每队).{0,16}(?:两|二|2)只.{0,16}(?:同时|同场|出战|出场)|(?:两|二|2)只.{0,12}(?:同时上场|同时出战|同场出战)/i.test(ruleText);
    const saysSingle = /单打|\bsingles?\b|\bsingle\s*(?:battle|format)\b|\b1\s*(?:v|vs)\s*1\b|单打轮换/i.test(ruleText);
    if (strongDouble && !deniedDouble) return true;
    if (saysSingle && !deniedSingle) return false;
    return false; // no stated doubles rule => preserve the existing singles default
  }
  async function startBattle(cfg, practice=false) {
    if (animating || rosterChoice) return false;
    if(practice&&!EMBED){if(!practiceReturnStore)practiceReturnStore=worldStore;worldStore=new PKMWorldSave.Store(memoryStorage());}
    else if(practiceReturnStore){worldStore=practiceReturnStore;practiceReturnStore=null;}
    if (cfg && cfg.host) { hostTag = cfg.host.tag || null; useHostStore(cfg.host.balls); }
    menuView = 'home'; commandMessage = ''; announcedBattle = null;
    encounterId = globalThis.crypto?.randomUUID?.() || `encounter-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    selectedMechanic = null; doubleActionSlot = 0; doubleActions = [null, null]; pendingDoubleTarget = null;
    animating = false;
    buildWarnings=[];
    const encounterType=cfg?.encounter?.type||((cfg?.type==='wild'||cfg?.aiContext?.type==='wild')?'wild':null)||(!cfg&&$('sel-enemy').value==='wild'&&!$('chk-custom-enemy').checked?'wild':'trainer');
    buildingProfile=profileForTestUI(cfg,$('sel-diff').value,$('sel-enemy').value,encounterType);
    let doubleMode = battleModeFromConfig(cfg);
    let playerTeam, enemyTeam, difficulty = cfg ? (cfg.difficulty || 'normal') : legacyDifficultyForTest($('sel-diff').value), weather = null;
    formatTag = cfg ? String(cfg.rules?.tag || '').slice(0, 28) : ''; formatRule = cfg ? String(cfg.rules?.rule || '').slice(0, 160) : '';
    typeLabel = cfg ? String(cfg.rules?.typeLabel || '').slice(0, 8) : '';
    if (cfg) {
      difficulty = cfg.difficulty || difficulty;
      if (encounterType === 'wild') $('sel-enemy').value = 'wild';
      const scenePrep={tier:buildingProfile.tier,intent:buildingProfile.intent,wild:encounterType==='wild',double:doubleMode,exact:cfg.ai?.prepare==='off'||cfg.aiContext?.ai?.prepare==='off',source:(cfg.ai?.prepare==='league'||cfg.aiContext?.ai?.prepare==='league')?'league':'level'};
      const resolveSide = (side, fallbackKey, opponent = false) => {
        const entrants = side?.entrants?.length ? side.entrants : [{ name: fallbackKey }];
        const team = [];
        for (const e of entrants) {
          // Multi-trainer configs may specify the owner's rank on each p2 entrant.
          let profile=buildingProfile;if(opponent&&profile.tier!=='wild'){
            if(e.ai?.tier||e.ai?.rank||e.trainerRank||e.trainerClass){const scene=cfg.aiContext||cfg;profile=resolveTrainerAI({...scene,opponent:e.name,type:scene.type||'trainer',ai:e.ai||{},trainerRank:e.trainerRank,trainerClass:e.trainerClass,npcTier:e.npcTier||null});}
            else if(entrants.length>1&&e.name&&!cfg.ai?.tier&&!cfg.aiContext?.ai?.tier){const owner=resolveTrainerAI({...cfg.aiContext,type:cfg.aiContext?.type||cfg.type||'trainer',opponent:e.name,ai:{},npcTier:e.npcTier||null});if(owner.characterTier||owner.source==='opponent-title')profile=owner;}
          }
          const prep={...scenePrep,tier:profile.tier,intent:profile.intent};
          const key = String(e.name || '').toLowerCase();
          const preset = PKMPresets.TRAINERS[key] || Object.values(PKMPresets.TRAINERS).find(t => t.name === e.name);
          if (Array.isArray(e.party) && e.party.length && typeof e.party[0] === 'object') team.push(...buildFromConfigParty(e.party, { opponent, prep, profile, seed: cfg.host?.identityKey || cfg.id || cfg.seed || encounterId }));
          else if (preset) {
            const party = Array.isArray(e.party) && e.party.length
              ? preset.party.filter(p => e.party.map(normId).includes(normId(p.species)))
              : preset.party;
            team.push(...party.map((p, i) => createBattlePokemon(p.species, p.level, p.moves, { ...p, generateIdentity: true, identitySeed: `${cfg.host?.identityKey || encounterId}#${fallbackKey}#${i}` },opponent,profile)));
          } else if (e.party?.length) team.push(...buildFromConfigParty(e.party, { opponent, prep, profile, seed: cfg.host?.identityKey || cfg.id || cfg.seed || encounterId }));
          else if (OFFICIAL_NAMES.resolve('species',e.name)) team.push(...buildFromConfigParty([{...e,species:e.name}],{opponent,profile,prep,seed:cfg.host?.identityKey||cfg.id||cfg.seed||encounterId}));
          else throw Error('参赛方没有可用队伍：'+(e.name||'未命名'));
        }
        return team;
      };
      playerTeam = resolveSide(cfg.p1, 'player');
      enemyTeam = resolveSide(cfg.p2, $('sel-enemy').value, true);
      const limit = (v, fallback) => Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 6 ? Number(v) : fallback;
      const wild = encounterType === 'wild';
      if (wild) doubleMode = false;
      const size = limit(cfg.rules?.teamSize, 6);
      const playerLimit = wild ? 6 : limit(cfg.rules?.playerLimit, size);
      const requested = cfg.rules?.selectedPlayerSlots;
      // A full healthy six also chooses its opening order. Keep wild battles,
      // explicit selections and within-cap fainted/revival benches unchanged.
      const orderFullSix = !wild && playerLimit === 6 && limit(cfg.rules?.enemyLimit, size) === 6
        && playerTeam.length === 6 && PKMTeamSelection.healthy(playerTeam).length === 6;
      if (Array.isArray(requested)) {
        const indices = playerTeam.every(p => Number.isInteger(p.hostSlot)) ? requested.map(slot => playerTeam.findIndex(p => p.hostSlot === slot)) : requested;
        playerTeam = PKMTeamSelection.select(playerTeam, indices, playerLimit);
      } else if (PKMTeamSelection.healthy(playerTeam).length > playerLimit || orderFullSix) {
        postHost('PKM_BATTLE_SELECTING', { limit: playerLimit, available: PKMTeamSelection.healthy(playerTeam).length });
        const indices = await chooseBattleRoster(playerTeam, playerLimit);
        if (!indices) { postHost('PKM_BATTLE_EXIT', {}); return false; }
        playerTeam = PKMTeamSelection.select(playerTeam, indices, playerLimit);
      } else {
        // A complete within-cap roster includes fainted owned bench members so
        // Revival Blessing can select them. Never re-add an unregistered member
        // to an over-cap/explicitly selected NvN roster.
        playerTeam = playerTeam.length <= playerLimit ? playerTeam : PKMTeamSelection.healthy(playerTeam).map(x => x.p);
      }
      enemyTeam = enemyTeam.slice(0, wild ? 1 : limit(cfg.rules?.enemyLimit, size));
      if (!playerTeam.length || playerTeam.every(p => p.fainted)) throw new Error('我方没有能战斗的宝可梦。');
      if (!enemyTeam.length) throw new Error('对手没有宝可梦。');
      const environment = PKMFieldFX.environment(cfg.environment);
      weather = environment.weather || null;
      const wt = environment.weatherTurns;
      if (encounterType === 'wild' && enemyTeam.length !== 1) throw new Error('当前野生遭遇仅支持一只野生宝可梦。');
      // Standalone/config callers also cannot create a new wild individual with
      // an impossible known-species sex. Do not touch the player's old roster.
      if (wild && window.PKMGender) for (const p of enemyTeam) {
        if (!window.PKMGender.allowed(p.speciesId,p.gender)) p.gender=window.PKMGender.roll(p.speciesId);
      }
      if (doubleMode && (playerTeam.filter(p => !p.fainted).length < 2 || enemyTeam.filter(p => !p.fainted).length < 2)) throw new Error('双打模式需要双方各至少两只尚未失去战斗能力的宝可梦。');
      battle = new PKMBattle.Battle(playerTeam, enemyTeam, { double: doubleMode, firstFaintLoses: cfg.rules?.firstFaintLoses === true, difficulty, weather, weatherTurns: typeof wt !== 'undefined' ? wt : 0, anime: doubleMode ? animeDouble() : animeOptions(cfg, playerTeam, encounterType === 'wild' ? 'wild' : buildingProfile?.tier),
        encounterType, balls: worldStore.state.balls, itemStock:cfg.host?.battleItems||{}, seed: cfg.seed, captureContext:cfg.host?.captureContext||{} });
      if (environment.terrain) battle.setTerrain(environment.terrain, environment.terrainTurns);
      if (cfg.ui?.openBalls && battle.encounterType === 'wild') menuView = 'balls';
      // v1.3.9：战斗记录第一行写明这场的类型和赛制（角色卡发来的）
      const prepared=enemyTeam.filter(p=>p._circuitPrepared);if(prepared.length)battle.log.unshift(`联赛备战：${prepared.length} 只未指定配招的对手采用${scenePrep.source==='league'?'许可的合法招式':'本级可学的升级招式'}组合；未更改等级或持有物。缺省努力值按最终配招生成。`);
      if (cfg.host?.intro) battle.log.unshift(String(cfg.host.intro).slice(0, 200));
    } else {
      playerTeam = $('chk-custom-player').checked ? buildValidated(readEditor('player'), '我方') : buildFromPreset(PKMPresets.TRAINERS.player);
      if (!playerTeam) return;
      enemyTeam = $('chk-custom-enemy').checked ? buildValidated(readEditor('enemy'), '敌方',true) : buildFromPreset(PKMPresets.TRAINERS[$('sel-enemy').value],true);
      if (!enemyTeam) return;
      const isWild = $('sel-enemy').value === 'wild' && !$('chk-custom-enemy').checked;
      if (isWild) {
        const pool = ['pikachu','eevee','growlithe','psyduck','vulpix','oddish','zubat','geodude','riolu'];
        const id = pool[Math.floor(Math.random()*pool.length)], level = 30 + Math.floor(Math.random()*16);
        enemyTeam = [createBattlePokemon(id, level, autoMoves(id, level), {generateIdentity: true, gender:window.PKMGender?.roll(id) || null},true)];
      }
      if (isWild) doubleMode = false;
      if (doubleMode && (playerTeam.filter(p => !p.fainted).length < 2 || enemyTeam.filter(p => !p.fainted).length < 2)) { alert('双打模式需要双方各至少两只宝可梦。'); return; }
      battle = new PKMBattle.Battle(playerTeam, enemyTeam, { double: doubleMode, difficulty, encounterType: isWild ? 'wild' : 'trainer', balls: worldStore.state.balls, anime: doubleMode ? animeDouble() : animeOptions(null, playerTeam, isWild ? 'wild' : buildingProfile?.tier) });
    }
    if(buildWarnings.length)battle.log.unshift(...[...new Set(buildWarnings)]);
    battle._startedAt=Date.now();$('battle-settle')?.remove();document.querySelectorAll('.cfx-ball,.cfx-layer,.cfx-caption').forEach(n=>n.remove());
    battle.opponentTraining={version:OPPONENT_TRAINING.version,tier:buildingProfile.tier,members:enemyTeam.map(p=>p._opponentTraining||null)};
    const trained=battle.opponentTraining.members;const how=t=>t.source==='explicit'?'手填保留':t.source==='wild-zero'?'野生未训练':'按档培养';
    const totals=trained.reduce((a,t)=>{const k=how(t);a[k]=(a[k]||0)+1;return a;},{});
    battle.log.unshift('对手培养：'+Object.entries(totals).map(([k,n])=>k+' '+n+' 只').join('，')+'。');
    // Detailed roster readback is limited to standalone testing, never host story mode or the AI observation.
    const audit=$('training-audit');audit.hidden=EMBED||hostMode;if(!audit.hidden){$('training-lines').textContent=enemyTeam.map((p,i)=>{const t=trained[i],e=t.evs;return `${OFFICIAL_NAMES.name('species',p.originalSpeciesId||p.speciesId)} Lv.${p.level}｜${t.tier==='wild'?'野生':({novice:'新人',regular:'普通',veteran:'资深',leader:'馆主',ace:'精英',elite:'天王',champion:'冠军'}[t.tier]||t.tier)}｜${how(t)}${t.role?' · '+t.role:''}｜总计 ${t.total}\n体力 ${e.hp}　攻击 ${e.atk}　防御 ${e.def}　特攻 ${e.spa}　特防 ${e.spd}　速度 ${e.spe}`;}).join('\n\n');}
    browserAI.attach(battle, buildingProfile, {
      onStatus: (info, profile) => {
        if (battle?.aiProfile !== profile) return;
        showAIStatus($('ai-status'), info, profile);
        if (profile.manualTest && $('ai-status')) $('ai-status').textContent = $('ai-status').textContent.replace(/剧情AI/g, '测试AI');
        if ($('ai-status')) { $('ai-status').dataset.tier = profile.tier; $('ai-status').dataset.source = profile.source || ''; }
      }
    });
    // v1.3.9：敌方信息框的小标签：野生 / 对手名字（角色卡发来的），单机模式按野生 / 敌方
    const sideEl = $('e-side-label');
    if (sideEl) sideEl.textContent = String((cfg && cfg.rules?.sideLabel) || (battle.encounterType === 'wild' ? '野生' : '敌方')).slice(0, 6);
    after();
    if (!window.PKMPreview) void startBattleMusic();
    if (theaterOn()) { const ref = battle; animating = true; renderCommands(); document.querySelector('.arena')?.classList.add('ps-intro'); requestAnimationFrame(() => getTheater().intro().catch(err => console.warn('[ps-theater]', err)).finally(() => { if (battle === ref) { animating = false; after(); } })); }
    else if (!window.PKMPreview) requestAnimationFrame(() => {
      if (battle.double) { [0, 1].forEach(slot => { setTimeout(() => playSendOut(1, slot), slot * 180); setTimeout(() => playSendOut(0, slot), 300 + slot * 180); }); }
      else { playSendOut(1); setTimeout(() => playSendOut(0), 150); }
    });
    return true;
  }


  /* ---------- Team editor (Phase 2) ---------- */
  const NATURES = ['',...OFFICIAL_NAMES.entries('natures').map(x=>x.id)];
  const LS_KEY = 'pkm-custom-teams-v2';
  function resolveSpeciesId(text) { return OFFICIAL_NAMES.resolve('species',text); }
  function editorSpeciesId(row) {
    const text=row.querySelector('.f-species').value.trim(),meta=row._ownedMetadata;
    if(!meta?.speciesInputChanged&&meta?.sourceSpecies&&text===OFFICIAL_NAMES.name('species',meta.sourceSpecies))return meta.sourceSpecies;
    return resolveSpeciesId(text);
  }
  function pendingEditorIssues(row) { return Object.values(row._importIssues||{}).filter(Boolean).length; }
  function editorRoot(side) { return side === 'player' ? $('editor-player') : $('editor-enemy'); }
  function specFromPreset(key) {
    return PKMPresets.TRAINERS[key].party.map(p => ({ species: p.species, level: p.level, nature: p.nature || '', ability: p.ability || '', item: p.item || '', mechanic: p.mechanic || '', megaForm: p.megaForm || '', zType: p.zType || '', teraType: p.teraType || '', dynamaxForm: p.dynamaxForm || '', moves: p.moves.slice() }));
  }
  function loadEditorSpecs() {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (saved && Array.isArray(saved.player) && Array.isArray(saved.enemy)) return saved;
    } catch (_) {}
    return { player: specFromPreset('player'), enemy: specFromPreset('gym') };
  }
  function saveEditorSpecs(show) {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ player: readEditor('player'), enemy: readEditor('enemy') })); if (show) showValidate('已保存到本机浏览器。'); return true; } catch (e) { $('validate-msg').textContent='未保存：'+e.message; if (show) alert('保存失败：' + e.message); return false; }
  }
  function refreshMechanicOptions(row) {
    const sid = editorSpeciesId(row);
    const kind = row.querySelector('.f-mechanic').value;
    const detail = row.querySelector('.f-mechanic-detail');
    const prev = detail.value || detail.dataset.want || '';
    detail.innerHTML = '';
    const add = (value, label) => { const o = document.createElement('option'); o.value = value; o.textContent = label; detail.appendChild(o); };
    if (kind === 'mega') {
      const forms = PKMTeam.megaForms(sid);
      if (!forms.length) add('', '（该宝可梦无超级形态）'); else forms.forEach(f => add(f.id, zhSpecies(f.id, f.name)));
    } else if (kind === 'z') PKMMechanics.TYPES.forEach(t => add(t, OFFICIAL_NAMES.name('items',PKMMechanics.zCrystalForType(t))||('Ｚ招式·'+zhType(t))));
    else if (kind === 'tera') PKMMechanics.TYPES.forEach(t => add(t, `太晶·${PKMMechanics.TYPE_ZH[t]}`));
    else if (kind === 'dynamax') { add('', '普通极巨化'); if (PKMTeam.gmaxForm(sid)) add('gmax', '超极巨化'); }
    else add('', '无机制');
    detail.disabled = !kind;
    if ([...detail.options].some(o => o.value === prev)) detail.value = prev;
    detail.dataset.want = detail.value;
    return detail.value;
  }
  function refreshRowOptions(row) {
    const sid = editorSpeciesId(row);
    const dex = PKMBattle._dex[sid];
    const level = parseInt(row.querySelector('.f-level').value || '50', 10) || 50;
    const abilitySel = row.querySelector('.f-ability');
    const prevAbility = OFFICIAL_NAMES.resolve('abilities',abilitySel.value || abilitySel.dataset.want || '');
    abilitySel.innerHTML = '';
    (dex?.abilities || []).map(a=>OFFICIAL_NAMES.resolve('abilities',a)).filter(Boolean).forEach(a => { const o = document.createElement('option'); o.value = a; o.textContent = zhAbility(a); abilitySel.appendChild(o); });
    if(prevAbility){if(![...abilitySel.options].some(o=>o.value===prevAbility))abilitySel.add(new Option(zhAbility(prevAbility)+'（不属于本物种）',prevAbility));abilitySel.value=prevAbility;}
    const moveQuery=String(row.querySelector('.f-move-search')?.value||'').normalize('NFKC').trim();
    const allLegal=(dex ? PKMTeam.legalMoves(sid, level) : []).filter(m=>OFFICIAL_NAMES.has('moves',m.id));
    const legal = allLegal.filter(m=>!moveQuery||zhMove(m.id).normalize('NFKC').includes(moveQuery)||m.id.includes(moveQuery.toLowerCase()));
    row.querySelectorAll('.f-move').forEach(sel => {
      const prev = resolveMoveId(sel.value || sel.dataset.want || '');
      sel.innerHTML = '';
      const blank = document.createElement('option'); blank.value = ''; blank.textContent = '（自动配招）'; sel.appendChild(blank);
      for (const m of legal) {
        const o = document.createElement('option');
        o.value = m.id;
        o.textContent = `${zhMove(m.id, m.name)} · ${zhType(m.type)}/${zhCat(m.category)}${m.basePower ? ' 威力' + m.basePower : ''}（${m.learn.viaLabel.replaceAll('+', '、')}）`;
        sel.appendChild(o);
      }
      if (prev) {
        if (![...sel.options].some(o => o.value === prev)) {
          const o = document.createElement('option'); o.value = prev; o.textContent = zhMove(prev) + (PKMBattle._moves[prev]?' · '+zhType(PKMBattle._moves[prev].type):'') + (allLegal.some(m=>m.id===prev)?'（已选择）':'（原配置保留，请核对学习面）'); sel.appendChild(o);
        }
        sel.value = prev;
      }
    });
    const mechanicDetail = refreshMechanicOptions(row);
    const abInfo = window.PKMShowdownText?.abilities?.[normId(abilitySel.value)] || PKMMechanics.abilityInfo(abilitySel.value);
    abilitySel.title = abInfo ? translateText(`${abInfo.name}：${abInfo.desc}`) : '该特性效果尚未实现';
    const itemSel = row.querySelector('.f-item');
    if (itemSel) itemSel.title = translateText(window.PKMShowdownText?.items?.[itemSel.value]?.desc || '由原生规则内核结算携带效果。');
    row.querySelector('.f-note').textContent = dex
      ? (PKMTeam.hasLearnset(sid) ? `${zhSpecies(sid, dex.name)} · ${dex.types.map(zhType).join('/')} · 合法招式 ${legal.length} 个 · ${abInfo ? '特性已生效' : '特性效果尚未实现'}` : `${zhSpecies(sid, dex.name)} · 暂无第九代学习面（未校验）`)
      : '宝可梦不存在或形态未核验';
    if(pendingEditorIssues(row))row.querySelector('.f-note').textContent+=' · 导入含未核验项，重选前不会保存或开战';
  }
  function renderEditor(side, specs) {
    const rootEl = editorRoot(side);
    rootEl.innerHTML = '';
    specs.slice(0, 6).forEach((spec, i) => {
      const row = document.createElement('fieldset');
      row.className = 'team-row';
      row._ownedMetadata = { sourceSpecies: resolveSpeciesId(spec.species), speciesInputChanged:false, ivs: spec.ivs, evs: spec.evs, nickname: spec.nickname, shiny: spec.shiny, gender: spec.gender, captureId: spec.captureId };
      row._importIssues={};
      if(spec.species&&!row._ownedMetadata.sourceSpecies)row._importIssues.species=true;
      for(const[kind,field]of [['items','item'],['abilities','ability'],['natures','nature']])if(spec[field]&&!OFFICIAL_NAMES.resolve(kind,spec[field]))row._importIssues[field]=true;
      if(spec.moves!=null&&!Array.isArray(spec.moves))row._importIssues.moves=true;
      (Array.isArray(spec.moves)?spec.moves:[]).forEach((m,k)=>{if(m&&!resolveMoveId(m))row._importIssues['move'+k]=true;});
      row.innerHTML = `<legend>#${i + 1}</legend>
        <div class="row-main">
          <input class="f-species" list="species-list" placeholder="输入名称，如：皮卡丘">
          <input class="f-level" type="number" min="1" max="100" title="等级">
          <select class="f-nature" title="性格">${NATURES.map(n => `<option value="${n}">${n ? '性格：' + zhNature(n) : '性格：无修正'}</option>`).join('')}</select>
          <select class="f-ability" title="特性"></select>
          <select class="f-item" title="道具"><option value="">不携带道具</option>${OFFICIAL_NAMES.entries('items').map(i => `<option value="${i.id}">${i.name}</option>`).join('')}</select>
        </div>
        <div class="row-name-search"><input class="f-move-search" type="search" placeholder="搜索本只可学的官方招式名" aria-label="搜索可学招式"><input class="f-item-search" type="search" placeholder="搜索官方携带道具名" aria-label="搜索携带道具"></div>
        <div class="move-grid">
          ${[0, 1, 2, 3].map(() => `<select class="f-move"></select>`).join('')}
        </div>
        <div class="mechanic-row">
          <select class="f-mechanic" title="战斗机制"><option value="">机制：无</option><option value="mega">超级进化</option><option value="z">Ｚ招式</option><option value="dynamax">极巨化</option><option value="tera">太晶化</option></select>
          <select class="f-mechanic-detail" title="机制细节"></select>
        </div>
        <div class="f-note note"></div>`;
      rootEl.appendChild(row);
      row.querySelector('.f-species').value = resolveSpeciesId(spec.species) ? zhSpecies(resolveSpeciesId(spec.species)) : '';
      row.querySelector('.f-level').value = spec.level || 50;
      row.querySelector('.f-nature').value = OFFICIAL_NAMES.resolve('natures',spec.nature) || '';
      row.querySelector('.f-ability').dataset.want = OFFICIAL_NAMES.resolve('abilities',spec.ability) || '';
      row.querySelector('.f-item').value = OFFICIAL_NAMES.resolve('items',spec.item) || '';
      row.querySelector('.f-move-search').addEventListener('input',()=>refreshRowOptions(row));
      row.querySelector('.f-item-search').addEventListener('input',()=>{
        const sel=row.querySelector('.f-item'),prev=sel.value,query=row.querySelector('.f-item-search').value;
        sel.replaceChildren(new Option('不携带道具',''));
        for(const item of OFFICIAL_NAMES.search('items',query,{limit:1000}))sel.add(new Option(item.name,item.id));
        if(prev&&![...sel.options].some(o=>o.value===prev))sel.add(new Option(OFFICIAL_NAMES.name('items',prev)+'（已选择）',prev));
        sel.value=prev;
      });
      row.querySelector('.f-mechanic').value = spec.mechanic || '';
      row.querySelector('.f-mechanic-detail').dataset.want = spec.mechanic === 'mega' ? (spec.megaForm || '') : spec.mechanic === 'z' ? (spec.zType || '') : spec.mechanic === 'tera' ? (spec.teraType || '') : spec.mechanic === 'dynamax' ? (spec.dynamaxForm || '') : '';
      row.querySelectorAll('.f-move').forEach((sel, k) => { sel.dataset.want = resolveMoveId((spec.moves || [])[k]) || ''; });
      refreshRowOptions(row);
      row.querySelector('.f-species').addEventListener('change', () => {
        row._ownedMetadata.speciesInputChanged=true;
        const raw=row.querySelector('.f-species').value.trim();row._importIssues.species=!!raw&&!resolveSpeciesId(raw);
        refreshRowOptions(row);
        const sid = editorSpeciesId(row);
        const auto = PKMTeam.chooseAutoMoves(sid, parseInt(row.querySelector('.f-level').value || '50', 10) || 50);
        row.querySelectorAll('.f-move').forEach((sel, k) => { sel.dataset.want = auto[k] || ''; sel.value = auto[k] || ''; });
        saveEditorSpecs(false);
      });
      row.querySelector('.f-level').addEventListener('change', () => { refreshRowOptions(row); saveEditorSpecs(false); });
      row.querySelector('.f-mechanic').addEventListener('change', () => { refreshMechanicOptions(row); saveEditorSpecs(false); });
      row.addEventListener('change', event => {
        const el=event.target;
        for(const field of ['item','ability','nature'])if(el.classList?.contains('f-'+field))delete row._importIssues[field];
        const slot=[...row.querySelectorAll('.f-move')].indexOf(el);if(slot>=0){delete row._importIssues['move'+slot];delete row._importIssues.moves;}
        saveEditorSpecs(false);
      });
    });
  }
  function readEditor(side) {
    const specs = [];
    editorRoot(side).querySelectorAll('.team-row').forEach(row => {
      if(pendingEditorIssues(row))throw Error('保存的编队中有未核验名称或形态。已暂停保存与自定义开战；请在对应栏重选，或明确清空，不会自动丢招、卸物或替换物种。');
      const speciesText = row.querySelector('.f-species').value.trim();
      if (!speciesText) return;
      const sid = editorSpeciesId(row);
      if(!sid)throw Error('有未收录物种或未核验形态。已暂停保存与开战，请从官方名录重新选择。');
      const level = parseInt(row.querySelector('.f-level').value || '50', 10) || 50;
      let moves = [...row.querySelectorAll('.f-move')].map(sel => sel.value).filter(Boolean);
      if (!moves.length) moves = PKMTeam.chooseAutoMoves(sid, level);
      const mechanic = row.querySelector('.f-mechanic').value;
      const detail = row.querySelector('.f-mechanic-detail').value;
      specs.push({ ...(row._ownedMetadata?.sourceSpecies === sid ? { ivs: row._ownedMetadata.ivs, evs: row._ownedMetadata.evs, nickname: row._ownedMetadata.nickname, shiny: row._ownedMetadata.shiny, gender: row._ownedMetadata.gender, captureId: row._ownedMetadata.captureId } : {}), species: sid, level, nature: row.querySelector('.f-nature').value, ability: row.querySelector('.f-ability').value, item: row.querySelector('.f-item').value, mechanic, megaForm: mechanic === 'mega' ? detail : '', zType: mechanic === 'z' ? detail : '', teraType: mechanic === 'tera' ? detail : '', dynamaxForm: mechanic === 'dynamax' ? detail : '', moves });
    });
    return specs;
  }
  function buildValidated(spec, label,opponent=false) {
    const v = PKMTeam.validateTeam(spec);
    showValidate((v.errors.length ? `${label}错误：\n` + v.errors.join('\n') : '') + (v.warnings.length ? `\n${label}提示：\n` + v.warnings.join('\n') : ''));
    if (!v.ok) { alert(label + '队伍有问题：\n' + v.errors.map(translateText).join('\n')); return null; }
    return spec.map(p => createBattlePokemon(p.species, p.level, p.moves, { ...p, generateIdentity: true },opponent));
  }
  function showValidate(extra) {
    let pv,ev;try{pv=PKMTeam.validateTeam(readEditor('player'));ev=PKMTeam.validateTeam(readEditor('enemy'));}catch(e){$('validate-msg').textContent=e.message;return;}
    const lines = [];
    if (extra) lines.push(extra);
    lines.push(pv.ok ? '我方队伍：合法 ✓' : '我方队伍错误：\n' + pv.errors.join('\n'));
    lines.push(ev.ok ? '敌方队伍：合法 ✓' : '敌方队伍错误：\n' + ev.errors.join('\n'));
    for (const w of [...pv.warnings, ...ev.warnings]) lines.push('提示：' + w);
    $('validate-msg').textContent = lines.map(translateText).join('\n');
    $('validate-msg').style.whiteSpace = 'pre-wrap';
  }
  function randomSpec() {
    const pool = Object.entries(PKMBattle._dex)
      .filter(([id, sp]) => (sp.num >= 1 && sp.num <= 1025) && PKMTeam.hasLearnset(id) && (!sp.baseSpecies || normId(sp.baseSpecies) === id))
      .filter(([, sp]) => Object.values(sp.baseStats).reduce((a, b) => a + b, 0) >= 500)
      .map(([id]) => id);
    const team = [];
    const used = new Set();
    while (team.length < 6 && pool.length) {
      const id = pool[Math.floor(Math.random() * pool.length)];
      if (used.has(id)) continue;
      used.add(id);
      const level = 55 + Math.floor(Math.random() * 11);
      team.push({ species: id, level, nature: '', ability: PKMBattle._dex[id].abilities?.[0] || '', item: ['leftovers', 'lifeorb', 'focussash', 'heavydutyboots'][team.length % 4], moves: PKMTeam.chooseAutoMoves(id, level) });
    }
    team.forEach((spec, i) => {
      const forms = PKMTeam.megaForms(spec.species);
      if (i === 0 && forms.length) { spec.mechanic = 'mega'; spec.megaForm = forms[0].id; }
      else if (i === 1) { spec.mechanic = 'dynamax'; spec.dynamaxForm = PKMTeam.gmaxForm(spec.species) ? 'gmax' : ''; }
      else if (i === 2) { spec.mechanic = 'tera'; spec.teraType = PKMBattle._dex[spec.species].types[0]; }
    });
    return team;
  }

  async function init() {
    const [dex, moves, learnsets, zh, spriteMap] = await Promise.all([
      fetch('./src/data/pokedex.json?v=seven-tier-v71').then(r => r.json()),
      fetch('./src/data/moves.json?v=seven-tier-v71').then(r => r.json()),
      fetch('./src/data/learnsets.json?v=seven-tier-v71').then(r => r.json()),
      fetch('./src/data/zh-names.json?v=seven-tier-v71').then(r => r.ok ? r.json() : {}).catch(() => ({})),
      fetch('./src/data/sprite-map.json?v=1.3.20').then(r => r.ok ? r.json() : {}).catch(() => ({})),
      fetch('./src/data/levelup.json?v=1.3.2').then(r => r.ok ? r.json() : {}).then(x => { LEVELUP = x || {}; try { window.PKMTeam?.setLevelup?.(LEVELUP); } catch (_) {} }).catch(() => {}),
      fetch('./src/data/move-desc-zh.json?v=1.3.7').then(r => r.ok ? r.json() : {}).then(x => { if (window.PKMMoveInfo) PKMMoveInfo.setDesc(x); }).catch(() => {}),
    ]);
    ZH = OFFICIAL_NAMES.overlay(zh || {});
    SPRITES = spriteMap?.entries || {};
    SPRITE_FEET = {};
    SPRITE_FEETX = {};
    SPRITE_BODY = {};
    SPRITE_MOUTH = {};
    for (const e of Object.values(SPRITES)) {
      if (e.front) { SPRITE_FEET[e.front] = e.frontFeet; SPRITE_FEETX[e.front] = e.frontFeetX; SPRITE_BODY[e.front] = e.frontBody; SPRITE_MOUTH[e.front] = e.frontMouth; }
      if (e.back) { SPRITE_FEET[e.back] = e.backFeet; SPRITE_FEETX[e.back] = e.backFeetX; SPRITE_BODY[e.back] = e.backBody; SPRITE_MOUTH[e.back] = e.backMouth; }
      for (const side of ['front', 'back']) {
        const href = e[side];
        if (!href) continue;
        const u = new URL(href, document.baseURI).href;
        SPRITE_FEET[u] = e[side + 'Feet']; SPRITE_FEETX[u] = e[side + 'FeetX'];
        SPRITE_BODY[u] = e[side + 'Body']; SPRITE_MOUTH[u] = e[side + 'Mouth'];
      }
    }
    PKMBattle.setData(dex, moves);
    PKMTeam.setData(dex, moves, learnsets);PKMBattle._circuitLearnsets=learnsets;
    PKMBattle._dex = dex; PKMBattle._moves = moves;
    preloadItemSheet();
    buildTextPairs();
    const dl = $('species-list');
    Object.entries(dex)
      .filter(([id, sp]) => sp.num >= 1 && sp.num <= 1025 && (!sp.baseSpecies || normId(sp.baseSpecies) === id))
      .sort((a, b) => a[1].num - b[1].num)
      .forEach(([id, sp]) => { const o = document.createElement('option'); o.value = zhSpecies(id, sp.name); dl.appendChild(o); });
    mountOfficialCatalog($('official-name-catalog'));
    const specs = loadEditorSpecs();
    renderEditor('player', specs.player);
    renderEditor('enemy', specs.enemy);
    $('btn-save-teams').onclick = () => saveEditorSpecs(true);
    $('btn-validate').onclick = () => showValidate('');
    $('btn-random-player').onclick = () => { renderEditor('player', randomSpec()); saveEditorSpecs(false); showValidate('已随机生成我方队伍。'); };
    $('btn-reset-teams').onclick = () => { renderEditor('player', specFromPreset('player')); renderEditor('enemy', specFromPreset('gym')); saveEditorSpecs(false); showValidate('已恢复内置队伍。'); };
    initWorldControls();
    $('btn-start').onclick = () => startBattle(null).catch(e => alert(e.message));
    if(!EMBED){const opt=$('league-cores');try{opt.value=localStorage.getItem('kanto-circuit-workers')||'auto';}catch{}opt.onchange=()=>{try{localStorage.setItem('kanto-circuit-workers',opt.value);}catch{}};const start=$('league-start');start.onclick=()=>{if(animating||rosterChoice)return;const cfg=exhibition($('league-seat').value,$('league-rank').value,$('league-training').value);startBattle(cfg,true).catch(e=>alert(e.message));};}

    $('btn-config').onclick = () => {
      try {
        const raw = $('txt-config').value.replace(/<\/?PKM_BATTLE>/gi, '').trim();
        startBattle(JSON.parse(raw)).catch(e => alert('配置解析失败：' + e.message));
      } catch (e) { alert('配置解析失败：' + e.message); }
    };
    // URL config: ?config=<encodeURIComponent(JSON)>
    for (const id of ['p-sprite', 'e-sprite']) spriteResizeObserver?.observe($(id));
    const q = new URLSearchParams(location.search).get('config');
    if (window.PKMPreview) worldStore = new PKMWorldSave.Store(memoryStorage());
    dataReady = true;
    document.documentElement.dataset.aiTestReady = 'true';
    if (pendingHostConfig) { const cfg = pendingHostConfig; pendingHostConfig = null; startHostBattle(cfg); return; }
    if (q) { try { await startBattle(JSON.parse(q)); return; } catch (e) { $('log').textContent = e.message; } }
    if (EMBED) { $('log').textContent = '对战系统已就绪，正在等待角色卡发送对战配置……'; postHost('PKM_BATTLE_READY', hostVersions()); return; }
    // Standalone tests start only on the user's explicit click. The existing
    // opt-in effects preview still initializes its visual fixture as before.
    if (new URLSearchParams(location.search).has('fxpreview')) { await startBattle(null); return; }
    $('log').textContent = '选择队伍和电脑 AI 档位后，点击“开始对战”。';
    $('command-title').textContent = '选择档位后开始测试';
    $('command-status').textContent = '切换档位后，点击“开始对战”生效。';
    $('encounter-tag').textContent = '独立测试 · 等待开始';
    for (const id of ['command-fight','command-switch','command-balls','command-items']) $(id).disabled = true;
  }

  async function startHostBattle(cfg) {
    try { if (await startBattle(cfg)) postHost('PKM_BATTLE_STARTED', { ok: true, selectedPlayerSlots:battle.teams[0].map(p=>p.hostSlot), playerCount:battle.teams[0].length }); }
    catch (e) {
      console.warn('[PKM] bad config', e);
      if (cfg?.host?.tag) hostTag = cfg.host.tag;
      $('log').textContent = '对战配置有误：' + e.message;
      postHost('PKM_BATTLE_ERROR', { message: String(e.message || e) });
    }
  }
  // SillyTavern host -> simulator（数据未加载完时先排队，加载完再开战）
  window.addEventListener('message', ev => {
    const d = ev.data || {};
    if (d.type === 'PKM_BATTLE_CONFIG' && d.payload) {
      if (!dataReady) { pendingHostConfig = d.payload; return; }
      startHostBattle(d.payload);
    } else if (d.type === 'PKM_BATTLE_PING') postHost(dataReady ? 'PKM_BATTLE_READY' : 'PKM_BATTLE_LOADING', hostVersions());
  });

  // Preview is opt-in and visual-only: no battle.turn(), results, or save writes.
  if (new URLSearchParams(location.search).has('fxpreview')) {
    document.documentElement.classList.add('fx-preview-mode');
    let previewMon = null, previewBusy = false;
    window.PKMPreview = {
      ready: () => !!battle,
      set(options = {}) {
        if (!battle || previewBusy) return false;
        const arena = document.querySelector('.arena'); arena.classList.add('fx-preview-arena');
        PKMFieldFX.sync(arena, {weather:options.weather, field:{terrain:options.terrain}});
        PKMFieldFX.configure(arena, {intensity:Number(options.intensity || 1),paused:!!options.paused});
        const id = ['pikachu','charizard','venusaur','cinderace','urshifu','urshifurapidstrike'].includes(options.species) ? options.species : 'pikachu';
        const form = ['normal','dynamax','gmax'].includes(options.form) ? options.form : 'dynamax';
        previewMon = PKMBattle.createPokemon(id, 50, ['tackle']);
        previewMon.dynamaxed = form !== 'normal'; previewMon.dynamaxForm = form === 'gmax' ? 'gmax' : '';
        if (form === 'gmax' && PKMBattle._dex[id+'gmax']) previewMon.speciesId = id+'gmax';
        setSprite($('p-sprite'), previewMon, true);
        $('field-state').textContent = '效果预览 · 不消耗回合 / 不写入存档';
        return true;
      },
      arcs() { PKMFieldFX.configure(document.querySelector('.arena'),{arcs:true}); },
      async transform() {
        if(!previewMon||previewBusy||!previewMon.dynamaxed)return false;
        previewBusy=true;
        const final={...previewMon},normal={...previewMon,speciesId:previewMon.originalSpeciesId||previewMon.speciesId,dynamaxed:false,dynamaxForm:''};
        try{setSprite($('p-sprite'),normal,true);await waitMs(120);const url=spriteUrlForSnapshot(final,0);await runTransformPhases(0,'dynamax',{gmax:final.dynamaxForm==='gmax',newUrl:url,nextSprite:final});setSprite($('p-sprite'),final,true);return true;}finally{previewBusy=false;}
      },
      thunder() { PKMFieldFX.configure(document.querySelector('.arena'),{thunder:true}); },
      replayTerrain() { PKMFieldFX.configure(document.querySelector('.arena'),{replayTerrain:true}); },
      async attack(kind='physical') {
        if (!previewMon || previewBusy) return false;
        previewBusy=true;
        try {
          if(kind==='hit') animateImg(0,'fx-hit',720);
          else if(kind==='special') { castImg(0,'Fire'); playMoveFx(0,{type:'Fire',category:'Special',target:'normal'}); }
          else { animateImg(0,'fx-attack',680); playMoveFx(0,{type:'Normal',category:'Physical',target:'normal'}); }
          await waitMs(1100); return true;
        } finally { previewBusy=false; }
      }
    };
  }

  init().catch(e => { $('log').textContent = '数据加载失败：' + e.message + '\n（请通过网页服务打开本页，不要直接双击文件）'; });
})();
