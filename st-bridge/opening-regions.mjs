// 开局：出发地区（关都 / 城都 / 丰缘）· 御三家开局 / 任选开局（蛋孵化）。
// 这里只有数据和纯函数：不读写酒馆变量、不碰页面。bridge.js 的开局界面和登记流程从这里取数。
export const OPENING_BUILD = 'opening-region-v1';
// opening-fix-v2：城都 / 丰缘的同行开局在研究所、时间是小智到达研究所的时刻；第一条回复的开局核对。
export const OPENING_FIX = 'opening-fix-v2';

export const TYPE_COLOR = {草: '#3fa65a', 毒: '#9b4fc0', 火: '#ef6a2a', 水: '#3a86e8', 电: '#e6b400', 一般: '#9a9a7c', 飞行: '#7f8ff0', 冰: '#4fb8c8', 格斗: '#c2452f', 地面: '#c79a45', 超能力: '#e8558a', 虫: '#8fa81f', 岩石: '#a8923a', 幽灵: '#6b56a0', 龙: '#5a45e0', 恶: '#5a4a44', 钢: '#8e8ea8', 妖精: '#e58fc0'};
export const TYPE_SOFT = {草: '#5fbf7f', 毒: '#b48ad6', 火: '#ff8a4c', 水: '#4aa8ff', 电: '#ffcc33', 一般: '#c9a36b', 飞行: '#8fa7ff', 冰: '#7fd3e0', 格斗: '#e07a5f', 地面: '#d9b36a', 超能力: '#f58fb0', 虫: '#a8c84a', 岩石: '#c4ad5a', 幽灵: '#8f7ac4', 龙: '#7f6cf0', 恶: '#8a7a74', 钢: '#a9a9c4', 妖精: '#f0a8d0'};
export const GEN_ZH = ['', '关都', '城都', '丰缘', '神奥', '合众', '卡洛斯', '阿罗拉', '伽勒尔', '帕底亚'];
export const BAN_LABEL = {传说: '传说的宝可梦', 幻: '幻之宝可梦', 究极异兽: '究极异兽', 悖谬: '悖谬宝可梦'};

/* ---------- 地区 ---------- */
export const REGIONS = {
  关都: {key: 'kanto', en: 'KANTO', tag: '原点', img: 'oak-lab', pos: 'center 30%', gen: 1, town: '真新镇', prof: '大木博士', lab: '大木研究所', date: '1997年 5月22日', event: 'EP001', ep: 'EP001 起', stage: 'S1 出发篇', league: '石英联盟', arc: '动画关都篇', dex: null,
    desc: '动画第一集的那个早晨。从真新镇出发，走遍关都的八座道馆，目标是石英联盟。', with: '小智 · 小霞 · 小刚', trio: ['妙蛙种子', '小火龙', '杰尼龟'], yard: ['小拉达', '波波', '尼多兰', '伊布'],
    towns: ['真新镇', '常青市', '深灰市', '华蓝市', '枯叶市', '玉虹市', '金黄市', '紫苑镇', '浅红市', '红莲镇']},
  城都: {key: 'johto', en: 'JOHTO', tag: '金银篇', img: 'region-johto', pos: 'center 55%', gen: 2, town: '若叶镇', prof: '空木博士', lab: '空木博士研究所', date: '1997年 11月25日', event: 'EP118', ep: 'EP118 起', stage: 'S11 若叶—桔梗篇', league: '城都联盟 · 白银大会', arc: '动画城都篇', dex: '城都图鉴', meet: '15:40', meetZh: '下午三点四十分', part: '下午',
    desc: '小智一行来到若叶镇的那一天。在空木博士研究所遇到他们，从这座吹着开启之风的小镇出发，走向桔梗市，目标是白银大会。', with: '小智 · 小霞 · 小刚', trio: ['菊草叶', '火球鼠', '小锯鳄'], yard: ['尾立', '咕咕', '芭瓢虫', '咩利羊'],
    towns: ['若叶镇', '吉花市', '桔梗市', '桧皮镇', '满金市', '缘朱市', '浅葱市', '湛蓝市', '卡吉镇', '烟墨市']},
  丰缘: {key: 'hoenn', en: 'HOENN', tag: '超世代', img: 'region-hoenn', pos: 'center 55%', gen: 3, town: '未白镇', prof: '小田卷博士', lab: '小田卷博士研究所', date: '1998年 5月15日', event: 'EP276', ep: 'EP276（AG001）起', stage: 'S19 未白—橙华—卡那兹篇', league: '丰缘联盟 · 彩幽大会', arc: '动画丰缘篇', dex: '丰缘图鉴', meet: '10:30', meetZh: '上午十点半', part: '上午',
    desc: '小智只带着皮卡丘抵达未白镇的那一天，小遥也在今天领取伙伴。在小田卷博士研究所遇到他，目标是八座道馆与彩幽大会。', with: '小智 · 小遥 · 小胜 · 小刚', trio: ['木守宫', '火稚鸡', '水跃鱼'], yard: ['蛇纹熊', '傲骨燕', '拉鲁拉丝', '土狼犬'],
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
// 同行模式的开局时刻：关都是清晨七点；城都 / 丰缘是小智到达研究所的时候（EP118 下午三点半之后、EP276 博士开车把他接回研究所）。
const meetTime = r => r.date + ' ' + (r.meet || '07:00');
/* 任选开局的蛋是在哪里孵化的（清晨）。同行模式在城都 / 丰缘的开场在研究所，孵化地点仍是家里。 */
export function eggPlace({region, mode, hometown}) {
  const k = normalizeRegion(region);
  if (mode === '小智模式' && k === '丰缘') return '前往未白镇的渡轮·船舱';
  return `${homeOf({region: k, mode, hometown})}·家中卧室`;
}

/* 每种“地区 × 模式”在模式卡上显示的时间、地点、说明 */
export function modeInfo(region, mode) {
  const k = normalizeRegion(region), r = REGIONS[k], time = r.date + ' 07:00';
  if (mode === '同行模式') return {time: meetTime(r), loc: `${r.town}·${r.lab}`, desc: k === '关都' ? '你是同一天从真新镇出发的新人训练家。小智、小霞、小刚都是 NPC，可以同行，也可以各走各的路。'
    : k === '城都' ? '你是今天在空木博士研究所领到伙伴的新人训练家。开场就是小智、小霞、小刚赶到研究所的那个下午；可以同行，也可以各走各的路。'
    : '你是今天在小田卷博士研究所领到伙伴的新人训练家。开场就是小田卷博士把小智和发烧的皮卡丘带回研究所的那个上午，小遥也在今天领取伙伴；可以同行，也可以各走各的路。'};
  if (mode === '小智模式') return k === '关都' ? {time, loc: '真新镇·家中', desc: '你扮演小智的位置，从家中的清晨开始。皮卡丘先预登记，到研究所的节点由你确认领取，不会提前进入队伍。'}
    : k === '城都' ? {time, loc: '若叶镇郊外·浓雾森林', desc: '你站在小智的位置，从前往若叶镇的这一天继续。皮卡丘和原作此时的伙伴按剧情进度写入队伍。'}
    : {time, loc: '未白镇·码头', desc: '你站在小智的位置，只带着皮卡丘抵达丰缘；其余伙伴留在大木研究所。'};
  return {time, loc: `${r.town}·${r.lab}后院`, desc: `你是${k}的一名训练家，自由旅行。动画主线剧情全部关闭，不会触发任何主线事件；原作人物只在你主动遇到时出现。`};
}

// 城都 / 丰缘同行开场里遇到小智的那一句（不写“少年”：同行的小智可以设成智子）
const JOHTO_MEET = '大门被推开，一位肩上趴着皮卡丘的训练家带着两位同伴走了进来。听空木博士说完经过，那位训练家立刻开口：“博士，交给我们，我们帮君莎小姐把小锯鳄夺回来！”';
const HOENN_MEET = '“快，把它放到这台仪器上！”博士一边启动仪器一边喊。那位训练家抬头看见了你，又立刻低下头去安抚怀里的皮卡丘。';
/* 开场：时间、地点、一段开场白（确认页的预告；第一条回复从这里写起） */
export function openingScene({region, mode, way, partner, hometown}) {
  const k = normalizeRegion(region), r = REGIONS[k], p = partner || '宝可梦', d = shortDate(r), info = modeInfo(k, mode), time = r.date + ' 07:00';
  if (isEggStart(mode, way)) {
    const ash = mode === '小智模式', h = homeOf({region: k, mode, hometown});
    // opening-fix-v2：城都 / 丰缘的同行模式——蛋在清晨孵化，开场接在研究所、小智到达的时候
    if (!ash && k !== '关都') return {art: r.img, title: '蛋孵化的那一天', time: meetTime(r), loc: `${r.town}·${r.lab}`,
      text: k === '城都' ? [`${d}，${r.meetZh}。今天清晨，你照看了很久的那颗蛋在${h}家中的卧室里孵化了——${p}第一眼看见的就是你。`,
          `下午你带着${p}来到空木博士研究所办出发的手续，可研究所里已经乱成一团：培育箱里留给明天那批新人的三只宝可梦，小锯鳄不见了。乔伊小姐在帮忙清点，君莎小姐守在门外。`,
          JOHTO_MEET]
        : [`${d}，${r.meetZh}。今天清晨，你照看了很久的那颗蛋在${h}家中的卧室里孵化了——${p}第一眼看见的就是你。`,
          `你带着${p}来到小田卷博士研究所办出发的手续，助手说博士一早就出门做野外调查了。话音刚落，门外传来越野车急刹的声音：小田卷博士冲进研究所，身后跟着一个从码头赶来的训练家，怀里抱着一只发着高烧、浑身迸出电火花的皮卡丘。`,
          HOENN_MEET]};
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
  if (mode === '同行模式') return {art: r.img, title: `${r.lab}的${r.part || '早晨'}`, time: info.time, loc: info.loc,
    text: k === '关都' ? [`${d}，清晨七点。你背着收拾了一整晚的背包，比约好的时间早半个小时站在大木研究所门口。`, `博士看过你的训练家档案，把${p}交到你手里。坡道上停着一辆红色敞篷跑车——小茂天没亮就来过了。`, '远处隐约传来一声惨叫：“我的闹钟——！”']
      : k === '城都' ? [`${d}，${r.meetZh}。若叶镇的风车在风里转个不停，你在空木博士研究所里，刚从博士手里接过${p}——博士另外为你准备的那一只。`,
          '可研究所里已经乱成一团：培育箱里留给明天那批新人的三只宝可梦，小锯鳄不见了。乔伊小姐在帮忙清点，君莎小姐守在门外。',
          JOHTO_MEET]
      : [`${d}，${r.meetZh}。未白镇被海风和树叶的气味包着，你在小田卷博士研究所里。助手刚把博士出门前留给你的那颗精灵球交到你手上——里面是${p}。`,
          '门外传来越野车急刹的声音。小田卷博士冲进研究所，身后跟着一个从码头赶来的训练家，怀里抱着一只发着高烧、浑身迸出电火花的皮卡丘。',
          HOENN_MEET]};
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
    met: egg ? `${r.date} · ${eggPlace({region: k, mode, hometown})}，从自己照看的蛋里孵化` : sandbox ? `${r.date} · ${r.town}·${r.lab}后院，${r.prof}托付` : `${r.date} · ${r.town}·${r.lab}，${r.prof}赠送`,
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
// opening-fix-v2：城都 / 丰缘的同行开局就在小智到达研究所的时刻，节点 1 的前半段已经发生，从碰面接着演。
function meetLines(k, r) {
  const at = `${shortDate(r)} ${r.meet} 前后`;
  return k === '城都' ? [
    `- 开局的时刻（${at}）正是小智、小霞、小刚赶到研究所的时候，{{user}} 与他们就是在这时碰面的，此前互不认识。节点1的前半段——浓雾森林迷路、湖上遇见水君、在宝可梦中心等乔伊小姐——已经在 {{user}} 不在场时发生，不要倒回去重演，也不要把时间写回上午。`,
    '- 碰面之后按节点1的后半段演：小智提出帮君莎小姐夺回小锯鳄、卡蒂狗循气味追踪、在郊外公园对上火箭队、小锯鳄被送回研究所、小智办好城都联盟的登记。',
    '- 是否一起追查、之后是否同行，由玩家决定，不代写。本条只调整开场衔接，不改变节点内容和顺序。',
  ] : [
    `- 开局的时刻（${at}）正是小田卷博士开车把小智和发烧的皮卡丘带回研究所的时候，{{user}} 与小智就是在这时碰面的，此前互不认识。节点1的前半段——渡轮靠岸、港口没有宝可梦中心、打电话求助、博士驱车赶到码头——已经在 {{user}} 不在场时发生，不要倒回去重演，也不要把时间写回清晨。`,
    '- 碰面之后按节点1的后半段演：仪器超负荷炸开、皮卡丘冲进郊外的森林、小智和博士分头寻找、小遥赶到并用水跃鱼帮博士解围、火箭队的电池机甲、当晚小遥选择火稚鸡。小遥此时还在骑车赶来的路上，不要让她提前出现在研究所。',
    '- 小智此时只带着皮卡丘，小霞和小刚不在丰缘。是否帮忙寻找皮卡丘、之后是否同行，由玩家决定，不代写。本条只调整开场衔接，不改变节点内容和顺序。',
  ];
}
export function continuityPrompt(profile, eventId) {
  if (!profile || !profile.region || profile.mode === '沙盒模式') return '';
  const k = normalizeRegion(profile.region), r = REGIONS[k], w = normalizeWay(profile.mode, profile.way), egg = w === '任选', ash = profile.mode === '小智模式';
  if (String(eventId || '') !== r.event) return '';
  const p = profile.starter || '伙伴', out = [];
  if (egg) {
    const where = eggPlace({region: k, mode: profile.mode, hometown: profile.hometown});
    out.push(`【任选开局·蛋孵化】{{user}} 的${p}是今天早晨（${where}）从 {{user}} 自己照看的蛋里孵出来的，已经写入队伍；它不是博士发的初始宝可梦，不要再让任何人把它“交给”{{user}}，也不要把它写成研究所里的那几只之一。`);
    if (ash && k === '关都') out.push('小智模式的皮卡丘仍按原作在大木研究所登场，由玩家确认领取；蛋里孵出的伙伴与它并存。');
    else if (ash) out.push(k === '城都' ? '孵化发生在出发前的家里；之后与小霞、小刚动身前往若叶镇，本事件的节点照常。' : '孵化发生在靠岸前的船舱里；皮卡丘发烧、下船求助的节点照常。');
    else if (k === '关都') out.push('{{user}} 是今天出发的新人：可以照常去大木研究所办手续、见到小茂和迟到的小智，但研究所的三只初始宝可梦已被领完这件事不变。是否同行由玩家决定，不代写。');
    else out.push(`{{user}} 是今天出发的新人，${r.part}带着${p}到${r.lab}办出发的手续。${k === '城都' ? '培育箱里留给明天新人的三只是菊草叶、火球鼠、小锯鳄，其中小锯鳄此时已经被盗，“小智一行帮忙夺回”照常发生。' : '博士带在身上的木守宫、水跃鱼、火稚鸡三只齐全，“小遥用水跃鱼帮博士解围、当晚选择火稚鸡”照常发生。'}`, ...meetLines(k, r));
    return out.join('\n');
  }
  if (ash) return '';
  if (k === '关都') return p === '杰尼龟' ? '【同行模式·杰尼龟】大木研究所这一批杰尼龟不止一只：{{user}} 领到的杰尼龟和小茂领走的杰尼龟是两只不同的个体。小茂的队伍与成长轨迹不变；小智到达时三只初始宝可梦都已被领完、只剩皮卡丘这件事也不变。' : '';
  const head = k === '城都'
    ? `【同行模式·EP118 开场衔接】{{user}} 是今天下午在空木博士研究所领到伙伴的新人，比原定“明天来领”的那批新人早一天；{{user}} 的${p}是博士另外准备的一只，不是培育箱里留给明天新人的那三只（菊草叶、火球鼠、小锯鳄），所以节点1里“小锯鳄被盗、小智一行帮忙夺回”照常发生。`
    : `【同行模式·EP276 开场衔接】{{user}} 是今天上午在小田卷博士研究所领到伙伴的新人；{{user}} 的${p}是博士出门前另外留在研究所的一只，博士带在身上的木守宫、水跃鱼、火稚鸡三只仍然齐全，所以“小遥用水跃鱼帮博士解围、当晚选择火稚鸡”照常发生。`;
  return [head, ...meetLines(k, r)].join('\n');
}

/* ---------- opening-fix-v2：登记的开局是什么、第一条回复有没有按它来写 ---------- */
// 登记时定下的起点。旧档案（没有 region）返回 null，由调用方沿用存档里的值。
export function startOf(profile) {
  if (!profile || !profile.region) return null;
  const plan = openingPlan({region: profile.region, mode: profile.mode, way: profile.way, hometown: profile.hometown}), sandbox = profile.mode === '沙盒模式';
  return {region: plan.region, time: plan.time, location: plan.location, date: plan.date, event: sandbox ? '' : plan.event, stage: plan.stage, town: REGIONS[plan.region].town, lab: REGIONS[plan.region].lab};
}
// 第一条回复的状态栏应当是什么样（写进注入，给模型照着填）
export function firstStateLine(start, mode) {
  if (!start) return '';
  return `模式：${mode || '同行模式'}｜阶段：${start.stage}｜时间：从 ${start.time} 写起（状态栏写本幕结束的时刻，不能早于它）｜地点：${start.location}（本幕里走动了就写实际所在的${start.region}地点）｜剧情：${start.event ? start.event + '｜节点1｜进行中' : '自由｜节点0｜进行中'}`;
}
const dayNum = s => { const m = String(s || '').match(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/); return m ? +m[1] * 10000 + +m[2] * 100 + +m[3] : 0; };
const placeWords = r => [...r.towns, r.lab, r.prof.replace(/博士$/, '')];
/* 第一条回复的状态栏与登记的开局不符的地方（没有就是空数组）。只查三件确定是写错的事：
   日期比开局还早；地点落在别的地区的城镇；剧情行写了比开局事件更早的事件。 */
export function openingMismatch(profile, st) {
  const start = startOf(profile); if (!start || !st) return [];
  const out = [], t = dayNum(st.time), t0 = dayNum(start.time);
  if (t && t0 && t < t0) out.push(`时间写成了“${String(st.time).trim()}”，比登记的开局（${start.time}）还早`);
  const loc = String(st.location || ''), own = placeWords(REGIONS[start.region]);
  if (loc && !own.some(n => loc.includes(n))) {
    let hit = '';
    for (const [name, r] of Object.entries(REGIONS)) { if (name === start.region || hit) continue; hit = placeWords(r).find(n => loc.includes(n) && !start.location.includes(n)) ? name : ''; }
    if (hit) out.push(`地点写成了“${loc.trim()}”，那是${hit}，登记的出发地区是${start.region}`);
  }
  const m = String(st.plot || '').match(/EP(\d{3})/), n0 = start.event ? +start.event.slice(2) : 0;
  if (m && n0 && +m[1] < n0) out.push(`剧情行写成了 EP${m[1]}，登记的开局事件是 ${start.event}`);
  return out;
}

/* ---------- opening-fix-v2：原作人物此时带着的宝可梦（关都篇以后脚本的阵容表不再适用） ---------- */
// 丰缘篇的事件详情自带“角色与宝可梦状态锁”（同行者、小智同行宝可梦、小遥持有……）：摘出来给模型。
export function castFromLock(content, mode) {
  const m = String(content || '').match(/时间线定位\/角色与宝可梦状态锁[:：]\s*\n?([\s\S]*?)(?:\n- 简介|\n- 节点|$)/);
  if (!m || !/同行者[:：]/.test(m[1])) return '';
  let t = m[1].replace(/\s+/g, ' ').trim().replace(/\s*本集登场人物[:：][\s\S]*$/, '').trim();
  if (/小智/.test(String(mode || ''))) t = t.replace(/小智同行宝可梦[:：][^。]*。\s*/g, '').trim();
  return t;
}
// 城都篇的事件详情没有逐集名单：只在开局那一集（EP118）给出原作此时的阵容；EP276 作为状态锁缺失时的后备。
export function originalCast(eventId, mode) {
  const ash = /小智/.test(String(mode || ''));
  if (eventId === 'EP118') return (ash ? '' : '小智：皮卡丘（王牌）、妙蛙种子、喷火龙、杰尼龟，其余寄放在大木研究所；') + '小霞：海星星、角金鱼、可达鸭、蚊香蝌蚪，怀里抱着波克比；小刚：小拳石、大岩蛇（王牌）、超音蝠、六尾';
  if (eventId === 'EP276') return (ash ? '' : '小智：只带着发烧的皮卡丘，其余伙伴都寄放在大木研究所；') + '小霞、小刚此时不在丰缘；小遥今天才来领第一只宝可梦，在选定之前她没有自己的宝可梦';
  return '';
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
