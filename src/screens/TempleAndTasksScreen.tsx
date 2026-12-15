import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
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
import type { BattleUnit } from '../types/game';

export const TempleScreen: React.FC = () => {
  const { state, prayTemple, completeTempleTask, upgradeTower, collectTowerMerit, startBattle } = useGame();
  const [sub, setSub] = useState<'wish' | 'tower' | 'pray'>('wish');

  const curTower = TOWER_LEVELS.find((t) => t.level === state.towerLevel) || TOWER_LEVELS[1];
  const nextTower = TOWER_LEVELS.find((t) => t.level === state.towerLevel + 1);

  const startIdx = (state.templeTasksDoneToday * 3) % Math.max(1, TEMPLE_TASKS.length - 3);
  const activeTasks = TEMPLE_TASKS.slice(startIdx, startIdx + 3);

  const launchTempleBattle = (task: (typeof TEMPLE_TASKS)[number]) => {
    completeTempleTask(task.id);
    const lv = Math.max(3, state.level + 1);
    const hp = 2800 + lv * 380;
    const enemies: BattleUnit[] = [
      {
        uid: `tt_${task.id}_1`,
        side: 'enemy',
        slot: 0,
        name: `Yêu Thú Quấy Phá (${task.npcName})`,
        code: 'monster003',
        quality: 3,
        level: lv,
        maxHp: hp,
        hp,
        atk: 170 + lv * 22,
        def: 100 + lv * 12,
        mag: 160 + lv * 20,
        magicName: 'Yêu Phong Quấy Nhiễu',
        magicScope: 0,
        magicElement: 1,
        magicPower: 28,
      },
    ];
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

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${rawUrl('ui/shenmiao/disable/bg_shenmiao_06.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div className="mhv-panel" style={{ padding: 12, textAlign: 'center' }}>
        <div className="mhv-title" style={{ fontSize: 19 }}>🏛️ THẦN MIẾU HƯƠNG HỎA</div>
        <div style={{ fontSize: 12, color: '#fde68a', marginTop: 4 }}>
          Miếu Cấp <strong>{state.templeLevel}</strong> • Tín đồ: <strong>{state.believers.toLocaleString()}</strong> • Công Đức Tháp: <strong>Lv.{state.towerLevel}</strong>
        </div>
        <div
          style={{
            marginTop: 7,
            padding: 7,
            borderRadius: 8,
            background: 'rgba(15, 7, 3, 0.78)',
            border: '1px solid #926227',
            fontSize: 11.5,
            color: '#fef3c7',
          }}
        >
          Hào quang toàn đội: <strong style={{ color: '#4ade80' }}>+{state.templeLevel * 18} Công</strong> •{' '}
          <strong style={{ color: '#93c5fd' }}>+{state.templeLevel * 12} Thủ</strong> •{' '}
          <strong style={{ color: '#fca5a5' }}>+{state.templeLevel * 45} Máu</strong>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginTop: 9 }}>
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

      {sub === 'wish' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {activeTasks.map((t) => {
            const specialHero = t.specialHeroId ? HERO_MAP.get(t.specialHeroId) : undefined;
            const hasSpecial = Boolean(specialHero && state.heroes.some((h) => h.heroId === specialHero.id));
            return (
              <div key={t.id} className="mhv-panel" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 900, fontSize: 13.5, color: '#fde047' }}>
                    {t.type === 0 ? '⚔️' : '🙏'} {t.npcName}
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
                    <button
                      disabled={state.templeTasksDoneToday >= 10}
                      onClick={() => launchTempleBattle(t)}
                      className="mhv-btn"
                      style={{ padding: '5px 11px', fontSize: 11.5 }}
                    >
                      Trừ Yêu
                    </button>
                  ) : (
                    <button
                      disabled={state.templeTasksDoneToday >= 10}
                      onClick={() => completeTempleTask(t.id)}
                      className="mhv-btn mhv-btn-gold"
                      style={{ padding: '5px 11px', fontSize: 11.5 }}
                    >
                      Hiển Linh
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
            🏯 CÔNG ĐỨC THÁP — CẤP {state.towerLevel} / 100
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
