// 借用队伍结算：不得调用任何队伍写回 / 奖励函数；结果文本写明借用。直接执行 bridge.js 的 applyResult。
import fs from 'node:fs'; import assert from 'node:assert/strict'; import vm from 'node:vm';
const root = new URL('..', import.meta.url).pathname;
const src = fs.readFileSync(root + 'st-bridge/bridge.js', 'utf8');
const a = src.indexOf('async function applyResult('), b = src.indexOf('\nfunction fillInput(');
const calls = []; const spy = name => (...x) => { calls.push(name); return name === 'awardBattleExperience' || name === 'awardBattleEffort' || name === 'awardBattleParticipantsFriendship' ? [] : null; };
const party = [{ uid: 'u1', species: '妙蛙草', lv: 20, hp: 50, maxHp: 60, moves: ['藤鞭'] }, { uid: 'u2', species: '比比鸟', lv: 22, hp: 0, status: '濒死', moves: ['起风'] }];
let pkm = { party: { slots: party, box: [] }, player: { bag: { 伤药: 3 }, money: 500, reputation: 0 }, battle: { count: 0, wins: 0, done: [] }, integration: { battles: {} }, wild: { used: {}, pendingResults: [] }, dex: { caught: [], shiny: {}, seen: [] } };
const before = JSON.stringify(pkm.party);
const g = {
  LOG() {}, K: { BALL_ZH: { pokeball: '精灵球' }, STATUS_TO_ZH: {}, STAT_ZH: {}, TYPE_LABEL: { trainer: '训练家对战' }, BATTLE_LABEL: {}, QUALITY_ZH: {}, STAT_KEYS: [] },
  TRAINER_ITEM_ZH_TO_ID: { 伤药: 'potion' }, PKMHeldSync: { consumedStock: () => 0 }, ESCAPE_REASON_ZH: {}, OUTCOME_ZH: { victory: '胜利', defeat: '败北' },
  LEVEL_UP_LEARNSET_READY: Promise.resolve(), EFFORT_YIELDS_READY: Promise.resolve(), EFFORT_YIELDS_ERROR: null,
  earnsBattleRewards: o => o === 'victory', battleFormat: () => ({ name: '3v3', rule: '3v3' }),
  writePkm: async fn => { const r = fn(pkm); return r; }, readPkm: () => pkm, hasMon: s => !!(s && s.species), monName: s => s.species,
  zhSpecies: x => ({ Seel: '小海狮', 'Mr. Mime': '魔墙人偶', Pikachu: '皮卡丘' })[x] || x, addSeen: (p, n) => { calls.push('addSeen:' + n); },
  battleHash: k => 'b' + k, chat: () => [], verdictText: () => '我方获胜', battleNarrative: () => ['第1回合：小海狮 使用了 极光束！'],
  battlePrizeSkipReason: () => '', userName: () => '小赤', effortYieldFor: () => true, wildDragResumable: () => false, unsettledWild: () => [], findStat: () => null,
  fillInput: t => { g.__text = t; }, monStats: () => null, placeText: () => '', dateText: () => '', natureZh: x => x, isObj: x => !!x && typeof x === 'object',
};
for (const n of ['awardBattleExperience', 'awardBattleEffort', 'awardBattleParticipantsFriendship', 'rememberFriendshipBattleParticipants', 'syncHeldItemConsumption', 'setHpRegenBaseline', 'updatePermanentSketchMoves', 'updateRemainingMovePP', 'grantGymBadgeReward', 'awardBattlePrize', 'monFromCapture', 'placeMon']) g[n] = spy(n);
vm.createContext(g); vm.runInContext(src.slice(a, b) + '\nglobalThis.applyResult=applyResult;', g);
const rental = { label: '考场借用', team: [{ species: '小海狮', level: 30, moves: ['头锤'], hostSlot: 100 }, { species: '魔墙人偶', level: 28, moves: ['念力'], hostSlot: 101 }, { species: '皮卡丘', level: 32, moves: ['放电'], hostSlot: 102 }] };
const m = { started: true, selectedPlayerSlots: [100, 101, 102], type: 'trainer', cfg: { id: 'exam', event: 'EP055', opponent: '检定考官', team: [] }, fmt: { name: '3v3', rule: '3v3' }, rental, heldSnapshots: {}, moveSnapshots: {}, partyUids: ['u1', 'u2'], balls: {}, battleItems: {}, key: 'k', spec: {} };
const payload = { outcome: 'victory', winner: 'player', turns: 3, playerTeam: [{ hostSlot: 100, baseSpecies: 'Seel', level: 30, hp: 86, maxHp: 86 }, { hostSlot: 101, baseSpecies: 'Mr. Mime', level: 28, hp: 0, maxHp: 63, fainted: true }, { hostSlot: 102, baseSpecies: 'Pikachu', level: 32, hp: 72, maxHp: 72 }], enemyTeam: [{ species: '大岩蛇', level: 30, hp: 0, maxHp: 80, fainted: true }] };
const r = await g.applyResult(m, payload); const rentalText = g.__text;
const banned = calls.filter(c => !c.startsWith('addSeen'));
assert.deepEqual(banned, [], '借用结算调用了写回/奖励函数：' + banned.join(','));
assert.equal(JSON.stringify(pkm.party), before, '队伍数据被改动');
assert.equal(pkm.player.money, 500); assert.equal(pkm.battle.count, 1); assert.equal(pkm.battle.wins, 1);
assert.ok(calls.includes('addSeen:大岩蛇'));
assert.match(g.__text, /小海狮（考场借用）/); assert.match(g.__text, /考场随机分配的宝可梦/); assert.match(g.__text, /不涉及奖金/);
assert.doesNotMatch(g.__text, /妙蛙草|比比鸟/, '结果文本不应列出自己的队伍');
assert.equal(r.rental, true);
// 名单被篡改（混入真实格位 0）→ 拒绝结算
await assert.rejects(g.applyResult({ ...m, selectedPlayerSlots: [0, 101, 102] }, { ...payload, playerTeam: [{ ...payload.playerTeam[0], hostSlot: 0 }, ...payload.playerTeam.slice(1)] }));
assert.equal(JSON.stringify(pkm.party), before);
// 非借用场次保持原行为（会调用写回函数）
calls.length = 0;
await g.applyResult({ ...m, rental: null, selectedPlayerSlots: [0], heldSnapshots: { 0: { uid: 'u1' } } }, { ...payload, playerTeam: [{ hostSlot: 0, baseSpecies: 'Ivysaur', level: 20, hp: 40, maxHp: 60 }] });
assert.ok(calls.includes('awardBattleExperience') && calls.includes('updateRemainingMovePP'), '普通对战仍正常结算');
console.log(rentalText.split('\n').slice(1).join('\n'));
console.log('ALL PASS');
