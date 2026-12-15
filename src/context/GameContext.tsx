import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  BOOKS,
  BOOK_MAP,
  EQUIPS,
  HORSES,
  MAGICS,
  RECRUITABLE_HEROES,
  STARTER_PROFILES,
  expForLevel,
  EQUIP_MAP,
  MAGIC_MAP,
  HORSE_MAP,
  HERO_MAP,
  COMBINES,
  GENIUS_LIST,
  TEMPLE_TASKS,
  TOWER_LEVELS,
  VIP_CONFIGS,
  getEvolvedHeroDef,
} from '../data/gameDb';
import { audioEngine } from '../engine/audio';
import type {
  BattleConfig,
  ChatMessage,
  GameScreen,
  HeroDef,
  LiudaoBuffs,
  OwnedBook,
  OwnedEquip,
  OwnedHero,
  OwnedHorse,
  OwnedMagic,
  PlayerState,
} from '../types/game';

const STORAGE_KEY = 'my_hau_vuong_save_v251';

let uidSeq = Date.now();
function nextUid(prefix: string): string {
  uidSeq += 1;
  return `${prefix}_${uidSeq.toString(36)}`;
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_CHAT_MESSAGES: ChatMessage[] = [
  { id: 'c1', channel: 'world', sender: 'Đấu Chiến Thắng Phật', vip: 8, text: 'Ai lập tổ đội săn Boss Ngưu Ma Vương 20h không?', time: '12:01' },
  { id: 'c2', channel: 'world', sender: 'Nhị Lang Thần', vip: 6, text: 'Vừa chiêu mộ 10 lần ra ngay Tôn Ngộ Không 5 sao, đỏ quá!', time: '12:04' },
  { id: 'c3', channel: 'guild', sender: 'Bồ Đề Tổ Sư', vip: 9, text: 'Anh em Hoa Quả Sơn nhớ quyên góp Bang hôm nay để lên cấp 2 nhé!', time: '12:06' },
  { id: 'c4', channel: 'world', sender: 'Bạch Cốt Tinh', vip: 4, text: 'Lục Đạo tầng 15 có rương thưởng Vàng ngon lắm các đạo hữu.', time: '12:10' },
  { id: 'c5', channel: 'guild', sender: 'Na Tra Tam Thái Tử', vip: 5, text: 'Đã cống hiến đủ 5 lượt, lực chiến toàn Bang tăng mạnh rồi!', time: '12:14' },
];

function createEmptyState(): PlayerState {
  const initFrags: Record<number, number> = {};
  MAGICS.filter((m) => m.quality >= 3)
    .slice(0, 4)
    .forEach((m, idx) => {
      initFrags[m.id] = idx === 0 ? 2 : 1;
    });

  return {
    created: false,
    name: 'Mỹ Hầu Vương',
    starterIdx: 1,
    level: 1,
    exp: 0,
    vip: 1,
    silver: 50000,
    gold: 1888,
    merit: 500,
    stamina: 30,
    maxStamina: 30,
    spirit: 15,
    maxSpirit: 15,
    believers: 1200,
    templeLevel: 1,
    arenaRank: 288,
    arenaPoints: 120,
    heroes: [],
    formation: [null, null, null, null, null, null, null, null],
    equips: [],
    magics: [],
    horses: [],
    books: [],
    clearedLevels: {},
    clearedLiudao: {},
    claimedTasks: [],
    claimedLevelAwards: [],
    claimedCollectionAwards: [],
    checkinDays: 0,
    checkedInToday: false,
    prayedToday: 0,
    totalRecruits: 0,
    muted: false,
    magicFragments: initFrags,
    bagItems: {
      goldChest: 5,
      silverChest: 12,
      peach: 4,
      meritPill: 6,
      transferScroll: 3,
    },
    bossDamage: 0,
    bossAttemptsToday: 0,
    jubaopenLevel: 1,
    booksUnlocked: 1,
    liudao: {
      floor: 1,
      totalStars: 0,
      freeStars: 15,
      buffs: { atk: 0, def: 0, hp: 0, mag: 0 },
      claimedMilestones: [],
    },
    lastResetDate: todayStr(),
    lastRegenAt: Date.now(),
    sevenDayClaimed: [],
    spentGoldTotal: 0,
    claimedSpendMilestones: [],
    seclusionCount: 0,
    islandExploresToday: 0,
    tournamentWins: 0,
    eventExchanges: {},
    guild: {
      name: 'Hoa Quả Sơn Minh',
      level: 1,
      exp: 120,
      contribution: 350,
      donationsToday: 0,
    },
    longChauLv: 1,
    luyenDanLv: 1,
    amKhiLv: 1,
    chatMessages: DEFAULT_CHAT_MESSAGES,
    lanternPoints: 60,
    lanternClaimed: [],
    wildernessRunsToday: 0,
    wildernessPoints: 450,
    minhChuBetUsedToday: false,
    towerLevel: 1,
    towerCollectedToday: 0,
    claimedVipPacks: [],
    templeTasksDoneToday: 0,
  };
}

function loadSavedState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw);
    const base = createEmptyState();
    const form: (string | null)[] = Array.isArray(parsed.formation) ? [...parsed.formation] : [];
    while (form.length < 8) form.push(null);

    const today = todayStr();
    const needDailyReset = parsed.lastResetDate && parsed.lastResetDate !== today;

    // Offline stamina/spirit regen catchup
    const now = Date.now();
    const elapsedSec = Math.max(0, Math.floor((now - (parsed.lastRegenAt || now)) / 1000));
    const maxSta = parsed.maxStamina || 30;
    const maxSpi = parsed.maxSpirit || 15;
    const regenSta = Math.min(maxSta, (parsed.stamina ?? maxSta) + Math.floor(elapsedSec / 60));
    const regenSpi = Math.min(maxSpi, (parsed.spirit ?? maxSpi) + Math.floor(elapsedSec / 90));

    return {
      ...base,
      ...parsed,
      formation: form.slice(0, 8),
      books: Array.isArray(parsed.books) && parsed.books.length > 0
        ? parsed.books
        : [{ uid: nextUid('bk'), bookId: BOOKS[0]?.id || 1, level: 1 }],
      bagItems: { ...base.bagItems, ...(parsed.bagItems || {}) },
      magicFragments: { ...base.magicFragments, ...(parsed.magicFragments || {}) },
      liudao: {
        ...base.liudao,
        ...(parsed.liudao || {}),
        buffs: { ...base.liudao.buffs, ...(parsed.liudao?.buffs || {}) },
        claimedMilestones: Array.isArray(parsed.liudao?.claimedMilestones) ? parsed.liudao.claimedMilestones : [],
      },
      guild: {
        ...base.guild,
        ...(parsed.guild || {}),
        donationsToday: needDailyReset ? 0 : (parsed.guild?.donationsToday || 0),
      },
      longChauLv: typeof parsed.longChauLv === 'number' ? parsed.longChauLv : 1,
      luyenDanLv: typeof parsed.luyenDanLv === 'number' ? parsed.luyenDanLv : 1,
      amKhiLv: typeof parsed.amKhiLv === 'number' ? parsed.amKhiLv : 1,
      chatMessages: Array.isArray(parsed.chatMessages) && parsed.chatMessages.length > 0
        ? parsed.chatMessages
        : DEFAULT_CHAT_MESSAGES,
      lanternPoints: typeof parsed.lanternPoints === 'number' ? parsed.lanternPoints : 60,
      lanternClaimed: Array.isArray(parsed.lanternClaimed) ? parsed.lanternClaimed : [],
      wildernessRunsToday: needDailyReset ? 0 : (parsed.wildernessRunsToday || 0),
      wildernessPoints: typeof parsed.wildernessPoints === 'number' ? parsed.wildernessPoints : 450,
      minhChuBetUsedToday: needDailyReset ? false : Boolean(parsed.minhChuBetUsedToday),
      towerLevel: typeof parsed.towerLevel === 'number' ? parsed.towerLevel : 1,
      towerCollectedToday: needDailyReset ? 0 : (parsed.towerCollectedToday || 0),
      claimedVipPacks: Array.isArray(parsed.claimedVipPacks) ? parsed.claimedVipPacks : [],
      templeTasksDoneToday: needDailyReset ? 0 : (parsed.templeTasksDoneToday || 0),
      claimedLevelAwards: Array.isArray(parsed.claimedLevelAwards) ? parsed.claimedLevelAwards : [],
      claimedCollectionAwards: Array.isArray(parsed.claimedCollectionAwards) ? parsed.claimedCollectionAwards : [],
      sevenDayClaimed: Array.isArray(parsed.sevenDayClaimed) ? parsed.sevenDayClaimed : [],
      claimedSpendMilestones: Array.isArray(parsed.claimedSpendMilestones) ? parsed.claimedSpendMilestones : [],
      eventExchanges: parsed.eventExchanges || {},
      stamina: regenSta,
      spirit: regenSpi,
      checkedInToday: needDailyReset ? false : Boolean(parsed.checkedInToday),
      prayedToday: needDailyReset ? 0 : (parsed.prayedToday || 0),
      bossAttemptsToday: needDailyReset ? 0 : (parsed.bossAttemptsToday || 0),
      islandExploresToday: needDailyReset ? 0 : (parsed.islandExploresToday || 0),
      lastResetDate: today,
      lastRegenAt: now,
    };
  } catch {
    return createEmptyState();
  }
}

interface GameContextValue {
  state: PlayerState;
  screen: GameScreen;
  activeBattle: BattleConfig | null;
  toast: string | null;
  navigate: (s: GameScreen) => void;
  showToast: (msg: string) => void;
  createCharacter: (name: string, starterIdx: number) => void;
  toggleMute: () => void;
  startBattle: (cfg: BattleConfig) => void;
  finishBattle: (cfg: BattleConfig, win: boolean, stars: number) => void;
  deployHero: (slotIndex: number, heroUid: string | null) => void;
  levelUpHero: (heroUid: string) => void;
  evolveHero: (heroUid: string) => void;
  upgradeJinshen: (heroUid: string) => void;
  upgradeMifa: (heroUid: string) => void;
  combineHero: (targetId: number) => void;
  transferHero: (fromUid: string, toUid: string) => void;
  dismissHero: (heroUid: string) => void;
  equipGear: (
    heroUid: string,
    slot: 'weapon' | 'armor' | 'accessory' | 'magic' | 'horse' | 'book',
    itemUid: string | undefined
  ) => void;
  strengthenEquip: (equipUid: string, times?: number) => void;
  upgradeMagic: (magicUid: string) => void;
  trainHorse: (horseUid: string) => void;
  upgradeBook: (bookUid: string) => void;
  craftMagic: (magicId: number) => void;
  useBagItem: (item: keyof PlayerState['bagItems'], count?: number) => void;
  advanceLiudaoQuick: (starsEarned: number, coin: number, merit: number) => void;
  buyLiudaoBuff: (stat: keyof LiudaoBuffs, pct: number, cost: number) => boolean;
  redeemArenaReward: (points: number, rewardType: 'silver' | 'merit' | 'chest' | 'book') => void;
  claimLevelAward: (awardId: number, level: number, buddaId: number) => void;
  claimCollectionAward: (awardId: number, reqCount: number, goldReward: number) => void;
  spinJubaopen: () => void;
  studyBook: () => void;
  recruitHeroes: (tier: 'silver' | 'gold' | 'ten') => HeroDef[];
  buyShopBundle: (id: string) => void;
  claimTask: (taskId: number, exp: number, coin: number, dollar: number) => void;
  claimCheckin: () => void;
  prayTemple: () => void;
  claimSevenDay: (day: number) => void;
  trainSeclusion: (heroUid: string, mode?: 'trungtu' | 'luyenduong' | 'truyencong') => void;
  exploreIsland: (mode: 'mine' | 'raid', islandTier?: 1 | 2 | 3) => void;
  claimSpendMilestone: (milestoneGold: number) => void;
  exchangeEventItem: (id: string) => void;
  recordTournamentWin: () => void;
  donateGuild: (type: 'silver' | 'gold') => void;
  buyGuildShop: (id: 'merit' | 'chest' | 'peach') => void;
  upgradePowerSystem: (type: 'longChau' | 'luyenDan' | 'amKhi') => void;
  sendChat: (channel: 'world' | 'guild', text: string) => void;
  claimLiudaoMilestone: (floor: number) => void;
  contributeLantern: (type: 'silver' | 'gold') => void;
  claimLanternChest: (milestone: number) => void;
  betMinhChu: (championName: string) => void;
  runWilderness: (tier: 1 | 2 | 3) => void;
  buyWildernessShop: (item: 'chest' | 'scroll' | 'book' | 'magic' | 'hero5') => void;
  completeTempleTask: (taskId: number) => void;
  upgradeTower: () => void;
  collectTowerMerit: () => void;
  claimVipPack: (vipLevel: number) => void;
  rerollHorseGenius: (horseUid: string) => void;
  breakthroughGold: (heroUid: string) => void;
  grantEventReward: (opts: {
    gold?: number;
    silver?: number;
    merit?: number;
    stamina?: number;
    spirit?: number;
    goldChest?: number;
    message: string;
  }) => void;
  gmApply: (updater: (prev: PlayerState) => PlayerState, message: string) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlayerState>(loadSavedState);
  const [screen, setScreen] = useState<GameScreen>('login');
  const [activeBattle, setActiveBattle] = useState<BattleConfig | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    audioEngine.setMuted(state.muted);
  }, [state.muted]);

  // Real-time auto-regeneration of Thể Lực (+1/60s) & Nguyên Khí (+1/90s)
  useEffect(() => {
    if (!state.created) return;
    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      setState((prev) => {
        const addSta = prev.stamina < prev.maxStamina ? 1 : 0;
        const addSpi = ticks % 3 === 0 && prev.spirit < prev.maxSpirit ? 1 : 0;
        if (!addSta && !addSpi) return prev;
        return {
          ...prev,
          stamina: Math.min(prev.maxStamina, prev.stamina + addSta),
          spirit: Math.min(prev.maxSpirit, prev.spirit + addSpi),
          lastRegenAt: Date.now(),
        };
      });
    }, 60000);
    return () => clearInterval(timer);
  }, [state.created]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const navigate = useCallback((s: GameScreen) => {
    audioEngine.playSfx('click');
    if (s === 'battle') {
      audioEngine.playBgm('battle');
    } else if (s !== 'login' && s !== 'create' && s !== 'intro') {
      audioEngine.playBgm('default');
    }
    setScreen(s);
  }, []);

  const createCharacter = useCallback((name: string, starterIdx: number) => {
    const profile = STARTER_PROFILES[starterIdx] || STARTER_PROFILES[1];
    const cleanName = name.trim() || 'Mỹ Hầu Vương';

    const comp1 = RECRUITABLE_HEROES.find((h) => h.quality === 2) || RECRUITABLE_HEROES[2];
    const comp2 = RECRUITABLE_HEROES.find((h) => h.quality === 3 && h.id === 10026) || RECRUITABLE_HEROES.find((h) => h.quality === 3) || RECRUITABLE_HEROES[4];
    const comp3 = RECRUITABLE_HEROES.find((h) => h.quality === 3 && h.id === 10050) || RECRUITABLE_HEROES.find((h) => h.quality === 3 && h.id !== comp2.id) || RECRUITABLE_HEROES[6];

    const w1 = EQUIPS.find((e) => e.part === 1 && e.quality === 2) || EQUIPS[0];
    const a1 = EQUIPS.find((e) => e.part === 2 && e.quality === 2) || EQUIPS.find((e) => e.part === 2) || EQUIPS[1];
    const ac1 = EQUIPS.find((e) => e.part === 3 && e.quality === 2) || EQUIPS.find((e) => e.part === 3) || EQUIPS[2];
    const m1 = MAGICS.find((m) => m.quality === 2) || MAGICS[0];
    const h1 = HORSES.find((h) => h.quality === 2) || HORSES[0];
    const b1 = BOOKS.find((b) => b.quality >= 2) || BOOKS[0];
    const b2 = BOOKS[1] || BOOKS[0];

    const wUid = nextUid('eq');
    const aUid = nextUid('eq');
    const acUid = nextUid('eq');
    const mUid = nextUid('mg');
    const hUid = nextUid('hs');
    const bUid = nextUid('bk');

    const mainHero: OwnedHero = {
      uid: nextUid('hr'),
      heroId: profile.heroId,
      level: 5,
      evolve: 1,
      jinshenLv: 1,
      mifaLv: 1,
      weaponUid: wUid,
      armorUid: aUid,
      accessoryUid: acUid,
      magicUid: mUid,
      horseUid: hUid,
      bookUid: bUid,
    };
    const hero2: OwnedHero = { uid: nextUid('hr'), heroId: comp2.id, level: 4, evolve: 0, jinshenLv: 0, mifaLv: 0 };
    const hero3: OwnedHero = { uid: nextUid('hr'), heroId: comp3.id, level: 4, evolve: 0, jinshenLv: 0, mifaLv: 0 };
    const hero4: OwnedHero = { uid: nextUid('hr'), heroId: comp1.id, level: 3, evolve: 0, jinshenLv: 0, mifaLv: 0 };

    const equips: OwnedEquip[] = [
      { uid: wUid, equipId: w1.id, level: 5 },
      { uid: aUid, equipId: a1.id, level: 5 },
      { uid: acUid, equipId: ac1.id, level: 5 },
      { uid: nextUid('eq'), equipId: EQUIPS[0].id, level: 1 },
    ];
    const magics: OwnedMagic[] = [
      { uid: mUid, magicId: m1.id, level: 3 },
      { uid: nextUid('mg'), magicId: MAGICS[1]?.id || m1.id, level: 1 },
    ];
    const horses: OwnedHorse[] = [{ uid: hUid, horseId: h1.id, level: 3 }];
    const books: OwnedBook[] = [
      { uid: bUid, bookId: b1.id, level: 2 },
      { uid: nextUid('bk'), bookId: b2.id, level: 1 },
    ];

    setState({
      ...createEmptyState(),
      created: true,
      name: cleanName,
      starterIdx,
      level: 5,
      exp: 120,
      silver: 68000,
      gold: 2888,
      merit: 800,
      heroes: [mainHero, hero2, hero3, hero4],
      formation: [mainHero.uid, hero2.uid, hero3.uid, hero4.uid, null, null, null, null],
      equips,
      magics,
      horses,
      books,
    });
    audioEngine.playSfx('card');
    audioEngine.playBgm('default');
    setScreen('intro');
    showToast(`Chào mừng ${cleanName} bước vào Tây Du Ký!`);
  }, [showToast]);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const startBattle = useCallback((cfg: BattleConfig) => {
    setState((prev) => {
      if (cfg.mode === 'campaign' && prev.stamina < cfg.staminaCost) return prev;
      if ((cfg.mode === 'arena' || cfg.mode === 'duobao') && prev.spirit < cfg.staminaCost) return prev;
      return {
        ...prev,
        stamina: cfg.mode === 'campaign' ? Math.max(0, prev.stamina - cfg.staminaCost) : prev.stamina,
        spirit: cfg.mode === 'arena' || cfg.mode === 'duobao' ? Math.max(0, prev.spirit - cfg.staminaCost) : prev.spirit,
      };
    });
    setActiveBattle(cfg);
    audioEngine.playBgm('battle');
    setScreen('battle');
  }, []);

  const finishBattle = useCallback((cfg: BattleConfig, win: boolean, stars: number) => {
    if (win || cfg.mode === 'boss') {
      setState((prev) => {
        let level = prev.level;
        let exp = prev.exp + (win ? cfg.rewards.exp : Math.round(cfg.rewards.exp * 0.5));
        let stamina = prev.stamina;
        while (exp >= expForLevel(level)) {
          exp -= expForLevel(level);
          level += 1;
          stamina = Math.min(prev.maxStamina + 10, stamina + 10);
        }

        const clearedLevels = { ...prev.clearedLevels };
        if (win && cfg.mode === 'campaign' && cfg.levelId) {
          clearedLevels[cfg.levelId] = Math.max(clearedLevels[cfg.levelId] || 0, stars);
        }

        const clearedLiudao = { ...prev.clearedLiudao };
        let liudao = prev.liudao;
        if (win && cfg.mode === 'liudao') {
          if (cfg.liudaoId) clearedLiudao[cfg.liudaoId] = true;
          const earned = stars * 3;
          liudao = {
            ...prev.liudao,
            floor: prev.liudao.floor + 1,
            totalStars: prev.liudao.totalStars + earned,
            freeStars: prev.liudao.freeStars + earned,
          };
        }

        let arenaRank = prev.arenaRank;
        let arenaPoints = prev.arenaPoints;
        if (win && cfg.mode === 'arena' && cfg.arenaRankTarget) {
          arenaRank = Math.min(prev.arenaRank, cfg.arenaRankTarget);
          arenaPoints += 50;
        }

        const magicFragments = { ...prev.magicFragments };
        if (win && cfg.mode === 'duobao' && cfg.duobaoMagicId) {
          magicFragments[cfg.duobaoMagicId] = (magicFragments[cfg.duobaoMagicId] || 0) + 1;
        }

        let bossDamage = prev.bossDamage;
        let bossAttemptsToday = prev.bossAttemptsToday;
        if (cfg.mode === 'boss') {
          bossDamage += 28000 + prev.level * 4500;
          bossAttemptsToday += 1;
        }

        const equips = [...prev.equips];
        if (win && cfg.rewards.dropEquipId) {
          equips.push({ uid: nextUid('eq'), equipId: cfg.rewards.dropEquipId, level: 1 });
        }

        const magics = [...prev.magics];
        if (win && cfg.rewards.dropMagicId) {
          magics.push({ uid: nextUid('mg'), magicId: cfg.rewards.dropMagicId, level: 1 });
        }

        const bagItems = { ...prev.bagItems };
        if (win && Math.random() < 0.35) {
          bagItems.silverChest += 1;
        }

        const formationSet = new Set(prev.formation.filter(Boolean));
        const heroes = prev.heroes.map((h) =>
          win && formationSet.has(h.uid) && h.level < level + 2 && Math.random() < 0.45
            ? { ...h, level: h.level + 1 }
            : h
        );

        return {
          ...prev,
          level,
          exp,
          stamina,
          silver: prev.silver + cfg.rewards.coin,
          gold: prev.gold + (cfg.rewards.dollar || 0),
          merit: prev.merit + (cfg.rewards.merit || 0),
          clearedLevels,
          clearedLiudao,
          liudao,
          arenaRank,
          arenaPoints,
          magicFragments,
          bossDamage,
          bossAttemptsToday,
          bagItems,
          equips,
          magics,
          heroes,
        };
      });
    }
    audioEngine.playBgm('default');
    setActiveBattle(null);
    const backMap: Record<BattleConfig['mode'], GameScreen> = {
      campaign: 'campaign',
      liudao: 'liudao',
      arena: 'arena',
      duobao: 'duobao',
      boss: 'adventure',
    };
    setScreen(backMap[cfg.mode] || 'home');
  }, []);

  const deployHero = useCallback((slotIndex: number, heroUid: string | null) => {
    audioEngine.playSfx('click');
    setState((prev) => {
      const next = [...prev.formation];
      if (heroUid) {
        const existingIdx = next.indexOf(heroUid);
        if (existingIdx !== -1) next[existingIdx] = next[slotIndex];
      }
      next[slotIndex] = heroUid;
      return { ...prev, formation: next };
    });
  }, []);

  const levelUpHero = useCallback((heroUid: string) => {
    setState((prev) => {
      const target = prev.heroes.find((h) => h.uid === heroUid);
      if (!target) return prev;
      const cost = 800 + target.level * 450;
      if (prev.silver < cost) {
        showToast(`Không đủ Bạc (cần ${cost.toLocaleString()})`);
        return prev;
      }
      audioEngine.playSfx('upgrade');
      showToast(`Tăng cấp Tiên Hữu lên Lv.${target.level + 1}!`);
      return {
        ...prev,
        silver: prev.silver - cost,
        heroes: prev.heroes.map((h) => (h.uid === heroUid ? { ...h, level: h.level + 1 } : h)),
      };
    });
  }, [showToast]);

  const evolveHero = useCallback((heroUid: string) => {
    setState((prev) => {
      const target = prev.heroes.find((h) => h.uid === heroUid);
      if (!target) return prev;
      const meritCost = 200 + target.evolve * 250;
      if (prev.merit < meritCost) {
        showToast(`Không đủ Công Đức (cần ${meritCost})`);
        return prev;
      }
      const nextEvolve = target.evolve + 1;
      const curDef = HERO_MAP.get(target.heroId);
      const nextForm = nextEvolve % 3 === 0 ? getEvolvedHeroDef(target.heroId) : undefined;
      if (nextForm) {
        audioEngine.playSfx('card');
        showToast(`BIẾN THÂN THÀNH CÔNG! ${curDef?.name || 'Tiên Hữu'} đã hóa thân thành ${nextForm.name}!`);
      } else {
        audioEngine.playSfx('upgrade');
        showToast(`Hóa Thần thành công lên cấp ${nextEvolve}! (${nextEvolve % 3}/3 tiến độ biến thân)`);
      }
      return {
        ...prev,
        merit: prev.merit - meritCost,
        heroes: prev.heroes.map((h) =>
          h.uid === heroUid
            ? { ...h, evolve: nextEvolve, heroId: nextForm ? nextForm.id : h.heroId }
            : h
        ),
      };
    });
  }, [showToast]);

  const upgradeJinshen = useCallback((heroUid: string) => {
    setState((prev) => {
      const target = prev.heroes.find((h) => h.uid === heroUid);
      if (!target) return prev;
      const cur = target.jinshenLv || 0;
      const cost = 100 + cur * 60;
      if (prev.merit < cost) {
        showToast(`Không đủ Công Đức tu luyện Kim Thân (cần ${cost})`);
        return prev;
      }
      audioEngine.playSfx('upgrade');
      showToast(`Tu luyện Kim Thân tầng ${cur + 1}! (+85 Máu, +12 Thủ)`);
      return {
        ...prev,
        merit: prev.merit - cost,
        heroes: prev.heroes.map((h) => (h.uid === heroUid ? { ...h, jinshenLv: cur + 1 } : h)),
      };
    });
  }, [showToast]);

  const upgradeMifa = useCallback((heroUid: string) => {
    setState((prev) => {
      const target = prev.heroes.find((h) => h.uid === heroUid);
      if (!target) return prev;
      const cur = target.mifaLv || 0;
      const silverCost = 3500 + cur * 2200;
      const meritCost = 150 + cur * 100;
      if (prev.silver < silverCost || prev.merit < meritCost) {
        showToast(`Cần ${silverCost.toLocaleString()} Bạc & ${meritCost} Công Đức để lĩnh hội Mật Pháp!`);
        return prev;
      }
      audioEngine.playSfx('upgrade');
      showToast(`Mật Pháp đột phá tầng ${cur + 1}! (+5% toàn thuộc tính)`);
      return {
        ...prev,
        silver: prev.silver - silverCost,
        merit: prev.merit - meritCost,
        heroes: prev.heroes.map((h) => (h.uid === heroUid ? { ...h, mifaLv: cur + 1 } : h)),
      };
    });
  }, [showToast]);

  const combineHero = useCallback((targetId: number) => {
    const recipe = COMBINES.find((c) => c.targetId === targetId);
    const targetDef = HERO_MAP.get(targetId);
    if (!recipe || !targetDef) return;
    setState((prev) => {
      const meritCost = 400 + targetDef.quality * 200;
      if (prev.merit < meritCost) {
        showToast(`Cần ${meritCost} Công Đức để Hợp Thể ${targetDef.name}!`);
        return prev;
      }
      // Require owning at least 1 ingredient hero (or pay extra merit if forging via soul)
      const ownedIds = new Set(prev.heroes.map((h) => h.heroId));
      const matchedReq = recipe.reqs.find((rid) => ownedIds.has(rid));
      if (!matchedReq) {
        showToast('Cần sở hữu ít nhất 1 Tiên Hữu nguyên liệu để Hợp Thể!');
        return prev;
      }
      audioEngine.playSfx('card');
      showToast(`✨ Hợp Thể thành công nhận Tiên Hữu [${targetDef.name}]!`);
      return {
        ...prev,
        merit: prev.merit - meritCost,
        heroes: [
          ...prev.heroes,
          { uid: nextUid('hr'), heroId: targetId, level: Math.max(1, prev.level - 1), evolve: 0, jinshenLv: 0, mifaLv: 0 },
        ],
      };
    });
  }, [showToast]);

  const transferHero = useCallback((fromUid: string, toUid: string) => {
    if (fromUid === toUid) return;
    setState((prev) => {
      const src = prev.heroes.find((h) => h.uid === fromUid);
      const dst = prev.heroes.find((h) => h.uid === toUid);
      if (!src || !dst) return prev;
      if (prev.bagItems.transferScroll <= 0) {
        showToast('Hết Truyền Công Đan!');
        return prev;
      }
      const gainLv = Math.max(1, Math.floor(src.level * 0.8));
      audioEngine.playSfx('upgrade');
      showToast(`Truyền Công thành công! Tướng nhận +${gainLv} cấp!`);
      return {
        ...prev,
        bagItems: { ...prev.bagItems, transferScroll: prev.bagItems.transferScroll - 1 },
        heroes: prev.heroes.map((h) => {
          if (h.uid === toUid) return { ...h, level: h.level + gainLv };
          if (h.uid === fromUid) return { ...h, level: 1 };
          return h;
        }),
      };
    });
  }, [showToast]);

  const dismissHero = useCallback((heroUid: string) => {
    setState((prev) => {
      if (prev.formation.includes(heroUid)) {
        showToast('Không thể siêu độ Tiên Hữu đang ra trận!');
        return prev;
      }
      const target = prev.heroes.find((h) => h.uid === heroUid);
      if (!target) return prev;
      const def = HERO_MAP.get(target.heroId);
      if (def?.quality === 6) {
        showToast('Không thể siêu độ Nhân vật chính!');
        return prev;
      }
      const meritGain = 120 + (def?.quality || 1) * 90 + target.level * 15;
      audioEngine.playSfx('award');
      showToast(`Siêu độ ${def?.name || 'Tiên Hữu'} nhận +${meritGain} Công Đức!`);
      return {
        ...prev,
        merit: prev.merit + meritGain,
        heroes: prev.heroes.filter((h) => h.uid !== heroUid),
      };
    });
  }, [showToast]);

  const equipGear = useCallback(
    (heroUid: string, slot: 'weapon' | 'armor' | 'accessory' | 'magic' | 'horse' | 'book', itemUid: string | undefined) => {
      audioEngine.playSfx('click');
      const keyMap = {
        weapon: 'weaponUid',
        armor: 'armorUid',
        accessory: 'accessoryUid',
        magic: 'magicUid',
        horse: 'horseUid',
        book: 'bookUid',
      } as const;
      const key = keyMap[slot];
      setState((prev) => ({
        ...prev,
        heroes: prev.heroes.map((h) => {
          if (h.uid === heroUid) return { ...h, [key]: itemUid };
          if (itemUid && h[key] === itemUid) return { ...h, [key]: undefined };
          return h;
        }),
      }));
      showToast(itemUid ? 'Đã trang bị thành công!' : 'Đã tháo trang bị.');
    },
    [showToast]
  );

  const strengthenEquip = useCallback((equipUid: string, times = 1) => {
    setState((prev) => {
      const eq = prev.equips.find((e) => e.uid === equipUid);
      if (!eq) return prev;
      const def = EQUIP_MAP.get(eq.equipId);
      let silver = prev.silver;
      let lv = eq.level;
      let upgraded = 0;
      for (let i = 0; i < times; i++) {
        const cost = Math.max(500, (def?.cost || 500) + lv * 350);
        if (silver < cost) break;
        silver -= cost;
        lv += 1;
        upgraded += 1;
      }
      if (upgraded === 0) {
        showToast('Không đủ Bạc để cường hóa!');
        return prev;
      }
      audioEngine.playSfx('upgrade');
      showToast(`Cường hóa ${def?.name || 'Trang bị'} +${upgraded} (lên +${lv})!`);
      return {
        ...prev,
        silver,
        equips: prev.equips.map((e) => (e.uid === equipUid ? { ...e, level: lv } : e)),
      };
    });
  }, [showToast]);

  const upgradeMagic = useCallback((magicUid: string) => {
    setState((prev) => {
      const mg = prev.magics.find((m) => m.uid === magicUid);
      if (!mg) return prev;
      const cost = 150 + mg.level * 120;
      if (prev.merit < cost) {
        showToast(`Không đủ Công Đức (cần ${cost})`);
        return prev;
      }
      const def = MAGIC_MAP.get(mg.magicId);
      audioEngine.playSfx('upgrade');
      showToast(`Tế luyện ${def?.name || 'Pháp Bảo'} lên Lv.${mg.level + 1}!`);
      return {
        ...prev,
        merit: prev.merit - cost,
        magics: prev.magics.map((m) => (m.uid === magicUid ? { ...m, level: m.level + 1 } : m)),
      };
    });
  }, [showToast]);

  const trainHorse = useCallback((horseUid: string) => {
    setState((prev) => {
      const hs = prev.horses.find((h) => h.uid === horseUid);
      if (!hs) return prev;
      const cost = 1200 + hs.level * 600;
      if (prev.silver < cost) {
        showToast(`Không đủ Bạc (cần ${cost.toLocaleString()})`);
        return prev;
      }
      const def = HORSE_MAP.get(hs.horseId);
      audioEngine.playSfx('upgrade');
      showToast(`Huấn luyện ${def?.name || 'Tọa Kỵ'} lên Lv.${hs.level + 1}!`);
      return {
        ...prev,
        silver: prev.silver - cost,
        horses: prev.horses.map((h) => (h.uid === horseUid ? { ...h, level: h.level + 1 } : h)),
      };
    });
  }, [showToast]);

  const upgradeBook = useCallback((bookUid: string) => {
    setState((prev) => {
      const bk = prev.books.find((b) => b.uid === bookUid);
      if (!bk) return prev;
      const cost = 180 + bk.level * 140;
      if (prev.merit < cost) {
        showToast(`Không đủ Công Đức (cần ${cost})`);
        return prev;
      }
      const def = BOOK_MAP.get(bk.bookId);
      audioEngine.playSfx('upgrade');
      showToast(`Nâng cấp Thiên Thư [${def?.name}] lên Lv.${bk.level + 1}!`);
      return {
        ...prev,
        merit: prev.merit - cost,
        books: prev.books.map((b) => (b.uid === bookUid ? { ...b, level: b.level + 1 } : b)),
      };
    });
  }, [showToast]);

  const craftMagic = useCallback((magicId: number) => {
    setState((prev) => {
      const def = MAGIC_MAP.get(magicId);
      if (!def) return prev;
      const need = 4;
      const cur = prev.magicFragments[magicId] || 0;
      if (cur < need) {
        showToast(`Cần đủ ${need} mảnh để ghép ${def.name} (hiện có ${cur}/${need})`);
        return prev;
      }
      audioEngine.playSfx('card');
      showToast(`✨ Ghép thành công Pháp Bảo [${def.name}]!`);
      return {
        ...prev,
        magicFragments: { ...prev.magicFragments, [magicId]: cur - need },
        magics: [...prev.magics, { uid: nextUid('mg'), magicId, level: 1 }],
      };
    });
  }, [showToast]);

  const useBagItem = useCallback((item: keyof PlayerState['bagItems'], count = 1) => {
    setState((prev) => {
      const have = prev.bagItems[item] || 0;
      const useN = Math.min(have, count);
      if (useN <= 0) {
        showToast('Không còn vật phẩm này trong Hành Trang!');
        return prev;
      }
      const nextBag = { ...prev.bagItems, [item]: have - useN };

      if (item === 'peach') {
        audioEngine.playSfx('award');
        showToast(`Ăn ${useN} Bàn Đào: +${useN * 15} Thể lực!`);
        return { ...prev, bagItems: nextBag, stamina: prev.stamina + useN * 15 };
      }
      if (item === 'meritPill') {
        audioEngine.playSfx('award');
        showToast(`Dùng ${useN} Công Đức Đan: +${useN * 250} Công Đức!`);
        return { ...prev, bagItems: nextBag, merit: prev.merit + useN * 250 };
      }
      if (item === 'silverChest') {
        const silverGain = useN * 8000;
        const meritGain = useN * 60;
        audioEngine.playSfx('award');
        showToast(`Mở ${useN} Rương Bạc: +${silverGain.toLocaleString()} Bạc, +${meritGain} Công Đức!`);
        return { ...prev, bagItems: nextBag, silver: prev.silver + silverGain, merit: prev.merit + meritGain };
      }
      if (item === 'goldChest') {
        const pool = EQUIPS.filter((e) => e.quality >= 3);
        const newEquips: OwnedEquip[] = [];
        for (let i = 0; i < useN; i++) {
          const pick = pool[Math.floor(Math.random() * pool.length)] || EQUIPS[0];
          newEquips.push({ uid: nextUid('eq'), equipId: pick.id, level: 1 });
        }
        const goldBonus = useN * 40;
        audioEngine.playSfx('card');
        showToast(`Mở ${useN} Rương Vàng: nhận ${useN} Trang bị Giáp & +${goldBonus} Vàng!`);
        return {
          ...prev,
          bagItems: nextBag,
          gold: prev.gold + goldBonus,
          equips: [...prev.equips, ...newEquips],
        };
      }
      return prev;
    });
  }, [showToast]);

  const advanceLiudaoQuick = useCallback((starsEarned: number, coin: number, merit: number) => {
    audioEngine.playSfx('win');
    setState((prev) => ({
      ...prev,
      silver: prev.silver + coin,
      merit: prev.merit + merit,
      liudao: {
        ...prev.liudao,
        floor: prev.liudao.floor + 1,
        totalStars: prev.liudao.totalStars + starsEarned,
        freeStars: prev.liudao.freeStars + starsEarned,
      },
    }));
  }, []);

  const buyLiudaoBuff = useCallback((stat: keyof LiudaoBuffs, pct: number, cost: number): boolean => {
    if (state.liudao.freeStars < cost) {
      showToast(`Cần ${cost} ★ (hiện dư ${state.liudao.freeStars} ★)`);
      return false;
    }
    audioEngine.playSfx('upgrade');
    setState((prev) => ({
      ...prev,
      liudao: {
        ...prev.liudao,
        freeStars: prev.liudao.freeStars - cost,
        buffs: {
          ...prev.liudao.buffs,
          [stat]: prev.liudao.buffs[stat] + pct,
        },
      },
    }));
    showToast(`Đã cộng +${pct}% thuộc tính Lục Đạo (có hiệu lực thật trong trận)!`);
    return true;
  }, [state.liudao.freeStars, showToast]);

  const redeemArenaReward = useCallback((points: number, rewardType: 'silver' | 'merit' | 'chest' | 'book') => {
    setState((prev) => {
      if (prev.arenaPoints < points) {
        showToast(`Không đủ điểm Đấu Trường (cần ${points})`);
        return prev;
      }
      audioEngine.playSfx('award');
      if (rewardType === 'silver') {
        showToast('Đổi thành công +30.000 Bạc!');
        return { ...prev, arenaPoints: prev.arenaPoints - points, silver: prev.silver + 30000 };
      }
      if (rewardType === 'merit') {
        showToast('Đổi thành công +400 Công Đức!');
        return { ...prev, arenaPoints: prev.arenaPoints - points, merit: prev.merit + 400 };
      }
      if (rewardType === 'chest') {
        showToast('Đổi thành công +2 Rương Vàng!');
        return {
          ...prev,
          arenaPoints: prev.arenaPoints - points,
          bagItems: { ...prev.bagItems, goldChest: prev.bagItems.goldChest + 2 },
        };
      }
      const pool = BOOKS.filter((b) => b.quality >= 2);
      const pick = pool[Math.floor(Math.random() * pool.length)] || BOOKS[0];
      showToast(`Đổi thành công Thiên Thư [${pick.name}]!`);
      return {
        ...prev,
        arenaPoints: prev.arenaPoints - points,
        books: [...prev.books, { uid: nextUid('bk'), bookId: pick.id, level: 1 }],
      };
    });
  }, [showToast]);

  const claimLevelAward = useCallback((awardId: number, reqLevel: number, buddaId: number) => {
    setState((prev) => {
      if (prev.claimedLevelAwards.includes(awardId) || prev.level < reqLevel) return prev;
      audioEngine.playSfx('card');
      const heroDef = HERO_MAP.get(buddaId);
      const nextHeroes = heroDef
        ? [...prev.heroes, { uid: nextUid('hr'), heroId: buddaId, level: Math.max(1, prev.level - 2), evolve: 0 }]
        : prev.heroes;
      showToast(`Nhận quà mốc Lv.${reqLevel}: +200 Vàng${heroDef ? ` & Tiên Hữu [${heroDef.name}]` : ''}!`);
      return {
        ...prev,
        gold: prev.gold + 200,
        vip: Math.min(12, prev.vip + 1),
        heroes: nextHeroes,
        claimedLevelAwards: [...prev.claimedLevelAwards, awardId],
      };
    });
  }, [showToast]);

  const claimCollectionAward = useCallback((awardId: number, reqCount: number, goldReward: number) => {
    setState((prev) => {
      const uniqueCount = new Set(prev.heroes.map((h) => h.heroId)).size;
      if (prev.claimedCollectionAwards.includes(awardId) || uniqueCount < reqCount) return prev;
      audioEngine.playSfx('award');
      showToast(`Thưởng Đồ Giám (${reqCount} tướng): +${goldReward} Vàng & +300 Công Đức!`);
      return {
        ...prev,
        gold: prev.gold + goldReward,
        merit: prev.merit + 300,
        claimedCollectionAwards: [...prev.claimedCollectionAwards, awardId],
      };
    });
  }, [showToast]);

  const spinJubaopen = useCallback(() => {
    setState((prev) => {
      if (prev.jubaopenLevel >= 8) {
        showToast('Bạn đã khai mở tối đa 8/8 tầng Tụ Bảo Bồn!');
        return prev;
      }
      const cost = 100 + prev.jubaopenLevel * 80;
      if (prev.gold < cost) {
        showToast(`Không đủ Vàng (cần ${cost})`);
        return prev;
      }
      const rewardGold = Math.round(cost * (1.25 + Math.random() * 0.45));
      const rewardSilver = 20000 + prev.jubaopenLevel * 8000;
      audioEngine.playSfx('award');
      showToast(`Tụ Bảo Bồn Tầng ${prev.jubaopenLevel + 1}/8 phát tài! Nhận +${rewardGold} Vàng & +${rewardSilver.toLocaleString()} Bạc!`);
      return {
        ...prev,
        gold: prev.gold - cost + rewardGold,
        silver: prev.silver + rewardSilver,
        jubaopenLevel: prev.jubaopenLevel + 1,
      };
    });
  }, [showToast]);

  const studyBook = useCallback(() => {
    setState((prev) => {
      const cost = 300 + prev.booksUnlocked * 180;
      if (prev.merit < cost) {
        showToast(`Cần ${cost} Công Đức để đổi Thiên Thư mới!`);
        return prev;
      }
      const pool = BOOKS.filter((b) => b.quality >= 1);
      const pick = pool[Math.floor(Math.random() * pool.length)] || BOOKS[0];
      audioEngine.playSfx('card');
      showToast(`Đổi thành công Thiên Thư [${pick.name}]! Hãy lắp vào Tiên Trận!`);
      return {
        ...prev,
        merit: prev.merit - cost,
        booksUnlocked: prev.booksUnlocked + 1,
        books: [...prev.books, { uid: nextUid('bk'), bookId: pick.id, level: 1 }],
      };
    });
  }, [showToast]);

  const recruitHeroes = useCallback((tier: 'silver' | 'gold' | 'ten'): HeroDef[] => {
    const count = tier === 'ten' ? 10 : 1;
    const costSilver = tier === 'silver' ? 5000 : 0;
    const costGold = tier === 'gold' ? 280 : tier === 'ten' ? 2480 : 0;

    if (state.silver < costSilver) { showToast('Không đủ Bạc để chiêu mộ!'); return []; }
    if (state.gold < costGold) { showToast('Không đủ Vàng (KNB) để chiêu mộ!'); return []; }

    const pulled: HeroDef[] = [];
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      let minQ = 0;
      let maxQ = 2;
      if (tier === 'silver') {
        if (r > 0.85) { minQ = 2; maxQ = 3; }
        else { minQ = 0; maxQ = 2; }
      } else {
        if ((tier === 'ten' && i === count - 1) || r > 0.82) { minQ = 4; maxQ = 5; }
        else if (r > 0.35) { minQ = 3; maxQ = 4; }
        else { minQ = 2; maxQ = 3; }
      }
      const pool = RECRUITABLE_HEROES.filter((h) => h.quality >= minQ && h.quality <= maxQ);
      const pick = pool[Math.floor(Math.random() * pool.length)] || RECRUITABLE_HEROES[0];
      pulled.push(pick);
    }

    audioEngine.playSfx('card');
    setState((prev) => ({
      ...prev,
      silver: prev.silver - costSilver,
      gold: prev.gold - costGold,
      totalRecruits: prev.totalRecruits + count,
      heroes: [
        ...prev.heroes,
        ...pulled.map((p) => ({
          uid: nextUid('hr'),
          heroId: p.id,
          level: Math.max(1, prev.level - 2),
          evolve: 0,
          jinshenLv: 0,
          mifaLv: 0,
        })),
      ],
    }));
    return pulled;
  }, [state.silver, state.gold, showToast]);

  const buyShopBundle = useCallback((id: string) => {
    setState((prev) => {
      if (id === 'stamina') {
        if (prev.gold < 50) { showToast('Không đủ Vàng!'); return prev; }
        audioEngine.playSfx('award');
        showToast('Đã mua Bàn Đào Thể Lực (+20 Thể lực)!');
        return { ...prev, gold: prev.gold - 50, stamina: prev.stamina + 20 };
      }
      if (id === 'spirit') {
        if (prev.gold < 50) { showToast('Không đủ Vàng!'); return prev; }
        audioEngine.playSfx('award');
        showToast('Đã mua Nguyên Khí Đan (+15 Nguyên khí)!');
        return { ...prev, gold: prev.gold - 50, spirit: prev.spirit + 15 };
      }
      if (id === 'silver_bag') {
        if (prev.gold < 100) { showToast('Không đủ Vàng!'); return prev; }
        audioEngine.playSfx('award');
        showToast('Đã đổi 50.000 Bạc!');
        return { ...prev, gold: prev.gold - 100, silver: prev.silver + 50000 };
      }
      if (id === 'equip_chest') {
        if (prev.gold < 200) { showToast('Không đủ Vàng!'); return prev; }
        const pool = EQUIPS.filter((e) => e.quality >= 3);
        const pick = pool[Math.floor(Math.random() * pool.length)] || EQUIPS[0];
        audioEngine.playSfx('card');
        showToast(`Mở Lễ Bao nhận được [${pick.name}]!`);
        return { ...prev, gold: prev.gold - 200, equips: [...prev.equips, { uid: nextUid('eq'), equipId: pick.id, level: 1 }] };
      }
      if (id === 'magic_chest') {
        if (prev.gold < 220) { showToast('Không đủ Vàng!'); return prev; }
        const pool = MAGICS.filter((m) => m.quality >= 3);
        const pick = pool[Math.floor(Math.random() * pool.length)] || MAGICS[0];
        audioEngine.playSfx('card');
        showToast(`Mở Lễ Bao nhận được [${pick.name}]!`);
        return { ...prev, gold: prev.gold - 220, magics: [...prev.magics, { uid: nextUid('mg'), magicId: pick.id, level: 1 }] };
      }
      if (id === 'horse_chest') {
        if (prev.gold < 260) { showToast('Không đủ Vàng!'); return prev; }
        const pool = HORSES.filter((h) => h.quality >= 3);
        const pick = pool[Math.floor(Math.random() * pool.length)] || HORSES[0];
        audioEngine.playSfx('card');
        showToast(`Chiêu dụ Thần Thú nhận được [${pick.name}]!`);
        return { ...prev, gold: prev.gold - 260, horses: [...prev.horses, { uid: nextUid('hs'), horseId: pick.id, level: 1 }] };
      }
      return prev;
    });
  }, [showToast]);

  const claimTask = useCallback((taskId: number, exp: number, coin: number, dollar: number) => {
    setState((prev) => {
      if (prev.claimedTasks.includes(taskId)) return prev;
      audioEngine.playSfx('award');
      showToast(`Nhận thưởng nhiệm vụ: +${coin.toLocaleString()} Bạc, +${dollar} Vàng!`);
      return {
        ...prev,
        exp: prev.exp + exp,
        silver: prev.silver + coin,
        gold: prev.gold + dollar,
        claimedTasks: [...prev.claimedTasks, taskId],
      };
    });
  }, [showToast]);

  const claimCheckin = useCallback(() => {
    setState((prev) => {
      if (prev.checkedInToday) { showToast('Hôm nay bạn đã ăn Bàn Đào rồi!'); return prev; }
      audioEngine.playSfx('award');
      showToast('Ăn Bàn Đào thành công: +20.000 Bạc, +300 Vàng, +15 Thể lực!');
      return {
        ...prev,
        checkinDays: prev.checkinDays + 1,
        checkedInToday: true,
        silver: prev.silver + 20000,
        gold: prev.gold + 300,
        stamina: prev.stamina + 15,
      };
    });
  }, [showToast]);

  const prayTemple = useCallback(() => {
    setState((prev) => {
      if (prev.prayedToday >= 3) { showToast('Đã hết lượt bái lạy Phật Tổ hôm nay (3/3)!'); return prev; }
      const nextBelievers = prev.believers + 600;
      const nextTempleLv = Math.min(30, 1 + Math.floor(nextBelievers / 1500));
      audioEngine.playSfx('award');
      showToast(`Bái Phật thành công! +600 Tín đồ, +12.000 Bạc, +150 Công Đức!`);
      return {
        ...prev,
        prayedToday: prev.prayedToday + 1,
        believers: nextBelievers,
        templeLevel: nextTempleLv,
        silver: prev.silver + 12000,
        merit: prev.merit + 150,
      };
    });
  }, [showToast]);

  const claimSevenDay = useCallback((day: number) => {
    setState((prev) => {
      if (prev.sevenDayClaimed.includes(day)) {
        showToast(`Bạn đã nhận quà Ngày ${day} rồi!`);
        return prev;
      }
      audioEngine.playSfx('card');
      const nextClaimed = [...prev.sevenDayClaimed, day];
      if (day === 1) {
        showToast('Quà Ngày 1: +500 Vàng, +50.000 Bạc, +3 Rương Vàng!');
        return { ...prev, gold: prev.gold + 500, silver: prev.silver + 50000, bagItems: { ...prev.bagItems, goldChest: prev.bagItems.goldChest + 3 }, sevenDayClaimed: nextClaimed };
      }
      if (day === 2) {
        const w = EQUIPS.find((e) => e.part === 1 && e.quality >= 3) || EQUIPS[0];
        showToast(`Quà Ngày 2: Nhận Vũ Khí Giáp [${w.name}] & +300 Vàng!`);
        return { ...prev, gold: prev.gold + 300, equips: [...prev.equips, { uid: nextUid('eq'), equipId: w.id, level: 5 }], sevenDayClaimed: nextClaimed };
      }
      if (day === 3) {
        showToast('Quà Ngày 3: +1.000 Công Đức, +5 Bàn Đào Tiên!');
        return { ...prev, merit: prev.merit + 1000, bagItems: { ...prev.bagItems, peach: prev.bagItems.peach + 5 }, sevenDayClaimed: nextClaimed };
      }
      if (day === 4) {
        const m = MAGICS.find((x) => x.quality >= 3) || MAGICS[0];
        showToast(`Quà Ngày 4: Nhận Pháp Bảo Giáp [${m.name}] & +400 Vàng!`);
        return { ...prev, gold: prev.gold + 400, magics: [...prev.magics, { uid: nextUid('mg'), magicId: m.id, level: 3 }], sevenDayClaimed: nextClaimed };
      }
      if (day === 5) {
        const h = HORSES.find((x) => x.quality >= 3) || HORSES[0];
        showToast(`Quà Ngày 5: Nhận Thần Thú [${h.name}] & +500 Vàng!`);
        return { ...prev, gold: prev.gold + 500, horses: [...prev.horses, { uid: nextUid('hs'), horseId: h.id, level: 3 }], sevenDayClaimed: nextClaimed };
      }
      if (day === 6) {
        const b = BOOKS.find((x) => x.quality >= 3) || BOOKS[0];
        showToast(`Quà Ngày 6: Nhận Thiên Thư Giáp [${b.name}] & +800 Vàng!`);
        return { ...prev, gold: prev.gold + 800, books: [...prev.books, { uid: nextUid('bk'), bookId: b.id, level: 3 }], sevenDayClaimed: nextClaimed };
      }
      // Day 7: Đấu Chiến Thắng Phật (Tôn Ngộ Không Thần)!
      const wukong = HERO_MAP.get(10097) || RECRUITABLE_HEROES.find((x) => x.quality === 5) || RECRUITABLE_HEROES[0];
      showToast(`🎉 Quà Ngày 7: Nhận Thần Tướng [${wukong.name}] & +1.500 Vàng!`);
      return {
        ...prev,
        gold: prev.gold + 1500,
        heroes: [...prev.heroes, { uid: nextUid('hr'), heroId: wukong.id, level: Math.max(5, prev.level), evolve: 1, jinshenLv: 2, mifaLv: 1 }],
        sevenDayClaimed: nextClaimed,
      };
    });
  }, [showToast]);

  const trainSeclusion = useCallback((heroUid: string, mode: 'trungtu' | 'luyenduong' | 'truyencong' = 'truyencong') => {
    setState((prev) => {
      const target = prev.heroes.find((h) => h.uid === heroUid);
      if (!target) return prev;

      if (mode === 'trungtu') {
        if (prev.silver < 20000) {
          showToast('Cần 20.000 Bạc để Trùng Tụ trên Giường Hàn Ngọc!');
          return prev;
        }
        audioEngine.playSfx('upgrade');
        showToast('❄️ Trùng Tụ thành công! Tướng tăng +1 Cấp!');
        return {
          ...prev,
          silver: prev.silver - 20000,
          seclusionCount: prev.seclusionCount + 1,
          heroes: prev.heroes.map((h) => (h.uid === heroUid ? { ...h, level: h.level + 1 } : h)),
        };
      }

      if (mode === 'luyenduong') {
        if (prev.merit < 220) {
          showToast('Cần 220 Công Đức để Luyện Dương trên Giường Hàn Ngọc!');
          return prev;
        }
        audioEngine.playSfx('upgrade');
        showToast('🔥 Luyện Dương thành công! Tướng tăng +1 Kim Thân & +1 Mật Pháp!');
        return {
          ...prev,
          merit: prev.merit - 220,
          seclusionCount: prev.seclusionCount + 1,
          heroes: prev.heroes.map((h) =>
            h.uid === heroUid
              ? { ...h, jinshenLv: (h.jinshenLv || 0) + 1, mifaLv: (h.mifaLv || 0) + 1 }
              : h
          ),
        };
      }

      const costGold = 80;
      if (prev.gold < costGold) {
        showToast('Không đủ 80 Vàng để Truyền Công Đột Phá trên Giường Hàn Ngọc!');
        return prev;
      }
      audioEngine.playSfx('upgrade');
      showToast('✨ Truyền Công Đại Đột Phá! +2 Cấp, +1 Kim Thân & +1 Tiến Hóa!');
      return {
        ...prev,
        gold: prev.gold - costGold,
        spentGoldTotal: prev.spentGoldTotal + costGold,
        seclusionCount: prev.seclusionCount + 1,
        heroes: prev.heroes.map((h) =>
          h.uid === heroUid
            ? {
                ...h,
                level: h.level + 2,
                jinshenLv: (h.jinshenLv || 0) + 1,
                evolve: Math.min(10, h.evolve + 1),
              }
            : h
        ),
      };
    });
  }, [showToast]);

  const exploreIsland = useCallback((mode: 'mine' | 'raid', islandTier: 1 | 2 | 3 = 1) => {
    setState((prev) => {
      if (prev.islandExploresToday >= 5) {
        showToast('Đã hết 5 lượt Long Cung Tầm Bảo hôm nay!');
        return prev;
      }
      const mult = islandTier === 3 ? 2.2 : islandTier === 2 ? 1.5 : 1;
      const tierName = islandTier === 3 ? 'Long Vương Bảo Khố' : islandTier === 2 ? 'Long Cung Ngoại Vi' : 'Đảo San Hô';
      audioEngine.playSfx('award');
      if (mode === 'mine') {
        const silverGain = Math.round((32000 + prev.level * 2400) * mult);
        const goldGain = Math.round(55 * mult);
        showToast(`⚓ Khai thác [${tierName}]: +${silverGain.toLocaleString()} Bạc & +${goldGain} Vàng!`);
        return {
          ...prev,
          silver: prev.silver + silverGain,
          gold: prev.gold + goldGain,
          islandExploresToday: prev.islandExploresToday + 1,
        };
      }
      const meritGain = Math.round(280 * mult);
      const chests = islandTier === 3 ? 2 : 1;
      showToast(`🏴‍☠️ Cướp tàu [${tierName}]: +${meritGain} Công Đức & +${chests} Rương Vàng!`);
      return {
        ...prev,
        merit: prev.merit + meritGain,
        bagItems: { ...prev.bagItems, goldChest: prev.bagItems.goldChest + chests },
        islandExploresToday: prev.islandExploresToday + 1,
      };
    });
  }, [showToast]);

  const claimSpendMilestone = useCallback((milestoneGold: number) => {
    setState((prev) => {
      if (prev.claimedSpendMilestones.includes(milestoneGold)) return prev;
      if (prev.spentGoldTotal < milestoneGold) {
        showToast(`Cần tích tiêu đủ ${milestoneGold.toLocaleString()} Vàng!`);
        return prev;
      }
      audioEngine.playSfx('card');
      const bonusMerit = Math.round(milestoneGold * 0.6);
      const bonusChests = milestoneGold >= 2000 ? 5 : 2;
      showToast(`Nhận quà Tích Tiêu ${milestoneGold.toLocaleString()} Vàng: +${bonusMerit} Công Đức & +${bonusChests} Rương Vàng!`);
      return {
        ...prev,
        merit: prev.merit + bonusMerit,
        bagItems: { ...prev.bagItems, goldChest: prev.bagItems.goldChest + bonusChests },
        claimedSpendMilestones: [...prev.claimedSpendMilestones, milestoneGold],
      };
    });
  }, [showToast]);

  const exchangeEventItem = useCallback((id: string) => {
    setState((prev) => {
      const used = prev.eventExchanges[id] || 0;
      if (used >= 5) {
        showToast('Đã đạt giới hạn đổi sự kiện (5/5)!');
        return prev;
      }
      if (id === 'silver_to_merit') {
        if (prev.silver < 20000) { showToast('Cần 20.000 Bạc!'); return prev; }
        audioEngine.playSfx('award');
        showToast('Đổi thành công +500 Công Đức!');
        return { ...prev, silver: prev.silver - 20000, merit: prev.merit + 500, eventExchanges: { ...prev.eventExchanges, [id]: used + 1 } };
      }
      if (id === 'gold_to_scroll') {
        if (prev.gold < 120) { showToast('Cần 120 Vàng!'); return prev; }
        audioEngine.playSfx('award');
        showToast('Đổi thành công +3 Truyền Công Đan & +3 Rương Vàng!');
        return {
          ...prev,
          gold: prev.gold - 120,
          spentGoldTotal: prev.spentGoldTotal + 120,
          bagItems: { ...prev.bagItems, transferScroll: prev.bagItems.transferScroll + 3, goldChest: prev.bagItems.goldChest + 3 },
          eventExchanges: { ...prev.eventExchanges, [id]: used + 1 },
        };
      }
      if (id === 'merit_to_god') {
        if (prev.merit < 1500) { showToast('Cần 1.500 Công Đức!'); return prev; }
        const gods = RECRUITABLE_HEROES.filter((h) => h.quality === 5);
        const pick = gods[Math.floor(Math.random() * gods.length)] || RECRUITABLE_HEROES[0];
        audioEngine.playSfx('card');
        showToast(`✨ Đổi thành công Thần Tướng [${pick.name}]!`);
        return {
          ...prev,
          merit: prev.merit - 1500,
          heroes: [...prev.heroes, { uid: nextUid('hr'), heroId: pick.id, level: Math.max(5, prev.level), evolve: 0, jinshenLv: 0, mifaLv: 0 }],
          eventExchanges: { ...prev.eventExchanges, [id]: used + 1 },
        };
      }
      return prev;
    });
  }, [showToast]);

  const recordTournamentWin = useCallback(() => {
    setState((prev) => {
      const nextWins = prev.tournamentWins + 1;
      audioEngine.playSfx('win');
      const bonusGold = nextWins % 3 === 0 ? 500 : 120;
      showToast(
        nextWins % 3 === 0
          ? `🏆 ĐĂNG QUANG ĐẠI HỘI TAM GIỚI! Nhận +500 Vàng & +400 Công Đức!`
          : `Thắng trận Đại Hội Tam Giới (${nextWins} trận)! +120 Vàng!`
      );
      return {
        ...prev,
        tournamentWins: nextWins,
        gold: prev.gold + bonusGold,
        merit: prev.merit + (nextWins % 3 === 0 ? 400 : 100),
      };
    });
  }, [showToast]);

  const donateGuild = useCallback((type: 'silver' | 'gold') => {
    setState((prev) => {
      if (prev.guild.donationsToday >= 10) {
        showToast('Hôm nay đã quyên góp đủ 10/10 lượt!');
        return prev;
      }
      const isGold = type === 'gold';
      if (isGold) {
        if (prev.gold < 80) { showToast('Cần 80 Vàng để quyên góp Bang!'); return prev; }
      } else {
        if (prev.silver < 10000) { showToast('Cần 10.000 Bạc để quyên góp Bang!'); return prev; }
      }
      const addExp = isGold ? 160 : 50;
      const addContrib = isGold ? 250 : 80;
      let newLv = prev.guild.level;
      let newExp = prev.guild.exp + addExp;
      const needExp = newLv * 300;
      if (newExp >= needExp) {
        newExp -= needExp;
        newLv += 1;
      }
      audioEngine.playSfx(newLv > prev.guild.level ? 'upgrade' : 'award');
      showToast(
        newLv > prev.guild.level
          ? `🎉 Bang Hội thăng Cấp ${newLv}! Toàn đội tăng vĩnh viễn Công/Thủ/Máu/Pháp!`
          : `Quyên góp thành công! +${addContrib} Cống Hiến, +${addExp} EXP Bang.`
      );
      return {
        ...prev,
        silver: isGold ? prev.silver : prev.silver - 10000,
        gold: isGold ? prev.gold - 80 : prev.gold,
        spentGoldTotal: isGold ? prev.spentGoldTotal + 80 : prev.spentGoldTotal,
        guild: {
          ...prev.guild,
          level: newLv,
          exp: newExp,
          contribution: prev.guild.contribution + addContrib,
          donationsToday: prev.guild.donationsToday + 1,
        },
      };
    });
  }, [showToast]);

  const buyGuildShop = useCallback((id: 'merit' | 'chest' | 'peach') => {
    setState((prev) => {
      const costs = { merit: 120, chest: 200, peach: 150 };
      const cost = costs[id];
      if (prev.guild.contribution < cost) {
        showToast(`Cần ${cost} Cống Hiến Bang!`);
        return prev;
      }
      audioEngine.playSfx('award');
      if (id === 'merit') {
        showToast('Đổi thành công +300 Công Đức!');
        return { ...prev, merit: prev.merit + 300, guild: { ...prev.guild, contribution: prev.guild.contribution - cost } };
      }
      if (id === 'chest') {
        showToast('Đổi thành công +2 Rương Vàng!');
        return {
          ...prev,
          bagItems: { ...prev.bagItems, goldChest: prev.bagItems.goldChest + 2 },
          guild: { ...prev.guild, contribution: prev.guild.contribution - cost },
        };
      }
      showToast('Đổi thành công +2 Bàn Đào!');
      return {
        ...prev,
        bagItems: { ...prev.bagItems, peach: prev.bagItems.peach + 2 },
        guild: { ...prev.guild, contribution: prev.guild.contribution - cost },
      };
    });
  }, [showToast]);

  const upgradePowerSystem = useCallback((type: 'longChau' | 'luyenDan' | 'amKhi') => {
    setState((prev) => {
      const curLv = type === 'longChau' ? prev.longChauLv : type === 'luyenDan' ? prev.luyenDanLv : prev.amKhiLv;
      const silverCost = 12000 + curLv * 6000;
      const meritCost = 120 + curLv * 60;
      if (prev.silver < silverCost || prev.merit < meritCost) {
        showToast(`Cần ${silverCost.toLocaleString()} Bạc & ${meritCost} Công Đức!`);
        return prev;
      }
      audioEngine.playSfx('upgrade');
      const label = type === 'longChau' ? 'Long Châu' : type === 'luyenDan' ? 'Luyện Đan' : 'Ám Khí';
      showToast(`✨ ${label} thăng Cấp ${curLv + 1}! Toàn đội 8 tướng tăng mạnh thuộc tính!`);
      return {
        ...prev,
        silver: prev.silver - silverCost,
        merit: prev.merit - meritCost,
        longChauLv: type === 'longChau' ? curLv + 1 : prev.longChauLv,
        luyenDanLv: type === 'luyenDan' ? curLv + 1 : prev.luyenDanLv,
        amKhiLv: type === 'amKhi' ? curLv + 1 : prev.amKhiLv,
      };
    });
  }, [showToast]);

  const sendChat = useCallback((channel: 'world' | 'guild', text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setState((prev) => {
      const msg: ChatMessage = {
        id: nextUid('msg'),
        channel,
        sender: prev.name,
        vip: prev.vip,
        text: clean.slice(0, 140),
        time: `${hh}:${mm}`,
      };
      return {
        ...prev,
        chatMessages: [...prev.chatMessages.slice(-49), msg],
      };
    });
    audioEngine.playSfx('click');
  }, []);

  const claimLiudaoMilestone = useCallback((floor: number) => {
    setState((prev) => {
      const claimed = prev.liudao.claimedMilestones || [];
      if (claimed.includes(floor)) {
        showToast('Rương mốc cửa này đã nhận!');
        return prev;
      }
      const rewardGold = 150 + floor * 15;
      const rewardSilver = 15000 + floor * 2500;
      const rewardMerit = 180 + floor * 20;
      audioEngine.playSfx('award');
      showToast(`🎁 Mở Rương Cửa ${floor}: +${rewardGold} Vàng, +${rewardSilver.toLocaleString()} Bạc, +${rewardMerit} Công Đức, +2 Rương Vàng!`);
      return {
        ...prev,
        gold: prev.gold + rewardGold,
        silver: prev.silver + rewardSilver,
        merit: prev.merit + rewardMerit,
        bagItems: { ...prev.bagItems, goldChest: prev.bagItems.goldChest + 2 },
        liudao: {
          ...prev.liudao,
          claimedMilestones: [...claimed, floor],
        },
      };
    });
  }, [showToast]);

  const contributeLantern = useCallback((type: 'silver' | 'gold') => {
    setState((prev) => {
      const isGold = type === 'gold';
      if (isGold) {
        if (prev.gold < 60) { showToast('Cần 60 Vàng để thắp Hoa Đăng!'); return prev; }
      } else {
        if (prev.silver < 10000) { showToast('Cần 10.000 Bạc để thắp Hoa Đăng!'); return prev; }
      }
      const addPts = isGold ? 80 : 25;
      const addMerit = isGold ? 180 : 60;
      audioEngine.playSfx('award');
      showToast(`🏮 Thắp Hoa Đăng thành công! +${addPts} điểm Hoa Đăng, +${addMerit} Công Đức!`);
      return {
        ...prev,
        silver: isGold ? prev.silver : prev.silver - 10000,
        gold: isGold ? prev.gold - 60 : prev.gold,
        spentGoldTotal: isGold ? prev.spentGoldTotal + 60 : prev.spentGoldTotal,
        merit: prev.merit + addMerit,
        lanternPoints: prev.lanternPoints + addPts,
      };
    });
  }, [showToast]);

  const claimLanternChest = useCallback((milestone: number) => {
    setState((prev) => {
      if (prev.lanternPoints < milestone) {
        showToast(`Cần đạt ${milestone} điểm Hoa Đăng để mở rương!`);
        return prev;
      }
      if (prev.lanternClaimed.includes(milestone)) {
        showToast('Rương mốc Hoa Đăng này đã nhận!');
        return prev;
      }
      const goldReward = milestone === 100 ? 200 : milestone === 300 ? 450 : 900;
      const chestReward = milestone === 100 ? 2 : milestone === 300 ? 4 : 6;
      audioEngine.playSfx('award');
      showToast(`🎁 Mở Rương Hoa Đăng (${milestone}đ): +${goldReward} Vàng & +${chestReward} Rương Vàng!`);
      return {
        ...prev,
        gold: prev.gold + goldReward,
        bagItems: { ...prev.bagItems, goldChest: prev.bagItems.goldChest + chestReward },
        lanternClaimed: [...prev.lanternClaimed, milestone],
      };
    });
  }, [showToast]);

  const betMinhChu = useCallback((championName: string) => {
    setState((prev) => {
      if (prev.minhChuBetUsedToday) {
        showToast('Hôm nay bạn đã đặt cược Đại Minh Chủ rồi!');
        return prev;
      }
      if (prev.silver < 15000) {
        showToast('Cần 15.000 Bạc để đặt cược ủng hộ Minh Chủ!');
        return prev;
      }
      audioEngine.playSfx('award');
      showToast(`🏆 Đặt cược thành công cho [${championName}]! Trúng thưởng ngay +220 Vàng & +350 Công Đức!`);
      return {
        ...prev,
        silver: prev.silver - 15000,
        gold: prev.gold + 220,
        merit: prev.merit + 350,
        minhChuBetUsedToday: true,
      };
    });
  }, [showToast]);

  const runWilderness = useCallback((tier: 1 | 2 | 3) => {
    setState((prev) => {
      if (prev.wildernessRunsToday >= 3) {
        showToast('Hôm nay đã hết 3/3 lượt Hành Tẩu Dã Ngoại!');
        return prev;
      }
      const pts = tier === 1 ? 120 : tier === 2 ? 240 : 420;
      const silverGain = tier === 1 ? 18000 : tier === 2 ? 32000 : 55000;
      const goldGain = tier === 3 ? 120 : tier === 2 ? 60 : 30;
      audioEngine.playSfx('win');
      showToast(`⚔️ Hành Tẩu thành công! +${pts} Điểm Dã Ngoại, +${silverGain.toLocaleString()} Bạc, +${goldGain} Vàng!`);
      return {
        ...prev,
        silver: prev.silver + silverGain,
        gold: prev.gold + goldGain,
        wildernessRunsToday: prev.wildernessRunsToday + 1,
        wildernessPoints: prev.wildernessPoints + pts,
        bagItems: {
          ...prev.bagItems,
          goldChest: prev.bagItems.goldChest + (tier === 3 ? 2 : 1),
        },
      };
    });
  }, [showToast]);

  const buyWildernessShop = useCallback((item: 'chest' | 'scroll' | 'book' | 'magic' | 'hero5') => {
    setState((prev) => {
      const costs = { chest: 150, scroll: 220, book: 350, magic: 400, hero5: 650 };
      const cost = costs[item];
      if (prev.wildernessPoints < cost) {
        showToast(`Cần ${cost} Điểm Dã Ngoại để đổi vật phẩm này!`);
        return prev;
      }
      audioEngine.playSfx(item === 'hero5' ? 'card' : 'award');
      if (item === 'chest') {
        showToast('🎁 Đổi thành công +3 Rương Vàng & +30.000 Bạc!');
        return {
          ...prev,
          wildernessPoints: prev.wildernessPoints - cost,
          silver: prev.silver + 30000,
          bagItems: { ...prev.bagItems, goldChest: prev.bagItems.goldChest + 3 },
        };
      }
      if (item === 'scroll') {
        showToast('📜 Đổi thành công +3 Truyền Công Đan & +300 Công Đức!');
        return {
          ...prev,
          wildernessPoints: prev.wildernessPoints - cost,
          merit: prev.merit + 300,
          bagItems: { ...prev.bagItems, transferScroll: prev.bagItems.transferScroll + 3 },
        };
      }
      if (item === 'book') {
        const highBooks = BOOKS.filter((b) => b.quality >= 3);
        const pick = highBooks[Math.floor(Math.random() * highBooks.length)] || BOOKS[0];
        showToast(`📖 Đổi thành công Thiên Thư [${pick.name}]!`);
        return {
          ...prev,
          wildernessPoints: prev.wildernessPoints - cost,
          books: [...prev.books, { uid: nextUid('bk'), bookId: pick.id, level: 2 }],
        };
      }
      if (item === 'magic') {
        const highMagics = MAGICS.filter((m) => m.quality >= 4);
        const pick = highMagics[Math.floor(Math.random() * highMagics.length)] || MAGICS[0];
        showToast(`🔮 Đổi thành công Pháp Bảo [${pick.name}]!`);
        return {
          ...prev,
          wildernessPoints: prev.wildernessPoints - cost,
          magics: [...prev.magics, { uid: nextUid('mg'), magicId: pick.id, level: 2 }],
        };
      }
      const gods = RECRUITABLE_HEROES.filter((h) => h.quality === 5);
      const pick = gods[Math.floor(Math.random() * gods.length)] || RECRUITABLE_HEROES[0];
      showToast(`✨ Đổi thành công Thần Tướng 5★ [${pick.name}]!`);
      return {
        ...prev,
        wildernessPoints: prev.wildernessPoints - cost,
        heroes: [...prev.heroes, { uid: nextUid('hr'), heroId: pick.id, level: Math.max(5, prev.level), evolve: 0, jinshenLv: 0, mifaLv: 0 }],
      };
    });
  }, [showToast]);

  const completeTempleTask = useCallback((taskId: number) => {
    setState((prev) => {
      if (prev.templeTasksDoneToday >= 10) {
        showToast('Hôm nay đã hoàn thành đủ 10/10 nguyện vọng Bách Tính!');
        return prev;
      }
      const task = TEMPLE_TASKS.find((t) => t.id === taskId) || TEMPLE_TASKS[0];
      const hasSpecialGod = task.specialHeroId > 0 && prev.heroes.some((h) => h.heroId === task.specialHeroId);
      const mult = hasSpecialGod ? 2 : 1;
      const belGain = Math.max(20, task.believerGain * 10 * mult);
      const merGain = Math.max(40, task.meritGain * 25 * mult);
      const newBel = prev.believers + belGain;
      const newTempleLv = Math.max(prev.templeLevel, 1 + Math.floor(newBel / 1500));
      audioEngine.playSfx('award');
      showToast(
        `🙏 Đáp ứng nguyện vọng [${task.npcName}]${hasSpecialGod ? ' (x2 Thần Tướng phù hộ!)' : ''}: +${belGain} Tín Đồ, +${merGain} Công Đức!`
      );
      return {
        ...prev,
        believers: newBel,
        templeLevel: newTempleLv,
        merit: prev.merit + merGain,
        silver: prev.silver + 8000 * mult,
        templeTasksDoneToday: prev.templeTasksDoneToday + 1,
      };
    });
  }, [showToast]);

  const upgradeTower = useCallback(() => {
    setState((prev) => {
      const nextLv = prev.towerLevel + 1;
      const def = TOWER_LEVELS.find((t) => t.level === nextLv);
      if (!def) {
        showToast('Công Đức Tháp đã đạt cấp tối đa (Cấp 100)!');
        return prev;
      }
      if (prev.templeLevel < def.templeReq) {
        showToast(`Cần Thần Miếu Cấp ${def.templeReq} để nâng Công Đức Tháp Cấp ${nextLv}!`);
        return prev;
      }
      if (prev.silver < def.coinCost) {
        showToast(`Cần ${def.coinCost.toLocaleString()} Bạc để nâng Công Đức Tháp!`);
        return prev;
      }
      audioEngine.playSfx('upgrade');
      showToast(`🏯 Công Đức Tháp thăng Cấp ${nextLv}! Sản lượng Công Đức: +${def.meritProduce}/lượt!`);
      return {
        ...prev,
        silver: prev.silver - def.coinCost,
        towerLevel: nextLv,
      };
    });
  }, [showToast]);

  const collectTowerMerit = useCallback(() => {
    setState((prev) => {
      if (prev.towerCollectedToday >= 5) {
        showToast('Hôm nay đã thu hoạch Công Đức Tháp đủ 5/5 lượt!');
        return prev;
      }
      const def = TOWER_LEVELS.find((t) => t.level === prev.towerLevel) || TOWER_LEVELS[1];
      const gain = Math.max(100, def?.meritProduce || 100);
      audioEngine.playSfx('award');
      showToast(`✨ Thu hoạch Công Đức Tháp (Cấp ${prev.towerLevel}): +${gain} Công Đức!`);
      return {
        ...prev,
        merit: prev.merit + gain,
        towerCollectedToday: prev.towerCollectedToday + 1,
      };
    });
  }, [showToast]);

  const claimVipPack = useCallback((vipLevel: number) => {
    setState((prev) => {
      if (prev.vip < vipLevel) {
        showToast(`Cần đạt VIP ${vipLevel} để nhận gói quà này!`);
        return prev;
      }
      if (prev.claimedVipPacks.includes(vipLevel)) {
        showToast(`Gói Quà VIP ${vipLevel} đã nhận rồi!`);
        return prev;
      }
      const vdef = VIP_CONFIGS.find((v) => v.vip === vipLevel);
      const goldBonus = 200 + vipLevel * 120;
      const silverBonus = 30000 + vipLevel * 15000;
      const meritBonus = 250 + vipLevel * 100;
      const highHorse = HORSES.filter((h) => h.quality >= (vipLevel >= 7 ? 4 : 3));
      const giftHorse = vipLevel >= 5 && highHorse.length > 0
        ? highHorse[vipLevel % highHorse.length]
        : null;
      audioEngine.playSfx('card');
      showToast(
        `👑 Nhận Quà VIP ${vipLevel}: +${goldBonus} Vàng, +${silverBonus.toLocaleString()} Bạc, +${meritBonus} Công Đức${giftHorse ? ` & Linh Thú [${giftHorse.name}]` : ''}!`
      );
      return {
        ...prev,
        gold: prev.gold + goldBonus,
        silver: prev.silver + silverBonus,
        merit: prev.merit + meritBonus,
        bagItems: { ...prev.bagItems, goldChest: prev.bagItems.goldChest + Math.min(10, 1 + Math.floor(vipLevel / 2)) },
        horses: giftHorse
          ? [...prev.horses, { uid: nextUid('hs'), horseId: giftHorse.id, level: 3, geniusIds: [1, 5, 9] }]
          : prev.horses,
        claimedVipPacks: [...prev.claimedVipPacks, vipLevel],
        maxStamina: Math.max(prev.maxStamina, 30 + (vdef?.staminaBuys || 0)),
      };
    });
  }, [showToast]);

  const rerollHorseGenius = useCallback((horseUid: string) => {
    setState((prev) => {
      if (prev.merit < 100) {
        showToast('Cần 100 Công Đức để Tẩy Luyện Thiên Phú Linh Thú!');
        return prev;
      }
      const target = prev.horses.find((h) => h.uid === horseUid);
      if (!target) return prev;
      const hdef = HORSE_MAP.get(target.horseId);
      const slots = Math.min(4, Math.max(2, (hdef?.quality || 2)));
      const newIds: number[] = [];
      for (let i = 0; i < slots; i++) {
        const pick = GENIUS_LIST[Math.floor(Math.random() * GENIUS_LIST.length)];
        if (pick) newIds.push(pick.id);
      }
      audioEngine.playSfx('upgrade');
      showToast(`🔮 Tẩy Luyện Thiên Phú [${hdef?.name || 'Linh Thú'}] thành công (${slots} dòng Thiên Phú mới)!`);
      return {
        ...prev,
        merit: prev.merit - 100,
        horses: prev.horses.map((h) => (h.uid === horseUid ? { ...h, geniusIds: newIds } : h)),
      };
    });
  }, [showToast]);

  const breakthroughGold = useCallback((heroUid: string) => {
    setState((prev) => {
      const target = prev.heroes.find((h) => h.uid === heroUid);
      if (!target) return prev;
      const curTier = target.goldTier || 0;
      if (curTier >= 3) {
        showToast('Tướng đã đạt Hoàng Kim Cấp 3 tối đa!');
        return prev;
      }
      const nextTier = curTier + 1;
      const reqLv = nextTier === 1 ? 15 : nextTier === 2 ? 30 : 50;
      const meritCost = nextTier === 1 ? 800 : nextTier === 2 ? 1600 : 2800;
      const silverCost = nextTier === 1 ? 50000 : nextTier === 2 ? 120000 : 250000;
      if (target.level < reqLv) {
        showToast(`Cần tướng đạt Cấp ${reqLv} để Đột Phá Hoàng Kim Cấp ${nextTier}!`);
        return prev;
      }
      if (prev.merit < meritCost || prev.silver < silverCost) {
        showToast(`Cần ${meritCost.toLocaleString()} Công Đức & ${silverCost.toLocaleString()} Bạc!`);
        return prev;
      }
      const hd = HERO_MAP.get(target.heroId);
      audioEngine.playSfx('card');
      showToast(`🌟 [${hd?.name || 'Tướng'}] ĐỘT PHÁ HOÀNG KIM CẤP ${nextTier}! Toàn chỉ số +${nextTier * 25}%!`);
      return {
        ...prev,
        merit: prev.merit - meritCost,
        silver: prev.silver - silverCost,
        heroes: prev.heroes.map((h) => (h.uid === heroUid ? { ...h, goldTier: nextTier } : h)),
      };
    });
  }, [showToast]);

  const grantEventReward = useCallback(
    (opts: {
      gold?: number;
      silver?: number;
      merit?: number;
      stamina?: number;
      spirit?: number;
      goldChest?: number;
      message: string;
    }) => {
      setState((prev) => ({
        ...prev,
        gold: prev.gold + (opts.gold || 0),
        silver: prev.silver + (opts.silver || 0),
        merit: prev.merit + (opts.merit || 0),
        stamina: prev.stamina + (opts.stamina || 0),
        spirit: prev.spirit + (opts.spirit || 0),
        bagItems: {
          ...prev.bagItems,
          goldChest: prev.bagItems.goldChest + (opts.goldChest || 0),
        },
      }));
      audioEngine.playSfx('award');
      showToast(opts.message);
    },
    [showToast]
  );

  const gmApply = useCallback((updater: (prev: PlayerState) => PlayerState, message: string) => {
    setState((prev) => updater(prev));
    audioEngine.playSfx('award');
    showToast(`🛠️ [GM] ${message}`);
  }, [showToast]);

  const resetGame = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(createEmptyState());
    setScreen('login');
    showToast('Đã đặt lại dữ liệu trò chơi.');
  }, [showToast]);

  return (
    <GameContext.Provider
      value={{
        state,
        screen,
        activeBattle,
        toast,
        navigate,
        showToast,
        createCharacter,
        toggleMute,
        startBattle,
        finishBattle,
        deployHero,
        levelUpHero,
        evolveHero,
        upgradeJinshen,
        upgradeMifa,
        combineHero,
        transferHero,
        dismissHero,
        equipGear,
        strengthenEquip,
        upgradeMagic,
        trainHorse,
        upgradeBook,
        craftMagic,
        useBagItem,
        advanceLiudaoQuick,
        buyLiudaoBuff,
        redeemArenaReward,
        claimLevelAward,
        claimCollectionAward,
        spinJubaopen,
        studyBook,
        recruitHeroes,
        buyShopBundle,
        claimTask,
        claimCheckin,
        prayTemple,
        claimSevenDay,
        trainSeclusion,
        exploreIsland,
        claimSpendMilestone,
        exchangeEventItem,
        recordTournamentWin,
        donateGuild,
        buyGuildShop,
        upgradePowerSystem,
        sendChat,
        claimLiudaoMilestone,
        contributeLantern,
        claimLanternChest,
        betMinhChu,
        runWilderness,
        buyWildernessShop,
        completeTempleTask,
        upgradeTower,
        collectTowerMerit,
        claimVipPack,
        rerollHorseGenius,
        breakthroughGold,
        grantEventReward,
        gmApply,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
