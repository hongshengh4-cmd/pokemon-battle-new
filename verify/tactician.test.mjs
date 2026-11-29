// tactician-v2 回归测试：node --test verify/tactician.test.mjs
// 用手写的“公开观察”检查战术层的基本功：拿击杀、不点无效招式、不对睡着的对手再催眠、
// 残血不强化、该换则换、补位选对攻占优的后备；以及信息边界（不读取对手未公开的数据）。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {tacticianValues,tacticianPolicy,tacticianReplacement,tacticianExplain,blendTactician,TAC_TIERS,TACTICIAN_BUILD} from '../src/ai/expert/tactician.mjs';
const J=n=>JSON.parse(fs.readFileSync(new URL(`../src/data/${n}.json`,import.meta.url)));
const db={dex:J('pokedex'),moves:J('moves'),learnsets:J('learnsets'),levelup:J('levelup')};
const actionKey=a=>a.kind==='move'?`move:${a.index}${a.struggle?':struggle':''}${a.mechanic?':'+a.mechanic:''}`:`switch:${a.index}`;
function statsOf(species,level){const b=db.dex[species].baseStats,o={};for(const k of ['hp','atk','def','spa','spd','spe']){const n=Math.floor((2*b[k]+31)*level/100);o[k]=k==='hp'?n+level+10:n+5;}return o;}
function mine(species,level,moves,extra={}){const stats=statsOf(species,level);return{species,speciesId:species,level,stats,maxHp:stats.hp,hp:extra.hp??stats.hp,types:[...db.dex[species].types],ability:(db.dex[species].abilities||[''])[0],item:'',nature:'serious',evs:{},ivs:{},status:extra.status||null,stages:{atk:0,def:0,spa:0,spd:0,spe:0,accuracy:0,evasion:0,...(extra.stages||{})},volatile:extra.volatile||{},moves:moves.map(id=>({id,ppLeft:10,pp:10}))};}
function theirs(species,level,extra={}){return{species,level,hpPercent:extra.hpPercent??100,types:[...db.dex[species].types],status:extra.status||null,stages:{atk:0,def:0,spa:0,spd:0,spe:0,accuracy:0,evasion:0,...(extra.stages||{})},moves:(extra.moves||[]).map(id=>({id,used:1})),ability:null,item:null,itemKnown:false,volatile:extra.volatile||{},lastMove:null,protectStreak:0,seenThisStay:[]};}
function view(own,opponent,{active=0,tier='veteran'}={}){const me=own[active],legal=[...me.moves.map((_,index)=>({kind:'move',index,slot:0})),...own.map((p,index)=>({p,index})).filter(x=>x.index!==active&&x.p.hp>0).map(x=>({kind:'switch',index:x.index,slot:0}))];
 return{profile:{tier,settings:{}},memory:{switchRuns:[0,0],recent:[]},turn:3,double:false,firstFaintLoses:false,own,opponent,active:[[active],[0]],field:{sides:[{},{}]},weather:null,weatherId:null,encounterType:'trainer',legal:[legal]};}
const best=(v,tier='veteran')=>{const r=tacticianValues(v,db,{tier,seed:7,actionKey});assert.ok(r,'tactician should apply');return r;};
const nameOf=(v,key)=>{const [kind,i]=key.split(':');return kind==='move'?v.own[v.active[0][0]].moves[+i].id:'switch>'+v.own[+i].species;};

test('build id and tier table are monotone',()=>{
 assert.equal(TACTICIAN_BUILD,'tactician-v2');
 const order=['wild','novice','regular','veteran','leader','ace','elite','champion'];
 for(let i=1;i<order.length;i++){assert.ok(TAC_TIERS[order[i]].temp<=TAC_TIERS[order[i-1]].temp);assert.ok(TAC_TIERS[order[i]].eps<=TAC_TIERS[order[i-1]].eps);assert.ok(TAC_TIERS[order[i]].depth>=TAC_TIERS[order[i-1]].depth);}
});
test('never clicks a move the target is immune to; prefers the super-effective one',()=>{
 const v=view([mine('sandslash',30,['bulldoze','rockslide','swift','swordsdance'])],[theirs('pidgeotto',30)]);
 const r=best(v);assert.equal(nameOf(v,r.best),'rockslide');
 const bulldoze=r.values.get('move:0');for(const k of ['move:1','move:2'])assert.ok(r.values.get(k)>bulldoze,'immune Ground move must rank below real attacks');
});
test('takes the knockout instead of setting up or using a weaker move',()=>{
 const v=view([mine('raichu',40,['nastyplot','thunderbolt','quickattack','thunderwave'])],[theirs('gyarados',40,{hpPercent:35})]);
 assert.equal(nameOf(v,best(v).best),'thunderbolt');
});
test('does not put a sleeping target to sleep again',()=>{
 const v=view([mine('ivysaur',30,['sleeppowder','seedbomb','poisonpowder','takedown'])],[theirs('aerodactyl',30,{status:'slp'})]);
 const r=best(v);assert.notEqual(nameOf(v,r.best),'sleeppowder');assert.notEqual(nameOf(v,r.best),'poisonpowder');
});
test('does not boost at low HP in front of a strong attacker',()=>{
 const v=view([mine('scyther',40,['swordsdance','wingattack','slash','agility'],{hp:20})],[theirs('golem',40,{moves:['rockslide']})]);
 const n=nameOf(v,best(v).best);assert.ok(n!=='swordsdance'&&n!=='agility',n);
});
test('Ghost-type Curse (costs half HP) is not thrown away in a match-up that is already won',()=>{
 const v=view([mine('gastly',27,['curse','hex','payback','spite'])],[theirs('machop',25,{moves:['karatechop','lowkick']})]);
 assert.equal(nameOf(v,best(v).best),'hex');
});
test('switches out of a hopeless match-up into a resist that wins',()=>{
 const v=view([mine('charmeleon',32,['flamethrower','slash','smokescreen','scaryface']),mine('venusaur',38,['razorleaf','sleeppowder','takedown','growth'])],[theirs('golduck',33,{moves:['surf']})]);
 const r=best(v,'leader');assert.equal(nameOf(v,r.best),'switch>venusaur');
});
test('sacrifices a doomed Pokémon instead of feeding a reserve that would also lose after taking the hit',()=>{
 // 后备只有攻击招式可用时（这里是没有催眠粉的妙蛙草），各档位都不该把它送上去白挨一下。
 const v=view([mine('charmeleon',32,['flamethrower','slash','smokescreen','scaryface']),mine('ivysaur',32,['razorleaf','takedown','growth'])],[theirs('golduck',33,{moves:['surf']})]);
 for(const tier of ['veteran','leader','champion'])assert.ok(best(v,tier).best.startsWith('move:'),tier);
 // 资深及以下不做“第二回合改用变化招式”的比较：带着催眠粉也仍按 v1 的判断留场。
 const w=view([mine('charmeleon',32,['flamethrower','slash','smokescreen','scaryface']),mine('ivysaur',32,['razorleaf','sleeppowder','takedown','growth'])],[theirs('golduck',33,{moves:['surf']})]);
 assert.ok(best(w,'veteran').best.startsWith('move:'));
});
test('tactician-v2: leader and above also weigh a status move on the second turn; lower tiers are unchanged',()=>{
 for(const t of ['wild','novice','regular','veteran'])assert.ok(!TAC_TIERS[t].ply2,t);
 for(const t of ['leader','ace','elite','champion','master'])assert.equal(TAC_TIERS[t].ply2,1,t);
 // 换上妙蛙草挨一发冲浪之后，下一回合先用催眠粉再对攻 —— 只有把这一步算进去，这次换人才值得。
 const mk=()=>view([mine('charmeleon',32,['flamethrower','slash','smokescreen','scaryface']),mine('ivysaur',32,['razorleaf','sleeppowder','takedown','growth'])],[theirs('golduck',33,{moves:['surf']})]);
 const on=best(mk(),'leader');
 let off;globalThis.__TAC_FLAGS={ply2:0};try{off=best(mk(),'leader');}finally{delete globalThis.__TAC_FLAGS;}
 assert.ok(on.values.get('switch:1')>off.values.get('switch:1')+.3,'the reserve that can put the attacker to sleep is worth more once the second turn is considered');
 for(const k of ['move:0','move:1'])assert.ok(Math.abs(on.values.get(k)-off.values.get(k))<.05,'staying in to attack is valued the same either way');
 assert.equal(nameOf(mk(),on.best),'switch>ivysaur');assert.ok(off.best.startsWith('move:'));
 // 关掉之后与低档的算法一致：同一局面在资深档不受这个开关影响。
 const a=best(mk(),'veteran');globalThis.__TAC_FLAGS={ply2:0};let b2;try{b2=best(mk(),'veteran');}finally{delete globalThis.__TAC_FLAGS;}
 assert.deepEqual([...a.values],[...b2.values]);
});
test('tactician-v2: the second-turn comparison never makes a won position worse or costs a knockout',()=>{
 const ko=view([mine('raichu',40,['nastyplot','thunderbolt','quickattack','thunderwave'])],[theirs('gyarados',40,{hpPercent:35})]);
 for(const tier of ['leader','champion'])assert.equal(nameOf(ko,best(ko,tier).best),'thunderbolt',tier);
 const slp=view([mine('ivysaur',30,['sleeppowder','seedbomb','poisonpowder','takedown'])],[theirs('aerodactyl',30,{status:'slp'})]);
 for(const tier of ['leader','champion']){const n=nameOf(slp,best(slp,tier).best);assert.ok(n!=='sleeppowder'&&n!=='poisonpowder',tier+' '+n);}
 const low=view([mine('scyther',40,['swordsdance','wingattack','slash','agility'],{hp:20})],[theirs('golem',40,{moves:['rockslide']})]);
 for(const tier of ['leader','champion']){const n=nameOf(low,best(low,tier).best);assert.ok(n!=='swordsdance'&&n!=='agility',tier+' '+n);}
 const t0=performance.now();for(let i=0;i<5;i++)best(view([mine('charmeleon',32,['flamethrower','slash','smokescreen','scaryface']),mine('ivysaur',32,['razorleaf','sleeppowder','takedown','growth']),mine('raichu',33,['thunderbolt','thunderwave','quickattack','slam'])],[theirs('golduck',33,{moves:['surf']})]),'champion');
 assert.ok((performance.now()-t0)/5<400,'one champion decision stays well under the 0.4 s budget');
});
test('does not switch when staying in already wins',()=>{
 const v=view([mine('raichu',40,['thunderbolt','quickattack','thunderwave','slam']),mine('ivysaur',38,['razorleaf','sleeppowder','takedown','growth'])],[theirs('gyarados',40,{hpPercent:60})]);
 assert.equal(nameOf(v,best(v,'leader').best),'thunderbolt');
});
test('novice and wild tiers never make voluntary switches the top choice',()=>{
 const v=view([mine('charmeleon',32,['flamethrower','slash','smokescreen','scaryface']),mine('venusaur',38,['razorleaf','sleeppowder','takedown','growth'])],[theirs('golduck',33,{moves:['surf']})]);
 for(const tier of ['wild','novice'])assert.ok(best(v,tier).best.startsWith('move:'),tier);
});
test('replacement after a faint picks the reserve that wins the exchange',()=>{
 const own=[mine('pidgeotto',30,['wingattack'],{hp:0}),mine('charmeleon',32,['flamethrower','slash','smokescreen','scaryface']),mine('venusaur',38,['razorleaf','sleeppowder','takedown','growth'])];
 const v={...view(own,[theirs('golduck',33,{moves:['surf']})],{active:0}),legal:undefined};
 const r=tacticianReplacement(v,db,[1,2],{tier:'veteran',seed:3});assert.ok(r);assert.ok(r.values.get(2)>r.values.get(1));
});
test('policy is a proper distribution, sharper at higher tiers, and blends with a search policy',()=>{
 const v=view([mine('raichu',40,['nastyplot','thunderbolt','quickattack','thunderwave'])],[theirs('gyarados',40,{hpPercent:35})]);
 const lo=tacticianPolicy(v,db,{tier:'novice',seed:1,actionKey}),hi=tacticianPolicy(v,db,{tier:'champion',seed:1,actionKey});
 for(const p of [lo,hi]){const sum=p.policy.reduce((s,x)=>s+x.weight,0);assert.ok(Math.abs(sum-1)<1e-9);assert.ok(p.policy.every(x=>x.weight>=0&&Number.isFinite(x.weight)));}
 assert.ok(hi.policy[0].weight>=lo.policy[0].weight);assert.ok(hi.policy[0].weight>.99);
 const flat=v.legal[0].map(a=>({key:actionKey(a),weight:1/v.legal[0].length})),mixed=blendTactician(flat,hi,hi.info.blend);
 assert.equal(mixed[0].key,hi.policy[0].key);assert.ok(Math.abs(mixed.reduce((s,x)=>s+x.weight,0)-1)<1e-9);
});
test('information boundary: hidden opposing fields do not change the result',()=>{
 const foe=theirs('golduck',33,{moves:['surf']}),leaked={...foe,stats:{hp:999,atk:999,def:999,spa:999,spd:999,spe:999},evs:{spe:252},ivs:{spe:0},nature:'timid',hp:1,maxHp:999,privateMoves:['hydropump','psychic','icebeam','calmmind'],item:'choicespecs',itemKnown:false};
 const own=()=>[mine('charmeleon',32,['flamethrower','slash','smokescreen','scaryface']),mine('ivysaur',32,['razorleaf','sleeppowder','takedown','growth'])];
 const a=best(view(own(),[foe])),b=best(view(own(),[leaked]));
 assert.deepEqual([...a.values],[...b.values]);
});
test('degenerate positions do not throw: doubles, unseen foe, struggle, no reserves',()=>{
 const v=view([mine('raichu',40,['thunderbolt'])],[theirs('gyarados',40)]);
 assert.equal(tacticianValues({...v,double:true},db,{tier:'regular',seed:1,actionKey}),null);
 assert.equal(tacticianValues({...v,opponent:[{unseen:true}]},db,{tier:'regular',seed:1,actionKey}),null);
 const s={...v,legal:[[{kind:'move',index:0,struggle:true,slot:0}]]};assert.ok(tacticianValues(s,db,{tier:'regular',seed:1,actionKey}));
 assert.ok(tacticianExplain(v,db,{tier:'regular',seed:1}).mine.length===1);
 assert.equal(tacticianReplacement(v,db,[],{tier:'regular'}),null);
});
