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
import {resolveNpcTier,recordsFromEntries,npcNameKey} from '../src/ai/npc-tiers.mjs?v=npc-tier-wiring-v1';

export const ROSTER_AUTHORITY_BUILD = 'worldbook-roster-v1';

const S = x => (typeof x === 'string' || typeof x === 'number') ? String(x).trim() : '';
const NOBATTLE = /不参战|不参与对战|非对战|不出战|不参与战斗/;
const NOBATTLE_SET = /不参战|不参与对战|非对战|不出战|机关用/;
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
    const r = body.match(new RegExp(key + '\\s*[:：]\\s*([^；;｜|）)]+)')); if (!r) return '';
    // "配招：A、B、C、D 定位：…" — stop at the next "标签：" written without a separator.
    return r[1].split(/\s+[\u3400-\u9fff]{1,6}\s*[:：]/)[0].trim();
  };
  const rawMoves = field('配招').split(/[、,，]/).map(s => s.trim()).filter(Boolean);
  const optional = rawMoves.some(m => /[\/／]|或/.test(m)); // "日光束 / 大字爆炎": choices, not a fixed set
  let shiny = false;
  if (SHINY.test(name)) { shiny = true; name = name.replace(SHINY, ''); }
  const item = field('携带'), ability = field('特性');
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
  let cur = null;
  for (const raw of lines) {
    if (!raw.trim()) continue;
    const indent = raw.match(/^\s*/)[0].replace(/\t/g, '  ').length;
    if (indent === 0) break; // next top-level section (宝可梦定位： etc.)
    const isMember = /^\s*[-*•]\s/.test(raw);
    if (!isMember) {
      while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
      stack.push({indent, text: raw.trim().replace(/[:：]\s*$/, '')});
      cur = null; continue;
    }
    const m = memberFrom(raw); if (!m) continue;
    if (!cur) {
      const headers = stack.map(h => h.text);
      const short = headers.filter(h => h.length <= 32 && !/[。]/.test(h)).map(h => h.replace(/\s*\/\s*Lv\.?[\d\s~～\-–—]+$/i, '').trim()).filter(Boolean);
      cur = {label: short.join(' · ') || '宝可梦队伍', headers, members: [], noBattle: headers.some(h => NOBATTLE_SET.test(h))};
      sets.push(cur);
    }
    cur.members.push(m);
  }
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
    if (sets.length) return {name: hit.name, source: src.source, uid: hit.uid, sets};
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
    if (sets.length) return {name: hit.name, source: src.source, uid: hit.uid, sets};
  }
  return null;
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
export function applyRosterAuthority(cfg, {sources = [], resolveSpecies = x => x, resolveMove = x => x} = {}) {
  const none = reason => ({cfg, report: {build: ROSTER_AUTHORITY_BUILD, applied: false, reason}});
  if (!cfg || typeof cfg !== 'object') return none('no-config');
  if (String(cfg.type || '').toLowerCase() === 'wild') return none('wild');
  if (/^(?:custom|story|剧情|自定义|free|exact|true|实际|准确)$/i.test(S(cfg.roster)) || cfg.exact === true || /^(?:true|exact)$/i.test(S(cfg.exact))) return none('opt-out');
  const team = Array.isArray(cfg.team) ? cfg.team : [];
  if (!team.length) return none('empty-team');
  const profile = findRosterProfile(cfg.opponent, sources);
  if (!profile) return none('no-profile');
  const sid = v => { try { return resolveSpecies(S(v)) || ''; } catch (_) { return ''; } };
  const picked = pickSet(profile.sets, team, cfg, sid);
  if (!picked) return none('no-set');
  const {set} = picked;
  const pool = set.members.map(m => {
    let id = sid(m.species);
    if (!id && m.alt && sid(m.alt)) { id = sid(m.alt); m = {...m, species: m.alt, nickname: m.species}; }
    return {m, id, used: false};
  });
  // A worldbook line we cannot read as a species (typo, nickname only, "御三家")
  // might be the very Pokémon the story wrote, so nothing is replaced or dropped.
  const strict = pool.every(p => p.id);
  const out = [], changes = [], replaced = [], dropped = [];
  // Pass 1: keep listed species (first unused match), remember the rest.
  const slots = team.map(t => {
    if (t && typeof t === 'object' && t.auto === true) return {keep: t};
    const name = typeof t === 'string' ? t : (t?.species || t?.name);
    const id = sid(name);
    const hit = id && pool.find(p => !p.used && p.id === id);
    if (hit) { hit.used = true; return {t, hit}; }
    return {t, miss: S(name) || '?'};
  });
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
  const report = {build: ROSTER_AUTHORITY_BUILD, applied: !!applied, name: profile.name, source: profile.source, set: set.label, changes, replaced, dropped};
  if (!applied) return {cfg, report};
  const next = {...cfg, team: out, rosterAuthority: {build: ROSTER_AUTHORITY_BUILD, name: profile.name, set: set.label}};
  // A story-declared size larger than what is left would only confuse the format.
  if (Number(next.teamSize) > out.length) next.teamSize = out.length;
  if (next.rules && Number(next.rules.teamSize) > out.length) next.rules = {...next.rules, teamSize: out.length};
  return {cfg: next, report};
}

export function rosterReportText(r, {detail = false} = {}) {
  if (!r?.applied) return '';
  const parts = [];
  if (r.changes.length) parts.push(detail ? '校正 ' + r.changes.join('、') : `校正 ${r.changes.length} 只的等级/配招/携带物/特性`);
  if (r.replaced.length) parts.push('替换未登记的 ' + r.replaced.join('、'));
  if (r.dropped.length) parts.push('移除未登记的 ' + r.dropped.join('、'));
  return `阵容按世界书「${r.name}·${r.set}」：${parts.join('；')}。`;
}
