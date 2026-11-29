// SPDX-License-Identifier: MIT
// 无界面对战基准（tactician-v2 附带）：用仓库里真正的对战引擎 + AI 自动对打，统计 AI 胜率与每回合决策耗时。
// 被测 AI 固定在引擎的“对手”一侧；“玩家”一侧是脚本或另一份代码里的 AI。每对随机队伍交换阵营各打一场，抵消队伍强弱。
//
//   node tools/expert/bench.mjs --tier leader --scn mid --opp greedy --pairs 40 --seed 41
//
//   --tier   wild|novice|regular|veteran|leader|ace|elite|champion|master
//   --scn    early(2v2 Lv10) | mid(3v3 Lv28) | late(4v4 Lv42) | full(6v6 Lv50) | mid6(6v6 Lv30)
//   --opp    greedy（永远点伤害最高的招式）| smart（会换人、会用变化招式的脚本）| ai:<另一份仓库目录>[:notac][:<tier>]
//   --pairs  队伍对数（对局数 = 2 × pairs）    --seed  随机种子（同种子 = 同一批队伍）
//   --notac  关闭战术层（只剩原搜索）          --pure  只用战术层、跳过搜索（快，适合大样本）
//   --flags  '{"fast":0}' 之类的 JSON，写进 globalThis.__TAC_FLAGS（fast=搜索预算毫秒，0=关闭快速通道；ply2=第二回合比较层数）
//   --out f.json  逐局结果    --trace loss|all [--tracefile f]  逐回合记录（各行动的战术价值、实际选择）
// 输出一行 JSON：games / wins / rate（AI 胜率）/ margin（终局双方剩余体力比例之差）/ msPerDecision / fastShare（走了快速通道的决策占比）/ errors。
// 队伍：关都第一世代里按场景抽取，招式为该等级最后学会的 4 个升级招式，不带道具。
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import {pathToFileURL} from 'url';
const args = {}; for (let i = 2; i < process.argv.length; i++) { const a = process.argv[i]; if (a.startsWith('--')) { const k = a.slice(2), v = process.argv[i + 1]; if (v === undefined || v.startsWith('--')) args[k] = true; else { args[k] = v; i++; } } }
const ROOT = path.resolve(process.env.PBN_ROOT || args.root || path.join(path.dirname(new URL(import.meta.url).pathname), '../..'));
const tier = args.tier || 'regular', scn = args.scn || 'mid', oppSpec = args.opp || 'greedy', pairs = Number(args.pairs || 5), seed0 = Number(args.seed || 1);
globalThis.window = globalThis; globalThis.self = globalThis;
const WARP = Number(process.env.WARP || 1); if (WARP !== 1) { const real = performance.now.bind(performance), t0w = real(); performance.now = () => t0w + (real() - t0w) * WARP; }
const realFetch = globalThis.fetch;
globalThis.fetch = async (u, o) => { const s = String(u); if (s.startsWith('file:')) { const p = decodeURIComponent(new URL(s).pathname); const buf = fs.readFileSync(p); return new Response(buf, {status: 200, headers: {'content-type': p.endsWith('.wasm') ? 'application/wasm' : 'application/json'}}); } return realFetch(u, o); };
const scripts = ['src/data/official-names.js', 'src/engine/name-policy.js', 'src/engine/opponent-training.js', 'st-bridge/gender.js', 'st-bridge/battle-mechanics.js', 'src/engine/gear-resolve.js', 'st-bridge/ability-random.js', 'src/engine/ability-choice.js', 'src/engine/typechart.js', 'src/engine/mechanics.js', 'src/ui/mechanic-items.js', 'src/engine/move-lifecycle.js', 'src/engine/ps-move-data.js', 'src/engine/move-scripts.js', 'src/engine/team-selection.js', 'src/engine/battle.js', 'src/engine/showdown/ps-engine.js', 'src/engine/showdown/rule-text.js', 'src/engine/field-environment.js', 'src/engine/anime-mode.js', 'src/engine/battle-showdown-adapter.js', 'src/engine/team.js', 'src/data/presets.js'];
const _log = console.log, _warn = console.warn; console.log = () => {}; console.warn = () => {};
for (const s of scripts) { try { vm.runInThisContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), {filename: s}); } catch (e) { console.error('load fail', s, String(e.message).slice(0, 200)); } }
const J = n => JSON.parse(fs.readFileSync(`${ROOT}/src/data/${n}.json`));
const dex = J('pokedex'), moves = J('moves'), learnsets = J('learnsets'), levelup = J('levelup');
PKMBattle.setData(dex, moves); PKMTeam.setData(dex, moves, learnsets); PKMTeam.setLevelup?.(levelup); PKMBattle._circuitLearnsets = learnsets; PKMBattle._dex = dex; PKMBattle._moves = moves;
async function loadAI(root, tag) {
  const u = (p, q) => pathToFileURL(`${root}/src/ai/${p}`).href + q;
  const bv = await import(u('battle-view.mjs', '?v=20261118-ai-elite-v3&cmd=kanto-crown-v72'));
  const prof = await import(u('profile.mjs', '?v=npc-tier-wiring-v1&cmd=kanto-crown-v72'));
  const worker = await import(u('search-worker.mjs', '?v=x'));
  const rp = await import(u('replacement-policy.mjs', '?v=public-reserves-v71&expert=human-prior-v2'));
  const council = await import(u('circuit/council.mjs', '?v=crown-72&expert=human-prior-v2'));
  const fr = await import(u('expert/foe-reads.mjs', '?v=foe-reads-v1'));
  const env = await worker.boot(); if (!env.native) console.error('WASM not loaded:', env.wasmError);
  let tac = null; try { tac = await import(u('expert/tactician.mjs', '?v=' + (process.env.TACQ || 'tactician-v2'))); } catch (e) {}
  return {bv, prof, worker, rp, council, fr, env, tag, tac};
}
const AI = await loadAI(ROOT, 'main');
let OPP = null, oppNoTac = false, oppTier = tier;
if (oppSpec.startsWith('ai:')) { const [, r, ...flags] = oppSpec.split(':'); OPP = r === '.' || path.resolve(r) === ROOT ? AI : await loadAI(path.resolve(r), 'opp'); oppNoTac = flags.includes('notac'); const t = flags.find(f => AI.prof.TIERS[f]); if (t) oppTier = t; }
console.log = _log; console.warn = _warn;
let TRACE = null; const mainNoTac = !!args.notac, FLAGS = args.flags ? JSON.parse(args.flags) : null, OPPFLAGS = args.oppflags ? JSON.parse(args.oppflags) : null;
function withFlags(noTac, flags, fn) { const prev = globalThis.__PKM_NO_TACTICIAN, pf = globalThis.__TAC_FLAGS; globalThis.__PKM_NO_TACTICIAN = noTac; globalThis.__TAC_FLAGS = flags || undefined; try { return fn(); } finally { globalThis.__PKM_NO_TACTICIAN = prev; globalThis.__TAC_FLAGS = pf; } }

// ---------------- teams
const POOLS = {
  early: 'bulbasaur charmander squirtle pidgey rattata spearow ekans pikachu sandshrew nidoranf nidoranm clefairy vulpix jigglypuff zubat oddish paras venonat diglett meowth psyduck mankey growlithe poliwag abra machop bellsprout tentacool geodude ponyta slowpoke magnemite doduo seel grimer shellder gastly drowzee krabby voltorb cubone koffing rhyhorn horsea goldeen staryu eevee onix'.split(' '),
  mid: 'ivysaur charmeleon wartortle butterfree beedrill pidgeotto raticate fearow arbok pikachu sandslash nidorina nidorino clefairy vulpix wigglytuff golbat gloom parasect venomoth dugtrio persian golduck primeape growlithe poliwhirl kadabra machoke weepinbell tentacruel graveler ponyta slowpoke magneton farfetchd dodrio seel grimer cloyster haunter onix hypno kingler voltorb exeggcute marowak hitmonlee hitmonchan lickitung koffing rhyhorn tangela seadra seaking staryu mrmime scyther jynx electabuzz magmar pinsir tauros eevee porygon omanyte kabuto snorlax dratini'.split(' '),
  late: 'venusaur charizard blastoise butterfree beedrill pidgeot raticate arbok raichu sandslash nidoqueen nidoking clefable ninetales wigglytuff vileplume parasect venomoth dugtrio persian golduck primeape arcanine poliwrath alakazam machamp victreebel tentacruel golem rapidash slowbro magneton dodrio dewgong muk cloyster gengar hypno kingler electrode exeggutor marowak hitmonlee hitmonchan weezing rhydon chansey tangela kangaskhan seaking starmie mrmime scyther jynx electabuzz magmar pinsir tauros gyarados lapras vaporeon jolteon flareon omastar kabutops aerodactyl snorlax dragonite'.split(' '),
};
const SCN = {early: {n: 2, lv: 10, pool: 'early'}, mid: {n: 3, lv: 28, pool: 'mid'}, late: {n: 4, lv: 42, pool: 'late'}, full: {n: 6, lv: 50, pool: 'late'}, mid6: {n: 6, lv: 30, pool: 'mid'}}[scn];
let rs = (seed0 * 2654435761) >>> 0; const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 4294967296; };
// level-up move set: the last four learned, but at least two damaging moves when the species has them (how a trainer in the story is usually written)
function levelMoves(s, lv) {
  const all = []; for (const [l, m] of levelup[s] || []) if (l <= lv && moves[m] && !all.includes(m)) all.push(m);
  if (args.moveset === 'auto' || !all.length) return PKMTeam.chooseAutoMoves(s, lv);
  let set = all.slice(-4); const dmg = m => moves[m].category !== 'Status' && (moves[m].basePower > 0 || moves[m].damage);
  const sp = dex[s], phys = sp.baseStats.atk >= sp.baseStats.spa;
  const score = m => { const x = moves[m]; return (x.basePower || 40) * (sp.types.includes(x.type) ? 1.5 : 1) * ((x.category === 'Physical') === phys ? 1.15 : 1) * (x.accuracy === true ? 1 : x.accuracy / 100); };
  const pool = all.filter(m => dmg(m) && !set.includes(m)).sort((a, b) => score(b) - score(a));
  while (set.filter(dmg).length < 2 && pool.length) { const i = set.findIndex(m => !dmg(m)); if (i < 0) break; set[i] = pool.shift(); }
  return set;
}
function makeTeamSpec() { const P = POOLS[SCN.pool].filter(s => dex[s]), pick = new Set(); while (pick.size < SCN.n) pick.add(P[(rnd() * P.length) | 0]); return [...pick].map(s => ({s, level: SCN.lv + ((rnd() * 3) | 0) - 1, moves: null})).map(x => ({...x, moves: levelMoves(x.s, x.level)})); }
const build = spec => spec.map(x => PKMBattle.createPokemon(x.s, x.level, x.moves, {generateIdentity: false}));
function mirror(b) {
  const swap = s => 1 - s;
  return new Proxy(b, {get(t, k) {
    if (k === 'teams') return [t.teams[1], t.teams[0]];
    if (k === 'activeSlots') return [t.activeSlots[1], t.activeSlots[0]];
    if (k === 'mechanicUsed') return [t.mechanicUsed?.[1] || {}, t.mechanicUsed?.[0] || {}];
    if (k === 'field') return {...t.field, sides: t.field.sides ? [t.field.sides[1], t.field.sides[0]] : t.field.sides};
    if (k === 'cur') return (s, slot) => t.cur(swap(s), slot);
    if (k === 'activeMons') return s => t.activeMons(swap(s));
    const v = t[k]; return typeof v === 'function' ? v.bind(t) : v;
  }});
}
// ---------------- scripted "human" proxies (side 0). They see their own team and what the damage preview shows.
function eff(ps, type, p) { try { if (!ps.dex.getImmunity(type, p)) return 0; return Math.pow(2, ps.dex.getEffectiveness(type, p)); } catch (e) { return 1; } }
function estFracM(ps, src, tgt, m) {
  if (!m || m.category === 'Status') return 0;
  let bp = m.basePower; if (!bp) { if (m.damage === 'level') return Math.min(1.2, src.level / Math.max(1, tgt.hp)) * (eff(ps, m.type, tgt) > 0 ? 1 : 0); if (typeof m.damage === 'number') return Math.min(1.2, m.damage / Math.max(1, tgt.hp)); bp = 50; }
  if (Array.isArray(m.multihit)) bp *= 3; else if (m.multihit) bp *= m.multihit;
  const phys = m.category === 'Physical', A = src.getStat(phys ? 'atk' : 'spa', false, true) * (phys && src.status === 'brn' ? .5 : 1), D = tgt.getStat(phys ? 'def' : 'spd', false, true);
  const base = Math.floor(Math.floor(Math.floor(2 * src.level / 5 + 2) * bp * A / Math.max(1, D)) / 50) + 2;
  const d = base * (src.hasType(m.type) ? 1.5 : 1) * eff(ps, m.type, tgt) * .925 * (m.accuracy === true ? 1 : m.accuracy / 100);
  return Math.min(1.2, d / Math.max(1, tgt.hp));
}
const estFrac = (ps, src, tgt, mid) => estFracM(ps, src, tgt, ps.dex.moves.get(mid));
// what the player can guess about the foe's attacks: revealed moves + a generic STAB move of each of its types
function threat(ps, foe, me, native) {
  let t = 0; for (const x of native?._aiPublicMoves || []) t = Math.max(t, estFrac(ps, foe, me, x.id));
  for (const ty of foe.getTypes()) { const phys = foe.getStat('atk', false, true) >= foe.getStat('spa', false, true); t = Math.max(t, estFracM(ps, foe, me, {category: phys ? 'Physical' : 'Special', basePower: foe.level < 20 ? 45 : foe.level < 36 ? 65 : 85, type: ty, accuracy: true}) * .8); }
  return t;
}
function proxyMove(b, kind, rng, st) {
  const ps = b._ps, me = ps.sides[0].active[0], foe = ps.sides[1].active[0], nat = b.cur(0), natFoe = b.cur(1);
  const acts = AI.bv.legalActions(b._mirror, 1, 0).filter(a => !a.mechanic);
  const mv = acts.filter(a => a.kind === 'move'), sws = acts.filter(a => a.kind === 'switch');
  if (!mv.length) return acts[0] || {kind: 'pass'};
  const thr = threat(ps, foe, me, natFoe), faster = me.getStat('spe', false, true) >= foe.getStat('spe', false, true);
  const score = a => {
    if (a.struggle) return .05; const mid = nat.moves[a.index]?.id, m = ps.dex.moves.get(mid); let f = estFrac(ps, me, foe, mid);
    if (m.category !== 'Status') { if (f >= 1) f = 1.2 + (m.priority > 0 ? .3 : 0); if (m.flags?.recharge && f < 1) f *= .6; if (m.flags?.charge && f < 1) f *= .55; if (m.selfdestruct) f *= me.hp < me.maxhp * .3 ? .9 : .3; return f; }
    if (kind === 'greedy') return .01;
    const best = Math.max(0, ...mv.map(x => x.struggle ? 0 : estFrac(ps, me, foe, nat.moves[x.index]?.id)));
    if (m.status && !foe.status && foe.hp > foe.maxhp * .5 && best < .6) { const immune = (m.status === 'par' && (foe.hasType('Electric') || m.type === 'Electric' && foe.hasType('Ground'))) || (['psn', 'tox'].includes(m.status) && (foe.hasType('Poison') || foe.hasType('Steel'))) || (m.status === 'brn' && foe.hasType('Fire')) || (m.flags?.powder && foe.hasType('Grass')); if (immune) return 0; return (m.status === 'slp' ? .75 : m.status === 'par' ? .5 : .4) * (m.accuracy === true ? 1 : m.accuracy / 100); }
    if (m.heal && me.hp < me.maxhp * .45 && thr < .45) return .7;
    if (m.boosts && m.target === 'self' && me.hp > me.maxhp * .7 && thr < .35 && !(st.boosted >= 2)) { const up = Math.max(m.boosts.atk || 0, m.boosts.spa || 0, (m.boosts.spe || 0) * .6); return up > 0 ? .3 + .12 * up : .02; }
    return .02;
  };
  const sc = mv.map(score), bi = sc.indexOf(Math.max(...sc)), best = mv[bi];
  if (kind === 'greedy') return best;
  if (kind === 'smart' && sws.length && !st.justSwitched) {
    const bestDmg = Math.max(0, ...mv.map(x => x.struggle ? 0 : estFrac(ps, me, foe, nat.moves[x.index]?.id)));
    const doomed = thr >= 1 && !(faster && bestDmg >= 1), useless = sc[bi] < .25;
    if (doomed || useless) {
      let pick = null, pv = -1e9;
      for (const a of sws) { const q = ps.sides[0].pokemon.find(x => x.set._nativeIndex === a.index); if (!q) continue; const off = Math.max(0, ...q.moveSlots.map(s => estFrac(ps, q, foe, s.id))), tk = threat(ps, foe, q, natFoe); if (tk < .45 && off >= .3) { const v = off - tk; if (v > pv) { pv = v; pick = a; } } }
      if (pick && (useless || me.hp > me.maxhp * .35)) return pick;
    }
  }
  if (kind === 'smart' && rng() < .04) return mv[(rng() * mv.length) | 0];
  return best;
}
function proxyReplace(b, kind) {
  const ps = b._ps, foe = ps.sides[1].active[0], natFoe = b.cur(1), opts = b.replacementOptions();
  const bs = opts.map(i => { const q = ps.sides[0].pokemon.find(x => x.set._nativeIndex === i); if (!q || !foe) return 0; const off = Math.max(0, ...q.moveSlots.map(s => estFrac(ps, q, foe, s.id))); return kind === 'smart' ? off - .7 * threat(ps, foe, q, natFoe) + (q.getStat('spe', false, true) >= foe.getStat('spe', false, true) ? .1 : 0) : off; });
  return opts[bs.indexOf(Math.max(...bs))];
}
// ---------------- AI drivers (either side), with the same turn memory the browser coordinator keeps
function makeDriver(M, b, side, tierName, noTac, flags, pure) {
  const B = side === 1 ? b : b._mirror;
  const profile = {tier: tierName, label: M.prof.TIERS[tierName].label, settings: {...M.prof.TIERS[tierName]}, style: 'balanced', intent: 'serious'};
  const st = {memory: {at: b.turnCount, switchRuns: [0, 0], recent: [], foeReads: []}, planned: null, foeMem: {pending: null, reads: []}, ms: 0, n: 0, tac: 0, errs: [], modes: {}, sw: 0};
  const db = {dex, moves, learnsets};
  function sync() {
    if (b.turnCount <= st.memory.at) return;
    const consecutive = b.turnCount === st.memory.at + 1, p = st.planned; let switched = false; const recent = [];
    try { if (consecutive && side === 1) M.fr.settleFoeRead(st.foeMem, b._ps, 0); else st.foeMem.pending = null; } catch (_) { st.foeMem.pending = null; }
    if (p && p.turn === st.memory.at && consecutive) {
      if (p.action.kind === 'switch' && B.activeSlots[1][0] === p.action.index && p.from !== p.action.index && B.teams[1][p.from]?.hp > 0) { switched = true; recent.push({turn: p.turn, slot: 0, kind: 'switch', from: p.from, to: p.action.index}); }
      else if (p.action.kind === 'move') recent.push({turn: p.turn, slot: 0, kind: 'move', index: p.action.index});
    }
    st.memory = {at: b.turnCount, switchRuns: [switched ? (st.memory.switchRuns[0] || 0) + 1 : 0, 0], recent: [...st.memory.recent, ...recent].filter(r => b.turnCount - r.turn <= 4).slice(-12), foeReads: st.foeMem.reads.slice(-24)}; st.planned = null;
  }
  return {st,
    decide(seed) {
      sync();
      return withFlags(noTac, flags, () => {
        const view = M.bv.observation(B, profile, st.memory), t0 = performance.now();
        let r = null;
        if (pure) { const tp = M.tac.tacticianPolicy(view, {dex, moves, learnsets, levelup}, {tier: tierName, seed, actionKey: M.bv.actionKey}); if (tp?.policy?.length) { let g = (seed ^ 0x2f6b1d) >>> 0; g = (Math.imul(g, 1664525) + 1013904223) >>> 0; let roll = g / 4294967296 * tp.policy.reduce((n, p) => n + p.weight, 0), key = tp.policy[0].key; for (const p of tp.policy) { roll -= p.weight; if (roll <= 0) { key = p.key; break; } } const a = view.legal[0].find(a => M.bv.actionKey(a) === key) || view.legal[0][0]; r = {actions: [a], info: {mode: 'pure', tactician: tp.info, policy: tp.policy}}; } }
        if (!r) r = M.worker.decide(view, M.env, {seed}); st.ms += performance.now() - t0; st.n++;
        if (TRACE && side === 1) { const me = view.own[view.active[0][0]], foe = view.opponent[view.active[1][0]]; const nm = k => { const [kind, i] = k.split(':'); return kind === 'move' ? (me.moves[+i]?.id || k) : kind === 'switch' ? '>' + view.own[+i].species : k; };
          let tv = ''; try { const t = M.tac?.tacticianValues(view, {dex, moves, learnsets, levelup}, {tier: tierName, seed, actionKey: M.bv.actionKey}); if (t) tv = [...t.values].sort((a, b) => b[1] - a[1]).map(([k, v]) => nm(k) + '=' + v.toFixed(2)).join(' '); } catch (e) { tv = 'ERR ' + e.message; }
          TRACE.push(`T${view.turn} ${me.species} ${me.hp}/${me.maxHp}${me.status ? '[' + me.status + ']' : ''} vs ${foe.species} ${foe.hpPercent}%${foe.status ? '[' + foe.status + ']' : ''} | pick ${nm(M.bv.actionKey(r.actions[0]))} | pol ${(r.info.policy || []).slice(0, 3).map(p => nm(p.key) + ':' + p.weight.toFixed(2)).join(' ')} | tac ${tv}`); }
        const legal = M.bv.legalActions(B, 1, 0); let action = legal.find(a => M.bv.actionKey(a) === M.bv.actionKey(r.actions[0])) || r.actions[0];
        if (r.info?.tactician || (r.info?.tacticalNotes || []).some(s => /战术层/.test(s))) st.tac++; if (r.info?.tactician?.fast) st.fast = (st.fast || 0) + 1;
        for (const s of r.info?.reasons || []) if (/战术层跳过/.test(s)) st.errs.push(s);
        st.modes[r.info?.mode] = (st.modes[r.info?.mode] || 0) + 1; if (action.kind === 'switch') st.sw++;
        if (side === 1 && r.info?.foePredict) try { M.fr.armFoeRead(st.foeMem, r.info.foePredict, b._ps); } catch (_) {}
        st.planned = {turn: b.turnCount, from: B.activeSlots[1][0], action: {kind: action.kind, index: action.index}};
        return action;
      });
    },
    replace(seed) {
      return withFlags(noTac, flags, () => {
        const candidates = B.teams[1].map((p, i) => ({p, i})).filter(({p, i}) => p.hp > 0 && !p.fainted && !B.activeSlots[1].includes(i)).map(({i}) => i);
        if (!candidates.length) return -1;
        const view = M.bv.replacementObservation(B, profile), request = {totalSlots: 1, switchesLeft: 1, passesLeft: 0, slots: [{slot: 0, kind: 'switch', phase: 'faint', candidates}]};
        const plans = M.rp.rankReplacementPlans(view, request, db), slot = request.slots[0];
        if (!['novice', 'wild'].includes(tierName) && view.opponent[view.active[1][0]]?.hpPercent > 0) {
          const safe = plans.filter(x => x.actions[0]?.kind === 'switch' && !x.details[0]?.entryDeath), near = safe.filter(x => x.score >= safe[0].score - 22);
          if (near.length > 1) { const ids = near.map(x => x.actions[0].index), base = ids[0]; try { const pick = M.council.chooseReserve(view, db, ids, null, seed, base), row = near.find(x => x.actions[0].index === pick); if (row && pick !== base) { row.score = safe[0].score + .01; plans.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key)); } } catch {} }
        }
        let g = seed >>> 0; const rng = () => { g = (Math.imul(g, 1664525) + 1013904223) >>> 0; return g / 4294967296; };
        return M.rp.chooseReplacementPlan(plans, view.profile, {rng}).actions.find(a => a.kind === 'switch')?.index ?? candidates[0];
      });
    }};
}
function play(specAI, specP, seed) {
  const b = new PKMBattle.Battle(build(specP), build(specAI), {double: false, difficulty: 'hard', encounterType: 'trainer', seed});
  b._mirror = mirror(b);
  let gs = (seed ^ 0x9e3779b9) >>> 0; const rng = () => { gs = (Math.imul(gs, 1664525) + 1013904223) >>> 0; return gs / 4294967296; };
  const ai = makeDriver(AI, b, 1, tier, mainNoTac, FLAGS, !!args.pure), opp = OPP ? makeDriver(OPP, b, 0, oppTier, oppNoTac, OPPFLAGS, !!args.opppure) : null, pst = {justSwitched: false, boosted: 0};
  let planned = null;
  const repl = () => ai.replace((seed * 31 + b.turnCount * 977) >>> 0);
  b.aiController = {consume: () => planned, replacement: repl, replacements: () => [{kind: 'switch', index: repl(), slot: 0}], replacementFailure: () => {}};
  b.aiObserver = {see: p => { if (p) AI.bv.rememberPublic(p); }};
  for (const s of [0, 1]) for (const p of b.activeMons(s)) AI.bv.rememberPublic(p);
  let guard = 0;
  while (b.winner === null && guard++ < 400) {
    if (b.pendingSwitch !== null) { b.forceSwitch(opp ? opp.replace((seed * 37 + b.turnCount * 811) >>> 0) : proxyReplace(b, oppSpec)); pst.justSwitched = false; continue; }
    const s = (seed * 7919 + b.turnCount * 104729) >>> 0;
    planned = ai.decide(s);
    let pa; if (opp) pa = opp.decide(s ^ 0x5bd1e995); else { pa = proxyMove(b, oppSpec, rng, pst); pst.justSwitched = pa.kind === 'switch'; }
    if (TRACE) TRACE.push(`   player: ${pa.kind === 'move' ? b.cur(0).moves[pa.index]?.id : '>' + b.teams[0][pa.index]?.speciesId}`);
    const t = b.turnCount; b.turn(pa); if (b.turnCount === t && b.winner === null && b.pendingSwitch === null) { /* no progress */ if (guard > 380) break; }
  }
  const hp = side => b.teams[side].reduce((n, p) => n + Math.max(0, p.hp) / p.maxHp, 0) / b.teams[side].length;
  return {winner: b.winner, turns: b.turnCount, margin: +(hp(1) - hp(0)).toFixed(3), ms: ai.st.n ? ai.st.ms / ai.st.n : 0, n: ai.st.n, tac: ai.st.tac, fast: ai.st.fast || 0, errs: ai.st.errs, sw: ai.st.sw, modes: ai.st.modes};
}
const modeAgg = {}; const agg = {g: 0, w: 0, m: 0, ms: 0, n: 0, tac: 0, fast: 0, sw: 0, turns: 0, errs: 0, draws: 0}, results = [], t0 = Date.now(), errSamples = [];
const _l = console.log; 
for (let p = 0; p < pairs; p++) {
  const A = makeTeamSpec(), B = makeTeamSpec(), base = (seed0 * 100003 + p * 17) >>> 0;
  for (const [ta, tb, k] of [[A, B, 0], [B, A, 1]]) {
    let r; console.log = () => {}; console.warn = () => {}; if (args.trace) TRACE = [`=== pair ${p}${'ab'[k]} AI: ${ta.map(x => x.s + ' L' + x.level + ' ' + x.moves.join('/')).join(' | ')}  ||  PLAYER: ${tb.map(x => x.s + ' L' + x.level + ' ' + x.moves.join('/')).join(' | ')}`];
    try { r = play(ta, tb, base + k); } catch (e) { console.log = _l; console.error('game error', String(e.stack || e).slice(0, 600)); agg.errs++; continue; } finally { console.log = _l; console.warn = _warn; }
    if (TRACE && (args.trace === 'all' || (args.trace === 'loss' && r.winner !== 1))) { TRACE.push(`=== ${r.winner === 1 ? 'AI WON' : 'AI LOST'} margin ${r.margin}`); fs.appendFileSync(args.tracefile || 'trace.txt', TRACE.join('\n') + '\n\n'); }
    if (r.winner === null) { agg.draws++; continue; }
    agg.g++; agg.w += r.winner === 1 ? 1 : 0; agg.m += r.margin; agg.ms += r.ms * r.n; agg.n += r.n; agg.tac += r.tac; agg.fast += r.fast || 0; for (const [k, n] of Object.entries(r.modes || {})) modeAgg[k] = (modeAgg[k] || 0) + n; agg.sw += r.sw; agg.turns += r.turns; if (r.errs.length) { agg.errs += r.errs.length; errSamples.push(...r.errs.slice(0, 2)); }
    results.push({pair: p, k, ai: ta.map(x => x.s + ':' + x.moves.join('/')).join(' '), pl: tb.map(x => x.s + ':' + x.moves.join('/')).join(' '), win: r.winner === 1, turns: r.turns, margin: r.margin, sw: r.sw});
    if (args.v) console.error(`[${tier} ${scn} vs ${oppSpec}] p${p}${'ab'[k]} ${r.winner === 1 ? 'AI' : 'P '} m=${r.margin} t=${r.turns} sw=${r.sw} ${Math.round(r.ms)}ms | ${agg.w}/${agg.g} ${((Date.now() - t0) / 1000) | 0}s`);
  }
}
const out = {root: path.basename(ROOT), tier, scn, opp: oppSpec, notac: mainNoTac, flags: FLAGS, seed: seed0, games: agg.g, wins: agg.w, rate: +(agg.w / Math.max(1, agg.g)).toFixed(3), margin: +(agg.m / Math.max(1, agg.g)).toFixed(3), msPerDecision: Math.round(agg.ms / Math.max(1, agg.n)), tacShare: +(agg.tac / Math.max(1, agg.n)).toFixed(3), fastShare: +(agg.fast / Math.max(1, agg.n)).toFixed(3), modes: modeAgg, switchesPerGame: +(agg.sw / Math.max(1, agg.g)).toFixed(2), turnsPerGame: +(agg.turns / Math.max(1, agg.g)).toFixed(1), errors: agg.errs, draws: agg.draws, errSamples: errSamples.slice(0, 3), secs: ((Date.now() - t0) / 1000) | 0};
console.log(JSON.stringify(out));
if (args.out) fs.writeFileSync(args.out, JSON.stringify({...out, results}, null, 1));
process.exit(0);
