// 考场借用队伍（rental-loan-v1）：直接执行 bridge.js 中 @rental-begin…@rental-end 段
import fs from 'node:fs'; import assert from 'node:assert/strict'; import vm from 'node:vm';
const root = new URL('..', import.meta.url).pathname;
const src = fs.readFileSync(root + 'st-bridge/bridge.js', 'utf8');
const seg = src.slice(src.indexOf('/* @rental-begin'), src.indexOf('/* @rental-end */'));
const fmtSrc = src.slice(src.indexOf('const CN_NUM ='), src.indexOf('function tableFormat'));
const pick = name => { const i = src.indexOf(name); return src.slice(i, src.indexOf('\n', i)); };
const g = {}; vm.createContext(g);
vm.runInContext(fs.readFileSync(root + 'src/data/official-names.js', 'utf8'), g);
for (const f of ['src/data/move-aliases.js','src/data/name-aliases.js','src/engine/name-policy.js']) try { vm.runInContext(fs.readFileSync(root + f, 'utf8'), g); } catch (e) { console.log('skip', f, e.message); }
vm.runInContext(fs.readFileSync(root + 'st-bridge/gender.js', 'utf8'), g);
g.LEVEL_UP_LEARNSETS = JSON.parse(fs.readFileSync(root + 'st-bridge/level-up-learnsets-52poke.json', 'utf8'));
g.MOVE_CARD_DATA = JSON.parse(fs.readFileSync(root + 'st-bridge/move-card-data.json', 'utf8')).m;
g.STATS = JSON.parse(fs.readFileSync(root + 'st-bridge/kanto-stats.json', 'utf8'));
g.K = { NATURES: ['hardy','lonely','brave','adamant','naughty','bold','docile','relaxed','impish','lax','timid','hasty','serious','jolly','naive','modest','mild','quiet','bashful','rash','calm','gentle','sassy','careful','quirky'], STAT_KEYS:['hp','atk','def','spa','spd','spe'], IV_BAND:{} };
const code = [
  'const OFFICIAL_NAMES=globalThis.PKMOfficialNames;const PKMGender=globalThis.PKMGender;',
  pick('function hash(str)'), pick('function rng(seed)'),
  pick('const speciesId = '), pick('const zhSpecies = '),
  src.slice(src.indexOf('const WILD_LEVEL_FLOOR='), src.indexOf('\n', src.indexOf('function wildLevelFloor(species)'))),
  'function selectSpeciesAbility(){return "stub";}',
  src.slice(src.indexOf('function rollIvs('), src.indexOf('\n}\n', src.indexOf('function rollIvs(')) + 3),
  pick('const rollNature = '), fmtSrc, seg,
  'globalThis.T={rentalOptions,rentalEntries,rentalMoves,RENTAL_KANTO,RENTAL_EXCLUDE_DEFAULT,rentalLevels};'
].join('\n');
vm.runInContext(code, g);
const T = g.T, pkm = { player: { id: 'p1', name: '小赤' } };
const EXCL = ['菊石兽','多刺菊石兽','化石盔','镰刀盔','化石翼龙','迷你龙','哈克龙','快龙','火焰鸟','闪电鸟','急冻鸟','超梦','梦幻'];
// 1) 开关
const exam = { type: 'trainer', event: 'EP055', opponent: '检定考官', teamSize: 3, team: [{ species: '大岩蛇', level: 30 }, { species: '海星星', level: 28 }, { species: '火伊布', level: 32 }] };
assert.ok(T.rentalOptions({ ...exam }), 'EP055 考官对战自动开启');
assert.equal(T.rentalOptions({ ...exam, rental: false }), null, 'rental:false 关闭');
assert.equal(T.rentalOptions({ type: 'trainer', event: 'EP055', opponent: '火箭队 武藏', team: exam.team }), null, 'EP055 的火箭队对战不自动借用');
assert.equal(T.rentalOptions({ type: 'wild', rental: true, team: exam.team }), null, '野外永不借用');
assert.ok(T.rentalOptions({ type: 'trainer', event: 'EP010', rental: true, team: exam.team }), '显式 rental:true 任何事件都可');
assert.equal(T.rentalOptions(exam).count, 3);
assert.equal(T.rentalOptions({ ...exam, teamSize: undefined, rental: { count: 2 } }).count, 2);
// 2) 抽取：范围、排除、等级、固定种子
const ex = new Set(EXCL.map(n => g.PKMOfficialNames.resolve('species', n)));
assert.equal(ex.size, 13);
const seenSpecies = new Map(); let total = 0;
for (let k = 0; k < 400; k++) {
  const spec = { key: 'exam#' + k }, opt = T.rentalOptions(exam), team = T.rentalEntries(spec, pkm, exam, opt);
  assert.equal(team.length, 3);
  assert.equal(JSON.stringify(team.map(e => e.level)), "[30,28,32]", '等级 = 考官同位置等级');
  assert.equal(JSON.stringify(team.map(e => e.hostSlot)), "[100,101,102]", '借用位不与真实格位重合');
  assert.equal(new Set(team.map(e => e.species)).size, 3, '不重复');
  for (const e of team) {
    const id = g.PKMOfficialNames.resolve('species', e.species);
    assert.ok(T.RENTAL_KANTO[id], '关都151内：' + e.species);
    assert.ok(!ex.has(id), '未抽到排除名单：' + e.species);
    assert.ok(e.moves.length >= 1 && e.moves.length <= 4, '有招式：' + e.species);
    assert.ok(e.moves.every(m => /[\u4e00-\u9fff]/.test(m)), '招式为中文名：' + e.moves);
    seenSpecies.set(e.species, (seenSpecies.get(e.species) || 0) + 1); total++;
  }
  assert.equal(JSON.stringify(T.rentalEntries(spec, pkm, exam, opt)), JSON.stringify(team), '同一场重开抽到同一组');
}
// 等级合法性：Lv28 那一格绝不会是 Lv32 才能进化出的形态
for (let k = 0; k < 400; k++) { const t = T.rentalEntries({ key: 'exam#' + k }, pkm, exam, T.rentalOptions(exam)); assert.ok(!['妙蛙花','喷火龙','水箭龟','比雕','卡咪龟'.slice(0,0)].includes(t[1].species), 'Lv28 不合法：' + t[1].species); }
for (const n of ['凯西']) assert.ok(![...seenSpecies.keys()].includes(n), '没有攻击招式的不进名单：' + n);
console.log('出现过的物种数', seenSpecies.size, '/ 抽取', total);
// 3) 配招示例
for (const [n, lv] of [['阿柏怪', 30], ['双弹瓦斯', 30], ['喵喵', 30], ['鲤鱼王', 30], ['皮卡丘', 28], ['百变怪', 30], ['绿毛虫', 30], ['卡比兽', 32]]) {
  const id = g.PKMOfficialNames.resolve('species', n);
  console.log(n, 'Lv' + lv, T.rentalMoves(id, lv).map(m => g.PKMOfficialNames.name('moves', m) || m).join(' / '));
}
const sample = T.rentalEntries({ key: 'demo' }, pkm, exam, T.rentalOptions(exam));
console.log('示例抽签', sample.map(e => `${e.species} Lv${e.level} ${e.gender} [${e.moves.join('/')}]`).join('；'));
console.log('ALL PASS');
// 生成浏览器联调用的借用队伍 payload（verify/browser/rental-host.html 读取）
fs.writeFileSync(root + 'verify/browser/rental-party.json', JSON.stringify(sample));
