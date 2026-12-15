import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { SpriteFxPlayer } from '../components/SpriteFxPlayer';
import {
  COLLECTION_AWARDS,
  HERO_MAP,
  LEVEL_AWARDS,
  TASKS,
  TEMPLE_TASKS,
  TOWER_LEVELS,
  rawUrl,
  spriteUrl,
} from '../data/gameDb';
import { buildScaledEventSquad } from '../engine/combat';
import type { BattleUnit } from '../types/game';

export const TempleScreen: React.FC = () => {
  const { state, navigate, prayTemple, completeTempleTask, upgradeTower, collectTowerMerit, startBattle, showToast } = useGame();
  const [sub, setSub] = useState<'wish' | 'tower' | 'pray' | 'rob'>('wish');
  const todayKey = new Date().toISOString().slice(0, 10);
  const [robRuns, setRobRuns] = useState<number>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('mhv_temple_rob_v1') || '{}');
      return raw.date === todayKey ? Number(raw.runs || 0) : 0;
    } catch {
      return 0;
    }
  });
  const [swipeTask, setSwipeTask] = useState<(typeof TEMPLE_TASKS)[number] | null>(null);
  const [shakeTask, setShakeTask] = useState<(typeof TEMPLE_TASKS)[number] | null>(null);
  const [shakeProgress, setShakeProgress] = useState(0);
  const [demonHp, setDemonHp] = useState(100);
  const [slashFlash, setSlashFlash] = useState(false);
  const [thankYouText, setThankYouText] = useState<string | null>(null);

  const curTower = TOWER_LEVELS.find((t) => t.level === state.towerLevel) || TOWER_LEVELS[1];
  const nextTower = TOWER_LEVELS.find((t) => t.level === state.towerLevel + 1);
  const believerGoal = Math.max(1500, state.templeLevel * 1500);
  const believerPct = Math.min(100, Math.round((state.believers / believerGoal) * 100));

  const startIdx = (state.templeTasksDoneToday * 3) % Math.max(1, TEMPLE_TASKS.length - 3);
  const activeTasks = TEMPLE_TASKS.slice(startIdx, startIdx + 3);

  const startSwipeExorcism = (task: (typeof TEMPLE_TASKS)[number]) => {
    setShakeTask(null);
    setSwipeTask(task);
    setDemonHp(100);
    setThankYouText(null);
  };

  const startShakeBlessing = (task: (typeof TEMPLE_TASKS)[number]) => {
    setSwipeTask(null);
    setShakeTask(task);
    setShakeProgress(0);
    setThankYouText(null);
  };

  const handleShakeBless = () => {
    if (!shakeTask || shakeProgress >= 100) return;
    setSlashFlash(true);
    setTimeout(() => setSlashFlash(false), 120);
    const nextP = Math.min(100, shakeProgress + 34);
    setShakeProgress(nextP);
    if (nextP >= 100) {
      completeTempleTask(shakeTask.id);
      setThankYouText('Đã Hiển Linh Ban Phúc — Đa Tạ Đại Tiên!');
      setTimeout(() => {
        setShakeTask(null);
      }, 1050);
    }
  };

  const handleSwipeStrike = () => {
    if (!swipeTask || demonHp <= 0) return;
    setSlashFlash(true);
    setTimeout(() => setSlashFlash(false), 120);
    const nextHp = Math.max(0, demonHp - 25);
    setDemonHp(nextHp);
    if (nextHp === 0) {
      completeTempleTask(swipeTask.id);
      setThankYouText('Đa Tạ Đại Tiên!');
      setTimeout(() => {
        setSwipeTask(null);
      }, 1100);
    }
  };

  const launchTempleBattle = (task: (typeof TEMPLE_TASKS)[number]) => {
    completeTempleTask(task.id);
    const enemies: BattleUnit[] = buildScaledEventSquad(
      state,
      [
        {
          uid: `tt_${task.id}_1`,
          name: `Yêu Thú Quấy Phá (${task.npcName})`,
          code: 'monster003',
          quality: 3,
          levelOffset: 0,
          hpWeight: 1.05,
          atkWeight: 0.85,
          magicName: 'Yêu Phong Quấy Nhiễu',
          magicScope: 0,
          magicElement: 1,
          magicPower: 26,
        },
      ],
      0.72
    );
    startBattle({
      mode: 'campaign',
      title: `Trừ Yêu Cứu Dân • ${task.npcName}`,
      subtitle: 'Nhiệm Vụ Thần Miếu',
      bgIndex: 5,
      staminaCost: 0,
      rewards: { coin: 12000, exp: 500, merit: 80 },
      enemies,
    });
  };

  const templeBg =
    state.templeLevel >= 6
      ? 'ui/shenmiao/disable/bg_shenmiao_05.png'
      : state.templeLevel >= 3
        ? 'ui/shenmiao/disable/bg_shenmiao_07.png'
        : 'ui/shenmiao/disable/bg_shenmiao_06.png';

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${rawUrl(templeBg)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {/* Authentic Temple Header Plaque (Screenshots 10 & 13) */}
      <div className="mhv-panel" style={{ padding: '10px 12px', textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-block',
            background: 'linear-gradient(180deg, #5c2d12 0%, #3b1808 100%)',
            border: '2px solid #f59e0b',
            borderRadius: 10,
            padding: '3px 16px',
            color: '#fef08a',
            fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
            fontWeight: 900,
            fontSize: 15,
            boxShadow: '0 3px 8px rgba(0,0,0,0.5)',
          }}
        >
          Thần Miếu của {state.name} • LV.{state.templeLevel}
        </div>

        {/* Green Believer Progress Bar (1000/1500 style) */}
        <div
          style={{
            marginTop: 7,
            height: 18,
            borderRadius: 99,
            background: '#1c0f08',
            border: '1.5px solid #92400e',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: `${believerPct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #16a34a 0%, #4ade80 100%)',
              transition: 'width 0.3s ease',
            }}
          />
          <span
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 900,
              color: '#fffbeb',
              textShadow: '0 1px 3px #000',
            }}
          >
            Tín đồ: {state.believers.toLocaleString()} / {believerGoal.toLocaleString()}
          </span>
        </div>

        <div
          style={{
            marginTop: 6,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 4,
            fontSize: 11,
            fontWeight: 900,
            color: '#fde68a',
          }}
        >
          <span style={{ color: '#fca5a5' }}>Máu +{state.templeLevel * 45}</span>
          <span style={{ color: '#4ade80' }}>Công +{state.templeLevel * 18}</span>
          <span style={{ color: '#93c5fd' }}>Thủ +{state.templeLevel * 12}</span>
          <span style={{ color: '#fde047' }}>Pháp +{state.templeLevel * 15}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginTop: 8 }}>
          <button onClick={() => setSub('wish')} className={`mhv-btn ${sub === 'wish' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ padding: '6px 4px', fontSize: 11 }}>
            Cầu Nguyện ({state.templeTasksDoneToday}/10)
          </button>
          <button onClick={() => setSub('tower')} className={`mhv-btn ${sub === 'tower' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ padding: '6px 4px', fontSize: 11 }}>
            Công Đức Tháp
          </button>
          <button onClick={() => setSub('pray')} className={`mhv-btn ${sub === 'pray' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ padding: '6px 4px', fontSize: 11 }}>
            Bái Phật ({state.prayedToday}/3)
          </button>
        </div>
      </div>

      {/* Interactive Dream-Cloud Hall + Authentic Kneeling Villager & "Quản Lí" Orb (Screenshots 10 & 13) */}
      {sub === 'wish' && (
        <div
          style={{
            position: 'relative',
            borderRadius: 12,
            border: '2px solid #92400e',
            background: 'radial-gradient(circle at 50% 34%, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.72) 42%, rgba(28,15,6,0.38) 100%)',
            padding: '12px 10px 8px',
            textAlign: 'center',
            boxShadow: '0 6px 16px rgba(0,0,0,0.45)',
            userSelect: 'none',
            minHeight: 168,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Original Red Circular "Quản Lí" Orb on Right Edge */}
          <button
            onClick={() => setSub('tower')}
            title="Quản Lí Thần Miếu"
            style={{
              position: 'absolute',
              right: 8,
              top: 10,
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              zIndex: 6,
            }}
          >
            <img
              src={spriteUrl('vn_bt_shenmiao_normal01.png')}
              alt="Quản Lí"
              style={{ width: 66, height: 66, objectFit: 'contain', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.6))' }}
            />
          </button>
          {swipeTask ? (
            <div
              onClick={handleSwipeStrike}
              onPointerMove={(e) => {
                if (e.buttons === 1) handleSwipeStrike();
              }}
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                padding: '6px 4px',
              }}
            >
              {/* Demon HP bar in cloud */}
              <div style={{ width: '82%', maxWidth: 240, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: '#991b1b' }}>Yêu Quái</span>
                <div style={{ flex: 1, height: 11, borderRadius: 99, background: '#292524', border: '1px solid #78350f', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${demonHp}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #dc2626, #22c55e)',
                      transition: 'width 0.12s ease',
                    }}
                  />
                </div>
              </div>

              <img
                src={spriteUrl('monster003_d.png')}
                alt="Yêu Quái"
                style={{
                  width: 82,
                  height: 82,
                  objectFit: 'contain',
                  transform: slashFlash ? 'scale(0.88) rotate(-8deg)' : 'scale(1)',
                  filter: slashFlash ? 'brightness(1.8) drop-shadow(0 0 12px #ef4444)' : 'drop-shadow(0 4px 8px rgba(0,0,0,0.45))',
                  transition: 'transform 0.1s ease',
                }}
              />

              <div
                style={{
                  fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                  fontWeight: 900,
                  fontSize: 20,
                  color: '#0369a1',
                  textShadow: '0 0 6px #fff, 0 2px 3px rgba(0,0,0,0.25)',
                }}
              >
                {demonHp > 0 ? 'Vuốt... vuốt để Trừ Yêu!' : 'Đa Tạ Đại Tiên!'}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#57534e' }}>
                Chạm hoặc kéo nhanh vào yêu quái ({swipeTask.npcName})
              </div>
            </div>
          ) : shakeTask ? (
            <div
              onClick={handleShakeBless}
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                padding: '6px 4px',
              }}
            >
              <div style={{ width: '82%', maxWidth: 240, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: '#0369a1' }}>Linh Lực</span>
                <div style={{ flex: 1, height: 11, borderRadius: 99, background: '#292524', border: '1px solid #0284c7', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${shakeProgress}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #0284c7, #fde047)',
                      transition: 'width 0.14s ease',
                    }}
                  />
                </div>
              </div>

              <img
                src={spriteUrl('book001_b.png')}
                alt="Lắc Ban Phúc"
                style={{
                  width: 78,
                  height: 78,
                  objectFit: 'contain',
                  transform: slashFlash ? 'rotate(-14deg) scale(1.12)' : 'rotate(4deg)',
                  filter: slashFlash ? 'drop-shadow(0 0 14px #facc15)' : 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))',
                  transition: 'transform 0.1s ease',
                }}
              />

              <div
                style={{
                  fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                  fontWeight: 900,
                  fontSize: 20,
                  color: '#0369a1',
                  textShadow: '0 0 6px #fff, 0 2px 3px rgba(0,0,0,0.25)',
                }}
              >
                {shakeProgress < 100 ? 'Lắc... Lắc để Ban Phúc!' : 'Đa Tạ Đại Tiên!'}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#57534e' }}>
                Chạm liên tục để lắc cuộn thiên thư ban phúc cho {shakeTask.npcName}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: '100%' }}>
              <div
                style={{
                  background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.9) 70%, transparent 100%)',
                  padding: '6px 18px',
                  borderRadius: 99,
                  maxWidth: '78%',
                }}
              >
                <div
                  style={{
                    fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                    fontWeight: 900,
                    fontSize: 17,
                    color: '#1c1917',
                    textShadow: '0 1px 0 #fff',
                  }}
                >
                  {thankYouText || 'Đa Tạ Đại Tiên!'}
                </div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#5c3310' }}>
                  Chọn nguyện vọng bên dưới để Hiển Linh hoặc Vuốt Trừ Yêu!
                </div>
              </div>
              {/* Original APK Kneeling Villager Sprite + Rising Incense Smoke (ui_xianghuo) */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img
                  src={spriteUrl(`rw_shenmiao_0${(state.templeTasksDoneToday % 5) + 1}.png`)}
                  alt="Tín Đồ Cầu Nguyện"
                  style={{
                    width: 92,
                    height: 92,
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.55))',
                  }}
                />
                <div style={{ position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%)', pointerEvents: 'none', opacity: 0.85 }}>
                  <SpriteFxPlayer fxKey="ui_xianghuo" width={120} height={120} fps={16} loop />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {sub === 'wish' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {activeTasks.map((t) => {
            const specialHero = t.specialHeroId ? HERO_MAP.get(t.specialHeroId) : undefined;
            const hasSpecial = Boolean(specialHero && state.heroes.some((h) => h.heroId === specialHero.id));
            return (
              <div key={t.id} className="mhv-panel" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 900, fontSize: 13.5, color: '#fde047' }}>
                    {t.type === 0 ? '[Trừ Yêu] ' : '[Cầu Phúc] '}{t.npcName}
                  </span>
                  {specialHero && (
                    <span style={{ fontSize: 10.5, color: hasSpecial ? '#4ade80' : '#fed7aa', fontWeight: 700 }}>
                      {hasSpecial ? `✓ ${specialHero.name} (x2)` : `Gợi ý: ${specialHero.name}`}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11.5, color: '#fef3c7', lineHeight: 1.45, fontStyle: 'italic' }}>
                  “{t.request}”
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: '#86efac', fontWeight: 700 }}>
                    +{t.believerGain * 10 * (hasSpecial ? 2 : 1)} Tín đồ • +{t.meritGain * 25 * (hasSpecial ? 2 : 1)} Công Đức
                  </span>
                  {t.type === 0 ? (
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button
                        disabled={state.templeTasksDoneToday >= 10}
                        onClick={() => startSwipeExorcism(t)}
                        className="mhv-btn mhv-btn-gold"
                        style={{ padding: '5px 9px', fontSize: 11 }}
                      >
                        Vuốt
                      </button>
                      <button
                        disabled={state.templeTasksDoneToday >= 10}
                        onClick={() => launchTempleBattle(t)}
                        className="mhv-btn"
                        style={{ padding: '5px 9px', fontSize: 11 }}
                      >
                        Đánh
                      </button>
                    </div>
                  ) : (
                    <button
                      disabled={state.templeTasksDoneToday >= 10}
                      onClick={() => startShakeBlessing(t)}
                      className="mhv-btn mhv-btn-gold"
                      style={{ padding: '5px 11px', fontSize: 11.5 }}
                    >
                      Lắc Ban Phúc
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {sub === 'tower' && (
        <div className="mhv-panel" style={{ padding: 14, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 16, fontWeight: 900, color: '#fde047' }}>
            CÔNG ĐỨC THÁP — CẤP {state.towerLevel} / 100
          </div>
          <img src={spriteUrl('item007_b.png')} alt="Công Đức Tháp" style={{ width: 64, height: 64, margin: '0 auto', objectFit: 'contain' }} />
          <div style={{ fontSize: 12.5, color: '#fef3c7' }}>
            Sản lượng hiện tại: <strong style={{ color: '#4ade80' }}>+{curTower?.meritProduce || 100} Công Đức / lượt</strong> (Còn {Math.max(0, 5 - state.towerCollectedToday)}/5 lượt thu hôm nay)
          </div>
          <button
            disabled={state.towerCollectedToday >= 5}
            onClick={collectTowerMerit}
            className="mhv-btn mhv-btn-emerald"
            style={{ width: '100%', padding: 11, fontSize: 13.5 }}
          >
            {state.towerCollectedToday >= 5 ? 'Đã Thu Hoạch Đủ Hôm Nay' : `Thu Hoạch Công Đức (+${curTower?.meritProduce || 100} CĐ)`}
          </button>

          {nextTower && (
            <div style={{ padding: 10, borderRadius: 8, background: 'rgba(0,0,0,0.45)', border: '1px solid #b45309', fontSize: 12 }}>
              <div style={{ color: '#fde68a', fontWeight: 800 }}>
                Thăng Cấp {nextTower.level}: Sản lượng +{nextTower.meritProduce} CĐ/lượt
              </div>
              <div style={{ color: '#fed7aa', fontSize: 11, marginTop: 3 }}>
                Yêu cầu: Thần Miếu Cấp {nextTower.templeReq} • Chi phí: {nextTower.coinCost.toLocaleString()} Bạc
              </div>
              <button onClick={upgradeTower} className="mhv-btn mhv-btn-gold" style={{ width: '100%', marginTop: 8, padding: 9, fontSize: 13 }}>
                Thăng Cấp Công Đức Tháp
              </button>
            </div>
          )}
        </div>
      )}

      {sub === 'pray' && (
        <div className="mhv-panel" style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: '#fef08a', marginBottom: 6 }}>
            Bái Lạy Phật Tổ ({state.prayedToday}/3 hôm nay)
          </div>
          <p style={{ fontSize: 12, color: '#d6b88d', marginBottom: 14 }}>
            Mỗi lần bái lạy tăng +600 Tín đồ, +12.000 Bạc và +150 Công Đức để Hóa Thần Tiên Hữu.
          </p>
          <button
            onClick={prayTemple}
            disabled={state.prayedToday >= 3}
            className="mhv-btn mhv-btn-gold"
            style={{ width: '100%', padding: '12px 18px', fontSize: 15 }}
          >
            {state.prayedToday >= 3 ? 'Đã Bái Lạy Đủ Hôm Nay' : 'Dâng Hương Bái Phật'}
          </button>
        </div>
      )}
      {sub === 'rob' && (() => {
        const rivals = [
          { id: 1, name: 'Miếu Hắc Phong', leader: 'Hắc Hùng Tinh', code: 'friend066', lv: state.level + 1, believers: 420, coin: 16000 },
          { id: 2, name: 'Miếu Hỏa Diệm', leader: 'Hồng Hài Nhi', code: 'friend048', lv: state.level + 3, believers: 680, coin: 24000 },
          { id: 3, name: 'Miếu Động Bàn Tơ', leader: 'Nhện Tinh-Đỏ', code: 'friend029', lv: state.level + 4, believers: 850, coin: 32000 },
          { id: 4, name: 'Miếu Đông Hải', leader: 'Đông Hải Long Vương', code: 'friend028', lv: state.level + 6, believers: 1200, coin: 46000 },
        ];
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div className="mhv-panel" style={{ padding: 9, textAlign: 'center', fontSize: 11.5, color: '#fde68a' }}>
              <b>Cướp Tín Đồ Thần Miếu</b> — Khiêu chiến miếu đối thủ để đoạt Tín Đồ, Bạc & Công Đức!
            </div>
            {rivals.map((rv) => (
              <div
                key={rv.id}
                className="mhv-panel"
                style={{ padding: 9, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 9 }}
              >
                <img
                  src={spriteUrl(`${rv.code}_d.png`)}
                  alt={rv.leader}
                  style={{ width: 46, height: 46, borderRadius: '50%', border: '2px solid #f59e0b', objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 900, fontSize: 13, color: '#fde047' }}>{rv.name}</div>
                  <div style={{ fontSize: 11, color: '#fed7aa' }}>Hộ Pháp: {rv.leader} (Lv.{rv.lv})</div>
                  <div style={{ fontSize: 10.5, color: '#86efac' }}>
                    Đoạt +{rv.believers} Tín đồ • +{rv.coin.toLocaleString()} Bạc
                  </div>
                </div>
                <button
                  disabled={robRuns >= 5}
                  onClick={() => {
                    if (robRuns >= 5) {
                      showToast('Hôm nay đã hết 5/5 lượt Cướp Tín Đồ Thần Miếu!');
                      return;
                    }
                    const nextRob = robRuns + 1;
                    setRobRuns(nextRob);
                    try {
                      localStorage.setItem('mhv_temple_rob_v1', JSON.stringify({ date: todayKey, runs: nextRob }));
                    } catch {
                      // ignore
                    }
                    startBattle({
                      mode: 'duobao',
                      title: `Cướp Tín Đồ • ${rv.name}`,
                      subtitle: `Đánh bại ${rv.leader} đoạt +${rv.believers} Tín Đồ`,
                      bgIndex: 5,
                      staminaCost: 0,
                      rewards: { coin: rv.coin, exp: 700, merit: 140 },
                      enemies: buildScaledEventSquad(
                        state,
                        [
                          {
                            uid: `rob_${rv.id}`,
                            name: rv.leader,
                            code: rv.code,
                            quality: 4,
                            levelOffset: 0,
                            hpWeight: 1.15,
                            atkWeight: 0.9,
                            magicName: 'Hộ Miếu Thần Uy',
                            magicScope: 1,
                            magicElement: 1,
                            magicPower: 30,
                          },
                        ],
                        0.78
                      ),
                    });
                  }}
                  className="mhv-btn mhv-btn-gold"
                  style={{ padding: '6px 11px', fontSize: 11.5, flexShrink: 0 }}
                >
                  Cướp
                </button>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Bottom Row of 6 Rolled Red-Scroll Quick Tabs (Screenshots 10 & 13) */}
      <div
        style={{
          marginTop: 'auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 4,
          paddingTop: 6,
        }}
      >
        {[
          { label: 'Xếp hạng', onClick: () => navigate('arena') },
          { label: 'Hộ Pháp', onClick: () => navigate('formation') },
          { label: 'Cướp', onClick: () => setSub('rob') },
          { label: 'Tụ Bảo', onClick: () => navigate('adventure') },
          { label: 'Kim Thân', onClick: () => navigate('heroes') },
          { label: 'Phù Đồ', onClick: () => setSub('tower') },
        ].map((item) => (
          <button
            key={item.label}
            onClick={item.onClick}
            style={{
              position: 'relative',
              padding: '8px 2px',
              borderRadius: 5,
              borderTop: '2px solid #991b1b',
              borderBottom: '2px solid #7f1d1d',
              borderLeft: '4px solid #dc2626',
              borderRight: '4px solid #b91c1c',
              background: 'linear-gradient(180deg, #fde68a 0%, #f59e0b 60%, #d97706 100%)',
              color: '#450a0a',
              fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
              fontWeight: 900,
              fontSize: 10,
              cursor: 'pointer',
              boxShadow: '0 3px 6px rgba(0,0,0,0.55)',
              whiteSpace: 'nowrap',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export const TasksScreen: React.FC = () => {
  const { state, claimTask, claimLevelAward, claimCollectionAward } = useGame();
  const [tab, setTab] = useState<'tasks' | 'level' | 'collection'>('tasks');
  const clearedCount = Object.keys(state.clearedLevels).length;
  const uniqueHeroes = new Set(state.heroes.map((h) => h.heroId)).size;

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${rawUrl('ui/system/disable/bg_renwu_001.png')})`,
        backgroundSize: 'cover',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <div className="mhv-panel" style={{ overflow: 'hidden' }}>
        <div className="mhv-section-header">
          <span className="mhv-title">NHIỆM VỤ & THÀNH TỰU</span>
          <span style={{ fontSize: 11.5, color: '#fde68a' }}>Lv.{state.level} • {uniqueHeroes} Tướng</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, padding: 8 }}>
          <button onClick={() => setTab('tasks')} className={`mhv-btn ${tab === 'tasks' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11 }}>
            Nhiệm Vụ
          </button>
          <button onClick={() => setTab('level')} className={`mhv-btn ${tab === 'level' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11 }}>
            Mốc Cấp Độ
          </button>
          <button onClick={() => setTab('collection')} className={`mhv-btn ${tab === 'collection' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11 }}>
            Đồ Giám
          </button>
        </div>
      </div>

      {tab === 'tasks' &&
        TASKS.slice(0, 18).map((t, idx) => {
          const claimed = state.claimedTasks.includes(t.id);
          const unlocked = idx === 0 || clearedCount >= idx || state.level >= idx + 4;
          return (
            <div
              key={t.id}
              className="mhv-panel"
              style={{
                padding: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                opacity: claimed ? 0.6 : 1,
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: '#fef08a' }}>{t.name}</div>
                <div style={{ fontSize: 11.5, color: '#e5d0b1', marginTop: 2 }}>{t.desc}</div>
                <div style={{ fontSize: 11, color: '#4ade80', marginTop: 4, fontWeight: 700 }}>
                  Thưởng: +{t.coin.toLocaleString()} Bạc {t.dollar > 0 ? `• +${t.dollar} Vàng` : ''} • +{t.exp} EXP
                </div>
              </div>
              <button
                disabled={claimed || !unlocked}
                onClick={() => claimTask(t.id, t.exp, t.coin, t.dollar)}
                className={`mhv-btn ${claimed ? 'mhv-btn-dark' : unlocked ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ flexShrink: 0, padding: '7px 12px', fontSize: 12 }}
              >
                {claimed ? 'Đã nhận' : unlocked ? 'Nhận' : 'Chưa đạt'}
              </button>
            </div>
          );
        })}

      {tab === 'level' &&
        LEVEL_AWARDS.map((la) => {
          const claimed = state.claimedLevelAwards.includes(la.id);
          const reached = state.level >= la.level;
          const heroDef = HERO_MAP.get(la.buddaId);
          return (
            <div
              key={la.id}
              className="mhv-panel"
              style={{
                padding: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                opacity: claimed ? 0.6 : 1,
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: '#fef08a' }}>
                  Đạt Cấp {la.level} • {la.subject || 'Quà Thăng Cấp'}
                </div>
                <div style={{ fontSize: 11.5, color: '#e5d0b1', marginTop: 2 }}>
                  Thưởng: +200 Vàng • +1 VIP {heroDef ? `• Tướng [${heroDef.name}]` : ''}
                </div>
              </div>
              <button
                disabled={claimed || !reached}
                onClick={() => claimLevelAward(la.id, la.level, la.buddaId)}
                className={`mhv-btn ${claimed ? 'mhv-btn-dark' : reached ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ flexShrink: 0, padding: '7px 12px', fontSize: 12 }}
              >
                {claimed ? 'Đã nhận' : reached ? 'Nhận Quà' : `Cần Lv.${la.level}`}
              </button>
            </div>
          );
        })}

      {tab === 'collection' &&
        COLLECTION_AWARDS.map((ca, idx) => {
          const reqCount = (idx + 1) * 4;
          const goldReward = 150 + idx * 100;
          const claimed = state.claimedCollectionAwards.includes(ca.id);
          const reached = uniqueHeroes >= reqCount;
          return (
            <div
              key={ca.id}
              className="mhv-panel"
              style={{
                padding: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                opacity: claimed ? 0.6 : 1,
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: '#fef08a' }}>
                  {ca.desc || `Sưu tầm ${reqCount} Tiên Hữu`}
                </div>
                <div style={{ fontSize: 11.5, color: '#4ade80', marginTop: 2 }}>
                  Tiến độ: {uniqueHeroes}/{reqCount} • Thưởng +{goldReward} Vàng & +300 Công Đức
                </div>
              </div>
              <button
                disabled={claimed || !reached}
                onClick={() => claimCollectionAward(ca.id, reqCount, goldReward)}
                className={`mhv-btn ${claimed ? 'mhv-btn-dark' : reached ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ flexShrink: 0, padding: '7px 12px', fontSize: 12 }}
              >
                {claimed ? 'Đã nhận' : reached ? 'Nhận' : 'Chưa đạt'}
              </button>
            </div>
          );
        })}
    </div>
  );
};
