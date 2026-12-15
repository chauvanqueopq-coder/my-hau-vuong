import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { LIUDAO, NPCS, getHeroAvatar, rawUrl, spriteUrl } from '../data/gameDb';
import type { LiudaoBuffs } from '../types/game';
import { buildEnemySquad } from '../engine/combat';

export const LiudaoScreen: React.FC = () => {
  const { state, startBattle, advanceLiudaoQuick, buyLiudaoBuff, claimLiudaoMilestone, showToast } = useGame();
  const [quickMode, setQuickMode] = useState(false);
  const [pickingBuff, setPickingBuff] = useState(false);
  const [lastQuickResult, setLastQuickResult] = useState<string | null>(null);
  const [milestoneModalFloor, setMilestoneModalFloor] = useState<number | null>(null);

  const { floor, totalStars, freeStars, buffs, claimedMilestones = [] } = state.liudao;
  const maxCleared = Math.max(0, floor - 1);
  const nextClaimableMilestone = (() => {
    for (let m = 5; m <= maxCleared; m += 5) {
      if (!claimedMilestones.includes(m)) return m;
    }
    return null;
  })();

  const baseEntry = LIUDAO[(floor - 1) % LIUDAO.length] || LIUDAO[0];
  const npc1 = NPCS[String(baseEntry.npcId)] || Object.values(NPCS)[0];
  const npc2 = NPCS[String(baseEntry.npcId + 1)] || npc1;
  const npc3 = NPCS[String(baseEntry.npcId + 2)] || npc1;

  const tiers = [
    {
      tier: 3,
      label: 'Độ khó 3 (Khó)',
      stars: 3,
      npc: npc3,
      count: Math.min(8, 5 + Math.floor(floor / 5)),
      coin: baseEntry.coin * 2,
      merit: baseEntry.merit * 30,
      color: '#ef4444',
    },
    {
      tier: 2,
      label: 'Độ khó 2 (Vừa)',
      stars: 2,
      npc: npc2,
      count: Math.min(7, 4 + Math.floor(floor / 6)),
      coin: Math.round(baseEntry.coin * 1.4),
      merit: baseEntry.merit * 20,
      color: '#f59e0b',
    },
    {
      tier: 1,
      label: 'Độ khó 1 (Dễ)',
      stars: 1,
      npc: npc1,
      count: Math.min(6, 3 + Math.floor(floor / 8)),
      coin: baseEntry.coin,
      merit: baseEntry.merit * 12,
      color: '#22c55e',
    },
  ];

  const buffChoices: { stat: keyof LiudaoBuffs; label: string; pct: number; cost: number; color: string }[] = [
    { stat: 'def', label: 'Thủ', pct: 3, cost: 3, color: '#38bdf8' },
    { stat: 'hp', label: 'Máu', pct: 15, cost: 15, color: '#ef4444' },
    { stat: 'atk', label: 'Công', pct: 30, cost: 30, color: '#facc15' },
  ];

  const myCount = state.formation.filter(Boolean).length;

  const handleChallenge = (t: (typeof tiers)[number]) => {
    if (quickMode) {
      const earnedStars = t.stars * 3;
      advanceLiudaoQuick(earnedStars, t.coin, t.merit);
      setLastQuickResult(`Đánh nhanh thắng Cửa ${floor}! +${earnedStars} ★ • +${t.merit} Công Đức`);
      showToast(`Vượt nhanh Lục Đạo Cửa ${floor}! +${earnedStars} ★`);
      if (floor % 5 === 0) setMilestoneModalFloor(floor);
      else if (floor % 3 === 0) setPickingBuff(true);
      return;
    }

    const tierMult = t.tier === 1 ? 0.72 : t.tier === 2 ? 0.92 : 1.12;
    const floorMult = tierMult * (1 + (floor - 1) * 0.06);
    const enemies = buildEnemySquad(t.npc.id, Math.max(1, floor + t.tier), t.count, t.tier - 1, floorMult);
    startBattle({
      mode: 'liudao',
      title: `${baseEntry.groupName} • Cửa ${floor}`,
      subtitle: `${t.label} • Buff thật (+${buffs.atk}% Công, +${buffs.hp}% Máu)`,
      bgIndex: floor % 8,
      liudaoId: baseEntry.id,
      liudaoBuffs: buffs,
      staminaCost: 0,
      rewards: {
        coin: t.coin,
        exp: 450 + floor * 110,
        merit: t.merit,
        dollar: floor % 5 === 0 ? 100 : 0,
      },
      enemies,
    });
  };

  const applyBuff = (b: (typeof buffChoices)[number]) => {
    const ok = buyLiudaoBuff(b.stat, b.pct, b.cost);
    if (ok) setPickingBuff(false);
  };

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${rawUrl('ui/liudao/bg_liudao_09.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div
        className="mhv-panel"
        style={{
          padding: '10px 12px',
          background: 'linear-gradient(180deg, rgba(245,232,208,0.95), rgba(226,204,168,0.96))',
          borderColor: '#7c2d12',
          color: '#3b1808',
        }}
      >
        <div
          style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 20,
            fontWeight: 900,
            textAlign: 'center',
            color: '#991b1b',
            textShadow: '0 1px 0 #fff',
          }}
        >
          LỤC ĐẠO LUÂN HỒI (CỬA {floor})
        </div>

        <div
          style={{
            marginTop: 6,
            display: 'flex',
            justifyContent: 'space-around',
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          <span>Đã vượt: <strong style={{ color: '#b91c1c' }}>{floor - 1} Cửa</strong></span>
          <span>Sao đạt: <strong style={{ color: '#b45309' }}>{totalStars} ★</strong></span>
          <span>Dư: <strong style={{ color: '#15803d' }}>{freeStars} ★</strong></span>
        </div>

        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontSize: 11.5, fontWeight: 800 }}>Kiểu đánh:</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={() => setQuickMode(false)}
              className={`mhv-btn ${!quickMode ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
              style={{ padding: '4px 10px', fontSize: 11 }}
            >
              Đánh Thường
            </button>
            <button
              onClick={() => setQuickMode(true)}
              className={`mhv-btn ${quickMode ? '' : 'mhv-btn-dark'}`}
              style={{ padding: '4px 10px', fontSize: 11 }}
            >
              Đánh Nhanh
            </button>
            <button
              onClick={() => setPickingBuff((v) => !v)}
              className="mhv-btn mhv-btn-blue"
              style={{ padding: '4px 9px', fontSize: 11 }}
            >
              Buff ({freeStars}★)
            </button>
          </div>
        </div>
      </div>

      {lastQuickResult && (
        <div
          style={{
            background: 'rgba(20, 83, 45, 0.92)',
            border: '1.5px solid #4ade80',
            borderRadius: 8,
            padding: '6px 10px',
            fontSize: 12,
            fontWeight: 800,
            color: '#f0fdf4',
            textAlign: 'center',
          }}
        >
          {lastQuickResult}
        </div>
      )}

      {pickingBuff ? (
        <div
          className="mhv-panel"
          style={{
            padding: 12,
            background: 'linear-gradient(180deg, rgba(245,232,208,0.96), rgba(226,204,168,0.97))',
            color: '#3b1808',
          }}
        >
          <div style={{ textAlign: 'center', fontWeight: 900, fontSize: 13, marginBottom: 10 }}>
            Tăng thuộc tính thực chiến trong Lục Đạo (lưu vĩnh viễn theo tiến độ leo tháp):
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {buffChoices.map((b) => (
              <div
                key={b.stat}
                style={{
                  borderRadius: 10,
                  border: '2px solid #92400e',
                  background: 'linear-gradient(180deg, #94a3b8, #475569)',
                  padding: '10px 6px',
                  textAlign: 'center',
                  color: '#fff',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: `2.5px solid ${b.color}`,
                    background: '#1e293b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: 14,
                    color: b.color,
                  }}
                >
                  {b.label}
                </div>
                <div style={{ fontWeight: 900, fontSize: 16 }}>+{b.pct}%</div>
                <div style={{ fontSize: 11, color: '#fde047', fontWeight: 800 }}>Tiêu hao ★ {b.cost}</div>
                <button onClick={() => applyBuff(b)} className="mhv-btn" style={{ width: '100%', padding: '5px 4px', fontSize: 12 }}>
                  Chọn
                </button>
              </div>
            ))}
          </div>
          <button onClick={() => setPickingBuff(false)} className="mhv-btn mhv-btn-dark" style={{ width: '100%', marginTop: 10, padding: 7 }}>
            Tiếp tục leo tháp
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {tiers.map((t) => (
            <div
              key={t.tier}
              className="mhv-panel"
              style={{
                padding: '9px 10px',
                background: 'linear-gradient(180deg, rgba(248,238,218,0.95), rgba(230,210,175,0.96))',
                borderColor: t.color,
                color: '#3b1808',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <img
                src={getHeroAvatar(t.npc.code)}
                alt={t.npc.name}
                style={{ width: 52, height: 52, borderRadius: 10, border: `2px solid ${t.color}`, objectFit: 'cover', flexShrink: 0 }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 900, fontSize: 14, color: '#991b1b' }}>
                  {myCount} vs {t.count} • {t.npc.name}
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#78350f' }}>
                  Độ khó: {t.tier} • Thưởng {t.stars * 3} ★
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#15803d' }}>
                  +{t.coin.toLocaleString()} Bạc • +{t.merit} Công Đức
                </div>
              </div>
              <button onClick={() => handleChallenge(t)} className="mhv-btn" style={{ flexShrink: 0, padding: '9px 12px', fontSize: 12.5 }}>
                Tử Chiến
              </button>
            </div>
          ))}
        </div>
      )}

      {nextClaimableMilestone !== null && (
        <button
          onClick={() => setMilestoneModalFloor(nextClaimableMilestone)}
          className="mhv-btn mhv-btn-gold"
          style={{ width: '100%', padding: '8px 10px', fontSize: 12.5, fontWeight: 900 }}
        >
          Mở Rương Thưởng Mốc Cửa {nextClaimableMilestone} (4 phần quà)
        </button>
      )}

      <div
        className="mhv-panel"
        style={{
          marginTop: 'auto',
          padding: '8px 10px',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          textAlign: 'center',
          fontSize: 11.5,
          fontWeight: 800,
        }}
      >
        <span style={{ color: '#fca5a5' }}>Công +{buffs.atk}%</span>
        <span style={{ color: '#93c5fd' }}>Thủ +{buffs.def}%</span>
        <span style={{ color: '#86efac' }}>Máu +{buffs.hp}%</span>
        <span style={{ color: '#d8b4fe' }}>Pháp +{buffs.mag}%</span>
      </div>

      {milestoneModalFloor !== null && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(0,0,0,0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setMilestoneModalFloor(null)}
        >
          <div
            className="mhv-panel"
            style={{
              width: '100%',
              maxWidth: 360,
              padding: 16,
              background: 'linear-gradient(180deg, #4b1d0c, #240c05)',
              border: '2px solid #facc15',
              textAlign: 'center',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 17, fontWeight: 900, color: '#fde047' }}>
              RƯƠNG THƯỞNG MỐC CỬA {milestoneModalFloor}
            </div>
            <div style={{ fontSize: 11.5, color: '#fed7aa', marginTop: 4 }}>
              Chúc mừng Đạo Hữu vượt qua ải mốc {milestoneModalFloor} Lục Đạo Luân Hồi!
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: 12 }}>
              {[
                { icon: 'ic_zhujiemian_08.png', label: `+${150 + milestoneModalFloor * 15} Vàng` },
                { icon: 'ic_zhujiemian_09.png', label: `+${(15000 + milestoneModalFloor * 2500).toLocaleString()} Bạc` },
                { icon: 'item007_b.png', label: `+${180 + milestoneModalFloor * 20} Công Đức` },
                { icon: 'item001_b.png', label: '+2 Rương Vàng' },
              ].map((rw) => (
                <div
                  key={rw.label}
                  style={{
                    padding: 8,
                    borderRadius: 8,
                    background: 'rgba(0,0,0,0.45)',
                    border: '1px solid #b45309',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <img src={spriteUrl(rw.icon)} alt="" style={{ width: 34, height: 34, objectFit: 'contain' }} />
                  <span style={{ fontSize: 11.5, fontWeight: 800, color: '#fef08a' }}>{rw.label}</span>
                </div>
              ))}
            </div>

            <button
              className="mhv-btn mhv-btn-gold"
              style={{ width: '100%', marginTop: 14, padding: '10px 0', fontSize: 14, fontWeight: 900 }}
              onClick={() => {
                claimLiudaoMilestone(milestoneModalFloor);
                setMilestoneModalFloor(null);
              }}
            >
              Nhận Quà Ngay
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
