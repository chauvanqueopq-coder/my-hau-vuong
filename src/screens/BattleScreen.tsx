import React, { useEffect, useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  QUALITY_META,
  STARTER_PROFILES,
  getBattleBg,
  getHeroAvatar,
  getHeroBattleStrip,
  spriteUrl,
} from '../data/gameDb';
import { SpriteFxPlayer, pickSkillFxKey } from '../components/SpriteFxPlayer';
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
  const [roundBanner, setRoundBanner] = useState<number | null>(null);

  useEffect(() => {
    if (!sim || inDialog || finished) return;
    if (stepIdx === -1) {
      audioEngine.playRoundSfx(1);
      setRoundBanner(1);
      const bTimer = setTimeout(() => setRoundBanner(null), 650);
      const delay = speed === 2 ? 420 : 800;
      const timer = setTimeout(() => {
        const next = 0;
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
          audioEngine.playSkillSfx(ev.skillName, ev.skillElement);
        } else {
          audioEngine.playSfx('hit');
        }
        setShakingUids(new Set<string>(ev.targets.map((t) => t.uid)));
        setFloatingDmgs(ev.targets.map((t, i) => ({ id: next * 10 + i, targetUid: t.uid, damage: t.damage, isCrit: t.isCrit })));
        const applyHp = (list: BattleUnit[]) =>
          list.map((u) => {
            const hit = ev.targets.find((t) => t.uid === u.uid);
            return hit ? { ...u, hp: hit.hpAfter } : u;
          });
        setPlayers((prev) => applyHp(prev));
        setEnemies((prev) => applyHp(prev));
      }, delay);
      return () => {
        clearTimeout(bTimer);
        clearTimeout(timer);
      };
    }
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
      if (ev.round !== roundNum) {
        setRoundNum(ev.round);
        audioEngine.playRoundSfx(ev.round);
        setRoundBanner(ev.round);
        setTimeout(() => setRoundBanner(null), 650);
      }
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
        audioEngine.playSkillSfx(ev.skillName, ev.skillElement);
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
  const rowCount = Math.max(players.length, enemies.length, 5);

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
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: isLeft ? 'flex-start' : 'flex-end',
          borderTop: '1px solid rgba(45, 28, 12, 0.35)',
          background: isShaking
            ? 'radial-gradient(ellipse at center, rgba(239,68,68,0.38) 0%, transparent 78%)'
            : isAttacking
            ? 'radial-gradient(ellipse at center, rgba(254,240,138,0.35) 0%, transparent 78%)'
            : 'transparent',
          opacity: dead ? 0.32 : 1,
          filter: dead ? 'grayscale(1)' : 'none',
          transition: 'opacity 0.22s ease, background 0.16s ease',
          overflow: 'visible',
        }}
      >
        {/* Authentic Original Open Battle Strip Cutout (*_c.png) — Screenshot 7 */}
        <img
          src={getHeroBattleStrip(u.code)}
          alt={u.name}
          style={{
            position: 'absolute',
            bottom: 4,
            left: isLeft ? 4 : undefined,
            right: isLeft ? undefined : 4,
            height: '95%',
            maxWidth: '78%',
            objectFit: 'contain',
            objectPosition: 'center bottom',
            transform: isLeft ? 'none' : 'scaleX(-1)',
            filter: isAttacking
              ? 'drop-shadow(0 0 8px rgba(254,240,138,0.95))'
              : 'drop-shadow(0 2px 3px rgba(0,0,0,0.45))',
            pointerEvents: 'none',
          }}
        />

        {/* Hero Name (Outer Bottom Corner) + HP Number (Inner Side) — Exact Screenshot 7 */}
        <div
          style={{
            position: 'relative',
            zIndex: 6,
            width: '100%',
            display: 'flex',
            flexDirection: isLeft ? 'row' : 'row-reverse',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            padding: '0 4px 2px',
            gap: 4,
          }}
        >
          <span
            style={{
              fontWeight: 900,
              fontSize: 11.5,
              color: '#ffffff',
              textShadow: OUTLINE_DARK,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '68%',
              lineHeight: 1.15,
            }}
          >
            {u.name}
          </span>
          <span
            style={{
              fontWeight: 900,
              fontSize: 11.5,
              color: hpPct > 35 ? '#ffffff' : '#fecaca',
              textShadow: OUTLINE_DARK,
              lineHeight: 1.15,
              flexShrink: 0,
            }}
          >
            {u.hp}
          </span>
        </div>

        {/* Crisp Horizontal Green HP Bar Along Bottom Edge (Screenshot 7) */}
        <div
          style={{
            position: 'relative',
            zIndex: 6,
            width: '100%',
            height: 4.5,
            background: 'rgba(18, 12, 8, 0.58)',
            borderTop: '0.5px solid rgba(0,0,0,0.65)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${hpPct}%`,
              height: '100%',
              marginLeft: isLeft ? 0 : 'auto',
              background:
                hpPct > 35
                  ? 'linear-gradient(90deg, #22c55e, #86efac)'
                  : 'linear-gradient(90deg, #dc2626, #f87171)',
              transition: 'width 0.22s ease',
            }}
          />
        </div>

        {/* Original APK Hit Spark Animation (PUGONGSHOUJI / PUGONGDAOGUANG) + Floating Damage */}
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
            <SpriteFxPlayer
              fxKey={activeAttacker?.skillName ? 'normal_hit' : 'normal_slash'}
              width={116}
              height={116}
              fps={speed === 2 ? 34 : 24}
              flipX={!isLeft}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                transform: 'translate(-50%, -50%)',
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
      {/* Subtle Bright Mist Tint (Screenshot 7 luminous mountain sky) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(255,252,240,0.22) 0%, rgba(236,248,244,0.12) 55%, rgba(24,38,34,0.34) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* 100% AUTHENTIC ORIGINAL APK SKILL ANIMATION + CLEAN FLOATING CALLIGRAPHY TITLE (Screenshots 7 & 8) */}
      {activeAttacker?.skillName && !finished && (() => {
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
            }}
          >
            {/* Authentic Original APK Frame-by-Frame Skill Sprite Sheet Animation */}
            <SpriteFxPlayer
              fxKey={pickSkillFxKey(activeAttacker.skillName, activeAttacker.element)}
              width={420}
              height={420}
              fps={speed === 2 ? 34 : 22}
              flipX={!fromLeft}
              style={{
                position: 'absolute',
                top: '50%',
                left: fromLeft ? '64%' : '36%',
                transform: 'translate(-50%, -50%)',
                zIndex: 34,
              }}
            />

            {/* Clean Floating Fiery Calligraphy Skill Title (Screenshot 11 style — no dark box) */}
            <div
              style={{
                position: 'absolute',
                top: '44%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 36,
                textAlign: 'center',
                animation: `skillBanner ${speed === 2 ? '0.42s' : '0.72s'} ease-out forwards`,
              }}
            >
              <div
                style={{
                  fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                  fontWeight: 900,
                  fontSize: 24,
                  letterSpacing: 0.6,
                  color: '#fde047',
                  WebkitTextStroke: '1.3px #7f1d1d',
                  textShadow: '0 0 12px #f97316, 0 3px 6px rgba(0,0,0,0.92)',
                  whiteSpace: 'nowrap',
                }}
              >
                {activeAttacker.skillName}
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
              Tiên Lực: {sim.enemyPower.toLocaleString()}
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
              {!sim.playerFirst && (
                <span style={{ color: '#38bdf8', fontWeight: 900, fontSize: 10 }}>Đánh Trước • </span>
              )}
              {activeBattle.title}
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
                {dialogIdx + 1 < activeBattle.dialogs.length ? 'Tiếp tục ▸' : 'Khai Chiến '}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Round Transition Banner (Hiệp 1 / Hiệp 2 / Hiệp 3 Quyết Chiến!) */}
      {roundBanner && !finished && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 42,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            background:
              roundBanner >= 3
                ? 'radial-gradient(circle, rgba(185,28,28,0.28) 0%, rgba(127,29,29,0.52) 100%)'
                : 'none',
          }}
        >
          <div
            style={{
              padding: '8px 28px',
              borderRadius: 99,
              border: `2px solid ${roundBanner >= 3 ? '#f87171' : '#fde047'}`,
              background:
                roundBanner >= 3
                  ? 'linear-gradient(90deg, rgba(69,10,10,0.92), rgba(153,27,27,0.95), rgba(69,10,10,0.92))'
                  : 'linear-gradient(90deg, rgba(69,26,3,0.9), rgba(146,64,14,0.94), rgba(69,26,3,0.9))',
              color: '#fef08a',
              fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
              fontWeight: 900,
              fontSize: 20,
              textShadow: '0 2px 6px #000',
              boxShadow: '0 8px 24px rgba(0,0,0,0.65)',
            }}
          >
            {roundBanner >= 3 ? `HIỆP ${roundBanner} • QUYẾT CHIẾN!` : `HIỆP ${roundBanner}`}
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
              padding: 16,
              textAlign: 'center',
              borderColor: sim.win ? '#facc15' : '#94a3b8',
              boxShadow: sim.win ? '0 0 36px rgba(250,204,21,0.45)' : '0 0 28px rgba(100,116,139,0.4)',
            }}
          >
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
              <img
                src={spriteUrl(sim.win ? 'vn_bg_zhandou_04.png' : 'vn_bg_zhandou_05.png')}
                alt={sim.win ? 'Đại Thắng' : 'Thất Bại'}
                style={{ width: 156, height: 'auto', display: 'block', position: 'relative', zIndex: 2 }}
              />
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 3, pointerEvents: 'none' }}>
                <SpriteFxPlayer fxKey={sim.win ? 'ui_win' : 'ui_lose'} width={280} height={220} fps={22} />
              </div>
            </div>

            {/* 3-Star Rating Row */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, margin: '4px 0 6px' }}>
              {[1, 2, 3].map((s) => (
                <span
                  key={s}
                  style={{
                    fontSize: 26,
                    color: sim.win && s <= sim.stars ? '#facc15' : '#57534e',
                    textShadow: sim.win && s <= sim.stars ? '0 0 12px rgba(250,204,21,0.9), 0 2px 3px #000' : 'none',
                  }}
                >
                  ★
                </span>
              ))}
            </div>

            <div style={{ fontSize: 12, fontWeight: 800, color: '#fde68a', marginBottom: 4 }}>
              Tổng số hiệp: <strong>{roundNum}</strong>
            </div>

            {sim.win ? (
              <>
                <div
                  style={{
                    background: 'rgba(15, 7, 3, 0.82)',
                    border: '1px solid #926227',
                    borderRadius: 10,
                    padding: 10,
                    marginTop: 8,
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 6,
                    fontSize: 12.5,
                    fontWeight: 800,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, color: '#f8fafc' }}>
                    <img src={spriteUrl('ic_006.png')} alt="Bạc" style={{ width: 18, height: 18 }} />
                    <span>+{activeBattle.rewards.coin.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, color: '#4ade80' }}>
                    <span>EXP</span>
                    <span>+{activeBattle.rewards.exp.toLocaleString()}</span>
                  </div>
                  {activeBattle.rewards.merit ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, color: '#c084fc' }}>
                      <img src={spriteUrl('item007_b.png')} alt="CĐ" style={{ width: 18, height: 18 }} />
                      <span>+{activeBattle.rewards.merit} CĐ</span>
                    </div>
                  ) : null}
                  {activeBattle.rewards.dollar ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, color: '#fde047' }}>
                      <img src={spriteUrl('ic_005.png')} alt="Vàng" style={{ width: 18, height: 18 }} />
                      <span>+{activeBattle.rewards.dollar}</span>
                    </div>
                  ) : null}
                  {activeBattle.rewards.dropEquipId ? (
                    <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, color: '#38bdf8' }}>
                      <img src={spriteUrl('item004_b.png')} alt="Rơi đồ" style={{ width: 18, height: 18 }} />
                      <span>Rơi Trang Bị mới vào Hành Trang!</span>
                    </div>
                  ) : null}
                </div>

                {/* Participating Heroes EXP Strip (FightSettlementCellWin) */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 9, flexWrap: 'wrap' }}>
                  {sim.initialPlayers.slice(0, 6).map((u) => (
                    <div key={u.uid} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                      <img
                        src={getHeroAvatar(u.code)}
                        alt={u.name}
                        style={{ width: 38, height: 38, borderRadius: '50%', border: '2px solid #f59e0b', objectFit: 'cover' }}
                      />
                      <span style={{ fontSize: 9.5, fontWeight: 900, color: '#4ade80' }}>
                        +{Math.round(activeBattle.rewards.exp / Math.max(1, sim.initialPlayers.length))}
                      </span>
                    </div>
                  ))}
                </div>
              </>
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
