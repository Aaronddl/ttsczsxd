/* =========================================================
   逃脱尸潮：战术行动
   Canvas top-down survival shooter — vanilla JS, no dependencies.
   ========================================================= */
(function () {
  "use strict";

  const D = window.DATA;
  const HEROES = D.HEROES;
  const WEAPONS = D.WEAPONS;
  const WEAPON_ORDER = D.WEAPON_ORDER;
  const ITEMS = D.ITEMS;
  const ITEM_ORDER = D.ITEM_ORDER;
  const ZOMBIES = D.ZOMBIES;

  const TAU = Math.PI * 2;
  const CACTUS_CELL = 420;
  const TERRAIN_CELL = 280;
  const SETTINGS_KEY = "deadTide.settings.v1";
  const BEST_KEY = "deadTide.best.v1";
  const SAVE_VERSION = "1.0.7";

  /* ---------------------------------------------------------
     DOM + boot state
     --------------------------------------------------------- */
  const $ = (id) => document.getElementById(id);
  const canvas = $("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });

  const el = {
    menuScreen: $("menuScreen"),
    heroScreen: $("heroScreen"),
    heroGrid: $("heroGrid"),
    selectedHeroName: $("selectedHeroName"),
    selectedHeroRole: $("selectedHeroRole"),
    deployBtn: $("deployBtn"),
    backToMenu: $("backToMenu"),
    menuBest: $("menuBest"),
    hud: $("hud"),
    hudAvatar: $("hudAvatar"),
    hudHeroName: $("hudHeroName"),
    hudHeroRole: $("hudHeroRole"),
    hpBar: $("hpBar"),
    hpLabel: $("hpLabel"),
    armorBar: $("armorBar"),
    armorLabel: $("armorLabel"),
    shieldRow: $("shieldRow"),
    shieldBar: $("shieldBar"),
    shieldLabel: $("shieldLabel"),
    hudWave: $("hudWave"),
    hudPhase: $("hudPhase"),
    hudRemaining: $("hudRemaining"),
    hudWaveProgress: $("hudWaveProgress"),
    hudPrep: $("hudPrep"),
    hudPrepTime: $("hudPrepTime"),
    hudCash: $("hudCash"),
    hudXp: $("hudXp"),
    bossHud: $("bossHud"),
    bossName: $("bossName"),
    bossBar: $("bossBar"),
    skillDock: $("skillDock"),
    hudWeaponName: $("hudWeaponName"),
    hudWeaponIndex: $("hudWeaponIndex"),
    hudAmmo: $("hudAmmo"),
    hudReserve: $("hudReserve"),
    reloadTrack: $("reloadTrack"),
    reloadBar: $("reloadBar"),
    weaponSlots: $("weaponSlots"),
    itemHud: $("itemHud"),
    eventFeed: $("eventFeed"),
    waveBanner: $("waveBanner"),
    coordText: $("coordText"),
    lowHpOverlay: $("lowHpOverlay"),
    damageFlash: $("damageFlash"),
    prepOverlay: $("prepOverlay"),
    shopWave: $("shopWave"),
    prepTimer: $("prepTimer"),
    prepTimerBar: $("prepTimerBar"),
    readyBtn: $("readyBtn"),
    shopAvatar: $("shopAvatar"),
    shopHeroName: $("shopHeroName"),
    shopHeroRole: $("shopHeroRole"),
    shopCash: $("shopCash"),
    shopXp: $("shopXp"),
    shopHpBar: $("shopHpBar"),
    shopArmorBar: $("shopArmorBar"),
    shopHp: $("shopHp"),
    shopArmor: $("shopArmor"),
    shopTabs: $("shopTabs"),
    shopTitle: $("shopTitle"),
    shopSubtitle: $("shopSubtitle"),
    shopCashTop: $("shopCashTop"),
    shopGrid: $("shopGrid"),
    pauseScreen: $("pauseScreen"),
    pauseWave: $("pauseWave"),
    pauseKills: $("pauseKills"),
    pauseCash: $("pauseCash"),
    resumeBtn: $("resumeBtn"),
    abandonBtn: $("abandonBtn"),
    copySaveBtn: $("copySaveBtn"),
    downloadSaveBtn: $("downloadSaveBtn"),
    pasteSaveBtn: $("pasteSaveBtn"),
    importSaveBtn: $("importSaveBtn"),
    saveFileInput: $("saveFileInput"),
    loadSaveModal: $("loadSaveModal"),
    loadSaveInput: $("loadSaveInput"),
    loadSaveConfirm: $("loadSaveConfirm"),
    gameOverScreen: $("gameOverScreen"),
    gameoverQuote: $("gameoverQuote"),
    finalWave: $("finalWave"),
    finalKills: $("finalKills"),
    finalDamage: $("finalDamage"),
    finalCash: $("finalCash"),
    newRecord: $("newRecord"),
    retryBtn: $("retryBtn"),
    menuBtn: $("menuBtn"),
    settingsModal: $("settingsModal"),
    codexModal: $("codexModal"),
    codexTabs: $("codexTabs"),
    codexBody: $("codexBody"),
    volumeRange: $("volumeRange"),
    volumeValue: $("volumeValue"),
    musicToggle: $("musicToggle"),
    shakeToggle: $("shakeToggle"),
    damageToggle: $("damageToggle"),
    particleToggle: $("particleToggle"),
    qualityOptions: $("qualityOptions"),
    devCashToggle: $("devCashToggle"),
    devXpToggle: $("devXpToggle"),
    devHpToggle: $("devHpToggle"),
    devArmorToggle: $("devArmorToggle"),
    devSkillCdToggle: $("devSkillCdToggle"),
    devUltToggle: $("devUltToggle"),
    devCollapseBtn: $("devCollapseBtn"),
    devOptions: $("devOptions"),
    resetRecordBtn: $("resetRecordBtn"),
    toastWrap: $("toastWrap"),
    screenFader: $("screenFader"),
    fatalError: $("fatalError"),
    touchControls: $("touchControls"),
    moveStick: $("moveStick"),
    moveKnob: $("moveKnob"),
    aimStick: $("aimStick"),
    aimKnob: $("aimKnob"),
    touchItems: $("touchItems"),
    touchWeaponName: $("touchWeaponName"),
    touchAmmoNow: $("touchAmmoNow"),
    touchAmmoReserve: $("touchAmmoReserve"),
    touchReloadBar: $("touchReloadBar"),
    tbtnReload: $("tbtnReload"),
    tbtnSwitch: $("tbtnSwitch"),
    tbtnScope: $("tbtnScope"),
    tbtnPause: $("tbtnPause")
  };

  const App = {
    view: "menu",
    hidden: false,
    transitioning: false,
    selectedHero: HEROES[0].id,
    lastFrame: 0,
    lastHud: 0,
    shopTab: "weapons",
    codexTab: "heroes",
    modal: null,
    transitionTimer: 0
  };

  let run = null;
  let demo = null;
  let backdropDirty = true;
  let perfBackdropView = "";
  let W = 1;
  let H = 1;
  let DPR = 1;
  let VIEW_SCALE = 1;
  const VIEW_ZOOM = 1.6;
  let sandPattern = null;
  let damageFlashTimer = 0;

  const BLACK_SHIELD_R = 70;

  const ANNIH_GUN_ID = "annihgun";
  const HELLFIRE_GUN_ID = "hellfire";
  const isUltWeaponId = (id) => id === ANNIH_GUN_ID || id === HELLFIRE_GUN_ID;
  const AWP_ID = "awp";
  const EMBER_FIRE_R = 140;
  const EMBER_FIRE_LIFE = 10;
  const EMBER_FIRE_DPS = 5;
  const EMBER_BURN_LIFE = 15;
  const EMBER_BURN_DPS = 2;
  const EMBER_GAS_R = 140;
  const EMBER_GAS_LIFE = 12;
  const EMBER_GAS_DPS = 5;
  const EMBER_TOXIC_LIFE = 7;
  const EMBER_TOXIC_DPS = 20;
  const HELLFIRE_BLAST_R = 180;
  const HELLFIRE_BLAST_DAMAGE = 200;
  const HELLFIRE_SHRAPNEL_COUNT = 20;
  const HELLFIRE_SHRAPNEL_DAMAGE = 40;
  const HELLFIRE_SHRAPNEL_ARM = 78;
  const GRAV_CORE_LIFE = 5;
  const GRAV_CORE_PULL_R = 265;
  const GRAV_CORE_DAMAGE = 25;
  const BLAST_CORE_FUSE = 1;
  const BLAST_CORE_R = 180;
  const BLAST_CORE_DAMAGE = 400;
  const ANNIH_PULL_R = 250;
  const ANNIH_PULL_TIME = 0.32;
  const ANNIH_BLAST_R = 160;
  const ANNIH_BLAST_DAMAGE = 200;
  const DEV_RESOURCE_CAP = 999999;

  const IS_TOUCH = (() => {
    try {
      return window.matchMedia("(pointer: coarse)").matches ||
        (navigator.maxTouchPoints > 0 && !window.matchMedia("(hover: hover)").matches);
    } catch (err) {
      return false;
    }
  })();

  const keys = new Set();
  const mouse = { x: 0, y: 0, down: false, inside: true };
  const wheelState = { accum: 0, lastTime: 0, lastSwitch: 0 };
  const touchInput = { moveX: 0, moveY: 0, aimX: 0, aimY: 0, aiming: false, firing: false };

  /* ---------------------------------------------------------
     Tiny math helpers
     --------------------------------------------------------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pad2 = (n) => String(n).padStart(2, "0");
  const fmtTime = (seconds) => `${pad2(Math.max(0, Math.ceil(seconds)))}s`;
  const fmtClock = (seconds) => {
    const s = Math.max(0, Math.ceil(seconds));
    return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
  };
  const fmtNum = (n) => Math.round(n).toLocaleString("en-US");

  function angleLerp(a, b, t) {
    let d = ((b - a + Math.PI * 3) % TAU) - Math.PI;
    return a + d * t;
  }

  function hash2(x, y, seed) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
    h = h ^ (h >>> 13);
    h = Math.imul(h, 1274126177);
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  }

  function hashInt(x, y, seed) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
    h = h ^ (h >>> 13);
    h = Math.imul(h, 1274126177);
    h = h ^ (h >>> 16);
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getHero(id) {
    return HEROES.find((h) => h.id === id) || HEROES[0];
  }

  function skillCooldown(hero, index, level) {
    const s = hero.skills[index];
    if (!s.cd) return 0;
    return Math.max(3.2, s.cd - (level - 1) * (s.cdStep || 0.7));
  }

  function skillUpgradeCost(index, level) {
    if (level >= 5) return Infinity;
    return index === 2 ? 30 + (level - 1) * 35 : 20 + (level - 1) * 25;
  }

  function ultCostFor(hero, level) {
    if (typeof D.ultCostAt === "function") return D.ultCostAt(hero, level);
    return hero.ultCost;
  }

  function armorUpgradePrice(r) {
    return D.SHOP_ARMOR_UPGRADE_PRICE + r.armorUpgrades * 160;
  }

  /* ---------------------------------------------------------
     Persistence
     --------------------------------------------------------- */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* Storage may be unavailable in private windows. */
    }
  }

  const QUALITY_PRESETS = {
    ultra: { label: "极致", dprCap: 2, scale: 1.25, maxPixels: 5120 * 2880, particleCap: 1400, ambient: [0.07, 0.22], simplified: false, stillBackdrop: false },
    high: { label: "完美", dprCap: 2, scale: 1, maxPixels: 3840 * 2160, particleCap: 900, ambient: [0.12, 0.38], simplified: false, stillBackdrop: false },
    medium: { label: "普通", dprCap: 1.5, scale: 1, maxPixels: 2560 * 1440, particleCap: 480, ambient: [0.2, 0.55], simplified: false, stillBackdrop: false },
    low: { label: "流畅", dprCap: 1, scale: 0.72, maxPixels: 1920 * 1080, particleCap: 220, ambient: [0.35, 0.9], simplified: true, stillBackdrop: true },
    minimal: { label: "极低", dprCap: 1, scale: 0.55, maxPixels: 1280 * 720, particleCap: 90, ambient: [0.6, 1.4], simplified: true, stillBackdrop: true }
  };
  const DEFAULT_QUALITY = "high";

  const storedSettings = loadJSON(SETTINGS_KEY, {});
  const settings = Object.assign(
    {
      volume: 60,
      music: true,
      shake: true,
      damage: true,
      particles: true,
      quality: DEFAULT_QUALITY,
      devCash: false,
      devXp: false,
      devHp: false,
      devArmor: false,
      devSkillCd: false,
      devUlt: false
    },
    storedSettings
  );
  if (!QUALITY_PRESETS[settings.quality]) {
    settings.quality = storedSettings && storedSettings.performance === true ? "low" : DEFAULT_QUALITY;
  }
  delete settings.performance;

  function currentQuality() {
    return QUALITY_PRESETS[settings.quality] || QUALITY_PRESETS[DEFAULT_QUALITY];
  }
  let best = Object.assign({ wave: 0, kills: 0 }, loadJSON(BEST_KEY, {}));

  /* ---------------------------------------------------------
     Synthesised audio
     --------------------------------------------------------- */
  const Sound = (() => {
    let audio = null;
    let master = null;
    let sfxBus = null;
    let musicBus = null;
    let noiseBuffer = null;
    let lastShot = 0;
    let lastHit = 0;
    let lastKill = 0;
    let started = false;
    let musicEnabled = settings.music !== false;
    let desiredMusic = null;
    const music = { mode: null, step: 0, nextTime: 0, timer: null };
    const MUSIC_BUS_GAIN = 0.36;

    const CHORDS = {
      menu: [
        { root: 38, pad: [50, 57, 62, 65], arp: [62, 65, 69, 74] },
        { root: 34, pad: [46, 53, 58, 62], arp: [58, 62, 65, 70] },
        { root: 43, pad: [55, 58, 62, 67], arp: [55, 58, 62, 67] },
        { root: 45, pad: [57, 61, 64, 69], arp: [57, 61, 64, 69] }
      ],
      combat: [
        { root: 38, pad: [50, 57, 62, 65], arp: [62, 65, 69, 74] },
        { root: 34, pad: [46, 53, 58, 62], arp: [58, 62, 65, 70] },
        { root: 31, pad: [43, 50, 55, 58], arp: [55, 58, 62, 67] },
        { root: 33, pad: [45, 52, 57, 61], arp: [57, 61, 64, 69] }
      ],
      boss: [
        { root: 38, pad: [50, 53, 57, 62], arp: [62, 65, 69, 74] },
        { root: 34, pad: [46, 49, 53, 58], arp: [58, 62, 65, 70] },
        { root: 31, pad: [43, 46, 50, 55], arp: [55, 58, 62, 67] },
        { root: 33, pad: [45, 57, 61, 64], arp: [57, 61, 64, 69] }
      ],
      prep: [
        { root: 38, pad: [50, 53, 57, 60], arp: [62, 65, 69, 72] },
        { root: 34, pad: [46, 50, 53, 58], arp: [58, 62, 65, 70] },
        { root: 41, pad: [53, 57, 60, 65], arp: [65, 69, 72, 77] },
        { root: 36, pad: [48, 52, 55, 60], arp: [60, 64, 67, 72] }
      ]
    };
    const MUSIC = {
      menu: { bpm: 72, stepDur: 60 / 72 / 4, chords: CHORDS.menu },
      combat: { bpm: 126, stepDur: 60 / 126 / 4, chords: CHORDS.combat },
      boss: { bpm: 142, stepDur: 60 / 142 / 4, chords: CHORDS.boss },
      prep: { bpm: 92, stepDur: 60 / 92 / 4, chords: CHORDS.prep }
    };
    const ARP_A = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3];
    const ARP_B = [3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0];
    const COMBAT_BASS = [0, null, 0, 0, null, 0, 0, null, 0, 0, null, 0, 7, null, 12, null];
    const BOSS_BASS = [0, 0, 12, 0, 0, 12, 0, 0, 0, 0, 12, 0, 7, 7, 12, 12];
    const MENU_PLUCK = { 1: 1, 4: 3, 7: 2, 10: 1, 13: 2 };
    const PREP_ARP = [0, 1, 2, 3, 2, 1, 2, 3];

    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function syncMusic() {
      if (!audio) return;
      const next = desiredMusic && MUSIC[desiredMusic] ? desiredMusic : null;
      if (music.mode !== next) {
        music.mode = next;
        music.step = 0;
        music.nextTime = audio.currentTime + 0.08;
      }
      if (musicBus) {
        const target = next && musicEnabled ? MUSIC_BUS_GAIN : 0;
        musicBus.gain.setTargetAtTime(target, audio.currentTime, 0.12);
      }
    }

    function setMusic(mode) {
      const next = mode && MUSIC[mode] ? mode : null;
      if (desiredMusic === next) return;
      desiredMusic = next;
      syncMusic();
    }

    function setMusicEnabled(enabled) {
      musicEnabled = !!enabled;
      syncMusic();
    }

    function init() {
      if (audio) {
        if (audio.state === "suspended") audio.resume().catch(() => {});
        syncMusic();
        return;
      }
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = new Ctx();
      master = audio.createGain();
      master.gain.value = (settings.volume / 100) * 0.58;
      master.connect(audio.destination);

      sfxBus = audio.createGain();
      sfxBus.gain.value = 1;
      const sfxComp = audio.createDynamicsCompressor();
      sfxComp.threshold.value = -16;
      sfxComp.knee.value = 14;
      sfxComp.ratio.value = 5;
      sfxComp.attack.value = 0.002;
      sfxComp.release.value = 0.14;
      sfxBus.connect(sfxComp).connect(master);

      musicBus = audio.createGain();
      musicBus.gain.value = 0;
      musicBus.connect(master);

      const len = Math.floor(audio.sampleRate * 1.4);
      noiseBuffer = audio.createBuffer(1, len, audio.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      const wind = audio.createBufferSource();
      wind.buffer = noiseBuffer;
      wind.loop = true;
      const filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 480;
      const gain = audio.createGain();
      gain.gain.value = 0.018;
      wind.connect(filter).connect(gain).connect(sfxBus);
      wind.start();
      started = true;

      if (audio.state === "suspended") audio.resume().catch(() => {});
      syncMusic();
      if (!music.timer) music.timer = setInterval(scheduleMusic, 40);
    }

    function setVolume(v) {
      if (!master) return;
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const target = (v / 100) * 0.58;
      master.gain.setTargetAtTime(target, audio.currentTime, 0.03);
    }

    function noiseAt(dur, freq, vol, type, t, bus, q = 0.75, slideTo = null) {
      if (!audio || !noiseBuffer) return;
      const out = bus || sfxBus || master;
      const src = audio.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const f = audio.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(Math.max(20, freq), t);
      if (slideTo) f.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      f.Q.value = q;
      const g = audio.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(out);
      src.start(t, Math.random() * 0.8);
      src.stop(t + dur + 0.03);
    }

    function noise(dur, freq, vol, type = "lowpass", delay = 0, slideTo = null, q = 0.85) {
      if (!audio) return;
      noiseAt(dur, freq, vol, type, audio.currentTime + delay, sfxBus, q, slideTo);
    }

    function metalClick(t, freq = 1100, vol = 0.08, dur = 0.035, q = 1.3) {
      noiseAt(dur, freq, vol, "bandpass", t, sfxBus, q);
      toneAt(freq * 0.5, dur * 1.6, "square", vol * 0.28, t, freq * 0.3, sfxBus, 0.003);
    }

    function toneAt(freq, dur, type, vol, t, slideTo = null, bus = null, attack = 0.006) {
      if (!audio) return;
      const out = bus || sfxBus || master;
      const osc = audio.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      const g = audio.createGain();
      const a = Math.max(0.004, Math.min(attack, dur * 0.45));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    }

    function tone(freq, dur, type, vol, delay = 0, slideTo = null) {
      if (!audio) return;
      toneAt(freq, dur, type, vol, audio.currentTime + delay, slideTo, sfxBus);
    }

    function padNote(note, dur, vol, t, type = "triangle", detune = 0) {
      if (!audio || !musicBus) return;
      const osc = audio.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(mtof(note), t);
      osc.detune.value = detune;
      const g = audio.createGain();
      const attack = Math.min(0.9, dur * 0.35);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.setValueAtTime(vol, t + dur * 0.62);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(musicBus);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }

    function bassNote(note, dur, vol, t, filterFreq = 420) {
      if (!audio || !musicBus) return;
      const f = audio.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = filterFreq;
      f.Q.value = 1.1;
      const g = audio.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const saw = audio.createOscillator();
      saw.type = "sawtooth";
      saw.frequency.setValueAtTime(mtof(note + 12), t);
      const sawGain = audio.createGain();
      sawGain.gain.value = 0.62;
      const sub = audio.createOscillator();
      sub.type = "triangle";
      sub.frequency.setValueAtTime(mtof(note), t);
      saw.connect(f).connect(sawGain).connect(g);
      sub.connect(g);
      g.connect(musicBus);
      saw.start(t);
      sub.start(t);
      saw.stop(t + dur + 0.04);
      sub.stop(t + dur + 0.04);
    }

    function pluckNote(note, dur, vol, t, bus = null) {
      toneAt(mtof(note), dur, "triangle", vol, t, null, bus || musicBus, 0.004);
      toneAt(mtof(note) * 2, dur * 0.55, "sine", vol * 0.3, t, null, bus || musicBus, 0.004);
    }

    function musicKick(t, vol = 0.11) {
      if (!audio || !musicBus) return;
      const osc = audio.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(155, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      const g = audio.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(g).connect(musicBus);
      osc.start(t);
      osc.stop(t + 0.23);
    }

    function musicSnare(t, vol = 0.05) {
      noiseAt(0.12, 1800, vol, "bandpass", t, musicBus, 0.9);
      toneAt(188, 0.07, "triangle", vol * 0.35, t, 130, musicBus, 0.004);
    }

    function musicHat(t, vol = 0.014, open = false) {
      noiseAt(open ? 0.12 : 0.035, 7800, vol, "highpass", t, musicBus, 0.6);
    }

    function musicTom(t, freq, vol = 0.07) {
      if (!audio || !musicBus) return;
      const osc = audio.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * 1.4, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.2);
      const g = audio.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(g).connect(musicBus);
      osc.start(t);
      osc.stop(t + 0.27);
    }

    function scheduleStep(cfg, mode, step, t) {
      const bar = Math.floor(step / 16);
      const s = step % 16;
      const chords = cfg.chords;
      const ch = chords[bar % chords.length];
      const stepDur = cfg.stepDur;

      if (mode === "menu") {
        if (s === 0) {
          for (let i = 0; i < ch.pad.length; i++) {
            padNote(ch.pad[i], stepDur * 15.6, 0.02, t, "triangle", 6);
            if (i < 2) padNote(ch.pad[i] + 12, stepDur * 15.6, 0.007, t, "sine", -4);
          }
        }
        if (s === 0 || s === 8) bassNote(ch.root, stepDur * 7.2, 0.05, t, 300);
        if (MENU_PLUCK[s] !== undefined) {
          const note = ch.arp[MENU_PLUCK[s]];
          pluckNote(note, stepDur * 2.2, 0.03, t);
          pluckNote(note, stepDur * 2, 0.011, t + stepDur * 2.5);
        }
        if (s % 4 === 2) noiseAt(0.05, 5200, 0.004, "highpass", t, musicBus, 0.6);
        return;
      }

      if (mode === "prep") {
        if (s === 0) {
          for (const n of ch.pad) padNote(n, stepDur * 15.6, 0.016, t, "triangle", 5);
        }
        if (s === 0 || s === 8) bassNote(ch.root, stepDur * 6.6, 0.046, t, 320);
        if (s % 2 === 0) {
          const note = ch.arp[PREP_ARP[s / 2]];
          pluckNote(note, stepDur * 1.9, 0.022, t);
          if (s === 0 || s === 8) pluckNote(note, stepDur * 1.8, 0.008, t + stepDur * 3);
        }
        if (s === 0 || s === 8) musicKick(t, 0.055);
        if (s === 4 || s === 12) musicSnare(t, 0.016);
        if (s % 4 === 2) musicHat(t, 0.009, false);
        return;
      }

      if (mode === "combat") {
        if (s === 0) {
          for (const n of ch.pad) padNote(n, stepDur * 15.8, 0.013, t, "triangle", 5);
        }
        const off = COMBAT_BASS[s];
        if (off !== null) bassNote(ch.root + off, stepDur * 0.9, 0.058, t, 520);
        if (s === 0 || s === 4 || s === 8 || s === 12) musicKick(t, 0.12);
        if (s === 14 && bar % 2 === 1) musicKick(t, 0.075);
        if (s === 4 || s === 12) musicSnare(t, 0.055);
        if (s === 15 && bar % 2 === 0) musicSnare(t, 0.022);
        if (s % 2 === 0) musicHat(t, 0.016, s === 14 && bar % 2 === 1);
        else musicHat(t, 0.007, false);
        if ((s !== 4 && s !== 12) || bar % 2 === 1) {
          const idx = (bar % 2 === 0 ? ARP_A : ARP_B)[s];
          pluckNote(ch.arp[idx], stepDur * 1.35, 0.019, t);
        }
        return;
      }

      if (mode === "boss") {
        if (s === 0) {
          for (const n of ch.pad) padNote(n, stepDur * 15.8, 0.014, t, "triangle", 7);
          padNote(ch.root + 12, stepDur * 15.8, 0.02, t, "sawtooth", -4);
        }
        bassNote(ch.root + BOSS_BASS[s], stepDur * 0.95, 0.062, t, 700);
        if (s === 0 || s === 4 || s === 8 || s === 12) musicKick(t, 0.135);
        if ((s === 2 || s === 10) && bar % 2 === 0) musicKick(t, 0.08);
        if (s === 14) musicKick(t, 0.085);
        if (s === 4 || s === 12) musicSnare(t, 0.062);
        if (s === 7 || s === 15) musicSnare(t, 0.026);
        if (s % 2 === 0) musicHat(t, 0.018, s === 14);
        else musicHat(t, 0.008, false);
        if (bar % 4 === 3 && s >= 12) musicTom(t, [150, 122, 96, 76][s - 12], 0.075);
        const idx = (bar % 2 === 0 ? ARP_A : ARP_B)[s];
        pluckNote(ch.arp[idx] + 12, stepDur * 1.2, 0.015, t);
        if (s === 0 || s === 6 || s === 8) {
          toneAt(mtof(ch.arp[0] + 12), stepDur * 2.4, "sawtooth", 0.012, t, null, musicBus, 0.012);
        }
      }
    }

    function scheduleMusic() {
      if (!audio || !started) return;
      if (audio.state !== "running") {
        music.nextTime = audio.currentTime + 0.08;
        return;
      }
      const cfg = music.mode ? MUSIC[music.mode] : null;
      if (!cfg) return;
      const now = audio.currentTime;
      if (music.nextTime < now - 0.4) music.nextTime = now + 0.05;
      const horizon = now + 0.22;
      let guard = 0;
      while (music.nextTime < horizon && guard < 12) {
        if (musicEnabled) scheduleStep(cfg, music.mode, music.step, music.nextTime);
        music.nextTime += cfg.stepDur;
        music.step++;
        guard++;
      }
    }

    function shoot(id) {
      if (!started) return;
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const now = audio.currentTime;
      if (now - lastShot < 0.022) return;
      lastShot = now;
      const vary = 0.94 + Math.random() * 0.12;
      switch (id) {
        case "smg":
          noise(0.04, 2500 * vary, 0.15, "bandpass", 0, 1500, 1.1);
          tone(178 * vary, 0.038, "square", 0.095, 0, 92);
          noise(0.11, 640, 0.03, "lowpass", 0.008);
          break;
        case "shotgun":
          noise(0.24, 880 * vary, 0.3, "lowpass", 0, 230, 0.7);
          noise(0.09, 2300 * vary, 0.15, "bandpass", 0, 850, 0.9);
          tone(88 * vary, 0.22, "sawtooth", 0.19, 0, 32);
          tone(58, 0.26, "sine", 0.13, 0, 28);
          noise(0.4, 250, 0.095, "lowpass", 0.045);
          break;
        case "rifle":
          noise(0.07, 1450 * vary, 0.21, "bandpass", 0, 560, 0.85);
          tone(114 * vary, 0.07, "sawtooth", 0.135, 0, 46);
          noise(0.2, 470, 0.065, "lowpass", 0.02);
          noise(0.02, 3300, 0.028, "highpass", 0.03);
          break;
        case "sniper":
          noise(0.1, 1150 * vary, 0.28, "bandpass", 0, 460, 0.8);
          noise(0.6, 300, 0.13, "lowpass", 0.03);
          noise(0.48, 2800, 0.055, "highpass", 0.015);
          tone(82 * vary, 0.28, "square", 0.17, 0, 24);
          tone(60, 0.52, "sine", 0.13, 0.05, 32);
          tone(2300 * vary, 0.1, "sine", 0.06, 0, 560);
          noise(0.28, 680, 0.038, "bandpass", 0.17, 320);
          break;
        case "awp":
          noise(0.085, 1020 * vary, 0.34, "bandpass", 0, 300, 0.7);
          noise(0.9, 230, 0.17, "lowpass", 0.03);
          noise(0.58, 2500, 0.065, "highpass", 0.015);
          tone(62 * vary, 0.36, "square", 0.21, 0, 17);
          tone(44, 0.64, "sine", 0.17, 0.05, 22);
          tone(1850 * vary, 0.13, "sine", 0.075, 0, 400);
          noise(0.44, 540, 0.046, "bandpass", 0.2, 210);
          break;
        case "minigun":
          noise(0.032, 1650 * vary, 0.15, "bandpass", 0, 1150, 1.0);
          tone(138 * vary, 0.032, "square", 0.1, 0, 68);
          noise(0.08, 500, 0.042, "lowpass", 0.006);
          break;
        case "annihgun":
          noise(0.19, 820 * vary, 0.24, "bandpass", 0, 240, 0.9);
          tone(176 * vary, 0.25, "sawtooth", 0.18, 0, 40);
          tone(1080 * vary, 0.2, "sine", 0.095, 0, 210);
          tone(540, 0.17, "square", 0.055, 0.02, 88);
          noise(0.44, 210, 0.085, "lowpass", 0.05);
          noise(0.16, 3200, 0.03, "highpass", 0.06);
          break;
        case "hellfire":
          noise(0.22, 640 * vary, 0.3, "lowpass", 0, 180, 0.8);
          tone(96 * vary, 0.3, "sawtooth", 0.2, 0, 34);
          tone(62, 0.32, "sine", 0.16, 0, 26);
          noise(0.12, 1900, 0.06, "bandpass", 0.01);
          noise(0.42, 260, 0.08, "lowpass", 0.06);
          break;
        default:
          noise(0.075, 1900 * vary, 0.2, "bandpass", 0, 680, 0.8);
          tone(152 * vary, 0.075, "square", 0.12, 0, 60);
          noise(0.27, 410, 0.06, "lowpass", 0.012);
          noise(0.018, 3600, 0.03, "highpass", 0.05);
      }
    }

    return {
      init,
      setVolume,
      setMusic,
      setMusicEnabled,
      click() {
        if (!started) return;
        tone(620, 0.045, "sine", 0.026);
        tone(930, 0.03, "sine", 0.01, 0.01);
      },
      buy() {
        if (!started) return;
        tone(660, 0.07, "triangle", 0.038);
        tone(990, 0.12, "sine", 0.026, 0.055);
        tone(1320, 0.16, "sine", 0.018, 0.11);
      },
      upgrade() {
        if (!started) return;
        tone(523, 0.08, "triangle", 0.036);
        tone(659, 0.08, "triangle", 0.036, 0.07);
        tone(784, 0.1, "triangle", 0.036, 0.14);
        tone(1047, 0.24, "sine", 0.032, 0.21);
        noise(0.18, 5200, 0.012, "highpass", 0.2);
      },
      error() {
        if (!started) return;
        tone(150, 0.11, "square", 0.035, 0, 100);
        tone(120, 0.14, "square", 0.03, 0.09, 82);
      },
      shoot,
      bolt() {
        if (!started) return;
        if (audio.state === "suspended") audio.resume().catch(() => {});
        const t0 = audio.currentTime + 0.24;
        metalClick(t0, 1250, 0.1, 0.05, 1.1);
        noiseAt(0.13, 760, 0.08, "bandpass", t0 + 0.07, sfxBus, 0.9, 320);
        metalClick(t0 + 0.44, 900, 0.105, 0.055, 1.0);
        noiseAt(0.16, 680, 0.085, "bandpass", t0 + 0.54, sfxBus, 0.9, 1250);
        metalClick(t0 + 0.78, 1500, 0.1, 0.05, 1.1);
        metalClick(t0 + 0.96, 1120, 0.09, 0.045, 1.2);
      },
      scopeIn() {
        if (!started) return;
        tone(320, 0.16, "sine", 0.03, 0, 520);
        noise(0.05, 2400, 0.03, "bandpass", 0.01);
      },
      scopeOut() {
        if (!started) return;
        tone(520, 0.14, "sine", 0.028, 0, 300);
        noise(0.04, 2000, 0.026, "bandpass", 0.01);
      },
      scopeReady() {
        if (!started) return;
        tone(880, 0.08, "sine", 0.035);
        tone(1320, 0.12, "sine", 0.028, 0.07);
        noise(0.03, 3000, 0.022, "bandpass", 0.02);
      },
      empty() {
        if (!started) return;
        tone(94, 0.04, "square", 0.022, 0, 62);
        noise(0.025, 2400, 0.012, "bandpass");
      },
      switchWeapon() {
        if (!started) return;
        noise(0.03, 1900, 0.026, "bandpass");
        noise(0.04, 900, 0.03, "bandpass", 0.055);
        tone(280, 0.05, "square", 0.012, 0.06, 190);
        tone(420, 0.04, "square", 0.008, 0.11, 300);
      },
      reload(id) {
        if (!started) return;
        if (audio.state === "suspended") audio.resume().catch(() => {});
        const t0 = audio.currentTime + 0.015;
        if (id === "pistol") {
          metalClick(t0 + 0.02, 2100, 0.08, 0.028);
          noiseAt(0.1, 1000, 0.07, "bandpass", t0 + 0.09, sfxBus, 0.9, 420);
          metalClick(t0 + 0.52, 1150, 0.11, 0.04);
          toneAt(190, 0.06, "square", 0.045, t0 + 0.53, 120, sfxBus, 0.003);
          noiseAt(0.12, 1400, 0.08, "bandpass", t0 + 0.82, sfxBus, 1.0, 700);
          metalClick(t0 + 0.9, 1750, 0.1, 0.035);
        } else if (id === "smg") {
          metalClick(t0 + 0.02, 1900, 0.085, 0.03);
          noiseAt(0.12, 1100, 0.07, "bandpass", t0 + 0.08, sfxBus, 0.9, 460);
          metalClick(t0 + 0.72, 1050, 0.115, 0.045);
          toneAt(170, 0.06, "square", 0.045, t0 + 0.73, 105, sfxBus, 0.003);
          noiseAt(0.09, 1500, 0.09, "bandpass", t0 + 1.12, sfxBus, 1.1, 800);
          metalClick(t0 + 1.2, 1500, 0.095, 0.04);
        } else if (id === "shotgun") {
          for (let i = 0; i < 4; i++) {
            const t = t0 + 0.12 + i * 0.3;
            noiseAt(0.06, 620, 0.085, "lowpass", t, sfxBus, 0.8);
            toneAt(140, 0.05, "square", 0.04, t, 90, sfxBus, 0.003);
            metalClick(t + 0.04, 1700, 0.06, 0.03);
          }
          noiseAt(0.09, 900, 0.1, "bandpass", t0 + 1.42, sfxBus, 1.0, 500);
          metalClick(t0 + 1.42, 1050, 0.1, 0.05);
          noiseAt(0.1, 760, 0.11, "bandpass", t0 + 1.62, sfxBus, 1.0, 1300);
          metalClick(t0 + 1.63, 1300, 0.1, 0.045);
        } else if (id === "rifle") {
          metalClick(t0 + 0.02, 1800, 0.09, 0.03);
          noiseAt(0.13, 900, 0.075, "bandpass", t0 + 0.09, sfxBus, 0.9, 400);
          metalClick(t0 + 0.78, 980, 0.125, 0.05);
          toneAt(150, 0.07, "square", 0.05, t0 + 0.79, 92, sfxBus, 0.003);
          noiseAt(0.1, 1300, 0.095, "bandpass", t0 + 1.22, sfxBus, 1.1, 620);
          metalClick(t0 + 1.32, 1250, 0.11, 0.045);
          metalClick(t0 + 1.38, 1650, 0.08, 0.03);
        } else if (id === "sniper") {
          metalClick(t0 + 0.08, 900, 0.11, 0.06, 1.0);
          noiseAt(0.16, 700, 0.09, "bandpass", t0 + 0.16, sfxBus, 1.0, 320);
          metalClick(t0 + 0.86, 1050, 0.12, 0.05);
          toneAt(128, 0.08, "square", 0.05, t0 + 0.87, 76, sfxBus, 0.003);
          noiseAt(0.2, 520, 0.1, "bandpass", t0 + 1.55, sfxBus, 0.95, 1200);
          metalClick(t0 + 1.72, 760, 0.13, 0.06, 1.1);
          toneAt(96, 0.09, "square", 0.055, t0 + 1.73, 60, sfxBus, 0.003);
        } else if (id === "awp") {
          metalClick(t0 + 0.06, 900, 0.11, 0.055, 1.0);
          noiseAt(0.14, 700, 0.08, "bandpass", t0 + 0.14, sfxBus, 0.9, 300);
          metalClick(t0 + 1.15, 980, 0.12, 0.055);
          toneAt(140, 0.07, "square", 0.05, t0 + 1.16, 86, sfxBus, 0.003);
          noiseAt(0.16, 620, 0.085, "bandpass", t0 + 1.55, sfxBus, 0.9, 1200);
          metalClick(t0 + 2.05, 1200, 0.11, 0.05);
          toneAt(120, 0.08, "square", 0.05, t0 + 2.06, 72, sfxBus, 0.003);
          metalClick(t0 + 2.6, 1650, 0.1, 0.045);
          noiseAt(0.22, 520, 0.08, "bandpass", t0 + 2.86, sfxBus, 0.9, 1400);
          metalClick(t0 + 3.06, 1050, 0.1, 0.045);
        } else if (id === "minigun") {
          metalClick(t0 + 0.04, 780, 0.12, 0.06, 0.9);
          for (let i = 0; i < 6; i++) {
            metalClick(t0 + 0.35 + i * 0.16, 1500 + (i % 2) * 500, 0.06, 0.03);
          }
          noiseAt(0.18, 480, 0.11, "lowpass", t0 + 1.45, sfxBus, 0.8, 220);
          toneAt(90, 0.12, "square", 0.055, t0 + 1.46, 55, sfxBus, 0.003);
          toneAt(110, 1.05, "sawtooth", 0.045, t0 + 2.0, 260, sfxBus, 0.08);
          noiseAt(0.3, 300, 0.06, "lowpass", t0 + 2.55, sfxBus, 0.8, 900);
          metalClick(t0 + 3.2, 1000, 0.11, 0.05);
        } else if (id === "annihgun") {
          toneAt(380, 0.5, "sine", 0.07, t0 + 0.05, 1400, sfxBus, 0.05);
          toneAt(760, 0.4, "triangle", 0.045, t0 + 0.18, 2100, sfxBus, 0.04);
          noiseAt(0.45, 2400, 0.03, "bandpass", t0 + 0.1, sfxBus, 1.0, 4200);
        } else {
          metalClick(t0 + 0.03, 1400, 0.09, 0.035);
          noiseAt(0.1, 820, 0.08, "bandpass", t0 + 0.12, sfxBus, 0.95, 480);
          metalClick(t0 + 0.5, 1150, 0.11, 0.045);
          toneAt(180, 0.06, "square", 0.045, t0 + 0.51, 115, sfxBus, 0.003);
        }
      },
      hit() {
        if (!started) return;
        const now = audio.currentTime;
        if (now - lastHit < 0.028) return;
        lastHit = now;
        const f = 820 + Math.random() * 560;
        noise(0.026, f, 0.018, "bandpass");
        if (Math.random() < 0.35) tone(240, 0.03, "triangle", 0.008, 0, 150);
      },
      kill(kind) {
        if (!started) return;
        const now = audio.currentTime;
        if (now - lastKill < 0.045) return;
        lastKill = now;
        if (kind === "boss") {
          noise(0.9, 220, 0.11, "lowpass");
          tone(70, 0.9, "sawtooth", 0.07, 0, 30);
          tone(180, 0.5, "triangle", 0.04, 0.1, 45);
          noise(0.5, 1500, 0.04, "bandpass", 0.05);
        } else if (kind === "brute") {
          noise(0.28, 260, 0.06, "lowpass");
          tone(66, 0.3, "sine", 0.045, 0, 38);
          noise(0.1, 1000, 0.03, "bandpass");
        } else {
          noise(0.15 + Math.random() * 0.06, 280 + Math.random() * 120, 0.035, "lowpass");
          tone(68 + Math.random() * 18, 0.17, "sine", 0.03, 0, 42);
        }
      },
      pickup(type) {
        if (!started) return;
        if (type === "cash") {
          tone(1040, 0.05, "square", 0.016);
          tone(1560, 0.1, "square", 0.014, 0.045);
          tone(2080, 0.1, "sine", 0.01, 0.08);
        } else if (type === "crystal") {
          tone(780, 0.1, "sine", 0.026);
          tone(1170, 0.16, "sine", 0.022, 0.04);
          tone(1760, 0.2, "sine", 0.012, 0.09);
        } else {
          tone(640, 0.07, "sine", 0.024);
          tone(960, 0.09, "sine", 0.018, 0.055);
        }
      },
      hurt() {
        if (!started) return;
        noise(0.2, 320, 0.075, "lowpass");
        tone(98, 0.24, "sawtooth", 0.038, 0, 52);
        tone(62, 0.2, "sine", 0.04, 0, 40);
      },
      explosion(big = false) {
        if (!started) return;
        if (big) {
          noise(0.62, 180, 0.145, "lowpass");
          noise(0.3, 900, 0.05, "bandpass");
          tone(58, 0.6, "sine", 0.11, 0, 26);
          tone(110, 0.35, "sawtooth", 0.05, 0, 34);
          noise(0.5, 260, 0.06, "lowpass", 0.12);
        } else {
          noise(0.34, 250, 0.085, "lowpass");
          noise(0.15, 1100, 0.03, "bandpass", 0.01);
          tone(62, 0.36, "sine", 0.055, 0, 30);
        }
      },
      skill(kind) {
        if (!started) return;
        if (kind === "frost" || kind === "nova") {
          tone(1320, 0.2, "sine", 0.035, 0, 420);
          tone(880, 0.24, "sine", 0.022, 0.05, 300);
          noise(0.24, 3000, 0.026, "highpass");
          if (kind === "nova") noise(0.3, 5200, 0.014, "highpass", 0.08);
          return;
        }
        switch (kind) {
          case "roll":
            noise(0.18, 700, 0.045, "bandpass", 0, 1800);
            tone(220, 0.14, "triangle", 0.02, 0, 110);
            noise(0.12, 300, 0.03, "lowpass", 0.12);
            break;
          case "focus":
            tone(523, 0.14, "sine", 0.032);
            tone(659, 0.16, "sine", 0.03, 0.07);
            tone(784, 0.2, "sine", 0.03, 0.14);
            tone(1047, 0.34, "triangle", 0.028, 0.21);
            noise(0.3, 4200, 0.014, "highpass", 0.16);
            break;
          case "barrier":
            tone(240, 0.32, "triangle", 0.032, 0, 520);
            tone(360, 0.36, "sine", 0.022, 0.04, 720);
            noise(0.2, 1400, 0.014, "bandpass", 0.02);
            break;
          case "stomp":
            noise(0.34, 190, 0.09, "lowpass");
            tone(58, 0.38, "sine", 0.085, 0, 28);
            tone(120, 0.2, "sawtooth", 0.03, 0, 50);
            noise(0.26, 520, 0.04, "bandpass", 0.05);
            break;
          case "blink":
            tone(1500, 0.16, "sine", 0.03, 0, 320);
            noise(0.2, 2400, 0.03, "bandpass", 0, 600);
            tone(620, 0.12, "triangle", 0.018, 0.08, 180);
            break;
          case "pulse":
            tone(180, 0.26, "sawtooth", 0.04, 0, 760);
            noise(0.24, 900, 0.04, "bandpass", 0, 2600);
            tone(860, 0.16, "sine", 0.024, 0.1, 300);
            break;
          case "backlash":
            tone(130, 0.42, "sawtooth", 0.036, 0, 170);
            tone(196, 0.44, "triangle", 0.028, 0.03, 240);
            noise(0.3, 420, 0.022, "bandpass", 0.02);
            break;
          case "repair":
            tone(440, 0.1, "sine", 0.026);
            tone(554, 0.1, "sine", 0.026, 0.09);
            tone(659, 0.1, "sine", 0.026, 0.18);
            tone(880, 0.22, "triangle", 0.024, 0.27);
            noise(0.24, 3600, 0.012, "highpass", 0.1);
            break;
          case "agent":
            tone(760, 0.08, "square", 0.022);
            tone(1010, 0.08, "square", 0.02, 0.08);
            tone(1280, 0.12, "sine", 0.022, 0.16);
            noise(0.18, 2000, 0.02, "bandpass", 0.02);
            break;
          case "gravcore":
            tone(320, 0.42, "sawtooth", 0.036, 0, 90);
            tone(150, 0.4, "sine", 0.036, 0.05, 70);
            noise(0.34, 700, 0.026, "bandpass", 0.02, 260);
            break;
          case "blastcore":
            tone(220, 0.3, "sawtooth", 0.034, 0, 520);
            noise(0.25, 1300, 0.03, "bandpass", 0.02);
            tone(660, 0.18, "square", 0.016, 0.16, 880);
            break;
          case "emberfire":
            noise(0.3, 620, 0.055, "bandpass", 0, 1900);
            tone(210, 0.22, "triangle", 0.028, 0, 620);
            noise(0.34, 2400, 0.018, "highpass", 0.08);
            break;
          case "gasmire":
            noise(0.32, 480, 0.045, "lowpass", 0, 900);
            tone(160, 0.26, "sine", 0.03, 0, 280);
            tone(92, 0.34, "triangle", 0.026, 0.04, 220);
            break;
          case "throw":
            noise(0.22, 600, 0.04, "bandpass", 0, 1700);
            tone(300, 0.12, "triangle", 0.014, 0, 520);
            break;
          case "fire":
            noise(0.34, 520, 0.06, "bandpass", 0, 1700);
            tone(180, 0.3, "sawtooth", 0.026, 0, 90);
            noise(0.4, 2200, 0.018, "highpass", 0.1);
            break;
          case "decoy":
            tone(980, 0.07, "square", 0.02);
            tone(980, 0.07, "square", 0.02, 0.12);
            tone(1320, 0.1, "square", 0.018, 0.24);
            noise(0.12, 2800, 0.014, "bandpass", 0.04);
            break;
          default:
            noise(0.18, 620, 0.045, "bandpass");
            tone(180, 0.17, "triangle", 0.03, 0, 320);
        }
      },
      ult(kind) {
        if (!started) return;
        if (kind === "storm") {
          tone(120, 0.42, "sawtooth", 0.06, 0, 250);
          for (let i = 0; i < 7; i++) {
            tone(440 * Math.pow(1.0595, i * 2), 0.11, "square", 0.028, i * 0.055, null);
          }
          noise(0.52, 1800, 0.05, "bandpass", 0.05);
          tone(880, 0.34, "triangle", 0.034, 0.28, 220);
        } else if (kind === "fortress") {
          tone(74, 0.72, "sawtooth", 0.07, 0, 48);
          tone(148, 0.8, "triangle", 0.05, 0.05, 120);
          noise(0.42, 320, 0.07, "lowpass", 0.02);
          tone(220, 0.5, "sine", 0.03, 0.2, 330);
        } else if (kind === "zero") {
          tone(1600, 0.52, "sine", 0.04, 0, 220);
          tone(1200, 0.72, "triangle", 0.035, 0.1, 180);
          noise(0.8, 2600, 0.05, "highpass", 0.05);
          tone(70, 0.62, "sine", 0.06, 0, 35);
          noise(0.5, 520, 0.05, "bandpass", 0.4);
        } else if (kind === "blackshield") {
          tone(82, 0.82, "sawtooth", 0.065, 0, 55);
          tone(123, 0.82, "triangle", 0.045, 0, 82);
          tone(247, 0.52, "sine", 0.025, 0.15, 196);
          noise(0.42, 400, 0.04, "lowpass", 0.02);
        } else if (kind === "laser") {
          tone(180, 0.36, "sawtooth", 0.05, 0, 1200);
          tone(1400, 0.12, "square", 0.03, 0.33, 700);
          noise(0.72, 1500, 0.055, "bandpass", 0.35);
          tone(220, 0.62, "sawtooth", 0.04, 0.35, 180);
        } else if (kind === "hellfire") {
          tone(72, 0.9, "sawtooth", 0.065, 0, 42);
          tone(108, 0.82, "sawtooth", 0.05, 0, 64);
          tone(164, 0.7, "triangle", 0.042, 0.06, 120);
          noise(0.72, 420, 0.06, "lowpass", 0.08);
          noise(0.5, 1500, 0.04, "bandpass", 0.3);
          tone(520, 0.5, "sine", 0.03, 0.38, 160);
          tone(780, 0.36, "triangle", 0.026, 0.5, 240);
        } else {
          tone(110, 0.5, "sawtooth", 0.055, 0, 320);
          tone(440, 0.6, "sine", 0.045, 0.08, 1000);
          noise(0.55, 1800, 0.05, "bandpass", 0.05);
          tone(660, 0.4, "triangle", 0.035, 0.3, 130);
        }
      },
      wave() {
        if (!started) return;
        tone(180, 0.18, "sawtooth", 0.035);
        tone(240, 0.32, "sawtooth", 0.032, 0.18, 185);
        tone(90, 0.4, "sine", 0.045, 0.02, 60);
        noise(0.24, 900, 0.02, "bandpass", 0.18);
      },
      bossRoar() {
        if (!started) return;
        tone(96, 0.7, "sawtooth", 0.075, 0, 42);
        tone(64, 0.8, "sawtooth", 0.06, 0.08, 32);
        noise(0.7, 320, 0.075, "lowpass", 0.05);
        noise(0.5, 900, 0.03, "bandpass", 0.2);
      },
      ready() {
        if (!started) return;
        tone(523, 0.12, "sine", 0.026);
        tone(784, 0.14, "sine", 0.026, 0.1);
        tone(1047, 0.26, "triangle", 0.028, 0.2);
        noise(0.2, 5200, 0.012, "highpass", 0.2);
      },
      death() {
        if (!started) return;
        tone(120, 0.85, "sawtooth", 0.06, 0, 36);
        tone(190, 0.55, "triangle", 0.04, 0.12, 55);
        noise(0.85, 220, 0.065, "lowpass", 0.12);
        noise(0.5, 900, 0.03, "bandpass", 0.3);
      }
    };
  })();

  /* ---------------------------------------------------------
     Canvas setup
     --------------------------------------------------------- */
  function computeRenderScale() {
    const dpr = window.devicePixelRatio || 1;
    const q = currentQuality();
    let scale = Math.min(dpr, q.dprCap) * q.scale;
    const maxPixels = q.maxPixels;
    const pixels = W * H * scale * scale;
    if (pixels > maxPixels) scale *= Math.sqrt(maxPixels / pixels);
    return scale;
  }

  function resizeCanvas() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = computeRenderScale();
    VIEW_SCALE = (IS_TOUCH ? clamp(Math.min(W, H) / 640, 0.58, 1) : clamp(Math.min(W, H) / 1080, 0.5, 2)) * VIEW_ZOOM;
    canvas.width = Math.max(1, Math.floor(W * DPR));
    canvas.height = Math.max(1, Math.floor(H * DPR));
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    backdropDirty = true;
    if (demo) {
      demo.viewOffset.x = W > 900 ? Math.min(W * 0.15, 250) : 0;
      demo.viewOffset.y = W > 900 ? -18 : 0;
    }
    refreshCacti(demo);
    refreshCacti(run && run.sim);
  }

  function applyPerfMode() {
    const q = currentQuality();
    document.body.classList.toggle("perf-mode", !!q.simplified);
    document.body.dataset.quality = settings.quality;
    resizeCanvas();
  }

  function makeSandPattern() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 256, 256);
    const rng = mulberry32(7319);
    for (let i = 0; i < 820; i++) {
      const x = rng() * 256;
      const y = rng() * 256;
      const a = 0.018 + rng() * 0.05;
      const r = 0.3 + rng() * 1.45;
      g.fillStyle = rng() > 0.58 ? `rgba(78, 58, 29, ${a})` : `rgba(255, 238, 194, ${a})`;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 12; i++) {
      g.strokeStyle = `rgba(92, 69, 38, ${0.018 + rng() * 0.025})`;
      g.lineWidth = 0.5;
      g.beginPath();
      const x = rng() * 256;
      const y = rng() * 256;
      g.moveTo(x, y);
      g.quadraticCurveTo(x + rng() * 50 - 25, y + rng() * 22, x + rng() * 90 - 45, y + rng() * 40 - 20);
      g.stroke();
    }
    return ctx.createPattern(c, "repeat");
  }

  function roundRectPath(g, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    g.beginPath();
    g.moveTo(x + rr, y);
    g.lineTo(x + w - rr, y);
    g.quadraticCurveTo(x + w, y, x + w, y + rr);
    g.lineTo(x + w, y + h - rr);
    g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    g.lineTo(x + rr, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - rr);
    g.lineTo(x, y + rr);
    g.quadraticCurveTo(x, y, x + rr, y);
    g.closePath();
  }

  /* ---------------------------------------------------------
     Infinite desert obstacles
     --------------------------------------------------------- */
  function getCellCacti(sim, cx, cy) {
    const key = `${cx}:${cy}`;
    if (sim.cactusCache.has(key)) return sim.cactusCache.get(key);
    const rng = mulberry32(hashInt(cx, cy, sim.seed));
    const roll = rng();
    const count = roll < 0.47 ? (rng() < 0.23 ? 2 : 1) : 0;
    const list = [];
    for (let i = 0; i < count; i++) {
      const x = (cx + 0.12 + rng() * 0.76) * CACTUS_CELL;
      const y = (cy + 0.12 + rng() * 0.76) * CACTUS_CELL;
      if (Math.hypot(x, y) < 175) continue;
      const r = 14 + rng() * 14;
      list.push({
        x,
        y,
        r,
        variant: Math.floor(rng() * 3),
        seed: rng() * 1000,
        height: 38 + rng() * 30,
        tone: rng()
      });
    }
    sim.cactusCache.set(key, list);
    return list;
  }

  function refreshCacti(sim) {
    if (!sim) return;
    const offX = sim.viewOffset.x / VIEW_SCALE;
    const offY = sim.viewOffset.y / VIEW_SCALE;
    const halfW = W / 2 / VIEW_SCALE;
    const halfH = H / 2 / VIEW_SCALE;
    const left = sim.camera.x - halfW - offX - 260;
    const right = sim.camera.x + halfW - offX + 260;
    const top = sim.camera.y - halfH - offY - 260;
    const bottom = sim.camera.y + halfH - offY + 260;
    const x0 = Math.floor(left / CACTUS_CELL);
    const x1 = Math.floor(right / CACTUS_CELL);
    const y0 = Math.floor(top / CACTUS_CELL);
    const y1 = Math.floor(bottom / CACTUS_CELL);
    const out = [];
    for (let cx = x0; cx <= x1; cx++) {
      for (let cy = y0; cy <= y1; cy++) {
        const list = getCellCacti(sim, cx, cy);
        for (let i = 0; i < list.length; i++) out.push(list[i]);
      }
    }
    sim.visibleCacti = out;
  }

  function resolveCacti(sim, entity, radius) {
    if (!sim || !sim.visibleCacti) return;
    for (let i = 0; i < sim.visibleCacti.length; i++) {
      const c = sim.visibleCacti[i];
      const dx = entity.x - c.x;
      const dy = entity.y - c.y;
      const rr = radius + c.r;
      const d2 = dx * dx + dy * dy;
      if (d2 < rr * rr) {
        const d = Math.sqrt(d2) || 0.001;
        const push = rr - d;
        entity.x += (dx / d) * push;
        entity.y += (dy / d) * push;
      }
    }
  }

  /* ---------------------------------------------------------
     Simulation creation
     --------------------------------------------------------- */
  function createSimulation(hero, isDemo) {
    const p = {
      x: 0,
      y: 0,
      r: 14,
      angle: 0,
      hp: hero.hp,
      maxHp: hero.hp,
      armor: hero.armor,
      maxArmor: hero.armor,
      shield: 0,
      shieldTimer: 0,
      speed: hero.speed,
      invuln: 0,
      hitFlash: 0,
      moveX: 0,
      moveY: 0,
      moving: 0,
      walkTime: 0,
      dustTimer: 0,
      weaponId: "pistol",
      prevWeaponId: "",
      weaponStates: {
        pistol: { ammo: WEAPONS.pistol.mag, reserve: WEAPONS.pistol.reserve }
      },
      fireCooldown: 0,
      reloadTimer: 0,
      reloadDuration: 0,
      scopeState: 0,
      scopeTimer: 0,
      boltTimer: 0,
      bloom: 0,
      skillLevels: [1, 1, 1],
      skillCooldowns: [0, 0],
      ultCharge: 0,
      ultFullAnnounced: false,
      focusTimer: 0,
      stormTimer: 0,
      fortressTimer: 0,
      fortressPulse: 0,
      backlashTimer: 0,
      blackShieldTimer: 0,
      repairing: false,
      repairTick: 0,
      droneTimer: 0,
      droneFireCd: 0,
      dronePhase: 0,
      droneX: 0,
      droneY: 0,
      laserTimer: 0,
      laserTick: 0,
      rollTimer: 0,
      rollVX: 0,
      rollVY: 0,
      dead: false,
      damageReduction: hero.damageReduction || 0,
      knockX: 0,
      knockY: 0,
      trackX: 0,
      trackY: 0
    };

    const sim = {
      demo: !!isDemo,
      hero,
      seed: isDemo ? 82417 : Math.floor(Math.random() * 2147483000),
      player: p,
      enemies: [],
      bullets: [],
      eBullets: [],
      projectiles: [],
      shrapnels: [],
      waves: [],
      pickups: [],
      particles: [],
      rings: [],
      floaters: [],
      flashes: [],
      zones: [],
      decoys: [],
      cores: [],
      annihBlasts: [],
      groundMarks: [],
      tracks: [],
      cactusCache: new Map(),
      visibleCacti: [],
      camera: { x: 0, y: 0, shake: 0, shakeX: 0, shakeY: 0 },
      viewOffset: { x: 0, y: 0 },
      nextId: 1,
      time: 0,
      hitmark: 0,
      flash: null,
      ambientTimer: 0,
      aiFire: false,
      demoInput: { x: 0, y: 0 },
      demoAim: null,
      demoSpawnTimer: 0,
      stats: { kills: 0, damageDealt: 0, cashEarned: 0, xpEarned: 0, shots: 0 },
      run: null
    };

    if (isDemo) {
      sim.viewOffset.x = W > 900 ? Math.min(W * 0.15, 250) : 0;
      sim.viewOffset.y = W > 900 ? -18 : 0;
    }
    p.trackX = p.x;
    p.trackY = p.y;
    return sim;
  }

  function addShake(sim, amount) {
    if (!settings.shake || !sim) return;
    sim.camera.shake = Math.min(22, sim.camera.shake + amount);
  }

  function addScreenFlash(sim, color, time) {
    sim.flash = { color, time, max: time };
  }

  /* ---------------------------------------------------------
     Run lifecycle
     --------------------------------------------------------- */
  function createRun(heroId) {
    const hero = getHero(heroId);
    const sim = createSimulation(hero, false);
    const r = {
      hero,
      sim,
      phase: "combat",
      paused: false,
      wave: 0,
      cash: 180,
      xp: 0,
      inventory: { frag: 0, molotov: 0, cryo: 0, decoy: 0 },
      owned: ["pistol"],
      armorUpgrades: 0,
      spawnRemaining: 0,
      waveTotal: 0,
      waveKilled: 0,
      spawnTimer: 0,
      spawnInterval: 0.7,
      maxAlive: 8,
      clearStarted: false,
      clearTimer: 0,
      prepTime: 0,
      deathTimer: 0,
      prepLastTick: 0
    };
    sim.run = r;
    return r;
  }

  function applySaveSnapshot(r, snap) {
    const p = r.sim.player;
    r.wave = Math.max(1, Math.floor(Number(snap.wave) || 1));
    r.cash = Math.max(0, Math.floor(Number(snap.cash) || 0));
    r.xp = Math.max(0, Math.floor(Number(snap.xp) || 0));
    for (const id of Object.keys(r.inventory)) {
      const stored = snap.inventory && Number(snap.inventory[id]);
      r.inventory[id] = Number.isFinite(stored) ? Math.max(0, Math.min(ITEMS[id].max, Math.floor(stored))) : 0;
    }
    const owned = Array.isArray(snap.owned)
      ? snap.owned.filter((id) => WEAPONS[id] && WEAPON_ORDER.includes(id))
      : [];
    if (!owned.includes("pistol")) owned.unshift("pistol");
    r.owned = owned.slice();
    p.weaponStates = {};
    for (const id of r.owned) {
      const w = WEAPONS[id];
      p.weaponStates[id] = { ammo: w.mag, reserve: w.reserve };
    }
    if (WEAPONS[snap.weapon] && r.owned.includes(snap.weapon)) p.weaponId = snap.weapon;
    r.armorUpgrades = Math.max(0, Math.min(3, Math.floor(Number(snap.armorUpgrades) || 0)));
    p.maxArmor = r.hero.armor + r.armorUpgrades * 25;
    p.armor = clamp(Number(snap.armor) || 0, 0, p.maxArmor);
    p.hp = clamp(Number(snap.hp) || r.hero.hp, 1, p.maxHp);
    if (Array.isArray(snap.skillLevels)) {
      p.skillLevels = p.skillLevels.map((level, i) => {
        const stored = Math.floor(Number(snap.skillLevels[i]));
        return Number.isFinite(stored) ? clamp(stored, 1, 5) : level;
      });
    }
    if (snap.stats && typeof snap.stats === "object") {
      for (const key of Object.keys(r.sim.stats)) {
        const stored = Math.floor(Number(snap.stats[key]));
        if (Number.isFinite(stored)) r.sim.stats[key] = Math.max(0, stored);
      }
    }
    if (Number.isFinite(Number(snap.seed))) r.sim.seed = Math.floor(Number(snap.seed));
  }

  function startRun(heroId, snapshot) {
    run = createRun(heroId);
    if (snapshot) applySaveSnapshot(run, snapshot);
    App.view = "run";
    el.menuScreen.classList.add("hidden");
    el.heroScreen.classList.add("hidden");
    el.gameOverScreen.classList.add("hidden");
    el.pauseScreen.classList.add("hidden");
    el.prepOverlay.classList.add("hidden");
    el.hud.classList.remove("hidden");
    el.hud.setAttribute("aria-hidden", "false");
    buildRunHud(run);
    updateHud(true);
    document.body.classList.add("in-combat");
    run.sim.player.invuln = 2;
    startWave(run, run.wave || 1);
    updateMenuBest();
    showToast("行动开始 · 击杀感染者获取补给", "gold");
  }

  function startWave(r, waveNumber) {
    r.wave = waveNumber;
    r.phase = "combat";
    r.paused = false;
    r.clearStarted = false;
    r.clearTimer = 0;
    r.spawnTimer = 0.6;
    r.spawnInterval = Math.max(0.31, 0.95 - waveNumber * 0.034);
    r.maxAlive = Math.min(34, 7 + waveNumber * 2);
    r.waveKilled = 0;
    r.prepTime = 0;
    r.sim.phase = "combat";
    r.sim.enemies = [];
    r.sim.eBullets = [];
    r.sim.projectiles = [];
    r.sim.shrapnels = [];
    r.sim.waves = [];
    r.sim.zones = [];
    r.sim.decoys = [];
    r.sim.cores = [];
    r.sim.annihBlasts = [];
    r.sim.pickups = [];
    r.sim.clearTimer = 0;

    const total = Math.floor(6 + waveNumber * 5 + waveNumber * waveNumber * 0.45);
    const bossWave = waveNumber % 5 === 0;
    r.waveTotal = total + (bossWave ? 1 : 0);
    r.spawnRemaining = r.waveTotal;
    r.sim.wave = waveNumber;

    const p = r.sim.player;
    p.invuln = Math.max(p.invuln, 1.65);
    p.skillCooldowns[0] = 0;
    p.skillCooldowns[1] = 0;
    p.backlashTimer = 0;
    p.blackShieldTimer = 0;
    p.repairing = false;
    p.droneTimer = 0;
    p.laserTimer = 0;
    cancelScope(p);
    p.boltTimer = 0;

    el.hudPrep.classList.add("hidden");
    el.prepOverlay.classList.add("hidden");
    document.body.classList.add("in-combat");
    mouse.down = false;
    resetTouchInput();

    Sound.setMusic(bossWave ? "boss" : "combat");
    if (bossWave) {
      spawnEnemy(r.sim, "boss");
      r.spawnRemaining--;
      r.spawnTimer = 1.8;
      showBanner(`WAVE ${pad2(waveNumber)}`, "高危感染体接近", "沙暴屠夫已经进入战区", true);
      addFeed("检测到 <b>沙暴屠夫</b> 信号", true);
      Sound.bossRoar();
    } else {
      showBanner(`WAVE ${pad2(waveNumber)}`, "尸潮来袭", "肃清所有感染者", false);
      addFeed(`第 <b>${waveNumber}</b> 波尸潮来袭`);
    }

    Sound.wave();
    updateHud(true);
  }

  function startNextWave() {
    if (!run || run.phase !== "prep") return;
    Sound.click();
    run.phase = "combat";
    run.prepTime = 0;
    el.prepOverlay.classList.add("hidden");
    document.body.classList.add("in-combat");
    startWave(run, run.wave + 1);
  }

  function enterPrep() {
    if (!run || run.phase !== "combat") return;
    const r = run;
    r.phase = "prep";
    r.prepTime = 45;
    r.prepLastTick = 45;
    r.clearStarted = false;
    r.clearTimer = 0;
    r.sim.phase = "prep";
    r.sim.projectiles = [];
    r.sim.shrapnels = [];
    r.sim.eBullets = [];
    r.sim.waves = [];
    r.sim.zones = [];
    r.sim.decoys = [];
    r.sim.cores = [];
    r.sim.annihBlasts = [];
    r.sim.player.stormTimer = 0;
    r.sim.player.fortressTimer = 0;
    r.sim.player.focusTimer = 0;
    r.sim.player.backlashTimer = 0;
    r.sim.player.blackShieldTimer = 0;
    r.sim.player.repairing = false;
    r.sim.player.droneTimer = 0;
    r.sim.player.laserTimer = 0;
    refillAmmo(r.sim);
    vacuumPickups(r.sim);
    mouse.down = false;
    resetTouchInput();
    keys.clear();
    document.body.classList.remove("in-combat");
    el.prepOverlay.classList.remove("hidden");
    el.hudPrep.classList.remove("hidden");
    buildShop();
    updateShopMeta();
    updatePrepTimerUI();
    showBanner(`WAVE ${pad2(r.wave)}`, "区域肃清", "进入 45 秒军备整备", false);
    Sound.setMusic("prep");
    Sound.ready();
  }

  function refillAmmo(sim) {
    const p = sim.player;
    p.reloadTimer = 0;
    p.boltTimer = 0;
    cancelScope(p);
    for (const id of Object.keys(p.weaponStates)) {
      const w = WEAPONS[id];
      if (!w || isUltWeaponId(id)) continue;
      p.weaponStates[id].ammo = w.mag;
      p.weaponStates[id].reserve = w.reserve;
    }
    refreshWeaponSlots();
  }

  function updatePrep(dt) {
    if (!run || run.phase !== "prep" || App.hidden) return;
    run.prepTime = Math.max(0, run.prepTime - dt);
    updatePrepTimerUI();
    const sec = Math.ceil(run.prepTime);
    if (sec !== run.prepLastTick) {
      run.prepLastTick = sec;
      if (sec <= 5 && sec > 0) Sound.click();
    }
    if (run.prepTime <= 0) startNextWave();
  }

  function pauseRun() {
    if (!run || run.phase !== "combat" || run.paused || App.view !== "run") return;
    run.paused = true;
    mouse.down = false;
    resetTouchInput();
    keys.clear();
    document.body.classList.remove("in-combat");
    el.pauseWave.textContent = pad2(run.wave);
    el.pauseKills.textContent = fmtNum(run.sim.stats.kills);
    el.pauseCash.textContent = `$${fmtNum(run.cash)}`;
    el.pauseScreen.classList.remove("hidden");
    Sound.setMusic(null);
    Sound.click();
  }

  function resumeRun() {
    if (!run || !run.paused) return;
    run.paused = false;
    el.pauseScreen.classList.add("hidden");
    mouse.down = false;
    resetTouchInput();
    if (run.phase === "combat") {
      document.body.classList.add("in-combat");
      Sound.setMusic(run.wave % 5 === 0 ? "boss" : "combat");
    }
    Sound.click();
  }

  /* ---------------------------------------------------------
     Save export
     --------------------------------------------------------- */
  function buildSaveSnapshot() {
    const p = run.sim.player;
    return {
      v: SAVE_VERSION,
      savedAt: new Date().toISOString(),
      hero: run.hero.id,
      wave: run.wave,
      cash: run.cash,
      xp: run.xp,
      inventory: { ...run.inventory },
      owned: run.owned.slice(),
      armorUpgrades: run.armorUpgrades,
      weapon: isUltWeaponId(p.weaponId) ? p.prevWeaponId || "pistol" : p.weaponId,
      hp: Math.round(p.hp),
      armor: Math.round(p.armor),
      skillLevels: p.skillLevels.slice(),
      stats: { ...run.sim.stats },
      seed: run.sim.seed
    };
  }

  function saveChecksum(text) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  }

  function encodeSaveCode(snapshot) {
    const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const payload = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return `ZT1-${payload}-${saveChecksum(payload)}`;
  }

  async function copySaveCode() {
    if (!run || !run.paused) return;
    const code = encodeSaveCode(buildSaveSnapshot());
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(code);
        ok = true;
      } catch (err) {
        ok = false;
      }
    }
    if (!ok) {
      const area = document.createElement("textarea");
      area.value = code;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      area.remove();
    }
    if (ok) showToast("存档码已复制到剪贴板", "success");
    else window.prompt("自动复制失败，请手动复制存档码：", code);
  }

  function downloadSaveFile() {
    if (!run || !run.paused) return;
    const snapshot = buildSaveSnapshot();
    const code = encodeSaveCode(snapshot);
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
    const content = [
      "逃脱尸潮：战术行动 · 行动存档",
      "==================================",
      `存档版本: ${SAVE_VERSION}`,
      `保存时间: ${now.toLocaleString("zh-CN", { hour12: false })}`,
      `干员: ${run.hero.name}（${run.hero.codename}）`,
      `波次: ${snapshot.wave}`,
      `战地资金: $${snapshot.cash}`,
      `累计击杀: ${snapshot.stats.kills}`,
      "",
      "存档码（请完整复制以下单行文本）:",
      code,
      ""
    ].join("\r\n");
    const blob = new Blob(["\ufeff" + content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `zombie-tide-save-w${pad(snapshot.wave)}-${stamp}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("存档文件已开始下载", "success");
  }

  function parseSaveCode(raw) {
    const match = /ZT1-([A-Za-z0-9_-]+)-([0-9a-f]{8})/.exec(String(raw || ""));
    if (!match) return { error: "未找到有效的存档码" };
    if (saveChecksum(match[1]) !== match[2]) return { error: "存档码校验失败，请确认已完整复制" };
    let snapshot;
    try {
      const bin = atob(match[1].replace(/-/g, "+").replace(/_/g, "/"));
      snapshot = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    } catch (err) {
      return { error: "存档码内容损坏，无法解析" };
    }
    if (!snapshot || typeof snapshot !== "object") return { error: "存档码内容无效" };
    if (snapshot.v !== SAVE_VERSION) return { error: `存档版本不匹配（当前版本 ${SAVE_VERSION}）` };
    if (!HEROES.some((h) => h.id === snapshot.hero)) return { error: "存档中的干员信息无效" };
    const wave = Math.floor(Number(snapshot.wave));
    if (!Number.isFinite(wave) || wave < 1) return { error: "存档波次数据无效" };
    snapshot.wave = wave;
    return { snapshot };
  }

  function loadSaveFromText(text) {
    if (App.transitioning) return;
    const result = parseSaveCode(text);
    if (result.error) {
      showToast(result.error, "error");
      Sound.error();
      return;
    }
    const snapshot = result.snapshot;
    if (App.modal) closeModal();
    App.selectedHero = snapshot.hero;
    Sound.init();
    screenTransition(() => {
      startRun(snapshot.hero, snapshot);
      showToast(`存档已载入 · WAVE ${pad2(snapshot.wave)}`, "gold");
    });
  }

  function killPlayer() {
    if (!run || run.phase !== "combat") return;
    const p = run.sim.player;
    p.dead = true;
    p.hp = 0;
    p.repairing = false;
    p.droneTimer = 0;
    p.laserTimer = 0;
    cancelScope(p);
    disposeUltWeapon(run.sim, true);
    run.sim.cores = [];
    run.sim.annihBlasts = [];
    run.sim.shrapnels = [];
    run.phase = "dying";
    run.deathTimer = 1.15;
    mouse.down = false;
    resetTouchInput();
    document.body.classList.remove("in-combat");
    addShake(run.sim, 18);
    addScreenFlash(run.sim, "rgba(152, 28, 19, 0.35)", 0.7);
    Sound.setMusic(null);
    Sound.death();
    addFeed("干员生命信号消失", true);
  }

  function showGameOver() {
    if (!run || run.phase === "dead") return;
    run.phase = "dead";
    el.hud.classList.add("hidden");
    el.gameOverScreen.classList.remove("hidden");
    document.body.classList.remove("in-combat");

    const stats = run.sim.stats;
    el.finalWave.textContent = pad2(run.wave);
    el.finalKills.textContent = fmtNum(stats.kills);
    el.finalDamage.textContent = fmtNum(stats.damageDealt);
    el.finalCash.textContent = `$${fmtNum(stats.cashEarned)}`;

    const quotes = [
      "沙海吞没了最后一道火光。",
      "这一次，尸潮比你多撑了一秒。",
      "信号中断，但你的战绩会留在战术档案里。",
      "沙漠从不记住失败者，只记住下一波尸潮。"
    ];
    el.gameoverQuote.textContent = quotes[run.wave % quotes.length];

    const isRecord = run.wave > best.wave;
    el.newRecord.classList.toggle("hidden", !isRecord);
    if (isRecord) {
      best.wave = run.wave;
      best.kills = stats.kills;
      saveJSON(BEST_KEY, best);
      updateMenuBest();
    }
    Sound.click();
  }

  function returnToMenu() {
    run = null;
    App.view = "menu";
    el.hud.classList.add("hidden");
    el.hud.setAttribute("aria-hidden", "true");
    el.prepOverlay.classList.add("hidden");
    el.pauseScreen.classList.add("hidden");
    el.gameOverScreen.classList.add("hidden");
    el.heroScreen.classList.add("hidden");
    el.menuScreen.classList.remove("hidden");
    document.body.classList.remove("in-combat");
    mouse.down = false;
    resetTouchInput();
    keys.clear();
    updateMenuBest();
    Sound.setMusic("menu");
    Sound.click();
  }

  /* ---------------------------------------------------------
     Wave spawning
     --------------------------------------------------------- */
  function pickZombieType(wave) {
    const weights = [
      ["walker", 100],
      ["runner", wave >= 2 ? 32 + wave * 2 : 0],
      ["spitter", wave >= 4 ? 16 + wave * 1.2 : 0],
      ["brute", wave >= 5 ? 10 + wave * 1.4 : 0]
    ];
    const total = weights.reduce((n, w) => n + w[1], 0);
    let roll = Math.random() * total;
    for (const w of weights) {
      roll -= w[1];
      if (roll <= 0) return w[0];
    }
    return "walker";
  }

  function findSpawnPoint(sim, minDist, maxDist) {
    const p = sim.player;
    for (let i = 0; i < 12; i++) {
      const a = rand(0, TAU);
      const d = rand(minDist, maxDist);
      const x = p.x + Math.cos(a) * d;
      const y = p.y + Math.sin(a) * d;
      let blocked = false;
      for (const c of sim.visibleCacti) {
        if ((x - c.x) ** 2 + (y - c.y) ** 2 < (c.r + 26) ** 2) {
          blocked = true;
          break;
        }
      }
      if (!blocked) return { x, y };
    }
    const a = rand(0, TAU);
    return { x: p.x + Math.cos(a) * maxDist, y: p.y + Math.sin(a) * maxDist };
  }

  function spawnEnemy(sim, typeId, opts = {}) {
    const def = ZOMBIES[typeId] || ZOMBIES.walker;
    const wave = sim.run ? sim.run.wave : (sim.demo ? 6 : 1);
    const point = findSpawnPoint(
      sim,
      (opts.demo ? 330 : 620) * VIEW_SCALE,
      (opts.demo ? 680 : 920) * VIEW_SCALE
    );
    const hpScale = opts.demo ? 0.62 : 1 + (wave - 1) * 0.155;
    const dmgScale = opts.demo ? 0.5 : 1 + (wave - 1) * 0.065;
    const speedScale = opts.demo ? 0.9 : 1 + Math.min(0.32, wave * 0.013);
    const e = {
      id: sim.nextId++,
      type: typeId,
      def,
      x: point.x,
      y: point.y,
      r: def.radius,
      hp: def.hp * hpScale,
      maxHp: def.hp * hpScale,
      speed: def.speed * speedScale,
      damage: def.damage * dmgScale,
      xp: def.xp,
      angle: 0,
      walkTime: rand(0, 10),
      attackCd: rand(0.35, 1.1),
      lunge: 0,
      flash: 0,
      dead: false,
      frozen: 0,
      stunTimer: 0,
      slowTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      burnTick: 0,
      knockT: 0,
      knockVX: 0,
      knockVY: 0,
      spitCd: rand(1.2, 2.5),
      slamCd: rand(3.2, 5.2),
      slamWindup: 0,
      boss: !!def.boss
    };
    sim.enemies.push(e);
    for (let i = 0; i < 8; i++) {
      addParticle(sim, {
        x: e.x + rand(-12, 12),
        y: e.y + rand(-12, 12),
        vx: rand(-35, 35),
        vy: rand(-35, 35),
        life: rand(0.3, 0.6),
        size: rand(2, 5),
        color: "rgba(151, 119, 71, 0.55)",
        type: "dust"
      });
    }
    addRing(sim, e.x, e.y, "rgba(164, 104, 55, 0.3)", 34, 0.35, 1);
    return e;
  }

  function updateWaveSpawning(sim, dt) {
    const r = sim.run;
    if (!r || r.phase !== "combat" || r.clearStarted || r.spawnRemaining <= 0) return;
    r.spawnTimer -= dt;
    if (r.spawnTimer <= 0 && sim.enemies.length < r.maxAlive) {
      spawnEnemy(sim, pickZombieType(r.wave));
      r.spawnRemaining--;
      r.spawnTimer = r.spawnInterval * rand(0.72, 1.28);
    }
  }

  function checkWaveState(r, dt) {
    if (!r || r.phase !== "combat") return;
    if (!r.clearStarted && r.spawnRemaining <= 0 && r.sim.enemies.length === 0) {
      r.clearStarted = true;
      r.clearTimer = 1.65;
      r.sim.phase = "cleared";
      vacuumPickups(r.sim);
      showBanner(`WAVE ${pad2(r.wave)}`, "区域肃清", "回收战场补给", false);
      addFeed(`第 <b>${r.wave}</b> 波已肃清`);
      Sound.ready();
    }
    if (r.clearStarted) {
      r.clearTimer -= dt;
      if (r.clearTimer <= 0) enterPrep();
    }
  }

  /* ---------------------------------------------------------
     Damage, drops, pickups
     --------------------------------------------------------- */
  function damagePlayer(sim, amount, source) {
    const p = sim.player;
    if (p.dead) return;
    if (!sim.demo && settings.devHp) return;
    if (p.blackShieldTimer > 0) {
      const a = source && source.x !== undefined ? Math.atan2(source.y - p.y, source.x - p.x) : rand(0, TAU);
      addRing(sim, p.x + Math.cos(a) * BLACK_SHIELD_R, p.y + Math.sin(a) * BLACK_SHIELD_R, "rgba(167, 139, 250, 0.55)", 26, 0.28, 2);
      for (let i = 0; i < 6; i++) {
        addParticle(sim, {
          x: p.x + Math.cos(a) * BLACK_SHIELD_R + rand(-6, 6),
          y: p.y + Math.sin(a) * BLACK_SHIELD_R + rand(-6, 6),
          vx: Math.cos(a) * rand(-120, -30) + rand(-40, 40),
          vy: Math.sin(a) * rand(-120, -30) + rand(-40, 40),
          life: rand(0.2, 0.45),
          size: rand(1, 3),
          color: "rgba(196, 168, 255, 0.85)",
          type: "spark"
        });
      }
      return;
    }
    if (p.invuln > 0) return;
    if (sim.demo) {
      addParticle(sim, { x: p.x, y: p.y, vx: rand(-40, 40), vy: rand(-40, 40), life: 0.3, size: 3, color: "rgba(200, 110, 70, 0.4)", type: "dust" });
      return;
    }

    let dmg = amount * (1 - (p.damageReduction || 0));
    if (p.fortressTimer > 0) dmg *= 0.2;
    const received = dmg;

    if (p.shield > 0) {
      const absorbed = Math.min(p.shield, dmg);
      p.shield -= absorbed;
      dmg -= absorbed;
      if (p.shield <= 0) {
        p.shield = 0;
        addRing(sim, p.x, p.y, "rgba(255, 216, 130, 0.5)", 54, 0.3, 2);
      }
    }

    if (dmg > 0 && p.armor > 0) {
      const absorbed = Math.min(p.armor, dmg * 0.68);
      if (!(settings.devArmor && !sim.demo)) p.armor -= absorbed;
      dmg -= absorbed;
    }
    if (dmg > 0) p.hp -= dmg;
    p.hp = Math.max(0, p.hp);
    p.invuln = 0.38;
    p.hitFlash = 0.25;
    sim.flash = null;
    addShake(sim, 5.5);

    for (let i = 0; i < 8; i++) {
      addParticle(sim, {
        x: p.x,
        y: p.y,
        vx: rand(-90, 90),
        vy: rand(-90, 90),
        life: rand(0.22, 0.5),
        size: rand(1.2, 3.4),
        color: i < 5 ? "rgba(132, 35, 26, 0.75)" : "rgba(222, 154, 107, 0.6)",
        type: "blood"
      });
    }
    el.damageFlash.classList.add("hit");
    clearTimeout(damageFlashTimer);
    damageFlashTimer = setTimeout(() => el.damageFlash.classList.remove("hit"), 95);
    Sound.hurt();

    if (p.backlashTimer > 0 && source && !source.dead) {
      damageEnemy(sim, source, received * 1.2, { color: "#cbb4ff" });
      addRing(sim, source.x, source.y, "rgba(167, 139, 250, 0.55)", Math.max(30, source.r * 2), 0.32, 2);
      for (let i = 0; i < 8; i++) {
        addParticle(sim, {
          x: source.x + rand(-8, 8),
          y: source.y + rand(-8, 8),
          vx: rand(-120, 120),
          vy: rand(-120, 120),
          life: rand(0.2, 0.5),
          size: rand(1.5, 4),
          color: "rgba(190, 158, 255, 0.85)",
          type: "spark"
        });
      }
    }

    if (p.hp <= 0) killPlayer();
  }

  function damageEnemy(sim, e, amount, opts = {}) {
    if (!e || e.dead) return;
    let mult = 1;
    if (e.frozen > 0) mult *= 1.25;
    if (opts.mult) mult *= opts.mult;
    const dmg = Math.max(1, Math.round(amount * mult));
    e.hp -= dmg;
    e.flash = 0.09;
    sim.stats.damageDealt += dmg;
    sim.hitmark = 0.08;

    if (!opts.noText && settings.damage) {
      addFloater(
        sim,
        e.x + rand(-6, 6),
        e.y - e.r - 5,
        String(dmg),
        e.frozen > 0 ? "#a9fff3" : opts.color || "#ffd18a",
        e.boss ? 16 : 12
      );
    }

    if (!opts.silent) {
      for (let i = 0; i < (e.boss ? 7 : 4); i++) {
        addParticle(sim, {
          x: e.x + rand(-4, 4),
          y: e.y + rand(-4, 4),
          vx: rand(-100, 100),
          vy: rand(-100, 100),
          life: rand(0.18, 0.42),
          size: rand(1, 3.2),
          color: e.def.id === "spitter" ? "rgba(152, 190, 74, 0.8)" : "rgba(116, 61, 37, 0.8)",
          type: "blood"
        });
      }
    }

    if (opts.knock) {
      const a = opts.knockAngle !== undefined ? opts.knockAngle : Math.atan2(e.y - sim.player.y, e.x - sim.player.x);
      e.x += Math.cos(a) * opts.knock * (e.boss ? 0.2 : 1);
      e.y += Math.sin(a) * opts.knock * (e.boss ? 0.2 : 1);
      resolveCacti(sim, e, e.r);
    }

    if (e.hp <= 0) killEnemy(sim, e, opts);
  }

  function killEnemy(sim, e, opts = {}) {
    if (e.dead) return;
    e.dead = true;
    sim.stats.kills++;
    e.flash = 0;

    const p = sim.player;
    const hero = sim.hero;
    if (sim.run && !opts.noUltCharge) {
      const gain = e.boss ? 8 : e.def.id === "brute" ? 2 : 1;
      const cost = ultCostFor(hero, p.skillLevels[2]);
      const wasFull = p.ultCharge >= cost;
      p.ultCharge = Math.min(cost, p.ultCharge + gain);
      if (!wasFull && p.ultCharge >= cost && !p.ultFullAnnounced) {
        p.ultFullAnnounced = true;
        addFeed("<b>终极技能已充能完毕</b> · 按 Q 释放", false);
        showToast("终极技能充能完毕 · 按 Q 释放", "gold");
        Sound.ready();
      }
    }

    spawnDrops(sim, e);

    for (let i = 0; i < (e.boss ? 36 : e.def.id === "brute" ? 18 : 10); i++) {
      addParticle(sim, {
        x: e.x + rand(-e.r * 0.5, e.r * 0.5),
        y: e.y + rand(-e.r * 0.5, e.r * 0.5),
        vx: rand(-180, 180),
        vy: rand(-180, 180),
        life: rand(0.3, 0.8),
        size: rand(1.2, 4.4),
        color: i % 4 === 0 ? "rgba(212, 154, 98, 0.6)" : "rgba(105, 43, 31, 0.8)",
        type: "blood"
      });
    }

    sim.groundMarks.push({
      x: e.x,
      y: e.y,
      r: e.r * rand(0.9, 1.35),
      color: e.boss ? "rgba(83, 30, 20, 0.48)" : "rgba(93, 46, 28, 0.34)",
      age: 0,
      life: 32
    });
    if (sim.groundMarks.length > 90) sim.groundMarks.shift();

    addRing(sim, e.x, e.y, "rgba(120, 73, 43, 0.35)", e.r * 2.2, 0.4, 1);
    Sound.kill(e.boss ? "boss" : e.def && e.def.id === "brute" ? "brute" : "normal");
    addShake(sim, e.boss ? 8 : 1.2);

    if (e.boss) {
      addFeed("<b>沙暴屠夫</b> 已被消灭", false);
      showToast("高危感染体已消灭", "success");
      Sound.ready();
    }
  }

  function spawnDrops(sim, e) {
    const demo = sim.demo;
    const wave = sim.run ? sim.run.wave : 5;
    const drop = (type, value, count) => {
      for (let i = 0; i < count; i++) {
        const a = rand(0, TAU);
        const spd = rand(24, 95);
        sim.pickups.push({
          type,
          value,
          x: e.x + rand(-e.r * 0.35, e.r * 0.35),
          y: e.y + rand(-e.r * 0.35, e.r * 0.35),
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          age: 0,
          life: demo ? 5 : 40,
          phase: rand(0, TAU),
          dead: false
        });
      }
    };

    const xpValue = Math.max(2, Math.round(e.xp * (1 + wave * 0.055)));
    drop("xp", xpValue, e.boss ? 8 : 1);
    if (Math.random() < 0.5 || e.boss) drop("cash", Math.round(9 + wave * 2.2 + rand(0, 9)), e.boss ? 7 : 1);
    if (Math.random() < 0.25 || e.boss) drop("crystal", Math.round(13 + wave * 0.75), e.boss ? 5 : 1);

    if (e.boss) {
      drop("cash", 140 + wave * 18, 1);
      drop("crystal", 55, 1);
    }
  }

  function collectPickup(sim, drop) {
    if (drop.dead) return;
    drop.dead = true;
    if (!sim.run || sim.demo) {
      addParticle(sim, { x: drop.x, y: drop.y, vx: 0, vy: -20, life: 0.25, size: 4, color: "rgba(255, 230, 175, 0.6)", type: "spark" });
      return;
    }
    const r = sim.run;
    const p = sim.player;
    if (drop.type === "xp") {
      r.xp += drop.value;
      sim.stats.xpEarned += drop.value;
      addFloater(sim, p.x, p.y - 28, `+${drop.value} XP`, "#7ef0dc", 11);
    } else if (drop.type === "cash") {
      r.cash += drop.value;
      sim.stats.cashEarned += drop.value;
      addFloater(sim, p.x, p.y - 28, `+$${drop.value}`, "#ffd176", 12);
    } else {
      const missing = p.maxArmor - p.armor;
      if (missing > 0) {
        const repair = Math.min(missing, drop.value);
        p.armor += repair;
        addFloater(sim, p.x, p.y - 28, `+${Math.round(repair)} 护甲`, "#9cf2e6", 11);
      } else {
        r.cash += 12;
        sim.stats.cashEarned += 12;
        addFloater(sim, p.x, p.y - 28, "+$12", "#ffd176", 10);
      }
    }
    Sound.pickup(drop.type);
    for (let i = 0; i < 5; i++) {
      addParticle(sim, {
        x: drop.x,
        y: drop.y,
        vx: rand(-60, 60),
        vy: rand(-60, 60),
        life: rand(0.2, 0.45),
        size: rand(1, 3),
        color: drop.type === "cash" ? "rgba(255, 207, 105, 0.7)" : drop.type === "crystal" ? "rgba(126, 240, 220, 0.7)" : "rgba(157, 235, 167, 0.6)",
        type: "spark"
      });
    }
  }

  function vacuumPickups(sim) {
    if (!sim) return;
    for (const d of sim.pickups) collectPickup(sim, d);
    sim.pickups = [];
  }

  /* ---------------------------------------------------------
     Particles and feedback
     --------------------------------------------------------- */
  function addParticle(sim, p) {
    if (!sim || !settings.particles) return;
    const cap = currentQuality().particleCap;
    if (sim.particles.length > cap) sim.particles.shift();
    sim.particles.push({
      x: p.x,
      y: p.y,
      vx: p.vx || 0,
      vy: p.vy || 0,
      life: p.life || 0.5,
      maxLife: p.life || 0.5,
      size: p.size || 3,
      color: p.color || "#fff",
      type: p.type || "dust",
      gravity: p.gravity || 0,
      drag: p.drag === undefined ? 0.92 : p.drag,
      rotation: p.rotation || 0,
      spin: p.spin || 0,
      grow: p.grow || 0
    });
  }

  function addRing(sim, x, y, color, radius, life, width = 2) {
    if (!sim || !settings.particles) return;
    sim.rings.push({ x, y, color, radius, life, maxLife: life, width });
  }

  function addFloater(sim, x, y, text, color, size) {
    if (!sim) return;
    sim.floaters.push({
      x,
      y,
      text,
      color: color || "#ffe0a3",
      size: size || 12,
      life: 0.85,
      maxLife: 0.85,
      vy: -38,
      vx: rand(-6, 6)
    });
  }

  function addMuzzleFlash(sim, x, y, angle, size) {
    sim.flashes.push({ x, y, angle, life: 0.055, maxLife: 0.055, size: size || 1 });
  }

  function updateVisuals(sim, dt) {
    if (!sim) return;

    for (let i = sim.particles.length - 1; i >= 0; i--) {
      const p = sim.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        sim.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      const drag = Math.pow(p.drag, dt * 60);
      p.vx *= drag;
      p.vy *= drag;
      p.rotation += p.spin * dt;
      p.size += p.grow * dt;
    }

    for (let i = sim.rings.length - 1; i >= 0; i--) {
      const r = sim.rings[i];
      r.life -= dt;
      if (r.life <= 0) sim.rings.splice(i, 1);
    }

    for (let i = sim.floaters.length - 1; i >= 0; i--) {
      const f = sim.floaters[i];
      f.life -= dt;
      f.y += f.vy * dt;
      f.x += f.vx * dt;
      f.vy *= Math.pow(0.93, dt * 60);
      if (f.life <= 0) sim.floaters.splice(i, 1);
    }

    for (let i = sim.flashes.length - 1; i >= 0; i--) {
      sim.flashes[i].life -= dt;
      if (sim.flashes[i].life <= 0) sim.flashes.splice(i, 1);
    }

    for (let i = sim.groundMarks.length - 1; i >= 0; i--) {
      sim.groundMarks[i].age += dt;
      if (sim.groundMarks[i].age >= sim.groundMarks[i].life) sim.groundMarks.splice(i, 1);
    }

    for (let i = sim.tracks.length - 1; i >= 0; i--) {
      sim.tracks[i].life -= dt;
      if (sim.tracks[i].life <= 0) sim.tracks.splice(i, 1);
    }

    if (sim.flash) {
      sim.flash.time -= dt;
      if (sim.flash.time <= 0) sim.flash = null;
    }

    sim.hitmark = Math.max(0, sim.hitmark - dt);

    if (settings.particles && !sim.demo) {
      sim.ambientTimer -= dt;
      if (sim.ambientTimer <= 0) {
        const ambient = currentQuality().ambient;
        sim.ambientTimer = rand(ambient[0], ambient[1]);
        const offX = (W / 2 - sim.viewOffset.x) / VIEW_SCALE;
        const offY = (H / 2 - sim.viewOffset.y) / VIEW_SCALE;
        addParticle(sim, {
          x: sim.camera.x - offX + rand(-W * 0.1, W * 1.1) / VIEW_SCALE,
          y: sim.camera.y - offY + rand(-H * 0.1, H * 1.1) / VIEW_SCALE,
          vx: rand(10, 35),
          vy: rand(-5, 10),
          life: rand(2.2, 4.2),
          size: rand(0.7, 2.1),
          color: "rgba(226, 193, 134, 0.25)",
          type: "dust",
          drag: 0.995
        });
      }
    }

    updateCamera(sim, dt);
  }

  function updateCamera(sim, dt) {
    if (!sim) return;
    const p = sim.player;
    const targetX = p.x;
    const targetY = p.y;
    const k = 1 - Math.exp(-dt * 5.8);
    sim.camera.x += (targetX - sim.camera.x) * k;
    sim.camera.y += (targetY - sim.camera.y) * k;

    if (sim.camera.shake > 0.03) {
      const s = sim.camera.shake;
      sim.camera.shakeX = rand(-s, s);
      sim.camera.shakeY = rand(-s, s);
      sim.camera.shake *= Math.exp(-dt * 8.5);
    } else {
      sim.camera.shake = 0;
      sim.camera.shakeX = 0;
      sim.camera.shakeY = 0;
    }
  }

  /* ---------------------------------------------------------
     Player weapons
     --------------------------------------------------------- */
  function currentWeapon() {
    const p = run ? run.sim.player : demo ? demo.player : null;
    return p ? WEAPONS[p.weaponId] : WEAPONS.pistol;
  }

  function cancelScope(p) {
    p.scopeState = 0;
    p.scopeTimer = 0;
  }

  function toggleScope(sim) {
    if (!sim || sim.demo) return;
    const p = sim.player;
    if (!p || p.dead) return;
    if (!run || run.phase !== "combat" || run.paused || App.modal || App.view !== "run" || App.transitioning) return;
    if (p.weaponId !== AWP_ID) return;
    if (p.reloadTimer > 0 || p.repairing || p.laserTimer > 0) return;
    if (p.scopeState === 0) {
      p.scopeState = 1;
      p.scopeTimer = 0;
      Sound.scopeIn();
    } else {
      cancelScope(p);
      Sound.scopeOut();
    }
    updateTouchHud();
  }

  function startReload(sim) {
    const p = sim.player;
    if (p.reloadTimer > 0 || p.stormTimer > 0 || p.repairing || p.laserTimer > 0) return;
    if (isUltWeaponId(p.weaponId)) return;
    const w = WEAPONS[p.weaponId];
    const ws = p.weaponStates[p.weaponId];
    if (!ws || ws.ammo >= w.mag || ws.reserve <= 0) return;
    if (p.weaponId === AWP_ID) cancelScope(p);
    p.reloadDuration = Math.max(0.55, w.reload * sim.hero.reloadMult);
    p.reloadTimer = p.reloadDuration;
    Sound.reload(p.weaponId);
  }

  function finishReload(sim) {
    const p = sim.player;
    const w = WEAPONS[p.weaponId];
    const ws = p.weaponStates[p.weaponId];
    if (!ws) return;
    const need = w.mag - ws.ammo;
    const take = Math.min(need, ws.reserve);
    ws.ammo += take;
    ws.reserve -= take;
  }

  function disposeUltWeapon(sim, silent) {
    const p = sim.player;
    const removed = [];
    for (const id of [ANNIH_GUN_ID, HELLFIRE_GUN_ID]) {
      if (p.weaponStates[id]) {
        delete p.weaponStates[id];
        removed.push(id);
      }
    }
    if (!removed.length) return;
    const activeRemoved = removed.find((id) => id === p.weaponId) || null;
    const fallback = p.prevWeaponId && WEAPON_ORDER.includes(p.prevWeaponId) && p.weaponStates[p.prevWeaponId]
      ? p.prevWeaponId
      : WEAPON_ORDER.find((id) => p.weaponStates[id]) || "pistol";
    if (activeRemoved) {
      p.weaponId = fallback;
      p.reloadTimer = 0;
      p.fireCooldown = 0.25;
      p.bloom = 0;
    }
    p.prevWeaponId = "";
    if (!silent) {
      const hellfire = (activeRemoved || removed[0]) === HELLFIRE_GUN_ID;
      addRing(sim, p.x, p.y, hellfire ? "rgba(255, 122, 61, 0.65)" : "rgba(197, 107, 255, 0.6)", 52, 0.42, 2);
      for (let i = 0; i < 20; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x: p.x + Math.cos(a) * rand(4, 16),
          y: p.y + Math.sin(a) * rand(4, 16),
          vx: Math.cos(a) * rand(40, 160),
          vy: Math.sin(a) * rand(40, 160),
          life: rand(0.25, 0.6),
          size: rand(1, 3.4),
          color: hellfire ? "rgba(255, 176, 104, 0.85)" : "rgba(214, 160, 255, 0.8)",
          type: "spark"
        });
      }
      addFeed(hellfire ? "<b>地狱之火</b> 弹药耗尽 · 已自行销毁" : "<b>湮灭特种步枪</b> 弹药耗尽 · 已自行销毁");
      Sound.empty();
    }
    if (run && run.sim === sim) {
      refreshWeaponSlots();
      updateHud(true);
    }
  }

  function tryFire(sim) {
    const p = sim.player;
    if (p.dead || p.reloadTimer > 0 || p.fireCooldown > 0) return;
    if (p.repairing || p.laserTimer > 0) return;
    const w = WEAPONS[p.weaponId];
    const ws = p.weaponStates[p.weaponId];
    if (!ws) return;
    const storm = p.stormTimer > 0;
    const annih = w.id === ANNIH_GUN_ID;
    const awp = w.id === AWP_ID;
    const scoped = awp && p.scopeState === 2;
    if (awp && p.scopeState === 1) return;

    if (!storm && ws.ammo <= 0) {
      if (isUltWeaponId(w.id)) {
        disposeUltWeapon(sim, true);
        return;
      }
      if (ws.reserve > 0) startReload(sim);
      else Sound.empty();
      return;
    }

    p.fireCooldown = (awp ? w.boltTime : w.fireRate) * (storm ? 0.46 : 1);
    if (awp) p.boltTimer = p.fireCooldown;
    if (!storm) ws.ammo--;

    if (w.id === HELLFIRE_GUN_ID) {
      const aim = getAimPoint(sim);
      const muzzleX = p.x + Math.cos(p.angle) * (w.gunLength + 4);
      const muzzleY = p.y + Math.sin(p.angle) * (w.gunLength + 4);
      const dist = Math.hypot(aim.x - muzzleX, aim.y - muzzleY);
      sim.projectiles.push({
        type: "hellfire",
        sx: muzzleX,
        sy: muzzleY,
        x: muzzleX,
        y: muzzleY,
        tx: aim.x,
        ty: aim.y,
        t: 0,
        duration: clamp(dist / 1300, 0.22, 0.95),
        spin: rand(-5, 5),
        arc: 34
      });
      addMuzzleFlash(sim, muzzleX, muzzleY, p.angle, 1.5);
      for (let i = 0; i < 10; i++) {
        const a = p.angle + rand(-0.4, 0.4);
        addParticle(sim, {
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(a) * rand(60, 200),
          vy: Math.sin(a) * rand(60, 200),
          life: rand(0.12, 0.34),
          size: rand(1.5, 4),
          color: i % 3 === 0 ? "rgba(255, 226, 176, 0.9)" : "rgba(255, 140, 62, 0.8)",
          type: i % 2 === 0 ? "smoke" : "spark",
          drag: 0.86
        });
      }
      p.bloom = Math.min(0.065, p.bloom + (w.recoil || 0.01) * 0.42);
      addShake(sim, w.shake || 3);
      sim.stats.shots += 1;
      Sound.shoot(w.id);
      if (ws.ammo <= 0) disposeUltWeapon(sim, false);
      return;
    }

    const hero = sim.hero;
    const focus = p.focusTimer > 0;
    const focusLv = p.skillLevels[1];
    const focusMult = focus ? 1 + 0.3 + focusLv * 0.08 : 1;
    const dmg = w.damage * focusMult * (storm ? 1.12 : 1);
    const pellets = w.pellets || 1;
    const spreadBase = awp
      ? scoped
        ? 0
        : w.hipSpread + p.bloom + (p.moving > 0.2 ? 0.04 : 0)
      : w.spread + p.bloom + (p.moving > 0.2 ? 0.012 : 0);
    const color = focus
      ? "#ffe0a0"
      : hero.id === "frost"
        ? "#9ff7eb"
        : hero.id === "bastion"
          ? "#d6ec9d"
          : hero.id === "annihilate"
            ? "#ddb0ff"
            : "#ffd08a";

    for (let i = 0; i < pellets; i++) {
      const a = p.angle + (Math.random() - 0.5) * spreadBase * 2 + (pellets > 1 ? rand(-0.08, 0.08) : 0);
      const muzzleX = p.x + Math.cos(p.angle) * w.gunLength;
      const muzzleY = p.y + Math.sin(p.angle) * w.gunLength;
      sim.bullets.push({
        x: muzzleX,
        y: muzzleY,
        px: muzzleX,
        py: muzzleY,
        vx: Math.cos(a) * w.bulletSpeed,
        vy: Math.sin(a) * w.bulletSpeed,
        speed: w.bulletSpeed,
        damage: dmg,
        // data.pierce counts total targets a bullet can hit; the bullet engine tracks remaining extra hits
        pierce: Math.max(0, (w.pierce || 0) - 1) + (focus ? 1 : 0),
        knock: w.knock || 0,
        life: w.range / w.bulletSpeed,
        maxLife: w.range / w.bulletSpeed,
        width: w.id === "sniper" || awp ? 2.8 : w.id === "shotgun" ? 1.4 : w.id === ANNIH_GUN_ID ? 2.4 : 1.8,
        color,
        annih: annih,
        hitIds: [],
        dead: false,
        fromPlayer: true
      });
    }

    const muzzleX = p.x + Math.cos(p.angle) * (w.gunLength + 3);
    const muzzleY = p.y + Math.sin(p.angle) * (w.gunLength + 3);
    addMuzzleFlash(sim, muzzleX, muzzleY, p.angle, w.id === "shotgun" || w.id === "sniper" || awp || w.id === ANNIH_GUN_ID ? 1.45 : 1);

    for (let i = 0; i < 4; i++) {
      addParticle(sim, {
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(p.angle + rand(-0.5, 0.5)) * rand(70, 180),
        vy: Math.sin(p.angle + rand(-0.5, 0.5)) * rand(70, 180),
        life: rand(0.08, 0.2),
        size: rand(1.2, 3.8),
        color: annih ? "rgba(214, 160, 255, 0.85)" : "rgba(255, 205, 114, 0.75)",
        type: "spark",
        drag: 0.85
      });
    }

    if (Math.random() < 0.8) {
      const side = p.angle + Math.PI / 2;
      addParticle(sim, {
        x: p.x + Math.cos(p.angle) * 15 + Math.cos(side) * 7,
        y: p.y + Math.sin(p.angle) * 15 + Math.sin(side) * 7,
        vx: Math.cos(side + rand(-0.3, 0.3)) * rand(60, 120),
        vy: Math.sin(side + rand(-0.3, 0.3)) * rand(60, 120) - 30,
        life: rand(0.3, 0.55),
        size: rand(1, 2),
        color: "rgba(222, 183, 105, 0.8)",
        type: "casing",
        gravity: 260,
        drag: 0.98,
        spin: rand(-14, 14)
      });
    }

    p.bloom = Math.min(0.065, p.bloom + (w.recoil || 0.01) * 0.42);
    addShake(sim, w.shake || 0.7);
    sim.stats.shots += pellets;
    Sound.shoot(w.id);
    if (awp) Sound.bolt();

    if (annih) {
      if (ws.ammo <= 0) disposeUltWeapon(sim, false);
    } else if (!storm && ws.ammo <= 0) {
      if (ws.reserve > 0) startReload(sim);
      else {
        addFeed("弹药耗尽 · 请切换武器");
        Sound.empty();
      }
    }
  }

  function switchWeapon(dir) {
    if (!run || run.phase !== "combat" || run.paused) return;
    const p = run.sim.player;
    if (isUltWeaponId(p.weaponId)) return;
    const owned = WEAPON_ORDER.filter((id) => p.weaponStates[id]);
    if (owned.length <= 1) return;
    let idx = owned.indexOf(p.weaponId);
    idx = (idx + (dir > 0 ? 1 : -1) + owned.length) % owned.length;
    p.weaponId = owned[idx];
    p.reloadTimer = 0;
    p.fireCooldown = 0.2;
    p.bloom = 0;
    cancelScope(p);
    refreshWeaponSlots();
    updateHud(true);
    Sound.switchWeapon();
  }

  /* ---------------------------------------------------------
     Skills and ultimate
     --------------------------------------------------------- */
  function canUseCombatAbility() {
    return run && run.phase === "combat" && !run.paused && App.view === "run" && !App.modal;
  }

  function useSkill(index) {
    if (!canUseCombatAbility()) return;
    const sim = run.sim;
    const p = sim.player;
    const hero = run.hero;
    const def = hero.skills[index];
    const lv = p.skillLevels[index];
    if (def.kind === "repair" && p.repairing) {
      p.repairing = false;
      p.skillCooldowns[index] = skillCooldown(hero, index, lv);
      addFeed("<b>自维修</b> 已停止");
      Sound.click();
      updateHud(true);
      return;
    }
    if (def.kind === "agent" && p.droneTimer > 0) {
      Sound.error();
      return;
    }
    if (def.kind === "repair" && p.laserTimer > 0) {
      Sound.error();
      return;
    }
    if (p.skillCooldowns[index] > 0) {
      Sound.error();
      return;
    }
    const cd = skillCooldown(hero, index, lv);
    if (def.kind !== "repair") p.skillCooldowns[index] = cd;
    const aimPoint = getAimPoint(sim);
    p.angle = Math.atan2(aimPoint.y - p.y, aimPoint.x - p.x);
    const kind = def.kind;

    if (kind === "roll") {
      const len = Math.hypot(p.moveX, p.moveY);
      const a = len > 0.1 ? Math.atan2(p.moveY, p.moveX) : p.angle;
      const dist = 180 + lv * 12;
      p.rollTimer = 0.22;
      p.rollVX = Math.cos(a) * (dist / 0.22);
      p.rollVY = Math.sin(a) * (dist / 0.22);
      p.invuln = Math.max(p.invuln, 0.35 + lv * 0.04);
      p.angle = a;
      for (let i = 0; i < 14; i++) {
        addParticle(sim, {
          x: p.x + rand(-8, 8),
          y: p.y + rand(-8, 8),
          vx: -Math.cos(a) * rand(30, 110) + rand(-20, 20),
          vy: -Math.sin(a) * rand(30, 110) + rand(-20, 20),
          life: rand(0.25, 0.6),
          size: rand(2, 5),
          color: "rgba(229, 186, 116, 0.5)",
          type: "dust"
        });
      }
      addRing(sim, p.x, p.y, "rgba(244, 166, 58, 0.4)", 42, 0.28, 2);
      Sound.skill("roll");
    } else if (kind === "focus") {
      p.focusTimer = 5 + lv * 0.7;
      addRing(sim, p.x, p.y, "rgba(255, 219, 143, 0.55)", 62, 0.6, 2);
      for (let i = 0; i < 16; i++) {
        addParticle(sim, {
          x: p.x + rand(-35, 35),
          y: p.y + rand(-35, 35),
          vx: rand(-20, 20),
          vy: rand(-70, -20),
          life: rand(0.3, 0.7),
          size: rand(1, 3),
          color: "rgba(255, 218, 143, 0.75)",
          type: "spark"
        });
      }
      Sound.skill("focus");
    } else if (kind === "barrier") {
      p.shield = 70 + lv * 18;
      p.shieldTimer = 6 + lv * 0.7;
      addRing(sim, p.x, p.y, "rgba(255, 221, 139, 0.6)", 50, 0.5, 3);
      Sound.skill("barrier");
    } else if (kind === "stomp") {
      const radius = 150 + lv * 17;
      for (const e of sim.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d <= radius + e.r) {
          const falloff = 1 - (d / (radius + e.r)) * 0.5;
          damageEnemy(sim, e, (42 + lv * 18) * falloff, {
            knock: 58 * falloff,
            color: "#dcefa8"
          });
          e.stunTimer = Math.max(e.stunTimer, 0.8 + lv * 0.08);
          if (e.boss) e.stunTimer *= 0.35;
        }
      }
      addRing(sim, p.x, p.y, "rgba(219, 231, 151, 0.65)", radius, 0.5, 4);
      addRing(sim, p.x, p.y, "rgba(173, 132, 78, 0.35)", radius * 0.7, 0.7, 2);
      for (let i = 0; i < 30; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * rand(80, 260),
          vy: Math.sin(a) * rand(80, 260),
          life: rand(0.3, 0.75),
          size: rand(2, 6),
          color: "rgba(167, 132, 82, 0.55)",
          type: "dust"
        });
      }
      addShake(sim, 9);
      Sound.skill("stomp");
    } else if (kind === "nova") {
      const radius = 145 + lv * 17;
      for (const e of sim.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d <= radius + e.r) {
          damageEnemy(sim, e, 18 + lv * 9, { color: "#b2fff1" });
          e.frozen = Math.max(e.frozen, 1.1 + lv * 0.17);
          e.slowTimer = 3;
        }
      }
      addRing(sim, p.x, p.y, "rgba(144, 250, 233, 0.7)", radius, 0.55, 3);
      for (let i = 0; i < 28; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x: p.x + Math.cos(a) * rand(10, radius),
          y: p.y + Math.sin(a) * rand(10, radius),
          vx: Math.cos(a) * rand(10, 100),
          vy: Math.sin(a) * rand(10, 100),
          life: rand(0.3, 0.8),
          size: rand(1.5, 4),
          color: "rgba(176, 255, 243, 0.75)",
          type: "frost"
        });
      }
      addScreenFlash(sim, "rgba(120, 230, 225, 0.12)", 0.2);
      Sound.skill("nova");
    } else if (kind === "blink") {
      const maxDist = 250 + lv * 22;
      let dx = aimPoint.x - p.x;
      let dy = aimPoint.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const move = Math.min(maxDist, d);
      const oldX = p.x;
      const oldY = p.y;
      p.x += (dx / d) * move;
      p.y += (dy / d) * move;
      resolveCacti(sim, p, p.r);
      const radius = 92 + lv * 10;
      for (const e of sim.enemies) {
        if (e.dead) continue;
        const ed = Math.hypot(e.x - oldX, e.y - oldY);
        if (ed <= radius + e.r) {
          damageEnemy(sim, e, 50 + lv * 14, { color: "#b2fff1" });
          e.frozen = Math.max(e.frozen, 1.3);
        }
      }
      addRing(sim, oldX, oldY, "rgba(128, 241, 230, 0.75)", radius, 0.5, 3);
      for (let i = 0; i < 30; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x: oldX,
          y: oldY,
          vx: Math.cos(a) * rand(40, 190),
          vy: Math.sin(a) * rand(40, 190),
          life: rand(0.25, 0.7),
          size: rand(1, 4),
          color: "rgba(151, 249, 236, 0.75)",
          type: "frost"
        });
      }
      addRing(sim, p.x, p.y, "rgba(128, 241, 230, 0.55)", 36, 0.35, 2);
      Sound.skill("blink");
    } else if (kind === "pulse") {
      sim.waves.push({
        x0: p.x,
        y0: p.y,
        a: p.angle,
        dist: 0,
        speed: 960,
        maxDist: 560 + lv * 40,
        width: 46 + lv * 5,
        damage: 30 + lv * 10,
        knock: 150 + lv * 20,
        stun: 0.22,
        hit: {}
      });
      addRing(sim, p.x, p.y, "rgba(167, 139, 250, 0.6)", 48, 0.32, 2);
      for (let i = 0; i < 16; i++) {
        const a = p.angle + rand(-0.28, 0.28);
        addParticle(sim, {
          x: p.x + Math.cos(p.angle) * 14,
          y: p.y + Math.sin(p.angle) * 14,
          vx: Math.cos(a) * rand(120, 320),
          vy: Math.sin(a) * rand(120, 320),
          life: rand(0.2, 0.5),
          size: rand(1.5, 4),
          color: "rgba(200, 174, 255, 0.8)",
          type: "spark"
        });
      }
      addShake(sim, 4);
      Sound.skill("pulse");
    } else if (kind === "backlash") {
      p.backlashTimer = 10;
      addRing(sim, p.x, p.y, "rgba(167, 139, 250, 0.65)", 52, 0.5, 3);
      addRing(sim, p.x, p.y, "rgba(230, 214, 255, 0.4)", 26, 0.35, 2);
      for (let i = 0; i < 20; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x: p.x + Math.cos(a) * rand(8, 34),
          y: p.y + Math.sin(a) * rand(8, 34),
          vx: Math.cos(a) * rand(10, 70),
          vy: Math.sin(a) * rand(10, 70) - 18,
          life: rand(0.3, 0.7),
          size: rand(1, 3),
          color: "rgba(203, 180, 255, 0.8)",
          type: "frost"
        });
      }
      addFeed("<b>反噬</b> 已激活 · 10 秒内反弹 120% 伤害");
      Sound.skill("backlash");
    } else if (kind === "repair") {
      if (p.hp >= p.maxHp) {
        addFeed("<b>自维修</b> · 生命值已满");
        Sound.click();
        updateHud(true);
        return;
      }
      p.repairing = true;
      p.repairTick = 0;
      addRing(sim, p.x, p.y, "rgba(126, 240, 214, 0.6)", 46, 0.45, 2);
      for (let i = 0; i < 14; i++) {
        addParticle(sim, {
          x: p.x + rand(-18, 18),
          y: p.y + rand(-18, 18),
          vx: rand(-20, 20),
          vy: rand(-60, -15),
          life: rand(0.3, 0.7),
          size: rand(1, 3),
          color: "rgba(150, 255, 220, 0.8)",
          type: "spark"
        });
      }
      addFeed("<b>自维修</b> 已启动 · 维修期间无法使用武器");
      Sound.skill("repair");
    } else if (kind === "agent") {
      p.droneTimer = 16;
      p.droneFireCd = 0;
      p.dronePhase = 0;
      p.droneX = p.x + 30;
      p.droneY = p.y - 28;
      p.skillCooldowns[1] = 16;
      addRing(sim, p.x, p.y - 20, "rgba(143, 226, 255, 0.55)", 42, 0.5, 2);
      for (let i = 0; i < 12; i++) {
        addParticle(sim, {
          x: p.x + rand(-16, 16),
          y: p.y - 20 + rand(-16, 16),
          vx: rand(-40, 40),
          vy: rand(-70, -20),
          life: rand(0.25, 0.6),
          size: rand(1, 2.8),
          color: "rgba(160, 230, 255, 0.8)",
          type: "spark"
        });
      }
      addFeed("<b>代理</b> 无人机已部署 · 持续 16 秒");
      Sound.skill("agent");
    } else if (kind === "gravcore" || kind === "blastcore") {
      const isBlast = kind === "blastcore";
      let dx = aimPoint.x - p.x;
      let dy = aimPoint.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const dist = clamp(d, 90, 480);
      sim.projectiles.push({
        type: kind,
        sx: p.x,
        sy: p.y,
        x: p.x,
        y: p.y,
        tx: p.x + (dx / d) * dist,
        ty: p.y + (dy / d) * dist,
        t: 0,
        duration: 0.46,
        spin: isBlast ? 2.6 : -2.2
      });
      addRing(sim, p.x, p.y, isBlast ? "rgba(255, 130, 226, 0.6)" : "rgba(197, 147, 255, 0.6)", 34, 0.3, 2);
      for (let i = 0; i < 14; i++) {
        const a = p.angle + rand(-0.6, 0.6);
        addParticle(sim, {
          x: p.x + Math.cos(p.angle) * 14,
          y: p.y + Math.sin(p.angle) * 14,
          vx: Math.cos(a) * rand(60, 180),
          vy: Math.sin(a) * rand(60, 180),
          life: rand(0.16, 0.4),
          size: rand(1.2, 3.2),
          color: isBlast ? "rgba(255, 165, 235, 0.85)" : "rgba(213, 170, 255, 0.85)",
          type: "spark"
        });
      }
      addFeed(isBlast
        ? "<b>核心引爆</b> · 湮灭核心已投出 · 1 秒后引爆"
        : "<b>核心引力</b> · 湮灭核心已投出 · 持续 5 秒");
      Sound.skill(kind);
    } else if (kind === "emberfire" || kind === "gasmire") {
      const isGas = kind === "gasmire";
      let dx = aimPoint.x - p.x;
      let dy = aimPoint.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const dist = clamp(d, 90, 480);
      sim.projectiles.push({
        type: kind,
        sx: p.x,
        sy: p.y,
        x: p.x,
        y: p.y,
        tx: p.x + (dx / d) * dist,
        ty: p.y + (dy / d) * dist,
        t: 0,
        duration: 0.46,
        spin: isGas ? -2.2 : 2.2,
        arc: 78
      });
      addRing(sim, p.x, p.y, isGas ? "rgba(148, 214, 96, 0.6)" : "rgba(255, 140, 62, 0.65)", 34, 0.3, 2);
      for (let i = 0; i < 14; i++) {
        const a = p.angle + rand(-0.6, 0.6);
        addParticle(sim, {
          x: p.x + Math.cos(p.angle) * 14,
          y: p.y + Math.sin(p.angle) * 14,
          vx: Math.cos(a) * rand(60, 180),
          vy: Math.sin(a) * rand(60, 180),
          life: rand(0.16, 0.4),
          size: rand(1.2, 3.2),
          color: isGas ? "rgba(190, 232, 140, 0.85)" : "rgba(255, 178, 96, 0.85)",
          type: isGas ? "smoke" : "spark"
        });
      }
      addFeed(isGas
        ? "<b>灰瘴</b> · 特制毒气弹已投出"
        : "<b>焚决</b> · 特制燃烧弹已投出");
      Sound.skill(kind);
    }
    updateHud(true);
  }

  function useUltimate() {
    if (!canUseCombatAbility()) return;
    const sim = run.sim;
    const p = sim.player;
    const hero = run.hero;
    const lv = p.skillLevels[2];
    const cost = ultCostFor(hero, lv);
    if (p.ultCharge < cost) {
      addFeed(`终极技能尚未充能 <b>${Math.floor(p.ultCharge)}/${cost}</b>`);
      Sound.error();
      return;
    }
    p.ultCharge = 0;
    p.ultFullAnnounced = false;
    const kind = hero.ult.kind;

    if (kind === "storm") {
      p.stormTimer = 7 + lv * 1.3;
      p.reloadTimer = 0;
      addScreenFlash(sim, "rgba(244, 166, 58, 0.2)", 0.5);
      for (let i = 0; i < 50; i++) {
        addParticle(sim, {
          x: p.x + rand(-30, 30),
          y: p.y + rand(-30, 30),
          vx: rand(-160, 160),
          vy: rand(-160, 160),
          life: rand(0.3, 0.9),
          size: rand(1, 4),
          color: "rgba(255, 205, 110, 0.8)",
          type: "spark"
        });
      }
      addRing(sim, p.x, p.y, "rgba(255, 200, 102, 0.7)", 90, 0.7, 3);
      addFeed("<b>弹幕风暴</b> 已启动");
    } else if (kind === "fortress") {
      p.fortressTimer = 8 + lv * 1.1;
      p.fortressPulse = 0;
      addScreenFlash(sim, "rgba(142, 188, 104, 0.18)", 0.45);
      addRing(sim, p.x, p.y, "rgba(200, 238, 144, 0.6)", 85, 0.7, 4);
      addFeed("<b>钢铁堡垒</b> 已启动");
    } else if (kind === "zero") {
      const freeze = 4 + lv * 0.5;
      const damage = 38 + lv * 19;
      for (const e of sim.enemies) {
        if (e.dead) continue;
        damageEnemy(sim, e, damage, { color: "#c6fff6", noText: false });
        e.frozen = Math.max(e.frozen, e.boss ? freeze * 0.55 : freeze);
        e.slowTimer = Math.max(e.slowTimer, freeze + 2);
      }
      sim.eBullets = [];
      addScreenFlash(sim, "rgba(157, 247, 239, 0.26)", 0.55);
      addRing(sim, p.x, p.y, "rgba(176, 255, 247, 0.75)", 740, 0.9, 5);
      addRing(sim, p.x, p.y, "rgba(176, 255, 247, 0.4)", 360, 0.7, 2);
      for (let i = 0; i < 90; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x: p.x + Math.cos(a) * rand(20, 700),
          y: p.y + Math.sin(a) * rand(20, 700),
          vx: Math.cos(a) * rand(10, 80),
          vy: Math.sin(a) * rand(10, 80),
          life: rand(0.4, 1.2),
          size: rand(1.5, 5),
          color: "rgba(179, 255, 247, 0.7)",
          type: "frost"
        });
      }
      addFeed("<b>绝对零度</b> 冻结全场");
    } else if (kind === "blackshield") {
      p.blackShieldTimer = 6 + lv * 1.2;
      addScreenFlash(sim, "rgba(167, 139, 250, 0.22)", 0.5);
      addRing(sim, p.x, p.y, "rgba(196, 168, 255, 0.75)", 150, 0.8, 4);
      addRing(sim, p.x, p.y, "rgba(167, 139, 250, 0.5)", BLACK_SHIELD_R, 0.6, 3);
      for (let i = 0; i < 54; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x: p.x + Math.cos(a) * rand(10, 90),
          y: p.y + Math.sin(a) * rand(10, 90),
          vx: Math.cos(a) * rand(-30, 30),
          vy: Math.sin(a) * rand(-30, 30) - rand(10, 60),
          life: rand(0.3, 0.9),
          size: rand(1, 4),
          color: "rgba(197, 173, 255, 0.8)",
          type: "frost"
        });
      }
      addFeed("<b>黑盾</b> 展开 · 阻挡一切侵入");
    } else if (kind === "laser") {
      const aimPoint = getAimPoint(sim);
      p.angle = Math.atan2(aimPoint.y - p.y, aimPoint.x - p.x);
      p.laserTimer = 10;
      p.laserTick = 0;
      if (p.repairing) {
        p.repairing = false;
        p.skillCooldowns[0] = skillCooldown(hero, 0, p.skillLevels[0]);
      }
      addScreenFlash(sim, "rgba(127, 214, 255, 0.22)", 0.45);
      addRing(sim, p.x, p.y, "rgba(150, 230, 255, 0.7)", 78, 0.7, 3);
      for (let i = 0; i < 44; i++) {
        const a = p.angle + rand(-0.5, 0.5);
        addParticle(sim, {
          x: p.x + Math.cos(p.angle) * rand(10, 30),
          y: p.y + Math.sin(p.angle) * rand(10, 30),
          vx: Math.cos(a) * rand(90, 300),
          vy: Math.sin(a) * rand(90, 300),
          life: rand(0.2, 0.6),
          size: rand(1, 3.6),
          color: "rgba(180, 240, 255, 0.85)",
          type: "spark"
        });
      }
      addFeed("<b>E13协议</b> 激光武器已解锁 · 7 秒");
    } else if (kind === "annihilate") {
      const existing = p.weaponStates[ANNIH_GUN_ID];
      if (existing) {
        existing.ammo = WEAPONS[ANNIH_GUN_ID].mag;
        if (p.weaponId !== ANNIH_GUN_ID) {
          p.prevWeaponId = p.weaponId;
          p.weaponId = ANNIH_GUN_ID;
          p.bloom = 0;
          refreshWeaponSlots();
        }
        p.reloadTimer = 0;
        p.fireCooldown = Math.min(p.fireCooldown, 0.15);
        addFeed("<b>湮灭特种步枪</b> 弹药已补满 · 7 发");
      } else {
        if (p.weaponId !== ANNIH_GUN_ID) p.prevWeaponId = p.weaponId;
        p.weaponStates[ANNIH_GUN_ID] = { ammo: WEAPONS[ANNIH_GUN_ID].mag, reserve: 0 };
        p.weaponId = ANNIH_GUN_ID;
        p.reloadTimer = 0;
        p.fireCooldown = 0;
        p.bloom = 0;
        addFeed("<b>湮灭爆发</b> · 获得 湮灭特种步枪 · 7 发");
        refreshWeaponSlots();
      }
      addScreenFlash(sim, "rgba(190, 110, 255, 0.24)", 0.5);
      addRing(sim, p.x, p.y, "rgba(213, 170, 255, 0.8)", 110, 0.75, 4);
      addRing(sim, p.x, p.y, "rgba(197, 107, 255, 0.45)", 58, 0.5, 2);
      for (let i = 0; i < 64; i++) {
        const a = rand(0, TAU);
        const rr = rand(10, 60);
        addParticle(sim, {
          x: p.x + Math.cos(a) * rr,
          y: p.y + Math.sin(a) * rr,
          vx: Math.cos(a) * rand(-50, 50),
          vy: Math.sin(a) * rand(-50, 50) - rand(20, 90),
          life: rand(0.3, 0.9),
          size: rand(1, 4),
          color: i % 4 === 0 ? "rgba(250, 232, 255, 0.9)" : "rgba(200, 130, 255, 0.8)",
          type: "spark"
        });
      }
    } else if (kind === "hellfire") {
      const existing = p.weaponStates[HELLFIRE_GUN_ID];
      if (existing) {
        existing.ammo = WEAPONS[HELLFIRE_GUN_ID].mag;
        if (p.weaponId !== HELLFIRE_GUN_ID) {
          p.prevWeaponId = p.weaponId;
          p.weaponId = HELLFIRE_GUN_ID;
          p.bloom = 0;
          refreshWeaponSlots();
        }
        p.reloadTimer = 0;
        p.fireCooldown = Math.min(p.fireCooldown, 0.15);
        addFeed("<b>地狱之火</b> 弹药已补满 · 1 发");
      } else {
        if (p.weaponId !== HELLFIRE_GUN_ID) p.prevWeaponId = p.weaponId;
        p.weaponStates[HELLFIRE_GUN_ID] = { ammo: WEAPONS[HELLFIRE_GUN_ID].mag, reserve: 0 };
        p.weaponId = HELLFIRE_GUN_ID;
        p.reloadTimer = 0;
        p.fireCooldown = 0;
        p.bloom = 0;
        addFeed("<b>烈火焚身</b> · 获得 地狱之火 榴弹发射器 · 1 发");
        refreshWeaponSlots();
      }
      addScreenFlash(sim, "rgba(255, 122, 61, 0.26)", 0.5);
      addRing(sim, p.x, p.y, "rgba(255, 186, 108, 0.85)", 115, 0.75, 4);
      addRing(sim, p.x, p.y, "rgba(255, 110, 48, 0.5)", 60, 0.5, 2);
      for (let i = 0; i < 68; i++) {
        const a = rand(0, TAU);
        const rr = rand(10, 62);
        addParticle(sim, {
          x: p.x + Math.cos(a) * rr,
          y: p.y + Math.sin(a) * rr,
          vx: Math.cos(a) * rand(-60, 60),
          vy: Math.sin(a) * rand(-60, 60) - rand(30, 130),
          life: rand(0.3, 0.95),
          size: rand(1, 4.2),
          color: i % 4 === 0 ? "rgba(255, 240, 205, 0.95)" : i % 4 === 1 ? "rgba(255, 122, 61, 0.85)" : "rgba(255, 80, 40, 0.8)",
          type: i % 3 === 0 ? "smoke" : i % 3 === 1 ? "fire" : "spark"
        });
      }
    }
    Sound.ult(kind);
    addShake(sim, 10);
    updateHud(true);
  }

  /* ---------------------------------------------------------
     Tactical items
     --------------------------------------------------------- */
  function useItem(typeId) {
    if (!canUseCombatAbility()) return;
    const r = run;
    const p = r.sim.player;
    if (!r.inventory[typeId] || r.inventory[typeId] <= 0) {
      showToast(`未携带${ITEMS[typeId].name}`, "error");
      Sound.error();
      return;
    }
    r.inventory[typeId]--;
    updateItemHud();
    updateHud(true);
    const aim = getAimPoint(r.sim);
    let dx = aim.x - p.x;
    let dy = aim.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    const throwDistance = clamp(d, 80, 470);
    const tx = p.x + (dx / d) * throwDistance;
    const ty = p.y + (dy / d) * throwDistance;
    r.sim.projectiles.push({
      type: typeId,
      sx: p.x,
      sy: p.y,
      x: p.x,
      y: p.y,
      tx,
      ty,
      t: 0,
      duration: 0.48,
      spin: rand(-8, 8)
    });
    Sound.skill(typeId === "molotov" ? "fire" : typeId === "cryo" ? "frost" : typeId === "decoy" ? "decoy" : "throw");
    addFeed(`投掷 <b>${ITEMS[typeId].name}</b>`);
  }

  function landProjectile(sim, proj) {
    const { type, x, y } = proj;
    if (type === "frag") {
      explodeArea(sim, x, y, 128, 145, 85, {
        color: "rgba(255, 188, 96, 0.9)",
        ring: "rgba(255, 198, 114, 0.8)",
        shake: 12
      });
      Sound.explosion(true);
    } else if (type === "molotov") {
      sim.zones.push({
        type: "fire",
        x,
        y,
        r: 108,
        life: 5.4,
        maxLife: 5.4,
        dps: 26,
        tick: 0,
        phase: rand(0, TAU)
      });
      addRing(sim, x, y, "rgba(255, 120, 54, 0.7)", 108, 0.5, 3);
      for (let i = 0; i < 24; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x,
          y,
          vx: Math.cos(a) * rand(30, 150),
          vy: Math.sin(a) * rand(30, 150),
          life: rand(0.3, 0.8),
          size: rand(2, 5),
          color: "rgba(255, 135, 60, 0.7)",
          type: "fire"
        });
      }
      Sound.explosion(false);
    } else if (type === "cryo") {
      for (const e of sim.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - x, e.y - y) <= 135 + e.r) {
          damageEnemy(sim, e, 24, { color: "#c3fff6" });
          e.frozen = Math.max(e.frozen, 2.4);
          e.slowTimer = 4;
        }
      }
      addRing(sim, x, y, "rgba(144, 247, 235, 0.8)", 135, 0.6, 4);
      for (let i = 0; i < 28; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x,
          y,
          vx: Math.cos(a) * rand(30, 180),
          vy: Math.sin(a) * rand(30, 180),
          life: rand(0.3, 0.9),
          size: rand(1, 4.4),
          color: "rgba(164, 255, 246, 0.8)",
          type: "frost"
        });
      }
      addScreenFlash(sim, "rgba(144, 240, 233, 0.12)", 0.18);
      Sound.skill("frost");
    } else if (type === "decoy") {
      sim.decoys.push({
        x,
        y,
        r: 12,
        life: 6,
        maxLife: 6,
        hp: 90,
        pulse: 0
      });
      addRing(sim, x, y, "rgba(246, 222, 143, 0.6)", 70, 0.5, 2);
      Sound.skill("decoy");
    } else if (type === "gravcore") {
      sim.cores.push({
        kind: "grav",
        x,
        y,
        age: 0,
        life: GRAV_CORE_LIFE,
        maxLife: GRAV_CORE_LIFE,
        pullRadius: GRAV_CORE_PULL_R,
        phase: rand(0, TAU)
      });
      addRing(sim, x, y, "rgba(197, 147, 255, 0.75)", GRAV_CORE_PULL_R, 0.45, 3);
      addRing(sim, x, y, "rgba(235, 214, 255, 0.55)", 42, 0.35, 2);
      for (let i = 0; i < 22; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x,
          y,
          vx: Math.cos(a) * rand(30, 150),
          vy: Math.sin(a) * rand(30, 150),
          life: rand(0.25, 0.6),
          size: rand(1.2, 3.8),
          color: "rgba(207, 160, 255, 0.8)",
          type: "spark"
        });
      }
    } else if (type === "blastcore") {
      sim.cores.push({
        kind: "blast",
        x,
        y,
        age: 0,
        life: BLAST_CORE_FUSE,
        maxLife: BLAST_CORE_FUSE,
        radius: BLAST_CORE_R,
        phase: rand(0, TAU)
      });
      addRing(sim, x, y, "rgba(255, 150, 232, 0.8)", 46, 0.32, 3);
      for (let i = 0; i < 16; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x,
          y,
          vx: Math.cos(a) * rand(30, 120),
          vy: Math.sin(a) * rand(30, 120),
          life: rand(0.2, 0.5),
          size: rand(1.2, 3.4),
          color: "rgba(255, 172, 236, 0.8)",
          type: "spark"
        });
      }
      Sound.skill("throw");
    } else if (type === "emberfire") {
      sim.zones.push({
        type: "emberfire",
        x,
        y,
        r: EMBER_FIRE_R,
        life: EMBER_FIRE_LIFE,
        maxLife: EMBER_FIRE_LIFE,
        dps: EMBER_FIRE_DPS,
        tick: 0,
        phase: rand(0, TAU)
      });
      sim.groundMarks.push({
        x,
        y,
        r: EMBER_FIRE_R * 0.62,
        color: "rgba(58, 30, 14, 0.28)",
        age: 0,
        life: 24
      });
      addRing(sim, x, y, "rgba(255, 128, 52, 0.8)", EMBER_FIRE_R, 0.55, 4);
      addRing(sim, x, y, "rgba(255, 216, 150, 0.55)", EMBER_FIRE_R * 0.55, 0.35, 2);
      for (let i = 0; i < 34; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x: x + Math.cos(a) * rand(4, 34),
          y: y + Math.sin(a) * rand(4, 34),
          vx: Math.cos(a) * rand(50, 230),
          vy: Math.sin(a) * rand(50, 230) - rand(10, 50),
          life: rand(0.3, 0.9),
          size: rand(1.6, 5.4),
          color: i % 4 === 0 ? "rgba(255, 232, 172, 0.85)" : "rgba(255, 126, 50, 0.72)",
          type: i % 3 === 0 ? "smoke" : "fire",
          drag: 0.9
        });
      }
      addScreenFlash(sim, "rgba(255, 128, 52, 0.1)", 0.16);
      addFeed("<b>焚决</b> · 燃烧区域已形成 · 10 秒");
      Sound.explosion(false);
    } else if (type === "gasmire") {
      sim.zones.push({
        type: "gas",
        x,
        y,
        r: EMBER_GAS_R,
        life: EMBER_GAS_LIFE,
        maxLife: EMBER_GAS_LIFE,
        dps: EMBER_GAS_DPS,
        tick: 0,
        phase: rand(0, TAU)
      });
      addRing(sim, x, y, "rgba(160, 214, 96, 0.75)", EMBER_GAS_R, 0.6, 4);
      addRing(sim, x, y, "rgba(226, 240, 168, 0.5)", EMBER_GAS_R * 0.6, 0.4, 2);
      for (let i = 0; i < 34; i++) {
        const a = rand(0, TAU);
        addParticle(sim, {
          x: x + Math.cos(a) * rand(4, 46),
          y: y + Math.sin(a) * rand(4, 46),
          vx: Math.cos(a) * rand(30, 140),
          vy: Math.sin(a) * rand(30, 140) - rand(6, 30),
          life: rand(0.45, 1.25),
          size: rand(3, 8),
          color: i % 4 === 0 ? "rgba(222, 236, 150, 0.45)" : "rgba(128, 174, 78, 0.5)",
          type: "smoke",
          drag: 0.9,
          grow: 6
        });
      }
      addFeed("<b>灰瘴</b> · 毒气区域已形成 · 12 秒");
      Sound.explosion(false);
    } else if (type === "hellfire") {
      for (const e of sim.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - x, e.y - y) <= HELLFIRE_BLAST_R + e.r) {
          damageEnemy(sim, e, HELLFIRE_BLAST_DAMAGE, {
            color: "#ffd08a",
            noUltCharge: true,
            knock: 30,
            knockAngle: Math.atan2(e.y - y, e.x - x)
          });
        }
      }
      const baseAngle = rand(0, TAU);
      for (let i = 0; i < HELLFIRE_SHRAPNEL_COUNT; i++) {
        const a = baseAngle + (i / HELLFIRE_SHRAPNEL_COUNT) * TAU + rand(-0.12, 0.12);
        const spd = rand(460, 680);
        const life = rand(0.5, 0.82);
        sim.shrapnels.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life,
          maxLife: life,
          travel: 0,
          angle: a,
          dead: false,
          hitIds: []
        });
      }
      sim.groundMarks.push({
        x,
        y,
        r: HELLFIRE_BLAST_R * 0.5,
        color: "rgba(44, 24, 12, 0.4)",
        age: 0,
        life: 26
      });
      addRing(sim, x, y, "rgba(255, 170, 82, 0.9)", HELLFIRE_BLAST_R, 0.65, 5);
      addRing(sim, x, y, "rgba(255, 236, 194, 0.72)", HELLFIRE_BLAST_R * 0.62, 0.42, 3);
      addRing(sim, x, y, "rgba(255, 96, 40, 0.5)", HELLFIRE_BLAST_R * 1.22, 0.8, 2);
      for (let i = 0; i < 70; i++) {
        const a = rand(0, TAU);
        const spd = rand(50, 430);
        addParticle(sim, {
          x: x + Math.cos(a) * rand(0, 24),
          y: y + Math.sin(a) * rand(0, 24),
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: rand(0.25, 1.05),
          size: rand(1.6, 7),
          color: i % 5 === 0 ? "rgba(255, 244, 212, 0.9)" : i % 5 === 1 ? "rgba(255, 122, 61, 0.8)" : "rgba(198, 104, 52, 0.72)",
          type: i % 3 === 0 ? "smoke" : i % 3 === 1 ? "fire" : "spark",
          drag: 0.9
        });
      }
      addScreenFlash(sim, "rgba(255, 150, 70, 0.24)", 0.26);
      addShake(sim, 16);
      addFeed("<b>地狱之火</b> · 榴弹引爆");
      Sound.explosion(true);
    }
    addShake(sim, 3);
    updateHud(true);
  }

  function explodeArea(sim, x, y, radius, damage, knock, opts = {}) {
    for (const e of sim.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d <= radius + e.r) {
        const falloff = 1 - (d / (radius + e.r)) * 0.45;
        damageEnemy(sim, e, damage * falloff, {
          knock: knock * falloff,
          knockAngle: Math.atan2(e.y - y, e.x - x),
          color: "#ffd189"
        });
        e.stunTimer = Math.max(e.stunTimer, 0.45);
      }
    }
    addRing(sim, x, y, opts.ring || "rgba(255, 189, 101, 0.7)", radius, 0.55, 4);
    addRing(sim, x, y, "rgba(255, 234, 185, 0.45)", radius * 0.55, 0.35, 2);
    for (let i = 0; i < 42; i++) {
      const a = rand(0, TAU);
      const spd = rand(40, 330);
      addParticle(sim, {
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: rand(0.25, 0.95),
        size: rand(1.5, 6),
        color: i % 5 === 0 ? "rgba(255, 243, 207, 0.85)" : "rgba(216, 126, 58, 0.75)",
        type: i % 3 === 0 ? "smoke" : "spark"
      });
    }
    addScreenFlash(sim, "rgba(255, 178, 73, 0.12)", 0.16);
    addShake(sim, opts.shake || 8);
  }

  function annihBulletBlast(sim, x, y) {
    sim.annihBlasts.push({
      x,
      y,
      t: ANNIH_PULL_TIME,
      dur: ANNIH_PULL_TIME,
      pullRadius: ANNIH_PULL_R,
      radius: ANNIH_BLAST_R,
      phase: rand(0, TAU)
    });
    addRing(sim, x, y, "rgba(213, 170, 255, 0.8)", 40, 0.25, 2);
    for (let i = 0; i < 12; i++) {
      const a = rand(0, TAU);
      addParticle(sim, {
        x: x + Math.cos(a) * rand(10, 40),
        y: y + Math.sin(a) * rand(10, 40),
        vx: -Math.cos(a) * rand(60, 150),
        vy: -Math.sin(a) * rand(60, 150),
        life: rand(0.18, 0.4),
        size: rand(1.4, 3.6),
        color: "rgba(224, 180, 255, 0.85)",
        type: "spark"
      });
    }
    addShake(sim, 3);
  }

  /* ---------------------------------------------------------
     Input mapping
     --------------------------------------------------------- */
  function screenToWorld(sim, sx, sy) {
    return {
      x: sim.camera.x + (sx - W / 2 - sim.viewOffset.x) / VIEW_SCALE,
      y: sim.camera.y + (sy - H / 2 - sim.viewOffset.y) / VIEW_SCALE
    };
  }

  function moveInputVector() {
    let x = 0;
    let y = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) y -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) y += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) x -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) x += 1;
    if (IS_TOUCH) {
      x += touchInput.moveX;
      y += touchInput.moveY;
    }
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  function nearestEnemy(sim, x, y, maxDist) {
    let best = null;
    let bestDist = maxDist;
    for (const e of sim.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - x, e.y - y) - e.r;
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  function distPointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    const t = lenSq > 0 ? clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1) : 0;
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }

  function aimAssistTarget(sim, p, aimAngle, cone, maxDist) {
    let best = null;
    let bestScore = Infinity;
    for (const e of sim.enemies) {
      if (e.dead) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > maxDist + e.r) continue;
      const diff = Math.abs(((Math.atan2(dy, dx) - aimAngle + Math.PI * 3) % TAU) - Math.PI);
      const tolerance = cone + Math.atan2(e.r, Math.max(40, d));
      if (diff > tolerance) continue;
      const score = diff * 300 + d * 0.35;
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  function getAimPoint(sim) {
    const p = sim.player;
    if (IS_TOUCH) {
      if (touchInput.aiming) {
        return { x: p.x + Math.cos(p.angle) * 420, y: p.y + Math.sin(p.angle) * 420 };
      }
      const target = nearestEnemy(sim, p.x, p.y, 700);
      if (target) return { x: target.x, y: target.y };
      return { x: p.x + Math.cos(p.angle) * 340, y: p.y + Math.sin(p.angle) * 340 };
    }
    return screenToWorld(sim, mouse.x, mouse.y);
  }

  /* ---------------------------------------------------------
     Player update
     --------------------------------------------------------- */
  function updatePlayerTimers(sim, dt) {
    const p = sim.player;
    p.invuln = Math.max(0, p.invuln - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    p.fireCooldown = Math.max(0, p.fireCooldown - dt);
    p.bloom *= Math.exp(-7 * dt);
    p.boltTimer = Math.max(0, p.boltTimer - dt);
    if (p.scopeState > 0) {
      const cur = WEAPONS[p.weaponId];
      if (!cur || cur.id !== AWP_ID || p.dead || p.repairing || p.laserTimer > 0) {
        cancelScope(p);
      } else if (p.scopeState === 1) {
        const scopeTime = cur.scopeTime || 0.8;
        p.scopeTimer = Math.min(scopeTime, p.scopeTimer + dt);
        if (p.scopeTimer >= scopeTime) {
          p.scopeState = 2;
          Sound.scopeReady();
        }
      }
    }
    p.skillCooldowns[0] = Math.max(0, p.skillCooldowns[0] - dt);
    p.skillCooldowns[1] = Math.max(0, p.skillCooldowns[1] - dt);
    p.focusTimer = Math.max(0, p.focusTimer - dt);
    p.stormTimer = Math.max(0, p.stormTimer - dt);
    p.backlashTimer = Math.max(0, p.backlashTimer - dt);
    p.blackShieldTimer = Math.max(0, p.blackShieldTimer - dt);
    p.shieldTimer = Math.max(0, p.shieldTimer - dt);
    if (p.shieldTimer <= 0) p.shield = 0;

    if (p.repairing) {
      p.hp = Math.min(p.maxHp, p.hp + 10 * dt);
      p.repairTick -= dt;
      if (p.repairTick <= 0) {
        p.repairTick = 0.22;
        if (settings.particles) {
          for (let i = 0; i < 2; i++) {
            addParticle(sim, {
              x: p.x + rand(-16, 16),
              y: p.y + rand(-16, 16),
              vx: rand(-16, 16),
              vy: rand(-55, -18),
              life: rand(0.25, 0.55),
              size: rand(0.8, 2.4),
              color: "rgba(150, 255, 220, 0.75)",
              type: "spark"
            });
          }
        }
      }
      if (p.hp >= p.maxHp) {
        p.repairing = false;
        p.skillCooldowns[0] = skillCooldown(sim.hero, 0, p.skillLevels[0]);
        addRing(sim, p.x, p.y, "rgba(150, 255, 220, 0.55)", 50, 0.4, 2);
        addFeed("<b>自维修</b> 完成 · 生命值已满");
      }
    }

    if (p.droneTimer > 0) {
      p.droneTimer = Math.max(0, p.droneTimer - dt);
      p.dronePhase += dt;
      p.droneX = p.x + Math.cos(p.dronePhase * 1.7) * 34;
      p.droneY = p.y - 30 + Math.sin(p.dronePhase * 3.4) * 5;
      p.droneFireCd -= dt;
      const droneTarget = nearestEnemy(sim, p.droneX, p.droneY, 580);
      if (!droneTarget) {
        if (p.droneFireCd < 0) p.droneFireCd = 0;
      } else {
        let shots = 0;
        while (p.droneFireCd <= 0 && shots < 4) {
          p.droneFireCd += 0.01;
          shots++;
          const a = Math.atan2(droneTarget.y - p.droneY, droneTarget.x - p.droneX);
          sim.bullets.push({
            x: p.droneX,
            y: p.droneY,
            px: p.droneX,
            py: p.droneY,
            vx: Math.cos(a) * 1500,
            vy: Math.sin(a) * 1500,
            speed: 1500,
            damage: 1,
            pierce: 0,
            knock: 3,
            life: 0.62,
            maxLife: 0.62,
            width: 1.5,
            color: "#8fe2ff",
            noText: true,
            hitIds: [],
            dead: false,
            fromPlayer: true
          });
          if (settings.particles) {
            addParticle(sim, {
              x: p.droneX + Math.cos(a) * 10,
              y: p.droneY + Math.sin(a) * 10,
              vx: Math.cos(a) * rand(60, 150) + rand(-20, 20),
              vy: Math.sin(a) * rand(60, 150) + rand(-20, 20),
              life: rand(0.08, 0.2),
              size: rand(1, 2.4),
              color: "rgba(176, 236, 255, 0.85)",
              type: "spark"
            });
          }
        }
      }
      if (p.droneTimer <= 0) {
        p.droneTimer = 0;
        p.skillCooldowns[1] = skillCooldown(sim.hero, 1, p.skillLevels[1]);
        addRing(sim, p.droneX, p.droneY, "rgba(143, 226, 255, 0.6)", 36, 0.4, 2);
        addFeed("<b>代理</b> 无人机已销毁 · 技能进入冷却");
        Sound.skill("repair");
      } else {
        p.skillCooldowns[1] = p.droneTimer;
      }
    }

    if (p.laserTimer > 0) {
      p.laserTimer = Math.max(0, p.laserTimer - dt);
      p.laserTick -= dt;
      const range = 980;
      const ex = p.x + Math.cos(p.angle) * range;
      const ey = p.y + Math.sin(p.angle) * range;
      if (p.laserTick <= 0) {
        p.laserTick = 0.1;
        for (const e of sim.enemies) {
          if (e.dead) continue;
          if (distPointToSegment(e.x, e.y, p.x, p.y, ex, ey) <= e.r + 16) {
            damageEnemy(sim, e, 10, { silent: true, noText: true });
            if (settings.particles && Math.random() < 0.45) {
              addParticle(sim, {
                x: e.x + rand(-e.r * 0.4, e.r * 0.4),
                y: e.y + rand(-e.r * 0.4, e.r * 0.4),
                vx: rand(-90, 90),
                vy: rand(-90, 90),
                life: rand(0.12, 0.3),
                size: rand(1, 3),
                color: "rgba(200, 246, 255, 0.9)",
                type: "spark"
              });
            }
          }
        }
        addShake(sim, 0.8);
      }
      if (settings.particles && Math.random() < 0.4) {
        const d = rand(50, range);
        addParticle(sim, {
          x: p.x + Math.cos(p.angle) * d + rand(-12, 12),
          y: p.y + Math.sin(p.angle) * d + rand(-12, 12),
          vx: Math.cos(p.angle) * rand(160, 360),
          vy: Math.sin(p.angle) * rand(160, 360),
          life: rand(0.1, 0.26),
          size: rand(1, 3),
          color: "rgba(190, 242, 255, 0.7)",
          type: "spark"
        });
      }
      if (p.laserTimer <= 0) addFeed("<b>E13协议</b> 激光已终止");
    }

    if (p.fortressTimer > 0) {
      p.fortressTimer = Math.max(0, p.fortressTimer - dt);
      p.fortressPulse -= dt;
      if (p.fortressPulse <= 0) {
        p.fortressPulse = 1.15;
        const lv = p.skillLevels[2];
        const radius = 155;
        for (const e of sim.enemies) {
          if (e.dead) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d <= radius + e.r) {
            damageEnemy(sim, e, 45 + lv * 12, {
              knock: 38,
              knockAngle: Math.atan2(e.y - p.y, e.x - p.x),
              color: "#e0efa4"
            });
          }
        }
        addRing(sim, p.x, p.y, "rgba(217, 239, 150, 0.5)", radius, 0.35, 2);
      }
    }

    if (p.reloadTimer > 0) {
      p.reloadTimer -= dt;
      if (p.reloadTimer <= 0) {
        p.reloadTimer = 0;
        finishReload(sim);
      }
    }

    if (!sim.demo && settings.devSkillCd) {
      p.skillCooldowns[0] = 0;
      p.skillCooldowns[1] = 0;
    }
  }

  function updatePlayer(sim, dt) {
    const p = sim.player;
    if (p.dead) return;
    const hero = sim.hero;

    let input = moveInputVector();
    if (sim.demo) input = sim.demoInput;
    p.moveX = input.x;
    p.moveY = input.y;

    if (p.rollTimer > 0) {
      p.rollTimer = Math.max(0, p.rollTimer - dt);
      p.x += p.rollVX * dt;
      p.y += p.rollVY * dt;
      p.moving = 1;
      if (settings.particles && Math.random() < 0.8) {
        addParticle(sim, {
          x: p.x + rand(-6, 6),
          y: p.y + rand(-6, 6),
          vx: rand(-20, 20),
          vy: rand(-20, 20),
          life: rand(0.2, 0.4),
          size: rand(1.5, 3.2),
          color: "rgba(242, 204, 139, 0.35)",
          type: "dust"
        });
      }
    } else {
      const mag = Math.hypot(input.x, input.y);
      p.moving = mag > 0 ? 1 : 0;
      if (mag > 0) {
        p.x += input.x * p.speed * dt;
        p.y += input.y * p.speed * dt;
        p.walkTime += dt * 8.5;
        p.dustTimer -= dt;
        if (p.dustTimer <= 0 && settings.particles) {
          p.dustTimer = 0.075;
          addParticle(sim, {
            x: p.x - input.x * 8 + rand(-4, 4),
            y: p.y - input.y * 8 + rand(-4, 4),
            vx: -input.x * rand(10, 35) + rand(-10, 10),
            vy: -input.y * rand(10, 35) + rand(-10, 10),
            life: rand(0.3, 0.6),
            size: rand(2, 4.6),
            color: "rgba(205, 168, 108, 0.27)",
            type: "dust"
          });
        }
      }
    }

    resolveCacti(sim, p, p.r);

    const moveDx = p.x - p.trackX;
    const moveDy = p.y - p.trackY;
    if (moveDx * moveDx + moveDy * moveDy > 23 * 23) {
      const a = Math.atan2(moveDy, moveDx);
      const side = a + Math.PI / 2;
      sim.tracks.push({
        x: p.x - Math.cos(a) * 3 + Math.cos(side) * rand(-4, 4),
        y: p.y - Math.sin(a) * 3 + Math.sin(side) * rand(-4, 4),
        angle: a,
        life: 12,
        maxLife: 12
      });
      if (sim.tracks.length > 100) sim.tracks.shift();
      p.trackX = p.x;
      p.trackY = p.y;
    }

    if (sim.demo) {
      if (sim.demoAim) p.angle = angleLerp(p.angle, sim.demoAim, Math.min(1, dt * 12));
    } else if (IS_TOUCH) {
      if (touchInput.aiming) {
        const stickAngle = Math.atan2(touchInput.aimY, touchInput.aimX);
        const target = aimAssistTarget(sim, p, stickAngle, 0.5, 640);
        const desired = target ? Math.atan2(target.y - p.y, target.x - p.x) : stickAngle;
        p.angle = angleLerp(p.angle, desired, Math.min(1, dt * 20));
      }
    } else if (mouse.inside) {
      const aim = screenToWorld(sim, mouse.x, mouse.y);
      p.angle = Math.atan2(aim.y - p.y, aim.x - p.x);
    }

    const combatReady = run && run.phase === "combat" && !run.paused && App.view === "run" && !App.modal;
    const shouldFire = sim.demo
      ? sim.aiFire
      : IS_TOUCH
        ? touchInput.firing && combatReady
        : mouse.down && combatReady;
    if (shouldFire) tryFire(sim);
  }

  /* ---------------------------------------------------------
     Enemy logic
     --------------------------------------------------------- */
  function updateEnemies(sim, dt) {
    const p = sim.player;
    for (const e of sim.enemies) {
      if (e.dead) continue;
      e.walkTime += dt;
      e.flash = Math.max(0, e.flash - dt);
      e.lunge = Math.max(0, e.lunge - dt);
      e.attackCd = Math.max(0, e.attackCd - dt);

      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.burnTick -= dt;
        if (e.burnTick <= 0) {
          e.burnTick = 0.5;
          damageEnemy(sim, e, e.burnDps * 0.5, { silent: true, noText: true });
          if (settings.particles && Math.random() < 0.7) {
            addParticle(sim, {
              x: e.x + rand(-e.r * 0.5, e.r * 0.5),
              y: e.y + rand(-e.r * 0.5, e.r * 0.5),
              vx: rand(-12, 12),
              vy: rand(-70, -25),
              life: rand(0.2, 0.5),
              size: rand(1, 3.5),
              color: "rgba(255, 139, 58, 0.8)",
              type: "fire"
            });
          }
        }
      }
      if (e.dead) continue;

      if (e.frozen > 0) e.frozen = Math.max(0, e.frozen - dt);
      if (e.stunTimer > 0) e.stunTimer = Math.max(0, e.stunTimer - dt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);

      let tx = p.x;
      let ty = p.y;
      let targetIsDecoy = false;
      let targetDecoy = null;
      if (!sim.demo && sim.decoys.length) {
        let best = null;
        let bestD = 520;
        for (const d of sim.decoys) {
          const dd = Math.hypot(d.x - e.x, d.y - e.y);
          if (dd < bestD) {
            bestD = dd;
            best = d;
          }
        }
        if (best) {
          tx = best.x;
          ty = best.y;
          targetIsDecoy = true;
          targetDecoy = best;
        }
      }

      const dx = tx - e.x;
      const dy = ty - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.angle = Math.atan2(dy, dx);

      if (e.boss) {
        if (e.slamWindup > 0 && (e.frozen > 0 || e.stunTimer > 0)) {
          e.slamWindup = 0;
        } else if (e.slamWindup > 0) {
          e.slamWindup -= dt;
          if (e.slamWindup <= 0) {
            const radius = 215;
            if (!sim.demo && Math.hypot(p.x - e.x, p.y - e.y) <= radius + p.r) {
              damagePlayer(sim, e.damage * 0.82, e);
            }
            addRing(sim, e.x, e.y, "rgba(226, 96, 58, 0.75)", radius, 0.65, 5);
            for (let i = 0; i < 34; i++) {
              const a = rand(0, TAU);
              addParticle(sim, {
                x: e.x,
                y: e.y,
                vx: Math.cos(a) * rand(90, 310),
                vy: Math.sin(a) * rand(90, 310),
                life: rand(0.3, 0.8),
                size: rand(2, 7),
                color: "rgba(177, 120, 76, 0.6)",
                type: "dust"
              });
            }
            addShake(sim, 14);
            Sound.explosion(false);
          }
        } else if (e.frozen <= 0 && e.stunTimer <= 0) {
          e.slamCd -= dt;
          if (e.slamCd <= 0 && dist < 560) {
            e.slamCd = 5.7;
            e.slamWindup = 0.8;
            addFeed("<b>沙暴屠夫</b> 正在蓄力震地", true);
          }
        }
      }

      const canMove = e.frozen <= 0 && e.stunTimer <= 0 && e.slamWindup <= 0;
      if (canMove) {
        const speed = e.speed * (e.slowTimer > 0 ? 0.47 : 1) * (e.def.ranged ? 0.9 : 1);
        let vx = 0;
        let vy = 0;

        if (targetIsDecoy) {
          if (dist > 24) {
            vx = dx / dist;
            vy = dy / dist;
          }
        } else if (e.def.ranged) {
          if (dist > 292) {
            vx = dx / dist;
            vy = dy / dist;
          } else if (dist < 205) {
            vx = -dx / dist;
            vy = -dy / dist;
          }
        } else {
          vx = dx / dist;
          vy = dy / dist;
        }

        if (e.boss) {
          vx *= 1.02;
          vy *= 1.02;
        }

        for (const c of sim.visibleCacti) {
          const ox = e.x - c.x;
          const oy = e.y - c.y;
          const od = Math.hypot(ox, oy);
          const safe = e.r + c.r + 42;
          if (od < safe && od > 0.01) {
            const force = (safe - od) / safe;
            vx += (ox / od) * force * 1.25;
            vy += (oy / od) * force * 1.25;
          }
        }

        const vMag = Math.hypot(vx, vy);
        if (vMag > 1) {
          vx /= vMag;
          vy /= vMag;
        }
        e.x += vx * speed * dt;
        e.y += vy * speed * dt;
        resolveCacti(sim, e, e.r);
      }

      if (e.knockT > 0) {
        e.x += e.knockVX * dt;
        e.y += e.knockVY * dt;
        e.knockT -= dt;
        resolveCacti(sim, e, e.r);
      }

      if (p.blackShieldTimer > 0) {
        const bx = e.x - p.x;
        const by = e.y - p.y;
        const bd = Math.hypot(bx, by);
        const minD = BLACK_SHIELD_R + e.r;
        if (bd < minD) {
          const nx = bd > 0.001 ? bx / bd : 1;
          const ny = bd > 0.001 ? by / bd : 0;
          e.x = p.x + nx * minD;
          e.y = p.y + ny * minD;
          resolveCacti(sim, e, e.r);
          if (settings.particles && Math.random() < 0.3) {
            addParticle(sim, {
              x: p.x + nx * BLACK_SHIELD_R + rand(-5, 5),
              y: p.y + ny * BLACK_SHIELD_R + rand(-5, 5),
              vx: nx * rand(20, 90) + rand(-30, 30),
              vy: ny * rand(20, 90) + rand(-30, 30),
              life: rand(0.18, 0.4),
              size: rand(1, 2.6),
              color: "rgba(190, 160, 255, 0.8)",
              type: "spark"
            });
          }
        }
      }

      if (e.frozen <= 0 && e.stunTimer <= 0) {
        if (targetIsDecoy && targetDecoy) {
          if (dist < e.r + targetDecoy.r + 5 && e.attackCd <= 0) {
            e.attackCd = e.boss ? 1.3 : 0.8;
            targetDecoy.hp -= e.damage;
            e.lunge = 0.17;
            addParticle(sim, {
              x: targetDecoy.x + rand(-6, 6),
              y: targetDecoy.y + rand(-6, 6),
              vx: rand(-40, 40),
              vy: rand(-40, 40),
              life: 0.25,
              size: 3,
              color: "rgba(255, 219, 125, 0.8)",
              type: "spark"
            });
            if (targetDecoy.hp <= 0) {
              targetDecoy.life = 0;
              addRing(sim, targetDecoy.x, targetDecoy.y, "rgba(255, 221, 138, 0.5)", 42, 0.3, 2);
            }
          }
        } else if (e.def.ranged) {
          if (e.attackCd <= 0 && dist < 640 && dist > 130) {
            e.attackCd = rand(2.1, 3.1);
            const a = Math.atan2(p.y - e.y, p.x - e.x);
            sim.eBullets.push({
              x: e.x + Math.cos(a) * (e.r + 5),
              y: e.y + Math.sin(a) * (e.r + 5),
              vx: Math.cos(a) * 325,
              vy: Math.sin(a) * 325,
              r: 7,
              damage: e.damage,
              life: 3,
              color: "rgba(168, 216, 74, 0.9)",
              owner: e
            });
            e.lunge = 0.15;
          }
        } else if (!e.boss || e.slamWindup <= 0) {
          if (dist < e.r + p.r + 4 && e.attackCd <= 0) {
            e.attackCd = e.boss ? 1.15 : e.def.id === "runner" ? 0.62 : 0.9;
            e.lunge = 0.2;
            damagePlayer(sim, e.damage, e);
            addParticle(sim, {
              x: p.x + rand(-8, 8),
              y: p.y + rand(-8, 8),
              vx: rand(-70, 70),
              vy: rand(-70, 70),
              life: 0.3,
              size: 3,
              color: "rgba(167, 70, 50, 0.75)",
              type: "blood"
            });
          }
        }
      }
    }

    for (let i = 0; i < sim.enemies.length; i++) {
      const a = sim.enemies[i];
      if (a.dead) continue;
      for (let j = i + 1; j < sim.enemies.length; j++) {
        const b = sim.enemies[j];
        if (b.dead) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const min = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0 && d2 < min * min) {
          const d = Math.sqrt(d2);
          const push = (min - d) * 0.5;
          a.x -= (dx / d) * push;
          a.y -= (dy / d) * push;
          b.x += (dx / d) * push;
          b.y += (dy / d) * push;
        }
      }
    }

    sim.enemies = sim.enemies.filter((e) => !e.dead);
  }

  /* ---------------------------------------------------------
     Projectiles, bullets and zones
     --------------------------------------------------------- */
  function updateProjectiles(sim, dt) {
    for (let i = sim.projectiles.length - 1; i >= 0; i--) {
      const proj = sim.projectiles[i];
      proj.t += dt / proj.duration;
      const t = Math.min(1, proj.t);
      proj.x = lerp(proj.sx, proj.tx, t);
      proj.y = lerp(proj.sy, proj.ty, t);
      proj.height = Math.sin(t * Math.PI) * (proj.arc || 88);
      const isCoreProj = proj.type === "gravcore" || proj.type === "blastcore";
      const isEmberProj = proj.type === "emberfire" || proj.type === "gasmire";
      if (settings.particles && (proj.type === "molotov" || isCoreProj || isEmberProj || proj.type === "hellfire")) {
        addParticle(sim, {
          x: proj.x + rand(-3, 3),
          y: proj.y + rand(-3, 3) - proj.height,
          vx: rand(-8, 8),
          vy: rand(-12, 4),
          life: rand(0.18, 0.4),
          size: rand(1.2, 3),
          color: proj.type === "hellfire"
            ? "rgba(255, 158, 76, 0.75)"
            : proj.type === "emberfire"
              ? "rgba(255, 140, 55, 0.7)"
              : proj.type === "gasmire"
                ? "rgba(168, 204, 112, 0.6)"
                : isCoreProj
                  ? proj.type === "blastcore"
                    ? "rgba(255, 145, 232, 0.75)"
                    : "rgba(196, 140, 255, 0.75)"
                  : "rgba(255, 140, 55, 0.7)",
          type: isCoreProj ? "spark" : proj.type === "gasmire" ? "smoke" : "fire"
        });
      }
      if (t >= 1) {
        landProjectile(sim, proj);
        sim.projectiles.splice(i, 1);
      }
    }
  }

  function updateShrapnels(sim, dt) {
    for (let i = sim.shrapnels.length - 1; i >= 0; i--) {
      const s = sim.shrapnels[i];
      s.life -= dt;
      s.travel += Math.hypot(s.vx, s.vy) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const drag = Math.pow(0.985, dt * 60);
      s.vx *= drag;
      s.vy *= drag;
      s.angle = Math.atan2(s.vy, s.vx);
      let hit = false;
      if (s.travel >= HELLFIRE_SHRAPNEL_ARM) {
        for (const e of sim.enemies) {
          if (e.dead || s.hitIds.includes(e.id)) continue;
          if (Math.hypot(e.x - s.x, e.y - s.y) <= e.r + 5) {
            s.hitIds.push(e.id);
            damageEnemy(sim, e, HELLFIRE_SHRAPNEL_DAMAGE, {
              color: "#ffcf7a",
              noUltCharge: true,
              knock: 8,
              knockAngle: s.angle
            });
            for (let k = 0; k < 5; k++) {
              const a = s.angle + Math.PI + rand(-0.9, 0.9);
              addParticle(sim, {
                x: s.x,
                y: s.y,
                vx: Math.cos(a) * rand(60, 200),
                vy: Math.sin(a) * rand(60, 200),
                life: rand(0.12, 0.32),
                size: rand(1, 2.8),
                color: "rgba(255, 214, 140, 0.9)",
                type: "spark"
              });
            }
            Sound.hit();
            hit = true;
            break;
          }
        }
      }
      if (hit || s.life <= 0) sim.shrapnels.splice(i, 1);
    }
  }

  function updateShockwaves(sim, dt) {
    for (let i = sim.waves.length - 1; i >= 0; i--) {
      const w = sim.waves[i];
      w.dist += w.speed * dt;
      const fx = w.x0 + Math.cos(w.a) * w.dist;
      const fy = w.y0 + Math.sin(w.a) * w.dist;
      for (const e of sim.enemies) {
        if (e.dead || w.hit[e.id]) continue;
        if (Math.hypot(e.x - fx, e.y - fy) <= w.width + e.r) {
          w.hit[e.id] = true;
          damageEnemy(sim, e, w.damage, { knock: w.knock, knockAngle: w.a, color: "#cbb4ff" });
          e.stunTimer = Math.max(e.stunTimer, e.boss ? 0.08 : w.stun);
        }
      }
      if (settings.particles) {
        for (let k = 0; k < 2; k++) {
          const off = rand(-w.width * 0.7, w.width * 0.7);
          addParticle(sim, {
            x: fx + Math.cos(w.a + Math.PI / 2) * off + rand(-6, 6),
            y: fy + Math.sin(w.a + Math.PI / 2) * off + rand(-6, 6),
            vx: Math.cos(w.a) * rand(40, 140) + rand(-30, 30),
            vy: Math.sin(w.a) * rand(40, 140) + rand(-30, 30),
            life: rand(0.18, 0.42),
            size: rand(1.5, 4),
            color: "rgba(196, 168, 255, 0.75)",
            type: "spark"
          });
        }
      }
      if (w.dist >= w.maxDist) sim.waves.splice(i, 1);
    }
  }

  function updateZones(sim, dt) {
    for (let i = sim.zones.length - 1; i >= 0; i--) {
      const z = sim.zones[i];
      z.life -= dt;
      z.tick -= dt;
      if (z.type === "fire") {
        if (z.tick <= 0) {
          z.tick = 0.3;
          for (const e of sim.enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - z.x, e.y - z.y) <= z.r + e.r * 0.7) {
              e.burnTimer = Math.max(e.burnTimer, 1.1);
              e.burnDps = Math.max(e.burnDps, z.dps);
              e.burnTick = Math.min(e.burnTick, 0.12);
              e.slowTimer = Math.max(e.slowTimer, 0.6);
            }
          }
        }
        if (settings.particles && Math.random() < 0.65) {
          const a = rand(0, TAU);
          const rr = rand(8, z.r);
          addParticle(sim, {
            x: z.x + Math.cos(a) * rr,
            y: z.y + Math.sin(a) * rr,
            vx: rand(-12, 12),
            vy: rand(-80, -25),
            life: rand(0.25, 0.7),
            size: rand(2, 6),
            color: Math.random() > 0.35 ? "rgba(255, 142, 50, 0.62)" : "rgba(72, 57, 38, 0.5)",
            type: "fire"
          });
        }
      } else if (z.type === "emberfire") {
        if (z.tick <= 0) {
          z.tick = 0.2;
          for (const e of sim.enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - z.x, e.y - z.y) <= z.r + e.r * 0.7) {
              damageEnemy(sim, e, z.dps * 0.2, { silent: true, noText: true });
              e.burnTimer = Math.max(e.burnTimer, EMBER_BURN_LIFE);
              e.burnDps = Math.max(e.burnDps, EMBER_BURN_DPS);
              e.burnTick = Math.min(e.burnTick, 0.12);
            }
          }
        }
        if (settings.particles && Math.random() < 0.7) {
          const a = rand(0, TAU);
          const rr = rand(10, z.r);
          addParticle(sim, {
            x: z.x + Math.cos(a) * rr,
            y: z.y + Math.sin(a) * rr,
            vx: rand(-12, 12),
            vy: rand(-90, -30),
            life: rand(0.3, 0.85),
            size: rand(2, 6.5),
            color: Math.random() > 0.4 ? "rgba(255, 132, 48, 0.68)" : "rgba(255, 206, 120, 0.52)",
            type: "fire"
          });
        }
      } else if (z.type === "gas") {
        if (z.tick <= 0) {
          z.tick = 0.2;
          for (const e of sim.enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - z.x, e.y - z.y) <= z.r + e.r * 0.7) {
              damageEnemy(sim, e, z.dps * 0.2, { silent: true, noText: true, color: "#c8f09a" });
            }
          }
        }
        if (settings.particles && Math.random() < 0.55) {
          const a = rand(0, TAU);
          const rr = rand(10, z.r);
          addParticle(sim, {
            x: z.x + Math.cos(a) * rr,
            y: z.y + Math.sin(a) * rr,
            vx: rand(-18, 18),
            vy: rand(-36, -6),
            life: rand(0.7, 1.5),
            size: rand(3, 8),
            color: Math.random() > 0.5 ? "rgba(166, 204, 102, 0.34)" : "rgba(96, 132, 62, 0.38)",
            type: "smoke",
            drag: 0.96,
            grow: 8
          });
        }
      } else if (z.type === "toxic") {
        if (z.tick <= 0) {
          z.tick = 0.2;
          for (const e of sim.enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - z.x, e.y - z.y) <= z.r + e.r * 0.7) {
              damageEnemy(sim, e, z.dps * 0.2, { silent: true, noText: true, color: "#c8ff8a" });
            }
          }
        }
        if (settings.particles && Math.random() < 0.7) {
          const a = rand(0, TAU);
          const rr = rand(10, z.r);
          addParticle(sim, {
            x: z.x + Math.cos(a) * rr,
            y: z.y + Math.sin(a) * rr,
            vx: rand(-26, 26),
            vy: rand(-48, -10),
            life: rand(0.7, 1.5),
            size: rand(4, 10),
            color: Math.random() > 0.5 ? "rgba(150, 214, 96, 0.42)" : "rgba(118, 84, 152, 0.4)",
            type: "smoke",
            drag: 0.95,
            grow: 10
          });
        }
      }
      if (z.life <= 0) sim.zones.splice(i, 1);
    }
    mergeEmberZones(sim);
  }

  function mergeEmberZones(sim) {
    let changed = true;
    while (changed) {
      changed = false;
      outer:
      for (let i = 0; i < sim.zones.length; i++) {
        const f = sim.zones[i];
        if (f.type !== "emberfire") continue;
        for (let j = 0; j < sim.zones.length; j++) {
          if (j === i) continue;
          const g = sim.zones[j];
          if (g.type !== "gas") continue;
          if (Math.hypot(f.x - g.x, f.y - g.y) >= f.r + g.r) continue;
          const mx = (f.x * g.r + g.x * f.r) / (f.r + g.r);
          const my = (f.y * g.r + g.y * f.r) / (f.r + g.r);
          const radius = Math.max(f.r, g.r);
          sim.zones.splice(Math.max(i, j), 1);
          sim.zones.splice(Math.min(i, j), 1);
          sim.zones.push({
            type: "toxic",
            x: mx,
            y: my,
            r: radius,
            life: EMBER_TOXIC_LIFE,
            maxLife: EMBER_TOXIC_LIFE,
            dps: EMBER_TOXIC_DPS,
            tick: 0,
            phase: rand(0, TAU)
          });
          addRing(sim, mx, my, "rgba(190, 238, 122, 0.85)", radius, 0.7, 4);
          addRing(sim, mx, my, "rgba(160, 96, 196, 0.55)", radius * 0.6, 0.5, 2);
          for (let k = 0; k < 46; k++) {
            const a = rand(0, TAU);
            const rr = rand(10, radius * 0.8);
            addParticle(sim, {
              x: mx + Math.cos(a) * rr,
              y: my + Math.sin(a) * rr,
              vx: Math.cos(a) * rand(20, 120),
              vy: Math.sin(a) * rand(20, 120) - rand(10, 50),
              life: rand(0.6, 1.5),
              size: rand(4, 10),
              color: k % 2 === 0 ? "rgba(164, 224, 108, 0.58)" : "rgba(136, 92, 170, 0.52)",
              type: "smoke",
              drag: 0.94,
              grow: 10
            });
          }
          addScreenFlash(sim, "rgba(150, 210, 110, 0.14)", 0.24);
          addShake(sim, 6);
          addFeed("<b>剧毒烟雾</b> 形成 · 每秒 20 伤害 · 7 秒");
          Sound.skill("gasmire");
          changed = true;
          break outer;
        }
      }
    }
  }

  function updateCores(sim, dt) {
    for (let i = sim.cores.length - 1; i >= 0; i--) {
      const c = sim.cores[i];
      c.age += dt;
      c.life -= dt;
      if (c.kind === "grav") {
        const R = c.pullRadius;
        const pullSpeed = 230;
        for (const e of sim.enemies) {
          if (e.dead) continue;
          const dx = c.x - e.x;
          const dy = c.y - e.y;
          const d = Math.hypot(dx, dy);
          if (d <= R + e.r) {
            e.stunTimer = Math.max(e.stunTimer, 0.2);
            const stop = e.r + 16;
            if (d > stop) {
              const step = Math.min(d - stop, pullSpeed * dt * (e.boss ? 0.22 : 1));
              e.x += (dx / d) * step;
              e.y += (dy / d) * step;
              resolveCacti(sim, e, e.r);
            }
          }
        }
        if (settings.particles && Math.random() < 0.7) {
          const a = rand(0, TAU);
          const rr = rand(40, R);
          addParticle(sim, {
            x: c.x + Math.cos(a) * rr,
            y: c.y + Math.sin(a) * rr,
            vx: -Math.cos(a) * rand(120, 240) + rand(-30, 30),
            vy: -Math.sin(a) * rand(120, 240) + rand(-30, 30),
            life: rand(0.2, 0.45),
            size: rand(1, 2.8),
            color: "rgba(205, 160, 255, 0.7)",
            type: "spark",
            drag: 0.98
          });
        }
        if (c.life <= 0) {
          for (const e of sim.enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - c.x, e.y - c.y) <= R + e.r) {
              e.stunTimer = 0;
              damageEnemy(sim, e, GRAV_CORE_DAMAGE, { color: "#d9b3ff" });
            }
          }
          addRing(sim, c.x, c.y, "rgba(206, 158, 255, 0.85)", R, 0.5, 4);
          addRing(sim, c.x, c.y, "rgba(242, 228, 255, 0.55)", 54, 0.35, 2);
          for (let k = 0; k < 36; k++) {
            const a = rand(0, TAU);
            addParticle(sim, {
              x: c.x + Math.cos(a) * rand(4, 28),
              y: c.y + Math.sin(a) * rand(4, 28),
              vx: Math.cos(a) * rand(60, 260),
              vy: Math.sin(a) * rand(60, 260),
              life: rand(0.25, 0.7),
              size: rand(1.2, 4),
              color: k % 4 === 0 ? "rgba(250, 240, 255, 0.9)" : "rgba(197, 130, 255, 0.8)",
              type: "spark"
            });
          }
          addScreenFlash(sim, "rgba(180, 110, 255, 0.1)", 0.16);
          addShake(sim, 5);
          Sound.explosion(false);
          addFeed("<b>核心引力</b> · 核心解体");
          sim.cores.splice(i, 1);
        }
      } else if (c.kind === "blast") {
        if (settings.particles && Math.random() < 0.5) {
          const a = rand(0, TAU);
          addParticle(sim, {
            x: c.x + Math.cos(a) * rand(8, 26),
            y: c.y + Math.sin(a) * rand(8, 26),
            vx: rand(-20, 20),
            vy: rand(-90, -20),
            life: rand(0.18, 0.4),
            size: rand(1.2, 3),
            color: "rgba(255, 168, 236, 0.8)",
            type: "spark"
          });
        }
        if (c.life <= 0) {
          for (const e of sim.enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - c.x, e.y - c.y) <= c.radius + e.r) {
              damageEnemy(sim, e, BLAST_CORE_DAMAGE, { color: "#ffc4f4" });
            }
          }
          addRing(sim, c.x, c.y, "rgba(255, 150, 236, 0.9)", c.radius, 0.55, 5);
          addRing(sim, c.x, c.y, "rgba(255, 226, 252, 0.6)", c.radius * 0.55, 0.35, 3);
          addRing(sim, c.x, c.y, "rgba(176, 96, 255, 0.4)", c.radius * 0.3, 0.3, 2);
          for (let k = 0; k < 54; k++) {
            const a = rand(0, TAU);
            const spd = rand(60, 380);
            addParticle(sim, {
              x: c.x + Math.cos(a) * rand(4, 24),
              y: c.y + Math.sin(a) * rand(4, 24),
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              life: rand(0.25, 0.9),
              size: rand(1.4, 5.4),
              color: k % 5 === 0 ? "rgba(255, 245, 255, 0.9)" : k % 2 === 0 ? "rgba(255, 130, 226, 0.8)" : "rgba(170, 90, 255, 0.8)",
              type: k % 3 === 0 ? "smoke" : "spark"
            });
          }
          addScreenFlash(sim, "rgba(210, 100, 255, 0.2)", 0.22);
          addShake(sim, 14);
          Sound.explosion(true);
          addFeed("<b>核心引爆</b> · 引爆！");
          sim.cores.splice(i, 1);
        }
      }
    }

    for (let i = sim.annihBlasts.length - 1; i >= 0; i--) {
      const b = sim.annihBlasts[i];
      b.t -= dt;
      for (const e of sim.enemies) {
        if (e.dead) continue;
        const dx = b.x - e.x;
        const dy = b.y - e.y;
        const d = Math.hypot(dx, dy);
        if (d <= b.pullRadius + e.r && d > e.r + 10) {
          const step = Math.min(d - (e.r + 8), 520 * dt * (e.boss ? 0.22 : 1));
          e.x += (dx / d) * step;
          e.y += (dy / d) * step;
          resolveCacti(sim, e, e.r);
        }
      }
      if (settings.particles && Math.random() < 0.8) {
        const a = rand(0, TAU);
        const rr = rand(30, b.pullRadius);
        addParticle(sim, {
          x: b.x + Math.cos(a) * rr,
          y: b.y + Math.sin(a) * rr,
          vx: -Math.cos(a) * rand(160, 320),
          vy: -Math.sin(a) * rand(160, 320),
          life: rand(0.14, 0.3),
          size: rand(1, 2.8),
          color: "rgba(216, 170, 255, 0.8)",
          type: "spark",
          drag: 0.98
        });
      }
      if (b.t <= 0) {
        for (const e of sim.enemies) {
          if (e.dead) continue;
          if (Math.hypot(e.x - b.x, e.y - b.y) <= b.radius + e.r) {
            damageEnemy(sim, e, ANNIH_BLAST_DAMAGE, { color: "#f0c2ff", noUltCharge: true });
          }
        }
        addRing(sim, b.x, b.y, "rgba(214, 139, 255, 0.9)", b.radius, 0.5, 5);
        addRing(sim, b.x, b.y, "rgba(255, 226, 255, 0.55)", b.radius * 0.55, 0.32, 3);
        for (let k = 0; k < 40; k++) {
          const a = rand(0, TAU);
          const spd = rand(50, 300);
          addParticle(sim, {
            x: b.x,
            y: b.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            life: rand(0.22, 0.75),
            size: rand(1.2, 4.8),
            color: k % 4 === 0 ? "rgba(250, 238, 255, 0.9)" : "rgba(196, 120, 255, 0.8)",
            type: k % 3 === 0 ? "smoke" : "spark"
          });
        }
        addScreenFlash(sim, "rgba(170, 90, 255, 0.14)", 0.18);
        addShake(sim, 9);
        Sound.explosion(false);
        sim.annihBlasts.splice(i, 1);
      }
    }
  }

  function updateDecoys(sim, dt) {
    for (let i = sim.decoys.length - 1; i >= 0; i--) {
      const d = sim.decoys[i];
      d.life -= dt;
      d.pulse -= dt;
      if (d.pulse <= 0) {
        d.pulse = 0.9;
        addRing(sim, d.x, d.y, "rgba(248, 222, 144, 0.32)", 175, 0.8, 1);
      }
      if (d.life <= 0 || d.hp <= 0) {
        addRing(sim, d.x, d.y, "rgba(248, 222, 144, 0.3)", 32, 0.3, 2);
        sim.decoys.splice(i, 1);
      }
    }
  }

  function updateEnemyBullets(sim, dt) {
    const p = sim.player;
    for (let i = sim.eBullets.length - 1; i >= 0; i--) {
      const b = sim.eBullets[i];
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (!settings.particles || Math.random() > 0.35) {
        addParticle(sim, {
          x: b.x,
          y: b.y,
          vx: rand(-10, 10),
          vy: rand(-10, 10),
          life: 0.22,
          size: rand(1, 2.6),
          color: "rgba(167, 219, 77, 0.6)",
          type: "acid"
        });
      }
      let dead = b.life <= 0;
      if (!dead && p.blackShieldTimer > 0) {
        const sdx = b.x - p.x;
        const sdy = b.y - p.y;
        if (sdx * sdx + sdy * sdy < (BLACK_SHIELD_R + b.r) ** 2) {
          dead = true;
          addRing(sim, b.x, b.y, "rgba(167, 139, 250, 0.5)", 22, 0.25, 2);
        }
      }
      if (!dead) {
        for (const c of sim.visibleCacti) {
          if ((b.x - c.x) ** 2 + (b.y - c.y) ** 2 < (c.r + b.r) ** 2) {
            dead = true;
            break;
          }
        }
      }
      if (!dead && !p.dead) {
        const dx = b.x - p.x;
        const dy = b.y - p.y;
        if (dx * dx + dy * dy < (p.r + b.r) ** 2) {
          damagePlayer(sim, b.damage, b.owner);
          dead = true;
        }
      }
      if (dead) sim.eBullets.splice(i, 1);
    }
  }

  function updatePlayerBullets(sim, dt) {
    for (let i = sim.bullets.length - 1; i >= 0; i--) {
      const b = sim.bullets[i];
      if (b.dead) {
        sim.bullets.splice(i, 1);
        continue;
      }
      b.life -= dt;
      if (b.life <= 0) {
        sim.bullets.splice(i, 1);
        continue;
      }
      b.px = b.x;
      b.py = b.y;
      const travel = b.speed * dt;
      const steps = Math.max(1, Math.ceil(travel / 16));
      const stepX = (b.vx * dt) / steps;
      const stepY = (b.vy * dt) / steps;
      let consumed = false;

      for (let s = 0; s < steps && !consumed; s++) {
        b.x += stepX;
        b.y += stepY;

        for (const c of sim.visibleCacti) {
          const rr = c.r + 1;
          if ((b.x - c.x) ** 2 + (b.y - c.y) ** 2 < rr * rr) {
            consumed = true;
            b.dead = true;
            if (settings.particles) {
              for (let k = 0; k < 5; k++) {
                addParticle(sim, {
                  x: b.x,
                  y: b.y,
                  vx: rand(-60, 60),
                  vy: rand(-60, 60),
                  life: rand(0.15, 0.4),
                  size: rand(1, 3),
                  color: "rgba(102, 122, 72, 0.65)",
                  type: "dust"
                });
              }
            }
            break;
          }
        }
        if (consumed) break;

        for (const e of sim.enemies) {
          if (e.dead || b.hitIds.indexOf(e.id) !== -1) continue;
          const rr = e.r + 2;
          if ((b.x - e.x) ** 2 + (b.y - e.y) ** 2 < rr * rr) {
            b.hitIds.push(e.id);
            damageEnemy(sim, e, b.damage, {
              knock: b.knock,
              knockAngle: Math.atan2(b.vy, b.vx),
              color: b.color,
              noText: b.noText,
              noUltCharge: b.annih
            });
            if (b.annih) annihBulletBlast(sim, e.x, e.y);
            b.pierce--;
            if (settings.particles) {
              const hitAngle = Math.atan2(b.vy, b.vx);
              for (let k = 0; k < 4; k++) {
                addParticle(sim, {
                  x: b.x,
                  y: b.y,
                  vx: Math.cos(hitAngle) * rand(20, 110) + rand(-30, 30),
                  vy: Math.sin(hitAngle) * rand(20, 110) + rand(-30, 30),
                  life: rand(0.12, 0.35),
                  size: rand(1, 2.8),
                  color: b.annih ? "rgba(214, 160, 255, 0.85)" : "rgba(255, 214, 136, 0.7)",
                  type: "spark"
                });
              }
            }
            Sound.hit();
            if (b.pierce < 0) {
              b.dead = true;
              consumed = true;
            }
            break;
          }
        }
      }
      if (b.dead) sim.bullets.splice(i, 1);
    }
  }

  function updatePickups(sim, dt) {
    const p = sim.player;
    for (let i = sim.pickups.length - 1; i >= 0; i--) {
      const d = sim.pickups[i];
      d.age += dt;
      d.life -= dt;
      if (d.dead || d.life <= 0) {
        sim.pickups.splice(i, 1);
        continue;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vx *= Math.pow(0.93, dt * 60);
      d.vy *= Math.pow(0.93, dt * 60);
      const dx = p.x - d.x;
      const dy = p.y - d.y;
      const dist = Math.hypot(dx, dy) || 1;
      const magnetRange = sim.demo ? 500 : 190;
      if (dist < magnetRange) {
        const pull = clamp((1 - dist / magnetRange) * 900, 120, 880);
        d.vx += (dx / dist) * pull * dt;
        d.vy += (dy / dist) * pull * dt;
      }
      if (dist < 25) collectPickup(sim, d);
    }
  }

  /* ---------------------------------------------------------
     Demo AI
     --------------------------------------------------------- */
  function setupDemo() {
    demo = createSimulation(HEROES[0], true);
    demo.camera.x = 0;
    demo.camera.y = 0;
    demo.player.x = 320;
    demo.player.y = -180;
    demo.player.armor = demo.player.maxArmor;
    demo.player.ultCharge = 18;
    for (let i = 0; i < 7; i++) {
      const type = i === 2 ? "runner" : i === 4 ? "brute" : "walker";
      spawnEnemy(demo, type, { demo: true });
    }
  }

  function updateDemo(dt) {
    if (!demo) return;
    const sim = demo;
    const p = sim.player;
    sim.time += dt;

    let nearest = null;
    let nearestD = Infinity;
    for (const e of sim.enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < nearestD) {
        nearestD = d;
        nearest = e;
      }
    }

    if (nearest) {
      const dx = nearest.x - p.x;
      const dy = nearest.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      const toward = dist > 430 ? 0.85 : dist < 245 ? -0.95 : 0.05;
      const strafe = Math.sin(sim.time * 0.58) > 0 ? 1 : -1;
      const inputX = (dx / dist) * toward + (-dy / dist) * strafe * 0.92;
      const inputY = (dy / dist) * toward + (dx / dist) * strafe * 0.92;
      const mag = Math.hypot(inputX, inputY) || 1;
      sim.demoInput.x = inputX / mag;
      sim.demoInput.y = inputY / mag;
      sim.demoAim = Math.atan2(dy, dx);
      sim.aiFire = dist < 880;
      p.angle = angleLerp(p.angle, sim.demoAim, Math.min(1, dt * 14));
    } else {
      const a = sim.time * 0.4;
      sim.demoInput.x = Math.cos(a) * 0.5;
      sim.demoInput.y = Math.sin(a) * 0.5;
      sim.aiFire = false;
    }

    if (Math.hypot(p.x, p.y) > 850) {
      const a = Math.atan2(-p.y, -p.x);
      sim.demoInput.x = sim.demoInput.x * 0.3 + Math.cos(a) * 0.8;
      sim.demoInput.y = sim.demoInput.y * 0.3 + Math.sin(a) * 0.8;
    }

    sim.demoSpawnTimer -= dt;
    if (sim.enemies.length < 13 && sim.demoSpawnTimer <= 0) {
      sim.demoSpawnTimer = rand(0.8, 1.6);
      const roll = Math.random();
      const type = roll < 0.13 ? "brute" : roll < 0.4 ? "runner" : roll < 0.55 ? "spitter" : "walker";
      spawnEnemy(sim, type, { demo: true });
    }

    if (p.weaponStates.pistol.reserve < 40) p.weaponStates.pistol.reserve = WEAPONS.pistol.reserve;
    if (sim.time > 999) sim.time = 0;
  }

  /* ---------------------------------------------------------
     Main simulation update
     --------------------------------------------------------- */
  function updateSimulation(sim, dt) {
    if (!sim) return;
    sim.time += dt;
    refreshCacti(sim);
    if (sim.demo) {
      updateDemo(dt);
    }
    updatePlayerTimers(sim, dt);
    updatePlayer(sim, dt);
    updateProjectiles(sim, dt);
    updateShrapnels(sim, dt);
    updateCores(sim, dt);
    updateShockwaves(sim, dt);
    updateZones(sim, dt);
    updateDecoys(sim, dt);
    updateEnemies(sim, dt);
    updateEnemyBullets(sim, dt);
    updatePlayerBullets(sim, dt);
    updatePickups(sim, dt);
    updateVisuals(sim, dt);
    if (sim.groundMarks.length > 90) sim.groundMarks.splice(0, sim.groundMarks.length - 90);
  }

  /* ---------------------------------------------------------
     Frame loop
     --------------------------------------------------------- */
  function frame(now) {
    requestAnimationFrame(frame);
    if (!App.lastFrame) App.lastFrame = now;
    let dt = (now - App.lastFrame) / 1000;
    App.lastFrame = now;
    if (!Number.isFinite(dt) || dt < 0) dt = 0;
    dt = Math.min(dt, 0.04);

    if (App.hidden) {
      updateHud();
      return;
    }

    if (App.view === "menu" || App.view === "heroes") {
      if (currentQuality().stillBackdrop) {
        // Perf mode: render the demo battlefield behind menu/hero screens once as a still frame.
        if (backdropDirty || perfBackdropView !== App.view) {
          backdropDirty = false;
          perfBackdropView = App.view;
          render();
        }
        return;
      }
      perfBackdropView = "";
      if (demo) updateSimulation(demo, dt);
    } else if (run) {
      perfBackdropView = "";
      applyDevCheats(run);
      if (run.paused || App.modal === "settings") {
        // Frozen.
      } else if (run.phase === "combat") {
        updateWaveSpawning(run.sim, dt);
        updateSimulation(run.sim, dt);
        checkWaveState(run, dt);
        updateHud();
      } else if (run.phase === "prep") {
        updatePrep(dt);
        updateHud();
      } else if (run.phase === "dying") {
        run.deathTimer -= dt;
        updateVisuals(run.sim, dt);
        updateHud();
        if (run.deathTimer <= 0) showGameOver();
      } else if (run.phase === "dead") {
        updateVisuals(run.sim, dt);
      }
    }

    render();
  }

  /* ---------------------------------------------------------
     Rendering
     --------------------------------------------------------- */
  let baseGradient = null;
  let hazeGradient = null;
  let vignetteGradient = null;
  let gradientKey = "";

  const HERO_LOOK = {
    raider: {
      coat: "#64482b",
      coatDark: "#33251a",
      sleeve: "#4b3824",
      trim: "#f4a63a",
      trimDark: "#a86524",
      head: "#2e2419",
      skin: "#9d7654",
      boot: "#201a13",
      pack: "#3f3223"
    },
    bastion: {
      coat: "#4d5140",
      coatDark: "#2b3025",
      sleeve: "#3b4033",
      trim: "#8ebc68",
      trimDark: "#5f7f48",
      head: "#3a4035",
      skin: "#8a725b",
      boot: "#23251e",
      pack: "#3e4435"
    },
    frost: {
      coat: "#3c5451",
      coatDark: "#233130",
      sleeve: "#304541",
      trim: "#63ddcd",
      trimDark: "#3e998f",
      head: "#2b3a38",
      skin: "#b9a294",
      boot: "#1c2726",
      pack: "#304743"
    },
    darkiron: {
      coat: "#3d3854",
      coatDark: "#221f31",
      sleeve: "#2e2a43",
      trim: "#a78bfa",
      trimDark: "#6d5bb5",
      head: "#29253a",
      skin: "#b3a3c6",
      boot: "#191724",
      pack: "#322d48"
    },
    e13: {
      coat: "#4a6070",
      coatDark: "#283743",
      sleeve: "#374957",
      trim: "#6fb7d9",
      trimDark: "#3f7d97",
      head: "#24313b",
      skin: "#a9c3d1",
      boot: "#18222a",
      pack: "#31404c"
    },
    annihilate: {
      coat: "#473668",
      coatDark: "#231a3a",
      sleeve: "#362a54",
      trim: "#c56bff",
      trimDark: "#7d4bc4",
      head: "#2a2044",
      skin: "#c3aede",
      boot: "#191329",
      pack: "#33274f"
    },
    ember: {
      coat: "#6a5c3e",
      coatDark: "#352e20",
      sleeve: "#51452f",
      trim: "#ff7a3d",
      trimDark: "#a84a22",
      head: "#2e2b22",
      skin: "#8f8b78",
      boot: "#211d16",
      pack: "#45402e"
    }
  };

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    const v = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
  }

  function hexA(hex, a) {
    const c = hexToRgb(hex);
    return `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;
  }

  function mixColor(hex, target, amount) {
    const a = hexToRgb(hex);
    const b = hexToRgb(target);
    const r = Math.round(lerp(a.r, b.r, amount));
    const g = Math.round(lerp(a.g, b.g, amount));
    const b2 = Math.round(lerp(a.b, b.b, amount));
    return `rgb(${r}, ${g}, ${b2})`;
  }

  function ensureScreenGradients() {
    const key = `${W}x${H}`;
    if (gradientKey === key && baseGradient) return;
    gradientKey = key;
    baseGradient = ctx.createLinearGradient(0, 0, W, H);
    baseGradient.addColorStop(0, "#caa66d");
    baseGradient.addColorStop(0.45, "#bd945f");
    baseGradient.addColorStop(1, "#a87e4b");

    hazeGradient = ctx.createRadialGradient(W * 0.8, H * 0.08, 20, W * 0.8, H * 0.08, Math.max(W, H) * 0.85);
    hazeGradient.addColorStop(0, "rgba(255, 230, 168, 0.24)");
    hazeGradient.addColorStop(0.42, "rgba(255, 213, 136, 0.07)");
    hazeGradient.addColorStop(1, "rgba(255, 213, 136, 0)");

    vignetteGradient = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.72);
    vignetteGradient.addColorStop(0, "rgba(20, 15, 8, 0)");
    vignetteGradient.addColorStop(0.7, "rgba(20, 15, 8, 0.1)");
    vignetteGradient.addColorStop(1, "rgba(15, 11, 6, 0.58)");
  }

  function visibleBounds(sim) {
    const cam = sim ? sim.camera : { x: 0, y: 0, shakeX: 0, shakeY: 0 };
    const ox = sim ? sim.viewOffset.x : 0;
    const oy = sim ? sim.viewOffset.y : 0;
    const shakeX = sim ? cam.shakeX : 0;
    const shakeY = sim ? cam.shakeY : 0;
    return {
      left: cam.x - (W / 2 + ox + shakeX) / VIEW_SCALE - 100,
      right: cam.x + (W / 2 - ox - shakeX) / VIEW_SCALE + 100,
      top: cam.y - (H / 2 + oy + shakeY) / VIEW_SCALE - 100,
      bottom: cam.y + (H / 2 - oy - shakeY) / VIEW_SCALE + 100
    };
  }

  function worldTransform(g, sim) {
    const cam = sim ? sim.camera : { x: 0, y: 0, shakeX: 0, shakeY: 0 };
    const ox = sim ? sim.viewOffset.x : 0;
    const oy = sim ? sim.viewOffset.y : 0;
    g.translate(W / 2 + ox + (cam.shakeX || 0), H / 2 + oy + (cam.shakeY || 0));
    g.scale(VIEW_SCALE, VIEW_SCALE);
    g.translate(-cam.x, -cam.y);
  }

  function drawTerrain(sim) {
    const perf = currentQuality().simplified;
    ensureScreenGradients();
    ctx.fillStyle = baseGradient;
    ctx.fillRect(0, 0, W, H);

    if (sandPattern) {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = sandPattern;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    const seed = sim ? sim.seed : 0;
    const B = visibleBounds(sim);

    ctx.save();
    worldTransform(ctx, sim);

    const duneCell = 540;
    const dx0 = Math.floor(B.left / duneCell);
    const dx1 = Math.floor(B.right / duneCell);
    const dy0 = Math.floor(B.top / duneCell);
    const dy1 = Math.floor(B.bottom / duneCell);
    for (let cx = dx0; cx <= dx1; cx++) {
      for (let cy = dy0; cy <= dy1; cy++) {
        const rng = mulberry32(hashInt(cx, cy, seed + 9101));
        const x = (cx + 0.5) * duneCell + (rng() - 0.5) * 130;
        const y = (cy + 0.5) * duneCell + (rng() - 0.5) * 130;
        const rot = rng() * TAU;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = rng() > 0.48 ? "rgba(103, 77, 40, 0.055)" : "rgba(244, 220, 172, 0.045)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 120 + rng() * 160, 42 + rng() * 55, 0, 0, TAU);
        ctx.fill();
        if (!perf) {
          ctx.strokeStyle = "rgba(100, 72, 34, 0.055)";
          ctx.lineWidth = 1.2;
          for (let i = 0; i < 2; i++) {
            ctx.beginPath();
            ctx.ellipse(0, 0, 150 + rng() * 90, 55 + rng() * 30, 0.2, rng() * 0.8, rng() * 2 + 1.4);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    if (!perf) {
      const detailCell = 280;
      const ox0 = Math.floor(B.left / detailCell);
      const ox1 = Math.floor(B.right / detailCell);
      const oy0 = Math.floor(B.top / detailCell);
      const oy1 = Math.floor(B.bottom / detailCell);
      for (let cx = ox0; cx <= ox1; cx++) {
        for (let cy = oy0; cy <= oy1; cy++) {
          const rng = mulberry32(hashInt(cx, cy, seed + 2311));
          const x = (cx + 0.18 + rng() * 0.64) * detailCell;
          const y = (cy + 0.18 + rng() * 0.64) * detailCell;
          const roll = rng();
          if (roll < 0.46) {
            const n = 2 + Math.floor(rng() * 4);
            for (let i = 0; i < n; i++) {
              const rx = x + rng() * 70 - 35;
              const ry = y + rng() * 60 - 30;
              const rr = 1.2 + rng() * 3.6;
              ctx.fillStyle = rng() > 0.5 ? "rgba(89, 68, 37, 0.28)" : "rgba(229, 206, 161, 0.22)";
              ctx.beginPath();
              ctx.ellipse(rx, ry, rr, rr * 0.72, rng() * TAU, 0, TAU);
              ctx.fill();
              ctx.fillStyle = "rgba(255, 239, 204, 0.12)";
              ctx.beginPath();
              ctx.arc(rx - rr * 0.24, ry - rr * 0.25, rr * 0.4, 0, TAU);
              ctx.fill();
            }
          } else if (roll < 0.72) {
            const n = 3 + Math.floor(rng() * 5);
            ctx.strokeStyle = "rgba(103, 90, 52, 0.22)";
            ctx.lineWidth = 1;
            for (let i = 0; i < n; i++) {
              const a = -Math.PI / 2 + (rng() - 0.5) * 1.8;
              const len = 5 + rng() * 12;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.quadraticCurveTo(
                x + Math.cos(a) * len * 0.5,
                y + Math.sin(a) * len * 0.5,
                x + Math.cos(a + 0.2) * len,
                y + Math.sin(a + 0.2) * len
              );
              ctx.stroke();
            }
          }
          if (rng() < 0.22) {
            const cx2 = x + rng() * 160 - 80;
            const cy2 = y + rng() * 150 - 75;
            ctx.strokeStyle = "rgba(92, 66, 34, 0.045)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cx2, cy2);
            ctx.lineTo(cx2 + 18, cy2 + 26);
            ctx.lineTo(cx2 + 12, cy2 + 55);
            ctx.stroke();
          }
        }
      }
    }

    ctx.restore();

    ctx.fillStyle = hazeGradient;
    ctx.fillRect(0, 0, W, H);
  }

  function drawGroundMarks(sim) {
    for (const m of sim.groundMarks) {
      const fade = clamp(1 - m.age / m.life, 0, 1);
      ctx.fillStyle = m.color;
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.r, m.r * 0.62, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(m.x + m.r * 0.55, m.y + m.r * 0.2, m.r * 0.45, m.r * 0.3, 0.5, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(m.x - m.r * 0.6, m.y - m.r * 0.15, m.r * 0.3, m.r * 0.2, -0.4, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawTracks(sim) {
    for (const t of sim.tracks) {
      const alpha = clamp(t.life / t.maxLife, 0, 1) * 0.22;
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.angle);
      ctx.fillStyle = `rgba(74, 53, 27, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.5, 1.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawZones(sim) {
    const perf = currentQuality().simplified;
    for (const z of sim.zones) {
      const lifeRatio = clamp(z.life / z.maxLife, 0, 1);
      if (z.type === "fire") {
        const flicker = 0.88 + Math.sin(sim.time * 12 + z.phase) * 0.12;
        if (perf) {
          ctx.fillStyle = `rgba(240, 120, 40, ${0.2 * lifeRatio * flicker})`;
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 146, 58, ${0.22 * lifeRatio})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r * 0.86, 0, TAU);
          ctx.stroke();
          continue;
        }
        const grad = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.r);
        grad.addColorStop(0, `rgba(255, 185, 71, ${0.42 * lifeRatio * flicker})`);
        grad.addColorStop(0.55, `rgba(245, 108, 36, ${0.28 * lifeRatio})`);
        grad.addColorStop(0.86, `rgba(116, 42, 18, ${0.15 * lifeRatio})`);
        grad.addColorStop(1, "rgba(70, 30, 12, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, TAU);
        ctx.fill();

        ctx.strokeStyle = `rgba(255, 146, 58, ${0.22 * lifeRatio})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r * (0.72 + Math.sin(sim.time * 3 + z.phase) * 0.04), 0, TAU);
        ctx.stroke();

        for (let i = 0; i < 4; i++) {
          const a = sim.time * (1.1 + i * 0.32) + z.phase + i * 1.8;
          const rr = z.r * (0.34 + i * 0.13);
          const fx = z.x + Math.cos(a) * rr;
          const fy = z.y + Math.sin(a) * rr;
          ctx.fillStyle = `rgba(255, 174, 74, ${0.28 * lifeRatio * flicker})`;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 14 + Math.sin(sim.time * 7 + i) * 4, 7, a, 0, TAU);
          ctx.fill();
        }
        continue;
      }

      if (z.type === "emberfire") {
        const flicker = 0.88 + Math.sin(sim.time * 13 + z.phase) * 0.12;
        if (perf) {
          ctx.fillStyle = `rgba(255, 118, 40, ${0.24 * lifeRatio * flicker})`;
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 160, 70, ${0.3 * lifeRatio})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r * 0.86, 0, TAU);
          ctx.stroke();
          continue;
        }
        const grad = ctx.createRadialGradient(z.x, z.y, 6, z.x, z.y, z.r);
        grad.addColorStop(0, `rgba(255, 224, 150, ${0.5 * lifeRatio * flicker})`);
        grad.addColorStop(0.42, `rgba(255, 128, 44, ${0.36 * lifeRatio})`);
        grad.addColorStop(0.78, `rgba(196, 58, 22, ${0.24 * lifeRatio})`);
        grad.addColorStop(1, "rgba(96, 30, 12, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, TAU);
        ctx.fill();

        ctx.strokeStyle = `rgba(255, 178, 84, ${0.38 * lifeRatio})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r * (0.86 + Math.sin(sim.time * 4 + z.phase) * 0.025), 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 92, 38, ${0.24 * lifeRatio})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r * 0.96, 0, TAU);
        ctx.stroke();

        for (let i = 0; i < 7; i++) {
          const a = sim.time * (1.3 + i * 0.27) + z.phase + i * 1.37;
          const rr = z.r * (0.22 + (i % 4) * 0.18);
          const fx = z.x + Math.cos(a) * rr;
          const fy = z.y + Math.sin(a) * rr;
          const flick = 0.75 + Math.sin(sim.time * 9 + i * 2.1) * 0.25;
          ctx.fillStyle = `rgba(255, ${150 + (i % 3) * 24}, 62, ${0.36 * lifeRatio * flick})`;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 16 + Math.sin(sim.time * 8 + i) * 4, 8 + (i % 3) * 2, a, 0, TAU);
          ctx.fill();
        }
        for (let i = 0; i < 5; i++) {
          const a = sim.time * (2.2 + i * 0.4) + z.phase + i * 1.9;
          const rr = z.r * (0.3 + (i % 3) * 0.2);
          ctx.fillStyle = `rgba(255, 230, 170, ${0.55 * lifeRatio})`;
          ctx.beginPath();
          ctx.arc(z.x + Math.cos(a) * rr, z.y + Math.sin(a * 1.1) * rr, 2 + (i % 2), 0, TAU);
          ctx.fill();
        }
        continue;
      }

      if (z.type === "gas") {
        const pulse = 0.86 + Math.sin(sim.time * 3.2 + z.phase) * 0.12;
        if (perf) {
          ctx.fillStyle = `rgba(128, 176, 78, ${0.22 * lifeRatio * pulse})`;
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = `rgba(186, 224, 120, ${0.28 * lifeRatio})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r * 0.85, 0, TAU);
          ctx.stroke();
          continue;
        }
        const grad = ctx.createRadialGradient(z.x, z.y, 10, z.x, z.y, z.r);
        grad.addColorStop(0, `rgba(206, 232, 142, ${0.34 * lifeRatio * pulse})`);
        grad.addColorStop(0.55, `rgba(138, 182, 84, ${0.3 * lifeRatio})`);
        grad.addColorStop(0.88, `rgba(72, 100, 48, ${0.2 * lifeRatio})`);
        grad.addColorStop(1, "rgba(42, 62, 28, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, TAU);
        ctx.fill();

        for (let i = 0; i < 6; i++) {
          const a = sim.time * (0.5 + i * 0.13) + z.phase + i * 1.6;
          const rr = z.r * (0.16 + (i % 3) * 0.24);
          const cx = z.x + Math.cos(a) * rr;
          const cy = z.y + Math.sin(a * 1.3) * rr;
          const s = 20 + (i % 3) * 8 + Math.sin(sim.time * 1.7 + i) * 5;
          const blob = ctx.createRadialGradient(cx, cy, 2, cx, cy, s);
          blob.addColorStop(0, `rgba(198, 228, 134, ${0.2 * lifeRatio})`);
          blob.addColorStop(1, "rgba(120, 160, 74, 0)");
          ctx.fillStyle = blob;
          ctx.beginPath();
          ctx.arc(cx, cy, s, 0, TAU);
          ctx.fill();
        }
        ctx.strokeStyle = `rgba(206, 236, 146, ${0.32 * lifeRatio})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -sim.time * 22;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r * 0.88, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(160, 214, 96, ${0.22 * lifeRatio * pulse})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r * (0.55 + Math.sin(sim.time * 2.1 + z.phase) * 0.05), 0, TAU);
        ctx.stroke();
        continue;
      }

      if (z.type === "toxic") {
        const pulse = 0.82 + Math.sin(sim.time * 5 + z.phase) * 0.18;
        if (perf) {
          ctx.fillStyle = `rgba(150, 196, 90, ${0.3 * lifeRatio})`;
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = `rgba(206, 160, 236, ${0.36 * lifeRatio})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r * 0.84, 0, TAU);
          ctx.stroke();
          continue;
        }
        const grad = ctx.createRadialGradient(z.x, z.y, 8, z.x, z.y, z.r);
        grad.addColorStop(0, `rgba(214, 250, 150, ${0.42 * lifeRatio * pulse})`);
        grad.addColorStop(0.45, `rgba(142, 196, 88, ${0.38 * lifeRatio})`);
        grad.addColorStop(0.8, `rgba(112, 68, 142, ${0.3 * lifeRatio})`);
        grad.addColorStop(1, "rgba(58, 30, 78, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, TAU);
        ctx.fill();

        for (let i = 0; i < 9; i++) {
          const a = sim.time * (0.9 + (i % 3) * 0.35) + z.phase + i * 1.27;
          const rr = z.r * (0.12 + (i % 4) * 0.2);
          const cx = z.x + Math.cos(a) * rr;
          const cy = z.y + Math.sin(a * 1.2) * rr;
          const s = 22 + (i % 4) * 7 + Math.sin(sim.time * 2.4 + i) * 6;
          const blob = ctx.createRadialGradient(cx, cy, 2, cx, cy, s);
          blob.addColorStop(0, i % 2 === 0 ? `rgba(190, 238, 120, ${0.34 * lifeRatio})` : `rgba(164, 112, 204, ${0.32 * lifeRatio})`);
          blob.addColorStop(1, "rgba(90, 60, 110, 0)");
          ctx.fillStyle = blob;
          ctx.beginPath();
          ctx.arc(cx, cy, s, 0, TAU);
          ctx.fill();
        }
        ctx.strokeStyle = `rgba(214, 244, 150, ${0.46 * lifeRatio * pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r * (0.88 + Math.sin(sim.time * 4 + z.phase) * 0.03), 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = `rgba(196, 130, 236, ${0.4 * lifeRatio})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([14, 9]);
        ctx.lineDashOffset = sim.time * 34;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r * 0.7, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  function drawBossTelegraphs(sim) {
    for (const e of sim.enemies) {
      if (!e.boss || e.slamWindup <= 0) continue;
      const progress = 1 - e.slamWindup / 0.8;
      const radius = 215;
      ctx.fillStyle = `rgba(206, 77, 44, ${0.06 + progress * 0.11})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, radius, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = `rgba(238, 128, 82, ${0.35 + progress * 0.45})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(e.x, e.y, radius, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 180, 128, ${0.2 + progress * 0.4})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(e.x, e.y, radius * (1 - progress * 0.75), 0, TAU);
      ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + sim.time * 0.3;
        ctx.beginPath();
        ctx.moveTo(e.x + Math.cos(a) * (radius - 8), e.y + Math.sin(a) * (radius - 8));
        ctx.lineTo(e.x + Math.cos(a) * (radius + 8), e.y + Math.sin(a) * (radius + 8));
        ctx.stroke();
      }
    }
  }

  function drawPickups(sim) {
    for (const d of sim.pickups) {
      const bob = Math.sin(sim.time * 3.4 + d.phase) * 2.6;
      const fadeStart = d.life < 6 ? clamp(d.life / 6, 0, 1) : 1;
      ctx.globalAlpha = fadeStart;

      ctx.fillStyle = "rgba(49, 31, 12, 0.25)";
      ctx.beginPath();
      ctx.ellipse(d.x, d.y + 4, 8, 3.4, 0, 0, TAU);
      ctx.fill();

      if (d.type === "xp") {
        ctx.fillStyle = "rgba(136, 255, 169, 0.16)";
        ctx.beginPath();
        ctx.arc(d.x, d.y + bob, 11, 0, TAU);
        ctx.fill();
        ctx.save();
        ctx.translate(d.x, d.y + bob);
        ctx.rotate(sim.time * 1.4 + d.phase);
        ctx.fillStyle = "#9deaa9";
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(4.4, 0);
        ctx.lineTo(0, 6);
        ctx.lineTo(-4.4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#e0ffdb";
        ctx.beginPath();
        ctx.moveTo(0, -3.4);
        ctx.lineTo(2, 0);
        ctx.lineTo(0, 3.4);
        ctx.lineTo(-2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (d.type === "cash") {
        ctx.fillStyle = "rgba(255, 211, 112, 0.14)";
        ctx.beginPath();
        ctx.arc(d.x, d.y + bob, 12, 0, TAU);
        ctx.fill();
        ctx.save();
        ctx.translate(d.x, d.y + bob);
        ctx.rotate(Math.sin(sim.time * 2 + d.phase) * 0.28);
        ctx.fillStyle = "#e5bd68";
        roundRectPath(ctx, -8, -5, 16, 10, 1.6);
        ctx.fill();
        ctx.fillStyle = "#8f6b2c";
        ctx.fillRect(-6.3, -3.4, 12.6, 1.2);
        ctx.fillRect(-6.3, 1.8, 12.6, 1.2);
        ctx.fillStyle = "#ffe9a9";
        ctx.beginPath();
        ctx.arc(0, 0, 2.3, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = "rgba(112, 255, 235, 0.16)";
        ctx.beginPath();
        ctx.arc(d.x, d.y + bob, 13, 0, TAU);
        ctx.fill();
        ctx.save();
        ctx.translate(d.x, d.y + bob);
        ctx.rotate(Math.sin(sim.time * 1.7 + d.phase) * 0.45);
        ctx.fillStyle = "#7ce9d8";
        ctx.beginPath();
        ctx.moveTo(0, -8.5);
        ctx.lineTo(5.4, -1.5);
        ctx.lineTo(2.2, 8);
        ctx.lineTo(-2.2, 8);
        ctx.lineTo(-5.4, -1.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#d5fffa";
        ctx.beginPath();
        ctx.moveTo(0, -6.8);
        ctx.lineTo(2.6, -1.4);
        ctx.lineTo(0, 5);
        ctx.lineTo(-1.6, -1.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawDecoys(sim) {
    for (const d of sim.decoys) {
      const pulse = (Math.sin(sim.time * 8) + 1) * 0.5;
      ctx.fillStyle = "rgba(50, 34, 12, 0.3)";
      ctx.beginPath();
      ctx.ellipse(d.x, d.y + 4, 12, 4.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#3c3a2b";
      roundRectPath(ctx, d.x - 7, d.y - 7, 14, 13, 3);
      ctx.fill();
      ctx.fillStyle = "#e2c783";
      ctx.beginPath();
      ctx.arc(d.x, d.y - 2, 3.4 + pulse * 0.8, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = `rgba(244, 218, 144, ${0.25 + pulse * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 15 + pulse * 4, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = "rgba(232, 208, 140, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y - 7);
      ctx.lineTo(d.x + 3, d.y - 16);
      ctx.stroke();
    }
  }

  function drawCactus(g, c, time) {
    const sway = Math.sin(time * 0.8 + c.seed) * 1.3;
    g.save();
    g.translate(c.x, c.y);
    g.fillStyle = "rgba(54, 38, 16, 0.28)";
    g.beginPath();
    g.ellipse(8, 8, c.r + 7, c.r * 0.62, 0.25, 0, TAU);
    g.fill();

    const base = mixColor("#70804b", c.tone > 0.5 ? "#8a985e" : "#5c6b3c", 0.35);
    const light = mixColor(base, "#c2ce93", 0.36);
    const dark = mixColor(base, "#303b22", 0.34);
    const stemW = c.r * 0.5;
    const h = c.height;
    g.rotate(sway * 0.006);

    const drawStem = (x, top, bottom, w) => {
      g.fillStyle = base;
      roundRectPath(g, x - w / 2, top, w, bottom - top, w / 2);
      g.fill();
      g.fillStyle = light;
      roundRectPath(g, x - w * 0.34, top + 3, w * 0.18, Math.max(4, bottom - top - 8), w * 0.09);
      g.fill();
      g.fillStyle = dark;
      roundRectPath(g, x + w * 0.2, top + 4, w * 0.16, Math.max(4, bottom - top - 9), w * 0.08);
      g.fill();
    };

    const armY1 = -h * 0.58;
    if (c.variant !== 1) {
      drawStem(c.r * 0.7, armY1, armY1 + h * 0.32, stemW * 0.7);
      g.fillStyle = base;
      roundRectPath(g, c.r * 0.25, armY1 - stemW * 0.1, c.r * 0.55, stemW * 0.6, stemW * 0.3);
      g.fill();
    }
    if (c.variant !== 0) {
      drawStem(-c.r * 0.72, armY1 + h * 0.12, armY1 + h * 0.48, stemW * 0.62);
      g.fillStyle = dark;
      roundRectPath(g, -c.r * 0.4, armY1 + h * 0.12 + stemW * 0.3, c.r * 0.48, stemW * 0.45, stemW * 0.24);
      g.fill();
    }

    drawStem(sway * 0.2, -h, c.r * 0.25, stemW);
    g.fillStyle = "rgba(236, 222, 150, 0.8)";
    if (c.variant === 2) {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        g.beginPath();
        g.ellipse(sway * 0.2 + Math.cos(a) * 3, -h + 2 + Math.sin(a) * 2, 2.4, 1.5, a, 0, TAU);
        g.fill();
      }
    }

    g.strokeStyle = "rgba(49, 58, 32, 0.45)";
    g.lineWidth = 0.8;
    for (let i = 0; i < 7; i++) {
      const sy = -h + 8 + i * (h - 12) / 7;
      g.beginPath();
      g.moveTo(sway * 0.2 - stemW * 0.45, sy);
      g.lineTo(sway * 0.2 - stemW * 0.72, sy - 2);
      g.moveTo(sway * 0.2 + stemW * 0.45, sy + 3);
      g.lineTo(sway * 0.2 + stemW * 0.72, sy + 1);
      g.stroke();
    }

    g.fillStyle = "rgba(63, 73, 42, 0.34)";
    g.beginPath();
    g.ellipse(0, c.r * 0.24, c.r * 0.9, c.r * 0.48, 0, 0, TAU);
    g.fill();
    g.restore();
  }

  function drawAnnihCore(g, x, y, scale, time, variant) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    const blast = variant === "blast";
    const pulse = 0.86 + Math.sin(time * 5.4) * 0.14;
    const rgb = blast ? "255, 126, 226" : "197, 122, 255";
    const glow = g.createRadialGradient(0, -2, 1, 0, -2, 34);
    glow.addColorStop(0, `rgba(${rgb}, ${0.58 * pulse})`);
    glow.addColorStop(0.5, `rgba(${rgb}, ${0.2 * pulse})`);
    glow.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = glow;
    g.beginPath();
    g.arc(0, -2, 34, 0, TAU);
    g.fill();

    g.fillStyle = blast ? "rgba(78, 32, 88, 0.8)" : "rgba(44, 26, 92, 0.82)";
    roundRectPath(g, -12, -14, 24, 32, 8);
    g.fill();
    g.fillStyle = `rgba(${rgb}, 0.55)`;
    roundRectPath(g, -12, -14, 24, 5, 3);
    g.fill();
    g.fillStyle = "rgba(255, 255, 255, 0.22)";
    roundRectPath(g, -9.4, -8.5, 3.2, 19, 1.6);
    g.fill();

    g.fillStyle = "#33274f";
    roundRectPath(g, -8, -21, 16, 8, 2.6);
    g.fill();
    g.fillStyle = "#75609f";
    g.fillRect(-5.5, -18.6, 11, 1.5);

    g.fillStyle = "#2a2140";
    roundRectPath(g, -13, 15, 26, 8, 3);
    g.fill();
    g.fillStyle = "#6e5b98";
    g.fillRect(-10, 17.8, 20, 1.6);

    const hover = Math.sin(time * 3.2) * 2.2;
    g.save();
    g.translate(0, -2 + hover);
    g.rotate(Math.sin(time * 2.2) * 0.28);
    const cg = g.createLinearGradient(-7, -11, 7, 11);
    if (blast) {
      cg.addColorStop(0, "#ffe6fb");
      cg.addColorStop(0.5, "#ff8ee6");
      cg.addColorStop(1, "#a52a9c");
    } else {
      cg.addColorStop(0, "#f5e6ff");
      cg.addColorStop(0.5, "#c17bff");
      cg.addColorStop(1, "#5f22c4");
    }
    g.fillStyle = cg;
    g.beginPath();
    g.moveTo(0, -11.5);
    g.lineTo(6.6, -2);
    g.lineTo(4.2, 9);
    g.lineTo(0, 12);
    g.lineTo(-4.2, 9);
    g.lineTo(-6.6, -2);
    g.closePath();
    g.fill();
    g.fillStyle = "rgba(255, 255, 255, 0.5)";
    g.beginPath();
    g.moveTo(0, -11.5);
    g.lineTo(2.5, -2.6);
    g.lineTo(0, 11);
    g.lineTo(-1.4, -1.8);
    g.closePath();
    g.fill();
    g.restore();

    const sp = 0.6 + Math.sin(time * 6.4 + 1) * 0.4;
    g.fillStyle = `rgba(255, 241, 255, ${0.75 * sp})`;
    g.beginPath();
    g.arc(4.6, -9.5 - hover * 0.4, 1.3, 0, TAU);
    g.fill();
    g.restore();
  }

  function drawCores(sim) {
    for (const c of sim.cores) {
      if (c.kind === "grav") {
        const ratio = clamp(c.life / c.maxLife, 0, 1);
        const R = c.pullRadius;
        const field = ctx.createRadialGradient(c.x, c.y, 8, c.x, c.y, R);
        field.addColorStop(0, `rgba(178, 116, 255, ${0.2 + 0.07 * Math.sin(sim.time * 6)})`);
        field.addColorStop(0.55, "rgba(124, 74, 224, 0.07)");
        field.addColorStop(1, "rgba(90, 40, 180, 0)");
        ctx.fillStyle = field;
        ctx.beginPath();
        ctx.arc(c.x, c.y, R, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = `rgba(200, 156, 255, ${0.28 + 0.12 * Math.sin(sim.time * 5)})`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([10, 12]);
        ctx.lineDashOffset = -sim.time * 34;
        ctx.beginPath();
        ctx.arc(c.x, c.y, R * 0.94, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let i = 0; i < 3; i++) {
          const a = sim.time * 2.4 + (i / 3) * TAU;
          ctx.strokeStyle = `rgba(196, 148, 255, ${0.14 + ratio * 0.46})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(c.x, c.y, 46 + i * 16, a, a + 1.05);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(30, 14, 48, 0.34)";
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 24, 21, 7, 0, 0, TAU);
        ctx.fill();
        drawAnnihCore(ctx, c.x, c.y - 4, 1.5, sim.time, "grav");
      } else {
        const ratio = clamp(c.life / c.maxLife, 0, 1);
        const pulse = 0.5 + Math.sin(sim.time * 14) * 0.5;
        const R = c.radius;
        const field = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, R);
        field.addColorStop(0, `rgba(255, 110, 210, ${0.15 + (1 - ratio) * 0.17})`);
        field.addColorStop(0.72, `rgba(200, 60, 190, ${0.07 + (1 - ratio) * 0.09})`);
        field.addColorStop(1, "rgba(160, 40, 160, 0)");
        ctx.fillStyle = field;
        ctx.beginPath();
        ctx.arc(c.x, c.y, R, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 152, 236, ${0.35 + 0.3 * pulse})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([9, 9]);
        ctx.lineDashOffset = sim.time * 28;
        ctx.beginPath();
        ctx.arc(c.x, c.y, R, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(255, 224, 252, ${0.5 + 0.3 * pulse})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(c.x, c.y, R * Math.max(0.08, ratio), 0, TAU);
        ctx.stroke();
        ctx.fillStyle = "rgba(44, 12, 48, 0.34)";
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 24, 21, 7, 0, 0, TAU);
        ctx.fill();
        drawAnnihCore(ctx, c.x, c.y - 4, 1.55 + (1 - ratio) * 0.18, sim.time, "blast");
      }
    }

    for (const b of sim.annihBlasts) {
      const k = clamp(1 - b.t / b.dur, 0, 1);
      const R = b.radius;
      const field = ctx.createRadialGradient(b.x, b.y, 6, b.x, b.y, R * 1.3);
      field.addColorStop(0, `rgba(236, 170, 255, ${0.26 + k * 0.24})`);
      field.addColorStop(0.6, "rgba(170, 90, 255, 0.12)");
      field.addColorStop(1, "rgba(120, 50, 220, 0)");
      ctx.fillStyle = field;
      ctx.beginPath();
      ctx.arc(b.x, b.y, R * 1.3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = `rgba(220, 168, 255, ${0.45 + 0.35 * Math.sin(sim.time * 28)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(b.x, b.y, R * (1.25 - k * 0.65), sim.time * 7, sim.time * 7 + 4.4);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 220, 255, ${0.4 + 0.3 * Math.sin(sim.time * 24)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, R * (0.85 - k * 0.35), -sim.time * 8, -sim.time * 8 + 3.6);
      ctx.stroke();
    }
  }

  function drawCacti(sim) {
    const list = sim.visibleCacti.slice().sort((a, b) => a.y - b.y);
    for (const c of list) drawCactus(ctx, c, sim.time);
  }

  function drawWeaponShape(g, weaponId, L, accent) {
    g.fillStyle = "#171914";
    roundRectPath(g, 8, -2.5, Math.max(8, L - 8), 5, 1.4);
    g.fill();
    g.fillStyle = "#2e2c22";
    roundRectPath(g, 5, -3.4, 8, 6.8, 1.6);
    g.fill();

    if (weaponId === "pistol") {
      g.fillStyle = "#20231c";
      roundRectPath(g, L - 6, -1.2, 7, 2.4, 1);
      g.fill();
      g.fillStyle = accent;
      g.fillRect(12, -0.8, 7, 1.4);
    } else if (weaponId === "smg") {
      g.fillStyle = "#303022";
      roundRectPath(g, 16, 2.3, 6, 8, 1.2);
      g.fill();
      g.fillStyle = accent;
      g.fillRect(13, -0.8, 13, 1.3);
    } else if (weaponId === "shotgun") {
      g.fillStyle = "#22251d";
      roundRectPath(g, 14, 2.1, L - 18, 3.6, 1.4);
      g.fill();
      g.fillStyle = "#56452f";
      roundRectPath(g, 22, -4.2, 9, 3, 1.2);
      g.fill();
      g.fillStyle = accent;
      g.fillRect(12, -0.7, 12, 1.2);
    } else if (weaponId === "rifle") {
      g.fillStyle = "#3d3020";
      roundRectPath(g, 17, -5.4, 7, 4, 1);
      g.fill();
      g.fillStyle = "#47402c";
      roundRectPath(g, 17, 2.3, 5.5, 8, 1.2);
      g.fill();
      g.fillStyle = accent;
      g.fillRect(12, -0.8, 18, 1.4);
    } else if (weaponId === "sniper") {
      g.fillStyle = "#242b27";
      roundRectPath(g, 17, -6.2, 15, 3.8, 1);
      g.fill();
      g.fillStyle = "#9ab7ae";
      g.fillRect(19, -5.2, 4, 1.6);
      g.fillStyle = "#171914";
      roundRectPath(g, L - 12, -1, 13, 2, 0.8);
      g.fill();
      g.fillStyle = "#3b2f22";
      roundRectPath(g, 12, 2.5, 5, 7, 1);
      g.fill();
      g.fillStyle = accent;
      g.fillRect(12, -0.55, 24, 0.9);
    } else if (weaponId === AWP_ID) {
      g.fillStyle = "#38402c";
      roundRectPath(g, 4, -4, 13, 8, 2.2);
      g.fill();
      g.fillStyle = "#2a2e22";
      roundRectPath(g, 11, -3.2, L - 16, 6.4, 1.8);
      g.fill();
      g.fillStyle = "#171914";
      roundRectPath(g, L - 12, -1.2, 13, 2.4, 0.8);
      g.fill();
      g.fillStyle = "#232820";
      roundRectPath(g, 18, -6.6, 19, 4, 1.2);
      g.fill();
      g.fillStyle = "#9fb3a6";
      g.fillRect(20, -5.6, 5, 1.8);
      g.fillRect(29.5, -5.6, 4, 1.8);
      g.fillStyle = "#3d3526";
      roundRectPath(g, 15, 2.6, 5, 7.4, 1);
      g.fill();
      g.fillStyle = "#b8c2b2";
      g.beginPath();
      g.arc(29, 4.4, 1.8, 0, TAU);
      g.fill();
      g.fillStyle = accent;
      g.fillRect(12, -0.6, L - 20, 1.1);
    } else if (weaponId === "minigun") {
      g.fillStyle = "#3f3b2a";
      g.beginPath();
      g.arc(20, 0, 6.5, 0, TAU);
      g.fill();
      g.fillStyle = "#171914";
      for (let i = -1; i <= 1; i++) {
        roundRectPath(g, 20, i * 2.3 - 0.8, L - 16, 1.6, 0.8);
        g.fill();
      }
      g.fillStyle = accent;
      g.fillRect(26, -1, 8, 1.1);
    } else if (weaponId === ANNIH_GUN_ID) {
      g.fillStyle = "#241b38";
      roundRectPath(g, 8, -3.4, L - 12, 6.8, 1.8);
      g.fill();
      g.fillStyle = "#3c2d5e";
      roundRectPath(g, 16, -6.4, 13, 3.8, 1);
      g.fill();
      g.fillStyle = "#e6ccff";
      g.fillRect(18, -5.3, 4, 1.6);
      g.fillStyle = "#2c2144";
      roundRectPath(g, 15, 2.6, 5.5, 8, 1.2);
      g.fill();
      g.fillStyle = "#b56bff";
      g.beginPath();
      g.moveTo(L + 1, 0);
      g.lineTo(L - 8, -2.6);
      g.lineTo(L - 8, 2.6);
      g.closePath();
      g.fill();
      g.fillStyle = accent;
      g.fillRect(10, -0.9, L - 16, 1.8);
      g.fillStyle = "#f3e6ff";
      g.beginPath();
      g.arc(12.5, 0, 2.1, 0, TAU);
      g.arc(26, 0, 1.3, 0, TAU);
      g.fill();
    } else if (weaponId === HELLFIRE_GUN_ID) {
      g.fillStyle = "#2c261d";
      roundRectPath(g, 6, -4.2, L - 6, 8.4, 2.2);
      g.fill();
      g.fillStyle = "#413626";
      roundRectPath(g, 15, -7, 16, 4.4, 1.4);
      g.fill();
      g.fillStyle = "#ffb266";
      g.fillRect(18, -5.9, 5, 1.8);
      g.fillStyle = "#1b1813";
      roundRectPath(g, 20, 3.4, 5.5, 8.6, 1.4);
      g.fill();
      g.fillStyle = "#4c3f2c";
      g.beginPath();
      g.arc(25, 0, 5.4, 0, TAU);
      g.fill();
      g.fillStyle = "#ff7a3d";
      g.beginPath();
      g.arc(25, 0, 2.2, 0, TAU);
      g.fill();
      g.fillStyle = "#191b16";
      roundRectPath(g, L - 6, -3, 8, 6, 1.4);
      g.fill();
      g.fillStyle = accent;
      g.fillRect(8, -0.9, L - 16, 1.7);
      g.fillStyle = "#ffe0b0";
      g.beginPath();
      g.arc(10.5, 0, 1.8, 0, TAU);
      g.fill();
    }
  }

  function drawPlayer(g, sim, p) {
    const look = HERO_LOOK[sim.hero.id] || HERO_LOOK.raider;
    const w = WEAPONS[p.weaponId];
    g.save();

    g.fillStyle = "rgba(47, 30, 12, 0.3)";
    g.beginPath();
    g.ellipse(p.x + 3, p.y + 7, 18, 11, 0, 0, TAU);
    g.fill();

    if (p.dead) {
      g.translate(p.x, p.y);
      g.rotate(p.angle + 0.7);
      g.globalAlpha = 0.82;
      g.fillStyle = look.coatDark;
      g.beginPath();
      g.ellipse(0, 0, 16, 10, 0, 0, TAU);
      g.fill();
      g.fillStyle = look.head;
      g.beginPath();
      g.arc(9, 0, 6, 0, TAU);
      g.fill();
      g.fillStyle = look.trim;
      roundRectPath(g, 2, -7, 4, 14, 1);
      g.fill();
      g.globalAlpha = 1;
      g.restore();
      return;
    }

    const ox = p.x;
    const oy = p.y;
    const dashing = p.rollTimer > 0;
    const flicker = p.invuln > 0 ? 0.62 + Math.sin(sim.time * 42) * 0.28 : 1;

    if (p.shieldTimer > 0) {
      const pulse = 0.82 + Math.sin(sim.time * 6) * 0.06;
      const sg = g.createRadialGradient(ox, oy, 22, ox, oy, 39);
      sg.addColorStop(0, "rgba(255, 229, 160, 0)");
      sg.addColorStop(0.75, `rgba(255, 219, 137, ${0.08 * pulse})`);
      sg.addColorStop(1, `rgba(255, 219, 137, ${0.3 * pulse})`);
      g.fillStyle = sg;
      g.beginPath();
      g.arc(ox, oy, 39, 0, TAU);
      g.fill();
      g.strokeStyle = `rgba(255, 235, 179, ${0.55 * pulse})`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(ox, oy, 36, -0.4, Math.PI * 1.25);
      g.arc(ox, oy, 36, Math.PI * 1.55, Math.PI * 2.1);
      g.stroke();
    }

    if (p.repairing) {
      const pulse = 0.72 + Math.sin(sim.time * 9) * 0.22;
      g.strokeStyle = `rgba(126, 240, 214, ${0.5 * pulse})`;
      g.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const a = sim.time * 3.1 + (i / 3) * TAU;
        g.beginPath();
        g.arc(ox, oy, 30 + i * 4.5, a, a + 1.4);
        g.stroke();
      }
      const rg = g.createRadialGradient(ox, oy, 8, ox, oy, 42);
      rg.addColorStop(0, "rgba(130, 255, 216, 0.16)");
      rg.addColorStop(1, "rgba(130, 255, 216, 0)");
      g.fillStyle = rg;
      g.beginPath();
      g.arc(ox, oy, 42, 0, TAU);
      g.fill();
    }

    if (p.backlashTimer > 0) {
      const pulse = 0.72 + Math.sin(sim.time * 7) * 0.2;
      g.strokeStyle = `rgba(190, 160, 255, ${0.5 * pulse})`;
      g.lineWidth = 1.5;
      for (let i = 0; i < 2; i++) {
        const a = sim.time * 2.2 + i * Math.PI;
        g.beginPath();
        g.arc(ox, oy, 33, a, a + 2.1);
        g.stroke();
      }
      const bg = g.createRadialGradient(ox, oy, 14, ox, oy, 38);
      bg.addColorStop(0, "rgba(167, 139, 250, 0)");
      bg.addColorStop(1, `rgba(167, 139, 250, ${0.12 * pulse})`);
      g.fillStyle = bg;
      g.beginPath();
      g.arc(ox, oy, 38, 0, TAU);
      g.fill();
    }

    if (p.blackShieldTimer > 0) {
      const fade = clamp(p.blackShieldTimer / 0.6, 0, 1);
      const pulse = 0.82 + Math.sin(sim.time * 4.4) * 0.1;
      const R = BLACK_SHIELD_R;
      const sg = g.createRadialGradient(ox, oy, R * 0.42, ox, oy, R);
      sg.addColorStop(0, "rgba(120, 90, 220, 0)");
      sg.addColorStop(0.72, `rgba(140, 110, 240, ${0.1 * pulse * fade})`);
      sg.addColorStop(1, `rgba(167, 139, 250, ${0.32 * pulse * fade})`);
      g.fillStyle = sg;
      g.beginPath();
      g.arc(ox, oy, R, 0, TAU);
      g.fill();
      g.strokeStyle = `rgba(199, 176, 255, ${0.72 * pulse * fade})`;
      g.lineWidth = 2;
      g.setLineDash([18, 11]);
      g.lineDashOffset = -sim.time * 46;
      g.beginPath();
      g.arc(ox, oy, R, 0, TAU);
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = `rgba(167, 139, 250, ${0.32 * pulse * fade})`;
      g.lineWidth = 1;
      g.beginPath();
      g.arc(ox, oy, R - 8, 0, TAU);
      g.stroke();
      for (let i = 0; i < 3; i++) {
        const a = sim.time * 1.7 + (i / 3) * TAU;
        g.save();
        g.translate(ox + Math.cos(a) * R, oy + Math.sin(a) * R);
        g.rotate(a + Math.PI / 2);
        g.fillStyle = `rgba(158, 128, 244, ${0.75 * fade})`;
        g.strokeStyle = `rgba(226, 214, 255, ${0.8 * fade})`;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, -8);
        g.lineTo(7, -4);
        g.lineTo(7, 4);
        g.lineTo(0, 8);
        g.lineTo(-7, 4);
        g.lineTo(-7, -4);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
    }

    if (p.stormTimer > 0) {
      g.strokeStyle = "rgba(255, 203, 105, 0.55)";
      g.lineWidth = 1.3;
      for (let i = 0; i < 3; i++) {
        const a = sim.time * 2.4 + (i / 3) * TAU;
        g.beginPath();
        g.arc(ox, oy, 28 + i * 5, a, a + 1.5);
        g.stroke();
      }
      const glow = g.createRadialGradient(ox, oy, 4, ox, oy, 34);
      glow.addColorStop(0, "rgba(255, 196, 91, 0.16)");
      glow.addColorStop(1, "rgba(255, 196, 91, 0)");
      g.fillStyle = glow;
      g.beginPath();
      g.arc(ox, oy, 34, 0, TAU);
      g.fill();
    }

    if (p.fortressTimer > 0) {
      g.fillStyle = "rgba(190, 224, 128, 0.09)";
      g.beginPath();
      g.arc(ox, oy, 43, 0, TAU);
      g.fill();
      g.strokeStyle = "rgba(204, 236, 148, 0.48)";
      g.lineWidth = 1.4;
      g.setLineDash([7, 7]);
      g.beginPath();
      g.arc(ox, oy, 42, sim.time, sim.time + TAU);
      g.stroke();
      g.setLineDash([]);
    }

    if (p.weaponStates[ANNIH_GUN_ID]) {
      const pulse = 0.72 + Math.sin(sim.time * 5) * 0.2;
      const glow = g.createRadialGradient(ox, oy, 6, ox, oy, 38);
      glow.addColorStop(0, "rgba(197, 107, 255, 0.2)");
      glow.addColorStop(0.65, "rgba(197, 107, 255, 0.08)");
      glow.addColorStop(1, "rgba(197, 107, 255, 0)");
      g.fillStyle = glow;
      g.beginPath();
      g.arc(ox, oy, 38, 0, TAU);
      g.fill();
      g.strokeStyle = `rgba(220, 176, 255, ${0.5 * pulse})`;
      g.lineWidth = 1.3;
      for (let i = 0; i < 2; i++) {
        const a = sim.time * 2.1 + i * Math.PI;
        g.beginPath();
        g.arc(ox, oy, 32, a, a + 2.2);
        g.stroke();
      }
    }

    if (p.weaponStates[HELLFIRE_GUN_ID]) {
      const pulse = 0.72 + Math.sin(sim.time * 5.4) * 0.2;
      const glow = g.createRadialGradient(ox, oy, 6, ox, oy, 40);
      glow.addColorStop(0, "rgba(255, 132, 58, 0.24)");
      glow.addColorStop(0.65, "rgba(255, 110, 44, 0.09)");
      glow.addColorStop(1, "rgba(255, 110, 44, 0)");
      g.fillStyle = glow;
      g.beginPath();
      g.arc(ox, oy, 40, 0, TAU);
      g.fill();
      g.strokeStyle = `rgba(255, 186, 116, ${0.55 * pulse})`;
      g.lineWidth = 1.4;
      for (let i = 0; i < 2; i++) {
        const a = sim.time * 2.4 + i * Math.PI;
        g.beginPath();
        g.arc(ox, oy, 33, a, a + 2.0);
        g.stroke();
      }
    }

    g.translate(ox, oy);
    const rollProgress = dashing ? 1 - p.rollTimer / 0.22 : 0;
    g.rotate(p.angle + (dashing ? rollProgress * TAU : 0));
    g.globalAlpha = flicker;

    const stride = p.moving ? Math.sin(p.walkTime) * 2.6 : 0;
    const look2 = sim.hero.id === "bastion" ? 1.12 : sim.hero.id === "frost" ? 0.94 : sim.hero.id === "darkiron" ? 1.06 : sim.hero.id === "e13" ? 1.04 : sim.hero.id === "annihilate" ? 1.02 : sim.hero.id === "ember" ? 1.03 : 1;

    g.fillStyle = look.coatDark;
    if (sim.hero.id === "raider") {
      g.beginPath();
      g.moveTo(-7, -9);
      g.lineTo(-24, -14);
      g.lineTo(-16, -3);
      g.lineTo(-28, 5);
      g.lineTo(-15, 6);
      g.lineTo(-8, 12);
      g.closePath();
      g.fill();
      g.fillStyle = hexA(look.trim, 0.5);
      g.beginPath();
      g.moveTo(-6, -8);
      g.lineTo(-19, -11);
      g.lineTo(-12, -4);
      g.lineTo(-7, -1);
      g.closePath();
      g.fill();
    } else if (sim.hero.id === "frost") {
      g.beginPath();
      g.moveTo(-4, -8);
      g.lineTo(-21, -13);
      g.lineTo(-14, 0);
      g.lineTo(-22, 10);
      g.lineTo(-6, 8);
      g.closePath();
      g.fill();
    } else if (sim.hero.id === "annihilate") {
      g.beginPath();
      g.moveTo(-5, -9);
      g.lineTo(-21, -15);
      g.lineTo(-13, -2);
      g.lineTo(-24, 8);
      g.lineTo(-7, 9);
      g.closePath();
      g.fill();
      g.fillStyle = hexA(look.trim, 0.42);
      g.beginPath();
      g.moveTo(-6, -8);
      g.lineTo(-17, -12);
      g.lineTo(-11, -4);
      g.lineTo(-6, -1);
      g.closePath();
      g.fill();
    } else if (sim.hero.id === "ember") {
      g.beginPath();
      g.moveTo(-5, -9);
      g.lineTo(-23, -13);
      g.lineTo(-15, -2);
      g.lineTo(-25, 7);
      g.lineTo(-8, 9);
      g.closePath();
      g.fill();
      g.fillStyle = hexA(look.trim, 0.45);
      g.beginPath();
      g.moveTo(-6, -8);
      g.lineTo(-18, -11);
      g.lineTo(-12, -3);
      g.lineTo(-7, 0);
      g.closePath();
      g.fill();
    }

    g.fillStyle = look.pack;
    roundRectPath(g, -12, -8.5, 8, 17, 3.5);
    g.fill();
    g.fillStyle = look.trimDark;
    g.fillRect(-11, -4.5, 5, 1.2);
    g.fillRect(-11, 2.5, 5, 1.2);

    g.fillStyle = look.boot;
    roundRectPath(g, -15 + stride, -8.2, 13, 5.7, 2.7);
    g.fill();
    roundRectPath(g, -15 - stride, 2.5, 13, 5.7, 2.7);
    g.fill();
    g.fillStyle = look.trimDark;
    g.fillRect(-7 + stride, -7.6, 3.6, 4.6);
    g.fillRect(-7 - stride, 3.1, 3.6, 4.6);

    g.fillStyle = look.coat;
    g.beginPath();
    g.ellipse(-1, 0, 9.4 * look2, 10.8 * look2, 0, 0, TAU);
    g.fill();

    g.fillStyle = look.coatDark;
    g.beginPath();
    g.ellipse(0.6, 0, 6.3 * look2, 8.5 * look2, 0, 0, TAU);
    g.fill();

    g.strokeStyle = look.trim;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-3, -8);
    g.lineTo(4, 0);
    g.lineTo(-3, 8);
    g.stroke();
    g.globalAlpha = flicker * 0.8;

    g.fillStyle = look.sleeve;
    g.beginPath();
    g.arc(-1, -8.8 * look2, 4.2, 0, TAU);
    g.fill();
    g.beginPath();
    g.arc(-1, 8.8 * look2, 4.2, 0, TAU);
    g.fill();

    if (sim.hero.id === "bastion") {
      g.fillStyle = "#697b54";
      roundRectPath(g, -7, -12.2, 8, 5, 2);
      g.fill();
      roundRectPath(g, -7, 7.2, 8, 5, 2);
      g.fill();
      g.fillStyle = "rgba(220, 238, 168, 0.5)";
      g.fillRect(-4, -10.2, 4, 1);
      g.fillRect(-4, 9.2, 4, 1);
    }

    g.strokeStyle = look.coatDark;
    g.lineWidth = 4.2;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(1, -7);
    g.lineTo(10, -3.3);
    g.moveTo(1, 7);
    g.lineTo(9, 3.5);
    g.stroke();

    g.fillStyle = look.skin;
    g.beginPath();
    g.arc(11.2, -2.8, 2.5, 0, TAU);
    g.fill();
    g.beginPath();
    g.arc(10.2, 3.2, 2.5, 0, TAU);
    g.fill();

    if (sim.hero.id === "annihilate") {
      drawAnnihCore(g, 9.4, -11 + Math.sin(p.walkTime * 0.9) * 0.6, 0.52, sim.time, "grav");
    }

    if (sim.hero.id === "ember") {
      g.save();
      g.translate(-5.2, -10.6);
      g.rotate(-0.35);
      g.fillStyle = "#5c6b52";
      roundRectPath(g, -2.4, -4.6, 4.8, 9.2, 1.8);
      g.fill();
      g.fillStyle = "#c9d6b4";
      g.fillRect(-2.4, -1.2, 4.8, 2.2);
      g.fillStyle = "#262b22";
      g.fillRect(-1.8, -6.2, 3.6, 2);
      g.restore();
      g.save();
      g.translate(-5.2, 10.6);
      g.rotate(0.35);
      g.fillStyle = "#b84a22";
      roundRectPath(g, -2.4, -4.6, 4.8, 9.2, 1.8);
      g.fill();
      g.fillStyle = "#ffb45e";
      g.fillRect(-2.4, -1.2, 4.8, 2.2);
      g.fillStyle = "#2e241c";
      g.fillRect(-1.8, -6.2, 3.6, 2);
      g.fillStyle = "rgba(255, 196, 100, 0.9)";
      g.beginPath();
      g.arc(0, -6.8, 1.3, 0, TAU);
      g.fill();
      g.restore();
    }

    drawWeaponShape(g, p.weaponId, w.gunLength, w.accent);

    g.fillStyle = look.head;
    g.beginPath();
    g.arc(5.7, 0, 7.2, 0, TAU);
    g.fill();
    g.fillStyle = look.skin;
    g.beginPath();
    g.ellipse(8.3, 0, 3.6, 4.5, 0, 0, TAU);
    g.fill();

    if (sim.hero.id === "raider") {
      g.fillStyle = "#171a14";
      roundRectPath(g, 8.2, -4.7, 3.4, 9.4, 1.6);
      g.fill();
      g.fillStyle = look.trim;
      g.fillRect(10.4, -3.4, 1.1, 6.8);
    } else if (sim.hero.id === "bastion") {
      g.fillStyle = "#1c2119";
      roundRectPath(g, 7.2, -5.2, 4.2, 10.4, 2);
      g.fill();
      g.fillStyle = look.trim;
      g.fillRect(10.3, -2.8, 1.2, 5.6);
    } else if (sim.hero.id === "e13") {
      g.fillStyle = "#101820";
      roundRectPath(g, 7.6, -5.6, 4.6, 11.2, 2.2);
      g.fill();
      g.fillStyle = "#dff6ff";
      g.fillRect(10.2, -4.4, 1.4, 8.8);
      g.globalAlpha = flicker * 0.6;
      g.strokeStyle = look.trim;
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(4, 0, 9.6, -1.7, 1.7);
      g.stroke();
    } else if (sim.hero.id === "annihilate") {
      g.fillStyle = "#140d24";
      roundRectPath(g, 7.4, -5.6, 4.8, 11.2, 2.2);
      g.fill();
      g.fillStyle = "#edd9ff";
      g.fillRect(10.2, -4.4, 1.5, 8.8);
      g.globalAlpha = flicker * 0.7;
      g.strokeStyle = look.trim;
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(4, 0, 9.6, -1.7, 1.7);
      g.stroke();
    } else if (sim.hero.id === "ember") {
      g.fillStyle = "#3d3a2e";
      roundRectPath(g, 7.2, -5.4, 4.8, 10.8, 2.2);
      g.fill();
      g.fillStyle = "#23241c";
      roundRectPath(g, 7.6, -4.8, 1.8, 9.6, 0.9);
      g.fill();
      g.fillStyle = "#ffb24a";
      g.beginPath();
      g.arc(10.2, -2.6, 1.7, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(10.2, 2.6, 1.7, 0, TAU);
      g.fill();
      g.fillStyle = "#fff0cc";
      g.beginPath();
      g.arc(10.6, -3.0, 0.6, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(10.6, 2.2, 0.6, 0, TAU);
      g.fill();
      g.fillStyle = "#22231c";
      roundRectPath(g, 6.2, -7.6, 4.2, 2.8, 1.2);
      g.fill();
      roundRectPath(g, 6.2, 4.8, 4.2, 2.8, 1.2);
      g.fill();
      g.fillStyle = look.trim;
      g.beginPath();
      g.arc(10.4, 0, 1.0, 0, TAU);
      g.fill();
      g.globalAlpha = flicker * 0.7;
      g.strokeStyle = look.trim;
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(4, 0, 9.6, -1.7, 1.7);
      g.stroke();
    } else {
      g.fillStyle = "#1c2725";
      roundRectPath(g, 8, -5, 3.6, 10, 1.8);
      g.fill();
      g.fillStyle = look.trim;
      g.fillRect(10.4, -3.2, 1, 6.4);
      g.globalAlpha = flicker * 0.65;
      g.strokeStyle = look.trim;
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(4, 0, 9.4, -1.8, 1.8);
      g.stroke();
    }

    g.globalAlpha = flicker;
    g.fillStyle = look.trim;
    g.beginPath();
    g.arc(-4, 0, 1.4, 0, TAU);
    g.fill();

    if (p.focusTimer > 0) {
      g.strokeStyle = `rgba(255, 223, 152, ${0.35 + Math.sin(sim.time * 8) * 0.15})`;
      g.lineWidth = 1;
      g.beginPath();
      g.arc(0, 0, 20, -0.9, 0.9);
      g.stroke();
    }

    if (p.hitFlash > 0) {
      g.fillStyle = `rgba(255, 245, 226, ${p.hitFlash * 2.2})`;
      g.beginPath();
      g.ellipse(0, 0, 13, 14, 0, 0, TAU);
      g.fill();
    }

    g.globalAlpha = 1;
    g.restore();

    if (p.reloadTimer > 0) {
      const prog = 1 - p.reloadTimer / p.reloadDuration;
      g.strokeStyle = "rgba(244, 197, 108, 0.65)";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(ox, oy, 24, -Math.PI / 2, -Math.PI / 2 + TAU * prog);
      g.stroke();
    }
  }

  function drawActorShadows(sim) {
    for (const e of sim.enemies) {
      if (e.dead) continue;
      ctx.fillStyle = e.boss ? "rgba(48, 24, 12, 0.38)" : "rgba(43, 29, 12, 0.27)";
      ctx.beginPath();
      ctx.ellipse(e.x + e.r * 0.18, e.y + e.r * 0.38, e.r * 1.05, e.r * 0.58, 0, 0, TAU);
      ctx.fill();
    }
  }

  function drawEnemy(g, sim, e) {
    const def = e.def;
    const r = e.r;
    const bob = Math.sin(e.walkTime * (e.def.id === "runner" ? 12 : 7) + e.id) * r * 0.05;
    const lunge = e.lunge * 0.35;

    g.save();
    g.translate(e.x, e.y);

    if (e.burnTimer > 0) {
      if (currentQuality().simplified) {
        g.fillStyle = "rgba(255, 132, 48, 0.2)";
        g.beginPath();
        g.arc(0, 0, r * 1.7, 0, TAU);
        g.fill();
      } else {
        const glow = g.createRadialGradient(0, 0, 2, 0, 0, r * 1.7);
        glow.addColorStop(0, "rgba(255, 146, 52, 0.38)");
        glow.addColorStop(1, "rgba(255, 93, 29, 0)");
        g.fillStyle = glow;
        g.beginPath();
        g.arc(0, 0, r * 1.7, 0, TAU);
        g.fill();
      }
    }

    g.rotate(e.angle);
    g.translate(lunge * 5, 0);
    g.scale(1 + lunge * 0.3, 1 - lunge * 0.12);

    const move = e.frozen > 0 ? 0 : Math.sin(e.walkTime * (def.id === "runner" ? 13 : 7) + e.id);
    const stride = move * r * 0.2;

    g.lineCap = "round";
    g.strokeStyle = mixColor(def.color, "#1e1b14", 0.36);
    g.lineWidth = Math.max(3, r * (def.id === "brute" || e.boss ? 0.26 : 0.2));

    g.beginPath();
    g.moveTo(-r * 0.18, -r * 0.42);
    g.lineTo(-r * 0.68 + stride, -r * 0.6);
    g.moveTo(-r * 0.18, r * 0.42);
    g.lineTo(-r * 0.68 - stride, r * 0.6);
    g.stroke();

    g.strokeStyle = mixColor(def.skin, "#241b12", 0.24);
    g.beginPath();
    g.moveTo(r * 0.18, -r * 0.58);
    g.lineTo(r * 0.72 + lunge * r * 0.6, -r * 0.5 + stride * 0.3);
    g.moveTo(r * 0.18, r * 0.58);
    g.lineTo(r * 0.72 + lunge * r * 0.6, r * 0.5 - stride * 0.3);
    g.stroke();

    if (def.id === "spitter") {
      g.fillStyle = mixColor(def.color, "#33421f", 0.3);
      g.beginPath();
      g.ellipse(-r * 0.18, 0, r * 0.92, r * 0.86, 0, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(144, 190, 67, 0.55)";
      g.beginPath();
      g.arc(-r * 0.15, -r * 0.42, r * 0.3, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(-r * 0.32, r * 0.24, r * 0.35, 0, TAU);
      g.fill();
      g.fillStyle = "#c2d883";
      g.beginPath();
      g.arc(-r * 0.12, -r * 0.44, r * 0.09, 0, TAU);
      g.fill();
    } else {
      g.fillStyle = def.color;
      g.beginPath();
      g.ellipse(0, 0, r * 0.92, r * (def.id === "runner" ? 0.66 : 0.78), 0, 0, TAU);
      g.fill();
      g.fillStyle = hexA("#000000", 0.16);
      g.beginPath();
      g.ellipse(-r * 0.2, 0, r * 0.64, r * 0.55, 0, 0, TAU);
      g.fill();
    }

    if (e.boss) {
      g.fillStyle = mixColor(def.color, "#2b1610", 0.22);
      g.beginPath();
      g.ellipse(-r * 0.16, -r * 0.72, r * 0.32, r * 0.25, -0.4, 0, TAU);
      g.fill();
      g.beginPath();
      g.ellipse(-r * 0.16, r * 0.72, r * 0.32, r * 0.25, 0.4, 0, TAU);
      g.fill();
      g.fillStyle = "#9a5a3d";
      for (let i = 0; i < 4; i++) {
        const sx = -r * 0.78 + i * r * 0.17;
        g.beginPath();
        g.moveTo(sx, -r * 0.45);
        g.lineTo(sx + r * 0.06, -r * 0.9);
        g.lineTo(sx + r * 0.14, -r * 0.42);
        g.closePath();
        g.fill();
        g.beginPath();
        g.moveTo(sx, r * 0.45);
        g.lineTo(sx + r * 0.06, r * 0.9);
        g.lineTo(sx + r * 0.14, r * 0.42);
        g.closePath();
        g.fill();
      }
      g.strokeStyle = "rgba(52, 22, 14, 0.6)";
      g.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(-r * 0.35, -r * 0.3 + i * r * 0.26);
        g.lineTo(r * 0.4, -r * 0.42 + i * r * 0.3);
        g.stroke();
      }
    } else if (def.id === "brute") {
      g.fillStyle = mixColor(def.color, "#38432b", 0.3);
      g.beginPath();
      g.arc(r * 0.05, -r * 0.6, r * 0.34, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(r * 0.05, r * 0.6, r * 0.34, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(187, 192, 147, 0.17)";
      roundRectPath(g, -r * 0.4, -r * 0.55, r * 0.8, r * 0.28, 2);
      g.fill();
      roundRectPath(g, -r * 0.4, r * 0.27, r * 0.8, r * 0.28, 2);
      g.fill();
    }

    const headR = r * (def.id === "runner" ? 0.3 : e.boss ? 0.34 : 0.35);
    const headX = r * (e.boss ? 0.7 : 0.58) + bob;
    g.fillStyle = def.skin;
    g.beginPath();
    g.arc(headX, 0, headR, 0, TAU);
    g.fill();
    g.fillStyle = mixColor(def.skin, "#291b13", 0.35);
    g.beginPath();
    g.ellipse(headX - headR * 0.18, 0, headR * 0.72, headR * 0.5, 0, 0, TAU);
    g.fill();

    g.fillStyle = e.frozen > 0 ? "#cbfff9" : e.burnTimer > 0 ? "#ffc06a" : e.boss ? "#ff8e5e" : "#e7d38d";
    g.beginPath();
    g.arc(headX + headR * 0.32, -headR * 0.34, Math.max(1.1, headR * 0.15), 0, TAU);
    g.fill();
    g.beginPath();
    g.arc(headX + headR * 0.32, headR * 0.34, Math.max(1.1, headR * 0.15), 0, TAU);
    g.fill();

    if (def.id === "spitter") {
      g.fillStyle = "#314523";
      g.beginPath();
      g.ellipse(headX + headR * 0.6, 0, headR * 0.52, headR * 0.35, 0, 0, TAU);
      g.fill();
      g.fillStyle = "#9ece5d";
      g.beginPath();
      g.arc(headX + headR * 0.75, 0, headR * 0.2, 0, TAU);
      g.fill();
    }

    if (e.boss) {
      g.fillStyle = "#d3a06d";
      g.beginPath();
      g.moveTo(headX + headR * 0.4, -headR * 0.8);
      g.lineTo(headX + headR * 1.45, -headR * 1.05);
      g.lineTo(headX + headR * 0.7, -headR * 0.35);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(headX + headR * 0.4, headR * 0.8);
      g.lineTo(headX + headR * 1.45, headR * 1.05);
      g.lineTo(headX + headR * 0.7, headR * 0.35);
      g.closePath();
      g.fill();
    }

    if (e.frozen > 0) {
      g.fillStyle = "rgba(163, 247, 239, 0.34)";
      g.beginPath();
      g.ellipse(0, 0, r * 1.02, r * 0.86, 0, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(220, 255, 251, 0.8)";
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + 0.3;
        const px = Math.cos(a) * r * 0.76;
        const py = Math.sin(a) * r * 0.64;
        g.beginPath();
        g.moveTo(px, py - 3.4);
        g.lineTo(px + 2.3, py + 1.3);
        g.lineTo(px - 2.1, py + 2.1);
        g.closePath();
        g.fill();
      }
    }

    if (e.flash > 0) {
      g.fillStyle = `rgba(255, 244, 219, ${clamp(e.flash * 6, 0, 0.8)})`;
      g.beginPath();
      g.ellipse(0, 0, r * 0.95, r * 0.76, 0, 0, TAU);
      g.fill();
    }

    if (e.slamWindup > 0) {
      g.strokeStyle = "rgba(255, 179, 112, 0.8)";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, r * 1.4 + Math.sin(sim.time * 20) * 3, 0, TAU);
      g.stroke();
    }

    g.restore();

    if (e.frozen <= 0 && e.stunTimer > 0) {
      g.fillStyle = "rgba(255, 225, 139, 0.9)";
      for (let i = 0; i < 3; i++) {
        const a = sim.time * 4 + (i / 3) * TAU;
        const px = e.x + Math.cos(a) * e.r * 0.9;
        const py = e.y - e.r - 18 + Math.sin(a) * 4;
        g.beginPath();
        g.arc(px, py, 2, 0, TAU);
        g.fill();
      }
    }

    if (!e.boss && e.hp < e.maxHp) {
      const wbar = Math.max(24, e.r * 1.5);
      const x = e.x - wbar / 2;
      const y = e.y - e.r - (def.id === "brute" ? 22 : 16);
      g.fillStyle = "rgba(10, 9, 6, 0.55)";
      g.fillRect(x, y, wbar, 3);
      g.fillStyle = e.frozen > 0 ? "#8bf1e4" : "#d46f4e";
      g.fillRect(x, y, wbar * clamp(e.hp / e.maxHp, 0, 1), 3);
    }
  }

  function drawBullets(sim) {
    for (const b of sim.bullets) {
      const speed = Math.hypot(b.vx, b.vy) || 1;
      const tail = Math.min(28, speed * 0.012);
      const nx = b.vx / speed;
      const ny = b.vy / speed;
      ctx.strokeStyle = hexA(b.color, 0.2);
      ctx.lineWidth = b.width * 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(b.x - nx * tail, b.y - ny * tail);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.strokeStyle = hexA(b.color, 0.9);
      ctx.lineWidth = b.width;
      ctx.beginPath();
      ctx.moveTo(b.x - nx * tail * 0.72, b.y - ny * tail * 0.72);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    for (const b of sim.eBullets) {
      if (currentQuality().simplified) {
        ctx.fillStyle = "rgba(190, 240, 110, 0.2)";
        ctx.beginPath();
        ctx.arc(b.x, b.y, 10, 0, TAU);
        ctx.fill();
      } else {
        const glow = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, 14);
        glow.addColorStop(0, "rgba(210, 255, 128, 0.5)");
        glow.addColorStop(1, "rgba(126, 190, 61, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 14, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(236, 255, 183, 0.85)";
      ctx.beginPath();
      ctx.arc(b.x - 1.5, b.y - 1.5, b.r * 0.36, 0, TAU);
      ctx.fill();
    }
  }

  function drawProjectiles(sim) {
    for (const proj of sim.projectiles) {
      const h = proj.height || 0;
      ctx.fillStyle = "rgba(45, 28, 10, 0.24)";
      ctx.beginPath();
      ctx.ellipse(proj.x, proj.y + 3, 7, 3.2, 0, 0, TAU);
      ctx.fill();

      const py = proj.y - h;
      if (proj.type === "gravcore" || proj.type === "blastcore") {
        ctx.save();
        ctx.translate(proj.x, py);
        ctx.rotate(Math.sin(sim.time * 8 + proj.spin) * 0.22);
        drawAnnihCore(ctx, 0, 0, 1.05, sim.time, proj.type === "blastcore" ? "blast" : "grav");
        ctx.restore();
        continue;
      }
      ctx.save();
      ctx.translate(proj.x, py);
      ctx.rotate(sim.time * proj.spin);
      if (proj.type === "frag") {
        ctx.fillStyle = "#3b4631";
        ctx.beginPath();
        ctx.arc(0, 0, 5.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#d8a65f";
        ctx.fillRect(-2.2, -5.2, 4.4, 2.1);
      } else if (proj.type === "molotov") {
        ctx.fillStyle = "#c96a2d";
        roundRectPath(ctx, -3.2, -6, 6.4, 11, 2.6);
        ctx.fill();
        ctx.fillStyle = "#f3c067";
        ctx.fillRect(-1.2, -9, 2.4, 4);
        ctx.fillStyle = "rgba(255, 148, 58, 0.85)";
        ctx.beginPath();
        ctx.arc(0, -9.6, 2.2, 0, TAU);
        ctx.fill();
      } else if (proj.type === "cryo") {
        ctx.fillStyle = "#5d9f9a";
        ctx.beginPath();
        ctx.arc(0, 0, 5.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#b9fff6";
        ctx.beginPath();
        ctx.arc(-1.2, -1.4, 2.1, 0, TAU);
        ctx.fill();
      } else if (proj.type === "emberfire") {
        ctx.fillStyle = "#b84a22";
        roundRectPath(ctx, -4, -6.5, 8, 13, 3);
        ctx.fill();
        ctx.fillStyle = "#ffb45e";
        ctx.fillRect(-4, -2.2, 8, 2.6);
        ctx.fillStyle = "#2e2a22";
        ctx.fillRect(-3.2, -8.6, 6.4, 2.8);
        ctx.fillStyle = "rgba(255, 190, 84, 0.95)";
        ctx.beginPath();
        ctx.arc(0, -10.2, 2.6, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#ffe6b0";
        ctx.beginPath();
        ctx.arc(0, -10.2, 1.1, 0, TAU);
        ctx.fill();
      } else if (proj.type === "gasmire") {
        ctx.fillStyle = "#5d7a3c";
        roundRectPath(ctx, -4, -6.5, 8, 13, 3);
        ctx.fill();
        ctx.fillStyle = "#cfe39a";
        ctx.fillRect(-4, -2.2, 8, 2.6);
        ctx.fillStyle = "#262d1c";
        ctx.fillRect(-3.2, -8.6, 6.4, 2.8);
        ctx.strokeStyle = "rgba(214, 242, 154, 0.75)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, -8.4, 3.4, 0, TAU);
        ctx.stroke();
      } else if (proj.type === "hellfire") {
        ctx.fillStyle = "#3a2c20";
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#16130f";
        ctx.beginPath();
        ctx.arc(0, 0, 6, Math.PI, TAU);
        ctx.fill();
        ctx.fillStyle = "#ff7a3d";
        ctx.fillRect(-6, -1.4, 12, 2.8);
        ctx.fillStyle = "#ffd89a";
        ctx.beginPath();
        ctx.arc(-2.4, 1.2, 1.4, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 138, 62, 0.8)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 8.6 + Math.sin(sim.time * 22) * 1.2, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = "#2a241c";
        roundRectPath(ctx, -2.2, -9, 4.4, 3.4, 1.2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#4a4530";
        roundRectPath(ctx, -4.5, -4.5, 9, 9, 2);
        ctx.fill();
        ctx.fillStyle = "#e5ca84";
        ctx.beginPath();
        ctx.arc(0, 0, 2.3, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawShrapnels(sim) {
    for (const s of sim.shrapnels) {
      const alpha = clamp(s.life / s.maxLife + 0.35, 0, 1);
      const speed = Math.hypot(s.vx, s.vy);
      const tail = Math.min(16, speed * 0.022);
      const ux = Math.cos(s.angle);
      const uy = Math.sin(s.angle);
      ctx.strokeStyle = `rgba(255, 176, 84, ${0.55 * alpha})`;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x - ux * tail, s.y - uy * tail);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 242, 210, ${0.95 * alpha})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(s.x - ux * tail * 0.7, s.y - uy * tail * 0.7);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 214, 140, ${0.9 * alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.2, 0, TAU);
      ctx.fill();
    }
  }

  function drawShockwaves(sim) {
    for (const w of sim.waves) {
      const t = clamp(w.dist / w.maxDist, 0, 1);
      const alpha = clamp(1 - t * 0.3, 0.4, 1);
      ctx.save();
      ctx.translate(w.x0, w.y0);
      ctx.rotate(w.a);
      ctx.globalAlpha = alpha;
      if (!currentQuality().simplified) {
        const glow = ctx.createRadialGradient(w.dist, 0, 2, w.dist, 0, 44);
        glow.addColorStop(0, "rgba(200, 172, 255, 0.4)");
        glow.addColorStop(1, "rgba(200, 172, 255, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(w.dist, 0, 44, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(203, 178, 255, 0.9)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, w.dist, -0.46, 0.46);
      ctx.stroke();
      ctx.strokeStyle = "rgba(240, 232, 255, 0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1, w.dist - 12), -0.38, 0.38);
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawParticles(sim) {
    for (const p of sim.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      if (p.type === "casing") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-2, -1, 4, 2);
        ctx.restore();
      } else if (p.type === "blood") {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size, p.size * 0.68, p.rotation, 0, TAU);
        ctx.fill();
      } else if (p.type === "frost") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation + sim.time);
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.6, 0);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size * 0.6, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (p.type === "spark") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, p.size * 0.55), 0, TAU);
        ctx.fill();
      } else if (p.type === "fire") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.7 + (1 - alpha) * 0.4), 0, TAU);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawRings(sim) {
    for (const r of sim.rings) {
      const t = 1 - r.life / r.maxLife;
      const ease = 1 - Math.pow(1 - t, 2);
      const radius = Math.max(1, r.radius * (0.28 + ease * 0.72));
      ctx.globalAlpha = Math.pow(1 - t, 0.9);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.width * (1 - t * 0.65);
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawFlashes(sim) {
    for (const f of sim.flashes) {
      const life = f.life / f.maxLife;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.globalAlpha = life;
      const s = f.size;
      ctx.fillStyle = "rgba(255, 229, 166, 0.92)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(21 * s, -6 * s);
      ctx.lineTo(13 * s, 0);
      ctx.lineTo(21 * s, 6 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 226, 0.95)";
      ctx.beginPath();
      ctx.arc(4, 0, 3.2 * s, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 192, 90, 0.55)";
      ctx.beginPath();
      ctx.moveTo(2, -2.5 * s);
      ctx.lineTo(11 * s, -10 * s);
      ctx.lineTo(9 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawFloaters(sim) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const f of sim.floaters) {
      const alpha = clamp(f.life / f.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${f.size / VIEW_SCALE}px "Rajdhani", "Microsoft YaHei", sans-serif`;
      ctx.lineWidth = 3 / VIEW_SCALE;
      ctx.strokeStyle = "rgba(20, 13, 7, 0.7)";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  function drawWorldActors(sim) {
    const actors = [];
    for (const e of sim.enemies) if (!e.dead) actors.push(e);
    actors.push(sim.player);
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) {
      if (a === sim.player) drawPlayer(ctx, sim, a);
      else drawEnemy(ctx, sim, a);
    }
  }

  function drawDrone(sim) {
    const p = sim.player;
    if (!p || p.droneTimer <= 0 || p.dead) return;
    const x = p.droneX;
    const y = p.droneY;
    const bob = Math.sin(sim.time * 6) * 1.8;

    ctx.fillStyle = "rgba(35, 48, 40, 0.3)";
    ctx.beginPath();
    ctx.ellipse(x + 3, y + 18, 12, 4.5, 0, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.lineCap = "round";

    ctx.strokeStyle = "#2c3b46";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(-12, -12);
    ctx.moveTo(5, -5);
    ctx.lineTo(12, -12);
    ctx.moveTo(-5, 5);
    ctx.lineTo(-12, 12);
    ctx.moveTo(5, 5);
    ctx.lineTo(12, 12);
    ctx.stroke();

    for (const [rx, ry] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) {
      ctx.strokeStyle = "rgba(143, 226, 255, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 6, 2, sim.time * 12, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = "rgba(210, 246, 255, 0.8)";
      ctx.beginPath();
      ctx.moveTo(rx - 6.5, ry);
      ctx.lineTo(rx + 6.5, ry);
      ctx.stroke();
    }

    const bodyGrad = ctx.createLinearGradient(0, -7, 0, 8);
    bodyGrad.addColorStop(0, "#5f8598");
    bodyGrad.addColorStop(1, "#263743");
    ctx.fillStyle = bodyGrad;
    roundRectPath(ctx, -7, -6, 14, 12, 3.5);
    ctx.fill();
    ctx.strokeStyle = "rgba(143, 226, 255, 0.9)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#e8fbff";
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, TAU);
    ctx.fill();
    const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
    glow.addColorStop(0, "rgba(143, 226, 255, 0.45)");
    glow.addColorStop(1, "rgba(143, 226, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawScopeAimLine(sim) {
    const p = sim.player;
    if (!p || p.dead || p.weaponId !== AWP_ID) return;
    const scoped = p.scopeState === 2;
    if (!scoped && p.scopeState !== 1) return;
    const w = WEAPONS[AWP_ID];
    const prog = scoped ? 1 : clamp(p.scopeTimer / (w.scopeTime || 0.8), 0, 1);
    if (prog <= 0) return;
    const sx = p.x + Math.cos(p.angle) * (w.gunLength - 4);
    const sy = p.y + Math.sin(p.angle) * (w.gunLength - 4);
    const len = w.range * 0.8 * prog;
    const ex = sx + Math.cos(p.angle) * len;
    const ey = sy + Math.sin(p.angle) * len;

    ctx.save();
    ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(255, 48, 36, ${0.1 + 0.2 * prog})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 70, 54, ${0.3 + 0.65 * prog})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 96, 76, ${0.45 + 0.55 * prog})`;
    ctx.beginPath();
    ctx.arc(ex, ey, 2.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawLaserBeam(sim) {
    const p = sim.player;
    if (!p || p.laserTimer <= 0 || p.dead) return;
    const a = p.angle;
    const range = 980;
    const sx = p.x + Math.cos(a) * 20;
    const sy = p.y + Math.sin(a) * 20;
    const ex = p.x + Math.cos(a) * range;
    const ey = p.y + Math.sin(a) * range;
    const flicker = 0.86 + Math.sin(sim.time * 42) * 0.1 + Math.sin(sim.time * 97) * 0.04;

    ctx.save();
    ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";

    ctx.strokeStyle = `rgba(96, 190, 255, ${0.14 * flicker})`;
    ctx.lineWidth = 44;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = `rgba(126, 214, 255, ${0.3 * flicker})`;
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = `rgba(190, 242, 255, ${0.55 * flicker})`;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = `rgba(246, 254, 255, ${0.95 * flicker})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    const originGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 46);
    originGlow.addColorStop(0, `rgba(240, 252, 255, ${0.9 * flicker})`);
    originGlow.addColorStop(0.4, `rgba(140, 224, 255, ${0.35 * flicker})`);
    originGlow.addColorStop(1, "rgba(140, 224, 255, 0)");
    ctx.fillStyle = originGlow;
    ctx.beginPath();
    ctx.arc(sx, sy, 46, 0, TAU);
    ctx.fill();

    const endGlow = ctx.createRadialGradient(ex, ey, 0, ex, ey, 28);
    endGlow.addColorStop(0, `rgba(240, 252, 255, ${0.8 * flicker})`);
    endGlow.addColorStop(1, "rgba(140, 224, 255, 0)");
    ctx.fillStyle = endGlow;
    ctx.beginPath();
    ctx.arc(ex, ey, 28, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawThreatMarkers(sim) {
    if (!run || App.view !== "run" || !sim || sim.demo) return;
    if (run.phase !== "combat" && run.phase !== "dying") return;
    const p = sim.player;
    if (p.dead) return;
    const threats = [];
    for (const e of sim.enemies) {
      if (!e.dead && (e.def.threat || e.boss)) threats.push(e);
    }
    if (!threats.length) return;
    threats.sort((a, b) => (b.boss ? 1 : 0) - (a.boss ? 1 : 0) || Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));

    const cam = sim.camera;
    const sx = (x) => W / 2 + sim.viewOffset.x + (x - cam.x) * VIEW_SCALE;
    const sy = (y) => H / 2 + sim.viewOffset.y + (y - cam.y) * VIEW_SCALE;
    const psx = sx(p.x);
    const psy = sy(p.y);
    let top = IS_TOUCH ? 198 : 158;
    let bottom = H - (IS_TOUCH ? 158 : 148);
    if (bottom - top < 120) {
      top = IS_TOUCH ? 106 : Math.min(top, 64);
      bottom = H - (IS_TOUCH ? 128 : 48);
    }
    const left = 46;
    const right = W - (IS_TOUCH ? 104 : 46);
    const font = '700 10px "Rajdhani", "Microsoft YaHei", sans-serif';
    const perf = currentQuality().simplified;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let drawn = 0;
    for (const e of threats) {
      if (drawn >= 6) break;
      const ex = sx(e.x);
      const ey = sy(e.y);
      const color = e.boss ? "#ff7f5c" : "#f2b45c";
      const pulse = 0.62 + Math.sin(sim.time * 5.4 + e.id * 1.7) * 0.22;
      const onScreen = ex > left && ex < right && ey > top && ey < bottom;
      if (onScreen) {
        const r = Math.max(16, e.r * VIEW_SCALE + 10);
        const L = Math.min(13, r * 0.6);
        ctx.shadowColor = e.boss ? "rgba(255, 96, 60, 0.7)" : "rgba(242, 180, 92, 0.6)";
        ctx.shadowBlur = perf ? 0 : 9;
        ctx.globalAlpha = pulse;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        for (const [cxs, cys] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const bx = ex + cxs * r;
          const by = ey + cys * r;
          ctx.beginPath();
          ctx.moveTo(bx - cxs * L, by);
          ctx.lineTo(bx, by);
          ctx.lineTo(bx, by - cys * L);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        const label = e.boss ? e.def.name : "高危";
        ctx.font = font;
        const tw = ctx.measureText(label).width;
        const lx = clamp(ex, left + tw / 2 + 6, right - tw / 2 - 6);
        const ly = clamp(ey - r - 12, top + 10, bottom - 10);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = "rgba(8, 9, 12, 0.78)";
        roundRectPath(ctx, lx - tw / 2 - 6, ly - 8, tw + 12, 16, 4);
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = color;
        ctx.fillText(label, lx, ly);
        ctx.globalAlpha = 1;
        drawn++;
        continue;
      }

      const dx = ex - psx;
      const dy = ey - psy;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      let t = Infinity;
      if (ux > 0.0001) t = Math.min(t, (right - psx) / ux);
      else if (ux < -0.0001) t = Math.min(t, (left - psx) / ux);
      if (uy > 0.0001) t = Math.min(t, (bottom - psy) / uy);
      else if (uy < -0.0001) t = Math.min(t, (top - psy) / uy);
      if (!Number.isFinite(t) || t < 0) t = 0;
      const ax = clamp(psx + ux * t, left, right);
      const ay = clamp(psy + uy * t, top, bottom);
      const ang = Math.atan2(uy, ux);

      ctx.globalAlpha = 0.82;
      ctx.fillStyle = "rgba(8, 9, 12, 0.72)";
      ctx.beginPath();
      ctx.arc(ax, ay, 15, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.globalAlpha = pulse;
      ctx.shadowColor = e.boss ? "rgba(255, 96, 60, 0.8)" : "rgba(242, 180, 92, 0.7)";
      ctx.shadowBlur = perf ? 0 : 8;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-8, -11);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-8, 11);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = pulse * 0.5;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      const label = `${Math.round(Math.hypot(e.x - p.x, e.y - p.y) / 10)}m`;
      ctx.font = font;
      const tw = ctx.measureText(label).width;
      const lx = clamp(ax - ux * 32, left + tw / 2 + 4, right - tw / 2 - 4);
      const ly = clamp(ay - uy * 32, top + 10, bottom - 10);
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = "rgba(8, 9, 12, 0.72)";
      roundRectPath(ctx, lx - tw / 2 - 5, ly - 7, tw + 10, 14, 3);
      ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = color;
      ctx.fillText(label, lx, ly);
      ctx.globalAlpha = 1;
      drawn++;
    }
    ctx.restore();
  }

  function drawWorld(sim) {
    ctx.save();
    worldTransform(ctx, sim);
    drawGroundMarks(sim);
    drawTracks(sim);
    drawBossTelegraphs(sim);
    drawZones(sim);
    drawActorShadows(sim);
    drawPickups(sim);
    drawDecoys(sim);
    drawCacti(sim);
    drawWorldActors(sim);
    drawScopeAimLine(sim);
    drawCores(sim);
    drawDrone(sim);
    drawLaserBeam(sim);
    drawProjectiles(sim);
    drawShrapnels(sim);
    drawShockwaves(sim);
    drawBullets(sim);
    drawParticles(sim);
    drawRings(sim);
    drawFlashes(sim);
    drawFloaters(sim);
    ctx.restore();
  }

  function drawScreenFx(sim) {
    ctx.fillStyle = vignetteGradient;
    ctx.fillRect(0, 0, W, H);

    if (sim && sim.flash) {
      const t = clamp(sim.flash.time / sim.flash.max, 0, 1);
      ctx.globalAlpha = t;
      ctx.fillStyle = sim.flash.color;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    if (sim && !sim.demo && sim.player && !sim.player.dead) {
      const hpRatio = sim.player.hp / sim.player.maxHp;
      if (hpRatio < 0.34) {
        const pulse = (Math.sin(performance.now() / 210) + 1) * 0.5;
        const grad = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.7);
        grad.addColorStop(0, "rgba(120, 18, 12, 0)");
        grad.addColorStop(1, `rgba(120, 18, 12, ${0.12 + pulse * 0.16 + (0.34 - hpRatio) * 0.4})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      }
    }
  }

  function drawScopeReticle(sim, p, w, over) {
    const R = 64;
    const accent = over ? "#ff8b69" : "#ffffff";
    ctx.save();
    ctx.translate(mouse.x, mouse.y);

    const lens = ctx.createRadialGradient(0, 0, R * 0.28, 0, 0, R);
    lens.addColorStop(0, "rgba(8, 12, 12, 0.02)");
    lens.addColorStop(0.72, "rgba(6, 10, 10, 0.1)");
    lens.addColorStop(1, "rgba(2, 4, 4, 0.5)");
    ctx.fillStyle = lens;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = "rgba(10, 12, 11, 0.95)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, R + 2.5, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = over ? "rgba(255, 139, 105, 0.85)" : "rgba(208, 222, 214, 0.6)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 104, 82, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, R - 5, 0, TAU);
    ctx.stroke();

    const gap = 8;
    ctx.lineCap = "butt";
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-R + 3, 0);
    ctx.lineTo(-gap, 0);
    ctx.moveTo(gap, 0);
    ctx.lineTo(R - 3, 0);
    ctx.moveTo(0, -R + 3);
    ctx.lineTo(0, -gap);
    ctx.moveTo(0, gap);
    ctx.lineTo(0, R - 3);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(14, 18, 17, 0.95)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-R + 3, 0);
    ctx.lineTo(-gap, 0);
    ctx.moveTo(gap, 0);
    ctx.lineTo(R - 3, 0);
    ctx.moveTo(0, -R + 3);
    ctx.lineTo(0, -gap);
    ctx.moveTo(0, gap);
    ctx.lineTo(0, R - 3);
    ctx.stroke();

    ctx.strokeStyle = "rgba(14, 18, 17, 0.95)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-R + 3, 0);
    ctx.lineTo(-R + 17, 0);
    ctx.moveTo(R - 3, 0);
    ctx.lineTo(R - 17, 0);
    ctx.moveTo(0, -R + 3);
    ctx.lineTo(0, -R + 17);
    ctx.moveTo(0, R - 3);
    ctx.lineTo(0, R - 17);
    ctx.stroke();

    ctx.strokeStyle = "rgba(16, 20, 19, 0.9)";
    ctx.lineWidth = 1;
    for (const d of [24, 38, 52]) {
      ctx.beginPath();
      ctx.moveTo(-d, -4);
      ctx.lineTo(-d, 4);
      ctx.moveTo(d, -4);
      ctx.lineTo(d, 4);
      ctx.moveTo(-4, -d);
      ctx.lineTo(4, -d);
      ctx.moveTo(-4, d);
      ctx.lineTo(4, d);
      ctx.stroke();
    }

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, 1.7, 0, TAU);
    ctx.fill();

    if (p.boltTimer > 0) {
      const total = w.boltTime || w.fireRate || 1;
      const prog = clamp(1 - p.boltTimer / total, 0, 1);
      ctx.strokeStyle = "rgba(255, 105, 84, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, R + 8, -Math.PI / 2, -Math.PI / 2 + TAU * prog);
      ctx.stroke();
    }

    if (sim.hitmark > 0) {
      ctx.strokeStyle = "rgba(255, 232, 198, 0.95)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (i / 4) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
        ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCrosshair(sim) {
    if (IS_TOUCH) return;
    if (!run || App.view !== "run" || run.phase !== "combat" || run.paused || App.modal || App.transitioning) return;
    if (!mouse.inside) return;
    const p = run.sim.player;
    const w = WEAPONS[p.weaponId];
    const world = screenToWorld(run.sim, mouse.x, mouse.y);
    let over = false;
    for (const e of run.sim.enemies) {
      if (e.dead) continue;
      if (Math.hypot(world.x - e.x, world.y - e.y) < e.r + 9) {
        over = true;
        break;
      }
    }

    if (w.id === AWP_ID && p.scopeState === 2) {
      drawScopeReticle(sim, p, w, over);
      return;
    }

    const accent = over ? "#ff8b69" : "#ffffff";
    let spread = 7 + p.bloom * 520 + (p.moving > 0.2 ? 2 : 0);
    if (w.id === AWP_ID) spread = 8 + (w.hipSpread || 0.35) * 105 + p.bloom * 200 + (p.moving > 0.2 ? 3 : 0);
    ctx.save();
    ctx.translate(mouse.x, mouse.y);
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.lineWidth = 1.25;
    ctx.lineCap = "round";

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      const inner = spread;
      const outer = spread + 5.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.stroke();
    }

    ctx.globalAlpha = 0.36;
    ctx.setLineDash([2, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, spread + 9, sim.time * 0.45, sim.time * 0.45 + TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    ctx.beginPath();
    ctx.arc(0, 0, 1.4, 0, TAU);
    ctx.fill();

    if (p.reloadTimer > 0) {
      const prog = 1 - p.reloadTimer / p.reloadDuration;
      ctx.strokeStyle = "rgba(244, 197, 108, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, spread + 15, -Math.PI / 2, -Math.PI / 2 + TAU * prog);
      ctx.stroke();
    } else if (p.boltTimer > 0 && w.id === AWP_ID) {
      const total = w.boltTime || 1;
      const prog = clamp(1 - p.boltTimer / total, 0, 1);
      ctx.strokeStyle = "rgba(255, 108, 86, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, spread + 15, -Math.PI / 2, -Math.PI / 2 + TAU * prog);
      ctx.stroke();
    }

    if (sim.hitmark > 0) {
      ctx.strokeStyle = "rgba(255, 232, 198, 0.95)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (i / 4) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
        ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!sandPattern) sandPattern = makeSandPattern();

    const sim = App.view === "run" && run ? run.sim : demo;
    drawTerrain(sim);
    if (sim) {
      drawWorld(sim);
      drawScreenFx(sim);
      drawThreatMarkers(sim);
      drawCrosshair(sim);
    } else {
      drawScreenFx(null);
    }
  }

  /* ---------------------------------------------------------
     Screens, HUD and shop UI
     --------------------------------------------------------- */
  const hudRefs = {
    skillCards: [],
    ultCard: null,
    ultBar: null,
    ultLabel: null,
    itemSlots: []
  };
  const touchRefs = { skillBtns: [], ultBtn: null, itemBtns: new Map() };
  let bannerTimer = 0;

  const ITEM_SHORT = { frag: "手雷", molotov: "燃烧瓶", cryo: "冷冻雷", decoy: "诱饵" };

  function showToast(message, type = "") {
    const node = document.createElement("div");
    node.className = `toast ${type}`.trim();
    node.textContent = message;
    el.toastWrap.appendChild(node);
    while (el.toastWrap.children.length > 3) el.toastWrap.firstElementChild.remove();
    setTimeout(() => {
      node.classList.add("removing");
      setTimeout(() => node.remove(), 240);
    }, 2600);
  }

  function addFeed(html, danger = false) {
    if (!el.eventFeed) return;
    const node = document.createElement("div");
    node.className = `feed-item${danger ? " danger" : ""}`;
    node.innerHTML = html;
    el.eventFeed.appendChild(node);
    while (el.eventFeed.children.length > 5) el.eventFeed.firstElementChild.remove();
    setTimeout(() => {
      node.style.transition = "opacity 0.4s ease";
      node.style.opacity = "0";
      setTimeout(() => node.remove(), 420);
    }, 5200);
  }

  function showBanner(kicker, title, subtitle, alert) {
    el.waveBanner.className = `wave-banner${alert ? " alert" : ""}`;
    el.waveBanner.innerHTML = `<span class="w-kicker">${kicker}</span><strong>${title}</strong><small>${subtitle}</small>`;
    void el.waveBanner.offsetWidth;
    el.waveBanner.classList.add("show");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => el.waveBanner.classList.remove("show"), 2750);
  }

  function updateMenuBest() {
    el.menuBest.textContent = best.wave > 0 ? `第 ${best.wave} 波` : "第 0 波";
  }

  function screenTransition(action) {
    if (App.transitioning) return;
    App.transitioning = true;
    el.screenFader.classList.add("active");
    setTimeout(() => {
      try {
        action();
      } catch (err) {
        showFatalError(err);
      }
      setTimeout(() => {
        el.screenFader.classList.remove("active");
        App.transitioning = false;
      }, 260);
    }, 260);
  }

  function showHeroScreen() {
    App.view = "heroes";
    Sound.setMusic("menu");
    el.menuScreen.classList.add("hidden");
    el.heroScreen.classList.remove("hidden");
    el.hud.classList.add("hidden");
    el.hud.setAttribute("aria-hidden", "true");
    document.body.classList.remove("in-combat");
    mouse.down = false;
    resetTouchInput();
    const counter = el.heroScreen.querySelector(".stage-counter");
    if (counter) {
      const total = String(HEROES.length).padStart(2, "0");
      const unit = document.createElement("span");
      unit.textContent = "/ 干员档案";
      counter.textContent = total + " ";
      counter.appendChild(unit);
    }
    selectHero(App.selectedHero);
  }

  function selectHero(id) {
    App.selectedHero = id;
    const hero = getHero(id);
    let selectedCard = null;
    document.querySelectorAll(".hero-card").forEach((card) => {
      const isSelected = card.dataset.hero === id;
      card.classList.toggle("selected", isSelected);
      if (isSelected) selectedCard = card;
    });
    if (selectedCard && el.heroScreen.scrollHeight > el.heroScreen.clientHeight + 4) {
      const view = el.heroScreen.getBoundingClientRect();
      const rect = selectedCard.getBoundingClientRect();
      const footer = el.heroScreen.querySelector(".hero-footer");
      const limit = footer ? footer.getBoundingClientRect().top : view.bottom;
      if (rect.bottom > limit - 6) {
        el.heroScreen.scrollTop += rect.bottom - (limit - 6);
      } else if (rect.top < view.top + 6) {
        el.heroScreen.scrollTop -= view.top + 6 - rect.top;
      }
    }
    el.selectedHeroName.textContent = hero.name;
    el.selectedHeroRole.textContent = `${hero.codename} · ${hero.role}`;
    const label = el.deployBtn.querySelector(".btn-main");
    if (label) label.textContent = `确认部署 · ${hero.name}`;
  }

  function cycleHero(dir) {
    const idx = HEROES.findIndex((h) => h.id === App.selectedHero);
    const next = (idx + dir + HEROES.length) % HEROES.length;
    selectHero(HEROES[next].id);
    Sound.click();
  }

  /* ---------------------------------------------------------
     Inline hero portraits
     --------------------------------------------------------- */
  function raiderPortrait() {
    return `
<svg viewBox="0 0 340 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <radialGradient id="ra-halo" cx="50%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#f4a63a" stop-opacity=".34"/>
      <stop offset="55%" stop-color="#f4a63a" stop-opacity=".08"/>
      <stop offset="100%" stop-color="#f4a63a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ra-coat" x1=".15" y1="0" x2=".82" y2="1">
      <stop offset="0" stop-color="#7f5a35"/>
      <stop offset=".55" stop-color="#4d3621"/>
      <stop offset="1" stop-color="#241a12"/>
    </linearGradient>
    <linearGradient id="ra-scarf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f0b158"/>
      <stop offset="1" stop-color="#9c4f1c"/>
    </linearGradient>
    <linearGradient id="ra-goggle" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffd98a"/>
      <stop offset="1" stop-color="#c17724"/>
    </linearGradient>
    <radialGradient id="ra-face" cx="50%" cy="38%" r="64%">
      <stop offset="0" stop-color="#ad8460"/>
      <stop offset="1" stop-color="#775337"/>
    </radialGradient>
  </defs>
  <circle cx="170" cy="166" r="136" fill="url(#ra-halo)"/>
  <g fill="#f4a63a" opacity=".32">
    <rect x="161" y="26" width="18" height="1.5"/>
    <rect x="168" y="18" width="4" height="18"/>
    <rect x="38" y="198" width="14" height="1.4"/>
    <rect x="42" y="187" width="1.4" height="22"/>
    <rect x="288" y="170" width="14" height="1.4"/>
    <rect x="294" y="159" width="1.4" height="22"/>
    <rect x="238" y="72" width="9" height="9" transform="rotate(45 242.5 76.5)"/>
  </g>
  <path d="M0 330 Q74 288 146 310 T340 296 L340 400 L0 400Z" fill="#2a1c10" opacity=".52"/>
  <path d="M124 222 C78 234 42 288 22 350 L54 362 C72 304 98 260 138 242Z" fill="#a45a24"/>
  <path d="M130 232 C92 244 60 284 44 334 L56 338 C74 294 102 258 142 246Z" fill="#d98a38" opacity=".55"/>
  <path d="M72 400 C70 330 92 270 128 246 L212 246 C248 270 270 330 268 400Z" fill="url(#ra-coat)"/>
  <path d="M126 252 C138 272 202 272 214 252 L228 400 L112 400Z" fill="#33251a" opacity=".6"/>
  <path d="M139 250 L160 270 L181 250 L194 400 L146 400Z" fill="#241a11"/>
  <path d="M127 248 L143 248 L178 400 L162 400Z" fill="#1f1810"/>
  <path d="M213 248 L197 248 L164 400 L180 400Z" fill="#1f1810"/>
  <path d="M94 330 L246 330 L250 358 L90 358Z" fill="#1c1710" opacity=".82"/>
  <g fill="#57412a">
    <rect x="105" y="340" width="28" height="34" rx="4"/>
    <rect x="207" y="340" width="28" height="34" rx="4"/>
    <rect x="154" y="337" width="32" height="25" rx="4"/>
  </g>
  <circle cx="170" cy="348" r="7" fill="#d7a349"/>
  <circle cx="170" cy="348" r="3" fill="#3a2a19"/>
  <path d="M72 304 C68 268 82 246 110 240 L132 257 L94 336Z" fill="#3b2a1b"/>
  <path d="M268 304 C272 268 258 246 230 240 L208 257 L246 336Z" fill="#3b2a1b"/>
  <path d="M82 292 C81 270 90 255 109 249 L116 260 L93 308Z" fill="#5a4127" opacity=".8"/>
  <path d="M258 292 C259 270 250 255 231 249 L224 260 L247 308Z" fill="#5a4127" opacity=".8"/>
  <path d="M132 242 C142 254 198 254 208 242 L212 258 C196 270 144 270 128 258Z" fill="#191610"/>
  <path d="M115 228 C139 254 201 254 225 228 L239 258 C204 282 136 282 101 258Z" fill="url(#ra-scarf)"/>
  <path d="M130 252 C149 268 191 268 210 252 L204 268 C185 280 155 280 136 268Z" fill="#6e401d" opacity=".65"/>
  <path d="M111 228 C100 132 143 94 170 94 C197 94 240 132 229 228 C207 248 133 248 111 228Z" fill="#342519"/>
  <path d="M124 211 C117 138 145 110 170 110 C195 110 223 138 216 211 C200 230 140 230 124 211Z" fill="#191510"/>
  <path d="M136 164 C138 199 152 219 170 223 C188 219 202 199 204 164 C188 177 152 177 136 164Z" fill="url(#ra-face)"/>
  <path d="M136 186 C150 199 190 199 204 186 L200 213 C188 225 152 225 140 213Z" fill="#23241c"/>
  <g fill="#191b15" opacity=".55">
    <rect x="144" y="196" width="52" height="2" rx="1"/>
    <rect x="147" y="203" width="46" height="2" rx="1"/>
    <rect x="151" y="210" width="38" height="1.6" rx=".8"/>
  </g>
  <path d="M164 173 L177 173 L170 186Z" fill="#6b4830"/>
  <rect x="126" y="147" width="88" height="21" rx="9" fill="#141812"/>
  <path d="M124 150 L216 150 L212 158 L128 158Z" fill="#2f352c"/>
  <path d="M121 158 L219 158 L216 164 L124 164Z" fill="#22261f" opacity=".8"/>
  <circle cx="146" cy="157" r="11" fill="#201d13"/>
  <circle cx="194" cy="157" r="11" fill="#201d13"/>
  <circle cx="146" cy="157" r="8" fill="url(#ra-goggle)"/>
  <circle cx="194" cy="157" r="8" fill="url(#ra-goggle)"/>
  <circle cx="146" cy="157" r="3.2" fill="#24160a"/>
  <circle cx="194" cy="157" r="3.2" fill="#24160a"/>
  <circle cx="143" cy="154" r="2" fill="#fff1c9" opacity=".9"/>
  <circle cx="191" cy="154" r="2" fill="#fff1c9" opacity=".9"/>
  <rect x="159" y="156" width="22" height="3" rx="1.5" fill="#4a4b36"/>
  <path d="M114 220 C130 236 150 241 170 241 C190 241 210 236 226 220 L220 236 C198 249 142 249 120 236Z" fill="#6d4a29" opacity=".6"/>
  <path d="M136 230 C148 240 192 240 204 230 L200 241 C186 250 154 250 140 241Z" fill="#a86a31" opacity=".5"/>
  <g transform="translate(238 362) rotate(-32)">
    <rect x="0" y="0" width="18" height="122" rx="5" fill="#262720"/>
    <rect x="5" y="16" width="8" height="55" rx="3" fill="#514735"/>
    <rect x="5" y="8" width="7" height="16" fill="#987139"/>
    <rect x="0" y="98" width="18" height="30" rx="4" fill="#5a3e24"/>
    <rect x="-4" y="64" width="26" height="7" rx="2" fill="#171813"/>
    <rect x="3" y="44" width="12" height="15" fill="#3b3428"/>
    <rect x="12" y="4" width="4" height="100" fill="#f4a63a" opacity=".2"/>
  </g>
  <path d="M227 317 C243 312 256 320 258 332 C249 340 235 340 225 332Z" fill="#8a6142"/>
  <path d="M226 327 C239 325 250 333 247 343 C237 347 225 341 219 335Z" fill="#6f4431"/>
  <g transform="translate(170 299)">
    <path d="M0 -12 L13 0 L0 12 L-13 0Z" fill="#f4a63a"/>
    <path d="M0 -6 L6 0 L0 6 L-6 0Z" fill="#3b2a19"/>
  </g>
  <path d="M96 386 C99 346 110 309 126 280 L134 400 L96 400Z" fill="#17120b" opacity=".22"/>
  <path d="M244 386 C241 346 230 309 214 280 L206 400 L244 400Z" fill="#17120b" opacity=".22"/>
  <circle cx="64" cy="186" r="2" fill="#f4a63a" opacity=".55"/>
  <circle cx="282" cy="146" r="1.5" fill="#ffe0a4" opacity=".6"/>
  <circle cx="300" cy="265" r="2.2" fill="#f4a63a" opacity=".3"/>
  <circle cx="39" cy="302" r="1.4" fill="#ffe0a4" opacity=".35"/>
</svg>`;
  }

  function bastionPortrait() {
    return `
<svg viewBox="0 0 340 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <radialGradient id="ba-halo" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#8ebc68" stop-opacity=".3"/>
      <stop offset="100%" stop-color="#8ebc68" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ba-armor" x1=".15" y1="0" x2=".85" y2="1">
      <stop offset="0" stop-color="#6d7d58"/>
      <stop offset=".55" stop-color="#3d4733"/>
      <stop offset="1" stop-color="#20261c"/>
    </linearGradient>
    <linearGradient id="ba-plate" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#879a66"/>
      <stop offset="1" stop-color="#445238"/>
    </linearGradient>
    <linearGradient id="ba-visor" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#d7ffa8"/>
      <stop offset=".5" stop-color="#8dbf61"/>
      <stop offset="1" stop-color="#41632f"/>
    </linearGradient>
  </defs>
  <circle cx="170" cy="172" r="140" fill="url(#ba-halo)"/>
  <path fill-rule="evenodd" d="M170 34 L292 94 L292 228 L170 306 L48 228 L48 94Z M170 54 L274 106 L274 217 L170 284 L66 217 L66 106Z" fill="#8ebc68" opacity=".18"/>
  <g fill="#8ebc68" opacity=".25">
    <rect x="164" y="462" width="12" height="1.5"/>
    <rect x="168" y="18" width="4" height="16"/>
    <rect x="34" y="150" width="13" height="1.4"/>
    <rect x="39" y="142" width="1.4" height="18"/>
    <rect x="292" y="182" width="13" height="1.4"/>
    <rect x="298" y="174" width="1.4" height="18"/>
  </g>
  <path d="M0 336 Q82 292 150 314 T340 300 L340 400 L0 400Z" fill="#1e2619" opacity=".55"/>
  <path d="M36 400 C38 322 66 274 108 252 L232 252 C274 274 302 322 304 400Z" fill="url(#ba-armor)"/>
  <path d="M106 270 L234 270 L244 356 L96 356Z" fill="#4f5c42"/>
  <path d="M120 282 L220 282 L228 344 L112 344Z" fill="#394532"/>
  <path d="M148 282 L192 282 L198 400 L142 400Z" fill="#242d23" opacity=".62"/>
  <g fill="#8b9c6c">
    <circle cx="111" cy="277" r="2.2"/>
    <circle cx="229" cy="277" r="2.2"/>
    <circle cx="113" cy="348" r="2.2"/>
    <circle cx="227" cy="348" r="2.2"/>
    <circle cx="104" cy="316" r="1.7"/>
    <circle cx="236" cy="316" r="1.7"/>
  </g>
  <path d="M40 306 C32 258 56 230 100 228 L122 246 L88 352 L42 344Z" fill="#687a52"/>
  <path d="M300 306 C308 258 284 230 240 228 L218 246 L252 352 L298 344Z" fill="#687a52"/>
  <path d="M48 292 C46 262 62 242 94 238 L104 252 L78 326 L52 320Z" fill="#7c8f63"/>
  <path d="M292 292 C294 262 278 242 246 238 L236 252 L262 326 L288 320Z" fill="#7c8f63"/>
  <g fill="#2d3726" opacity=".55">
    <path d="M60 260 L74 250 L80 266 L66 276Z"/>
    <path d="M280 260 L266 250 L260 266 L274 276Z"/>
    <rect x="62" y="284" width="22" height="4" rx="1" transform="rotate(-18 73 286)"/>
    <rect x="256" y="284" width="22" height="4" rx="1" transform="rotate(18 267 286)"/>
  </g>
  <path d="M74 330 C96 340 110 364 112 400 L72 400Z" fill="#3a4333"/>
  <path d="M266 330 C244 340 230 364 228 400 L268 400Z" fill="#3a4333"/>
  <path d="M78 350 C94 358 101 374 102 400 L82 400Z" fill="#59684a" opacity=".7"/>
  <path d="M262 350 C246 358 239 374 238 400 L258 400Z" fill="#59684a" opacity=".7"/>
  <path d="M134 224 L206 224 L216 252 L124 252Z" fill="#30392b"/>
  <path d="M124 226 C116 166 140 132 170 132 C200 132 224 166 216 226 C200 240 140 240 124 226Z" fill="#59654a"/>
  <path d="M134 216 C126 172 146 146 170 146 C194 146 214 172 206 216Z" fill="#2c352a"/>
  <path d="M158 146 L182 146 L188 174 L152 174Z" fill="#6a7956" opacity=".55"/>
  <path d="M136 178 L204 178 L198 196 L142 196Z" fill="#111a10"/>
  <path d="M144 181 L196 181 L192 190 L148 190Z" fill="url(#ba-visor)"/>
  <path d="M151 183 L172 183 L170 188 L153 188Z" fill="#efffd4" opacity=".92"/>
  <path d="M188 183 L196 183 L193 188 L190 188Z" fill="#efffd4" opacity=".45"/>
  <path d="M126 168 L138 168 L138 210 L126 204Z" fill="#394433"/>
  <path d="M214 168 L202 168 L202 210 L214 204Z" fill="#394433"/>
  <rect x="132" y="204" width="76" height="8" rx="3" fill="#46543b"/>
  <path d="M134 224 L206 224 L216 252 L124 252Z" fill="#30392b"/>
  <path d="M128 238 L212 238 L218 252 L122 252Z" fill="#536343" opacity=".75"/>
  <g transform="translate(170 306)">
    <path d="M0 -23 L19 -14 L19 6 C19 21 9 29 0 34 C-9 29 -19 21 -19 6 L-19 -14Z" fill="#748c57"/>
    <path d="M0 -16 L12 -10 L12 5 C12 15 5 21 0 24 C-5 21 -12 15 -12 5 L-12 -10Z" fill="#2c3728"/>
    <path d="M-2 -9 L2 -9 L2 14 L-2 14Z" fill="#b7d985"/>
    <path d="M-8 0 L8 0 L8 4 L-8 4Z" fill="#b7d985"/>
  </g>
  <g transform="translate(238 352) rotate(-20)">
    <rect x="0" y="0" width="24" height="112" rx="6" fill="#262a22"/>
    <rect x="7" y="18" width="10" height="48" rx="3" fill="#4b523e"/>
    <rect x="6" y="8" width="12" height="16" fill="#8a9b69"/>
    <rect x="-4" y="88" width="32" height="26" rx="5" fill="#36402e"/>
    <rect x="-8" y="54" width="40" height="10" rx="3" fill="#171a14"/>
    <rect x="15" y="4" width="4" height="88" fill="#8ebc68" opacity=".22"/>
  </g>
  <path d="M224 320 C242 315 257 322 260 335 C251 343 235 342 224 334Z" fill="#7c6752"/>
  <path d="M222 330 C236 328 248 336 245 346 C234 350 222 344 216 337Z" fill="#5d4d3c"/>
  <path d="M108 266 C95 286 87 308 88 330 L96 334 C99 311 108 289 122 270Z" fill="#2b3326"/>
  <path d="M232 266 C245 286 253 308 252 330 L244 334 C241 311 232 289 218 270Z" fill="#2b3326"/>
  <circle cx="64" cy="230" r="2" fill="#a8d17c" opacity=".4"/>
  <circle cx="282" cy="214" r="2.4" fill="#a8d17c" opacity=".35"/>
  <circle cx="34" cy="330" r="1.4" fill="#d4f3aa" opacity=".35"/>
</svg>`;
  }

  function frostPortrait() {
    return `
<svg viewBox="0 0 340 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <radialGradient id="fr-halo" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#63ddcd" stop-opacity=".32"/>
      <stop offset="55%" stop-color="#63ddcd" stop-opacity=".07"/>
      <stop offset="100%" stop-color="#63ddcd" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fr-coat" x1=".16" y1="0" x2=".84" y2="1">
      <stop offset="0" stop-color="#506d68"/>
      <stop offset=".55" stop-color="#2f4643"/>
      <stop offset="1" stop-color="#1b2725"/>
    </linearGradient>
    <linearGradient id="fr-visor" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#c8fff8"/>
      <stop offset=".5" stop-color="#63ddcd"/>
      <stop offset="1" stop-color="#2b7771"/>
    </linearGradient>
    <linearGradient id="fr-crystal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c9fff9"/>
      <stop offset=".5" stop-color="#7cf0df"/>
      <stop offset="1" stop-color="#349c93"/>
    </linearGradient>
  </defs>
  <circle cx="170" cy="170" r="138" fill="url(#fr-halo)"/>
  <g opacity=".24" fill="#63ddcd">
    <path d="M42 208 L83 106 L104 214 L63 274Z"/>
    <path d="M258 78 L295 150 L266 218 L238 140Z"/>
    <path d="M286 244 L316 290 L286 340 L258 294Z"/>
    <path d="M54 88 L84 58 L100 102 L70 130Z"/>
  </g>
  <g fill="#9dfff3" opacity=".55">
    <path d="M68 170 L76 148 L86 172 L76 192Z"/>
    <path d="M270 118 L277 101 L286 120 L277 136Z"/>
    <path d="M294 188 L300 175 L307 190 L300 202Z"/>
    <path d="M56 238 L62 226 L68 240 L62 251Z"/>
  </g>
  <g fill="#63ddcd" opacity=".3">
    <rect x="168" y="22" width="4" height="16"/>
    <rect x="162" y="28" width="16" height="1.4"/>
    <rect x="33" y="164" width="14" height="1.4"/>
    <rect x="39" y="156" width="1.4" height="18"/>
    <rect x="291" y="226" width="14" height="1.4"/>
    <rect x="297" y="218" width="1.4" height="18"/>
  </g>
  <path d="M0 334 Q78 292 150 312 T340 300 L340 400 L0 400Z" fill="#16201e" opacity=".58"/>
  <path d="M68 400 C70 326 92 270 126 246 L214 246 C248 270 270 326 272 400Z" fill="url(#fr-coat)"/>
  <path d="M120 330 L96 400 L142 400 L154 340Z" fill="#304744"/>
  <path d="M220 330 L244 400 L198 400 L186 340Z" fill="#304744"/>
  <path d="M136 252 L204 252 L220 400 L120 400Z" fill="#22302e" opacity=".7"/>
  <path d="M142 254 L160 272 L178 254 L196 400 L150 400Z" fill="#1a2725"/>
  <path d="M138 258 L152 258 L174 400 L158 400Z" fill="#293a37"/>
  <path d="M202 258 L188 258 L166 400 L182 400Z" fill="#293a37"/>
  <path d="M84 286 C84 258 100 240 126 234 L138 252 L110 326Z" fill="#3c5551"/>
  <path d="M256 286 C256 258 240 240 214 234 L202 252 L230 326Z" fill="#3c5551"/>
  <path d="M90 278 C92 256 104 244 124 239 L132 251 L110 306Z" fill="#54726c" opacity=".7"/>
  <path d="M250 278 C248 256 236 244 216 239 L208 251 L230 306Z" fill="#54726c" opacity=".7"/>
  <path d="M120 224 C138 244 202 244 220 224 L238 260 C206 282 134 282 102 260Z" fill="#4d6b66"/>
  <path d="M130 236 C148 252 192 252 210 236 L218 252 C198 268 142 268 122 252Z" fill="#233331"/>
  <path d="M110 224 C102 142 140 102 170 102 C200 102 238 142 230 224 C208 242 132 242 110 224Z" fill="#2f4441"/>
  <path d="M122 208 C116 142 144 116 170 116 C196 116 224 142 218 208 C202 224 138 224 122 208Z" fill="#17211f"/>
  <path d="M140 162 C142 196 154 214 170 218 C186 214 198 196 200 162 C186 174 154 174 140 162Z" fill="#bca89b"/>
  <path d="M140 190 C154 202 186 202 200 190 L197 211 C186 222 154 222 143 211Z" fill="#202b29"/>
  <path d="M143 195 L197 195 L194 203 L146 203Z" fill="#17211f"/>
  <rect x="134" y="152" width="72" height="17" rx="7" fill="#1c2927"/>
  <path d="M140 156 L200 156 L196 164 L144 164Z" fill="url(#fr-visor)"/>
  <path d="M148 158 L178 158 L175 163 L151 163Z" fill="#e2fffb"/>
  <path d="M188 158 L196 158 L193 163 L190 163Z" fill="#d7fffa" opacity=".5"/>
  <circle cx="128" cy="178" r="4.2" fill="#45645f"/>
  <circle cx="212" cy="178" r="4.2" fill="#45645f"/>
  <circle cx="128" cy="178" r="1.5" fill="#8ffff2" opacity=".7"/>
  <circle cx="212" cy="178" r="1.5" fill="#8ffff2" opacity=".7"/>
  <path d="M104 292 C126 310 214 310 236 292 L244 312 C216 332 124 332 96 312Z" fill="#63ddcd" opacity=".19"/>
  <g transform="translate(170 302)">
    <path d="M0 -22 L14 -10 L10 14 L0 27 L-10 14 L-14 -10Z" fill="url(#fr-crystal)"/>
    <path d="M0 -14 L7 -7 L5 9 L0 16 L-5 9 L-7 -7Z" fill="#ddfffb" opacity=".7"/>
    <path d="M0 -22 L3 -3 L0 27 L-2 5Z" fill="#ffffff" opacity=".28"/>
  </g>
  <path d="M134 258 C144 272 154 280 170 284 C186 280 196 272 206 258" fill="#7cf0df" opacity=".12"/>
  <path d="M226 322 C243 318 255 326 254 338 C244 344 229 340 222 331Z" fill="#4d6b65"/>
  <path d="M224 331 C237 329 248 337 245 346 C234 350 222 344 217 337Z" fill="#3a544f"/>
  <circle cx="249" cy="331" r="4.2" fill="#77e9dc"/>
  <circle cx="249" cy="331" r="1.6" fill="#defffb"/>
  <path d="M94 244 C84 258 77 276 76 294 L82 297 C86 279 94 262 106 250Z" fill="#2a3c39"/>
  <g fill="#a8fff7" opacity=".65">
    <circle cx="64" cy="152" r="1.6"/>
    <circle cx="288" cy="140" r="2"/>
    <circle cx="308" cy="268" r="1.4"/>
    <circle cx="42" cy="306" r="1.8"/>
    <circle cx="262" cy="250" r="1.2"/>
    <circle cx="86" cy="112" r="1.2"/>
  </g>
</svg>`;
  }

  function darkironPortrait() {
    return `
<svg viewBox="0 0 340 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <radialGradient id="di-halo" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#a78bfa" stop-opacity=".34"/>
      <stop offset="55%" stop-color="#a78bfa" stop-opacity=".08"/>
      <stop offset="100%" stop-color="#a78bfa" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="di-armor" x1=".15" y1="0" x2=".85" y2="1">
      <stop offset="0" stop-color="#4a5068"/>
      <stop offset=".55" stop-color="#2c3044"/>
      <stop offset="1" stop-color="#14161f"/>
    </linearGradient>
    <linearGradient id="di-plate" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7a819e"/>
      <stop offset="1" stop-color="#3a4056"/>
    </linearGradient>
    <linearGradient id="di-visor" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f0e7ff"/>
      <stop offset=".5" stop-color="#a78bfa"/>
      <stop offset="1" stop-color="#5b3fb8"/>
    </linearGradient>
    <radialGradient id="di-core" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#f1e9ff" stop-opacity=".9"/>
      <stop offset=".45" stop-color="#a78bfa" stop-opacity=".55"/>
      <stop offset="1" stop-color="#7c5cff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="di-energy" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#d6c6ff"/>
      <stop offset="1" stop-color="#7c5cff"/>
    </linearGradient>
  </defs>
  <circle cx="170" cy="168" r="140" fill="url(#di-halo)"/>
  <g fill="none" stroke="#a78bfa" opacity=".2">
    <path d="M170 30 L250 76 L250 170 L170 216 L90 170 L90 76Z" stroke-width="1.4"/>
    <path d="M170 48 L234 86 L234 160 L170 198 L106 160 L106 86Z" stroke-width="1"/>
  </g>
  <g fill="#a78bfa" opacity=".35">
    <rect x="166" y="16" width="4" height="16"/>
    <rect x="30" y="176" width="14" height="1.4"/>
    <rect x="294" y="142" width="14" height="1.4"/>
    <path d="M262 62 l8 8 -8 8 -8 -8Z"/>
    <path d="M72 252 l7 7 -7 7 -7 -7Z"/>
    <circle cx="300" cy="286" r="2"/>
    <circle cx="42" cy="310" r="1.6"/>
  </g>
  <path d="M0 336 Q82 292 150 314 T340 300 L340 400 L0 400Z" fill="#161824" opacity=".6"/>
  <path d="M36 400 C38 320 68 270 112 250 L228 250 C272 270 302 320 304 400Z" fill="url(#di-armor)"/>
  <path d="M96 252 C58 258 34 292 30 352 L64 366 C68 314 84 280 116 264Z" fill="#3a4058"/>
  <path d="M244 252 C282 258 306 292 310 352 L276 366 C272 314 256 280 224 264Z" fill="#3a4058"/>
  <path d="M86 262 C58 272 42 300 40 336 L52 340 C58 306 72 284 98 272Z" fill="#5a6280"/>
  <path d="M254 262 C282 272 298 300 300 336 L288 340 C282 306 268 284 242 272Z" fill="#5a6280"/>
  <path d="M112 258 L228 258 L248 318 L228 400 L112 400 L92 318Z" fill="#262a3c"/>
  <path d="M124 268 L216 268 L232 312 L214 354 L126 354 L108 312Z" fill="url(#di-plate)"/>
  <path d="M144 268 L196 268 L206 306 L170 330 L134 306Z" fill="#333a52"/>
  <path d="M148 274 L192 274 L199 303 L170 321 L141 303Z" fill="#1d2030"/>
  <g transform="translate(170 296)">
    <circle r="26" fill="url(#di-core)"/>
    <path d="M0 -17 L14 0 L0 17 L-14 0Z" fill="#8a6cf0"/>
    <path d="M0 -11 L8 0 L0 11 L-8 0Z" fill="#e6d9ff"/>
    <path d="M0 -17 L4 -4 L0 17 L-3 -2Z" fill="#ffffff" opacity=".45"/>
  </g>
  <path d="M136 340 L204 340 L210 366 L130 366Z" fill="#2f3549"/>
  <path d="M140 372 L200 372 L204 400 L136 400Z" fill="#262b3c"/>
  <path d="M108 330 L232 330 L236 348 L104 348Z" fill="#1a1d29"/>
  <path d="M166 332 L174 332 L178 340 L170 346 L162 340Z" fill="#a78bfa"/>
  <path d="M132 236 L208 236 L220 262 L120 262Z" fill="#31374c"/>
  <path d="M140 242 L200 242 L208 258 L132 258Z" fill="#454d69"/>
  <path d="M116 226 C106 154 132 106 170 106 C208 106 234 154 224 226 C204 244 136 244 116 226Z" fill="url(#di-plate)"/>
  <path d="M128 214 C122 152 144 118 170 118 C196 118 218 152 212 214 C196 228 144 228 128 214Z" fill="#1b1e2b"/>
  <path d="M136 150 L204 150 L200 166 L140 166Z" fill="#14161f"/>
  <rect x="132" y="164" width="76" height="18" rx="5" fill="#0e1017"/>
  <path d="M138 168 L202 168 L198 179 L142 179Z" fill="url(#di-visor)"/>
  <path d="M146 170 L178 170 L175 177 L149 177Z" fill="#f3ecff" opacity=".9"/>
  <path d="M190 170 L198 170 L195 177 L192 177Z" fill="#f3ecff" opacity=".5"/>
  <path d="M134 190 L206 190 L202 208 L138 208Z" fill="#232838"/>
  <rect x="126" y="184" width="6" height="14" rx="2" fill="#a78bfa" opacity=".8"/>
  <rect x="208" y="184" width="6" height="14" rx="2" fill="#a78bfa" opacity=".8"/>
  <g stroke="url(#di-energy)" stroke-width="2" fill="none" opacity=".8">
    <path d="M120 256 L110 288 L118 312"/>
    <path d="M220 256 L230 288 L222 312"/>
    <path d="M150 330 L158 344 L146 356"/>
  </g>
  <path d="M30 352 C28 372 34 390 48 400 L92 400 C78 384 70 366 70 348Z" fill="#2b3044"/>
  <path d="M310 352 C312 372 306 390 292 400 L248 400 C262 384 270 366 270 348Z" fill="#2b3044"/>
  <g transform="translate(58 366)">
    <rect x="-18" y="-8" width="36" height="34" rx="10" fill="#3b4259"/>
    <rect x="-12" y="2" width="24" height="4" rx="2" fill="#a78bfa" opacity=".7"/>
    <rect x="-10" y="12" width="20" height="3" rx="1.5" fill="#5a6280"/>
  </g>
  <g transform="translate(282 366)">
    <rect x="-18" y="-8" width="36" height="34" rx="10" fill="#3b4259"/>
    <rect x="-12" y="2" width="24" height="4" rx="2" fill="#a78bfa" opacity=".7"/>
    <rect x="-10" y="12" width="20" height="3" rx="1.5" fill="#5a6280"/>
  </g>
  <g stroke="#a78bfa" opacity=".5">
    <path d="M70 348 C76 362 84 374 94 382" fill="none" stroke-width="2"/>
    <path d="M270 348 C264 362 256 374 246 382" fill="none" stroke-width="2"/>
  </g>
  <g fill="#cdb8ff" opacity=".7">
    <circle cx="64" cy="150" r="1.6"/>
    <circle cx="290" cy="132" r="2"/>
    <circle cx="308" cy="270" r="1.4"/>
    <circle cx="38" cy="304" r="1.8"/>
    <circle cx="266" cy="252" r="1.2"/>
    <circle cx="86" cy="110" r="1.2"/>
  </g>
</svg>`;
  }

  function e13Portrait() {
    return `
<svg viewBox="0 0 340 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <radialGradient id="e13-halo" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#6fb7d9" stop-opacity=".34"/>
      <stop offset="55%" stop-color="#6fb7d9" stop-opacity=".08"/>
      <stop offset="100%" stop-color="#6fb7d9" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="e13-armor" x1=".15" y1="0" x2=".85" y2="1">
      <stop offset="0" stop-color="#6d8798"/>
      <stop offset=".55" stop-color="#3c5261"/>
      <stop offset="1" stop-color="#1d2b34"/>
    </linearGradient>
    <linearGradient id="e13-plate" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8fb3c4"/>
      <stop offset="1" stop-color="#47626f"/>
    </linearGradient>
    <linearGradient id="e13-visor" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f2fdff"/>
      <stop offset=".5" stop-color="#7fd6ff"/>
      <stop offset="1" stop-color="#2f7ea3"/>
    </linearGradient>
    <radialGradient id="e13-core" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#f2fdff" stop-opacity=".95"/>
      <stop offset=".45" stop-color="#7fd6ff" stop-opacity=".55"/>
      <stop offset="1" stop-color="#2f9fd6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="170" cy="168" r="140" fill="url(#e13-halo)"/>
  <g fill="#6fb7d9" opacity=".22">
    <path d="M170 30 L250 76 L250 170 L170 216 L90 170 L90 76Z" opacity=".4"/>
    <path d="M170 48 L234 86 L234 160 L170 198 L106 160 L106 86Z" opacity=".5"/>
  </g>
  <g fill="#6fb7d9" opacity=".35">
    <rect x="166" y="16" width="4" height="16"/>
    <rect x="30" y="176" width="14" height="1.4"/>
    <rect x="294" y="142" width="14" height="1.4"/>
    <path d="M262 62 l8 8 -8 8 -8 -8Z"/>
    <circle cx="300" cy="286" r="2"/>
    <circle cx="42" cy="310" r="1.6"/>
  </g>
  <path d="M0 336 Q82 292 150 314 T340 300 L340 400 L0 400Z" fill="#131b21" opacity=".6"/>
  <path d="M48 400 C50 322 76 274 116 256 L224 256 C264 274 290 322 292 400Z" fill="url(#e13-armor)"/>
  <path d="M96 258 C60 264 40 292 36 344 L74 360 C78 312 92 282 120 268Z" fill="#435c6b"/>
  <path d="M244 258 C280 264 300 292 304 344 L266 360 C262 312 248 282 220 268Z" fill="#435c6b"/>
  <path d="M84 266 C58 278 46 304 44 334 L58 338 C64 308 76 288 100 276Z" fill="#688798"/>
  <path d="M256 266 C282 278 294 304 296 334 L282 338 C276 308 264 288 240 276Z" fill="#688798"/>
  <path d="M116 262 L224 262 L242 318 L224 400 L116 400 L98 318Z" fill="#27363f"/>
  <path d="M128 272 L212 272 L226 314 L210 356 L130 356 L114 314Z" fill="url(#e13-plate)"/>
  <path d="M146 272 L194 272 L202 306 L170 330 L138 306Z" fill="#33454f"/>
  <path d="M150 278 L190 278 L196 302 L170 322 L144 302Z" fill="#1a262d"/>
  <g transform="translate(170 298)">
    <circle r="25" fill="url(#e13-core)"/>
    <circle r="12" fill="#2f4c5b"/>
    <circle r="7" fill="#7fd6ff"/>
    <circle r="3.2" fill="#f2fdff"/>
  </g>
  <rect x="126" y="330" width="88" height="10" rx="3" fill="#1c2931"/>
  <rect x="130" y="348" width="80" height="8" rx="3" fill="#1c2931"/>
  <rect x="132" y="333" width="30" height="4" rx="2" fill="#6fb7d9" opacity=".55"/>
  <rect x="178" y="333" width="30" height="4" rx="2" fill="#6fb7d9" opacity=".55"/>
  <path d="M138 240 L202 240 L212 264 L128 264Z" fill="#33444f"/>
  <path d="M146 246 L194 246 L200 260 L140 260Z" fill="#4c6474"/>
  <path d="M120 226 C110 158 134 110 170 110 C206 110 230 158 220 226 C200 244 140 244 120 226Z" fill="url(#e13-plate)"/>
  <path d="M130 214 C124 154 146 122 170 122 C194 122 216 154 210 214 C194 228 146 228 130 214Z" fill="#1e2b33"/>
  <path d="M138 192 L202 192 L198 210 L142 210Z" fill="#2a3a44"/>
  <rect x="132" y="162" width="76" height="20" rx="6" fill="#0c1319"/>
  <path d="M138 166 L202 166 L198 178 L142 178Z" fill="url(#e13-visor)"/>
  <path d="M146 168 L180 168 L176 175 L150 175Z" fill="#f4feff"/>
  <circle cx="194" cy="172" r="3" fill="#eafcff" opacity=".8"/>
  <path d="M204 118 L214 84 L222 86 L214 120Z" fill="#3d5361"/>
  <circle cx="218" cy="82" r="4" fill="#7fd6ff"/>
  <circle cx="218" cy="82" r="1.6" fill="#f4feff"/>
  <rect x="116" y="176" width="10" height="20" rx="3" fill="#3d5361"/>
  <rect x="214" y="176" width="10" height="20" rx="3" fill="#3d5361"/>
  <rect x="118" y="182" width="6" height="8" rx="2" fill="#7fd6ff" opacity=".8"/>
  <rect x="216" y="182" width="6" height="8" rx="2" fill="#7fd6ff" opacity=".8"/>
  <path d="M248 330 C262 326 274 334 272 346 C262 352 248 348 242 339Z" fill="#3d5361"/>
  <circle cx="266" cy="339" r="4" fill="#7fd6ff"/>
  <g transform="translate(268 236)">
    <circle r="27" fill="#6fb7d9" opacity=".1"/>
    <path d="M-8 -8 L-18 -18 L-14 -22 L-4 -12Z" fill="#4c6a7a"/>
    <path d="M8 -8 L18 -18 L14 -22 L4 -12Z" fill="#4c6a7a"/>
    <path d="M-8 8 L-18 18 L-14 22 L-4 12Z" fill="#4c6a7a"/>
    <path d="M8 8 L18 18 L14 22 L4 12Z" fill="#4c6a7a"/>
    <ellipse cx="-21" cy="-21" rx="7.5" ry="2.4" fill="#7fd6ff" opacity=".45"/>
    <ellipse cx="21" cy="-21" rx="7.5" ry="2.4" fill="#7fd6ff" opacity=".45"/>
    <ellipse cx="-21" cy="21" rx="7.5" ry="2.4" fill="#7fd6ff" opacity=".45"/>
    <ellipse cx="21" cy="21" rx="7.5" ry="2.4" fill="#7fd6ff" opacity=".45"/>
    <circle cx="-21" cy="-21" r="2.6" fill="#bceeff"/>
    <circle cx="21" cy="-21" r="2.6" fill="#bceeff"/>
    <circle cx="-21" cy="21" r="2.6" fill="#bceeff"/>
    <circle cx="21" cy="21" r="2.6" fill="#bceeff"/>
    <rect x="-9" y="-9" width="18" height="18" rx="5" fill="#26414f"/>
    <rect x="-6" y="-6" width="12" height="12" rx="3" fill="#3d5d6d"/>
    <circle r="3" fill="#eafcff"/>
  </g>
  <g fill="#7fd6ff" opacity=".5">
    <rect x="106" y="276" width="3" height="26" rx="1.5"/>
    <rect x="231" y="276" width="3" height="26" rx="1.5"/>
  </g>
  <g fill="#bceeff" opacity=".7">
    <circle cx="64" cy="150" r="1.6"/>
    <circle cx="290" cy="132" r="2"/>
    <circle cx="308" cy="270" r="1.4"/>
    <circle cx="38" cy="304" r="1.8"/>
    <circle cx="86" cy="112" r="1.2"/>
  </g>
</svg>`;
  }

  function annihilatePortrait() {
    return `
<svg viewBox="0 0 340 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <radialGradient id="an-halo" cx="50%" cy="42%" r="62%">
      <stop offset="0%" stop-color="#c56bff" stop-opacity=".34"/>
      <stop offset="52%" stop-color="#7c3fd6" stop-opacity=".12"/>
      <stop offset="100%" stop-color="#5f22c4" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="an-coat" x1=".1" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="#5f4a94"/>
      <stop offset=".5" stop-color="#35265b"/>
      <stop offset="1" stop-color="#181028"/>
    </linearGradient>
    <linearGradient id="an-cloak" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4b387c"/>
      <stop offset="1" stop-color="#201639"/>
    </linearGradient>
    <linearGradient id="an-plate" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#9a7dd0"/>
      <stop offset=".55" stop-color="#604496"/>
      <stop offset="1" stop-color="#332156"/>
    </linearGradient>
    <linearGradient id="an-trim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f4e4ff"/>
      <stop offset=".45" stop-color="#c56bff"/>
      <stop offset="1" stop-color="#7b3ad6"/>
    </linearGradient>
    <linearGradient id="an-visor" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fdf4ff"/>
      <stop offset=".45" stop-color="#d99bff"/>
      <stop offset="1" stop-color="#7b3ad6"/>
    </linearGradient>
    <linearGradient id="an-crystal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".4" stop-color="#e3b0ff"/>
      <stop offset=".75" stop-color="#b355ff"/>
      <stop offset="1" stop-color="#5f22c4"/>
    </linearGradient>
    <radialGradient id="an-core-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#f3dcff" stop-opacity=".95"/>
      <stop offset=".4" stop-color="#c56bff" stop-opacity=".55"/>
      <stop offset="1" stop-color="#8a38ff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="an-skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#dac6f1"/>
      <stop offset="1" stop-color="#9c82bd"/>
    </linearGradient>
    <linearGradient id="an-bottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a1d49" stop-opacity="0"/>
      <stop offset="1" stop-color="#100a1d" stop-opacity=".85"/>
    </linearGradient>
  </defs>

  <circle cx="170" cy="162" r="144" fill="url(#an-halo)"/>

  <g opacity=".22">
    <path d="M170 24 L260 76 L260 188 L170 240 L80 188 L80 76Z" fill="#c56bff"/>
    <path d="M170 44 L242 86 L242 178 L170 220 L98 178 L98 86Z" fill="#0e0919"/>
    <path d="M170 58 L230 94 L230 170 L170 206 L110 170 L110 94Z" fill="#d79bff" opacity=".16"/>
  </g>

  <g fill="#d9a0ff" opacity=".5">
    <path d="M52 124 l5 7 -5 7 -5 -7z"/>
    <path d="M292 148 l4 6 -4 6 -4 -6z"/>
    <path d="M66 228 l3.5 5 -3.5 5 -3.5 -5z"/>
    <circle cx="286" cy="210" r="2.2"/>
    <circle cx="44" cy="182" r="1.6"/>
    <circle cx="302" cy="98" r="1.8"/>
    <circle cx="92" cy="64" r="1.5"/>
    <circle cx="242" cy="58" r="1.3"/>
  </g>

  <path d="M0 338 Q84 296 152 318 T340 302 L340 400 L0 400Z" fill="#120b21" opacity=".66"/>
  <path d="M28 400 C54 350 104 346 150 358 C210 372 270 348 326 400Z" fill="url(#an-bottom)"/>
  <ellipse cx="164" cy="390" rx="138" ry="22" fill="#05040a" opacity=".55"/>

  <path d="M232 274 C280 300 314 344 330 400 L284 400 C276 352 252 314 218 290Z" fill="#2c1f4f" opacity=".88"/>
  <path d="M244 292 C280 318 302 356 310 400 L294 400 C286 360 268 326 238 302Z" fill="#45346f" opacity=".55"/>

  <path d="M42 400 C46 322 72 270 112 250 L228 250 C268 270 294 322 298 400Z" fill="url(#an-coat)"/>
  <path d="M112 250 C74 258 50 290 46 350 L82 364 C86 316 102 282 132 262Z" fill="url(#an-cloak)"/>
  <path d="M228 250 C266 258 290 290 294 350 L258 364 C254 316 238 282 208 262Z" fill="url(#an-cloak)"/>
  <path d="M100 262 C74 274 60 302 58 338 L70 342 C76 308 90 286 114 274Z" fill="#7058ab" opacity=".6"/>
  <path d="M240 262 C266 274 280 302 282 338 L270 342 C264 308 250 286 226 274Z" fill="#7058ab" opacity=".6"/>

  <path d="M132 256 L208 256 L228 400 L112 400Z" fill="#241739"/>
  <path d="M138 254 L160 280 L182 254 L200 400 L144 400Z" fill="#1a112d"/>
  <path d="M134 258 L150 258 L176 400 L160 400Z" fill="#3c2c66"/>
  <path d="M206 258 L190 258 L164 400 L180 400Z" fill="#3c2c66"/>
  <path d="M144 260 L170 292 L196 260 L202 270 L170 306 L138 270Z" fill="url(#an-trim)" opacity=".9"/>
  <path d="M170 292 l5 10 -5 10 -5 -10z" fill="#f6e8ff"/>
  <path d="M152 300 L170 318 L188 300 L194 400 L146 400Z" fill="#2a1c47" opacity=".55"/>

  <path d="M104 252 C90 256 80 268 76 286 L104 296 C108 280 116 268 130 260Z" fill="url(#an-plate)"/>
  <path d="M236 252 C250 256 260 268 264 286 L236 296 C232 280 224 268 210 260Z" fill="url(#an-plate)"/>
  <path d="M94 268 L108 262 L116 274 L104 284Z" fill="#d9c2ff" opacity=".35"/>
  <path d="M246 268 L232 262 L224 274 L236 284Z" fill="#d9c2ff" opacity=".35"/>

  <path d="M118 338 L222 338 L228 364 L112 364Z" fill="#140d25"/>
  <path d="M170 336 L186 349 L170 364 L154 349Z" fill="url(#an-trim)"/>
  <path d="M170 343 L178 349 L170 356 L162 349Z" fill="#2a1a49"/>
  <rect x="126" y="344" width="22" height="14" rx="4" fill="#413063"/>
  <rect x="192" y="344" width="22" height="14" rx="4" fill="#413063"/>
  <rect x="132" y="349" width="10" height="3" rx="1.5" fill="#a987e0" opacity=".7"/>
  <rect x="198" y="349" width="10" height="3" rx="1.5" fill="#a987e0" opacity=".7"/>
  <path d="M128 370 L160 370 L154 400 L118 400Z" fill="#2f2150"/>
  <path d="M212 370 L180 370 L186 400 L222 400Z" fill="#2f2150"/>
  <path d="M134 376 L155 376 L151 400 L125 400Z" fill="#201537"/>
  <path d="M206 376 L185 376 L189 400 L215 400Z" fill="#201537"/>

  <path d="M116 228 C138 246 202 246 224 228 L240 262 C206 284 134 284 100 262Z" fill="#4a3779"/>
  <path d="M130 240 C148 256 192 256 210 240 L216 256 C196 270 144 270 124 256Z" fill="#1d1333"/>
  <path d="M146 258 L170 274 L194 258 L198 266 L170 284 L142 266Z" fill="url(#an-trim)" opacity=".75"/>

  <path d="M112 224 C100 150 132 98 170 98 C208 98 240 150 228 224 C206 246 134 246 112 224Z" fill="url(#an-coat)"/>
  <path d="M112 224 C102 168 118 122 150 103 C132 126 122 168 124 214Z" fill="#6f57a8" opacity=".5"/>
  <path d="M228 224 C238 168 222 122 190 103 C208 126 218 168 216 214Z" fill="#2c1f4e" opacity=".65"/>
  <path d="M126 214 C120 150 144 114 170 114 C196 114 220 150 214 214 C196 232 144 232 126 214Z" fill="#110b20"/>
  <path d="M170 122 l6 9 -6 9 -6 -9z" fill="#c56bff"/>
  <path d="M170 126 l3 5 -3 5 -3 -5z" fill="#f2dcff"/>

  <path d="M140 158 C140 196 152 216 170 220 C188 216 200 196 200 158 C188 170 152 170 140 158Z" fill="url(#an-skin)"/>
  <path d="M142 188 C154 200 186 200 198 188 L196 210 C186 221 154 221 144 210Z" fill="#22183c"/>
  <rect x="151" y="198" width="38" height="5" rx="2.5" fill="#423069"/>
  <rect x="154" y="207" width="32" height="5" rx="2.5" fill="#372861"/>
  <circle cx="141" cy="201" r="6" fill="#503a82"/>
  <circle cx="141" cy="201" r="2.4" fill="#a98ae0"/>
  <circle cx="199" cy="201" r="6" fill="#503a82"/>
  <circle cx="199" cy="201" r="2.4" fill="#a98ae0"/>

  <rect x="132" y="147" width="76" height="21" rx="9" fill="#1a1133"/>
  <path d="M139 151 L201 151 L197 164 L143 164Z" fill="url(#an-visor)"/>
  <path d="M147 153 L180 153 L177 159 L150 159Z" fill="#ffffff" opacity=".85"/>
  <rect x="188" y="155" width="6" height="3.5" rx="1.4" fill="#f3dcff" opacity=".8"/>
  <path d="M134 224 C132 210 140 200 152 196 L156 214 C148 218 142 228 142 240Z" fill="#1a112e" opacity=".55"/>
  <path d="M206 224 C208 210 200 200 188 196 L184 214 C192 218 198 228 198 240Z" fill="#1a112e" opacity=".55"/>

  <path d="M96 270 C72 286 62 322 66 366 L98 370 C96 334 106 302 126 280Z" fill="#3a2a61"/>
  <path d="M78 318 L98 316 L96 344 L74 342Z" fill="url(#an-plate)" opacity=".85"/>
  <path d="M72 352 L98 354 L96 372 L68 368Z" fill="#2c1f4b"/>

  <path d="M226 262 C258 266 292 300 298 338 C301 354 290 366 272 364 L246 352 C266 346 278 336 276 322 C270 300 250 284 222 278Z" fill="#3c2c64"/>
  <path d="M246 274 C268 282 286 300 290 322 C292 334 286 346 276 354 C280 338 276 318 262 300Z" fill="#6b53a3" opacity=".5"/>
  <path d="M250 336 L278 344 L276 360 L244 356Z" fill="url(#an-plate)"/>

  <circle cx="258" cy="280" r="64" fill="url(#an-core-glow)" opacity=".78"/>
  <g transform="translate(258 282) rotate(-9)">
    <g transform="rotate(-18)">
      <path d="M-42 0 a42 13 0 1 0 84 0 a42 13 0 1 0 -84 0 M-35 0 a35 9 0 1 1 70 0 a35 9 0 1 1 -70 0" fill="#e7b8ff" fill-rule="evenodd" opacity=".55"/>
    </g>
    <rect x="-17" y="-28" width="34" height="56" rx="12" fill="#2b1c50"/>
    <rect x="-13" y="-22" width="26" height="44" rx="9" fill="#140d27"/>
    <rect x="-10" y="-19" width="5" height="38" rx="2.5" fill="#ffffff" opacity=".14"/>
    <rect x="-11" y="-18" width="22" height="36" rx="8" fill="#7c3fd6" opacity=".2"/>
    <path d="M0 -17 L8.5 -4.5 L5.5 11 L0 16 L-5.5 11 L-8.5 -4.5Z" fill="url(#an-crystal)"/>
    <path d="M0 -17 L2.6 -4.5 L0 16 L-1.8 -3Z" fill="#ffffff" opacity=".62"/>
    <path d="M0 -17 L8.5 -4.5 L3 -1Z" fill="#ffffff" opacity=".3"/>
    <rect x="-14" y="-12" width="2" height="24" rx="1" fill="#e8c8ff" opacity=".5" transform="rotate(28)"/>
    <rect x="-13" y="-36" width="26" height="11" rx="4" fill="#59428a"/>
    <rect x="-8" y="-33" width="16" height="2.4" rx="1.2" fill="#d7b3ff" opacity=".75"/>
    <rect x="-15" y="26" width="30" height="11" rx="4" fill="#463373"/>
    <rect x="-10" y="30" width="20" height="2.4" rx="1.2" fill="#a77de0" opacity=".7"/>
    <circle cx="8.5" cy="-12" r="1.8" fill="#fff" opacity=".85"/>
    <path d="M-13 -25 l-4 -4 l4 0z" fill="#d9a0ff" opacity=".7"/>
  </g>

  <path d="M234 306 C246 298 266 298 276 307 C281 315 275 327 262 331 L239 327 C230 321 228 312 234 306Z" fill="#2a1e48"/>
  <g fill="#523d84">
    <rect x="237" y="306" width="13" height="9" rx="4.5" transform="rotate(-24 243 310)"/>
    <rect x="249" y="303" width="13" height="9" rx="4.5" transform="rotate(-12 255 307)"/>
    <rect x="261" y="306" width="12" height="9" rx="4.5" transform="rotate(4 267 310)"/>
  </g>
  <path d="M236 322 C248 330 264 330 276 322 L272 336 C260 342 246 340 236 334Z" fill="#3b2b63"/>

  <g fill="#d9a0ff" opacity=".65">
    <path d="M306 236 l5 7 -5 7 -5 -7z"/>
    <path d="M212 248 l4 5.5 -4 5.5 -4 -5.5z"/>
    <circle cx="316" cy="268" r="2"/>
    <circle cx="200" cy="228" r="1.8"/>
    <circle cx="300" cy="322" r="1.6"/>
  </g>
</svg>`;
  }

  function emberPortrait() {
    return `
<svg viewBox="0 0 340 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <radialGradient id="em-halo" cx="50%" cy="42%" r="62%">
      <stop offset="0%" stop-color="#ff8a44" stop-opacity=".4"/>
      <stop offset="52%" stop-color="#e04e1c" stop-opacity=".14"/>
      <stop offset="100%" stop-color="#7a240c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="em-coat" x1=".1" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="#7a6a48"/>
      <stop offset=".5" stop-color="#4a402c"/>
      <stop offset="1" stop-color="#211c12"/>
    </linearGradient>
    <linearGradient id="em-vest" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3b3424"/>
      <stop offset="1" stop-color="#1a1610"/>
    </linearGradient>
    <linearGradient id="em-helmet" x1=".2" y1="0" x2=".8" y2="1">
      <stop offset="0" stop-color="#8a7c58"/>
      <stop offset=".5" stop-color="#584e36"/>
      <stop offset="1" stop-color="#2a2518"/>
    </linearGradient>
    <linearGradient id="em-mask" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4b4a3f"/>
      <stop offset=".5" stop-color="#2b2b23"/>
      <stop offset="1" stop-color="#13140f"/>
    </linearGradient>
    <radialGradient id="em-lens" cx="38%" cy="34%" r="70%">
      <stop offset="0" stop-color="#fff4d6"/>
      <stop offset=".35" stop-color="#ffb254"/>
      <stop offset=".78" stop-color="#e2621f"/>
      <stop offset="1" stop-color="#5a1d08"/>
    </radialGradient>
    <linearGradient id="em-trim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe3b8"/>
      <stop offset=".45" stop-color="#ff8a3c"/>
      <stop offset="1" stop-color="#b6461a"/>
    </linearGradient>
    <linearGradient id="em-flame" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#b63c12" stop-opacity=".2"/>
      <stop offset=".45" stop-color="#ff7a2e" stop-opacity=".75"/>
      <stop offset="1" stop-color="#ffd98a" stop-opacity=".95"/>
    </linearGradient>
    <linearGradient id="em-bottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a1c12" stop-opacity="0"/>
      <stop offset="1" stop-color="#0c0806" stop-opacity=".88"/>
    </linearGradient>
  </defs>

  <circle cx="170" cy="164" r="146" fill="url(#em-halo)"/>

  <g opacity=".55">
    <path d="M78 262 C56 226 70 188 96 164 C90 196 102 208 112 222 C100 200 108 170 130 150 C124 184 142 206 136 236 C150 218 158 196 154 170 C178 198 184 234 164 262Z" fill="#b64014" opacity=".5"/>
    <path d="M236 268 C254 232 246 196 224 172 C228 202 216 214 208 230 C220 206 214 178 194 160 C198 192 182 214 188 240 C176 222 168 202 172 178 C150 204 146 240 164 268Z" fill="#d85a1e" opacity=".45"/>
  </g>

  <g fill="#8a7a66" opacity=".2">
    <circle cx="58" cy="196" r="30"/>
    <circle cx="92" cy="152" r="22"/>
    <circle cx="282" cy="176" r="28"/>
    <circle cx="248" cy="132" r="18"/>
  </g>

  <g fill="#ffb35c" opacity=".75">
    <path d="M52 116 l4 6 -4 6 -4 -6z"/>
    <path d="M292 138 l3.5 5.5 -3.5 5.5 -3.5 -5.5z"/>
    <circle cx="284" cy="224" r="2.4"/>
    <circle cx="44" cy="222" r="1.8"/>
    <circle cx="306" cy="92" r="2"/>
    <circle cx="86" cy="70" r="1.6"/>
    <circle cx="246" cy="58" r="1.8"/>
    <circle cx="128" cy="46" r="1.4"/>
    <circle cx="314" cy="284" r="1.6"/>
  </g>

  <path d="M0 340 Q86 300 156 320 T340 304 L340 400 L0 400Z" fill="#140d08" opacity=".7"/>
  <path d="M26 400 C54 350 104 346 152 358 C212 372 272 348 326 400Z" fill="url(#em-bottom)"/>
  <ellipse cx="166" cy="390" rx="140" ry="22" fill="#050302" opacity=".6"/>

  <path d="M96 262 C68 282 56 322 60 372 L96 376 C94 336 106 300 128 278Z" fill="#3c3323"/>
  <path d="M74 320 L100 318 L98 348 L70 346Z" fill="#574a31" opacity=".85"/>
  <path d="M68 356 L96 358 L94 378 L64 374Z" fill="#2a2418"/>

  <path d="M244 262 C272 266 296 300 302 338 C304 356 292 368 274 366 L250 354 C270 346 282 334 280 320 C274 298 254 282 238 276Z" fill="#453b28"/>
  <path d="M254 274 C272 282 286 300 290 322 C292 336 286 348 276 356 C280 338 276 318 264 300Z" fill="#7a6a48" opacity=".5"/>

  <path d="M40 400 C44 322 70 270 112 250 L228 250 C270 270 296 322 300 400Z" fill="url(#em-coat)"/>
  <path d="M110 250 C78 258 54 290 48 336 L78 350 C84 312 100 280 130 262Z" fill="#5a4d33" opacity=".85"/>
  <path d="M230 250 C262 258 286 290 292 336 L262 350 C256 312 240 280 210 262Z" fill="#2e281b" opacity=".8"/>

  <path d="M128 258 L212 258 L224 366 L116 366Z" fill="url(#em-vest)"/>
  <path d="M128 258 L150 282 L190 282 L212 258 L218 272 L190 296 L170 306 L150 296 L122 272Z" fill="#574a31"/>
  <path d="M146 282 L170 298 L194 282 L200 300 L170 320 L140 300Z" fill="url(#em-trim)" opacity=".9"/>
  <path d="M170 298 l5 9 -5 9 -5 -9z" fill="#fff0d2"/>
  <rect x="130" y="326" width="26" height="26" rx="4" fill="#4a402c"/>
  <rect x="184" y="326" width="26" height="26" rx="4" fill="#4a402c"/>
  <rect x="134" y="332" width="18" height="3" rx="1.5" fill="#b89a68" opacity=".7"/>
  <rect x="188" y="332" width="18" height="3" rx="1.5" fill="#b89a68" opacity=".7"/>
  <rect x="134" y="340" width="12" height="2.4" rx="1.2" fill="#8a7650" opacity=".7"/>
  <rect x="188" y="340" width="12" height="2.4" rx="1.2" fill="#8a7650" opacity=".7"/>
  <path d="M122 290 C112 316 112 348 122 374 L140 370 C132 344 134 316 144 294Z" fill="#2c2518" opacity=".7"/>

  <path d="M100 360 L240 360 L244 382 L96 382Z" fill="#17130d"/>
  <rect x="118" y="364" width="20" height="14" rx="3" fill="#3d3524"/>
  <rect x="202" y="364" width="20" height="14" rx="3" fill="#3d3524"/>
  <rect x="168" y="364" width="18" height="14" rx="2.5" fill="#b08a4e"/>
  <rect x="172" y="368" width="10" height="6" rx="1.5" fill="#3a2e1c"/>

  <g transform="translate(88 380) rotate(14)">
    <rect x="-11" y="-28" width="22" height="50" rx="8" fill="#5c6b52"/>
    <rect x="-11" y="-12" width="22" height="9" fill="#cddab6"/>
    <rect x="-7" y="-35" width="14" height="9" rx="3" fill="#262b22"/>
    <rect x="-5" y="-43" width="10" height="10" rx="4" fill="#8e9a82"/>
    <rect x="-7" y="-25" width="4" height="42" rx="2" fill="#ffffff" opacity=".12"/>
    <circle cx="6" cy="18" r="4" fill="#aab89c" opacity=".65"/>
  </g>

  <g transform="translate(256 382) rotate(-14)">
    <rect x="-11" y="-28" width="22" height="50" rx="8" fill="#b84a22"/>
    <rect x="-11" y="-12" width="22" height="9" fill="#ffb45e"/>
    <rect x="-7" y="-35" width="14" height="9" rx="3" fill="#2e241c"/>
    <rect x="-5" y="-43" width="10" height="10" rx="4" fill="#d9622c"/>
    <rect x="-7" y="-25" width="4" height="42" rx="2" fill="#ffe2b8" opacity=".2"/>
    <circle cx="0" cy="-44" r="5" fill="#ffcf7a" opacity=".9"/>
    <path d="M0 -49 C4 -55 1 -59 4 -64 C-3 -60 -5 -55 0 -49Z" fill="#ffb254"/>
    <path d="M0 -18 l5 9 -5 11 -5 -11z" fill="#ffdca0" opacity=".85"/>
  </g>

  <path d="M96 254 C82 258 72 270 68 288 L98 300 C102 282 112 268 128 260Z" fill="#6a5c3e"/>
  <path d="M238 254 C252 258 262 270 266 288 L236 300 C232 282 222 268 206 260Z" fill="#6a5c3e"/>
  <path d="M90 268 L106 262 L114 276 L102 288Z" fill="#ffb25e" opacity=".3"/>
  <path d="M244 268 L228 262 L220 276 L232 288Z" fill="#ffb25e" opacity=".3"/>

  <path d="M118 228 C140 246 200 246 222 228 L240 262 C206 284 134 284 100 262Z" fill="#5a4d33"/>
  <path d="M130 240 C148 256 192 256 210 240 L216 256 C196 270 144 270 124 256Z" fill="#241e14"/>
  <path d="M146 258 L170 274 L194 258 L198 266 L170 284 L142 266Z" fill="url(#em-trim)" opacity=".8"/>

  <path d="M112 190 C104 128 132 86 170 86 C208 86 236 128 228 190 C206 206 134 206 112 190Z" fill="url(#em-helmet)"/>
  <path d="M112 190 C104 132 126 94 156 88 C134 110 124 148 126 194Z" fill="#a3946a" opacity=".45"/>
  <path d="M228 190 C234 138 212 96 184 88 C206 110 216 148 214 194Z" fill="#2c2618" opacity=".7"/>
  <path d="M110 176 C138 164 204 164 232 176 L234 194 C204 182 138 182 108 194Z" fill="#2a2518"/>
  <path d="M110 182 C138 170 204 170 232 182 L231 188 C202 176 140 176 110 190Z" fill="url(#em-trim)" opacity=".85"/>
  <rect x="156" y="88" width="28" height="10" rx="4" fill="#3a3323"/>
  <circle cx="142" cy="162" r="5" fill="#3a3323"/>
  <circle cx="198" cy="162" r="5" fill="#3a3323"/>
  <path d="M142 162 C142 196 150 214 170 220 C190 214 198 196 198 162 C186 174 154 174 142 162Z" fill="#1a1710" opacity=".75"/>

  <path d="M136 184 C132 226 146 254 170 262 C194 254 208 226 204 184 C190 196 150 196 136 184Z" fill="url(#em-mask)"/>
  <path d="M136 184 C132 226 146 254 170 262 C194 254 208 226 204 184Z" fill="none" stroke="#57533f" stroke-width="2" opacity=".6"/>

  <g>
    <circle cx="151" cy="208" r="18" fill="#141510"/>
    <circle cx="151" cy="208" r="14.5" fill="url(#em-lens)"/>
    <circle cx="151" cy="208" r="14.5" fill="none" stroke="#8a6a3c" stroke-width="2"/>
    <path d="M142 202 C146 196 154 195 160 200 C156 198 148 199 144 205Z" fill="#fff7e4" opacity=".85"/>
    <circle cx="156" cy="213" r="2.4" fill="#ffe9c0" opacity=".8"/>
  </g>
  <g>
    <circle cx="189" cy="208" r="18" fill="#141510"/>
    <circle cx="189" cy="208" r="14.5" fill="url(#em-lens)"/>
    <circle cx="189" cy="208" r="14.5" fill="none" stroke="#8a6a3c" stroke-width="2"/>
    <path d="M180 202 C184 196 192 195 198 200 C194 198 186 199 182 205Z" fill="#fff7e4" opacity=".85"/>
    <circle cx="194" cy="213" r="2.4" fill="#ffe9c0" opacity=".8"/>
  </g>
  <path d="M162 196 L178 196 L176 216 L164 216Z" fill="#3a382d"/>
  <path d="M140 186 C156 180 184 180 200 186 L200 192 C184 186 156 186 140 192Z" fill="#514c3a"/>

  <ellipse cx="170" cy="238" rx="17" ry="13" fill="#1b1c16"/>
  <ellipse cx="170" cy="236" rx="12" ry="8" fill="#3b3b30"/>
  <circle cx="170" cy="236" r="4.2" fill="#10110d"/>
  <g fill="#24251d">
    <rect x="123" y="222" width="15" height="24" rx="6"/>
    <rect x="202" y="222" width="15" height="24" rx="6"/>
  </g>
  <g fill="#ff9a4a" opacity=".8">
    <rect x="126" y="226" width="9" height="3" rx="1.5"/>
    <rect x="126" y="234" width="9" height="3" rx="1.5"/>
    <rect x="205" y="226" width="9" height="3" rx="1.5"/>
    <rect x="205" y="234" width="9" height="3" rx="1.5"/>
  </g>
  <g fill="none" stroke="#2b2c23" stroke-width="5" stroke-linecap="round" opacity=".85">
    <path d="M214 244 C238 252 250 276 246 306"/>
  </g>
  <g fill="none" stroke="#4a4030" stroke-width="2.4" stroke-linecap="round" opacity=".7">
    <path d="M214 244 C238 252 250 276 246 306"/>
  </g>

  <g transform="translate(140 300) rotate(-16)">
    <rect x="-6" y="-12" width="132" height="24" rx="8" fill="#2a241a"/>
    <rect x="24" y="-19" width="38" height="11" rx="4" fill="#4a3f2b"/>
    <rect x="30" y="-16" width="12" height="5" rx="2" fill="#ffb266"/>
    <rect x="62" y="-23" width="36" height="18" rx="7" fill="#3a3224"/>
    <rect x="70" y="-19" width="20" height="7" rx="3" fill="#ff7a3d"/>
    <circle cx="80" cy="6" r="12" fill="#3f3626"/>
    <circle cx="80" cy="6" r="5.4" fill="#ff7a3d"/>
    <circle cx="80" cy="6" r="2.2" fill="#ffe4b8"/>
    <rect x="98" y="-9" width="26" height="18" rx="6" fill="#1a1711"/>
    <rect x="-6" y="-5" width="30" height="10" rx="4" fill="#3a3224"/>
    <rect x="8" y="-2.4" width="96" height="4.8" rx="2.4" fill="#ff8a3c" opacity=".85"/>
    <circle cx="12" cy="0" r="4" fill="#ffdca0"/>
  </g>

  <g fill="url(#em-flame)" opacity=".8">
    <path d="M72 360 C64 336 76 316 92 304 C88 322 96 330 102 342 C94 336 90 326 92 314 C80 326 78 344 86 362Z"/>
    <path d="M262 364 C272 340 264 320 248 308 C252 326 244 334 238 344 C246 338 250 330 248 318 C260 330 262 348 254 366Z"/>
  </g>

  <g fill="#ffc472" opacity=".75">
    <circle cx="112" cy="112" r="2"/>
    <circle cx="228" cy="104" r="1.6"/>
    <circle cx="62" cy="286" r="1.8"/>
    <circle cx="294" cy="300" r="2"/>
    <path d="M304 220 l4 6 -4 6 -4 -6z"/>
    <path d="M36 170 l3.5 5 -3.5 5 -3.5 -5z"/>
  </g>
</svg>`;
  }

  function heroPortraitSVG(h) {
    if (h.id === "bastion") return bastionPortrait();
    if (h.id === "frost") return frostPortrait();
    if (h.id === "darkiron") return darkironPortrait();
    if (h.id === "e13") return e13Portrait();
    if (h.id === "annihilate") return annihilatePortrait();
    if (h.id === "ember") return emberPortrait();
    return raiderPortrait();
  }

  function buildHeroCards() {
    el.heroGrid.innerHTML = HEROES.map((h) => {
      const skillChips = h.skills
        .map((s) => `<span class="hero-skill-chip" title="${s.name} · ${s.desc}"><svg><use href="#${s.icon}"></use></svg></span>`)
        .join("");
      const ultChip = `<span class="hero-skill-chip ultimate" title="${h.ult.name} · ${h.ult.desc}"><svg><use href="#${h.ult.icon}"></use></svg></span>`;
      return `
<article class="hero-card${h.id === App.selectedHero ? " selected" : ""}" data-hero="${h.id}" role="button" tabindex="0" aria-label="选择 ${h.name}" style="--hero-color:${h.rgb}">
  <div class="hero-art">
    <span class="hero-number">${h.index} / ${h.en}</span>
    <span class="hero-status"><i></i>READY</span>
    <div class="portrait-wrap">${heroPortraitSVG(h)}</div>
  </div>
  <div class="hero-body">
    <div class="hero-name-row"><h2>${h.name}</h2><em>${h.en}</em></div>
    <div class="hero-role">${h.codename} · ${h.role}</div>
    <div class="hero-desc">${h.intro}</div>
    <div class="hero-stat-row"><span>火力</span><div class="stat-track"><i style="width:${h.stats.firepower}%"></i></div></div>
    <div class="hero-stat-row"><span>机动</span><div class="stat-track"><i style="width:${h.stats.mobility}%"></i></div></div>
    <div class="hero-stat-row"><span>防御</span><div class="stat-track"><i style="width:${h.stats.defense}%"></i></div></div>
    <div class="hero-skills">
      ${skillChips}${ultChip}
      <span class="hero-skill-label">2 SKILLS + ULT</span>
    </div>
  </div>
</article>`;
    }).join("");
  }

  /* ---------------------------------------------------------
     HUD wiring
     --------------------------------------------------------- */
  function buildRunHud(r) {
    const hero = r.hero;
    const p = r.sim.player;
    const ultCost = ultCostFor(hero, p.skillLevels[2]);
    el.hudAvatar.textContent = hero.en.slice(0, 1);
    el.hudAvatar.style.color = hero.color;
    el.hudHeroName.textContent = hero.name;
    el.hudHeroRole.textContent = hero.role;
    el.eventFeed.innerHTML = "";
    el.waveBanner.className = "wave-banner";
    el.bossHud.classList.add("hidden");
    el.lowHpOverlay.classList.remove("active");

    el.skillDock.innerHTML = hero.skills
      .map(
        (s, i) => `
<div class="skill-card ready" data-skill="${i}" style="--skill-color:${hero.color}" title="${s.name} · ${s.desc}">
  <span class="skill-key">${i === 0 ? "Shift" : "E"}</span>
  <span class="skill-icon"><svg><use href="#${s.icon}"></use></svg></span>
  <span class="skill-name">${s.name}</span>
  <span class="skill-sweep"></span>
  <span class="skill-cd"></span>
</div>`
      )
      .join("") + `
<div class="skill-card ult charged" style="--skill-color:${hero.color}" title="${hero.ult.name} · ${hero.ult.desc}">
  <span class="skill-key">Q</span>
  <span class="skill-icon"><svg><use href="#${hero.ult.icon}"></use></svg></span>
  <span class="skill-name">${hero.ult.name}</span>
  <span class="ult-label">0/${ultCost}</span>
  <span class="ult-charge"><i></i></span>
</div>`;

    hudRefs.skillCards = Array.from(el.skillDock.querySelectorAll("[data-skill]"));
    hudRefs.ultCard = el.skillDock.querySelector(".skill-card.ult");
    hudRefs.ultBar = el.skillDock.querySelector(".ult-charge i");
    hudRefs.ultLabel = el.skillDock.querySelector(".ult-label");

    refreshWeaponSlots();
    buildItemSlots();
    buildTouchControls(r);

    el.hudWeaponName.textContent = WEAPONS[p.weaponId].fullName;
    el.hudAmmo.textContent = String(p.weaponStates[p.weaponId].ammo);
    el.hudReserve.textContent = String(p.weaponStates[p.weaponId].reserve);
  }

  function refreshWeaponSlots() {
    if (!run) return;
    const p = run.sim.player;
    const owned = WEAPON_ORDER.filter((id) => p.weaponStates[id]);
    el.weaponSlots.innerHTML = owned
      .map((id) => `<span class="weapon-slot${id === p.weaponId ? " active" : ""}">${WEAPONS[id].name}</span>`)
      .join("");
  }

  function buildItemSlots() {
    el.itemHud.innerHTML = ITEM_ORDER.map((id) => {
      const it = ITEMS[id];
      return `
<div class="item-slot" data-item="${id}" style="--item-color:${it.color}" title="${it.name} · ${it.detail}">
  <span class="item-key">${it.key}</span>
  <span class="item-count">0</span>
  <svg><use href="#${it.icon}"></use></svg>
  <span class="item-label">${ITEM_SHORT[id]}</span>
</div>`;
    }).join("");
    hudRefs.itemSlots = Array.from(el.itemHud.querySelectorAll(".item-slot"));
    updateItemHud();
  }

  function updateItemHud() {
    if (!run) return;
    for (const slot of hudRefs.itemSlots) {
      const id = slot.dataset.item;
      const count = run.inventory[id] || 0;
      slot.classList.toggle("has-item", count > 0);
      slot.style.opacity = count > 0 ? "1" : "0.48";
      const c = slot.querySelector(".item-count");
      if (c) c.textContent = String(count);
    }
  }

  /* ---------------------------------------------------------
     Touch controls
     --------------------------------------------------------- */
  function buildTouchControls(r) {
    if (!IS_TOUCH || !el.touchControls) return;
    const hero = r.hero;
    const ultCost = ultCostFor(hero, r.sim.player.skillLevels[2]);
    el.touchControls.querySelectorAll(".tskill, .tult").forEach((node) => node.remove());

    const skillButtons = hero.skills
      .map(
        (s, i) => `
<button class="tbtn tskill" type="button" data-touch-skill="${i}" style="--skill-color:${hero.color}" aria-label="${s.name}">
  <span class="tbtn-icon"><svg><use href="#${s.icon}"></use></svg></span>
  <span class="tbtn-sweep"></span>
  <span class="tbtn-cd"></span>
  <span class="tbtn-name">${s.name}</span>
</button>`
      )
      .join("") + `
<button class="tbtn tult" type="button" data-touch-ult="1" style="--skill-color:${hero.color}" aria-label="${hero.ult.name}">
  <span class="tbtn-icon"><svg><use href="#${hero.ult.icon}"></use></svg></span>
  <span class="tbtn-name">${hero.ult.name}</span>
  <span class="tbtn-charge">0/${ultCost}</span>
  <span class="tcharge-bar"><i></i></span>
</button>`;
    el.touchControls.insertAdjacentHTML("beforeend", skillButtons);

    el.touchItems.innerHTML = ITEM_ORDER.map((id) => {
      const it = ITEMS[id];
      return `
<button class="tbtn titem" type="button" data-touch-item="${id}" style="--item-color:${it.color}" aria-label="${it.name}">
  <svg><use href="#${it.icon}"></use></svg>
  <span class="tbtn-count">0</span>
</button>`;
    }).join("");

    touchRefs.skillBtns = Array.from(el.touchControls.querySelectorAll("[data-touch-skill]"));
    touchRefs.ultBtn = el.touchControls.querySelector("[data-touch-ult]");
    touchRefs.itemBtns = new Map(
      Array.from(el.touchItems.querySelectorAll("[data-touch-item]")).map((btn) => [btn.dataset.touchItem, btn])
    );
    updateTouchHud();
  }

  function updateTouchHud() {
    if (!IS_TOUCH || !run) return;
    const p = run.sim.player;
    const hero = run.hero;

    for (let i = 0; i < touchRefs.skillBtns.length; i++) {
      const btn = touchRefs.skillBtns[i];
      const cd = p.skillCooldowns[i] || 0;
      const max = skillCooldown(hero, i, p.skillLevels[i]);
      btn.style.setProperty("--cdp", max > 0 ? clamp(cd / max, 0, 1).toFixed(3) : "0");
      btn.classList.toggle("cooling", cd > 0);
      btn.classList.toggle("ready", cd <= 0);
      const cdLabel = btn.querySelector(".tbtn-cd");
      if (cdLabel) cdLabel.textContent = cd > 0 ? (cd < 3 ? cd.toFixed(1) : String(Math.ceil(cd))) : "";
    }

    const ult = touchRefs.ultBtn;
    if (ult) {
      const ultCost = ultCostFor(hero, p.skillLevels[2]);
      const charge = clamp(p.ultCharge / ultCost, 0, 1);
      const charged = p.ultCharge >= ultCost;
      ult.classList.toggle("charged", charged);
      ult.style.setProperty("--charge", `${charge * 100}%`);
      const label = ult.querySelector(".tbtn-charge");
      if (label) label.textContent = charged ? "就绪" : `${Math.floor(p.ultCharge)}/${ultCost}`;
    }

    for (const [id, btn] of touchRefs.itemBtns) {
      const count = run.inventory[id] || 0;
      btn.classList.toggle("empty", count <= 0);
      const c = btn.querySelector(".tbtn-count");
      if (c) c.textContent = String(count);
    }

    const w = WEAPONS[p.weaponId];
    const ws = p.weaponStates[p.weaponId];
    const storm = p.stormTimer > 0;
    el.touchWeaponName.textContent = w.name;
    el.touchAmmoNow.textContent = storm ? "∞" : String(ws.ammo);
    el.touchAmmoReserve.textContent = storm ? "∞" : String(ws.reserve);

    const reloading = p.reloadTimer > 0;
    const bolting = !reloading && p.boltTimer > 0 && w.id === AWP_ID;
    const reloadWrap = el.touchReloadBar.parentElement;
    reloadWrap.classList.toggle("active", reloading || bolting);
    reloadWrap.classList.toggle("bolt", bolting);
    if (reloading) {
      el.touchReloadBar.style.width = `${clamp(1 - p.reloadTimer / p.reloadDuration, 0, 1) * 100}%`;
    } else if (bolting) {
      el.touchReloadBar.style.width = `${clamp(1 - p.boltTimer / (w.boltTime || 1), 0, 1) * 100}%`;
    } else {
      el.touchReloadBar.style.width = "0%";
    }
    el.tbtnReload.classList.toggle("active", reloading);

    if (el.tbtnScope) {
      const isAwp = w.id === AWP_ID;
      el.tbtnScope.classList.toggle("hidden", !isAwp);
      if (isAwp) {
        const scoping = p.scopeState === 1;
        const scoped = p.scopeState === 2;
        el.tbtnScope.classList.toggle("active", scoping || scoped);
        el.tbtnScope.classList.toggle("scoping", scoping);
        const prog = scoped ? 1 : scoping ? clamp(p.scopeTimer / (w.scopeTime || 0.8), 0, 1) : 0;
        el.tbtnScope.style.setProperty("--scope-p", prog.toFixed(3));
        const label = el.tbtnScope.querySelector(".tbtn-name");
        if (label) label.textContent = scoped ? "关镜" : scoping ? "开镜中" : "开镜";
      }
    }
  }

  function bindTouchStick(base, knob, onMove, onRelease) {
    if (!base || !knob) return;
    let pointerId = null;
    let centerX = 0;
    let centerY = 0;
    let radius = 40;

    const reset = () => {
      pointerId = null;
      knob.style.transform = "translate(-50%, -50%)";
      base.classList.remove("active");
      onRelease();
    };

    const handleMove = (e) => {
      if (e.pointerId !== pointerId) return;
      let dx = e.clientX - centerX;
      let dy = e.clientY - centerY;
      const len = Math.hypot(dx, dy);
      if (len > radius) {
        dx = (dx / len) * radius;
        dy = (dy / len) * radius;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      const mag = clamp(len / radius, 0, 1);
      onMove(dx / radius, dy / radius, mag);
    };

    base.addEventListener("pointerdown", (e) => {
      if (pointerId !== null) return;
      e.preventDefault();
      pointerId = e.pointerId;
      const rect = base.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;
      radius = Math.max(24, rect.width * 0.36);
      base.classList.add("active");
      try {
        base.setPointerCapture(pointerId);
      } catch (err) {
        /* noop */
      }
      handleMove(e);
    });
    base.addEventListener("pointermove", handleMove);
    base.addEventListener("pointerup", (e) => {
      if (e.pointerId === pointerId) reset();
    });
    base.addEventListener("pointercancel", (e) => {
      if (e.pointerId === pointerId) reset();
    });
    base.addEventListener("lostpointercapture", (e) => {
      if (e.pointerId === pointerId) reset();
    });
  }

  function resetTouchInput() {
    touchInput.moveX = 0;
    touchInput.moveY = 0;
    touchInput.aimX = 0;
    touchInput.aimY = 0;
    touchInput.aiming = false;
    touchInput.firing = false;
    if (el.moveKnob) el.moveKnob.style.transform = "translate(-50%, -50%)";
    if (el.aimKnob) el.aimKnob.style.transform = "translate(-50%, -50%)";
    if (el.moveStick) el.moveStick.classList.remove("active");
    if (el.aimStick) el.aimStick.classList.remove("active");
  }

  function updatePrepTimerUI() {
    if (!run || run.phase !== "prep") return;
    const t = Math.max(0, run.prepTime);
    el.prepTimer.textContent = fmtClock(t);
    el.prepTimerBar.style.transform = `scaleX(${clamp(t / 45, 0, 1)})`;
    el.hudPrepTime.textContent = fmtClock(t);
    const warn = t <= 10;
    el.prepTimer.style.color = warn ? "#f08d73" : "";
    el.hudPrepTime.style.color = warn ? "#f08d73" : "";
  }

  function updateHud(force = false) {
    if (App.view !== "run" || !run) return;
    const now = performance.now();
    if (!force && now - App.lastHud < 55) return;
    App.lastHud = now;

    const r = run;
    const sim = r.sim;
    const p = sim.player;
    const hero = r.hero;

    const hpRatio = clamp(p.hp / p.maxHp, 0, 1);
    const armorRatio = p.maxArmor > 0 ? clamp(p.armor / p.maxArmor, 0, 1) : 0;
    el.hpBar.style.width = `${hpRatio * 100}%`;
    el.armorBar.style.width = `${armorRatio * 100}%`;
    el.hpLabel.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    el.armorLabel.textContent = `${Math.ceil(p.armor)} / ${p.maxArmor}`;

    const showShield = p.shield > 0.5 || p.shieldTimer > 0;
    el.shieldRow.classList.toggle("hidden", !showShield);
    if (showShield) {
      const maxShield = 70 + p.skillLevels[1 - 1] * 18;
      el.shieldBar.style.width = `${clamp(p.shield / Math.max(1, maxShield), 0, 1) * 100}%`;
      el.shieldLabel.textContent = `力场 ${Math.ceil(p.shield)}`;
    }

    el.hudWave.textContent = pad2(r.wave);
    let phase = "交战中";
    if (r.phase === "prep") phase = "整备阶段";
    else if (r.phase === "dying") phase = "信号中断";
    else if (r.phase === "dead") phase = "行动终止";
    else if (r.clearStarted) phase = "区域肃清";
    el.hudPhase.textContent = phase;

    const alive = sim.enemies.reduce((n, e) => n + (e.dead ? 0 : 1), 0);
    const remaining = Math.max(0, r.spawnRemaining + alive);
    el.hudRemaining.textContent = String(remaining);
    el.hudWaveProgress.style.width = `${clamp((r.waveTotal - remaining) / Math.max(1, r.waveTotal), 0, 1) * 100}%`;

    el.hudPrep.classList.toggle("hidden", r.phase !== "prep");
    if (r.phase === "prep") updatePrepTimerUI();

    el.hudCash.textContent = fmtNum(r.cash);
    el.hudXp.textContent = fmtNum(r.xp);

    let boss = null;
    for (const e of sim.enemies) {
      if (e.boss && !e.dead) {
        boss = e;
        break;
      }
    }
    if (boss) {
      el.bossHud.classList.remove("hidden");
      el.bossName.textContent = boss.def.name;
      el.bossBar.style.width = `${clamp(boss.hp / boss.maxHp, 0, 1) * 100}%`;
    } else {
      el.bossHud.classList.add("hidden");
    }

    for (let i = 0; i < hudRefs.skillCards.length; i++) {
      const card = hudRefs.skillCards[i];
      const cd = p.skillCooldowns[i];
      const max = skillCooldown(hero, i, p.skillLevels[i]);
      card.style.setProperty("--cdp", max > 0 ? clamp(cd / max, 0, 1).toFixed(3) : "0");
      card.classList.toggle("cooling", cd > 0);
      card.classList.toggle("ready", cd <= 0);
      const cdLabel = card.querySelector(".skill-cd");
      if (cdLabel) cdLabel.textContent = cd > 0 ? (cd < 3 ? cd.toFixed(1) : String(Math.ceil(cd))) : "";
    }

    if (hudRefs.ultCard) {
      const ultCost = ultCostFor(hero, p.skillLevels[2]);
      const charge = clamp(p.ultCharge / ultCost, 0, 1);
      const charged = p.ultCharge >= ultCost;
      hudRefs.ultCard.classList.toggle("charged", charged);
      if (hudRefs.ultBar) hudRefs.ultBar.style.width = `${charge * 100}%`;
      if (hudRefs.ultLabel) hudRefs.ultLabel.textContent = charged ? "READY" : `${Math.floor(p.ultCharge)}/${ultCost}`;
    }

    el.lowHpOverlay.classList.toggle("active", p.hp > 0 && hpRatio <= 0.3 && r.phase === "combat");

    el.coordText.textContent = `${Math.round(p.x).toString().padStart(4, "0")} · ${Math.round(p.y).toString().padStart(4, "0")}`;

    const w = WEAPONS[p.weaponId];
    const ws = p.weaponStates[p.weaponId];
    const storm = p.stormTimer > 0;
    const owned = WEAPON_ORDER.filter((id) => p.weaponStates[id]);
    const index = owned.indexOf(p.weaponId) + 1;
    el.hudWeaponName.textContent = w.fullName;
    el.hudWeaponIndex.textContent = isUltWeaponId(p.weaponId) ? "专属" : `${index} / ${owned.length}`;
    el.hudAmmo.textContent = storm ? "∞" : String(ws.ammo);
    el.hudReserve.textContent = storm ? "∞" : String(ws.reserve);

    if (p.reloadTimer > 0) {
      el.reloadTrack.classList.add("active");
      el.reloadTrack.classList.remove("bolt");
      el.reloadBar.style.width = `${clamp(1 - p.reloadTimer / p.reloadDuration, 0, 1) * 100}%`;
    } else if (p.boltTimer > 0 && w.id === AWP_ID) {
      el.reloadTrack.classList.add("active", "bolt");
      el.reloadBar.style.width = `${clamp(1 - p.boltTimer / (w.boltTime || 1), 0, 1) * 100}%`;
    } else {
      el.reloadTrack.classList.remove("active", "bolt");
      el.reloadBar.style.width = "0%";
    }

    if (r.phase === "prep") updateShopMeta();
    updateTouchHud();
  }

  /* ---------------------------------------------------------
     Shop
     --------------------------------------------------------- */
  const SHOP_META = {
    weapons: { title: "军械库", subtitle: "用战地资金换取更强的火力，购买后立即列装。" },
    armor: { title: "护具补给", subtitle: "修复护甲与生命，或永久强化护甲框架。" },
    items: { title: "战术道具", subtitle: "手雷、燃烧瓶、冷冻雷与诱饵，最多各携带 4 枚。" },
    skills: { title: "技能强化", subtitle: "消耗战斗经验，强化干员的战术技能与终极能力。" }
  };

  function buildShop() {
    if (!run) return;
    el.shopWave.textContent = String(run.wave);
    el.shopHeroName.textContent = run.hero.name;
    el.shopHeroRole.textContent = run.hero.role;
    el.shopAvatar.textContent = run.hero.en.slice(0, 1);
    el.shopAvatar.style.color = run.hero.color;
    document.querySelectorAll("#shopTabs button").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === App.shopTab);
    });
    updateShopMeta();
    renderShop();
  }

  function updateShopMeta() {
    if (!run) return;
    const p = run.sim.player;
    el.shopCash.textContent = fmtNum(run.cash);
    el.shopXp.textContent = fmtNum(run.xp);
    el.shopCashTop.textContent = fmtNum(run.cash);
    el.shopHp.textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
    el.shopArmor.textContent = `${Math.ceil(p.armor)}/${p.maxArmor}`;
    el.shopHpBar.style.width = `${clamp(p.hp / p.maxHp, 0, 1) * 100}%`;
    el.shopArmorBar.style.width = `${clamp(p.armor / p.maxArmor, 0, 1) * 100}%`;
    el.shopWave.textContent = String(run.wave);
    updatePrepTimerUI();
  }

  function weaponCard(w, r) {
    const p = r.sim.player;
    const owned = !!p.weaponStates[w.id];
    const equipped = p.weaponId === w.id;
    const can = !owned && r.cash >= w.price;
    const disabled = !can;
    const stats = Object.entries(w.stats)
      .map(([k, v]) => `<span>${k} <b>${v}</b></span>`)
      .join("");
    let pay;
    let label;
    if (owned) {
      pay = `<span class="item-count-badge">${equipped ? "使用中" : "已拥有"}</span>`;
      label = equipped ? "列装中" : "已列装";
    } else {
      pay = `<span class="price"><i>$</i>${w.price}</span>`;
      label = can ? "购买 · 装备" : "资金不足";
    }
    return `
<button class="shop-item${owned ? " owned" : ""}" style="--accent:${w.accent}" data-buy="weapon:${w.id}" ${disabled ? "disabled" : ""}>
  <div class="shop-item-top">
    <span class="shop-icon"><svg><use href="#${w.icon}"></use></svg></span>
    <div class="shop-item-info">
      <div class="shop-item-name"><strong>${w.name}</strong><em>${w.fullName}</em></div>
      <div class="shop-item-desc">${w.desc}</div>
    </div>
  </div>
  <div class="shop-stats">${stats}</div>
  <div class="shop-item-bottom">
    ${pay}
    <span class="buy-label">${label}</span>
  </div>
</button>`;
  }

  function armorCard(item, r) {
    const p = r.sim.player;
    let price = item.price;
    let maxed = false;
    let stockBadge = "";
    let statLine = "";

    if (item.id === "plate") {
      maxed = p.armor >= p.maxArmor - 0.5;
      statLine = `<span>当前护甲 <b>${Math.ceil(p.armor)} / ${p.maxArmor}</b></span><span>恢复 <b>45</b></span>`;
    } else if (item.id === "medkit") {
      maxed = p.hp >= p.maxHp - 0.5;
      statLine = `<span>当前生命 <b>${Math.ceil(p.hp)} / ${p.maxHp}</b></span><span>恢复 <b>40</b></span>`;
    } else {
      price = armorUpgradePrice(r);
      maxed = r.armorUpgrades >= 3;
      stockBadge = `<span class="item-count-badge">${r.armorUpgrades} / 3</span>`;
      statLine = `<span>护甲上限 <b>+25</b></span><span>当前上限 <b>${p.maxArmor}</b></span>`;
    }

    const can = !maxed && r.cash >= price;
    const label = maxed ? (item.id === "armor_up" ? "强化已满" : "状态良好") : can ? "购买" : "资金不足";
    const pay = maxed ? stockBadge || `<span class="item-count-badge">已满</span>` : `<span class="price"><i>$</i>${price}</span>`;
    return `
<button class="shop-item${maxed ? " maxed" : ""}" style="--accent:${item.color}" data-buy="armor:${item.id}" ${can ? "" : "disabled"}>
  <div class="shop-item-top">
    <span class="shop-icon"><svg><use href="#${item.icon}"></use></svg></span>
    <div class="shop-item-info">
      <div class="shop-item-name"><strong>${item.name}</strong><em>${item.id === "armor_up" ? stockBadge : "SUPPLY"}</em></div>
      <div class="shop-item-desc">${item.desc}</div>
    </div>
  </div>
  <div class="shop-stats">${statLine}</div>
  <div class="shop-item-bottom">
    ${pay}
    <span class="buy-label">${label}</span>
  </div>
</button>`;
  }

  function itemCard(item, r) {
    const count = r.inventory[item.id] || 0;
    const full = count >= item.max;
    const can = !full && r.cash >= item.price;
    const label = full ? "携带上限" : can ? "购买" : "资金不足";
    const pay = full
      ? `<span class="item-count-badge">${count} / ${item.max}</span>`
      : `<span class="price"><i>$</i>${item.price}</span>`;
    return `
<button class="shop-item${full ? " maxed" : ""}" style="--accent:${item.color}" data-buy="item:${item.id}" ${can ? "" : "disabled"}>
  <div class="shop-item-top">
    <span class="shop-icon"><svg><use href="#${item.icon}"></use></svg></span>
    <div class="shop-item-info">
      <div class="shop-item-name"><strong>${item.name}</strong><em>KEY ${item.key}</em></div>
      <div class="shop-item-desc">${item.desc}</div>
    </div>
  </div>
  <div class="shop-stats"><span>${item.detail}</span><span>携带 <b>${count} / ${item.max}</b></span></div>
  <div class="shop-item-bottom">
    ${pay}
    <span class="buy-label">${label}</span>
  </div>
</button>`;
  }

  function skillCard(index, r) {
    const p = r.sim.player;
    const hero = r.hero;
    const isUlt = index === 2;
    const def = isUlt ? hero.ult : hero.skills[index];
    const level = p.skillLevels[index];
    const maxed = level >= 5;
    const cost = skillUpgradeCost(index, level);
    const can = !maxed && r.xp >= cost;
    const pips = Array.from({ length: 5 }, (_, i) => `<i class="${i < level ? "on" : ""}"></i>`).join("");
    const label = maxed ? "已满级" : can ? "强化" : "经验不足";
    const pay = maxed
      ? `<span class="item-count-badge">MAX</span>`
      : `<span class="price xp"><i>XP</i>${cost}</span>`;
    const detail = def.detail ? def.detail(level) : "";
    const cd = isUlt ? "" : `冷却 ${skillCooldown(hero, index, level).toFixed(1)} 秒`;
    const detailLine = [detail, cd].filter(Boolean).join(" · ");
    return `
<button class="shop-item${maxed ? " maxed" : ""}" style="--accent:${isUlt ? "#f4a63a" : hero.color}" data-buy="skill:${index}" ${can ? "" : "disabled"}>
  <div class="shop-item-top">
    <span class="shop-icon"><svg><use href="#${def.icon}"></use></svg></span>
    <div class="shop-item-info">
      <div class="shop-item-name"><strong>${def.name}</strong><em>${isUlt ? "ULTIMATE" : `LV.${level}`}</em></div>
      <div class="shop-item-desc">${def.desc}<br>${detailLine}</div>
    </div>
  </div>
  <div class="shop-stats"><span class="level-pips">${pips}</span><span>${isUlt ? "终极技能" : "战术技能"}</span></div>
  <div class="shop-item-bottom">
    ${pay}
    <span class="buy-label">${label}</span>
  </div>
</button>`;
  }

  function renderShop() {
    if (!run) return;
    const meta = SHOP_META[App.shopTab] || SHOP_META.weapons;
    el.shopTitle.textContent = meta.title;
    el.shopSubtitle.textContent = meta.subtitle;
    document.querySelectorAll("#shopTabs button").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === App.shopTab);
    });

    let html = "";
    if (App.shopTab === "weapons") {
      html = WEAPON_ORDER.map((id) => weaponCard(WEAPONS[id], run)).join("");
    } else if (App.shopTab === "armor") {
      html = D.SHOP_ARMOR.map((item) => armorCard(item, run)).join("");
    } else if (App.shopTab === "items") {
      html = ITEM_ORDER.map((id) => itemCard(ITEMS[id], run)).join("");
    } else {
      html = [0, 1, 2].map((i) => skillCard(i, run)).join("");
    }
    const scroll = el.shopGrid.scrollTop;
    el.shopGrid.innerHTML = html;
    el.shopGrid.scrollTop = scroll;
    updateShopMeta();
  }

  function attemptPurchase(kind, id) {
    if (!run || run.phase !== "prep") return false;
    const r = run;
    const p = r.sim.player;
    let ok = false;

    if (kind === "weapon") {
      const w = WEAPONS[id];
      if (!w) return false;
      if (p.weaponStates[id]) {
        showToast("该武器已经拥有", "error");
        Sound.error();
        return false;
      }
      if (r.cash < w.price) {
        showToast("战地资金不足", "error");
        Sound.error();
        return false;
      }
      r.cash -= w.price;
      p.weaponStates[id] = { ammo: w.mag, reserve: w.reserve };
      if (!r.owned.includes(id)) r.owned.push(id);
      if (isUltWeaponId(p.weaponId)) {
        refreshWeaponSlots();
        addFeed(`购买 <b>${w.fullName}</b> · 已存入军械库`);
        showToast(`已购买 ${w.fullName}，专属武器耗尽后可装备`, "success");
      } else {
        p.weaponId = id;
        p.reloadTimer = 0;
        p.fireCooldown = 0.25;
        p.boltTimer = 0;
        cancelScope(p);
        refreshWeaponSlots();
        addFeed(`购买并装备 <b>${w.fullName}</b>`);
        showToast(`已装备 ${w.fullName}`, "success");
      }
      ok = true;
    } else if (kind === "armor") {
      const item = D.SHOP_ARMOR.find((a) => a.id === id);
      if (!item) return false;
      if (id === "plate") {
        if (p.armor >= p.maxArmor - 0.5) {
          showToast("护甲已经完整", "error");
          Sound.error();
          return false;
        }
        if (r.cash < item.price) {
          showToast("战地资金不足", "error");
          Sound.error();
          return false;
        }
        r.cash -= item.price;
        p.armor = Math.min(p.maxArmor, p.armor + 45);
        showToast("已修复 45 点护甲", "success");
      } else if (id === "medkit") {
        if (p.hp >= p.maxHp - 0.5) {
          showToast("生命状态良好", "error");
          Sound.error();
          return false;
        }
        if (r.cash < item.price) {
          showToast("战地资金不足", "error");
          Sound.error();
          return false;
        }
        r.cash -= item.price;
        p.hp = Math.min(p.maxHp, p.hp + 40);
        showToast("已恢复 40 点生命", "success");
      } else {
        if (r.armorUpgrades >= 3) {
          showToast("护甲框架已完成全部强化", "error");
          Sound.error();
          return false;
        }
        const price = armorUpgradePrice(r);
        if (r.cash < price) {
          showToast("战地资金不足", "error");
          Sound.error();
          return false;
        }
        r.cash -= price;
        r.armorUpgrades++;
        p.maxArmor += 25;
        p.armor = p.maxArmor;
        showToast(`护甲上限提升至 ${p.maxArmor}`, "success");
      }
      ok = true;
    } else if (kind === "item") {
      const item = ITEMS[id];
      if (!item) return false;
      const count = r.inventory[id] || 0;
      if (count >= item.max) {
        showToast("已达到携带上限", "error");
        Sound.error();
        return false;
      }
      if (r.cash < item.price) {
        showToast("战地资金不足", "error");
        Sound.error();
        return false;
      }
      r.cash -= item.price;
      r.inventory[id] = count + 1;
      updateItemHud();
      addFeed(`补充 <b>${item.name}</b> ×1`);
      showToast(`已携带 ${item.name} ×${r.inventory[id]}`, "success");
      ok = true;
    } else if (kind === "skill") {
      const index = Number(id);
      if (![0, 1, 2].includes(index)) return false;
      const level = p.skillLevels[index];
      if (level >= 5) {
        showToast("该技能已满级", "error");
        Sound.error();
        return false;
      }
      const cost = skillUpgradeCost(index, level);
      if (r.xp < cost) {
        showToast("战斗经验不足", "error");
        Sound.error();
        return false;
      }
      r.xp -= cost;
      p.skillLevels[index] = level + 1;
      const name = index === 2 ? r.hero.ult.name : r.hero.skills[index].name;
      showToast(`${name} 提升至等级 ${level + 1}`, "success");
      addFeed(`强化技能 <b>${name}</b> · LV.${level + 1}`);
      if (index === 2) {
        const newCost = ultCostFor(r.hero, p.skillLevels[2]);
        if (p.ultCharge > newCost) p.ultCharge = newCost;
        if (p.ultCharge >= newCost && !p.ultFullAnnounced) {
          p.ultFullAnnounced = true;
          showToast(`终极技能充能完毕 · 击杀需求降至 ${newCost}`, "gold");
          addFeed(`终极技能需求降至 <b>${newCost}</b> 击杀 · 充能完毕`, false);
          Sound.ready();
        }
      }
      ok = true;
    }

    if (ok) {
      if (kind === "skill") Sound.upgrade();
      else Sound.buy();
      renderShop();
      updateShopMeta();
      updateHud(true);
    }
    return ok;
  }

  /* ---------------------------------------------------------
     Codex
     --------------------------------------------------------- */
  const CODEX_TABS = {
    heroes: "干员",
    weapons: "枪械",
    zombies: "敌人",
    items: "战术道具"
  };
  const codexSelection = { heroes: null, weapons: null, zombies: null, items: null };

  function buildCodexEntries(tab) {
    if (tab === "heroes") {
      return HEROES.map((h) => {
        const skills = h.skills
          .map((s) => `<div class="codex-skill"><svg><use href="#${s.icon}"></use></svg><span><b>${s.name}</b> · ${s.desc}</span></div>`)
          .concat([`<div class="codex-skill"><svg><use href="#${h.ult.icon}"></use></svg><span><b>${h.ult.name}</b> · ${h.ult.desc}</span></div>`])
          .join("");
        return {
          id: h.id,
          name: h.name,
          sub: h.codename,
          icon: h.skills[0].icon,
          color: h.color,
          html: `
    <h3>${h.name}<span>${h.en}</span></h3>
    <div class="codex-tag">${h.codename} · ${h.role}</div>
    <p>${h.intro}</p>
    <div class="codex-skills">${skills}</div>
    <div class="codex-meta"><span>生命 <b>${h.hp}</b></span><span>护甲 <b>${h.armor}</b></span><span>移速 <b>${h.speed}</b></span><span>终极需求 <b>${h.ultCost} → ${ultCostFor(h, 5)} 击杀</b></span><span>每级递减 <b>-${h.ultReduce || 0}</b></span></div>`
        };
      });
    }
    if (tab === "weapons") {
      return WEAPON_ORDER.map((id) => {
        const w = WEAPONS[id];
        const stats = Object.entries(w.stats)
          .map(([k, v]) => `<span>${k} <b>${v}</b></span>`)
          .join("");
        return {
          id: w.id,
          name: w.name,
          sub: w.fullName.replace(w.name, "").trim() || w.fullName,
          icon: w.icon,
          color: w.accent,
          html: `
    <h3>${w.name}<span>${w.fullName.replace(w.name, "").trim() || w.fullName}</span></h3>
    <div class="codex-tag">${w.price === 0 ? "制式武器" : `战地价格 $${w.price}`}</div>
    <p>${w.desc}</p>
    <div class="codex-meta">${stats}<span>弹速 <b>${Math.round(w.bulletSpeed / 10)}m/s</b></span><span>穿透 <b>${w.pierce}</b></span></div>`
        };
      });
    }
    if (tab === "zombies") {
      return Object.keys(ZOMBIES).map((id) => {
        const z = ZOMBIES[id];
        const tag = z.boss ? "高危首领 · 每 5 波出现" : z.ranged ? "远程酸液 · 保持距离" : "近战感染体";
        return {
          id: z.id,
          name: z.name,
          sub: z.en,
          icon: "i-skull",
          color: z.color,
          html: `
    <h3>${z.name}<span>${z.en}</span></h3>
    <div class="codex-tag">${tag}</div>
    <p>${z.desc}</p>
    <div class="codex-meta"><span>生命 <b>${z.hp}</b></span><span>移速 <b>${z.speed}</b></span><span>伤害 <b>${z.damage}</b></span><span>经验 <b>${z.xp}</b></span></div>`
        };
      });
    }
    return ITEM_ORDER.map((id) => {
      const it = ITEMS[id];
      return {
        id: it.id,
        name: it.name,
        sub: `KEY ${it.key}`,
        icon: it.icon,
        color: it.color,
        html: `
    <h3>${it.name}<span>KEY ${it.key}</span></h3>
    <div class="codex-tag">战术投掷物</div>
    <p>${it.desc}</p>
    <div class="codex-meta"><span>价格 <b>$${it.price}</b></span><span>携带上限 <b>${it.max}</b></span><span>${it.detail}</span></div>`
      };
    });
  }

  function codexDetailMarkup(entry) {
    return `
<div class="codex-detail" style="--entry-color:${entry.color}">
  <div class="codex-detail-art">
    <span class="codex-detail-icon"><svg><use href="#${entry.icon}"></use></svg></span>
  </div>
  <div class="codex-detail-copy">${entry.html}</div>
</div>`;
  }

  function renderCodex() {
    document.querySelectorAll("#codexTabs button").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.codexTab === App.codexTab);
    });

    const tab = CODEX_TABS[App.codexTab] ? App.codexTab : "heroes";
    const entries = buildCodexEntries(tab);
    const remembered = codexSelection[tab];
    const selectedId = entries.some((e) => e.id === remembered) ? remembered : entries[0].id;
    codexSelection[tab] = selectedId;
    const current = entries.find((e) => e.id === selectedId);

    el.codexBody.innerHTML = `
${codexDetailMarkup(current)}
<div class="codex-strip-wrap">
  <div class="codex-strip-head">
    <span>${CODEX_TABS[tab]}条目</span>
    <span>共 ${entries.length} 项 · 拖动滚动条左右浏览</span>
  </div>
  <div class="codex-strip" role="listbox" aria-label="${CODEX_TABS[tab]}列表">
    ${entries
      .map((e) => {
        const on = e.id === selectedId;
        return `<button type="button" class="codex-item${on ? " selected" : ""}" data-codex-id="${e.id}" style="--entry-color:${e.color}" role="option" aria-selected="${on}">
      <svg><use href="#${e.icon}"></use></svg>
      <b>${e.name}</b>
      <span>${e.sub}</span>
    </button>`;
      })
      .join("")}
  </div>
</div>`;
  }

  function selectCodexEntry(id) {
    if (codexSelection[App.codexTab] === id) return;
    const entry = buildCodexEntries(App.codexTab).find((e) => e.id === id);
    if (!entry) return;
    codexSelection[App.codexTab] = id;
    const detail = el.codexBody.querySelector(".codex-detail");
    if (detail) detail.outerHTML = codexDetailMarkup(entry);
    el.codexBody.querySelectorAll(".codex-item").forEach((card) => {
      const on = card.dataset.codexId === id;
      card.classList.toggle("selected", on);
      card.setAttribute("aria-selected", String(on));
    });
  }

  /* ---------------------------------------------------------
     Modals and settings
     --------------------------------------------------------- */
  const DEV_TOGGLES = [
    ["devCash", "devCashToggle"],
    ["devXp", "devXpToggle"],
    ["devHp", "devHpToggle"],
    ["devArmor", "devArmorToggle"],
    ["devSkillCd", "devSkillCdToggle"],
    ["devUlt", "devUltToggle"]
  ];

  function applyDevCheats(r) {
    if (!r || !r.sim) return;
    const p = r.sim.player;
    if (!p || p.dead || r.phase === "dying" || r.phase === "dead") return;
    if (settings.devCash && r.cash < DEV_RESOURCE_CAP) r.cash = DEV_RESOURCE_CAP;
    if (settings.devXp && r.xp < DEV_RESOURCE_CAP) r.xp = DEV_RESOURCE_CAP;
    if (settings.devHp) p.hp = p.maxHp;
    if (settings.devArmor) p.armor = p.maxArmor;
    if (settings.devSkillCd) {
      p.skillCooldowns[0] = 0;
      p.skillCooldowns[1] = 0;
    }
    if (settings.devUlt) {
      const cost = ultCostFor(r.hero, p.skillLevels[2]);
      if (p.ultCharge < cost) p.ultCharge = cost;
    }
  }

  function syncQualityUI() {
    if (!el.qualityOptions) return;
    el.qualityOptions.querySelectorAll("[data-quality]").forEach((btn) => {
      const on = btn.dataset.quality === settings.quality;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  function syncSettingsUI() {
    el.volumeRange.value = String(settings.volume);
    el.volumeValue.textContent = `${settings.volume}%`;
    el.musicToggle.checked = !!settings.music;
    el.shakeToggle.checked = !!settings.shake;
    el.damageToggle.checked = !!settings.damage;
    el.particleToggle.checked = !!settings.particles;
    syncQualityUI();
    for (const [key, id] of DEV_TOGGLES) {
      if (el[id]) el[id].checked = !!settings[key];
    }
  }

  function openModal(name) {
    if (App.transitioning) return;
    App.modal = name;
    mouse.down = false;
    resetTouchInput();
    document.body.classList.remove("in-combat");
    if (name === "settings") {
      syncSettingsUI();
      el.settingsModal.classList.remove("hidden");
    } else if (name === "codex") {
      el.codexModal.classList.remove("hidden");
      renderCodex();
    } else if (name === "load") {
      el.loadSaveModal.classList.remove("hidden");
      el.loadSaveInput.focus();
    }
    Sound.click();
  }

  function closeModal() {
    if (!App.modal) return;
    if (App.modal === "settings") el.settingsModal.classList.add("hidden");
    if (App.modal === "codex") el.codexModal.classList.add("hidden");
    if (App.modal === "load") el.loadSaveModal.classList.add("hidden");
    App.modal = null;
    if (run && run.phase === "combat" && !run.paused) document.body.classList.add("in-combat");
    Sound.click();
  }

  function saveSettings() {
    saveJSON(SETTINGS_KEY, settings);
  }

  /* ---------------------------------------------------------
     Error surface
     --------------------------------------------------------- */
  function showFatalError(err) {
    console.error(err);
    if (!el.fatalError) return;
    const msg = err && (err.stack || err.message) ? err.stack || err.message : String(err);
    el.fatalError.textContent = `SYSTEM FAILURE\n\n${msg}`;
    el.fatalError.classList.remove("hidden");
  }

  /* ---------------------------------------------------------
     Input and events
     --------------------------------------------------------- */
  function handleGlobalClick(e) {
    const openBtn = e.target.closest("[data-open]");
    if (openBtn) {
      openModal(openBtn.dataset.open);
      return;
    }
    const closeBtn = e.target.closest("[data-close]");
    if (closeBtn) {
      closeModal();
      return;
    }
    const startBtn = e.target.closest('[data-action="start"]');
    if (startBtn) {
      if (App.view !== "menu" || App.transitioning) return;
      Sound.init();
      screenTransition(showHeroScreen);
    }
  }

  function handleKeyDown(e) {
    if (e.code === "Escape") {
      if (App.modal) {
        closeModal();
        return;
      }
      if (run && run.phase === "combat") {
        if (run.paused) resumeRun();
        else pauseRun();
      }
      return;
    }

    if (App.modal) return;

    if (App.view === "heroes") {
      if (App.transitioning) return;
      if (e.code === "ArrowLeft" || e.code === "KeyA") {
        cycleHero(-1);
        e.preventDefault();
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        cycleHero(1);
        e.preventDefault();
      } else if (e.code === "Enter" || e.code === "Space") {
        e.preventDefault();
        startDeployment();
      }
      return;
    }

    if (App.view === "menu") {
      if (e.code === "Enter" && !e.target.closest("button")) {
        Sound.init();
        screenTransition(showHeroScreen);
      }
      return;
    }

    if (!run) return;

    if (run.phase === "prep") {
      if (e.code === "Enter" && !e.target.closest("button")) {
        startNextWave();
        e.preventDefault();
      }
      return;
    }

    if (run.phase === "combat" && !run.paused) {
      const moveKeys = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"];
      if (moveKeys.includes(e.code)) {
        keys.add(e.code);
        e.preventDefault();
      }
      if (e.repeat) return;

      if (e.code === "ShiftLeft" || e.code === "ShiftRight") useSkill(0);
      else if (e.code === "KeyE") useSkill(1);
      else if (e.code === "KeyQ") useUltimate();
      else if (e.code === "Digit3") useItem("frag");
      else if (e.code === "Digit4") useItem("molotov");
      else if (e.code === "Digit5") useItem("cryo");
      else if (e.code === "Digit6") useItem("decoy");
      else if (e.code === "KeyR") startReload(run.sim);
      else if (e.code === "Tab") {
        e.preventDefault();
        switchWeapon(1);
      } else if (e.code === "Space") {
        e.preventDefault();
      }
    } else if (run.phase === "dead") {
      if (e.code === "Enter") retryRun();
    }
  }

  function startDeployment() {
    if (App.view !== "heroes" || App.transitioning) return;
    Sound.init();
    const heroId = App.selectedHero;
    screenTransition(() => startRun(heroId));
  }

  function retryRun() {
    if (!run || App.transitioning) return;
    const heroId = run.hero.id;
    App.selectedHero = heroId;
    screenTransition(() => {
      el.gameOverScreen.classList.add("hidden");
      startRun(heroId);
    });
  }

  function handleWheel(e) {
    if (e.ctrlKey) return;
    if (!(run && run.phase === "combat" && !run.paused && !App.modal && App.view === "run")) return;
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 32;
    else if (e.deltaMode === 2) dy *= window.innerHeight || 800;
    e.preventDefault();
    if (!dy) return;
    const now = performance.now();
    if (now - wheelState.lastTime > 220) wheelState.accum = 0;
    wheelState.lastTime = now;
    wheelState.accum += dy;
    if (now - wheelState.lastSwitch < 110) return;
    if (Math.abs(wheelState.accum) < 24) return;
    const dir = wheelState.accum > 0 ? 1 : -1;
    wheelState.accum = 0;
    wheelState.lastSwitch = now;
    switchWeapon(dir);
  }

  function bindEvents() {
    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("pointerdown", () => Sound.init(), { capture: true });
    document.addEventListener("click", handleGlobalClick);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keyup", (e) => keys.delete(e.code));
    document.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("pointerup", () => {
      mouse.down = false;
    });
    window.addEventListener("pointermove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.inside = true;
    });
    document.addEventListener("mouseleave", () => {
      mouse.inside = false;
    });
    document.addEventListener("mouseenter", () => {
      mouse.inside = true;
    });
    window.addEventListener("blur", () => {
      keys.clear();
      mouse.down = false;
      resetTouchInput();
    });

    canvas.addEventListener("pointerdown", (e) => {
      Sound.init();
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!run || run.phase !== "combat" || run.paused || App.modal || App.transitioning) return;
      if (e.button === 0) mouse.down = true;
      else if (e.button === 2) toggleScope(run.sim);
    });
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    document.addEventListener("visibilitychange", () => {
      App.hidden = document.hidden;
      if (document.hidden) {
        keys.clear();
        mouse.down = false;
        resetTouchInput();
        if (run && run.phase === "combat" && !run.paused && !App.modal) pauseRun();
      } else {
        App.lastFrame = performance.now();
      }
    });

    if (IS_TOUCH) {
      bindTouchStick(
        el.moveStick,
        el.moveKnob,
        (nx, ny) => {
          touchInput.moveX = nx;
          touchInput.moveY = ny;
        },
        () => {
          touchInput.moveX = 0;
          touchInput.moveY = 0;
        }
      );
      bindTouchStick(
        el.aimStick,
        el.aimKnob,
        (nx, ny, mag) => {
          touchInput.aimX = nx;
          touchInput.aimY = ny;
          touchInput.aiming = mag > 0.12;
          touchInput.firing = mag > 0.12 && !!run && run.phase === "combat" && !run.paused && !App.modal;
        },
        () => {
          touchInput.aimX = 0;
          touchInput.aimY = 0;
          touchInput.aiming = false;
          touchInput.firing = false;
        }
      );

      el.touchControls.addEventListener("pointerdown", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        Sound.init();
        if (btn.dataset.touchSkill !== undefined) {
          useSkill(Number(btn.dataset.touchSkill));
        } else if (btn.dataset.touchUlt !== undefined) {
          useUltimate();
        } else if (btn.dataset.touchItem !== undefined) {
          useItem(btn.dataset.touchItem);
        } else if (btn === el.tbtnReload) {
          if (run) startReload(run.sim);
        } else if (btn === el.tbtnSwitch) {
          if (run) switchWeapon(1);
        } else if (btn === el.tbtnScope) {
          if (run) toggleScope(run.sim);
        } else if (btn === el.tbtnPause) {
          pauseRun();
        }
      });
      el.touchControls.addEventListener("contextmenu", (e) => e.preventDefault());

      window.addEventListener("orientationchange", () => setTimeout(resizeCanvas, 250));
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", resizeCanvas);
      }
    }

    el.heroGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".hero-card");
      if (card) {
        selectHero(card.dataset.hero);
        Sound.click();
      }
    });

    el.shopTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-tab]");
      if (!btn) return;
      App.shopTab = btn.dataset.tab;
      renderShop();
      Sound.click();
    });

    el.shopGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-buy]");
      if (!btn || btn.disabled) return;
      const [kind, id] = btn.dataset.buy.split(":");
      attemptPurchase(kind, id);
    });

    el.codexTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-codex-tab]");
      if (!btn) return;
      App.codexTab = btn.dataset.codexTab;
      renderCodex();
      Sound.click();
    });

    el.codexBody.addEventListener("click", (e) => {
      const card = e.target.closest(".codex-item[data-codex-id]");
      if (!card) return;
      selectCodexEntry(card.dataset.codexId);
      Sound.click();
    });

    el.codexBody.addEventListener(
      "wheel",
      (e) => {
        const strip = e.target.closest(".codex-strip");
        if (!strip) return;
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        if (strip.scrollWidth <= strip.clientWidth) return;
        e.preventDefault();
        strip.scrollLeft += e.deltaY;
      },
      { passive: false }
    );

    el.volumeRange.addEventListener("input", () => {
      settings.volume = Number(el.volumeRange.value);
      el.volumeValue.textContent = `${settings.volume}%`;
      Sound.setVolume(settings.volume);
      saveSettings();
    });
    el.musicToggle.addEventListener("change", () => {
      settings.music = el.musicToggle.checked;
      Sound.setMusicEnabled(settings.music);
      saveSettings();
    });
    el.shakeToggle.addEventListener("change", () => {
      settings.shake = el.shakeToggle.checked;
      saveSettings();
    });
    el.damageToggle.addEventListener("change", () => {
      settings.damage = el.damageToggle.checked;
      saveSettings();
    });
    el.particleToggle.addEventListener("change", () => {
      settings.particles = el.particleToggle.checked;
      saveSettings();
    });
    if (el.qualityOptions) {
      el.qualityOptions.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-quality]");
        if (!btn || !QUALITY_PRESETS[btn.dataset.quality]) return;
        if (settings.quality === btn.dataset.quality) return;
        settings.quality = btn.dataset.quality;
        saveSettings();
        applyPerfMode();
        syncQualityUI();
        Sound.click();
      });
    }
    for (const [key, id] of DEV_TOGGLES) {
      const input = el[id];
      if (!input) continue;
      input.addEventListener("change", () => {
        settings[key] = input.checked;
        saveSettings();
        applyDevCheats(run);
        updateHud(true);
      });
    }
    if (el.devCollapseBtn) {
      el.devCollapseBtn.addEventListener("click", () => {
        const section = el.devCollapseBtn.closest(".settings-dev");
        if (!section) return;
        const collapsed = section.classList.toggle("collapsed");
        el.devCollapseBtn.setAttribute("aria-expanded", String(!collapsed));
        el.devCollapseBtn.setAttribute("aria-label", collapsed ? "展开开发人员选项" : "折叠开发人员选项");
        const label = el.devCollapseBtn.querySelector(".dev-collapse-label");
        if (label) label.textContent = collapsed ? "展开" : "折叠";
        if (el.devOptions) {
          el.devOptions.inert = collapsed;
          el.devOptions.setAttribute("aria-hidden", String(collapsed));
        }
        Sound.click();
      });
    }
    el.resetRecordBtn.addEventListener("click", () => {
      if (window.confirm("确定清除最高纪录吗？")) {
        best = { wave: 0, kills: 0 };
        saveJSON(BEST_KEY, best);
        updateMenuBest();
        showToast("最高纪录已清除", "success");
      }
    });

    el.backToMenu.addEventListener("click", () => {
      if (App.transitioning) return;
      screenTransition(() => {
        App.view = "menu";
        el.heroScreen.classList.add("hidden");
        el.menuScreen.classList.remove("hidden");
        Sound.setMusic("menu");
      });
    });
    el.deployBtn.addEventListener("click", startDeployment);

    el.pasteSaveBtn.addEventListener("click", () => {
      if (App.view !== "menu" || App.transitioning) return;
      Sound.init();
      el.loadSaveInput.value = "";
      openModal("load");
    });
    el.importSaveBtn.addEventListener("click", () => {
      if (App.view !== "menu" || App.transitioning) return;
      Sound.init();
      el.saveFileInput.value = "";
      el.saveFileInput.click();
    });
    el.saveFileInput.addEventListener("change", async () => {
      const file = el.saveFileInput.files && el.saveFileInput.files[0];
      if (!file) return;
      try {
        loadSaveFromText(await file.text());
      } catch (err) {
        showToast("读取存档文件失败", "error");
      }
    });
    el.loadSaveConfirm.addEventListener("click", () => loadSaveFromText(el.loadSaveInput.value));
    el.loadSaveInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        loadSaveFromText(el.loadSaveInput.value);
      }
    });

    el.resumeBtn.addEventListener("click", resumeRun);
    el.copySaveBtn.addEventListener("click", copySaveCode);
    el.downloadSaveBtn.addEventListener("click", downloadSaveFile);
    el.abandonBtn.addEventListener("click", () => {
      if (!run) return;
      if (window.confirm("确定放弃本次行动并返回主菜单吗？")) {
        screenTransition(() => returnToMenu());
      }
    });
    el.readyBtn.addEventListener("click", startNextWave);

    el.retryBtn.addEventListener("click", retryRun);
    el.menuBtn.addEventListener("click", () => {
      if (App.transitioning) return;
      screenTransition(() => returnToMenu());
    });

    window.addEventListener("error", (e) => {
      if (e.error) showFatalError(e.error);
    });
    window.addEventListener("unhandledrejection", (e) => {
      showFatalError(e.reason || "Unhandled promise rejection");
    });
  }

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  function init() {
    applyPerfMode();
    sandPattern = makeSandPattern();
    buildHeroCards();
    selectHero(App.selectedHero);
    syncSettingsUI();
    Sound.setMusic("menu");
    updateMenuBest();
    if (IS_TOUCH) document.body.classList.add("touch-mode");
    bindEvents();
    setupDemo();
    demo.camera.x = demo.player.x;
    demo.camera.y = demo.player.y;
    refreshCacti(demo);
    el.menuScreen.classList.remove("hidden");
    el.hud.classList.add("hidden");
    requestAnimationFrame(frame);

    window.DeadTide = {
      version: SAVE_VERSION,
      startRun,
      enterPrep,
      startNextWave,
      attemptPurchase,
      useSkill,
      useUltimate,
      useItem,
      get run() {
        return run;
      },
      get demo() {
        return demo;
      },
      get app() {
        return App;
      }
    };
  }

  init();
})();
