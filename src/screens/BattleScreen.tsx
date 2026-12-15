import React, { useEffect, useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  QUALITY_META,
  STARTER_PROFILES,
  getBattleBg,
  getHeroAvatar,
  getHeroFullBody,
  spriteUrl,
} from '../data/gameDb';
import { audioEngine } from '../engine/audio';
import { buildPlayerBattleUnits, simulateBattle } from '../engine/combat';
import type { BattleEvent, BattleUnit } from '../types/game';

interface FloatingDmg {
  id: number;
  targetUid: string;
  damage: number;
  isCrit: boolean;
}

const OUTLINE_DARK =
  '-1px -1px 0 #1a0c04, 1px -1px 0 #1a0c04, -1px 1px 0 #1a0c04, 1px 1px 0 #1a0c04, 0 2px 3px rgba(0,0,0,0.85)';

export const BattleScreen: React.FC = () => {
  const { state, activeBattle, finishBattle } = useGame();

  const sim = useMemo(() => {
    if (!activeBattle) return null;
    const players = buildPlayerBattleUnits(state, activeBattle.liudaoBuffs);
    return simulateBattle(players, activeBattle.enemies);
  }, [activeBattle, state]);

  const [dialogIdx, setDialogIdx] = useState(0);
  const hasDialog = Boolean(activeBattle?.dialogs && activeBattle.dialogs.length > 0);
  const [inDialog, setInDialog] = useState(hasDialog);

  const [stepIdx, setStepIdx] = useState(-1);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [finished, setFinished] = useState(false);

  const [players, setPlayers] = useState<BattleUnit[]>(() => sim?.initialPlayers || []);
  const [enemies, setEnemies] = useState<BattleUnit[]>(() => sim?.initialEnemies || []);
  const [activeAttacker, setActiveAttacker] = useState<{
    uid: string;
    side: 'player' | 'enemy';
    code: string;
    name: string;
    skillName?: string;
    element?: number;
  } | null>(null);
  const [shakingUids, setShakingUids] = useState<Set<string>>(new Set());
  const [floatingDmgs, setFloatingDmgs] = useState<FloatingDmg[]>([]);
  const [crimsonWash, setCrimsonWash] = useState<number>(0);
  const [roundNum, setRoundNum] = useState(1);

  useEffect(() => {
    if (!sim || inDialog || finished) return;
    const delay = speed === 2 ? 420 : 800;

    const timer = setTimeout(() => {
      const next = stepIdx + 1;
      if (next >= sim.events.length) {
        setFinished(true);
        setActiveAttacker(null);
        audioEngine.playSfx(sim.win ? 'win' : 'fail');
        return;
      }

      const ev: BattleEvent = sim.events[next];
      setStepIdx(next);
      setRoundNum(ev.round);
      const casterUnit =
        (ev.attackerSide === 'player' ? sim.initialPlayers : sim.initialEnemies).find(
          (u) => u.uid === ev.attackerUid
        );
      setActiveAttacker({
        uid: ev.attackerUid,
        side: ev.attackerSide,
        code: casterUnit?.code || 'friend001',
        name: casterUnit?.name || '',
        skillName: ev.isSkill ? ev.skillName : undefined,
        element: ev.skillElement || 1,
      });

      if (ev.isSkill && ev.skillName) {
        setCrimsonWash(next + 1);
        const sfxMap = ['skill_magic', 'skill_fire', 'skill_water', 'skill_thunder', 'skill_magic'] as const;
        audioEngine.playSfx(sfxMap[ev.skillElement || 0] || 'skill_magic');
      } else {
        audioEngine.playSfx('hit');
      }

      const hitSet = new Set<string>(ev.targets.map((t) => t.uid));
      setShakingUids(hitSet);

      const newDmgs = ev.targets.map((t, i) => ({
        id: next * 10 + i,
        targetUid: t.uid,
        damage: t.damage,
        isCrit: t.isCrit,
      }));
      setFloatingDmgs(newDmgs);

      const applyHp = (list: BattleUnit[]) =>
        list.map((u) => {
          const hit = ev.targets.find((t) => t.uid === u.uid);
          return hit ? { ...u, hp: hit.hpAfter } : u;
        });

      setPlayers((prev) => applyHp(prev));
      setEnemies((prev) => applyHp(prev));
    }, delay);

    return () => clearTimeout(timer);
  }, [sim, inDialog, finished, stepIdx, speed]);

  if (!activeBattle || !sim) return null;

  const profile = STARTER_PROFILES[state.starterIdx] || STARTER_PROFILES[1];
  const bossUnit = enemies[0] || activeBattle.enemies[0];
  const rowCount = Math.max(players.length, enemies.length, 8);

  const handleSkip = () => {
    const lastPlayers = sim.initialPlayers.map((u) => ({ ...u }));
    const lastEnemies = sim.initialEnemies.map((u) => ({ ...u }));
    for (const ev of sim.events) {
      for (const t of ev.targets) {
        const p = lastPlayers.find((x) => x.uid === t.uid);
        if (p) p.hp = t.hpAfter;
        const e = lastEnemies.find((x) => x.uid === t.uid);
        if (e) e.hp = t.hpAfter;
      }
    }
    setPlayers(lastPlayers);
    setEnemies(lastEnemies);
    setActiveAttacker(null);
    setFinished(true);
    audioEngine.playSfx(sim.win ? 'win' : 'fail');
  };

  const handleReplay = () => {
    setPlayers(sim.initialPlayers.map((u) => ({ ...u })));
    setEnemies(sim.initialEnemies.map((u) => ({ ...u })));
    setStepIdx(-1);
    setRoundNum(1);
    setActiveAttacker(null);
    setShakingUids(new Set());
    setFloatingDmgs([]);
    setFinished(false);
    audioEngine.playSfx('click');
  };

  const renderFighterCard = (u: BattleUnit | undefined, side: 'player' | 'enemy') => {
    const isLeft = side === 'player';
    if (!u) {
      return <div style={{ height: '100%' }} />;
    }

    const qm = QUALITY_META[u.quality] || QUALITY_META[3];
    const hpPct = Math.max(0, Math.round((u.hp / Math.max(1, u.maxHp)) * 100));
    const dead = u.hp <= 0;
    const isAttacking = activeAttacker?.uid === u.uid;
    const isShaking = shakingUids.has(u.uid);
    const dmg = floatingDmgs.find((d) => d.targetUid === u.uid);

    const animClass = isAttacking
      ? isLeft
        ? 'anim-lunge-right'
        : 'anim-lunge-left'
      : isShaking
      ? 'anim-shake'
      : '';

    return (
      <div
        key={u.uid}
        className={animClass}
        style={{
          position: 'relative',
          height: '100%',
          display: 'flex',
          flexDirection: isLeft ? 'row' : 'row-reverse',
          alignItems: 'center',
          gap: 6,
          padding: isLeft ? '3px 4px 3px 7px' : '3px 7px 3px 4px',
          borderRadius: 5,
          background: isShaking
            ? 'linear-gradient(90deg, rgba(239,68,68,0.52), rgba(254,226,226,0.78))'
            : isAttacking
            ? 'linear-gradient(90deg, rgba(254,240,138,0.85), rgba(253,224,71,0.55))'
            : 'linear-gradient(180deg, rgba(255,250,240,0.82) 0%, rgba(236,222,198,0.76) 100%)',
          border: isAttacking
            ? '1.5px solid #f59e0b'
            : isShaking
            ? '1.5px solid #dc2626'
            : '1px solid rgba(120, 72, 34, 0.55)',
          boxShadow: isAttacking
            ? '0 0 12px rgba(250,204,21,0.85)'
            : '0 1px 3px rgba(0,0,0,0.28)',
          opacity: dead ? 0.36 : 1,
          filter: dead ? 'grayscale(1)' : 'none',
          transition: 'opacity 0.22s ease, background 0.16s ease',
        }}
      >
        {/* Outer Text Block: Hero Name + HP Number + Sleek HP Bar */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: isLeft ? 'flex-start' : 'flex-end',
            gap: 2,
          }}
        >
          <div
            style={{
              fontWeight: 800,
              fontSize: 11.5,
              color: isLeft ? '#3b1206' : '#7f1d1d',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100%',
              lineHeight: 1.15,
            }}
          >
            {u.name}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexDirection: isLeft ? 'row' : 'row-reverse',
              gap: 4,
              fontSize: 11,
              fontWeight: 900,
              color: '#b91c1c',
              lineHeight: 1,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: hpPct > 35 ? '#dc2626' : '#7f1d1d',
                display: 'inline-block',
              }}
            />
            <span>{u.hp}</span>
          </div>

          {/* Compact HP Bar inside card */}
          <div
            style={{
              width: '100%',
              height: 4,
              borderRadius: 2,
              background: 'rgba(30, 18, 10, 0.35)',
              overflow: 'hidden',
              marginTop: 1,
            }}
          >
            <div
              style={{
                width: `${hpPct}%`,
                height: '100%',
                marginLeft: isLeft ? 0 : 'auto',
                background:
                  hpPct > 35
                    ? 'linear-gradient(90deg, #16a34a, #4ade80)'
                    : 'linear-gradient(90deg, #b91c1c, #ef4444)',
                transition: 'width 0.22s ease',
              }}
            />
          </div>
        </div>

        {/* Inner Facing Square Portrait (Exact Đại Minh Chủ Video Style 00:13-00:19) */}
        <div
          style={{
            height: '88%',
            aspectRatio: '1 / 1',
            maxHeight: 50,
            maxWidth: 50,
            borderRadius: 6,
            border: `2px solid ${qm.border}`,
            background: '#1c0f08',
            overflow: 'hidden',
            flexShrink: 0,
            boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
          }}
        >
          <img
            src={getHeroAvatar(u.code)}
            alt={u.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: isLeft ? 'none' : 'scaleX(-1)',
            }}
          />
        </div>

        {/* Crisp Elemental Impact Ring + 4-Point Star Flare + Bold Damage Number */}
        {dmg && (
          <div
            key={dmg.id}
            style={{
              position: 'absolute',
              top: '44%',
              left: '50%',
              zIndex: 35,
              pointerEvents: 'none',
            }}
          >
            {/* Expanding Shockwave Ring */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: dmg.isCrit ? 62 : 46,
                height: dmg.isCrit ? 62 : 46,
                borderRadius: '50%',
                border: dmg.isCrit ? '2.5px solid #fde047' : '2px solid rgba(254,240,138,0.9)',
                boxShadow: dmg.isCrit
                  ? '0 0 14px rgba(250,204,21,0.95), inset 0 0 10px rgba(239,68,68,0.8)'
                  : '0 0 10px rgba(249,115,22,0.85)',
                animation: 'impactRingPop 0.42s ease-out forwards',
              }}
            />
            {/* Crisp 4-Point Star Impact Core */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: dmg.isCrit ? 48 : 34,
                height: dmg.isCrit ? 48 : 34,
                background:
                  'radial-gradient(circle, #ffffff 0%, rgba(254,240,138,0.95) 28%, rgba(249,115,22,0.55) 58%, transparent 78%)',
                clipPath:
                  'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)',
                animation: 'impactStarFlash 0.36s ease-out forwards',
              }}
            />
            {/* Floating Damage Number + CRIT Tag */}
            <div
              style={{
                position: 'relative',
                animation: 'dmgFloat 0.72s ease-out forwards',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {dmg.isCrit && (
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 900,
                    letterSpacing: 0.6,
                    color: '#fef08a',
                    background: 'linear-gradient(90deg, #991b1b, #dc2626)',
                    border: '1px solid #fde047',
                    borderRadius: 4,
                    padding: '0 5px',
                    marginBottom: -3,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.8)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  BẠO KÍCH
                </span>
              )}
              <span
                style={{
                  fontWeight: 900,
                  fontSize: dmg.isCrit ? 26 : 21,
                  color: dmg.isCrit ? '#fde047' : '#ff3b30',
                  WebkitTextStroke: dmg.isCrit ? '1.3px #7f1d1d' : '1.2px #290404',
                  textShadow: dmg.isCrit
                    ? '0 2px 6px rgba(0,0,0,0.95), 0 0 12px rgba(249,115,22,0.95)'
                    : '0 2px 4px rgba(0,0,0,0.95)',
                  whiteSpace: 'nowrap',
                }}
              >
                -{dmg.damage.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundImage: `url(${getBattleBg(activeBattle.bgIndex)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '6px 6px 6px',
        overflow: 'hidden',
      }}
    >
      {/* Subtle Battle Mist */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(232,226,216,0.46) 0%, rgba(210,198,186,0.32) 55%, rgba(45,32,26,0.58) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* CINEMATIC ELEMENTAL SKILL VFX + HERO CUT-IN RIBBON (Crisp, No Blurry Bars, No Emojis, No SVG Sticks) */}
      {activeAttacker?.skillName && !finished && (() => {
        const el = activeAttacker.element ?? 1;
        const theme =
          el === 2
            ? {
                name: 'LÔI PHÁP',
                ring: '#38bdf8',
                glow: 'rgba(14,165,233,0.75)',
                wash: 'radial-gradient(circle at 50% 48%, rgba(56,189,248,0.34) 0%, rgba(12,74,110,0.22) 52%, transparent 80%)',
                strip: 'linear-gradient(90deg, rgba(8,47,73,0.96) 0%, rgba(3,105,161,0.92) 55%, rgba(8,47,73,0.45) 100%)',
                border: '#7dd3fc',
                sealBg: '#0284c7',
                text: '#e0f2fe',
              }
            : el === 3
            ? {
                name: 'PHẬT QUANG',
                ring: '#facc15',
                glow: 'rgba(192,132,252,0.78)',
                wash: 'radial-gradient(circle at 50% 48%, rgba(250,204,21,0.32) 0%, rgba(126,34,206,0.24) 54%, transparent 80%)',
                strip: 'linear-gradient(90deg, rgba(59,7,100,0.96) 0%, rgba(126,34,206,0.9) 55%, rgba(59,7,100,0.45) 100%)',
                border: '#fde047',
                sealBg: '#7e22ce',
                text: '#fef08a',
              }
            : {
                name: 'TUYỆT KỸ',
                ring: '#f97316',
                glow: 'rgba(234,88,12,0.8)',
                wash: 'radial-gradient(circle at 50% 48%, rgba(251,146,60,0.34) 0%, rgba(153,27,27,0.24) 54%, transparent 80%)',
                strip: 'linear-gradient(90deg, rgba(69,10,10,0.96) 0%, rgba(153,27,27,0.92) 55%, rgba(69,10,10,0.45) 100%)',
                border: '#fde047',
                sealBg: '#b91c1c',
                text: '#fef08a',
              };
        const fromLeft = activeAttacker.side === 'player';

        return (
          <div
            key={`fx_${crimsonWash}_${stepIdx}`}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 32,
              pointerEvents: 'none',
              overflow: 'hidden',
              animation: 'arenaMicroShake 0.34s ease-out',
            }}
          >
            {/* Elemental Ambient Wash */}
            <div style={{ position: 'absolute', inset: 0, background: theme.wash }} />

            {/* Crisp Rotating Sacred Mandala / Dharma Halo Ring */}
            <div
              style={{
                position: 'absolute',
                top: '48%',
                left: '50%',
                width: 220,
                height: 220,
                borderRadius: '50%',
                border: `2px solid ${theme.border}`,
                boxShadow: `0 0 26px ${theme.glow}, inset 0 0 22px ${theme.glow}`,
                background: `repeating-conic-gradient(from 0deg, ${theme.glow} 0deg 10deg, transparent 10deg 30deg)`,
                WebkitMaskImage: 'radial-gradient(circle, transparent 42%, black 46%, black 68%, transparent 74%)',
                maskImage: 'radial-gradient(circle, transparent 42%, black 46%, black 68%, transparent 74%)',
                animation: `skillMandalaSpin ${speed === 2 ? '0.42s' : '0.72s'} ease-out forwards`,
              }}
            />

            {/* Crisp Expanding Shockwave Ring */}
            <div
              style={{
                position: 'absolute',
                top: '48%',
                left: '50%',
                width: 170,
                height: 170,
                borderRadius: '50%',
                border: `2.5px solid ${theme.ring}`,
                boxShadow: `0 0 20px ${theme.glow}`,
                animation: `skillShockwave ${speed === 2 ? '0.38s' : '0.62s'} ease-out forwards`,
              }}
            />

            {/* Cinematic Hero Cut-In Ribbon with Full-Body Transparent Cutout */}
            <div
              style={{
                position: 'absolute',
                top: '44%',
                left: 0,
                right: 0,
                height: 76,
                display: 'flex',
                flexDirection: fromLeft ? 'row' : 'row-reverse',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: fromLeft ? '0 18px 0 8px' : '0 8px 0 18px',
                background: theme.strip,
                borderTop: `2px solid ${theme.border}`,
                borderBottom: `2px solid ${theme.border}`,
                boxShadow: `0 8px 28px rgba(0,0,0,0.75), 0 0 22px ${theme.glow}`,
                animation: `${fromLeft ? 'skillCutInLeft' : 'skillCutInRight'} ${speed === 2 ? '0.42s' : '0.76s'} cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              }}
            >
              {/* Full-Body Casting Hero Cutout Bursting Out of the Ribbon */}
              <img
                src={getHeroFullBody(activeAttacker.code)}
                alt={activeAttacker.name}
                style={{
                  width: 112,
                  height: 142,
                  objectFit: 'contain',
                  objectPosition: 'center top',
                  transform: fromLeft ? 'translateY(-6px)' : 'scaleX(-1) translateY(-6px)',
                  filter: `drop-shadow(0 0 12px ${theme.glow}) drop-shadow(0 6px 10px rgba(0,0,0,0.85))`,
                  flexShrink: 0,
                }}
              />

              {/* Gold-Embossed Calligraphy Skill Name + Cinnabar Seal */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: fromLeft ? 'flex-start' : 'flex-end',
                  padding: '0 8px',
                  minWidth: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      background: theme.sealBg,
                      border: `1px solid ${theme.border}`,
                      color: '#fffbeb',
                      fontSize: 9.5,
                      fontWeight: 900,
                      letterSpacing: 0.8,
                      padding: '1px 6px',
                      borderRadius: 3,
                    }}
                  >
                    {theme.name}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#fde68a', textShadow: '0 1px 3px #000' }}>
                    {activeAttacker.name}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                    fontWeight: 900,
                    fontSize: 22,
                    letterSpacing: 0.5,
                    color: theme.text,
                    WebkitTextStroke: '0.8px #1c0b05',
                    textShadow: `0 0 14px ${theme.glow}, 0 3px 6px rgba(0,0,0,0.95)`,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                    marginTop: 2,
                  }}
                >
                  {activeAttacker.skillName}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Floating Circular 1X / 2X Speed Button at Top-Right */}
      <button
        onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
        style={{
          position: 'absolute',
          top: 6,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 40,
          width: 34,
          height: 34,
          borderRadius: '50%',
          border: '2px solid #fef08a',
          background: 'radial-gradient(circle at 35% 35%, #ea580c, #991b1b)',
          color: '#fffbeb',
          fontWeight: 900,
          fontSize: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.65)',
          cursor: 'pointer',
        }}
        title="Đổi tốc độ trận đấu"
      >
        {speed}X
      </button>

      {/* Authentic Top Leader Bar: Player Leader (Left) vs Enemy Leader (Right) — Screenshot 7 */}
      <div
        style={{
          position: 'relative',
          zIndex: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '2px 2px 5px',
          gap: 44,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1 }}>
          <div style={{ width: 38, height: 38, borderRadius: '50%', border: '2px solid #facc15', overflow: 'hidden', background: '#1c0f08', flexShrink: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.65)' }}>
            <img src={getHeroAvatar(players[0]?.code || profile.code)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <span style={{ fontSize: 12.5, fontWeight: 900, color: '#fffbeb', textShadow: OUTLINE_DARK, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {players[0]?.name || state.name}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: 12.5, fontWeight: 900, color: '#fecaca', textShadow: OUTLINE_DARK, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'right' }}>
            {enemies[0]?.name || activeBattle.title}
          </span>
          <div style={{ width: 38, height: 38, borderRadius: '50%', border: '2px solid #ef4444', overflow: 'hidden', background: '#1c0f08', flexShrink: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.65)' }}>
            <img src={getHeroAvatar(enemies[0]?.code || 'monster001')} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      </div>

      {/* CENTER: 8-Row Đại Minh Chủ Face-off Cards (Portraits Facing Center!) */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          flex: 1,
          display: 'grid',
          gridTemplateRows: `repeat(${rowCount}, minmax(0, 1fr))`,
          gap: 4,
          overflow: 'hidden',
        }}
      >
        {Array.from({ length: rowCount }).map((_, idx) => (
          <div
            key={idx}
            style={{
              display: 'grid',
              gridTemplateColumns: '46% 8% 46%',
              alignItems: 'stretch',
              minHeight: 0,
            }}
          >
            {renderFighterCard(players[idx], 'player')}
            <div />
            {renderFighterCard(enemies[idx], 'enemy')}
          </div>
        ))}
      </div>

      {/* BOTTOM BAR: Player Avatar + Tiên Lực | Center "Bỏ qua" | Enemy Tiên Lực + Avatar (Exact Video 00:19 & 01:19) */}
      <div
        style={{
          position: 'relative',
          zIndex: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 5,
          gap: 6,
          height: 50,
        }}
      >
        {/* Left: Player Avatar + Tiên Lực + Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, flex: 1 }}>
          <img
            src={getHeroAvatar(profile.code)}
            alt={state.name}
            style={{
              width: 38,
              height: 38,
              borderRadius: 6,
              border: '2px solid #facc15',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10.5, fontWeight: 900, color: '#fde047', textShadow: OUTLINE_DARK, lineHeight: 1.1 }}>
              Tiên Lực: {sim.playerPower.toLocaleString()}
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: '#ffffff',
                textShadow: OUTLINE_DARK,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {state.name}{' '}
              {sim.playerFirst && (
                <span style={{ color: '#38bdf8', fontWeight: 900, fontSize: 10 }}>• Đánh Trước</span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Classic Red-Gold "Bỏ qua" Button (Video 00:19) */}
        <button
          onClick={handleSkip}
          style={{
            padding: '7px 16px',
            borderRadius: 6,
            border: '2px solid #fde047',
            background: 'linear-gradient(180deg, #dc2626 0%, #7f1d1d 100%)',
            color: '#fffbeb',
            fontWeight: 900,
            fontSize: 12.5,
            textShadow: '0 1px 2px #000',
            boxShadow: '0 3px 8px rgba(0,0,0,0.65)',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          Bỏ qua
        </button>

        {/* Right: Enemy Tiên Lực + Name + Boss Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5, minWidth: 0, flex: 1 }}>
          <div style={{ minWidth: 0, textAlign: 'right' }}>
            <div style={{ fontSize: 10.5, fontWeight: 900, color: '#fca5a5', textShadow: OUTLINE_DARK, lineHeight: 1.1 }}>
              Khí thế: {sim.enemyPower.toLocaleString()}
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: '#ffffff',
                textShadow: OUTLINE_DARK,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {!sim.playerFirst ? '⚡ ' : ''}{activeBattle.title}
            </div>
          </div>
          <img
            src={getHeroAvatar(bossUnit?.code || 'monster001')}
            alt={activeBattle.title}
            style={{
              width: 38,
              height: 38,
              borderRadius: 6,
              border: '2px solid #dc2626',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
        </div>
      </div>

      {/* Pre-battle Story Dialog */}
      {inDialog && activeBattle.dialogs && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.62)',
            zIndex: 45,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: 14,
          }}
        >
          <div className="mhv-panel" style={{ padding: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 900, color: '#fde047', marginBottom: 6 }}>
              {activeBattle.dialogs[dialogIdx]?.side === 1 ? state.name : activeBattle.title}
            </div>
            <p style={{ fontSize: 13.5, color: '#fef3c7', lineHeight: 1.5, minHeight: 44 }}>
              “{activeBattle.dialogs[dialogIdx]?.text}”
            </p>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <button onClick={() => setInDialog(false)} className="mhv-btn mhv-btn-dark" style={{ fontSize: 12 }}>
                Bỏ qua
              </button>
              <button
                onClick={() => {
                  if (dialogIdx + 1 < activeBattle.dialogs!.length) {
                    setDialogIdx((i) => i + 1);
                  } else {
                    setInDialog(false);
                  }
                }}
                className="mhv-btn mhv-btn-gold"
                style={{ fontSize: 12.5 }}
              >
                {dialogIdx + 1 < activeBattle.dialogs.length ? 'Tiếp tục ▸' : 'Khai Chiến ⚔️'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Authentic Đại Minh Chủ Settlement Overlay (00:20 & 01:21: Xem lại + Đồng ý) */}
      {finished && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: sim.win
              ? 'radial-gradient(circle at 50% 35%, rgba(127,29,29,0.88), rgba(16,6,4,0.94))'
              : 'radial-gradient(circle at 50% 35%, rgba(30,41,59,0.88), rgba(9,9,11,0.95))',
            zIndex: 55,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            className="mhv-panel"
            style={{
              width: '100%',
              padding: 18,
              textAlign: 'center',
              borderColor: sim.win ? '#facc15' : '#94a3b8',
              boxShadow: sim.win ? '0 0 36px rgba(250,204,21,0.45)' : '0 0 28px rgba(100,116,139,0.4)',
            }}
          >
            <img
              src={spriteUrl(sim.win ? 'vn_bg_zhandou_04.png' : 'vn_bg_zhandou_05.png')}
              alt={sim.win ? 'Đại Thắng' : 'Thất Bại'}
              style={{ width: 156, height: 'auto', margin: '0 auto 6px', display: 'block' }}
            />

            <div style={{ fontSize: 13, fontWeight: 800, color: '#fde68a', marginBottom: 4 }}>
              Hiệp đấu: <strong>{roundNum}</strong> • Đánh giá:{' '}
              <span style={{ color: '#facc15', fontSize: 16 }}>
                {'★'.repeat(sim.win ? sim.stars : 0)}
                {'☆'.repeat(3 - (sim.win ? sim.stars : 0))}
              </span>
            </div>

            {sim.win ? (
              <div
                style={{
                  background: 'rgba(15, 7, 3, 0.82)',
                  border: '1px solid #926227',
                  borderRadius: 10,
                  padding: 11,
                  marginTop: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                <div style={{ color: '#f8fafc' }}>🪙 Bạc: +{activeBattle.rewards.coin.toLocaleString()}</div>
                <div style={{ color: '#4ade80' }}>✨ Kinh nghiệm: +{activeBattle.rewards.exp.toLocaleString()} EXP</div>
                {activeBattle.rewards.merit ? (
                  <div style={{ color: '#c084fc' }}>☸️ Công Đức: +{activeBattle.rewards.merit}</div>
                ) : null}
                {activeBattle.rewards.dollar ? (
                  <div style={{ color: '#fde047' }}>💎 Vàng thưởng: +{activeBattle.rewards.dollar} Vàng</div>
                ) : null}
                {activeBattle.rewards.dropEquipId ? (
                  <div style={{ color: '#38bdf8' }}>🎁 Rơi Trang Bị mới vào Hành Trang!</div>
                ) : null}
              </div>
            ) : (
              <p style={{ fontSize: 12.5, color: '#e5d0b1', margin: '10px 0' }}>
                Đối thủ quá mạnh! Hãy vào <strong>Tiên Trận</strong> để Tăng Cấp, Đột Phá Hoàng Kim hoặc cường hóa Trang Bị rồi tái chiến.
              </p>
            )}

            {/* Video 00:20 & 01:21 Dual Buttons: Xem lại | Đồng ý */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
              <button
                onClick={handleReplay}
                className="mhv-btn mhv-btn-dark"
                style={{ padding: '10px 12px', fontSize: 14 }}
              >
                Xem lại
              </button>
              <button
                onClick={() => finishBattle(activeBattle, sim.win, sim.stars)}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: '10px 12px', fontSize: 14 }}
              >
                Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
