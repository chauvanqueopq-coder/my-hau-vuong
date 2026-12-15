export interface HeroRelation {
  name: string;
  desc: string;
  buffType: number; // 1:Attack, 2:Defense, 3:MaxHP, 4:Magic
  pct: number;
}

export interface HeroDef {
  id: number;
  code: string;
  name: string;
  desc: string;
  gender: number;
  quality: number; // 0:Đinh 1:Bính 2:Ất 3:Giáp 4:Cực 5:Thần 6:Chủ
  atk: number;
  def: number;
  mag: number;
  hp: number;
  magicLv: number;
  magicId: number;
  spirit: number;
  relations: HeroRelation[];
  power: number;
}

export interface EquipDef {
  id: number;
  code: string;
  name: string;
  desc: string;
  part: number; // 1:Vũ khí 2:Áo giáp 3:Trang sức
  atk: number;
  atkG: number;
  def: number;
  defG: number;
  hp: number;
  hpG: number;
  mag: number;
  magG: number;
  quality: number;
  cost: number;
  sell: number;
  power: number;
}

export interface MagicDef {
  id: number;
  code: string;
  name: string;
  desc: string;
  basePower: number;
  atk: number;
  def: number;
  hp: number;
  mag: number;
  quality: number;
  category: number;
  scope: number; // 0:đơn 1:quần 2:tự thân
  inc: number;
  element: number; // 0:none 1:hỏa 2:thủy 3:lôi 4:độc
  performType: number;
}

export interface HorseDef {
  id: number;
  code: string;
  name: string;
  desc: string;
  atk: number;
  def: number;
  hp: number;
  mag: number;
  atkG: number;
  defG: number;
  hpG: number;
  magG: number;
  quality: number;
  price: number;
}

export interface SceneDef {
  id: number;
  name: string;
  type: number;
  desc: string;
  index: number;
}

export interface LevelDef {
  id: number;
  name: string;
  groupId: number;
  groupName: string;
  desc: string;
  lv: number;
  coin: number;
  exp: number;
  stamina: number;
  difficulty: number; // 0:quái 1:tiểu boss 2:boss
  npcId: number;
}

export interface NpcDef {
  id: number;
  code: string;
  name: string;
  atk: number;
  def: number;
  hp: number;
  mag: number;
  atkG: number;
  defG: number;
  hpG: number;
  magG: number;
  quality: number;
}

export interface LiudaoDef {
  id: number;
  groupId: number;
  groupName: string;
  icon: string;
  npcId: number;
  npcCount: number;
  floor: number;
  difficulty: number;
  merit: number;
  coin: number;
}

export interface DialogLine {
  seq: number;
  side: number; // 0: enemy, 1: player
  text: string;
}

export interface TaskDef {
  id: number;
  category: number;
  name: string;
  desc: string;
  hint: string;
  exp: number;
  coin: number;
  dollar: number;
}

export interface BookDef {
  id: number;
  name: string;
  desc: string;
  code: string;
  quality: number;
  atk: number;
  atkG: number;
  def: number;
  defG: number;
  hp: number;
  hpG: number;
  mag: number;
  magG: number;
}

export interface CombineRecipe {
  targetId: number;
  reqs: number[];
}

export interface MifaDef {
  id: number;
  name: string;
  desc: string;
  code: string;
}

export interface ArenaShopDef {
  id: number;
  points: number;
  config: string;
}

export interface CollectionAwardDef {
  id: number;
  desc: string;
  award: string;
}

export interface LevelAwardDef {
  id: number;
  level: number;
  buddaId: number;
  vipExp: number;
  subject: string;
  desc: string;
}

export interface OwnedBook {
  uid: string;
  bookId: number;
  level: number;
}

export interface LiudaoBuffs {
  atk: number;
  def: number;
  hp: number;
  mag: number;
}

export interface LiudaoState {
  floor: number;
  totalStars: number;
  freeStars: number;
  buffs: LiudaoBuffs;
  claimedMilestones?: number[];
}

export interface ChatMessage {
  id: string;
  channel: 'world' | 'guild';
  sender: string;
  vip: number;
  text: string;
  time: string;
}

export interface GuildState {
  name: string;
  level: number;
  exp: number;
  contribution: number;
  donationsToday: number;
}

export interface OwnedHero {
  uid: string;
  heroId: number;
  level: number;
  evolve: number; // 0..10
  jinshenLv?: number; // Kim Thân level
  mifaLv?: number;    // Mật Pháp level
  goldTier?: number;  // Hoàng Kim Cấp 0..3
  weaponUid?: string;
  armorUid?: string;
  accessoryUid?: string;
  magicUid?: string;
  horseUid?: string;
  bookUid?: string;
}

export interface OwnedEquip {
  uid: string;
  equipId: number;
  level: number;
}

export interface OwnedMagic {
  uid: string;
  magicId: number;
  level: number;
}

export interface TempleTaskDef {
  id: number;
  type: number; // 0: battle, 1: wish/pray
  npcName: string;
  code: string;
  request: string;
  response1: string;
  response2: string;
  enemyId: number;
  specialHeroId: number;
  believerGain: number;
  meritGain: number;
}

export interface TowerLevelDef {
  id: number;
  level: number;
  templeReq: number;
  coinCost: number;
  meritProduce: number;
}

export interface VipConfigDef {
  id: number;
  vip: number;
  goldReq: number;
  staminaBuys: number;
  horseTrains: number;
  desc: string;
}

export interface GeniusDef {
  id: number;
  desc: string;
  quality: number;
  atk: number;
  def: number;
  hp: number;
  mag: number;
  atkPct: number;
  defPct: number;
  hpPct: number;
  magPct: number;
}

export interface OwnedHorse {
  uid: string;
  horseId: number;
  level: number;
  geniusIds?: number[];
}

export interface ComputedHeroStats {
  atk: number;
  def: number;
  mag: number;
  hp: number;
  power: number;
  activeRelations: string[];
}

export type GameScreen =
  | 'login'
  | 'create'
  | 'intro'
  | 'home'
  | 'formation'
  | 'heroes'
  | 'equip'
  | 'campaign'
  | 'liudao'
  | 'arena'
  | 'shop'
  | 'temple'
  | 'tasks'
  | 'adventure'
  | 'duobao'
  | 'guild'
  | 'power'
  | 'battle';

export interface BattleUnit {
  uid: string;
  side: 'player' | 'enemy';
  slot: number; // 0..7
  name: string;
  code: string;
  quality: number;
  level: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  mag: number;
  magicName: string;
  magicScope: number;
  magicElement: number;
  magicPower: number;
}

export interface BattleEvent {
  round: number;
  attackerUid: string;
  attackerSide: 'player' | 'enemy';
  attackerName: string;
  isSkill: boolean;
  skillName?: string;
  skillElement?: number;
  skillScope?: number;
  targets: {
    uid: string;
    name: string;
    damage: number;
    isCrit: boolean;
    hpAfter: number;
    killed: boolean;
  }[];
}

export interface BattleConfig {
  mode: 'campaign' | 'liudao' | 'arena' | 'duobao' | 'boss';
  title: string;
  subtitle: string;
  bgIndex: number;
  levelId?: number;
  liudaoId?: number;
  arenaRankTarget?: number;
  duobaoMagicId?: number;
  liudaoBuffs?: LiudaoBuffs;
  staminaCost: number;
  rewards: {
    coin: number;
    exp: number;
    merit?: number;
    dollar?: number;
    dropEquipId?: number;
    dropMagicId?: number;
  };
  enemies: BattleUnit[];
  dialogs?: DialogLine[];
}

export interface BattleSimulation {
  initialPlayers: BattleUnit[];
  initialEnemies: BattleUnit[];
  events: BattleEvent[];
  win: boolean;
  stars: number;
  playerFirst: boolean;
  playerPower: number;
  enemyPower: number;
}

export interface PlayerState {
  created: boolean;
  name: string;
  starterIdx: number; // 0..5
  level: number;
  exp: number;
  vip: number;
  silver: number; // Bạc
  gold: number;   // KNB (Vàng)
  merit: number;  // Công đức / Tinh hoa
  stamina: number;
  maxStamina: number;
  spirit: number; // Nguyên khí
  maxSpirit: number;
  believers: number; // Tín đồ Thần Miếu
  templeLevel: number;
  arenaRank: number;
  arenaPoints: number;
  heroes: OwnedHero[];
  formation: (string | null)[]; // 8 slots of OwnedHero.uid
  equips: OwnedEquip[];
  magics: OwnedMagic[];
  horses: OwnedHorse[];
  books: OwnedBook[];
  clearedLevels: Record<number, number>; // levelId -> stars (1..3)
  clearedLiudao: Record<number, boolean>;
  claimedTasks: number[];
  claimedLevelAwards: number[];
  claimedCollectionAwards: number[];
  checkinDays: number;
  checkedInToday: boolean;
  prayedToday: number;
  totalRecruits: number;
  muted: boolean;
  magicFragments: Record<number, number>;
  bagItems: {
    goldChest: number;
    silverChest: number;
    peach: number;
    meritPill: number;
    transferScroll: number;
  };
  bossDamage: number;
  bossAttemptsToday: number;
  jubaopenLevel: number;
  booksUnlocked: number;
  liudao: LiudaoState;
  lastResetDate: string;
  lastRegenAt: number;
  // Sự kiện & Kỳ Ngộ mở rộng
  sevenDayClaimed: number[];
  spentGoldTotal: number;
  claimedSpendMilestones: number[];
  seclusionCount: number;
  islandExploresToday: number;
  tournamentWins: number;
  eventExchanges: Record<string, number>;
  // Bang Hội, Long Châu / Luyện Đan / Ám Khí & Chat
  guild: GuildState;
  longChauLv: number;
  luyenDanLv: number;
  amKhiLv: number;
  chatMessages: ChatMessage[];
  // Sự kiện Đại Minh Chủ, Hoa Đăng & Dã Ngoại (theo video)
  lanternPoints: number;
  lanternClaimed: number[];
  wildernessRunsToday: number;
  wildernessPoints: number;
  minhChuBetUsedToday: boolean;
  // Bản gốc APK: Công Đức Tháp, Quà VIP, Nhiệm Vụ Thần Miếu
  towerLevel: number;
  towerCollectedToday: number;
  claimedVipPacks: number[];
  templeTasksDoneToday: number;
}
