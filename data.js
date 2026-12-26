/* =========================================================
   逃脱尸潮：战术行动 — game data
   All gameplay values live here so balancing stays readable.
   ========================================================= */
(function () {
  "use strict";

  const HEROES = [
    {
      id: "raider",
      index: "01",
      name: "艾什",
      en: "ASH",
      codename: "荒野游侠",
      role: "机动射手",
      color: "#f4a63a",
      rgb: "244, 166, 58",
      intro: "在沙海中长大的赏金猎人。凭高速位移与爆发火力，在尸群缝隙中完成收割。",
      hp: 100,
      armor: 60,
      speed: 255,
      damageReduction: 0,
      reloadMult: 1,
      ultCost: 30,
      ultReduce: 3,
      stats: { firepower: 84, mobility: 94, defense: 56 },
      skills: [
        { id: "roll", name: "战术翻滚", icon: "i-dash", kind: "roll", cd: 8, cdStep: 1, desc: "向移动方向翻滚，短暂免疫伤害。", detail: (lv) => `位移 ${180 + lv * 12} · 无敌 ${(0.35 + lv * 0.04).toFixed(2)} 秒 · 冷却 ${(8 - (lv - 1) * 0.55).toFixed(1)} 秒` },
        { id: "focus", name: "猎杀专注", icon: "i-focus", kind: "focus", cd: 15, cdStep: 0.8, desc: "进入专注状态，大幅提升伤害并使子弹穿透。", detail: (lv) => `持续 ${(5 + lv * 0.7).toFixed(1)} 秒 · 伤害 +${Math.round(30 + lv * 8)}% · 穿透 +1` }
      ],
      ult: { name: "弹幕风暴", icon: "i-storm", kind: "storm", desc: "展开压制火力：射速翻倍、无需装填。", detail: (lv) => `持续 ${(7 + lv * 1.3).toFixed(0)} 秒 · 射速 ×2.1 · 无限弹药` }
    },
    {
      id: "bastion",
      index: "02",
      name: "铁壁",
      en: "BASTION",
      codename: "沙垒重装",
      role: "重装先锋",
      color: "#8ebc68",
      rgb: "142, 188, 104",
      intro: "前联邦工程兵的移动堡垒。以力场与震地冲击撕开包围，为队伍扛住整片尸潮。",
      hp: 145,
      armor: 100,
      speed: 208,
      damageReduction: 0.08,
      reloadMult: 0.95,
      ultCost: 40,
      ultReduce: 4,
      stats: { firepower: 76, mobility: 52, defense: 96 },
      skills: [
        { id: "barrier", name: "力场屏障", icon: "i-barrier", kind: "barrier", cd: 17, cdStep: 0.8, desc: "展开个人力场，优先吸收伤害。", detail: (lv) => `力场 ${70 + lv * 18} 点 · 持续 ${(6 + lv * 0.7).toFixed(1)} 秒 · 冷却 ${(17 - (lv - 1) * 0.8).toFixed(1)} 秒` },
        { id: "stomp", name: "震地践踏", icon: "i-stomp", kind: "stomp", cd: 12, cdStep: 0.65, desc: "重踏地面，击退并震慑周围感染者。", detail: (lv) => `半径 ${150 + lv * 17} · 伤害 ${42 + lv * 18} · 眩晕 ${(0.8 + lv * 0.08).toFixed(1)} 秒` }
      ],
      ult: { name: "钢铁堡垒", icon: "i-fortress", kind: "fortress", desc: "进入堡垒模式，大幅减伤并持续释放震荡波。", detail: (lv) => `持续 ${(8 + lv * 1.1).toFixed(0)} 秒 · 减伤 80% · 周期冲击波` }
    },
    {
      id: "frost",
      index: "03",
      name: "霜华",
      en: "FROST",
      codename: "低温学者",
      role: "控场专家",
      color: "#63ddcd",
      rgb: "99, 221, 205",
      intro: "研究沙漠深层冻土的学者。用低温场与相位技术让尸潮慢下来，再逐一击碎。",
      hp: 112,
      armor: 72,
      speed: 232,
      damageReduction: 0,
      reloadMult: 0.82,
      ultCost: 34,
      ultReduce: 2,
      stats: { firepower: 80, mobility: 76, defense: 68 },
      skills: [
        { id: "nova", name: "冰霜新星", icon: "i-nova", kind: "nova", cd: 10, cdStep: 0.7, desc: "释放寒潮，冻伤并减速周围敌人。", detail: (lv) => `半径 ${145 + lv * 17} · 伤害 ${18 + lv * 9} · 冻结 ${(1.1 + lv * 0.17).toFixed(1)} 秒` },
        { id: "blink", name: "相位迁跃", icon: "i-blink", kind: "blink", cd: 11, cdStep: 0.6, desc: "跃迁至瞄准位置，并在原地留下冰爆。", detail: (lv) => `距离 ${250 + lv * 22} · 冰爆伤害 ${50 + lv * 14} · 冷却 ${(11 - (lv - 1) * 0.6).toFixed(1)} 秒` }
      ],
      ult: { name: "绝对零度", icon: "i-zero", kind: "zero", desc: "冻结全场感染者，并造成一次低温碎裂伤害。", detail: (lv) => `冻结 ${(4 + lv * 0.5).toFixed(1)} 秒 · 全场伤害 ${38 + lv * 19}` }
    },
    {
      id: "darkiron",
      index: "04",
      name: "暗铁",
      en: "DARK IRON",
      codename: "黑域守望",
      role: "能量壁垒",
      color: "#a78bfa",
      rgb: "167, 139, 250",
      intro: "用暗铁装甲封存幽能的流亡守卫。以冲击波撕开包围，让胆敢近身的感染者付出反噬的代价。",
      hp: 150,
      armor: 100,
      speed: 200,
      damageReduction: 0,
      reloadMult: 0.95,
      ultCost: 21,
      ultReduce: 2,
      stats: { firepower: 72, mobility: 58, defense: 94 },
      skills: [
        { id: "pulse", name: "推式", icon: "i-pulse", kind: "pulse", cd: 20, cdStep: 2, desc: "向准心方向发射能量冲击波，击退沿途敌人并造成少量伤害。", detail: (lv) => `伤害 ${30 + lv * 10} · 击退 ${150 + lv * 20} · 冷却 ${(20 - (lv - 1) * 1.4).toFixed(1)} 秒` },
        { id: "backlash", name: "反噬", icon: "i-backlash", kind: "backlash", cd: 22, cdStep: 1.6, desc: "释放后 10 秒内，敌人对玩家造成伤害时会承受 120% 的反噬伤害。", detail: (lv) => `持续 10 秒 · 反伤 120% · 冷却 ${(22 - (lv - 1) * 1.6).toFixed(1)} 秒` }
      ],
      ult: { name: "黑盾", icon: "i-blackshield", kind: "blackshield", desc: "在身边形成环绕的能量盾，阻挡所有敌人与敌方近战、远程攻击。", detail: (lv) => `持续 ${(6 + lv * 1.2).toFixed(1)} 秒 · 阻挡一切侵入` }
    },
    {
      id: "e13",
      index: "05",
      name: "E13",
      en: "E-13",
      codename: "自律战术单元",
      role: "机械支援",
      color: "#6fb7d9",
      rgb: "111, 183, 217",
      intro: "联邦遗留在沙海中的军用自律机体。以纳米维修维持战线，用随行无人机编织火力网，终极协议可释放毁灭性的聚能激光。",
      hp: 100,
      armor: 50,
      speed: 224,
      damageReduction: 0,
      reloadMult: 0.9,
      ultCost: 40,
      ultReduce: 3,
      stats: { firepower: 82, mobility: 62, defense: 70 },
      skills: [
        { id: "repair", name: "自维修", icon: "i-repair", kind: "repair", cd: 7, cdStep: 0.4, desc: "启动纳米维修，每秒恢复生命值；维修期间无法使用武器，再次按下停止。", detail: () => "每秒恢复 10 点生命 · 维修期间无法开火 · 冷却 7 秒" },
        { id: "agent", name: "代理", icon: "i-drone", kind: "agent", cd: 31, cdStep: 0, desc: "释放悬浮无人机，自动攻击距离最近的感染者，持续 16 秒后销毁并进入冷却。", detail: () => "持续 16 秒 · 射速 100 发/秒 · 单发 1 伤害 · 冷却 31 秒" }
      ],
      ult: { name: "E13协议", icon: "i-laser", kind: "laser", desc: "解除武器限制，向准心方向发射粗激光，持续灼烧路径上的感染者。", detail: () => "持续 10 秒 · 每秒 100 伤害 · 期间无法使用武器" }
    },
    {
      id: "annihilate",
      index: "06",
      name: "湮灭",
      en: "ANNIHILATE",
      codename: "湮灭使徒",
      role: "核心控场",
      color: "#c56bff",
      rgb: "197, 107, 255",
      intro: "将不稳定湮灭核心握在手中的危险专家。投掷核心聚拢并封锁尸群，再以湮灭特种步枪将目标从战场上彻底抹除。",
      hp: 100,
      armor: 50,
      speed: 222,
      damageReduction: 0,
      reloadMult: 0.95,
      ultCost: 39,
      ultReduce: 3,
      stats: { firepower: 90, mobility: 64, defense: 58 },
      skills: [
        { id: "gravcore", name: "核心引力", icon: "i-gravcore", kind: "gravcore", cd: 30, cdStep: 1, desc: "向鼠标位置投掷湮灭核心，眩晕并持续吸引附近敌人；5 秒后核心解体，解除眩晕并造成伤害。", detail: () => "持续 5 秒 · 眩晕并吸引附近敌人 · 解体伤害 25 · 冷却 30 秒" },
        { id: "blastcore", name: "核心引爆", icon: "i-blastcore", kind: "blastcore", cd: 45, cdStep: 1.5, desc: "向鼠标位置投掷湮灭核心，落地 1 秒后引爆，对附近每个敌人造成大量伤害。", detail: () => "落地 1 秒后引爆 · 伤害 400 · 冷却 45 秒" }
      ],
      ult: { name: "湮灭爆发", icon: "i-annihilate", kind: "annihilate", desc: "获得专属武器「湮灭特种步枪」：7 发子弹，命中后聚拢周围敌人并引发爆炸；若已持有则瞬间补满 7 发。", detail: () => "湮灭特种步枪 · 7 发 · 射速 1 发/秒 · 命中 75 + 聚拢 + 爆炸 200" }
    },
    {
      id: "ember",
      index: "07",
      name: "余烬",
      en: "EMBER",
      codename: "焦土老兵",
      role: "燃烧突击",
      color: "#ff7a3d",
      rgb: "255, 122, 61",
      intro: "从焦土战场归来的老兵。防毒面具遮住面容，腰间别着一枚烟雾弹和一枚燃烧弹，用烈火与毒气将整片区域化为禁区。",
      hp: 125,
      armor: 50,
      speed: 222,
      damageReduction: 0,
      reloadMult: 0.92,
      ultCost: 50,
      ultReduce: 4,
      stats: { firepower: 88, mobility: 66, defense: 72 },
      skills: [
        { id: "emberfire", name: "焚决", icon: "i-emberfire", kind: "emberfire", cd: 38, cdStep: 1, desc: "向鼠标所在位置投掷特制燃烧弹，落地爆炸后形成一大片持续 10 秒的燃烧区域，并点燃范围内的敌人。", detail: () => "燃烧区域 10 秒 · 每秒 5 伤害 · 燃烧 15 秒 · 每秒 2 伤害 · 冷却 37 秒" },
        { id: "gasmire", name: "灰瘴", icon: "i-gasmire", kind: "gasmire", cd: 38, cdStep: 1, desc: "向鼠标所在位置投掷特制毒气弹，落地爆炸后形成一大片持续 12 秒的毒气，持续伤害范围内的敌人。", detail: () => "毒气 12 秒 · 每秒 5 伤害 · 冷却 38 秒" }
      ],
      ult: { name: "烈火焚身", icon: "i-inferno", kind: "hellfire", desc: "获得专属武器「地狱之火」榴弹发射器：仅 1 发，榴弹飞至鼠标位置爆炸并迸射弹片；若已持有则瞬间补满 1 发。耗尽后自行销毁，不占用武器栏位。", detail: () => "地狱之火 榴弹发射器 · 1 发 · 爆炸 200 · 弹片 40" }
    }
  ];

  const ULT_COST_FLOOR = 8;

  function ultCostAt(hero, level) {
    const lv = Math.max(1, Math.min(5, Math.floor(Number(level) || 1)));
    return Math.max(ULT_COST_FLOOR, hero.ultCost - (lv - 1) * (hero.ultReduce || 0));
  }

  for (const h of HEROES) {
    const baseDetail = h.ult.detail;
    h.ult.detail = (lv) => {
      const cost = ultCostAt(h, lv);
      const costText = lv < 5 ? `需求 ${cost} 击杀（每级 -${h.ultReduce}）` : `需求 ${cost} 击杀`;
      return baseDetail ? `${baseDetail(lv)} · ${costText}` : costText;
    };
  }

  const WEAPONS = {
    pistol: {
      id: "pistol",
      name: "M1911",
      fullName: "M1911 制式手枪",
      icon: "i-pistol",
      price: 0,
      damage: 31,
      fireRate: 0.29,
      mag: 12,
      reserve: 240,
      reload: 1.05,
      spread: 0.018,
      pellets: 1,
      bulletSpeed: 1450,
      range: 1000,
      pierce: 0,
      knock: 8,
      auto: true,
      gunLength: 24,
      recoil: 0.008,
      shake: 0.9,
      accent: "#e5c68c",
      desc: "可靠的制式手枪，弹道稳定，弹药充足。",
      stats: { 伤害: 31, 射速: "3.4/s", 弹匣: 12, 精度: "高" }
    },
    smg: {
      id: "smg",
      name: "MP5",
      fullName: "MP5 战术冲锋枪",
      icon: "i-smg",
      price: 360,
      damage: 17,
      fireRate: 0.074,
      mag: 30,
      reserve: 360,
      reload: 1.5,
      spread: 0.065,
      pellets: 1,
      bulletSpeed: 1520,
      range: 920,
      pierce: 0,
      knock: 5,
      auto: true,
      gunLength: 29,
      recoil: 0.014,
      shake: 0.7,
      accent: "#b9cf91",
      desc: "高射速近中距离武器，适合快速清理密集尸群。",
      stats: { 伤害: 17, 射速: "13.5/s", 弹匣: 30, 精度: "中" }
    },
    shotgun: {
      id: "shotgun",
      name: "S12",
      fullName: "S12 半自动霰弹枪",
      icon: "i-shotgun",
      price: 480,
      damage: 13,
      fireRate: 0.74,
      mag: 6,
      reserve: 72,
      reload: 2.0,
      spread: 0.23,
      pellets: 7,
      bulletSpeed: 1180,
      range: 580,
      pierce: 0,
      knock: 54,
      auto: true,
      gunLength: 34,
      recoil: 0.04,
      shake: 2.1,
      accent: "#dfa26f",
      desc: "贴脸爆发极高，扇形弹丸可以同时撕碎多个目标。",
      stats: { 伤害: "13×7", 射速: "1.35/s", 弹匣: 6, 精度: "散射" }
    },
    rifle: {
      id: "rifle",
      name: "AK-47",
      fullName: "AK-47 突击步枪",
      icon: "i-rifle",
      price: 820,
      damage: 34,
      fireRate: 0.1,
      mag: 30,
      reserve: 390,
      reload: 1.7,
      spread: 0.043,
      pellets: 1,
      bulletSpeed: 1760,
      range: 1120,
      pierce: 0,
      knock: 13,
      auto: true,
      gunLength: 37,
      recoil: 0.018,
      shake: 1.2,
      accent: "#e6b76e",
      desc: "全距离可靠的全自动步枪，是沙海中最均衡的选择。",
      stats: { 伤害: 34, 射速: "10/s", 弹匣: 30, 精度: "中高" }
    },
    sniper: {
      id: "sniper",
      name: "M82",
      fullName: "M82 反器材步枪",
      icon: "i-sniper",
      price: 1080,
      damage: 188,
      fireRate: 0.92,
      mag: 5,
      reserve: 45,
      reload: 2.55,
      spread: 0.003,
      pellets: 1,
      bulletSpeed: 2600,
      range: 1500,
      pierce: 4,
      knock: 42,
      auto: true,
      gunLength: 46,
      recoil: 0.055,
      shake: 2.7,
      accent: "#d8e3e0",
      desc: "一发入魂。高穿透弹头可以贯穿一整列感染者。",
      stats: { 伤害: 188, 射速: "1.1/s", 弹匣: 5, 精度: "极高" }
    },
    minigun: {
      id: "minigun",
      name: "M134",
      fullName: "M134 转轮机枪",
      icon: "i-minigun",
      price: 1900,
      damage: 15,
      fireRate: 0.043,
      mag: 150,
      reserve: 780,
      reload: 3.7,
      spread: 0.085,
      pellets: 1,
      bulletSpeed: 1560,
      range: 980,
      pierce: 0,
      knock: 6,
      auto: true,
      gunLength: 41,
      recoil: 0.02,
      shake: 1.3,
      accent: "#c5b087",
      desc: "压倒性的持续火力。弹雨所过之处只剩扬尘与残骸。",
      stats: { 伤害: 15, 射速: "23/s", 弹匣: 150, 精度: "低" }
    },
    awp: {
      id: "awp",
      name: "AWP",
      fullName: "AWP 狙击步枪",
      icon: "i-awp",
      price: 3000,
      damage: 200,
      fireRate: 1.25,
      boltTime: 1.25,
      mag: 5,
      reserve: 30,
      reload: 3.2,
      spread: 0,
      hipSpread: 0.42,
      scopeTime: 0.8,
      pellets: 1,
      bulletSpeed: 3000,
      range: 1800,
      pierce: 4,
      knock: 62,
      auto: false,
      gunLength: 50,
      recoil: 0.06,
      shake: 3.2,
      accent: "#e2705a",
      desc: "重型栓动狙击步枪，单发伤害 200。右键开镜（0.8 秒），开镜后弹道零偏离，腰射散布极大；弹头可贯穿 4 个目标；每次射击后需拉栓 1.25 秒，换弹 3.2 秒。",
      stats: { 伤害: 200, 穿透: "4 目标", 拉栓: "1.25s", 弹匣: 5, 精度: "开镜零偏离" }
    },
    annihgun: {
      id: "annihgun",
      name: "湮灭",
      fullName: "湮灭特种步枪",
      icon: "i-annihgun",
      price: 0,
      damage: 75,
      fireRate: 1,
      mag: 7,
      reserve: 0,
      reload: 0,
      spread: 0.004,
      pellets: 1,
      bulletSpeed: 2400,
      range: 1400,
      pierce: 0,
      knock: 0,
      auto: true,
      gunLength: 40,
      recoil: 0.03,
      shake: 2.2,
      accent: "#d8a0ff",
      desc: "湮灭爆发的专属武器。命中后聚拢周围敌人并引发二次爆炸，7 发耗尽后自行销毁，不占用武器栏位。",
      stats: { 伤害: 75, 射速: "1/s", 弹匣: 7, 精度: "极高" }
    },
    hellfire: {
      id: "hellfire",
      name: "地狱之火",
      fullName: "地狱之火 榴弹发射器",
      icon: "i-hellfire",
      price: 0,
      damage: 200,
      fireRate: 0.85,
      mag: 1,
      reserve: 0,
      reload: 0,
      spread: 0,
      pellets: 1,
      bulletSpeed: 1300,
      range: 1000,
      pierce: 0,
      knock: 0,
      auto: true,
      gunLength: 36,
      recoil: 0.05,
      shake: 4.5,
      accent: "#ff7a3d",
      desc: "烈火焚身的专属武器。榴弹飞至鼠标位置后爆炸，对爆炸范围内的每个敌人造成 200 伤害，并向四周迸射造成 40 伤害的弹片；仅 1 发，耗尽后自行销毁，不占用武器栏位。",
      stats: { 伤害: 200, 弹匣: 1, 爆炸: "范围 180", 弹片: "40" }
    }
  };

  const WEAPON_ORDER = ["pistol", "smg", "shotgun", "rifle", "sniper", "minigun", "awp"];

  const ITEMS = {
    frag: {
      id: "frag",
      name: "破片手雷",
      icon: "i-grenade",
      key: "3",
      price: 100,
      max: 4,
      color: "#e4a65d",
      desc: "抛向准星位置，短暂引信后造成大范围爆炸伤害。",
      detail: "半径 125 · 伤害 145 · 击退"
    },
    molotov: {
      id: "molotov",
      name: "燃烧瓶",
      icon: "i-molotov",
      key: "4",
      price: 125,
      max: 4,
      color: "#ef7b44",
      desc: "在目标区域制造持续燃烧的火墙，灼烧并减速感染者。",
      detail: "持续 5 秒 · 每秒 26 伤害"
    },
    cryo: {
      id: "cryo",
      name: "冷冻手雷",
      icon: "i-cryo",
      key: "5",
      price: 150,
      max: 4,
      color: "#76e6d9",
      desc: "释放低温场，冻结范围内所有目标并造成易伤。",
      detail: "半径 135 · 冻结 2.4 秒 · 易伤 25%"
    },
    decoy: {
      id: "decoy",
      name: "诱饵弹",
      icon: "i-decoy",
      key: "6",
      price: 110,
      max: 4,
      color: "#e4cb83",
      desc: "发出高频声波吸引周围感染者，为转移创造窗口。",
      detail: "持续 6 秒 · 吸引半径 520"
    }
  };

  const ITEM_ORDER = ["frag", "molotov", "cryo", "decoy"];

  const ZOMBIES = {
    walker: {
      id: "walker",
      name: "游荡者",
      en: "WANDERER",
      hp: 42,
      speed: 66,
      radius: 15,
      damage: 12,
      xp: 4,
      color: "#7f8a5d",
      skin: "#a5aa7b",
      desc: "最常见的感染体。行动迟缓，但永远成群出现。"
    },
    runner: {
      id: "runner",
      name: "疾行者",
      en: "RUNNER",
      hp: 30,
      speed: 137,
      radius: 13,
      damage: 9,
      xp: 4,
      color: "#9e6a4b",
      skin: "#c4926a",
      desc: "肌肉纤维异常活跃，会脱离尸群高速扑向猎物。"
    },
    spitter: {
      id: "spitter",
      name: "酸液喷吐者",
      en: "SPITTER",
      hp: 76,
      speed: 52,
      radius: 17,
      damage: 11,
      xp: 7,
      color: "#697b41",
      skin: "#9baa61",
      ranged: true,
      desc: "体内积蓄腐蚀性酸液，在远处向目标吐出致命酸球。"
    },
    brute: {
      id: "brute",
      name: "重装感染者",
      en: "BRUTE",
      hp: 235,
      speed: 48,
      radius: 26,
      damage: 25,
      xp: 10,
      color: "#5c6b49",
      skin: "#84916c",
      threat: true,
      desc: "膨胀的肌肉和骨板让它像一堵会移动的墙。近身攻击极痛。"
    },
    boss: {
      id: "boss",
      name: "沙暴屠夫",
      en: "SANDSTORM BUTCHER",
      hp: 1850,
      speed: 43,
      radius: 44,
      damage: 34,
      xp: 45,
      color: "#7b3f2d",
      skin: "#b46d4f",
      boss: true,
      threat: true,
      desc: "被沙暴与感染共同改造的怪物。每 5 波出现，会以冲击波震碎周围的一切。"
    }
  };

  const SHOP_ARMOR = [
    {
      id: "plate",
      name: "陶瓷防弹插板",
      icon: "i-shield",
      price: 135,
      desc: "将一块复合陶瓷插板装入护具，修复 45 点护甲。",
      color: "#70b5a6"
    },
    {
      id: "medkit",
      name: "战地医疗包",
      icon: "i-heart",
      price: 175,
      desc: "快速处理创伤，恢复 40 点生命值。",
      color: "#d97558"
    },
    {
      id: "armor_up",
      name: "复合护甲框架",
      icon: "i-shield",
      price: 420,
      desc: "永久提高 25 点护甲上限，并补满当前护甲。最多强化 3 次。",
      color: "#88bd8e"
    }
  ];

  const SHOP_ARMOR_UPGRADE_PRICE = 420;

  window.DATA = {
    HEROES,
    ultCostAt,
    WEAPONS,
    WEAPON_ORDER,
    ITEMS,
    ITEM_ORDER,
    ZOMBIES,
    SHOP_ARMOR,
    SHOP_ARMOR_UPGRADE_PRICE
  };
})();
