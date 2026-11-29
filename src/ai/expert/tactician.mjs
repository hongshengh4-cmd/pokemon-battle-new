// SPDX-License-Identifier: MIT
// 高手战术层（expert tactician）—— tactician-v2
//
// 目的：把“高手打宝可梦的基本功”直接写成可计算的决策，而不是只靠短时间搜索的访问占比去抽样。
//   1. 算伤害：每个招式对眼前对手的真实伤害区间、命中率、击杀概率（@smogon/calc，仅公开信息）。
//   2. 看速度：谁先出手、先制招式能不能抢到击杀。
//   3. 算对攻：把“我这样出招、对手用它最疼的招式还手”向后推演若干回合，看谁先倒、各自还剩多少体力。
//   4. 不浪费回合：强化、异常状态、回复、撒钉、墙等招式只有在推演里确实赚到才会用。
//   5. 打不过就换：换上能扛住对手这一下、并且对攻能赢的后备；不做无收益的来回换人。
//   6. 倒下后的补位：挑对攻最占优的那只上场。
//
// 信息边界与原 AI 完全一致：只读取 observation（己方完整信息 + 对手的公开信息：物种、等级、
// 体力百分比、已经亮出的招式/特性/道具、异常状态、能力变化）。不读取玩家未公开的招式、努力值、
// 道具，不读取玩家本回合的指令，不读取随机数。对手未亮出的招式按“这个物种在这个等级通常会的升级招式”
// 做假设（宝可梦大师档按既有设定读取完整配置）。不修改任何面板数值、体力、命中或伤害。
import {Generations,Pokemon,Move,Field,gen9Damage,getFinalSpeed} from '../circuit/smogon.mjs?v=crown-72';
export const TACTICIAN_BUILD='tactician-v2';
// 升级招式表（可选）：主线程的补位决策没有 db.levelup 时使用这里注入的数据；都没有则退回 learnsets 里的等级信息。
let LEVELUP=null;
export function setTacticianData({levelup}={}){if(levelup&&typeof levelup==='object')LEVELUP=levelup;return !!LEVELUP;}

// ---------------------------------------------------------------- 基础工具
const G=Generations.get(9);
const id=x=>String(x??'').toLowerCase().replace(/[^a-z0-9]/g,'');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const STAT_KEYS=['hp','atk','def','spa','spd','spe'];
const CHART={Normal:{Rock:.5,Ghost:0,Steel:.5},Fire:{Fire:.5,Water:.5,Grass:2,Ice:2,Bug:2,Rock:.5,Dragon:.5,Steel:2},Water:{Fire:2,Water:.5,Grass:.5,Ground:2,Rock:2,Dragon:.5},Electric:{Water:2,Electric:.5,Grass:.5,Ground:0,Flying:2,Dragon:.5},Grass:{Fire:.5,Water:2,Grass:.5,Poison:.5,Ground:2,Flying:.5,Bug:.5,Rock:2,Dragon:.5,Steel:.5},Ice:{Fire:.5,Water:.5,Grass:2,Ice:.5,Ground:2,Flying:2,Dragon:2,Steel:.5},Fighting:{Normal:2,Ice:2,Poison:.5,Flying:.5,Psychic:.5,Bug:.5,Rock:2,Ghost:0,Dark:2,Steel:2,Fairy:.5},Poison:{Grass:2,Poison:.5,Ground:.5,Rock:.5,Ghost:.5,Steel:0,Fairy:2},Ground:{Fire:2,Electric:2,Grass:.5,Poison:2,Flying:0,Bug:.5,Rock:2,Steel:2},Flying:{Electric:.5,Grass:2,Fighting:2,Bug:2,Rock:.5,Steel:.5},Psychic:{Fighting:2,Poison:2,Psychic:.5,Dark:0,Steel:.5},Bug:{Fire:.5,Grass:2,Fighting:.5,Poison:.5,Flying:.5,Psychic:2,Ghost:.5,Dark:2,Steel:.5,Fairy:.5},Rock:{Fire:2,Ice:2,Fighting:.5,Ground:.5,Flying:2,Bug:2,Steel:.5},Ghost:{Normal:0,Psychic:2,Ghost:2,Dark:.5},Dragon:{Dragon:2,Steel:.5,Fairy:0},Dark:{Fighting:.5,Psychic:2,Ghost:2,Dark:.5,Fairy:.5},Steel:{Fire:.5,Water:.5,Electric:.5,Ice:2,Rock:2,Steel:.5,Fairy:2},Fairy:{Fire:.5,Fighting:2,Poison:.5,Dragon:2,Dark:2,Steel:.5}};
const typeEff=(type,types)=>(types||[]).reduce((m,t)=>m*(CHART[type]?.[t]??1),1);
const names={};
function calcName(kind,s){const k=id(s);if(!k||k==='none')return '';const tbl=names[kind]||=new Map();if(!tbl.has(k))tbl.set(k,G[kind].get(k)?.name||'');return tbl.get(k);}
const WEATHER={sunnyday:'Sun',sun:'Sun',raindance:'Rain',rain:'Rain',snow:'Snow',snowscape:'Snow',hail:'Hail',sandstorm:'Sand',sand:'Sand',desolateland:'Harsh Sunshine',primordialsea:'Heavy Rain',deltastream:'Strong Winds'};
const TERRAIN={electric:'Electric',electricterrain:'Electric',psychic:'Psychic',psychicterrain:'Psychic',grassy:'Grassy',grassyterrain:'Grassy',misty:'Misty',mistyterrain:'Misty'};
const NATURES={adamant:['atk','spa'],modest:['spa','atk'],jolly:['spe','spa'],timid:['spe','atk'],bold:['def','atk'],calm:['spd','atk'],impish:['def','spa'],careful:['spd','spa'],brave:['atk','spe'],quiet:['spa','spe'],relaxed:['def','spe'],sassy:['spd','spe'],lonely:['atk','def'],mild:['spa','def'],hasty:['spe','def'],naive:['spe','spd'],naughty:['atk','spd'],rash:['spa','spd'],lax:['def','spd'],gentle:['spd','def']};
function statsFor(sp,level,nature,evs={}){const out={};for(const k of STAT_KEYS){const b=sp?.baseStats?.[k]||70,e=Math.floor((evs[k]||0)/4);out[k]=k==='hp'?(b===1?1:Math.floor((2*b+31+e)*level/100)+level+10):Math.floor((2*b+31+e)*level/100)+5;}const [up,down]=NATURES[nature]||[];if(up)out[up]=Math.floor(out[up]*1.1);if(down)out[down]=Math.floor(out[down]*.9);return out;}
function seeded(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}

// 各档位的“指挥水平”。只影响思考的细致程度与失误率，不改任何数值。
//  worlds  对未亮出的招式/培养做几组假设      depth  对攻向后推演的回合数
//  temp    选择的随机程度（越小越稳定选最优）  eps    纯失误（随便点一个招式）的概率
//  swap    主动换人需要领先的幅度（null=不主动换）  blend  战术层在最终决策里的权重（其余为原搜索）
//  ply2    （tactician-v2，馆主及以上）第二回合也比较变化招式的层数；不写 = 0 = 与 v1 相同
export const TAC_TIERS=Object.freeze({
 wild:    Object.freeze({worlds:1,depth:2,temp:.12,eps:.20,swap:null,blend:.7,status:.5}),
 novice:  Object.freeze({worlds:1,depth:3,temp:.05,eps:.10,swap:null,blend:.9,status:.7}),
 regular: Object.freeze({worlds:2,depth:4,temp:.022,eps:.04,swap:.30,blend:.92,status:1}),
 veteran: Object.freeze({worlds:3,depth:5,temp:.012,eps:.015,swap:.18,blend:.92,status:1}),
 leader:  Object.freeze({worlds:4,depth:6,temp:.008,eps:0,swap:.12,blend:.9,status:1,ply2:1}),
 ace:     Object.freeze({worlds:5,depth:6,temp:.006,eps:0,swap:.10,blend:.88,status:1,ply2:1}),
 elite:   Object.freeze({worlds:6,depth:6,temp:.005,eps:0,swap:.08,blend:.88,status:1,ply2:1}),
 champion:Object.freeze({worlds:6,depth:7,temp:.004,eps:0,swap:.07,blend:.88,status:1,ply2:1}),
 master:  Object.freeze({worlds:1,depth:7,temp:.004,eps:0,swap:.07,blend:.88,status:1,ply2:1}),
});
const KO_BONUS=.3;          // 击倒一只的额外价值（除体力差之外）
// tactician-v2 的可调项。globalThis.__TAC_FLAGS 只给测试 / 对照实验用，正式运行不设置它。
//   ply2   第二回合也比较“改用变化招式”（回复／强化／异常状态），而不是默认接着用最疼的招式；按档位开（见 TAC_TIERS.ply2）
//   win / fbench / tail   试验过、未测出稳定收益的三项，默认关闭
const V2={win:0,fbench:false,tail:0};
const X=(k,def)=>{const f=globalThis.__TAC_FLAGS;return f&&k in f?f[k]:(k in V2?V2[k]:def);};
const SWITCH_COST=.05;      // 换人让出先手与读招不确定性的固定代价
const HORIZON_MS=160;       // 单次决策的时间上限保护

// ---------------------------------------------------------------- 招式分类
const SEMI_INVULNERABLE=new Set(['fly','dig','dive','bounce','phantomforce','shadowforce','skydrop']);
const COUNTER_MOVES={counter:['Physical',2],mirrorcoat:['Special',2],metalburst:[null,1.5],comeuppance:[null,1.5]};
const SOUND_BYPASS=m=>!!(m.flags?.sound||m.flags?.bypasssub);
const HEAL_SPECIAL={synthesis:1,morningsun:1,moonlight:1,shoreup:1};
const HAZARDS=new Set(['spikes','stealthrock','toxicspikes','stickyweb']);
const SCREENS=new Set(['reflect','lightscreen','auroraveil']);
const PHAZE=new Set(['roar','whirlwind']);
const IMMUNE_ABILITY={Ground:['levitate'],Fire:['flashfire'],Water:['waterabsorb','stormdrain','dryskin'],Electric:['voltabsorb','lightningrod','motordrive'],Grass:['sapsipper']};
const STATUS_BLOCK_ABILITY={par:['limber'],slp:['insomnia','vitalspirit','sweetveil'],psn:['immunity','pastelveil'],tox:['immunity','pastelveil'],brn:['waterveil','waterbubble','thermalexchange'],frz:['magmaarmor']};
// 对手没有亮出但“练过的训练家常会教”的本系招式（学习机假设），只作为小概率威胁参与评估。
const TM_GUESS={Normal:['bodyslam','triattack'],Fire:['firepunch','flamethrower'],Water:['waterfall','surf'],Electric:['thunderpunch','thunderbolt'],Grass:['seedbomb','energyball'],Ice:['icepunch','icebeam'],Fighting:['brickbreak','aurasphere'],Poison:['poisonjab','sludgebomb'],Ground:['stompingtantrum','earthpower'],Flying:['drillpeck','airslash'],Psychic:['zenheadbutt','psychic'],Bug:['xscissor','bugbuzz'],Rock:['rockslide','powergem'],Ghost:['shadowclaw','shadowball'],Dragon:['dragonclaw','dragonpulse'],Dark:['crunch','darkpulse'],Steel:['ironhead','flashcannon'],Fairy:['playrough','dazzlinggleam']};

// ---------------------------------------------------------------- 对战上下文
class Ctx{
 constructor(view,db,tier){
  this.v=view;this.db=db;this.tier=tier;this.memo=new Map();this.calls=0;this.uid=0;
  const s=view.field?.sides||[{},{}];
  // 模拟中的场地：sides[0]=AI 一方，sides[1]=玩家一方（observation 里 field.sides[1] 是 AI 方）。
  this.env0={weather:id(view.weatherId||view.weather)||'',terrain:id(view.field?.terrain)||'',trickRoom:Number(view.field?.trickRoom)>0,sides:[this.sideOf(s[1]),this.sideOf(s[0])]};
 }
 sideOf(s={}){return{reflect:!!s.reflect,lightscreen:!!s.lightscreen,auroraveil:!!s.auroraveil,tailwind:!!s.tailwind,safeguard:!!s.safeguard,mist:!!s.mist,spikes:Number(s.spikes)||0,stealthrock:!!s.stealthrock,toxicspikes:Number(s.toxicspikes)||0,stickyweb:!!s.stickyweb};}
 move(mid){return this.db.moves[mid];}
}
const envKey=e=>`${e.weather}|${e.terrain}|${e.trickRoom?1:0}|${e.sides.map(s=>`${s.reflect?1:0}${s.lightscreen?1:0}${s.auroraveil?1:0}${s.tailwind?1:0}`).join('')}`;
const stageKey=s=>`${s.atk},${s.def},${s.spa},${s.spd},${s.spe},${s.accuracy},${s.evasion}`;
function calcField(env,attSide){const a=env.sides[attSide],d=env.sides[1-attSide],side=s=>({isReflect:s.reflect,isLightScreen:s.lightscreen,isAuroraVeil:s.auroraveil,isTailwind:s.tailwind});return new Field({gameType:'Singles',weather:WEATHER[env.weather],terrain:TERRAIN[env.terrain],attackerSide:side(a),defenderSide:side(d)});}
function calcMon(m){
 const x=m.x,n=calcName('species',x.species);if(!n)return null;
 const ability=calcName('abilities',m.ability)||'(none)',item=calcName('items',m.item),nt=(x.nature||'serious').toLowerCase();
 let p;try{p=new Pokemon(G,n,{level:x.level,ability,item,gender:x.gender==='F'?'F':x.gender==='M'?'M':'N',nature:nt[0].toUpperCase()+nt.slice(1),evs:x.evs,ivs:x.ivs,boosts:{atk:m.stages.atk,def:m.stages.def,spa:m.stages.spa,spd:m.stages.spd,spe:m.stages.spe},status:m.status||'',curHP:Math.max(1,Math.round(m.hp))});}catch{return null;}
 if(Array.isArray(m.types))p.types=m.types.slice();
 if(x.stats){Object.assign(p.rawStats,x.stats);Object.assign(p.stats,x.stats);}
 p.originalCurHP=Math.max(1,Math.min(p.rawStats.hp,Math.round(m.hp)||p.rawStats.hp));return p;
}
function fallbackRolls(att,def,raw){
 const phys=raw.category==='Physical',A=att.x.stats[phys?'atk':'spa'],D=def.x.stats[phys?'def':'spd'],st=n=>n>=0?(2+n)/2:2/(2-n);
 const a=A*st(att.stages[phys?'atk':'spa'])*(phys&&att.status==='brn'?.5:1),d=D*st(def.stages[phys?'def':'spd']);
 const base=Math.floor(Math.floor(Math.floor(2*att.x.level/5+2)*(raw.basePower||50)*a/Math.max(1,d))/50)+2;
 const mod=(att.types.includes(raw.type)?1.5:1)*typeEff(raw.type,def.types);
 return Array.from({length:16},(_,i)=>Math.floor(base*mod*(85+i)/100));
}
function accuracyOf(att,def,raw,env){
 if(raw.accuracy===true||att.ability==='noguard'||def.ability==='noguard')return 1;
 const w=env.weather,mid=raw._id;
 if(mid==='hurricane'||mid==='thunder'){if(['rain','raindance','primordialsea'].includes(w))return 1;if(['sun','sunnyday','desolateland'].includes(w))return .5;}
 if(mid==='blizzard'&&['snow','snowscape','hail'].includes(w))return 1;
 const diff=clamp((att.stages.accuracy||0)-(def.stages.evasion||0),-6,6),stage=diff>0?(3+diff)/3:3/(3-diff);
 return clamp((Number(raw.accuracy)||100)/100*stage*(att.ability==='compoundeyes'?1.3:att.ability==='hustle'&&raw.category==='Physical'?.8:1),0,1);
}
function immunityFactor(def,type,ctx){
 // 特性未公开时，按该物种可能的特性里“免疫这一属性”的比例打折；已公开则由伤害计算器处理。
 if(def.abilityKnown)return 1;const list=(ctx.db.dex[def.x.species]?.abilities||[]).map(id),bad=IMMUNE_ABILITY[type]||[];
 if(!list.length||!bad.length)return 1;const k=list.filter(a=>bad.includes(a)).length;return 1-k/list.length;
}
/** 伤害查询：返回 {rolls(升序), mean, acc, scale}；不可用或状态招式返回 null。 */
function dmg(ctx,att,def,mid,env){
 const raw=ctx.db.moves[mid];if(!raw||raw.category==='Status'||COUNTER_MOVES[mid]||mid==='bide')return null;
 const key=`${att.uid}|${stageKey(att.stages)}|${att.status||''}|${Math.floor(8*att.hp/att.x.maxHp)}|${def.uid}|${stageKey(def.stages)}|${def.status||''}|${def.hp>=def.x.maxHp?1:0}|${mid}|${envKey(env)}`;
 let r=ctx.memo.get(key);if(r!==undefined)return r;
 r=null;ctx.calls++;
 const eff=typeEff(raw.type,def.types);
 let scale=immunityFactor(def,raw.type,ctx);
 if(mid==='focuspunch')scale*=.35;else if(mid==='suckerpunch'||mid==='thunderclap')scale*=.8;else if(mid==='futuresight'||mid==='doomdesire')scale*=.55;
 else if(mid==='dreameater'&&def.status!=='slp')scale=0;else if((mid==='snore'||mid==='sleeptalk')&&att.status!=='slp')scale=0;
 else if(['belch','naturalgift','spitup','lastresort'].includes(mid))scale=0;else if(mid==='fling'&&!att.item)scale=0;
 else if((mid==='fakeout'||mid==='firstimpression')&&att.actedThisStay)scale=0;
 if(raw.ohko){
  if(eff===0||def.x.level>att.x.level||def.ability==='sturdy')scale=0;
  r={rolls:[def.x.maxHp],mean:def.x.maxHp,acc:clamp((30+att.x.level-def.x.level)/100,0,1),scale,eff};
 }else{
  let rolls=null;const A=calcMon(att),D=calcMon(def),mn=calcName('moves',mid);
  if(A&&D&&mn){try{const m=new Move(G,mn,{ability:A.ability,item:A.item,isCrit:!!raw.willCrit});const z=gen9Damage(G,A,D,m,calcField(env,att.side)).damage,arr=typeof z==='number'?[z]:z;
   if(arr?.length){const multi=Array.isArray(arr[0]);rolls=multi?Array.from({length:16},(_,j)=>arr.reduce((s,x)=>s+(typeof x==='number'?x:x[Math.floor(j*x.length/16)]||0),0)):arr.slice();if(rolls.some(n=>!Number.isFinite(n)||n<0))rolls=null;}}catch{rolls=null;}}
  if(!rolls)rolls=eff===0?[0]:fallbackRolls(att,def,raw);
  rolls.sort((a,b)=>a-b);
  r={rolls,mean:rolls.reduce((a,b)=>a+b,0)/rolls.length,acc:accuracyOf(att,def,{...raw,_id:mid},env),scale,eff};
 }
 ctx.memo.set(key,r);return r;
}
function speedOf(m,env){
 const p=calcMon(m);let s;
 if(p){try{const f=calcField(env,m.side);s=getFinalSpeed(G,p,f,f.attackerSide);}catch{s=null;}}
 if(s==null){const n=m.stages.spe;s=m.x.stats.spe*(n>=0?(2+n)/2:2/(2-n))*(m.status==='par'?.5:1)*(env.sides[m.side].tailwind?2:1);}
 return s;
}

// ---------------------------------------------------------------- 参战者状态
const zeroStages=()=>({atk:0,def:0,spa:0,spd:0,spe:0,accuracy:0,evasion:0});
function ownMon(ctx,p,index){
 const v=p.volatile||{},x={species:id(p.species||p.speciesId),level:p.level,stats:{...p.stats},maxHp:p.maxHp,nature:p.nature,evs:p.evs,ivs:p.ivs,gender:p.gender};
 return{uid:'a'+index,side:0,index,x,types:[...(p.types||[])],ability:id(p.ability),abilityKnown:true,item:id(p.item),hp:p.hp,status:p.status||'',stages:{...zeroStages(),...(p.stages||{})},
  slp:p.status==='slp'?1:0,tox:p.status==='tox'?Math.max(1,p.toxicCounter||1):0,conf:v.confusion?2:0,seeded:!!v.leechseed,cursed:!!v.curse,sub:v.substitute?Math.floor(p.maxHp/4):0,
  yawn:v.yawn?1:0,recharge:!!(v.recharging||v.mustrecharge),charging:null,ring:!!(v.aquaring||v.ingrain),trapped:!!(v.partiallytrapped),protStreak:p._protectStreak||0,actedThisStay:(p._cmdMoveActions||0)>0,
  moves:(p.moves||[]).filter(m=>m.ppLeft>0&&ctx.db.moves[m.id]&&v.disableMove!==m.id&&(!p.choiceLockedMove||p.choiceLockedMove===m.id)).map(m=>m.id),allMoves:(p.moves||[]).map(m=>m.id),lastMove:p._lastMoveId||null,fainted:!(p.hp>0)};
}
function levelUpList(ctx,species,level){
 const out=[],lv=(ctx.db.levelup||LEVELUP)?.[species];
 if(Array.isArray(lv)){for(const [l,m] of lv)if(l<=level&&ctx.db.moves[m]&&!out.includes(m))out.push(m);}
 else{const ls=ctx.db.learnsets?.[species]||{};const rows=Object.entries(ls).filter(([m,e])=>ctx.db.moves[m]&&e[0]>0&&e[0]<=level).sort((a,b)=>a[1][0]-b[1][0]);for(const [m] of rows)if(!out.includes(m))out.push(m);}
 return out;
}
/** 对手某一只的公开信息 → 若干组“可能的配置”（world 0 为最可能的一组）。 */
function foeWorlds(ctx,vis,index,count,rng){
 const v=ctx.v,species=id(vis.species),sp=ctx.db.dex[species];if(!sp)return null;
 const level=vis.level||50,oracle=v.oracle?.team?.[index];
 const known=[...new Set((vis.moves||[]).map(m=>id(m.id)).filter(m=>ctx.db.moves[m]&&!ctx.db.moves[m].isZ&&!/^(max|gmax)/.test(m)))];
 const abilities=(sp.abilities||[]).map(id),ability=id(vis.ability)||(abilities.length===1?abilities[0]:''),abilityKnown=!!id(vis.ability)||abilities.length===1;
 const vol=vis.volatile||{},frac=clamp(Number(vis.hpPercent||0)/100,0,1);
 const make=(k,stats,moves,extra={})=>({uid:`f${index}w${k}`,side:1,index,x:{species,level,stats,maxHp:stats.hp,nature:extra.nature||'serious',gender:null},types:[...(vis.types||sp.types||[])],ability:extra.ability??ability,abilityKnown:extra.abilityKnown??abilityKnown,item:extra.item??(vis.itemKnown?id(vis.item):''),
  hp:extra.hp??(frac===0?0:Math.max(1,Math.round(stats.hp*frac))),status:vis.status||'',stages:{...zeroStages(),...(vis.stages||{})},slp:vis.status==='slp'?1:0,tox:vis.status==='tox'?2:0,conf:vol.confusion?2:0,seeded:!!vol.leechseed,cursed:!!vol.curse,sub:vol.substitute?Math.floor(stats.hp/4):0,yawn:vol.yawn?1:0,recharge:!!(vol.recharging||vol.mustrecharge),charging:null,ring:!!(vol.aquaring||vol.ingrain),trapped:false,protStreak:vis.protectStreak||0,actedThisStay:(vis.seenThisStay||[]).length>0,moves,allMoves:moves,lastMove:vis.lastMove||null,fainted:frac===0});
 if(oracle){ // 宝可梦大师：既有设定允许读取完整配置
  const stats=oracle.stats?{...oracle.stats}:statsFor(sp,level,id(oracle.nature),oracle.evs||{});if(!stats.hp)stats.hp=oracle.maxHp||statsFor(sp,level,'serious').hp;
  const mv=(oracle.moves||[]).filter(m=>(m.ppLeft??1)>0&&ctx.db.moves[m.id]).map(m=>m.id);
  return [make(0,stats,mv.length?mv:known,{ability:id(oracle.ability),abilityKnown:true,item:id(oracle.item),hp:oracle.hp!=null?oracle.hp:undefined,nature:id(oracle.nature)||'serious'})];
 }
 // 未亮出的招式：升级招式里越晚学会的越可能带着；再加一个小概率的本系学习机招式。
 const lvl=levelUpList(ctx,species,level).filter(m=>!known.includes(m)).reverse();
 const P=[.78,.7,.6,.5,.3,.2,.12,.08],cand=lvl.slice(0,8).map((m,i)=>({m,p:P[i]}));
 if(level>=18&&v.encounterType!=='wild'){const phys=(sp.baseStats?.atk||0)>=(sp.baseStats?.spa||0);for(const t of sp.types||[]){const g=TM_GUESS[t]?.[phys?0:1];if(g&&ctx.db.moves[g]&&!known.includes(g)&&!cand.some(c=>c.m===g))cand.push({m:g,p:level>=40?.3:.18});}}
 const slots=Math.max(0,4-known.length),worlds=[];
 for(let k=0;k<count;k++){
  let extra=[];
  if(slots>0){
   if(k===0)extra=cand.slice().sort((a,b)=>b.p-a.p).slice(0,slots).map(c=>c.m);
   else{const pool=cand.map(c=>({...c}));while(extra.length<slots&&pool.length){let t=rng()*pool.reduce((s,c)=>s+c.p,0),i=0;for(;i<pool.length-1;i++)if((t-=pool[i].p)<=0)break;extra.push(pool.splice(i,1)[0].m);}}
  }
  // 培养假设：world 0 为无性格修正、少量努力值；其余在常见范围内变化。
  const phys=(sp.baseStats?.atk||0)>=(sp.baseStats?.spa||0),off=phys?'atk':'spa';
  const nature=k===0?'serious':['serious',phys?'adamant':'modest',phys?'jolly':'timid','serious'][Math.floor(rng()*4)];
  const ev=k===0?40:[0,40,100,180][Math.floor(rng()*4)],evs={hp:ev,[off]:ev,spe:ev,def:Math.floor(ev/2),spd:Math.floor(ev/2)};
  worlds.push(make(k,statsFor(sp,level,nature,evs),[...known,...extra],{nature}));
 }
 return worlds;
}
const clone=m=>({...m,stages:{...m.stages},types:m.types});

// ---------------------------------------------------------------- 对攻推演
function outputFactor(m){return (m.status==='par'?.75:1)*(m.conf>0?.67:1);}
/** 选“最疼的招式”：击杀概率优先，其次期望伤害；同等时先制/命中更高者优先。 */
function bestAttack(ctx,att,def,env){
 if(att.charging)return att.charging;
 let best=null,bs=-1;
 for(const mid of att.moves){
  const raw=ctx.db.moves[mid];if(!raw||raw.category==='Status')continue;
  const r=dmg(ctx,att,def,mid,env);if(!r||r.scale<=0)continue;
  const hit=r.acc*r.scale,ko=r.rolls.filter(n=>n>=def.hp).length/r.rolls.length*hit;
  let s=ko*def.hp*1.6+(1-ko)*Math.min(r.mean,def.hp)*hit;
  if(raw.flags?.recharge&&ko<.9)s*=.55;
  if(raw.flags?.charge&&!chargeFree(att,mid,env)&&ko<.999)s*=SEMI_INVULNERABLE.has(mid)?.62:.5;
  if(raw.selfdestruct)s*=att.hp/att.x.maxHp<.3?.9:.35;
  if(raw.recoil)s-=Math.min(r.mean,def.hp)*hit*raw.recoil[0]/raw.recoil[1]*.5;
  if(raw.self?.boosts){const drop=Object.values(raw.self.boosts).reduce((a,b)=>a+Math.min(0,b),0);if(drop<0&&ko<.9)s*=1+drop*.06;}
  s+=(raw.priority||0)*.01+r.acc*.001;
  if(s>bs){bs=s;best=mid;}
 }
 return best;
}
function chargeFree(att,mid,env){return att.item==='powerherb'||(mid==='solarbeam'||mid==='solarblade')&&['sun','sunnyday','desolateland'].includes(env.weather);}
function boost(m,changes,sign=1){let any=false;for(const [k,v] of Object.entries(changes||{})){const before=m.stages[k]??0,after=clamp(before+v*sign,-6,6);if(after!==before){m.stages[k]=after;any=true;}}return any;}
function isGrounded(m){return !m.types.includes('Flying')&&m.ability!=='levitate'&&m.item!=='airballoon';}
function canStatus(ctx,src,tgt,status,raw,env){
 if(tgt.status||tgt.hp<=0)return false;
 if(tgt.sub>0&&!SOUND_BYPASS(raw||{}))return false;
 if(env.sides[tgt.side].safeguard&&src!==tgt)return false;
 const T=tgt.types;
 if(status==='brn'&&T.includes('Fire'))return false;
 if(status==='par'&&T.includes('Electric'))return false;
 if((status==='psn'||status==='tox')&&(T.includes('Poison')||T.includes('Steel'))&&src.ability!=='corrosion')return false;
 if(status==='frz'&&T.includes('Ice'))return false;
 if(raw?.flags?.powder&&(T.includes('Grass')||tgt.ability==='overcoat'||tgt.item==='safetygoggles'))return false;
 if(raw&&raw.category==='Status'&&raw.type==='Electric'&&status==='par'&&typeEff('Electric',T)===0)return false;
 if(STATUS_BLOCK_ABILITY[status]?.includes(tgt.ability))return false;
 if(['comatose','purifyingsalt','goodasgold'].includes(tgt.ability)&&src!==tgt)return false;
 if(tgt.ability==='magicbounce'&&raw?.flags?.reflectable)return false;
 if(isGrounded(tgt)&&(env.terrain.startsWith('misty')||env.terrain.startsWith('electric')&&status==='slp'))return false;
 if(status==='slp'&&tgt.ability==='leafguard'&&['sun','sunnyday'].includes(env.weather))return false;
 return true;
}
function setStatus(m,status){m.status=status;if(status==='slp')m.slp=m.movedThisTurn?2:1;if(status==='tox')m.tox=1;}
/** 状态招式的效果。返回 false 表示这一下没有产生任何作用（白白浪费一回合）。 */
function statusMove(ctx,st,user,target,mid,raw){
 const env=st.env,me=env.sides[user.side],foeSide=env.sides[target.side],selfTarget=['self','allySide','allies','adjacentAllyOrSelf','allyTeam'].includes(raw.target);
 if(!selfTarget&&target.protect&&raw.flags?.protect)return false;
 let did=false;
 // 守住类
 if(raw.stallingMove||['protect','detect','kingsshield','spikyshield','banefulbunker','obstruct','silktrap','burningbulwark'].includes(mid)){
  const chance=1/3**Math.min(6,user.protStreak||0);user.protect=true;user.protChance=chance;user.protStreak=(user.protStreak||0)+1;return true;}
 if(mid==='endure')return false;
 if(mid==='substitute'){if(user.sub>0||user.hp<=Math.floor(user.x.maxHp/4))return false;const c=Math.floor(user.x.maxHp/4);user.hp-=c;user.sub=c;return true;}
 if(mid==='bellydrum'){if(user.hp<=user.x.maxHp/2||user.stages.atk>=6)return false;user.hp-=Math.floor(user.x.maxHp/2);user.stages.atk=6;return true;}
 if(mid==='rest'){if(user.hp>=user.x.maxHp||user.status==='slp'||['insomnia','vitalspirit'].includes(user.ability))return false;user.hp=user.x.maxHp;user.status='slp';user.slp=2;user.tox=0;return true;}
 if(mid==='haze'){const any=[user,target].some(m=>Object.values(m.stages).some(Boolean));for(const m of [user,target])m.stages=zeroStages();return any;}
 if(mid==='painsplit'){const avg=Math.floor((user.hp+target.hp)/2);if(avg<=user.hp)return false;user.hp=Math.min(user.x.maxHp,avg);target.hp=Math.min(target.x.maxHp,avg);return true;}
 if(mid==='refresh'||mid==='healbell'||mid==='aromatherapy'){if(!user.status||(mid==='refresh'&&!['brn','par','psn','tox'].includes(user.status)))return false;user.status='';user.slp=0;user.tox=0;return true;}
 if(mid==='destinybond'){user.dbond=true;return true;}
 if(mid==='curse'){if(user.types.includes('Ghost')){if(target.cursed||user.hp<=1)return false;user.hp-=Math.floor(user.x.maxHp/2);target.cursed=true;return true;}return boost(user,{atk:1,def:1,spe:-1});}
 if(mid==='trickroom'){env.trickRoom=!env.trickRoom;return true;}
 if(mid==='strengthsap'){if(target.stages.atk<=-6)return false;const n=target.stages.atk,heal=target.x.stats.atk*(n>=0?(2+n)/2:2/(2-n));user.hp=Math.min(user.x.maxHp,user.hp+heal);target.stages.atk--;return true;}
 if(mid==='wish'){if(user.wish)return false;user.wish=2;return true;}
 if(PHAZE.has(mid)){ // 吼叫/吹飞：只有对手强化过、或己方已撒钉时才有意义
  const ups=Object.entries(target.stages).reduce((s,[k,v])=>s+(k!=='accuracy'&&k!=='evasion'?Math.max(0,v):0),0),haz=(foeSide.stealthrock?1:0)+(foeSide.spikes?1:0);
  if(st.foeBench<=0||(!ups&&!haz))return false;st.bonus[user.side]+=.11*Math.min(4,ups)+.06*haz;target.stages=zeroStages();return true;}
 if(mid==='encore'){const last=ctx.db.moves[target.lastMove];if(!last||target.encored)return false;if(last.category==='Status'){target.encored=3;return true;}return false;}
 if(mid==='disable'){if(!target.lastMove||target.disabledMove||!target.moves.includes(target.lastMove))return false;target.disabledMove=target.lastMove;target.moves=target.moves.filter(m=>m!==target.lastMove);return true;}
 if(mid==='taunt'){if(target.taunted)return false;target.taunted=3;return target.moves.some(m=>ctx.db.moves[m]?.category==='Status');}
 // 回复
 if(raw.heal||HEAL_SPECIAL[mid]){
  if(user.hp>=user.x.maxHp)return false;let f=raw.heal?raw.heal[0]/raw.heal[1]:.5;
  if(['synthesis','morningsun','moonlight'].includes(mid))f=['sun','sunnyday','desolateland'].includes(env.weather)?2/3:env.weather?.25:.5;
  if(mid==='shoreup'&&['sand','sandstorm'].includes(env.weather))f=2/3;
  user.hp=Math.min(user.x.maxHp,user.hp+Math.floor(user.x.maxHp*f));did=true;
 }
 // 场地：钉子 / 墙 / 天气 / 顺风
 if(raw.sideCondition){const c=id(raw.sideCondition);
  if(HAZARDS.has(c)){const cur=foeSide[c],max=c==='spikes'?3:c==='toxicspikes'?2:1,n=Number(cur)||0;if(n>=max||st.foeBench<=0)return did;
   foeSide[c]=c==='spikes'||c==='toxicspikes'?n+1:true;st.bonus[user.side]+=(c==='stealthrock'?.075:c==='spikes'?.06:c==='toxicspikes'?.05:.05)*Math.min(4,st.foeBench)*(n?0.6:1);return true;}
  if(SCREENS.has(c)){if(me[c]||c==='auroraveil'&&!['snow','snowscape','hail'].includes(env.weather))return did;me[c]=true;st.bonus[user.side]+=st.myBench[user.side]>0?.05:0;return true;}
  if(c==='tailwind'){if(me.tailwind)return did;me.tailwind=true;return true;}
  if(c==='safeguard'||c==='mist'){if(me[c])return did;me[c]=true;st.bonus[user.side]+=.005;return true;}
 }
 if(raw.weather){const w=id(raw.weather);if(env.weather===w)return did;env.weather=w;did=true;}
 if(raw.terrain){const t=id(raw.terrain);if(env.terrain===t)return did;env.terrain=t;did=true;}
 // 异常状态
 if(raw.status){if(!canStatus(ctx,user,target,raw.status,raw,env))return did;setStatus(target,raw.status);did=true;}
 const vs=id(raw.volatileStatus);
 if(vs==='confusion'){if(target.conf>0||target.sub>0&&!SOUND_BYPASS(raw)||target.ability==='owntempo'||foeSide.safeguard){if(!raw.boosts)return did;}else{target.conf=3;did=true;}}
 else if(vs==='leechseed'){if(target.seeded||target.types.includes('Grass')||target.sub>0)return did;target.seeded=true;did=true;}
 else if(vs==='yawn'){if(target.yawn||!canStatus(ctx,user,target,'slp',raw,env))return did;target.yawn=2;did=true;}
 else if(vs==='aquaring'||vs==='ingrain'){if(user.ring)return did;user.ring=true;did=true;}
 else if(vs==='focusenergy'){if(user.focus)return did;user.focus=true;st.bonus[user.side]+=.03;did=true;}
 // 能力变化
 if(raw.boosts){
  if(selfTarget){did=boost(user,raw.boosts)||did;}
  else{const blocked=foeSide.mist||target.sub>0&&!SOUND_BYPASS(raw)||['clearbody','whitesmoke','fullmetalbody'].includes(target.ability);
   if(!blocked){const flip=target.ability==='contrary'?-1:1;did=boost(target,raw.boosts,flip)||did;}}
 }
 if(raw.self?.boosts)did=boost(user,raw.self.boosts)||did;
 if(mid==='growth'&&['sun','sunnyday'].includes(env.weather))boost(user,{atk:1,spa:1});
 return did;
}
function secondaryList(raw){return [raw.secondary,...(raw.secondaries||[])].filter(Boolean);}
const STATUS_VALUE={par:.11,brn:.09,psn:.05,tox:.09,slp:.2,frz:.2};
/** 一次攻击。返回若干分支 [{p, st}]（主要按“是否击倒”分叉）。 */
function attack(ctx,st,userKey,mid,movedFirst){
 const user=st[userKey],target=st[userKey==='a'?'f':'a'],raw=ctx.db.moves[mid],env=st.env;
 const out=[];
 if(!raw)return [{p:1,st}];
 user.lastMove=mid;
 // 反击类：需要本回合先挨到对应类别的攻击
 if(COUNTER_MOVES[mid]){const [cat,mult]=COUNTER_MOVES[mid],h=user.hitThisTurn;if(h&&h.dmg>0&&(!cat||h.cat===cat)&&user.hp>0){target.hp-=h.dmg*mult;}return [{p:1,st}];}
 if(raw.category==='Status'){
  const selfTarget=['self','allySide','allies','adjacentAllyOrSelf','allyTeam','all','foeSide'].includes(raw.target);
  const a=selfTarget?1:accuracyOf(user,target,{...raw,_id:mid},env)*(target.invuln?0:1);
  if(a>=.995){if(!statusMove(ctx,st,user,target,mid,raw))user.wasted=(user.wasted||0)+1;return [{p:1,st}];}
  const ok=cloneState(st),okUser=ok[userKey],okTarget=ok[userKey==='a'?'f':'a'];
  if(!statusMove(ctx,ok,okUser,okTarget,mid,raw))okUser.wasted=(okUser.wasted||0)+1;
  user.wasted=(user.wasted||0)+1;
  return a<=.005?[{p:1,st}]:[{p:a,st:ok},{p:1-a,st}];
 }
 // 蓄力招式：第一回合蓄力（飞空/挖洞等同时躲开攻击）
 if(raw.flags?.charge&&!user.charging&&!chargeFree(user,mid,env)){user.charging=mid;if(SEMI_INVULNERABLE.has(mid))user.invuln=true;return [{p:1,st}];}
 user.charging=null;user.invuln=false;
 if(target.invuln)return [{p:1,st}];
 if(target.protect&&raw.flags?.protect!==0&&!raw.breaksProtect){
  const c=target.protChance??1;if(c>=.995)return [{p:1,st}];
  // 连续守住可能失败：按概率分叉
  const fail=cloneState(st);fail[userKey==='a'?'f':'a'].protect=false;
  return [{p:c,st},...attack(ctx,fail,userKey,mid,movedFirst).map(b=>({p:b.p*(1-c),st:b.st}))];
 }
 const r=dmg(ctx,user,target,mid,env);
 if(!r||r.scale<=0||r.rolls.at(-1)<=0){user.wasted=(user.wasted||0)+1;return [{p:1,st}];}
 const hit=r.acc*r.scale*outputFactor(user)*(user.flinchRisk?1-user.flinchRisk:1);
 const apply=(s,amount,ko)=>{
  const u=s[userKey],t=s[userKey==='a'?'f':'a'];
  let dealt=amount;
  if(t.sub>0&&!SOUND_BYPASS(raw)&&u.ability!=='infiltrator'){dealt=Math.min(amount,t.sub);t.sub-=dealt;if(t.sub<=0)t.sub=0;ko=false;}
  else{
   if(ko){if(t.hp>=t.x.maxHp&&(t.item==='focussash'||t.ability==='sturdy')&&!raw.multihit){dealt=t.hp-1;t.hp=1;if(t.item==='focussash')t.item='';ko=false;}else{dealt=t.hp;t.hp=0;}}
   else t.hp=Math.max(1,t.hp-amount);
   t.hitThisTurn={dmg:dealt,cat:raw.category};
  }
  if(raw.drain)u.hp=Math.min(u.x.maxHp,u.hp+dealt*raw.drain[0]/raw.drain[1]);
  if(raw.recoil&&u.ability!=='rockhead'&&u.ability!=='magicguard')u.hp-=dealt*raw.recoil[0]/raw.recoil[1];
  if(raw.selfdestruct)u.hp=0;
  if(raw.flags?.recharge&&t.hp>0)u.recharge=true;
  if(raw.self?.boosts)boost(u,raw.self.boosts,u.ability==='contrary'?-1:1);
  if(t.hp<=0&&t.dbond)u.hp=0;
  if(t.hp>0){
   for(const sec of secondaryList(raw)){const c=(sec.chance||100)/100;
    if(sec.self?.boosts){if(c>=.7)boost(u,sec.self.boosts);else s.bonus[u.side]+=c*.03*Object.values(sec.self.boosts).reduce((a,b)=>a+b,0);}
    if(sec.boosts&&t.sub<=0&&!s.env.sides[t.side].mist&&!['clearbody','whitesmoke','shielddust'].includes(t.ability)){if(c>=.7)boost(t,sec.boosts);else s.bonus[u.side]+=c*.03*-Object.values(sec.boosts).reduce((a,b)=>a+b,0);}
    if(sec.status&&t.sub<=0&&t.ability!=='shielddust'&&canStatus(ctx,u,t,sec.status,null,s.env)){if(c>=.7)setStatus(t,sec.status);else s.bonus[u.side]+=c*STATUS_VALUE[sec.status]*ctx.statusWeight;}
    if(id(sec.volatileStatus)==='confusion'&&t.conf<=0&&t.sub<=0){if(c>=.7)t.conf=3;else s.bonus[u.side]+=c*.06;}
    if(id(sec.volatileStatus)==='flinch'&&movedFirst&&t.sub<=0)t.flinchRisk=Math.max(t.flinchRisk||0,c);
   }
   if(mid==='knockoff'&&t.item){t.item='';s.bonus[u.side]+=.03;}
  }
  if(mid==='rapidspin'||mid==='mortalspin'||mid==='defog'){const mine=s.env.sides[u.side];if(mine.spikes||mine.stealthrock||mine.toxicspikes||mine.stickyweb){s.bonus[u.side]+=.04*Math.min(3,s.myBench[u.side]);mine.spikes=0;mine.stealthrock=false;mine.toxicspikes=0;mine.stickyweb=false;}if(mid==='rapidspin')boost(u,{spe:1});}
 };
 const n=r.rolls.length,koRolls=r.rolls.filter(x=>x>=target.hp),subUp=target.sub>0&&!SOUND_BYPASS(raw);
 let pKO=subUp?0:hit*koRolls.length/n;
 if(pKO>.97)pKO=1;if(pKO<.03)pKO=0;
 if(pKO>0){const s=pKO>=1?st:cloneState(st);apply(s,target.hp,true);out.push({p:pKO,st:s});}
 if(pKO<1){
  const low=subUp?r.rolls:r.rolls.filter(x=>x<target.hp),pLow=hit*low.length/n,meanLow=low.length?low.reduce((a,b)=>a+b,0)/low.length:0;
  const expected=pLow*meanLow/(1-pKO);
  if(expected>0)apply(st,expected,false);
  out.push({p:1-pKO,st});
 }
 return out;
}
function cloneState(st){return{a:clone(st.a),f:clone(st.f),bench:st.bench,brought:st.brought,env:{...st.env,sides:[{...st.env.sides[0]},{...st.env.sides[1]}]},bonus:[st.bonus[0],st.bonus[1]],foeBench:st.foeBench,myBench:st.myBench,lost:st.lost,ref:st.ref,benchLoss:st.benchLoss,turn:st.turn,fbench:st.fbench,foeLoss:st.foeLoss,unseen:st.unseen};}
function residual(st){
 const env=st.env;
 for(const [m,o] of [[st.a,st.f],[st.f,st.a]]){
  if(m.hp<=0)continue;const max=m.x.maxHp,mg=m.ability==='magicguard';
  if(!mg&&['sand','sandstorm'].includes(env.weather)&&!m.types.some(t=>['Rock','Ground','Steel'].includes(t))&&!['sandveil','sandrush','sandforce','overcoat'].includes(m.ability))m.hp-=max/16;
  if(m.item==='leftovers'||m.item==='blacksludge'&&m.types.includes('Poison'))m.hp=Math.min(max,m.hp+max/16);
  if(m.ring)m.hp=Math.min(max,m.hp+max/16);
  if(m.seeded&&!mg&&o.hp>0){const d=Math.min(m.hp,max/8);m.hp-=d;o.hp=Math.min(o.x.maxHp,o.hp+d);}
  if(!mg){
   if(m.status==='psn')m.hp-=m.ability==='poisonheal'?-max/8:max/8;
   else if(m.status==='tox'){m.hp-=m.ability==='poisonheal'?-max/8:max*Math.min(15,m.tox||1)/16;m.tox=(m.tox||1)+1;}
   else if(m.status==='brn')m.hp-=max/16;
   if(m.cursed)m.hp-=max/4;
   if(m.trapped)m.hp-=max/8;
  }
  if(m.hp>max)m.hp=max;
  if(m.wish){m.wish--;if(!m.wish)m.hp=Math.min(max,m.hp+max/2);}
  if(m.yawn){m.yawn--;if(!m.yawn&&!m.status){m.status='slp';m.slp=1;}}
  if(m.conf>0)m.conf--;if(m.encored>0)m.encored--;if(m.taunted>0)m.taunted--;
  m.protect=false;m.protChance=undefined;m.flinchRisk=0;m.hitThisTurn=null;m.dbond=false;
  if(m.hp<=0)m.hp=0;
 }
}
/** 局面价值：以“几只宝可梦的体力”为单位。正数对 AI 有利。 */
function evaluate(ctx,st){
 const a=st.a,f=st.f,ref=st.ref;
 const fFrac=Math.max(0,f.hp)/f.x.maxHp,aFrac=Math.max(0,a.hp)/a.x.maxHp;
 let v=(st.foeLoss||0)+(ref.f-fFrac)+(f.hp<=0?KO_BONUS:0)-((ref.a[a.index]||0)-aFrac)-(a.hp<=0?KO_BONUS:0)-st.benchLoss+st.bonus[0]-st.bonus[1];
 // 决胜：对手（含未露面的）全部倒下 = 赢；己方全部倒下 = 输。比“多打掉一点体力”重要得多。
 const W=X('win');
 if(W){if(f.hp<=0&&!(st.fbench?.length)&&!(st.unseen>0))v+=W;if(a.hp<=0&&!st.bench.length)v-=W;}
 const sw=ctx.statusWeight;
 if(f.hp>0){ // 留在对手身上的异常状态在推演之后还会继续起作用
  if(f.status&&f.status!==ref.fStatus)v+=({par:.05,brn:.04,psn:.025,tox:.05,slp:.03*(f.slp||0),frz:.08}[f.status]||0)*sw;
  const fUps=['atk','spa','spe'].reduce((s,k)=>s+Math.max(0,f.stages[k]-(ref.fStages[k]||0)),0);v-=.05*fUps*fFrac;
 }
 if(a.hp>0){
  // 强化留在场上的后续价值（对手还有后备时才算）
  const more=Math.min(1,(st.foeBench+(f.hp>0?1:0))/2);
  const ups=Math.max(0,Math.max(a.stages.atk,a.stages.spa))+Math.max(0,a.stages.spe)*.6+Math.max(0,a.stages.def+a.stages.spd)*.25+Math.max(0,a.stages.evasion)*.5;
  const base=Math.max(0,Math.max(ref.aStages.atk||0,ref.aStages.spa||0))+Math.max(0,ref.aStages.spe||0)*.6+Math.max(0,(ref.aStages.def||0)+(ref.aStages.spd||0))*.25+Math.max(0,ref.aStages.evasion||0)*.5;
  v+=.055*(ups-(a.index===ref.aIndex?base:0))*aFrac*more;
  const downs=Math.min(0,a.stages.atk)+Math.min(0,a.stages.spa);v+=.02*downs*more;
  if(a.sub>0)v+=.05;
  if(a.status&&a.index===ref.aIndex&&a.status!==ref.aStatus)v-=({par:.05,brn:.04,psn:.03,tox:.05,slp:.08,frz:.08}[a.status]||0);
 }
 v-=.012*(a.wasted||0); // 白白浪费的回合
 return v;
}
function order(ctx,st,am,fm){
 // 返回 AI 先手的概率
 const pa=am?(ctx.db.moves[am]?.priority||0)+(st.a.ability==='prankster'&&ctx.db.moves[am]?.category==='Status'?1:0):0;
 const pf=fm?(ctx.db.moves[fm]?.priority||0):0;
 if(pa!==pf)return pa>pf?1:0;
 const sa=speedOf(st.a,st.env),sf=speedOf(st.f,st.env);
 let p;
 if(ctx.v.oracle)p=sa>sf?1:sa<sf?0:.5;
 else{
  // 对手的速度只能按种族值估计：练过的宝可梦通常比估计值更快一些，因此接近时不当作必定先手。
  const rel=sa/Math.max(1,sf);p=clamp((rel-.9)/.22,0,1);
  // 公开证据：上一次同场对攻时谁先动（速度相关状态没有变化时才采用）
  const ev=ctx.orderEvidence;
  if(ev!=null&&st.a.index===ctx.orderIndex&&st.a.stages.spe===0&&st.f.stages.spe===0&&st.a.status!=='par'&&st.f.status!=='par'&&st.env.sides[0].tailwind===ctx.env0.sides[0].tailwind&&st.env.sides[1].tailwind===ctx.env0.sides[1].tailwind)p=ev?Math.max(p,.94):Math.min(p,.06);
 }
 return st.env.trickRoom?1-p:p;
}
/** 回合开始时：该不该动（睡眠/冰冻/硬直）。返回 true 表示本回合不能出招。 */
function startOfTurnSkip(m){
 if(m.recharge){m.recharge=false;return true;}
 // 睡眠：slp = 还要睡的回合数；整回合都保持睡眠状态（对它再用催眠会失败），下一回合开始时醒来
 if(m.status==='slp'){if(m.slp>0){m.slp--;return true;}m.status='';return false;}
 if(m.status==='frz')return true;
 return false;
}
/** 推演一回合，返回分支列表。myAct: {kind:'move',mid} | {kind:'switch',to} | null(自动选最疼的) */
function playTurn(ctx,st,myAct){
 const env=st.env,f=st.f,a0=st.a;
 // —— 对手的行动：针对“回合开始时站在场上的我方”选最疼的招式（我方换人时它并不知道）
 let fm=null;
 const fSkip=startOfTurnSkip(f);
 if(!fSkip&&!(f.encored>0))fm=bestAttack(ctx,f,a0,env);
 let am=null,switched=false;
 if(myAct?.kind==='switch'){switched=true;const back={...a0,stages:zeroStages(),conf:0,seeded:false,cursed:false,sub:0,yawn:0,recharge:false,charging:null,invuln:false,ring:false,trapped:false,protStreak:0,tox:a0.status==='tox'?1:0,actedThisStay:false};
  st.bench=[...st.bench.filter(c=>c.index!==myAct.to.index&&c.index!==a0.index),back];st.a=myAct.to;enterHazards(st,st.a);}
 else{
  const asleep=a0.status==='slp'&&a0.slp>0,want=myAct?.kind==='move'?myAct.mid:null;
  if(asleep&&(want==='sleeptalk'||want==='snore')){
   if(a0.slp>0)a0.slp--;
   // 梦话：随机使出其他招式，按“其余攻击招式的中等水平”近似；打鼾按本身威力
   if(want==='snore')am='snore';else{const others=a0.allMoves.filter(m=>m!=='sleeptalk'&&ctx.db.moves[m]&&ctx.db.moves[m].category!=='Status');am=others.length?others[Math.floor(others.length/2)]:null;}
   a0.sleepActing=true;
  }else if(!startOfTurnSkip(a0))am=want||bestAttack(ctx,a0,f,env);
 }
 if(st.a.hp<=0)return [{p:1,st}];
 const pFirst=switched?1:order(ctx,st,am,fm);
 const run=(s,meFirst)=>{
  const seq=meFirst?[['a',am],['f',fm]]:[['f',fm],['a',am]];
  let branches=[{p:1,st:s}];
  seq.forEach(([who,mv],i)=>{
   const next=[];
   for(const b of branches){
    const u=b.st[who],t=b.st[who==='a'?'f':'a'];
    if(!mv||u.hp<=0||t.hp<=0||(who==='a'&&switched)){next.push(b);continue;}
    // 本回合刚被催眠/冰冻（对方先手得逞）：这一下出不了手，并算作一个睡眠回合
    if(u.status==='slp'&&!u.sleepActing){next.push(b);continue;}
    if(u.status==='frz'){next.push(b);continue;}
    u.movedThisTurn=true;
    for(const r of attack(ctx,b.st,who,mv,i===0))next.push({p:b.p*r.p,st:r.st});
   }
   branches=next;
  });
  for(const b of branches){residual(b.st);b.st.a.sleepActing=false;b.st.a.movedThisTurn=false;b.st.f.movedThisTurn=false;}
  return branches;
 };
 if(pFirst>=.8||pFirst<=.2||!am||!fm)return run(st,pFirst>=.5);
 const alt=cloneState(st);
 return [...run(st,true).map(b=>({p:b.p*pFirst,st:b.st})),...run(alt,false).map(b=>({p:b.p*(1-pFirst),st:b.st}))];
}
function enterHazards(st,b){
 const s=st.env.sides[b.side];if(b.item==='heavydutyboots'||b.ability==='magicguard')return;
 const max=b.x.maxHp;let loss=0;
 if(s.stealthrock)loss+=max*typeEff('Rock',b.types)/8;
 if(isGrounded(b)){loss+=max*[0,1/8,1/6,1/4][clamp(s.spikes,0,3)];if(s.toxicspikes&&!b.status&&!b.types.includes('Poison')&&!b.types.includes('Steel'))setStatus(b,s.toxicspikes>=2?'tox':'psn');if(s.stickyweb)boost(b,{spe:-1});}
 b.hp=Math.max(0,b.hp-loss);
}
function bestDamageFrac(ctx,att,def,env){const m=bestAttack(ctx,att,def,env),r=m&&dmg(ctx,att,def,m,env);return r?Math.min(1,r.mean*r.acc*r.scale/Math.max(1,def.hp)):0;}
/** 场上的倒下后，换上对攻最占优的后备继续推演（不花回合）。高手看的是整队的交换，而不是只看眼前这一只。 */
function bringNext(ctx,st){
 const gone=st.a;st.benchLoss+=(st.ref.a[gone.index]||0)+KO_BONUS;
 let best=null,bs=-Infinity;
 for(const c of st.bench){const s=bestDamageFrac(ctx,c,st.f,st.env)-bestDamageFrac(ctx,st.f,c,st.env)+.2*c.hp/c.x.maxHp;if(s>bs){bs=s;best=c;}}
 st.bench=st.bench.filter(c=>c!==best);const next=clone(best);enterHazards(st,next);st.a=next;st.brought=(st.brought||0)+1;
}
/** 对手场上的倒下后：它已经露过面的后备里，对我方眼前这只最占优的那只上场（不花回合）。 */
function bringNextFoe(ctx,st){
 st.foeLoss=(st.foeLoss||0)+st.ref.f+KO_BONUS;
 let best=null,bs=-Infinity;
 for(const c of st.fbench){const s=bestDamageFrac(ctx,c,st.a,st.env)-bestDamageFrac(ctx,st.a,c,st.env)+.2*c.hp/c.x.maxHp;if(s>bs){bs=s;best=c;}}
 st.fbench=st.fbench.filter(c=>c!==best);const next=clone(best),before=Math.max(0,next.hp)/next.x.maxHp;enterHazards(st,next);st.f=next;
 st.ref={...st.ref,f:before,fStatus:next.status,fStages:{...next.stages}};st.foeBench=Math.max(0,st.foeBench-1);
 st.a.flinchRisk=0;
}
function rollout(ctx,st,depth,myAct,budget,opt){
 if(st.a.hp<=0&&st.f.hp>0&&(depth>0||opt?.tail>0)&&budget.n>0&&st.bench.length&&!st.a.counted){
  bringNext(ctx,st);myAct=null;
  if(st.a.hp<=0){st.a.counted=true;return evaluate(ctx,st);}
 }
 if(st.f.hp<=0&&st.a.hp>0&&budget.n>0&&st.fbench?.length&&(depth>0||opt?.tail>0)){
  bringNextFoe(ctx,st);myAct=null;
  if(st.f.hp<=0)return evaluate(ctx,st);
 }
 if(st.a.hp<=0||st.f.hp<=0||budget.n<=0)return evaluate(ctx,st);
 if(depth<=0){
  // 推演深度用完之后：不再分叉，只沿“最可能的结果”把这场交换继续推到底（看整队的走向，而不是停在半路）
  if(!(opt?.tail>0))return evaluate(ctx,st);
  budget.n--;
  let top=null;for(const b of playTurn(ctx,st,myAct))if(!top||b.p>top.p)top=b;
  return top?rollout(ctx,top.st,0,null,budget,{...opt,tail:opt.tail-1,ply2:0}):evaluate(ctx,st);
 }
 budget.n--;
 let total=0;
 for(const b of playTurn(ctx,st,myAct)){
  if(b.p<=0)continue;
  if(b.p<.04){total+=b.p*evaluate(ctx,b.st);continue;}
  const next=opt?.ply2?{...opt,ply2:Math.max(0,(+opt.ply2||0)-1)}:opt;
  // 第二手：不只是“接着用最疼的招式”，也看一眼下一回合改用回复／强化／异常状态招式会不会更好
  if(opt?.ply2&&b.p>=.2&&b.st.a.hp>0&&b.st.f.hp>0&&budget.n>40){
   const cands=b.st.a.moves.filter(m=>ctx.db.moves[m]?.category==='Status').slice(0,3).map(mid=>({kind:'move',mid}));
   if(cands.length){
    let bestV=-Infinity;
    for(const c of [null,...cands]){const v=rollout(ctx,cloneState(b.st),depth-1,c,budget,next);if(v>bestV)bestV=v;}
    total+=b.p*bestV;continue;
   }
  }
  total+=b.p*rollout(ctx,b.st,depth-1,null,budget,next);
 }
 return total;
}
function initialState(ctx,a,f,extra={}){
 const v=ctx.v,alive=p=>p&&(p.unseen||p.hpPercent>0);
 const foeBench=v.opponent.filter((p,i)=>i!==v.active[1][0]&&alive(p)).length;
 const ownBench=v.own.filter((p,i)=>i!==a.index&&p.hp>0).length;
 const refA={};v.own.forEach((p,i)=>{refA[i]=p.maxHp>0?Math.max(0,p.hp)/p.maxHp:0;});
 const fb=X('fbench')?(extra.fbench||ctx.fbench||[]).filter(c=>c.index!==f.index&&c.hp>0):[],unseen=X('fbench')?v.opponent.filter((p,i)=>i!==v.active[1][0]&&p&&p.unseen).length:foeBench;
 return{fbench:fb,unseen,foeLoss:0,a:clone(a),f:clone(f),bench:(extra.bench||[]).filter(c=>c.index!==a.index&&c.hp>0),env:{...ctx.env0,sides:[{...ctx.env0.sides[0]},{...ctx.env0.sides[1]}]},bonus:[0,0],foeBench,myBench:[ownBench,foeBench],lost:0,benchLoss:0,turn:0,
  ref:{f:Math.max(0,f.hp)/f.x.maxHp,a:refA,aIndex:extra.refIndex??a.index,aStages:extra.refStages||{...a.stages},aStatus:extra.refStatus??a.status,fStatus:f.status,fStages:{...f.stages}}};
}
/** 对手已经露过面、还能战斗的后备（各取最可能的一组配置）。只用公开信息。 */
function knownFoeBench(ctx,fi,rng){
 const out=[];if(!X('fbench'))return out;
 ctx.v.opponent.forEach((p,i)=>{if(i===fi||!p||p.unseen||!(p.hpPercent>0))return;try{const w=foeWorlds(ctx,p,i,1,rng)?.[0];if(w&&w.hp>0){w.actedThisStay=false;w.stages=zeroStages();w.conf=0;w.seeded=false;w.cursed=false;w.sub=0;w.yawn=0;w.recharge=false;w.protStreak=0;out.push(w);}}catch{}});
 return out;
}
/** 推演打平时的取舍：即使“看起来必输”，也要出伤害最高的招式（对手的速度与伤害只是估计）；绝不点无效招式。 */
function rootTieBreak(ctx,me,foe,mid,raw){
 if(!raw)return -.08;
 const st=initialState(ctx,me,foe);
 if(raw.category==='Status'){
  if(COUNTER_MOVES[mid])return 0;
  return statusMove(ctx,st,st.a,st.f,mid,raw)?0:-.08;
 }
 if(COUNTER_MOVES[mid]||mid==='bide')return -.02;
 const r=dmg(ctx,me,foe,mid,st.env);if(!r||r.scale<=0||r.rolls.at(-1)<=0)return -.08;
 return .04*Math.min(1,r.mean*r.acc*r.scale/Math.max(1,foe.hp));
}
function mechanicBonus(ctx,action,me,raw,foe){
 const k=action.mechanic;if(!k)return 0;
 const useful=raw&&raw.category!=='Status'&&typeEff(raw.type,foe.types)>0;
 if(k==='mega')return .06;
 if(k==='z')return useful&&foe.hp/foe.x.maxHp>.3?.12:-.2;
 if(k==='dynamax')return useful&&me.hp/me.x.maxHp>.4?.12:-.1;
 if(k==='tera'){const p=ctx.v.own[me.index];return useful&&raw.type===p.teraType?.08:-.03;}
 return 0;
}

// ---------------------------------------------------------------- 对外：回合决策
/**
 * 对每个合法行动给出战术价值。
 * @returns {{values:Map<string,number>, best:string, info:object}|null}  不适用（双打等）时返回 null
 */
export function tacticianValues(view,db,{tier='regular',seed=1,actionKey}={}){
 if(!view||view.double||view.firstFaintLoses||!Array.isArray(view.legal?.[0]))return null;
 const T=TAC_TIERS[tier]||TAC_TIERS.regular,ctx=new Ctx(view,db,tier);ctx.statusWeight=T.status;
 const ai=view.active[0][0],fi=view.active[1][0],self=view.own[ai],vis=view.opponent[fi];
 if(!self||!(self.hp>0)||!vis||vis.unseen||!(vis.hpPercent>0))return null;
 const rng=seeded(seed^0x7ac71c1a),worlds=foeWorlds(ctx,vis,fi,T.worlds,rng);if(!worlds?.length)return null;
 const me=ownMon(ctx,self,ai),legal=view.legal[0],started=performance.now();
 const team=view.own.map((p,i)=>p&&p.hp>0?(i===ai?me:ownMon(ctx,p,i)):null),bench=team.filter((c,i)=>c&&i!==ai).map(c=>({...c,actedThisStay:false}));
 // 公开的出手顺序证据（上一次同场对攻时谁先动）
 const ev=vis.circuitOrder;ctx.orderIndex=ai;ctx.orderEvidence=ev&&ev.vs===me.x.species&&view.turn-ev.t<=8?!ev.first:null;
 const values=new Map(),detail={};
 for(const action of legal)values.set(actionKey(action),0);
 ctx.fbench=knownFoeBench(ctx,fi,rng);
 const P2=Math.max(0,+X('ply2',T.ply2||0)||0),NB=(P2?3*P2:1)+(X('tail')?1:0),OPT=()=>({tail:X('tail'),ply2:P2});
 // 一个行动的价值：对手这回合用它最疼的招式，之后双方对攻推演
 const valueOf=(action,foe)=>{
  if(action.kind==='move'){
   if(action.struggle)return rollout(ctx,initialState(ctx,me,foe,{bench}),T.depth,{kind:'move',mid:'struggle'},{n:400*NB},OPT());
   const mid=self.moves[action.index]?.id,raw=db.moves[mid];
   const st=initialState(ctx,me,foe,{bench});
   return rollout(ctx,st,T.depth,{kind:'move',mid},{n:600*NB},OPT())+mechanicBonus(ctx,action,me,raw,foe)+rootTieBreak(ctx,me,foe,mid,raw);
  }
  if(action.kind==='switch'){
   const p=view.own[action.index];if(!p||!(p.hp>0))return -9;
   const b=bench.find(c=>c.index===action.index)||ownMon(ctx,p,action.index);
   const st=initialState(ctx,me,foe,{bench,refIndex:action.index,refStages:{...b.stages},refStatus:b.status});
   let val=rollout(ctx,st,T.depth,{kind:'switch',to:clone(b)},{n:600*NB},OPT())-SWITCH_COST;
   // 离场会丢掉已有的强化
   const ups=Math.max(0,me.stages.atk)+Math.max(0,me.stages.spa)+Math.max(0,me.stages.spe);val-=.05*ups;
   // 离场可以解除的负面状态：剧毒计数、混乱、寄生种子、诅咒
   if(me.status==='tox')val+=.03;if(me.conf>0)val+=.04;
   const run=view.memory?.switchRuns?.[0]||0,recent=(view.memory?.recent||[]).filter(r=>r.kind==='switch'&&view.turn-r.turn<=3);
   if(run>=1)val-=.2*run;if(recent.some(r=>r.from===action.index&&r.to===ai))val-=.3;
   return val;
  }
  return -1;
 };
 let used=0;
 for(const foe of worlds){
  if(used&&performance.now()-started>HORIZON_MS)break;used++;
  for(const action of legal){const key=actionKey(action);values.set(key,values.get(key)+valueOf(action,foe));}
 }
 let best=null,bv=-Infinity;
 for(const [k,v] of values){const m=v/used;values.set(k,m);if(m>bv){bv=m;best=k;}}
 // 主动换人必须明显优于留场出招（否则读招不准时白白让出一回合）
 const stay=Math.max(...legal.filter(a=>a.kind==='move').map(a=>values.get(actionKey(a))),-Infinity);
 for(const a of legal)if(a.kind==='switch'){const k=actionKey(a),v=values.get(k);
  if(T.swap==null&&Number.isFinite(stay))values.set(k,Math.min(v,stay-1));
  else if(Number.isFinite(stay)&&v<stay+T.swap)values.set(k,Math.min(v,stay-.02-(stay+T.swap-v)));}
 best=null;bv=-Infinity;for(const [k,v] of values)if(v>bv){bv=v;best=k;}
 return{values,best,info:{build:TACTICIAN_BUILD,worlds:used,calcCalls:ctx.calls,ms:Math.round(performance.now()-started)}};
}
/** 战术价值 → 概率策略（按档位的稳定度与失误率）。 */
export function tacticianPolicy(view,db,opts){
 const r=tacticianValues(view,db,opts);if(!r)return null;
 const T=TAC_TIERS[opts.tier]||TAC_TIERS.regular,top=Math.max(...r.values.values());
 let policy=[...r.values].map(([key,v])=>({key,value:v,weight:Math.exp(Math.max(-40,(v-top)/T.temp))}));
 const sum=policy.reduce((s,p)=>s+p.weight,0)||1;policy=policy.map(p=>({...p,weight:p.weight/sum}));
 if(T.eps>0){ // 失误：只会错点成别的招式，不会无故换人
  const moves=policy.filter(p=>p.key.startsWith('move:')),n=moves.length;
  if(n>1)policy=policy.map(p=>({...p,weight:p.weight*(1-T.eps)+(p.key.startsWith('move:')?T.eps/n:0)}));
 }
 policy.sort((a,b)=>b.weight-a.weight||a.key.localeCompare(b.key));
 return{policy,best:r.best,info:{...r.info,tier:opts.tier,temp:T.temp,blend:T.blend}};
}
/** 与原搜索策略做几何融合：weight = 战术^blend × 搜索^(1-blend)。 */
export function blendTactician(searchPolicy,tac,blend){
 const base=new Map((searchPolicy||[]).map(p=>[p.key,p.weight])),floor=1e-4;
 const out=tac.policy.map(p=>({key:p.key,weight:Math.pow(Math.max(1e-9,p.weight),blend)*Math.pow(Math.max(floor,base.size?(base.get(p.key)||0):1),1-blend)}));
 const sum=out.reduce((s,p)=>s+p.weight,0)||1;
 return out.map(p=>({key:p.key,weight:p.weight/sum})).sort((a,b)=>b.weight-a.weight||a.key.localeCompare(b.key));
}

// ---------------------------------------------------------------- 对外：倒下后的补位
/**
 * 倒下后的补位：对每个可上场的后备推演“它对眼前这只对手”的对攻，返回各自的战术价值。
 * @param {number[]} candidates 可上场的己方队伍下标
 */
export function tacticianReplacement(view,db,candidates,{tier='regular',seed=1}={}){
 if(!view||view.double||view.firstFaintLoses||!candidates?.length)return null;
 const T=TAC_TIERS[tier]||TAC_TIERS.regular,ctx=new Ctx({...view,legal:[[]]},db,tier);ctx.statusWeight=T.status;ctx.orderEvidence=null;
 const fi=view.active[1][0],vis=view.opponent[fi];if(!vis||vis.unseen||!(vis.hpPercent>0))return null;
 const rng=seeded(seed^0x51ed270b),worlds=foeWorlds(ctx,vis,fi,Math.max(1,Math.min(3,T.worlds)),rng);if(!worlds?.length)return null;
ctx.fbench=knownFoeBench(ctx,fi,rng);
 const values=new Map(),mons=new Map();
 view.own.forEach((p,i)=>{if(p&&p.hp>0&&!view.active[0].includes(i)){const m=ownMon(ctx,p,i);m.actedThisStay=false;mons.set(i,m);}});
 const all=[...mons.values()];
 for(const index of candidates){if(!mons.has(index))continue;
  const p=view.own[index];if(!p||!(p.hp>0))continue;const b=mons.get(index);let total=0;
  for(const foe of worlds){
   // 上场不花回合：直接从“它与对手同时出招”开始；先扣掉入场的钉子伤害
   const entered=clone(b),tmp={env:{sides:[ctx.env0.sides[0],ctx.env0.sides[1]]}};enterHazards(tmp,entered);
   if(entered.hp<=0){total+=-1-KO_BONUS;continue;}
   let best=-Infinity;
   const firsts=[null,...entered.moves.filter(m=>db.moves[m]?.category==='Status').map(mid=>({kind:'move',mid}))];
   for(const act of firsts){const st=initialState(ctx,entered,foe,{bench:all});st.ref.a[index]=Math.max(0,p.hp)/p.maxHp;best=Math.max(best,rollout(ctx,st,Math.max(3,T.depth),act,{n:500*(X('tail')?2:1)},{tail:X('tail'),ply2:false}));}
   total+=best;
  }
  values.set(index,total/worlds.length);
 }
 if(!values.size)return null;
 return{values,info:{build:TACTICIAN_BUILD,calcCalls:ctx.calls}};
}

// ---------------------------------------------------------------- 对外：判断依据（调试 / 测试 / 界面说明用）
/** 返回战术层对当前对位的读数：己方各招式伤害区间、对手最疼的招式与伤害区间、先手概率。只读，不做决策。 */
export function tacticianExplain(view,db,{tier='regular',seed=1}={}){
 if(!view||view.double)return null;
 const T=TAC_TIERS[tier]||TAC_TIERS.regular,ctx=new Ctx(view,db,tier);ctx.statusWeight=T.status;
 const ai=view.active[0][0],fi=view.active[1][0],self=view.own[ai],vis=view.opponent[fi];
 if(!self||!(self.hp>0)||!vis||vis.unseen||!(vis.hpPercent>0))return null;
 const foe=foeWorlds(ctx,vis,fi,1,seeded(seed^0x7ac71c1a))?.[0];if(!foe)return null;
 const me=ownMon(ctx,self,ai),env=ctx.env0;ctx.orderIndex=ai;const ev=vis.circuitOrder;ctx.orderEvidence=ev&&ev.vs===me.x.species&&view.turn-ev.t<=8?!ev.first:null;
 const row=(a,d,mid)=>{const r=dmg(ctx,a,d,mid,env);return r?{id:mid,min:r.rolls[0],max:r.rolls.at(-1),mean:Math.round(r.mean*10)/10,acc:Math.round(r.acc*100)/100,scale:r.scale,ko:r.rolls.filter(n=>n>=d.hp).length/r.rolls.length}:{id:mid,status:true};};
 const mine=me.moves.map(m=>row(me,foe,m)),theirs=foe.moves.map(m=>row(foe,me,m)),am=bestAttack(ctx,me,foe,env),fm=bestAttack(ctx,foe,me,env);
 const st=initialState(ctx,me,foe);
 return{me:{species:me.x.species,hp:me.hp,maxHp:me.x.maxHp,speed:speedOf(me,env)},foe:{species:foe.x.species,hp:foe.hp,maxHp:foe.x.maxHp,speed:speedOf(foe,env),assumedMoves:foe.moves.slice(),stats:foe.x.stats},mine,theirs,myBest:am,foeBest:fm,first:order(ctx,st,am,fm)};
}
