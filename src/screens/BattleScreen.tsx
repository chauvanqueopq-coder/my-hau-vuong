import React, { useEffect, useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  QUALITY_META,
  STARTER_PROFILES,
  getBattleBg,
  getHeroAvatar,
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
      setActiveAttacker({
        uid: ev.attackerUid,
        side: ev.attackerSide,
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

        {/* Inline Glowing Skill Callout on Attacker Row (Video 00:14-00:19) */}
        {isAttacking && activeAttacker?.skillName && (
          <div
            key={`sk_${stepIdx}`}
            style={{
              position: 'absolute',
              top: '50%',
              left: isLeft ? '10%' : undefined,
              right: isLeft ? undefined : '10%',
              transform: 'translateY(-50%)',
              zIndex: 30,
              pointerEvents: 'none',
              padding: '2px 8px',
              borderRadius: 6,
              background: 'rgba(12, 22, 42, 0.86)',
              border: '1.5px solid #38bdf8',
              color: '#7dd3fc',
              fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
              fontWeight: 900,
              fontSize: 12.5,
              textShadow: '0 0 8px #0ea5e9, 0 1px 2px #000',
              whiteSpace: 'nowrap',
              boxShadow: '0 0 14px rgba(56,189,248,0.7)',
            }}
          >
            ✦ {activeAttacker.skillName}
          </div>
        )}

        {/* Fiery Hit Burst + Bold Damage Number */}
        {dmg && (
          <div
            key={dmg.id}
            style={{
              position: 'absolute',
              top: '42%',
              left: '50%',
              zIndex: 35,
              pointerEvents: 'none',
              animation: 'dmgFloat 0.72s ease-out forwards',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 74,
                height: 58,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(255,244,170,0.95) 0%, rgba(239,68,68,0.82) 45%, rgba(220,38,38,0) 76%)',
                zIndex: -1,
              }}
            />
            <span
              style={{
                fontWeight: 900,
                fontSize: dmg.isCrit ? 26 : 22,
                color: '#ff2e2e',
                WebkitTextStroke: '1.3px #290404',
                textShadow: '0 2px 5px rgba(0,0,0,0.95), 0 0 10px rgba(251,146,60,0.95)',
                whiteSpace: 'nowrap',
              }}
            >
              -{dmg.damage}
            </span>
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
      {/* Subtle Battle Mist + Skill Crimson Splash Wash (Video 00:14-00:19) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(232,226,216,0.48) 0%, rgba(210,198,186,0.34) 55%, rgba(45,32,26,0.58) 100%)',
          pointerEvents: 'none',
        }}
      />
      {crimsonWash > 0 && !finished && (
        <div
          key={`wash_${crimsonWash}`}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 20,
            pointerEvents: 'none',
            background:
              'radial-gradient(circle at 50% 45%, rgba(220,38,38,0.34) 0%, rgba(249,115,22,0.16) 46%, transparent 76%)',
            animation: 'skillBanner 0.58s ease-out forwards',
          }}
        >
          {/* Celestial Light Pillars + Blooming Lotus Halo (Screenshot 8 style, no SVG sticks) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 24,
              left: '20%',
              width: 34,
              background:
                'linear-gradient(180deg, rgba(186,230,253,0.75) 0%, rgba(56,189,248,0.45) 60%, rgba(244,114,182,0.22) 100%)',
              filter: 'blur(5px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 18,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 58,
              background:
                'linear-gradient(180deg, rgba(254,249,195,0.85) 0%, rgba(56,189,248,0.52) 55%, rgba(244,114,182,0.3) 100%)',
              filter: 'blur(6px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 24,
              right: '20%',
              width: 34,
              background:
                'linear-gradient(180deg, rgba(186,230,253,0.75) 0%, rgba(56,189,248,0.45) 60%, rgba(244,114,182,0.22) 100%)',
              filter: 'blur(5px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 34,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 170,
              height: 48,
              borderRadius: '50%',
              background:
                'radial-gradient(ellipse at center, rgba(251,207,232,0.92) 0%, rgba(244,114,182,0.65) 45%, rgba(56,189,248,0.35) 75%, transparent 100%)',
              boxShadow: '0 0 24px rgba(244,114,182,0.75)',
            }}
          />
        </div>
      )}

      {/* Fiery Calligraphy Ultimate Skill Banner (Screenshot 11: "Như Lai Thần Chưởng" style) */}
      {activeAttacker?.skillName && !finished && (
        <div
          key={`ult_${stepIdx}`}
          style={{
            position: 'absolute',
            top: '44%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 38,
            pointerEvents: 'none',
            width: '92%',
            textAlign: 'center',
            padding: '7px 14px',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(153,27,27,0.88) 18%, rgba(234,88,12,0.92) 50%, rgba(153,27,27,0.88) 82%, transparent 100%)',
            borderTop: '1.5px solid rgba(254,240,138,0.85)',
            borderBottom: '1.5px solid rgba(254,240,138,0.85)',
            boxShadow: '0 0 26px rgba(249,115,22,0.85)',
            animation: 'skillBanner 0.65s ease-out forwards',
          }}
        >
          <span
            style={{
              fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
              fontWeight: 900,
              fontSize: 22,
              letterSpacing: 0.6,
              color: '#fef08a',
              WebkitTextStroke: '1px #7f1d1d',
              textShadow: '0 0 12px #f97316, 0 2px 5px #000',
              whiteSpace: 'nowrap',
            }}
          >
            🔥 {activeAttacker.skillName} 🔥
          </span>
        </div>
      )}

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
