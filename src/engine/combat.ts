import {
  HERO_MAP,
  MAGIC_MAP,
  NPCS,
  computeHeroStats,
} from '../data/gameDb';
import type {
  BattleEvent,
  BattleSimulation,
  BattleUnit,
  LiudaoBuffs,
  PlayerState,
} from '../types/game';

export function computeUnitPower(u: BattleUnit): number {
  return Math.round(u.atk * 2.2 + u.def * 1.8 + u.mag * 1.9 + u.maxHp * 0.65);
}

export function buildPlayerBattleUnits(state: PlayerState, liudaoBuffs?: LiudaoBuffs): BattleUnit[] {
  const units: BattleUnit[] = [];
  const atkMult = 1 + (liudaoBuffs?.atk || 0) / 100;
  const defMult = 1 + (liudaoBuffs?.def || 0) / 100;
  const hpMult = 1 + (liudaoBuffs?.hp || 0) / 100;
  const magMult = 1 + (liudaoBuffs?.mag || 0) / 100;

  state.formation.forEach((uid, slot) => {
    if (!uid) return;
    const owned = state.heroes.find((h) => h.uid === uid);
    if (!owned) return;
    const def = HERO_MAP.get(owned.heroId);
    if (!def) return;
    const stats = computeHeroStats(owned, state);
    const equippedMagic = owned.magicUid
      ? state.magics.find((m) => m.uid === owned.magicUid)
      : undefined;
    const magicDef = equippedMagic
      ? MAGIC_MAP.get(equippedMagic.magicId)
      : MAGIC_MAP.get(def.magicId);

    const maxHp = Math.round(stats.hp * hpMult);
    units.push({
      uid: owned.uid,
      side: 'player',
      slot,
      name: def.quality === 6 ? state.name : def.name,
      code: def.code,
      quality: def.quality,
      level: owned.level,
      maxHp,
      hp: maxHp,
      atk: Math.round(stats.atk * atkMult),
      def: Math.round(stats.def * defMult),
      mag: Math.round(stats.mag * magMult),
      magicName: magicDef?.name || 'Cửu Thiên Thần Công',
      magicScope: magicDef?.scope ?? 0,
      magicElement: magicDef?.element ?? 1,
      magicPower: (magicDef?.basePower || 25) + (equippedMagic?.level || 1) * 4,
    });
  });
  return units;
}

export function buildEnemySquad(
  npcId: number,
  stageLevel: number,
  count: number,
  difficulty: number,
  powerMultiplier = 1
): BattleUnit[] {
  const mainNpc = NPCS[String(npcId)] || Object.values(NPCS)[0];
  const squadSize = Math.max(1, Math.min(8, count));
  const units: BattleUnit[] = [];

  // Smooth linear-curve level growth matching computeHeroStats (no quadratic explosion)
  const lvScale = 1 + Math.max(0, stageLevel - 1) * 0.11;

  for (let i = 0; i < squadSize; i++) {
    const isBoss = i === 0 && difficulty >= 1;
    const isElite = i === 1 && difficulty >= 2;
    const mult = isBoss
      ? 1.28 + difficulty * 0.14
      : isElite
      ? 1.08 + difficulty * 0.08
      : 0.82 + (i % 3) * 0.06;
    const baseHp = Math.min(900, Math.max(240, mainNpc.hp * 0.85 + mainNpc.hpG * 1.4));
    const baseAtk = Math.min(280, Math.max(75, mainNpc.atk * 0.82 + mainNpc.atkG * 1.1));
    const baseDef = Math.min(160, Math.max(40, mainNpc.def * 0.78 + mainNpc.defG * 0.9));
    const baseMag = Math.min(240, Math.max(60, mainNpc.mag * 0.82 + mainNpc.magG * 1.1));

    const maxHp = Math.max(240, Math.round(baseHp * lvScale * mult * powerMultiplier));
    const atk = Math.max(70, Math.round(baseAtk * lvScale * mult * powerMultiplier));
    const df = Math.max(38, Math.round(baseDef * lvScale * mult * powerMultiplier));
    const mag = Math.max(55, Math.round(baseMag * lvScale * mult * powerMultiplier));

    units.push({
      uid: `enemy_${i}_${npcId}`,
      side: 'enemy',
      slot: i,
      name: i === 0 ? mainNpc.name : `${mainNpc.name} ${i === 1 ? 'Hộ Vệ' : 'Tiểu Yêu'}`,
      code: mainNpc.code,
      quality: isBoss ? Math.min(5, Math.max(3, mainNpc.quality)) : Math.max(1, mainNpc.quality - 1),
      level: stageLevel,
      maxHp,
      hp: maxHp,
      atk,
      def: df,
      mag,
      magicName: isBoss ? 'Yêu Pháp Phá Thiên' : isElite ? 'Huyết Sát Trảm' : 'Âm Phong Trảo',
      magicScope: isBoss && difficulty >= 2 ? 1 : 0,
      magicElement: (npcId + i) % 4 + 1,
      magicPower: isBoss ? 36 + Math.min(28, stageLevel) : isElite ? 28 : 22,
    });
  }
  return units;
}

export interface EventEnemySpec {
  uid: string;
  name: string;
  code: string;
  quality?: number;
  levelOffset?: number;
  hpWeight?: number;
  atkWeight?: number;
  magicName?: string;
  magicScope?: number;
  magicElement?: number;
  magicPower?: number;
}

/**
 * Scales event/activity enemy squads cleanly relative to the player's real active formation stats,
 * so every mode stays fair and engaging from Lv.1 to Lv.100+.
 */
export function buildScaledEventSquad(
  state: PlayerState,
  specs: EventEnemySpec[],
  difficultyRatio = 0.85
): BattleUnit[] {
  const playerUnits = buildPlayerBattleUnits(state);
  const pCount = Math.max(1, playerUnits.length);
  const avgHp = playerUnits.reduce((s, u) => s + u.maxHp, 0) / pCount || 650;
  const avgAtk = playerUnits.reduce((s, u) => s + u.atk, 0) / pCount || 180;
  const avgDef = playerUnits.reduce((s, u) => s + u.def, 0) / pCount || 95;
  const avgMag = playerUnits.reduce((s, u) => s + u.mag, 0) / pCount || 160;

  // Balance total squad HP/ATK when enemy count differs from player formation size
  const countFactor = Math.min(2.4, Math.max(0.75, Math.sqrt(pCount / Math.max(1, specs.length))));

  return specs.map((sp, idx) => {
    const hpW = sp.hpWeight ?? (idx === 0 ? 1.25 : 0.85);
    const atkW = sp.atkWeight ?? (idx === 0 ? 1.05 : 0.82);
    const maxHp = Math.max(300, Math.round(avgHp * difficultyRatio * countFactor * hpW));
    const atk = Math.max(75, Math.round(avgAtk * difficultyRatio * atkW));
    const def = Math.max(40, Math.round(avgDef * difficultyRatio * 0.88 * atkW));
    const mag = Math.max(65, Math.round(avgMag * difficultyRatio * atkW));

    return {
      uid: sp.uid,
      side: 'enemy',
      slot: idx,
      name: sp.name,
      code: sp.code,
      quality: sp.quality ?? (idx === 0 ? 4 : 3),
      level: Math.max(1, state.level + (sp.levelOffset ?? 0)),
      maxHp,
      hp: maxHp,
      atk,
      def,
      mag,
      magicName: sp.magicName || 'Tiên Đạo Tuyệt Kỹ',
      magicScope: sp.magicScope ?? (idx === 0 ? 1 : 0),
      magicElement: sp.magicElement ?? ((idx % 4) + 1),
      magicPower: sp.magicPower ?? (idx === 0 ? 36 : 26),
    };
  });
}

export function simulateBattle(
  playerUnits: BattleUnit[],
  enemyUnits: BattleUnit[]
): BattleSimulation {
  const players = playerUnits.map((u) => ({ ...u }));
  const enemies = enemyUnits.map((u) => ({ ...u }));
  const initialPlayers = playerUnits.map((u) => ({ ...u }));
  const initialEnemies = enemyUnits.map((u) => ({ ...u }));

  const playerPower = players.reduce((acc, u) => acc + computeUnitPower(u), 0);
  const enemyPower = enemies.reduce((acc, u) => acc + computeUnitPower(u), 0);
  const playerFirst = playerPower >= enemyPower;

  const events: BattleEvent[] = [];

  for (let round = 1; round <= 20; round++) {
    const aliveP = () => players.filter((u) => u.hp > 0);
    const aliveE = () => enemies.filter((u) => u.hp > 0);
    if (aliveP().length === 0 || aliveE().length === 0) break;

    const maxSlots = Math.max(players.length, enemies.length);
    for (let s = 0; s < maxSlots; s++) {
      if (playerFirst) {
        const p = players[s];
        if (p && p.hp > 0 && aliveE().length > 0) events.push(executeAction(round, p, aliveE()));
        if (aliveE().length === 0) break;
        const e = enemies[s];
        if (e && e.hp > 0 && aliveP().length > 0) events.push(executeAction(round, e, aliveP()));
        if (aliveP().length === 0) break;
      } else {
        const e = enemies[s];
        if (e && e.hp > 0 && aliveP().length > 0) events.push(executeAction(round, e, aliveP()));
        if (aliveP().length === 0) break;
        const p = players[s];
        if (p && p.hp > 0 && aliveE().length > 0) events.push(executeAction(round, p, aliveE()));
        if (aliveE().length === 0) break;
      }
    }
  }

  const remainingP = players.filter((u) => u.hp > 0).length;
  const remainingE = enemies.filter((u) => u.hp > 0).length;
  const win = remainingE === 0 && remainingP > 0;
  let stars = 0;
  if (win) {
    const lost = players.length - remainingP;
    stars = lost === 0 ? 3 : lost === 1 ? 2 : 1;
  }

  return { initialPlayers, initialEnemies, events, win, stars, playerFirst, playerPower, enemyPower };
}

function executeAction(round: number, attacker: BattleUnit, defenders: BattleUnit[]): BattleEvent {
  const triggerSkill = Math.random() < 0.34;
  const isAoE = triggerSkill && attacker.magicScope === 1;
  const chosenTargets = isAoE
    ? defenders.slice(0, 3)
    : [defenders[Math.floor(Math.random() * defenders.length)]];

  const targets = chosenTargets.map((target) => {
    const variance = 0.9 + Math.random() * 0.22;
    const isCrit = Math.random() < 0.18;
    const baseOffense = triggerSkill
      ? attacker.atk * 0.85 + attacker.mag * (0.45 + attacker.magicPower / 100)
      : attacker.atk;
    const rawDmg = Math.max(
      Math.round(attacker.atk * 0.22),
      Math.round((baseOffense - target.def * 0.48) * variance * (isCrit ? 1.55 : 1) * (isAoE ? 0.78 : 1))
    );
    const damage = Math.max(15, rawDmg);
    target.hp = Math.max(0, target.hp - damage);
    return {
      uid: target.uid,
      name: target.name,
      damage,
      isCrit,
      hpAfter: target.hp,
      killed: target.hp === 0,
    };
  });

  return {
    round,
    attackerUid: attacker.uid,
    attackerSide: attacker.side,
    attackerName: attacker.name,
    isSkill: triggerSkill,
    skillName: triggerSkill ? attacker.magicName : undefined,
    skillElement: triggerSkill ? attacker.magicElement : undefined,
    skillScope: triggerSkill ? attacker.magicScope : undefined,
    targets,
  };
}
