// SPDX-License-Identifier: MIT
// Worldbook roster authority (worldbook-roster-v1).
//
// Problem: the story model often writes a <pkm_battle> team for a named trainer
// (四天王 / 冠军 / 馆主 / 大会对手…) without having the character profile in
// context (keyword entries only scan the last few messages), so it invents
// moves, items, levels, even whole Pokémon, and sometimes illegal names.
//
// Rule: when the opponent matches a 人物档案 entry whose「宝可梦队伍」section
// lists Pokémon, the battle uses what the worldbook says:
//   - a listed species keeps the worldbook level / ability / item / moves;
//   - a species that the worldbook set does not contain (or an unrecognised
//     name) is replaced by an unused member of the same set; with none left
//     it is dropped;
//   - the team size the story asked for is kept (never grows past it), and
//     story-side order is kept;
//   - Pokémon auto-added by the companion completion (auto:true) are left alone.
// Opt out for one battle with "roster":"custom" (or "story"/"剧情"/"自定义").
// Wild battles are never touched. Nothing here reads hidden player data.
//
// worldbook-roster-v2-stage (story-stage awareness):
//   v1 picked a set only by species overlap / keywords / level distance, so a
//   profile that only lists late line-ups (石英大会 / 白银大会 / 四天王规格)
//   overwrote an early-story battle: 小茂 at EP001 (杰尼龟 Lv5) became 尼多王
//   Lv43, 浅红道馆的阿桔 fought with his Lv70–75 四天王 team, and so on.
//   Now every set has a stage window:
//     - explicit tag in a heading:〔EP001–EP006〕〔EP221起〕〔EP074前〕;
//     - else inferred from the heading (石英大会 / 白银大会 / 关都时期 / 城都时期 /
//       初遇阵容 …) and from「EPxxx后实力档位」for 四天王 / 冠军 规格 sets;
//     - else from its levels against the stage's level reference.
//   Only a set whose window contains the current event (or, failing that, the
//   most recent earlier set) may be used. When the profile has no line-up for
//   the current stage the story's own team is kept untouched.
//   A Pokémon of the same evolution family as a listed member is the same
//   individual (杰尼龟 ↔ 卡咪龟 ↔ 水箭龟), never "unregistered".
import {resolveNpcTier,recordsFromEntries,npcNameKey} from '../src/ai/npc-tiers.mjs?v=npc-tier-wiring-v1';

export const ROSTER_AUTHORITY_BUILD = 'worldbook-roster-v2-stage';

const S = x => (typeof x === 'string' || typeof x === 'number') ? String(x).trim() : '';
const NOBATTLE = /不参战|不参与对战|非对战|不出战|不参与战斗/;
const NOBATTLE_SET = /不参战|不参与对战|非对战|不出战|机关用|不参与白银大会|不参与石英大会|随行待命/;
// A heading like「固定携带（必入选）」「代表宝可梦」lists only part of the team:
// Pokémon outside such a set are the story's business and are never dropped.
const PARTIAL_SET = /固定携带|必入选|代表宝可梦|代表伙伴|仅列|部分阵容|已知宝可梦|无固定阵容/;
const SHINY = /^(?:红色|紅色|异色|異色|闪光|閃光|色违|色違)(?=\S)/;

function memberFrom(line) {
  // "- 刺甲贝: Lv.73（水+冰。…｜特性：硬壳盔甲；携带：文柚果；配招：尖刺加农炮、冰冻光束、冲浪、守住）"
  // "- 雷恩（皮卡丘）: Lv.43（…）"  "- 胡地｜Lv.42｜超能力 特性：同步；…"  "- 蚊香泳士：水/格斗｜…；Lv.55"
  const body = line.replace(/^\s*[-*•]\s*/, '');
  const cut = body.search(/[:：｜|]/);
  let name = (cut < 0 ? body : body.slice(0, cut)).trim(), nickname = '';
  const paren = name.match(/^(.+?)\s*[（(]([^）)]+)[）)]\s*$/);
  if (paren) { name = paren[1].trim(); nickname = paren[2].split(/[，,、;；]/)[0].trim(); }
  if (/[→＞>]/.test(name)) name = name.split(/\s*(?:→|＞|->|>)\s*/).filter(Boolean).pop();
  if (!name || name.length > 16) return null;
  const rest = cut < 0 ? '' : body.slice(cut + 1);
  const lv = body.match(/Lv\.?\s*(\d{1,3})(?:\s*[~～\-–—至]\s*(?:Lv\.?\s*)?(\d{1,3}))?/i);
  const field = key => {
    const r = body.match(new RegExp('(?:' + key + ')\\s*[:：]\\s*([^；;｜|）)]+)')); if (!r) return '';
    // "配招：A、B、C、D 定位：…" — stop at the next "标签：" written without a separator.
    return r[1].split(/\s+[\u3400-\u9fff]{1,6}\s*[:：]/)[0].trim();
  };
  const rawMoves = field('配招').split(/[、,，]/).map(s => s.trim()).filter(Boolean);
  const optional = rawMoves.some(m => /[\/／]|或/.test(m)); // "日光束 / 大字爆炎": choices, not a fixed set
  let shiny = false;
  if (SHINY.test(name)) { shiny = true; name = name.replace(SHINY, ''); }
  const item = field('携带(?:道具|物品|物)?'), ability = field('特性');
  return {
    species: name, alt: nickname, shiny,
    levelMin: lv ? Number(lv[1]) : null, levelMax: lv ? Number(lv[2] || lv[1]) : null,
    ability: /[\/／]/.test(ability) ? '' : ability,
    item: /^(?:无|—|-|没有)$/.test(item) || /[\/／]/.test(item) ? '' : item,
    moves: optional ? [] : rawMoves.slice(0, 4),
    noBattle: NOBATTLE.test(rest),
    line: line.trim()
  };
}

// Split one profile's「宝可梦队伍」section into sets of members. Each set
// remembers the chain of headings above it (版本 A / 四天王规格 / 石英大会…).
export function parseRosterSets(content) {
  const text = S(content); if (!text) return [];
  const head = text.match(/^[ \t]*宝可梦队伍[ \t]*[:：]?[ \t]*$/m); if (!head) return [];
  const lines = text.slice(head.index + head[0].length).split(/\r?\n/).slice(1);
  const sets = [], stack = [];
  let cur = null, last = null, lastIndent = -1;
  for (const raw of lines) {
    if (!raw.trim()) continue;
    const indent = raw.match(/^\s*/)[0].replace(/\t/g, '  ').length;
    if (indent === 0) break; // next top-level section (宝可梦定位： etc.)
    const isMember = /^\s*[-*•]\s/.test(raw);
    if (!isMember) {
      // v2: a line indented deeper than the member above it describes that
      // member (特性 / 携带道具 / 配招 / 定位 written on following lines). It is
      // not a new heading, so it must not split the set into one-Pokémon sets.
      if (cur && last && indent > lastIndent) {
        const extra = memberFrom('- ' + last.species + '｜' + raw.trim());
        if (extra) {
          if (!last.ability && extra.ability) last.ability = extra.ability;
          if (!last.item && extra.item) last.item = extra.item;
          if (!last.moves.length && extra.moves.length) last.moves = extra.moves;
          if (last.levelMin == null && extra.levelMin != null) { last.levelMin = extra.levelMin; last.levelMax = extra.levelMax; }
          if (NOBATTLE.test(raw)) last.noBattle = true;
          last.line += ' ' + raw.trim();
        }
        continue;
      }
      while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
      stack.push({indent, text: raw.trim().replace(/[:：]\s*$/, '')});
      cur = null; last = null; continue;
    }
    const m = memberFrom(raw); if (!m) continue;
    if (!cur) {
      const headers = stack.map(h => h.text);
      const short = headers.filter(h => h.length <= 32 && !/[。]/.test(h)).map(h => h.replace(/\s*\/\s*Lv\.?[\d\s~～\-–—]+$/i, '').trim()).filter(Boolean);
      cur = {label: short.join(' · ') || '宝可梦队伍', headers, members: [], noBattle: headers.some(h => NOBATTLE_SET.test(h)), partial: headers.some(h => PARTIAL_SET.test(h))};
      sets.push(cur);
    }
    cur.members.push(m); last = m; lastIndent = indent;
  }
  // A「阵容说明：…无固定阵容…」line above the sets makes every set partial.
  if (/无固定阵容|没有固定阵容|临场搭配/.test(lines.slice(0, 6).join(' '))) for (const s of sets) s.partial = true;
  for (const s of sets) s.members = s.members.filter(m => !m.noBattle);
  return sets.filter(s => !s.noBattle && s.members.length);
}

function entryList(input) {
  if (Array.isArray(input)) return input;
  if (input && typeof input === 'object') return Object.values(input.entries && typeof input.entries === 'object' ? input.entries : input);
  return [];
}

// Find the profile entry for this opponent with the same identity rules as the
// tier wiring (exact names / keys, restricted title prefixes, no substring guess).
export function findRosterProfile(opponent, sources = []) {
  const who = S(opponent); if (!who) return null;
  for (const src of sources) {
    const entries = entryList(src.entries); if (!entries.length) continue;
    const hit = resolveNpcTier(who, {sources: [{source: src.source, entries}]});
    if (hit.source !== src.source || hit.status === 'ambiguous' || hit.status === 'unknown' || hit.uid == null) continue;
    const entry = entries.find(e => e && String(e.uid ?? e.id) === String(hit.uid));
    if (!entry || entry.enabled === false || entry.disable === true) continue;
    const sets = parseRosterSets(entry.content);
    if (sets.length) return {name: hit.name, source: src.source, uid: hit.uid, sets, ...tierInfo(entries, hit.uid)};
  }
  // Fallback: decorated titles the tier wiring does not accept
  // ("四天王之首•代理冠军 阿渡"). Only a whole token equal to a profile
  // name / key counts, and only when exactly one profile owns it.
  const tokens = who.split(/[\s•·・:：\/／,，、（）()【】\[\]「」]+/).map(npcNameKey).filter(t => t.length >= 2);
  for (const src of sources) {
    const entries = entryList(src.entries); if (!entries.length) continue;
    const records = recordsFromEntries(entries);
    const hits = records.filter(r => r.names.some(n => tokens.includes(npcNameKey(n))));
    if (hits.length !== 1) continue;
    const hit = hits[0], entry = entries.find(e => e && String(e.uid ?? e.id) === String(hit.uid));
    if (!entry || entry.enabled === false || entry.disable === true) continue;
    const sets = parseRosterSets(entry.content);
    if (sets.length) return {name: hit.name, source: src.source, uid: hit.uid, sets, ...tierInfo(entries, hit.uid)};
  }
  return null;
}

/* ---------------------------------------------------------------------------
 * Story stage (worldbook-roster-v2-stage)
 * ------------------------------------------------------------------------- */
function tierInfo(entries, uid) {
  try {
    const rec = recordsFromEntries(entries).find(r => String(r.uid) === String(uid));
    return {tier: rec?.tier || null, upgrades: Array.isArray(rec?.upgrades) ? rec.upgrades : []};
  } catch (_) { return {tier: null, upgrades: []}; }
}
const epNum = v => { const m = S(v).match(/EP\s*0*(\d{1,3})/i); return m ? Number(m[1]) : null; };

// Default timeline of this card series (main-line EP numbers). Explicit tags
// in the worldbook always win; this table only reads ordinary headings.
export const DEFAULT_ERAS = [
  {key: 'indigo', re: /石英(?:大会|联盟|高原)|石英.{0,4}(?:参赛|阵容)/, from: 67, to: 82},
  {key: 'silver', re: /白银(?:大会|联盟)|城都联盟/, from: 250, to: 275},
  {key: 'evergrande', re: /彩幽(?:大会|联盟)|丰缘联盟/, from: 392, to: 405},
  {key: 'orange', re: /橘子(?:联盟|群岛)|(?:柚子|夏干|榴柑|脐橙)道馆/, from: 83, to: 113},
  {key: 'kanto', re: /关都(?:时期|篇|旅途|原版|阶段)|石英（关都）篇章|无印|(?:深灰|华蓝|枯叶|金黄|玉虹|浅红|红莲|常青)道馆时期/, from: 1, to: 117},
  {key: 'johto', re: /城都(?:时期|篇|旅途|行动|任务|阶段)/, from: 118, to: 275},
  {key: 'hoenn', re: /丰缘(?:时期|篇|旅途|阶段)/, from: 276, to: 405}
];
// Highest ordinary-trainer level the card's「等级参考」allows around an event.
// Only used for sets that carry no stage information at all.
export const DEFAULT_LEVEL_CURVE = [[4, 8], [14, 16], [27, 24], [56, 32], [74, 45], [117, 55], [249, 58], [275, 70], [9999, 75]];
const TIER_WORD = [[/冠军/, 'champion'], [/四天王|天王/, 'elite'], [/大师/, 'master']];
const HIGH_TIER = new Set(['elite', 'champion', 'master']);
const FIRST_WORD = '(?:初始|初遇|初见|初登场|启程|出发)';
const FIRST_SET = new RegExp(FIRST_WORD + '(?:\\s*[/／、·]\\s*' + FIRST_WORD + ')*\\s*(?:阵容|队伍|阶段|时期|配置)');

function explicitWindow(text) {
  const t = S(text);
  let m = t.match(/(?:[〔【（(\[]|适用(?:阶段|范围|时期)?\s*[:：]?)\s*EP\s*(\d{1,3})\s*(?:[–—\-~～]|至|到)\s*(?:EP)?\s*(\d{1,3})/i);
  if (m) return {from: Math.min(+m[1], +m[2]), to: Math.max(+m[1], +m[2])};
  m = t.match(/(?:[〔【（(\[]|适用(?:阶段|范围|时期)?\s*[:：]?)\s*EP\s*(\d{1,3})\s*(起|及以后|之后|以后|后)/i);
  if (m) return {from: +m[1] + (m[2] === '起' || m[2] === '及以后' ? 0 : 1), to: Infinity};
  m = t.match(/(?:[〔【（(\[]|适用(?:阶段|范围|时期)?\s*[:：]?)\s*EP\s*(\d{1,3})\s*(为止|止|及以前|之前|以前|前)/i);
  if (m) return {from: -Infinity, to: +m[1] - (m[2] === '为止' || m[2] === '止' || m[2] === '及以前' ? 0 : 1)};
  return null;
}

// Attach {from,to,basis} to every set of one profile.
export function stageWindows(sets, {upgrades = [], eras = DEFAULT_ERAS} = {}) {
  const out = sets.map(set => {
    const text = set.headers.join(' ｜ ');
    const ex = explicitWindow(text);
    if (ex) return {...ex, basis: 'tag'};
    for (const [re, tier] of TIER_WORD) {
      if (!re.test(text)) continue;
      const up = upgrades.find(u => u.tier === tier);
      if (up && epNum(up.after) != null) return {from: epNum(up.after) + 1, to: Infinity, basis: 'tier'};
    }
    // 「初始 / 初遇阵容」「出发阶段」as a line-up heading — not any line that merely
    // mentions 初始 (「初始御三家规则：…」 under a 石英大会 set is not a first line-up).
    if (FIRST_SET.test(text)) return {from: -Infinity, to: null, basis: 'first'};
    const era = eras.find(e => e.re.test(text));
    if (era) return {from: era.from, to: era.to, basis: 'era'};
    return {from: -Infinity, to: Infinity, basis: 'none'};
  });
  // 「初遇阵容」lasts until the next dated set begins.
  out.forEach(w => {
    if (w.basis !== 'first') return;
    const next = out.filter(o => o !== w && Number.isFinite(o.from)).map(o => o.from).sort((a, b) => a - b)[0];
    w.to = next == null ? Infinity : next - 1;
  });
  return out;
}

function levelCap(ep, curve = DEFAULT_LEVEL_CURVE) {
  for (const [until, cap] of curve) if (ep <= until) return cap;
  return 100;
}
const setLevels = set => set.members.map(m => m.levelMin).filter(n => n > 0);

// Which sets may be used now. Returns {sets, note}; an empty list means the
// worldbook has no line-up for this stage and the story's team must stand.
export function stageFilter(profile, team, stage, opt = {}) {
  const sets = profile.sets, wins = stageWindows(sets, {upgrades: profile.upgrades || [], eras: opt.eras});
  const ep = Number.isFinite(stage?.ep) ? stage.ep : null;
  const high = HIGH_TIER.has(stage?.tier || profile.tier);
  const told = team.map(t => Number(t && typeof t === 'object' ? (t.level ?? t.lv) : NaN)).filter(n => n > 0);
  const toldMax = told.length ? Math.max(...told) : null;
  const tooStrong = (set, w) => {
    const lv = setLevels(set); if (!lv.length || high) return false;
    const min = Math.min(...lv);
    // Known stage: only a set with no stage information at all is judged by
    // its levels (a Lv45–52 line-up cannot be what a trainer carries at EP032).
    if (ep != null) return w.basis === 'none' && min > levelCap(ep, opt.levelCurve) + 6;
    // Stage unknown (sandbox / free play): the story's own levels are the only
    // evidence. A line-up whose weakest member is far above them is a later one.
    return toldMax != null && min > toldMax + 12;
  };
  const rows = sets.map((set, i) => ({set, w: wins[i], i}));
  if (ep == null) {
    const ok = rows.filter(r => !tooStrong(r.set, r.w));
    return {sets: ok.map(r => r.set), windows: wins, ep, note: ok.length ? '' : '世界书阵容的等级远高于本场剧情等级，且当前进度未知'};
  }
  const inside = rows.filter(r => r.w.from <= ep && ep <= r.w.to && !tooStrong(r.set, r.w));
  if (inside.length) return {sets: inside.map(r => r.set), windows: wins, ep, note: ''};
  // Nothing written for this exact stage: the most recent finished line-up is
  // still what the trainer carries (石英阵容 during the 橘子群岛 arc).
  const past = rows.filter(r => Number.isFinite(r.w.to) && r.w.to < ep).sort((a, b) => b.w.to - a.w.to || b.w.from - a.w.from);
  if (past.length) return {sets: [past[0].set], windows: wins, ep, note: '', carried: true};
  return {sets: [], windows: wins, ep, note: `世界书里没有 EP${String(ep).padStart(3, '0')} 这个阶段的阵容（已有阵容都属于更后面的剧情）`};
}

const ORDINARY_TIER = new Set(['novice', 'regular', 'veteran']);
function tierAt(profile, ep) {
  let tier = profile.tier || null;
  for (const u of profile.upgrades || []) { const after = epNum(u.after); if (after != null && ep > after && u.tier) tier = u.tier; }
  return tier;
}
function capStoryLevels(cfg, team, profile, ep, curve) {
  if (!Number.isFinite(ep) || !ORDINARY_TIER.has(tierAt(profile, ep))) return null;
  const cap = levelCap(ep, curve || DEFAULT_LEVEL_CURVE), changes = [];
  const out = team.map(t => {
    if (!t || typeof t !== 'object' || t.auto === true) return t;
    const key = t.level != null ? 'level' : 'lv', lv = Number(t[key]);
    if (!(lv > cap + 6)) return t;
    changes.push(`${S(t.species || t.name)}（Lv${lv}→${cap}）`);
    return {...t, [key]: cap};
  });
  if (!changes.length) return null;
  const set = `EP${String(ep).padStart(3, '0')} 阶段等级上限 Lv.${cap}`;
  return {
    cfg: {...cfg, team: out, rosterAuthority: {build: ROSTER_AUTHORITY_BUILD, name: profile.name, set}},
    report: {build: ROSTER_AUTHORITY_BUILD, applied: true, capped: true, name: profile.name, source: profile.source, set, ep, carried: false, changes, replaced: [], dropped: []}
  };
}

function pickSet(sets, team, cfg, sid) {
  const hint = [cfg.title, cfg.event, cfg.id, cfg.stage, cfg.leagueStage, cfg.tournament, cfg.tournamentName, cfg.competition, cfg.rosterSet, cfg.roster]
    .map(S).join(' ');
  const forced = S(cfg.rosterSet);
  const lvls = team.map(t => Number(t && typeof t === 'object' ? (t.level ?? t.lv) : NaN)).filter(n => n > 0);
  const avg = lvls.length ? lvls.reduce((a, b) => a + b, 0) / lvls.length : null;
  let best = null;
  sets.forEach((set, i) => {
    const ids = new Set(set.members.map(m => sid(m.species)).filter(Boolean));
    const overlap = team.filter(t => ids.has(sid(typeof t === 'string' ? t : (t?.species || t?.name)))).length;
    const words = set.headers.flatMap(h => h.split(/[\s/／·・：:（）()｜|，,]+/)).filter(w => w.length >= 2 && !/^Lv/i.test(w));
    const keyword = words.filter(w => hint.includes(w)).length;
    const lv = set.members.map(m => m.levelMax).filter(Boolean);
    const setAvg = lv.length ? lv.reduce((a, b) => a + b, 0) / lv.length : null;
    const dist = avg != null && setAvg != null ? Math.abs(avg - setAvg) : 0;
    const score = (forced && set.label.includes(forced) ? 1000 : 0) + overlap * 10 + keyword * 4 - Math.min(dist, 60) / 10 - i * 0.01;
    if (!best || score > best.score) best = {set, score, overlap};
  });
  return best;
}

function rosterSpec(m, base, sid) {
  const out = {};
  for (const k of ['nature', 'gender', 'ivs', 'evs', 'nickname', 'hp', 'maxHp', 'status', 'sleepTurns', 'pp', 'happiness', 'friendship']) if (base && base[k] !== undefined) out[k] = base[k];
  out.species = m.species;
  if (m.nickname && !out.nickname) out.nickname = m.nickname;
  const told = Number(base?.level ?? base?.lv);
  out.level = m.levelMin == null ? (told > 0 ? told : 50)
    : m.levelMin === m.levelMax ? m.levelMax
    : Math.max(m.levelMin, Math.min(m.levelMax, told > 0 ? told : m.levelMax));
  if (m.ability) out.ability = m.ability; else if (base?.ability) out.ability = base.ability;
  if (m.item) out.item = m.item; else if (!m.moves.length && base?.item) out.item = base.item;
  if (m.moves.length) out.moves = m.moves.slice(0, 4); else if (Array.isArray(base?.moves)) out.moves = base.moves;
  if (m.shiny || base?.shiny) out.shiny = true;
  // Battle gimmicks only when the worldbook line itself grants them.
  const line = m.line;
  if (base && /超级进化|進化石|进化石|Mega/i.test(line)) for (const k of ['mechanic', 'megaForm', 'mega']) if (base[k] !== undefined) out[k] = base[k];
  if (base && /太晶/.test(line)) for (const k of ['mechanic', 'teraType']) if (base[k] !== undefined) out[k] = base[k];
  if (base && /极巨|極巨|Dynamax/i.test(line)) for (const k of ['mechanic', 'dynamaxForm']) if (base[k] !== undefined) out[k] = base[k];
  if (base && /Ｚ|Z招式|Z纯晶|Z純晶/.test(line)) for (const k of ['mechanic', 'zType']) if (base[k] !== undefined) out[k] = base[k];
  out.rosterSource = 'worldbook';
  return out;
}

const sameList = (a, b) => JSON.stringify(a || []) === JSON.stringify(b || []);

// Returns {cfg, report}. cfg is a new object when anything changed.
export function applyRosterAuthority(cfg, {sources = [], resolveSpecies = x => x, resolveMove = x => x, stage = null, familyOf = null, eras, levelCurve} = {}) {
  const none = (reason, extra = {}) => ({cfg, report: {build: ROSTER_AUTHORITY_BUILD, applied: false, reason, ...extra}});
  if (!cfg || typeof cfg !== 'object') return none('no-config');
  if (String(cfg.type || '').toLowerCase() === 'wild') return none('wild');
  if (/^(?:custom|story|剧情|自定义|free|exact|true|实际|准确)$/i.test(S(cfg.roster)) || cfg.exact === true || /^(?:true|exact)$/i.test(S(cfg.exact))) return none('opt-out');
  const team = Array.isArray(cfg.team) ? cfg.team : [];
  if (!team.length) return none('empty-team');
  const profile = findRosterProfile(cfg.opponent, sources);
  if (!profile) return none('no-profile');
  const sid = v => { try { return resolveSpecies(S(v)) || ''; } catch (_) { return ''; } };
  const fam = id => { if (!id || typeof familyOf !== 'function') return ''; try { return familyOf(id) || ''; } catch (_) { return ''; } };
  // v2: the current story stage. Real progress first, then the battle block's
  // own event id ("EP001-小茂"); unknown in sandbox / free play.
  const now = {ep: Number.isFinite(stage?.ep) ? stage.ep : (epNum(cfg.event) ?? epNum(cfg.id)), tier: stage?.tier || null};
  const forcedSet = S(cfg.rosterSet);
  const usable = forcedSet && profile.sets.some(s => s.label.includes(forcedSet))
    ? {sets: profile.sets, ep: now.ep, note: ''}
    : stageFilter(profile, team, now, {eras, levelCurve});
  if (!usable.sets.length) {
    // v2: the worldbook only knows this trainer's later line-ups. The story's
    // team stands, but an ordinary trainer cannot already be at the level of
    // that later line-up: levels far above the stage's reference are capped.
    const capped = capStoryLevels(cfg, team, profile, usable.ep, levelCurve);
    if (capped) return capped;
    return none('stage', {name: profile.name, ep: usable.ep, note: usable.note});
  }
  const picked = pickSet(usable.sets, team, cfg, sid);
  if (!picked) return none('no-set');
  const {set} = picked;
  const pool = set.members.map(m => {
    let id = sid(m.species);
    if (!id && m.alt && sid(m.alt)) { id = sid(m.alt); m = {...m, species: m.alt, nickname: m.species}; }
    return {m, id, used: false};
  });
  // A worldbook line we cannot read as a species (typo, nickname only, "御三家")
  // might be the very Pokémon the story wrote, so nothing is replaced or dropped.
  const strict = pool.every(p => p.id) && !set.partial;
  const out = [], changes = [], replaced = [], dropped = [];
  // Pass 1: keep listed species (first unused match), remember the rest.
  const slots = team.map(t => {
    if (t && typeof t === 'object' && t.auto === true) return {keep: t};
    const name = typeof t === 'string' ? t : (t?.species || t?.name);
    const id = sid(name);
    const hit = id && pool.find(p => !p.used && p.id === id);
    if (hit) { hit.used = true; return {t, hit}; }
    return {t, id, miss: S(name) || '?'};
  });
  // v2: same evolution family = the same individual at another time.
  // With a worldbook level the worldbook form is used (卡咪龟 → 水箭龟 Lv57);
  // without one the story's own form and level stay as written.
  for (const s of slots) {
    if (s.keep || s.hit || !s.id) continue;
    const f = fam(s.id); if (!f) continue;
    const kin = pool.find(p => !p.used && p.id && fam(p.id) === f);
    if (!kin) continue;
    kin.used = true;
    if (kin.m.levelMin == null) s.keep = s.t; else { s.hit = kin; s.kin = true; }
    delete s.miss;
  }
  // Pass 2: fill misses in place with unused worldbook members, in roster order.
  for (const s of slots) {
    if (s.keep) { out.push(s.keep); continue; }
    if (s.hit) {
      const base = typeof s.t === 'object' ? s.t : {species: s.t};
      const spec = rosterSpec(s.hit.m, base, sid);
      const was = {level: Number(base.level ?? base.lv) || null, moves: (base.moves || []).map(x => resolveMove(x) || x), item: S(base.item), ability: S(base.ability)};
      const now = {level: spec.level, moves: (spec.moves || []).map(x => resolveMove(x) || x), item: S(spec.item), ability: S(spec.ability)};
      const diff = [];
      if (was.level !== now.level) diff.push(`Lv${was.level ?? '?'}→${now.level}`);
      if (!sameList(was.moves, now.moves)) diff.push('配招');
      if (was.item !== now.item) diff.push('携带物');
      if (was.ability !== now.ability) diff.push('特性');
      if (s.kin) diff.unshift(`${S(base.species || base.name)}→${s.hit.m.species}`);
      if (diff.length) changes.push(`${s.hit.m.species}（${diff.join('、')}）`);
      out.push(spec); continue;
    }
    const spare = strict ? pool.find(p => !p.used && p.id) : null;
    if (!strict) { out.push(s.t); continue; }
    if (spare) {
      spare.used = true;
      out.push(rosterSpec(spare.m, typeof s.t === 'object' ? {nature: s.t.nature, level: s.t.level} : null, sid));
      replaced.push(`${s.miss}→${spare.m.species}`);
    } else dropped.push(s.miss);
  }
  if (!out.length) return none('nothing-left');
  const applied = changes.length || replaced.length || dropped.length;
  const report = {build: ROSTER_AUTHORITY_BUILD, applied: !!applied, name: profile.name, source: profile.source, set: set.label, ep: usable.ep ?? null, carried: !!usable.carried, changes, replaced, dropped};
  if (!applied) return {cfg, report};
  const next = {...cfg, team: out, rosterAuthority: {build: ROSTER_AUTHORITY_BUILD, name: profile.name, set: set.label}};
  // A story-declared size larger than what is left would only confuse the format.
  if (Number(next.teamSize) > out.length) next.teamSize = out.length;
  if (next.rules && Number(next.rules.teamSize) > out.length) next.rules = {...next.rules, teamSize: out.length};
  return {cfg: next, report};
}

export function rosterReportText(r, {detail = false} = {}) {
  if (!r?.applied) return detail && r?.reason === 'stage' ? `世界书阵容未套用（${r.name}）：${r.note}，按对战块原样开战。` : '';
  const parts = [];
  if (r.changes.length) parts.push(detail ? '校正 ' + r.changes.join('、') : `校正 ${r.changes.length} 只的等级/配招/携带物/特性`);
  if (r.replaced.length) parts.push('替换未登记的 ' + r.replaced.join('、'));
  if (r.dropped.length) parts.push('移除未登记的 ' + r.dropped.join('、'));
  if (r.capped) return `「${r.name}」在世界书里只有更后面剧情的阵容，本场按对战块的宝可梦开战，等级压回当前阶段（${r.set}）：${r.changes.join('、')}。`;
  return `阵容按世界书「${r.name}·${r.set}」：${parts.join('；')}。`;
}
