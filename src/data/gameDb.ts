import heroesRaw from './generated/heroes.json';
import equipsRaw from './generated/equips.json';
import magicsRaw from './generated/magics.json';
import horsesRaw from './generated/horses.json';
import scenesRaw from './generated/scenes.json';
import levelsRaw from './generated/levels.json';
import npcsRaw from './generated/npcs.json';
import liudaoRaw from './generated/liudao.json';
import dialogsRaw from './generated/dialogs.json';
import tasksRaw from './generated/tasks.json';
import heroNamesRaw from './generated/heroNames.json';
import spriteManifestRaw from './generated/spriteManifest.json';
import booksRaw from './generated/books.json';
import combinesRaw from './generated/combines.json';
import mifaRaw from './generated/mifa.json';
import arenaShopRaw from './generated/arenaShop.json';
import collectionAwardsRaw from './generated/collectionAwards.json';
import levelAwardsRaw from './generated/levelAwards.json';
import templeTasksRaw from './generated/templeTasks.json';
import towerLevelsRaw from './generated/towerLevels.json';
import vipConfigRaw from './generated/vipConfig.json';
import geniusConfigRaw from './generated/geniusConfig.json';
import type {
  HeroDef,
  EquipDef,
  MagicDef,
  HorseDef,
  SceneDef,
  LevelDef,
  NpcDef,
  LiudaoDef,
  DialogLine,
  TaskDef,
  BookDef,
  CombineRecipe,
  MifaDef,
  ArenaShopDef,
  CollectionAwardDef,
  LevelAwardDef,
  TempleTaskDef,
  TowerLevelDef,
  VipConfigDef,
  GeniusDef,
  OwnedHero,
  PlayerState,
  ComputedHeroStats,
} from '../types/game';

export const HEROES: HeroDef[] = heroesRaw as HeroDef[];
export const EQUIPS: EquipDef[] = equipsRaw as EquipDef[];
export const MAGICS: MagicDef[] = magicsRaw as MagicDef[];
export const HORSES: HorseDef[] = horsesRaw as HorseDef[];
export const SCENES: SceneDef[] = scenesRaw as SceneDef[];
export const LEVELS: LevelDef[] = levelsRaw as LevelDef[];
export const NPCS: Record<string, NpcDef> = npcsRaw as Record<string, NpcDef>;
export const LIUDAO: LiudaoDef[] = liudaoRaw as LiudaoDef[];
export const DIALOGS: Record<string, DialogLine[]> = dialogsRaw as Record<string, DialogLine[]>;
export const TASKS: TaskDef[] = tasksRaw as TaskDef[];
export const HERO_NAMES: string[] = heroNamesRaw as string[];
export const SPRITE_MANIFEST: Record<string, number[]> = spriteManifestRaw as Record<string, number[]>;
export const BOOKS: BookDef[] = booksRaw as BookDef[];
export const COMBINES: CombineRecipe[] = combinesRaw as CombineRecipe[];
export const MIFA_LIST: MifaDef[] = mifaRaw as MifaDef[];
export const ARENA_SHOP: ArenaShopDef[] = arenaShopRaw as ArenaShopDef[];
export const COLLECTION_AWARDS: CollectionAwardDef[] = collectionAwardsRaw as CollectionAwardDef[];
export const LEVEL_AWARDS: LevelAwardDef[] = levelAwardsRaw as LevelAwardDef[];
export const TEMPLE_TASKS: TempleTaskDef[] = templeTasksRaw as TempleTaskDef[];
export const TOWER_LEVELS: TowerLevelDef[] = towerLevelsRaw as TowerLevelDef[];
export const VIP_CONFIGS: VipConfigDef[] = vipConfigRaw as VipConfigDef[];
export const GENIUS_LIST: GeniusDef[] = geniusConfigRaw as GeniusDef[];

export const HERO_MAP = new Map<number, HeroDef>(HEROES.map((h) => [h.id, h]));
export const EQUIP_MAP = new Map<number, EquipDef>(EQUIPS.map((e) => [e.id, e]));
export const MAGIC_MAP = new Map<number, MagicDef>(MAGICS.map((m) => [m.id, m]));
export const HORSE_MAP = new Map<number, HorseDef>(HORSES.map((h) => [h.id, h]));
export const BOOK_MAP = new Map<number, BookDef>(BOOKS.map((b) => [b.id, b]));
export const MIFA_MAP = new Map<number, MifaDef>(MIFA_LIST.map((m) => [m.id, m]));
export const GENIUS_MAP = new Map<number, GeniusDef>(GENIUS_LIST.map((g) => [g.id, g]));

// Deduplicated recruitable heroes (exclude duplicate Lv1/Lv2 variants & main character variants)
export const RECRUITABLE_HEROES: HeroDef[] = HEROES.filter(
  (h) => h.quality <= 5 && !h.name.includes('Lv') && h.atk > 0 && h.hp > 0
);

export const STARTER_PROFILES = [
  {
    idx: 0,
    heroId: 10999,
    code: 'friend001',
    title: 'Thiên Tướng (Nam)',
    clan: 'Tiên Tộc',
    desc: 'Chiến tướng giáp vàng Thiên Đình, thương pháp uy mãnh, công thủ toàn diện.',
    art: './assets/raw/ui/login/rw_chuangjianjuese_04.png',
  },
  {
    idx: 1,
    heroId: 10985,
    code: 'friend002',
    title: 'Kiếm Khách (Nam)',
    clan: 'Yêu Tộc',
    desc: 'Kiếm tu áo xanh thân pháp xuất thần, bạo kích kinh thiên động địa.',
    art: './assets/raw/ui/login/rw_chuangjianjuese_01.png',
  },
  {
    idx: 2,
    heroId: 10971,
    code: 'friend003',
    title: 'Tiên Quân (Nam)',
    clan: 'Phật Tộc',
    desc: 'Tiên quân bạch phát cầm quạt, pháp lực thâm hậu, hộ thể kim thân bất hoại.',
    art: './assets/raw/ui/login/rw_chuangjianjuese_02.png',
  },
  {
    idx: 3,
    heroId: 10998,
    code: 'friend004',
    title: 'Hồng Y (Nữ)',
    clan: 'Tiên Tộc',
    desc: 'Thiếu nữ áo đỏ linh hoạt, chiêu thức nhanh nhẹn, sát thương pháp thuật cao.',
    art: './assets/raw/ui/login/rw_chuangjianjuese_03.png',
  },
  {
    idx: 4,
    heroId: 10984,
    code: 'friend005',
    title: 'Hồ Tiên (Nữ)',
    clan: 'Yêu Tộc',
    desc: 'Thanh Khâu cửu vĩ linh hồ cầm roi, mị thuật mê hồn, tấn công chí mạng.',
    art: './assets/raw/ui/login/rw_chuangjianjuese_05.png',
  },
  {
    idx: 5,
    heroId: 10970,
    code: 'friend006',
    title: 'Kiếm Nữ (Nữ)',
    clan: 'Phật Tộc',
    desc: 'Tiên nữ tóc vàng cầm kiếm Nam Hải, tịnh thủy liên hoa phổ độ chúng sinh.',
    art: './assets/raw/ui/login/rw_chuangjianjuese_06.png',
  },
];

export const QUALITY_META: Record<
  number,
  { label: string; short: string; color: string; border: string; bg: string; glow: string }
> = {
  0: { label: 'Đinh', short: 'Đinh', color: '#cbd5e1', border: '#94a3b8', bg: 'linear-gradient(180deg,#334155,#1e293b)', glow: 'rgba(148,163,184,0.3)' },
  1: { label: 'Bính', short: 'Bính', color: '#4ade80', border: '#22c55e', bg: 'linear-gradient(180deg,#14532d,#052e16)', glow: 'rgba(34,197,94,0.35)' },
  2: { label: 'Ất', short: 'Ất', color: '#38bdf8', border: '#0ea5e9', bg: 'linear-gradient(180deg,#0c4a6e,#082f49)', glow: 'rgba(14,165,233,0.4)' },
  3: { label: 'Giáp', short: 'Giáp', color: '#c084fc', border: '#a855f7', bg: 'linear-gradient(180deg,#581c87,#3b0764)', glow: 'rgba(168,85,247,0.45)' },
  4: { label: 'Cực', short: 'Cực', color: '#fb923c', border: '#f97316', bg: 'linear-gradient(180deg,#7c2d12,#431407)', glow: 'rgba(249,115,22,0.5)' },
  5: { label: 'Thần', short: 'Thần', color: '#facc15', border: '#eab308', bg: 'linear-gradient(180deg,#713f12,#422006)', glow: 'rgba(234,179,8,0.6)' },
  6: { label: 'Chủ', short: 'Chủ', color: '#fde047', border: '#f59e0b', bg: 'linear-gradient(180deg,#78350f,#451a03)', glow: 'rgba(245,158,11,0.6)' },
};

export function spriteUrl(filename: string): string {
  return `./assets/sprites/${filename}`;
}

export function rawUrl(relPath: string): string {
  return `./assets/raw/${relPath}`;
}

export function getHeroAvatar(code: string): string {
  const candidates = [`${code}_d.png`, `${code}_e.png`, `${code}.png`, 'friend001_d.png'];
  for (const c of candidates) {
    if (SPRITE_MANIFEST[c]) return spriteUrl(c);
  }
  return spriteUrl('friend001_d.png');
}

export function getHeroPortrait(code: string): string {
  const candidates = [`${code}_e.png`, `${code}_d.png`, `${code}.png`, 'friend001_e.png'];
  for (const c of candidates) {
    if (SPRITE_MANIFEST[c]) return spriteUrl(c);
  }
  return spriteUrl('friend001_d.png');
}

const STARTER_FULL_BODY: Record<string, string> = {
  friend001: './assets/raw/ui/login/rw_chuangjianjuese_04.png',
  friend002: './assets/raw/ui/login/rw_chuangjianjuese_01.png',
  friend003: './assets/raw/ui/login/rw_chuangjianjuese_02.png',
  friend004: './assets/raw/ui/login/rw_chuangjianjuese_03.png',
  friend005: './assets/raw/ui/login/rw_chuangjianjuese_05.png',
  friend006: './assets/raw/ui/login/rw_chuangjianjuese_06.png',
};

export function hasFullBodyArt(code: string): boolean {
  return Boolean(SPRITE_MANIFEST[`${code}_a.png`] || STARTER_FULL_BODY[code]);
}

export function getHeroFullBody(code: string): string {
  if (SPRITE_MANIFEST[`${code}_a.png`]) return spriteUrl(`${code}_a.png`);
  if (STARTER_FULL_BODY[code]) return STARTER_FULL_BODY[code];
  return getHeroPortrait(code);
}

export function getHeroBattleStrip(code: string): string {
  if (SPRITE_MANIFEST[`${code}_c.png`]) return spriteUrl(`${code}_c.png`);
  return getHeroPortrait(code);
}

const HERO_EVOLVE_MAP: Record<number, number> = {
  // Tây Du & Thần Thoại biến thân chuẩn gốc
  10083: 10084, // Tôn Ngộ Không -> Mỹ Hầu Vương
  10084: 10097, // Mỹ Hầu Vương -> Đấu Chiến Thắng Phật
  10063: 10085, // Dương Tiễn -> Nhị Lang Thần
  10085: 10096, // Nhị Lang Thần -> Hiển Thánh Chân Quân
  10045: 10086, // Trư Ngộ Năng -> Tịnh Đàn Sử Giả
  10046: 10087, // Sa Ngộ Tĩnh -> Kim Thân La Hán
  10054: 10088, // Lữ Động Tân -> Thuần Dương Chân Tiên
  10071: 10089, // Ngưu Ma Vương -> Bình Thiên Đại Thánh
  10058: 10090, // Na Tra -> Tiên Na Tra
  10055: 10104, // Hậu Nghệ -> Tiên Hậu Nghệ
  10052: 10350, // Bồ Đề Lão Tổ -> Tiên Bồ Đề Lão Tổ
  10072: 10351, // Hồng Hài Nhi -> Tiên Hồng Hài Nhi
  10073: 10352, // Thiết Phiến Công Chúa -> Tiên Thiết Phiến Công Chúa
  10074: 10353, // Lục Nhĩ Mi Hầu -> Tiên Lục Nhĩ Mi Hầu
  10075: 10354, // Đại Bàng Kim Sí Điêu -> Tiên Đại Bàng Sí Điêu
};

const STARTER_NEXT_CODE: Record<string, number> = {
  friend001: 10901, // Nam Chính 1 -> friend002
  friend002: 10899, // Nam Chính 2 -> friend003
  friend003: 10084, // Nam Chính 3 -> Mỹ Hầu Vương (friend067)
  friend004: 10900, // Nữ Chính 1 -> friend005
  friend005: 10898, // Nữ Chính 2 -> friend006
  friend006: 10336, // Nữ Chính 3 -> Cửu Thiên Huyền Nữ (friend249)
};

export function getEvolvedHeroDef(heroId: number): HeroDef | undefined {
  const cur = HERO_MAP.get(heroId);
  if (!cur) return undefined;
  const mappedId = HERO_EVOLVE_MAP[heroId];
  if (mappedId && HERO_MAP.has(mappedId)) return HERO_MAP.get(mappedId);
  if (cur.quality === 6) {
    const nextStarterId = STARTER_NEXT_CODE[cur.code];
    if (nextStarterId && HERO_MAP.has(nextStarterId)) return HERO_MAP.get(nextStarterId);
    return undefined;
  }
  if (cur.quality < 5) {
    const nextQ = Math.min(5, cur.quality + 1);
    const pool = RECRUITABLE_HEROES.filter((h) => h.quality === nextQ && h.id !== cur.id && h.code !== cur.code);
    if (pool.length > 0) return pool[heroId % pool.length];
  }
  // Quality 5 gods without a different-code mapped form: ascend to another distinct supreme god form
  const supremePool = RECRUITABLE_HEROES.filter((h) => h.quality === 5 && h.code !== cur.code);
  if (supremePool.length > 0) return supremePool[heroId % supremePool.length];
  return undefined;
}

export function getEquipIcon(code: string): string {
  const candidates = [`${code}_b.png`, `${code}.png`, 'equip001_b.png'];
  for (const c of candidates) {
    if (SPRITE_MANIFEST[c]) return spriteUrl(c);
  }
  return spriteUrl('equip001_b.png');
}

export function getMagicIcon(code: string): string {
  const candidates = [`${code}_b.png`, `${code}.png`, 'magic001_b.png'];
  for (const c of candidates) {
    if (SPRITE_MANIFEST[c]) return spriteUrl(c);
  }
  return spriteUrl('magic001_b.png');
}

export function getBookIcon(code: string): string {
  const candidates = [`${code}_b.png`, `${code}.png`, 'book001_b.png'];
  for (const c of candidates) {
    if (SPRITE_MANIFEST[c]) return spriteUrl(c);
  }
  return spriteUrl('book001_b.png');
}

export function getHorseIcon(code: string): string {
  const candidates = [`${code}_c.png`, `${code}_b.png`, `${code}.png`, 'pet001_b.png'];
  for (const c of candidates) {
    if (SPRITE_MANIFEST[c]) return spriteUrl(c);
  }
  return spriteUrl('pet001_b.png');
}

export function getHorseFullBody(code: string): string {
  if (SPRITE_MANIFEST[`${code}_a.png`]) return spriteUrl(`${code}_a.png`);
  return getHorseIcon(code);
}

const BATTLE_BGS = [
  './assets/sprites/bg_longgong_03.png',
  './assets/sprites/bg_baishenxian_02.png',
  './assets/sprites/bg_lundao_05.png',
  './assets/sprites/bg_tujian_01.png',
  './assets/sprites/bg_denglu_08.png',
  './assets/raw/ui/shenmiao/disable/bg_shenmiao_05.png',
  './assets/raw/ui/shenmiao/disable/bg_shenmiao_07.png',
  './assets/raw/ui/liudao/bg_liudao_09.png',
];

export function getBattleBg(index: number): string {
  return BATTLE_BGS[Math.abs(index) % BATTLE_BGS.length];
}

export function expForLevel(lv: number): number {
  return Math.floor(300 + lv * lv * 120);
}

export function computeHeroStats(owned: OwnedHero, state: PlayerState): ComputedHeroStats {
  const def = HERO_MAP.get(owned.heroId);
  if (!def) return { atk: 100, def: 50, mag: 50, hp: 300, power: 500, activeRelations: [] };

  const lvScale = 1 + (owned.level - 1) * 0.14;
  const evoScale = 1 + owned.evolve * 0.2;

  let atk = Math.round(def.atk * lvScale * evoScale);
  let df = Math.round(def.def * lvScale * evoScale);
  let mag = Math.round(def.mag * lvScale * evoScale);
  let hp = Math.round(def.hp * lvScale * evoScale);

  // Equipped gear
  const equippedNames = new Set<string>();
  const addEquip = (uid?: string) => {
    if (!uid) return;
    const eq = state.equips.find((e) => e.uid === uid);
    if (!eq) return;
    const edef = EQUIP_MAP.get(eq.equipId);
    if (!edef) return;
    equippedNames.add(edef.name);
    atk += edef.atk + edef.atkG * (eq.level - 1);
    df += edef.def + edef.defG * (eq.level - 1);
    hp += edef.hp + edef.hpG * (eq.level - 1);
    mag += edef.mag + edef.magG * (eq.level - 1);
  };
  addEquip(owned.weaponUid);
  addEquip(owned.armorUid);
  addEquip(owned.accessoryUid);

  if (owned.magicUid) {
    const om = state.magics.find((m) => m.uid === owned.magicUid);
    const mdef = om ? MAGIC_MAP.get(om.magicId) : undefined;
    if (om && mdef) {
      equippedNames.add(mdef.name);
      atk += mdef.atk + om.level * 12;
      df += mdef.def + om.level * 8;
      hp += mdef.hp + om.level * 30;
      mag += mdef.mag + om.level * 18;
    }
  }

  if (owned.horseUid) {
    const oh = state.horses.find((h) => h.uid === owned.horseUid);
    const hdef = oh ? HORSE_MAP.get(oh.horseId) : undefined;
    if (oh && hdef) {
      equippedNames.add(hdef.name);
      atk += hdef.atk + hdef.atkG * (oh.level - 1);
      df += hdef.def + hdef.defG * (oh.level - 1);
      hp += hdef.hp + hdef.hpG * (oh.level - 1);
      mag += hdef.mag + hdef.magG * (oh.level - 1);
      if (Array.isArray(oh.geniusIds)) {
        for (const gid of oh.geniusIds) {
          const gd = GENIUS_MAP.get(gid);
          if (!gd) continue;
          atk += gd.atk;
          df += gd.def;
          hp += gd.hp;
          mag += gd.mag;
          if (gd.atkPct) atk = Math.round(atk * (1 + gd.atkPct / 100));
          if (gd.defPct) df = Math.round(df * (1 + gd.defPct / 100));
          if (gd.hpPct) hp = Math.round(hp * (1 + gd.hpPct / 100));
          if (gd.magPct) mag = Math.round(mag * (1 + gd.magPct / 100));
        }
      }
    }
  }

  // Equipped Thiên Thư (BookConfig.csv)
  if (owned.bookUid && state.books) {
    const ob = state.books.find((b) => b.uid === owned.bookUid);
    const bdef = ob ? BOOK_MAP.get(ob.bookId) : undefined;
    if (ob && bdef) {
      equippedNames.add(bdef.name);
      atk += bdef.atk + bdef.atkG * (ob.level - 1);
      df += bdef.def + bdef.defG * (ob.level - 1);
      hp += bdef.hp + bdef.hpG * (ob.level - 1);
      mag += bdef.mag + bdef.magG * (ob.level - 1);
    }
  }

  // Kim Thân (+HP) & Mật Pháp (+% all stats)
  const jinshenLv = owned.jinshenLv || 0;
  if (jinshenLv > 0) {
    hp += jinshenLv * 85;
    df += jinshenLv * 12;
  }
  const mifaLv = owned.mifaLv || 0;
  if (mifaLv > 0) {
    const mScale = 1 + mifaLv * 0.05;
    atk = Math.round(atk * mScale);
    df = Math.round(df * mScale);
    hp = Math.round(hp * mScale);
    mag = Math.round(mag * mScale);
  }

  // Đột phá Hoàng Kim (+25% toàn chỉ số mỗi cấp Hoàng Kim 1..3)
  const goldTier = owned.goldTier || 0;
  if (goldTier > 0) {
    const gScale = 1 + goldTier * 0.25;
    atk = Math.round(atk * gScale);
    df = Math.round(df * gScale);
    hp = Math.round(hp * gScale);
    mag = Math.round(mag * gScale);
  }

  // Temple passive buff
  atk += state.templeLevel * 18;
  df += state.templeLevel * 12;
  hp += state.templeLevel * 45;
  mag += state.templeLevel * 15;

  // Bang Hội & Long Châu / Luyện Đan / Ám Khí passive buffs
  const guildLv = state.guild?.level || 1;
  atk += (guildLv - 1) * 20;
  df += (guildLv - 1) * 15;
  hp += (guildLv - 1) * 60;
  mag += (guildLv - 1) * 18;

  const longChauLv = state.longChauLv || 0;
  if (longChauLv > 0) {
    atk += longChauLv * 32;
    mag += longChauLv * 36;
  }
  const luyenDanLv = state.luyenDanLv || 0;
  if (luyenDanLv > 0) {
    hp += luyenDanLv * 110;
    df += luyenDanLv * 24;
  }
  const amKhiLv = state.amKhiLv || 0;
  if (amKhiLv > 0) {
    atk += amKhiLv * 40;
    hp += amKhiLv * 55;
  }

  // Duyên phận (Relation buffs)
  const formationHeroNames = new Set<string>();
  for (const uid of state.formation) {
    if (!uid) continue;
    const oh = state.heroes.find((h) => h.uid === uid);
    const hd = oh ? HERO_MAP.get(oh.heroId) : undefined;
    if (hd) formationHeroNames.add(hd.name);
  }

  const activeRelations: string[] = [];
  let atkPct = 0;
  let defPct = 0;
  let hpPct = 0;
  let magPct = 0;

  for (const rel of def.relations) {
    let matched = false;
    for (const eqName of equippedNames) {
      if (rel.desc.includes(eqName)) {
        matched = true;
        break;
      }
    }
    if (!matched) {
      for (const hName of formationHeroNames) {
        if (hName !== def.name && rel.desc.includes(hName)) {
          matched = true;
          break;
        }
      }
    }
    if (matched) {
      activeRelations.push(rel.name);
      if (rel.buffType === 1) atkPct += rel.pct;
      if (rel.buffType === 2) defPct += rel.pct;
      if (rel.buffType === 3) hpPct += rel.pct;
      if (rel.buffType === 4) magPct += rel.pct;
    }
  }

  atk = Math.round(atk * (1 + atkPct / 100));
  df = Math.round(df * (1 + defPct / 100));
  hp = Math.round(hp * (1 + hpPct / 100));
  mag = Math.round(mag * (1 + magPct / 100));

  const power = Math.round(atk * 2.2 + df * 1.8 + mag * 1.9 + hp * 0.65);
  return { atk, def: df, mag, hp, power, activeRelations };
}

export function computeTeamPower(state: PlayerState): number {
  return state.formation.reduce((acc, uid) => {
    if (!uid) return acc;
    const h = state.heroes.find((x) => x.uid === uid);
    if (!h) return acc;
    return acc + computeHeroStats(h, state).power;
  }, 0);
}
