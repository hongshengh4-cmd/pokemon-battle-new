// 开局：出发地区（关都 / 城都 / 丰缘）· 御三家开局 / 任选开局（蛋孵化）。
// 这里只有数据和纯函数：不读写酒馆变量、不碰页面。bridge.js 的开局界面和登记流程从这里取数。
export const OPENING_BUILD = 'opening-region-v1';

export const TYPE_COLOR = {草: '#3fa65a', 毒: '#9b4fc0', 火: '#ef6a2a', 水: '#3a86e8', 电: '#e6b400', 一般: '#9a9a7c', 飞行: '#7f8ff0', 冰: '#4fb8c8', 格斗: '#c2452f', 地面: '#c79a45', 超能力: '#e8558a', 虫: '#8fa81f', 岩石: '#a8923a', 幽灵: '#6b56a0', 龙: '#5a45e0', 恶: '#5a4a44', 钢: '#8e8ea8', 妖精: '#e58fc0'};
export const TYPE_SOFT = {草: '#5fbf7f', 毒: '#b48ad6', 火: '#ff8a4c', 水: '#4aa8ff', 电: '#ffcc33', 一般: '#c9a36b', 飞行: '#8fa7ff', 冰: '#7fd3e0', 格斗: '#e07a5f', 地面: '#d9b36a', 超能力: '#f58fb0', 虫: '#a8c84a', 岩石: '#c4ad5a', 幽灵: '#8f7ac4', 龙: '#7f6cf0', 恶: '#8a7a74', 钢: '#a9a9c4', 妖精: '#f0a8d0'};
export const GEN_ZH = ['', '关都', '城都', '丰缘', '神奥', '合众', '卡洛斯', '阿罗拉', '伽勒尔', '帕底亚'];
export const BAN_LABEL = {传说: '传说的宝可梦', 幻: '幻之宝可梦', 究极异兽: '究极异兽', 悖谬: '悖谬宝可梦'};

/* ---------- 地区 ---------- */
export const REGIONS = {
  关都: {key: 'kanto', en: 'KANTO', tag: '原点', img: 'oak-lab', pos: 'center 30%', gen: 1, town: '真新镇', prof: '大木博士', lab: '大木研究所', date: '1997年 5月22日', event: 'EP001', ep: 'EP001 起', stage: 'S1 出发篇', league: '石英联盟', arc: '动画关都篇', dex: null,
    desc: '动画第一集的那个早晨。从真新镇出发，走遍关都的八座道馆，目标是石英联盟。', with: '小智 · 小霞 · 小刚', trio: ['妙蛙种子', '小火龙', '杰尼龟'], yard: ['小拉达', '波波', '尼多兰', '伊布'],
    towns: ['真新镇', '常青市', '深灰市', '华蓝市', '枯叶市', '玉虹市', '金黄市', '紫苑镇', '浅红市', '红莲镇']},
  城都: {key: 'johto', en: 'JOHTO', tag: '金银篇', img: 'region-johto', pos: 'center 55%', gen: 2, town: '若叶镇', prof: '空木博士', lab: '空木博士研究所', date: '1997年 11月25日', event: 'EP118', ep: 'EP118 起', stage: 'S11 若叶—桔梗篇', league: '城都联盟 · 白银大会', arc: '动画城都篇', dex: '城都图鉴',
    desc: '小智一行来到若叶镇的那一天。从这座吹着开启之风的小镇出发，走向桔梗市，目标是白银大会。', with: '小智 · 小霞 · 小刚', trio: ['菊草叶', '火球鼠', '小锯鳄'], yard: ['尾立', '咕咕', '芭瓢虫', '咩利羊'],
    towns: ['若叶镇', '吉花市', '桔梗市', '桧皮镇', '满金市', '缘朱市', '浅葱市', '湛蓝市', '卡吉镇', '烟墨市']},
  丰缘: {key: 'hoenn', en: 'HOENN', tag: '超世代', img: 'region-hoenn', pos: 'center 55%', gen: 3, town: '未白镇', prof: '小田卷博士', lab: '小田卷博士研究所', date: '1998年 5月15日', event: 'EP276', ep: 'EP276（AG001）起', stage: 'S19 未白—橙华—卡那兹篇', league: '丰缘联盟 · 彩幽大会', arc: '动画丰缘篇', dex: '丰缘图鉴',
    desc: '小智只带着皮卡丘走下未白镇码头的那一天，小遥也在今天领取伙伴。目标是八座道馆与彩幽大会。', with: '小智 · 小遥 · 小胜 · 小刚', trio: ['木守宫', '火稚鸡', '水跃鱼'], yard: ['蛇纹熊', '傲骨燕', '拉鲁拉丝', '土狼犬'],
    towns: ['未白镇', '古玫镇', '橙华市', '卡那兹市', '武斗岛', '凯那市', '紫堇市', '釜炎镇', '茵郁市', '水静市']},
};
export const REGION_NAMES = Object.keys(REGIONS);
export const OPEN_MODES = {
  同行模式: {img: 'mode-companion', en: 'TRAVEL TOGETHER', tag: '推荐', pos: 'center 40%', icon: '🤝'},
  小智模式: {img: 'mode-ash', en: 'BE ASH KETCHUM', tag: '原作', pos: 'center 30%', icon: '🧢'},
  沙盒模式: {img: 'mode-sandbox', en: 'FREE SANDBOX', tag: '自由', pos: 'center 60%', icon: '🗺️'},
};
/* 有专门立绘的伙伴（文件名 st-bridge/img/<值>.webp） */
export const ART = {妙蛙种子: 'starter-bulbasaur', 小火龙: 'starter-charmander', 杰尼龟: 'starter-squirtle', 皮卡丘: 'starter-pikachu', 小拉达: 'starter-rattata', 波波: 'starter-pidgey', 尼多兰: 'starter-nidoranf', 伊布: 'starter-eevee',
  菊草叶: 'starter-chikorita', 火球鼠: 'starter-cyndaquil', 小锯鳄: 'starter-totodile', 木守宫: 'starter-treecko', 火稚鸡: 'starter-torchic', 水跃鱼: 'starter-mudkip',
  尾立: 'starter-sentret', 咕咕: 'starter-hoothoot', 芭瓢虫: 'starter-ledyba', 咩利羊: 'starter-mareep', 蛇纹熊: 'starter-zigzagoon', 傲骨燕: 'starter-taillow', 拉鲁拉丝: 'starter-ralts', 土狼犬: 'starter-poochyena'};
/* 这 22 只的图鉴编号和属性：御三家页面不依赖任选名单文件 */
export const STARTER_INFO = {妙蛙种子: {no: 1, t: ['草', '毒']}, 小火龙: {no: 4, t: ['火']}, 杰尼龟: {no: 7, t: ['水']}, 皮卡丘: {no: 25, t: ['电']}, 小拉达: {no: 19, t: ['一般']}, 波波: {no: 16, t: ['一般', '飞行']}, 尼多兰: {no: 29, t: ['毒']}, 伊布: {no: 133, t: ['一般']}, 菊草叶: {no: 152, t: ['草']}, 火球鼠: {no: 155, t: ['火']}, 小锯鳄: {no: 158, t: ['水']}, 木守宫: {no: 252, t: ['草']}, 火稚鸡: {no: 255, t: ['火']}, 水跃鱼: {no: 258, t: ['水']}, 尾立: {no: 161, t: ['一般']}, 咕咕: {no: 163, t: ['一般', '飞行']}, 芭瓢虫: {no: 165, t: ['虫', '飞行']}, 咩利羊: {no: 179, t: ['电']}, 蛇纹熊: {no: 263, t: ['一般']}, 傲骨燕: {no: 276, t: ['一般', '飞行']}, 拉鲁拉丝: {no: 280, t: ['超能力', '妖精']}, 土狼犬: {no: 261, t: ['恶']}};
/* 城都、丰缘的御三家与沙盒伙伴（Lv5；格式与 kanto-data.js 的 STARTERS 相同，由 kanto-data.js 并入） */
export const REGION_STARTERS = {
  菊草叶: {ability: '茂盛', moves: ['撞击', '叫声', null, null], gender: 'F', desc: '草 · 性情温顺，爱晒太阳，头上的叶子带着甜香。'},
  火球鼠: {ability: '猛火', moves: ['撞击', '瞪眼', null, null], gender: 'M', desc: '火 · 胆子很小，一受惊背上就会喷出火焰。'},
  小锯鳄: {ability: '激流', moves: ['抓', '瞪眼', null, null], gender: 'M', desc: '水 · 活泼好动，看见什么都想咬上一口。'},
  木守宫: {ability: '茂盛', moves: ['拍击', '瞪眼', null, null], gender: 'M', desc: '草 · 沉着冷静，脚底的小钩能爬上笔直的墙。'},
  火稚鸡: {ability: '猛火', moves: ['抓', '叫声', null, null], gender: 'M', desc: '火 · 爱黏着训练家，抱起来暖烘烘的。'},
  水跃鱼: {ability: '激流', moves: ['撞击', '叫声', null, null], gender: 'M', desc: '水 · 头上的鳍能感知水流，力气出奇地大。'},
  尾立: {ability: '逃跑', moves: ['抓', '变圆', null, null], gender: 'M', desc: '一般 · 警觉心强，会用尾巴站起来张望。'},
  咕咕: {ability: '不眠', moves: ['撞击', '叫声', null, null], gender: 'M', desc: '一般/飞行 · 作息极准，每天同一时刻鸣叫。'},
  芭瓢虫: {ability: '虫之预感', moves: ['撞击', '超音波', null, null], gender: 'F', desc: '虫/飞行 · 怕孤单，喜欢和同伴挤在一起。'},
  咩利羊: {ability: '静电', moves: ['撞击', '叫声', null, null], gender: 'F', desc: '电 · 蓬松的羊毛里攒着静电。'},
  蛇纹熊: {ability: '捡拾', moves: ['撞击', '叫声', null, null], gender: 'M', desc: '一般 · 好奇心重，走路总是歪歪扭扭。'},
  傲骨燕: {ability: '毅力', moves: ['啄', '叫声', null, null], gender: 'M', desc: '一般/飞行 · 个头小却不服输，敢向强敌挑战。'},
  拉鲁拉丝: {ability: '同步', moves: ['魅惑之声', '叫声', null, null], gender: 'F', desc: '超能力/妖精 · 能感受人的心情，有些怕生。'},
  土狼犬: {ability: '逃跑', moves: ['撞击', '长嚎', null, null], gender: 'M', desc: '恶 · 一旦认准目标就紧追不放。'},
};
/* 小智模式在城都 / 丰缘「原作开局」时写进存档的原作队伍。等级是按卡内小茂同期阵容估的参考值，可以直接改这张表。 */
export const ASH_ROSTER = {
  城都: {party: [['皮卡丘', 42, 'M'], ['妙蛙种子', 38], ['喷火龙', 45], ['杰尼龟', 38]], box: [['巨钳蟹', 36], ['臭臭泥', 36], ['肯泰罗', 36, 'M'], ['卡比兽', 42]]},
  丰缘: {party: [['皮卡丘', 52, 'M']], box: [['妙蛙种子', 45], ['巨钳蟹', 40], ['臭臭泥', 40], ['肯泰罗', 42, 'M'], ['卡比兽', 48], ['赫拉克罗斯', 44], ['月桂叶', 44, 'F'], ['火球鼠', 42], ['小锯鳄', 42], ['猫头夜鹰', 42], ['小小象', 30]]},
};

/* ---------- 取值规则 ---------- */
export const normalizeRegion = v => (Object.hasOwn(REGIONS, v) ? v : '关都');
export const hasWay = mode => mode !== '沙盒模式';
export const normalizeWay = (mode, v) => (hasWay(mode) && v === '任选' ? '任选' : '御三家');
export const isEggStart = (mode, way) => normalizeWay(mode, way) === '任选';
export function starterList(region, mode) { const r = REGIONS[normalizeRegion(region)]; return mode === '同行模式' ? r.trio.slice() : mode === '小智模式' ? ['皮卡丘'] : r.yard.slice(); }
export function homeOf({region, mode, hometown}) { const r = REGIONS[normalizeRegion(region)]; return mode === '沙盒模式' ? (r.towns.includes(hometown) ? hometown : r.town) : mode === '小智模式' ? '真新镇' : r.town; }
const shortDate = r => r.date.replace(/^\d+年 /, '');

/* 每种“地区 × 模式”在模式卡上显示的时间、地点、说明 */
export function modeInfo(region, mode) {
  const k = normalizeRegion(region), r = REGIONS[k], time = r.date + ' 07:00';
  if (mode === '同行模式') return {time, loc: `${r.town}·${r.lab}`, desc: k === '关都' ? '你是同一天从真新镇出发的新人训练家。小智、小霞、小刚都是 NPC，可以同行，也可以各走各的路。'
    : k === '城都' ? '你是今天从若叶镇出发的新人训练家。这一天小智、小霞、小刚也会来到镇上；可以同行，也可以各走各的路。'
    : '你是今天从未白镇出发的新人训练家。小智带着皮卡丘今天下船，小遥也在今天领取伙伴；可以同行，也可以各走各的路。'};
  if (mode === '小智模式') return k === '关都' ? {time, loc: '真新镇·家中', desc: '你扮演小智的位置，从家中的清晨开始。皮卡丘先预登记，到研究所的节点由你确认领取，不会提前进入队伍。'}
    : k === '城都' ? {time, loc: '若叶镇郊外·浓雾森林', desc: '你站在小智的位置，从前往若叶镇的这一天继续。皮卡丘和原作此时的伙伴按剧情进度写入队伍。'}
    : {time, loc: '未白镇·码头', desc: '你站在小智的位置，只带着皮卡丘抵达丰缘；其余伙伴留在大木研究所。'};
  return {time, loc: `${r.town}·${r.lab}后院`, desc: `你是${k}的一名训练家，自由旅行。动画主线剧情全部关闭，不会触发任何主线事件；原作人物只在你主动遇到时出现。`};
}

/* 开场：时间、地点、一段开场白（确认页的预告，也作为第一条回复的位置与语气参考） */
export function openingScene({region, mode, way, partner, hometown}) {
  const k = normalizeRegion(region), r = REGIONS[k], p = partner || '宝可梦', d = shortDate(r), info = modeInfo(k, mode), time = r.date + ' 07:00';
  if (isEggStart(mode, way)) {
    const ash = mode === '小智模式', h = homeOf({region: k, mode, hometown});
    if (ash && k === '丰缘') return {art: 'start-egg', title: '蛋孵化的早晨', time, loc: '前往未白镇的渡轮·船舱',
      text: [`${d}，清晨七点。渡轮的舷窗外，未白镇的海岸线已经出现在远处。`,
        '床头的孵化器里，那颗你带上船的宝可梦蛋忽然亮了起来——“咔”，蛋壳上裂开了第一道缝。',
        `光散去之后，一只${p}坐在碎蛋壳中间，眨了眨眼睛，第一眼看见的就是你。`,
        '皮卡丘蜷在毯子里，脸颊烫得厉害。船就要靠岸了，接下来怎么做，由你决定。']};
    const mom = ash ? '花子' : '妈妈';
    const tail = ash ? (k === '关都' ? '今天是去大木研究所领取宝可梦的日子——而你，已经有了第一位伙伴。' : `今天是动身前往${k}的日子。`) : `今天是${r.town}的新人训练家出发的日子——而你，已经有了第一位伙伴。`;
    return {art: 'start-egg', title: '蛋孵化的早晨', time, loc: `${h}·家中卧室`,
      text: [`${d}，清晨七点。${h}的晨光从窗帘缝里透进卧室。`,
        '书桌上的孵化器里，那颗你照看了很久的宝可梦蛋忽然亮了起来——“咔”，蛋壳上裂开了第一道缝。',
        `光散去之后，一只${p}坐在碎蛋壳中间，眨了眨眼睛，第一眼看见的就是你。`,
        `楼下传来${mom}的声音。${tail}接下来怎么做，由你决定。`]};
  }
  if (mode === '同行模式') return {art: r.img, title: `${r.lab}的早晨`, time: info.time, loc: info.loc,
    text: k === '关都' ? [`${d}，清晨七点。你背着收拾了一整晚的背包，比约好的时间早半个小时站在大木研究所门口。`, `博士看过你的训练家档案，把${p}交到你手里。坡道上停着一辆红色敞篷跑车——小茂天没亮就来过了。`, '远处隐约传来一声惨叫：“我的闹钟——！”']
      : k === '城都' ? [`${d}，清晨七点。若叶镇的风车在晨风里转个不停，你推开了空木博士研究所的门。`, `空木博士把${p}交到你手里：“从今天起，它就是你的伙伴了。”`, '博士说，今天下午还会有从关都来的训练家到镇上办理城都联盟的登记。']
      : [`${d}，清晨七点。未白镇被海风和树叶的气味包着，你来到小田卷博士研究所。`, `助手说博士一早就出门做野外调查了，临走前把给你准备的那颗精灵球留在了桌上——里面是${p}。`, '码头方向传来渡轮靠岸的汽笛声。']};
  if (mode === '小智模式') return {art: k === '关都' ? 'mode-ash' : r.img, title: k === '关都' ? '睡过头的早晨' : k === '城都' ? '前往若叶镇' : `抵达${r.town}`, time: info.time, loc: info.loc,
    text: k === '关都' ? [`${d}，清晨七点。真新镇的晨光透进房间，你还躺在床上——床边的闹钟昨晚摔坏了。`, '楼下传来花子的声音。皮卡丘已经预登记，到研究所的时候由你确认领取。']
      : k === '城都' ? [`${d}。你和小霞、小刚走在通往若叶镇的边界森林里，林间的白雾越来越浓。`, '皮卡丘趴在你肩上；妙蛙种子、喷火龙、杰尼龟在腰间的精灵球里，其余伙伴留在大木研究所。']
      : [`${d}。渡轮在未白镇靠岸，你抱着发烧的皮卡丘冲下码头。`, '其余伙伴都留在了大木研究所，这一次从头开始。']};
  return {art: r.img, title: '自由旅行', time: info.time, loc: info.loc, text: [`${d}，清晨七点。${r.prof}在研究所后院的草地上等你，脚边几只宝可梦正在晒太阳。`, `你带上了${p}。${k}很大，从这里出发，往哪里走都可以。`]};
}

/* 登记时要写进存档的内容（只描述，不写入） */
export function openingPlan({region, mode, way, hometown}) {
  const k = normalizeRegion(region), r = REGIONS[k], w = normalizeWay(mode, way), egg = w === '任选', ash = mode === '小智模式', sandbox = mode === '沙盒模式';
  const scene = openingScene({region: k, mode, way: w, partner: '', hometown}), home = homeOf({region: k, mode, hometown});
  const kantoAsh = ash && k === '关都';
  return {
    region: k, key: r.key, way: w, egg, hometown: home, time: scene.time, location: scene.loc, date: r.date,
    event: r.event, node: 1, nodeStatus: '进行中', free: false, stage: sandbox ? '自由旅行' : r.stage,
    // 关都小智：皮卡丘预登记、到研究所再领（原有流程）。城都 / 丰缘小智：皮卡丘和原作队伍直接在队伍里。
    pendingPikachu: kantoAsh, ashRoster: ash && !kantoAsh ? ASH_ROSTER[k] : null,
    // 伙伴是否在登记时直接入队：任选的蛋总是入队；关都小智的原作开局只预登记。
    partnerJoins: egg || !ash,
    partnerSpecies: egg ? null : ash ? '皮卡丘' : null,
    met: egg ? `${r.date} · ${scene.loc}，从自己照看的蛋里孵化` : sandbox ? `${r.date} · ${r.town}·${r.lab}后院，${r.prof}托付` : `${r.date} · ${r.town}·${r.lab}，${r.prof}赠送`,
    notes: egg ? '出发那天早晨从蛋里孵出来的第一位伙伴' : ash ? '大木博士给的最后一只宝可梦，不肯进精灵球' : `${r.prof}给的第一只宝可梦`,
    metProfessor: !egg && !ash && k === '关都',
    knownNpcs: ash ? (k === '关都' ? ['delia'] : ['delia', 'oak', 'misty', 'brock', 'gary', 'jessie', 'james', 'meowth']) : [],
    dexItems: r.dex ? ['关都图鉴', r.dex] : [], activeDex: r.dex ? r.key : null,
  };
}

/* 第一条回复的开场参考。关都的御三家 / 原作 / 沙盒开局沿用角色卡里原有的开场白，这里返回 null。 */
export function openingReference(profile) {
  if (!profile || !profile.region) return null;
  const k = normalizeRegion(profile.region), w = normalizeWay(profile.mode, profile.way);
  if (k === '关都' && w !== '任选') return null;
  const s = openingScene({region: k, mode: profile.mode, way: w, partner: profile.nickname || profile.starter, hometown: profile.hometown});
  return `${s.time} · ${s.loc}\n${s.text.join('\n')}`;
}

/* 开局与原作事件的衔接说明：只在对应事件期间、对应开局的存档里注入，防止 AI 把玩家的伙伴和原作里的那一只当成同一只，或者让原作人物提前出场。 */
export function continuityPrompt(profile, eventId) {
  if (!profile || !profile.region || profile.mode === '沙盒模式') return '';
  const k = normalizeRegion(profile.region), r = REGIONS[k], w = normalizeWay(profile.mode, profile.way), egg = w === '任选', ash = profile.mode === '小智模式';
  if (String(eventId || '') !== r.event) return '';
  const p = profile.starter || '伙伴', out = [];
  if (egg) {
    const s = openingScene({region: k, mode: profile.mode, way: w, partner: p, hometown: profile.hometown});
    out.push(`【任选开局·蛋孵化】{{user}} 的${p}是今天早晨（${s.loc}）从 {{user}} 自己照看的蛋里孵出来的，已经写入队伍；它不是博士发的初始宝可梦，不要再让任何人把它“交给”{{user}}，也不要把它写成研究所里的那几只之一。`);
    if (ash && k === '关都') out.push('小智模式的皮卡丘仍按原作在大木研究所登场，由玩家确认领取；蛋里孵出的伙伴与它并存。');
    else if (ash) out.push(k === '城都' ? '孵化发生在出发前的家里；之后与小霞、小刚动身前往若叶镇，本事件的节点照常。' : '孵化发生在靠岸前的船舱里；皮卡丘发烧、下船求助的节点照常。');
    else out.push(`{{user}} 是今天出发的新人：${k === '关都' ? '可以照常去大木研究所办手续、见到小茂和迟到的小智，但研究所的三只初始宝可梦已被领完这件事不变' : k === '城都' ? `可以去${r.lab}办手续；培育箱里留给明天新人的菊草叶、火球鼠、小锯鳄三只齐全，小锯鳄被盗、小智一行下午赶到帮忙的节点照常` : `可以去${r.lab}办手续；博士带在身上的木守宫、水跃鱼、火稚鸡三只齐全，小遥当晚选择火稚鸡的节点照常`}。是否同行由玩家决定，不代写。`);
    return out.join('\n');
  }
  if (ash) return '';
  if (k === '关都') return p === '杰尼龟' ? '【同行模式·杰尼龟】大木研究所这一批杰尼龟不止一只：{{user}} 领到的杰尼龟和小茂领走的杰尼龟是两只不同的个体。小茂的队伍与成长轨迹不变；小智到达时三只初始宝可梦都已被领完、只剩皮卡丘这件事也不变。' : '';
  if (k === '城都') return `【同行模式·EP118 开场衔接】{{user}} 是今天早上在空木博士研究所领到伙伴的新人，比原定“明天来领”的那批新人早一天；{{user}} 的${p}是博士另外准备的一只，培育箱里留给明天新人的菊草叶、火球鼠、小锯鳄三只仍然齐全，所以节点1里“小锯鳄被盗、小智一行帮忙夺回”照常发生。\n- 小智、小霞、小刚上午还在边界的浓雾森林里迷路，下午才到若叶镇（到研究所时已过三点半）；不要让他们一早就出现，也不要让 {{user}} 在研究所空等一整天。{{user}} 眼前的事一收束，就用一两句过场把时间推进到下午（状态栏时间如实写），让 {{user}} 在研究所或镇上遇到赶来的小智一行。\n- 是否一起追查、之后是否同行，由玩家决定，不代写。本条只调整开场衔接，不改变节点内容和顺序。`;
  return `【同行模式·EP276 开场衔接】{{user}} 是今天早上在小田卷博士研究所领到伙伴的新人；{{user}} 的${p}是博士出门前另外留在研究所的一只，博士带在身上的木守宫、水跃鱼、火稚鸡三只仍然齐全，所以“小遥用水跃鱼帮博士解围、当晚选择火稚鸡”照常发生。\n- 小智乘的渡轮今天上午靠岸，之后皮卡丘发烧、打电话求助、冲进森林、火箭队机甲这些节点照常；不要让小智一下船就出现在研究所，也不要让 {{user}} 空等一整天。{{user}} 眼前的事一收束，就用一两句过场把时间推进到小智下船求助之后（状态栏时间如实写），让 {{user}} 在研究所或镇郊遇到小智、小遥和博士。\n- 是否帮忙寻找皮卡丘、之后是否同行，由玩家决定，不代写。本条只调整开场衔接，不改变节点内容和顺序。`;
}

/* ---------- 任选名单 ---------- */
// 数据文件 opening-species.json：{v, ok:[[名字,id,全国编号,[属性],世代,小图序号,是否未进化]], banned:[[名字,类别]]}
export function pickIndex(data) {
  const list = (data?.ok || []).map(a => ({n: a[0], id: a[1], no: a[2], t: a[3], g: a[4], i: a[5], b: a[6]}));
  return {list, byName: Object.fromEntries(list.map(x => [x.n, x])), banned: Object.fromEntries(data?.banned || [])};
}
export function filterPick(index, {q = '', gen = 0, type = '', baseOnly = false} = {}) {
  const s = String(q).trim().toLowerCase(), num = /^\d+$/.test(s) ? +s : null;
  return index.list.filter(x => (!gen || x.g === gen) && (!type || x.t.includes(type)) && (!baseOnly || x.b) && (!s || (num !== null ? x.no === num : x.n.toLowerCase().includes(s) || x.id.includes(s))));
}
export function banHit(index, q) { const s = String(q || '').trim(); return s ? Object.keys(index.banned).find(n => n === s || (s.length >= 2 && n.includes(s))) || '' : ''; }
// 登记时再核对一次：只认名单里有的；名单外一律拒绝（传说 / 幻 / 究极异兽 / 悖谬给出原因）。
export function pickCheck(index, name) {
  if (!index || !index.list.length) return {ok: false, reason: '任选名单还没有加载完成，请检查网络后重试。'};
  if (index.banned[name]) return {ok: false, reason: `${name}是${BAN_LABEL[index.banned[name]] || '不能选的宝可梦'}，不能作为蛋里孵出的初始伙伴。`};
  if (!index.byName[name]) return {ok: false, reason: name ? `${name}不在可选名单里，请重新选择。` : '还没有选择蛋里孵出的宝可梦。'};
  return {ok: true, reason: ''};
}
// 按等级取招式：rows = [{level, move, name}]（站点的升级招式表）；取到该等级为止最后学会的 4 招，
// 四招里没有攻击招式而之前学过攻击招式时，换进最近学会的那一招。isDamaging(moveId) 可不传。
export function movesAtLevel(rows, level, isDamaging = null) {
  const seen = new Map();
  (rows || []).map((r, i) => ({lv: Number(r?.level) || 0, id: String(r?.move || ''), name: String(r?.name || ''), i}))
    .filter(r => r.id && r.name && r.lv <= level).sort((a, b) => a.lv - b.lv || a.i - b.i).forEach(r => { seen.delete(r.id); seen.set(r.id, r); });
  const all = [...seen.values()], pick = all.slice(-4);
  if (isDamaging && pick.length && !pick.some(r => isDamaging(r.id))) { const hit = all.slice(0, -4).reverse().find(r => isDamaging(r.id)); if (hit) pick[0] = hit; }
  return pick.map(r => r.name);
}
