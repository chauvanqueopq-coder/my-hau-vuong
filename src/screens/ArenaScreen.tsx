import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  RECRUITABLE_HEROES,
  computeTeamPower,
  getHeroAvatar,
  rawUrl,
  spriteUrl,
} from '../data/gameDb';
import type { BattleUnit } from '../types/game';

const RIVAL_NAMES = [
  'Tề Thiên Đại Thánh',
  'Nhị Lang Hiển Thánh',
  'Thiên Bồng Nguyên Soái',
  'Ngưu Ma Vương',
  'Đông Hải Long Thái Tử',
  'Hồng Hài Nhi',
  'Bạch Cốt Phu Nhân',
  'Kim Sí Đại Bằng',
];

export const ArenaScreen: React.FC = () => {
  const { state, startBattle, redeemArenaReward, showToast } = useGame();
  const [tab, setTab] = useState<'rank' | 'exchange'>('rank');
  const myPower = computeTeamPower(state);

  const rivals = [1, 2, 3, 4, 5].map((idx) => {
    const targetRank = Math.max(1, state.arenaRank - idx * Math.max(1, Math.floor(state.arenaRank / 12)));
    const squad = [0, 1, 2].map(
      (s) => RECRUITABLE_HEROES[(targetRank * 7 + idx * 13 + s * 19) % RECRUITABLE_HEROES.length]
    );
    const power = Math.round(myPower * (0.8 + idx * 0.09));
    return {
      rank: targetRank,
      name: RIVAL_NAMES[(targetRank + idx) % RIVAL_NAMES.length],
      squad,
      power,
    };
  });

  const exchangeItems: { type: 'silver' | 'merit' | 'chest' | 'book'; name: string; desc: string; points: number; sprite: string }[] = [
    { type: 'silver', name: 'Túi 30.000 Bạc', desc: 'Dùng tăng cấp & cường hóa trang bị', points: 60, sprite: 'ic_zhujiemian_09.png' },
    { type: 'merit', name: '400 Công Đức', desc: 'Tu luyện Kim Thân, Hóa Thần & Hợp Thể', points: 100, sprite: 'item007_b.png' },
    { type: 'chest', name: '2 Rương Vàng', desc: 'Mở Trang bị cấp Giáp trở lên', points: 150, sprite: 'item004_b.png' },
    { type: 'book', name: 'Thiên Thư Ngẫu Nhiên', desc: 'Nhận 1 cuốn Thiên Thư lắp vào Tiên Trận', points: 200, sprite: 'book001_b.png' },
  ];

  const challenge = (rival: (typeof rivals)[number]) => {
    if (state.spirit < 2) {
      showToast('Không đủ Nguyên khí (cần 2)! Hãy mua Nguyên Khí Đan trong Thương Thành.');
      return;
    }

    const enemies: BattleUnit[] = rival.squad.map((h, slot) => {
      const scale = Math.max(0.7, rival.power / Math.max(1500, myPower)) * (1 + state.level * 0.12);
      const maxHp = Math.round(h.hp * scale * 1.1);
      return {
        uid: `arena_${rival.rank}_${slot}`,
        side: 'enemy',
        slot,
        name: slot === 0 ? rival.name : h.name,
        code: h.code,
        quality: Math.min(5, Math.max(2, h.quality)),
        level: Math.max(1, state.level + slot - 1),
        maxHp,
        hp: maxHp,
        atk: Math.round(h.atk * scale * 0.9),
        def: Math.round(h.def * scale * 0.8),
        mag: Math.round(h.mag * scale * 0.9),
        magicName: 'Tiên Đạo Tuyệt Kỹ',
        magicScope: slot === 0 ? 1 : 0,
        magicElement: (slot % 4) + 1,
        magicPower: 30,
      };
    });

    startBattle({
      mode: 'arena',
      title: rival.name,
      subtitle: `Tranh đoạt Hạng #${rival.rank} Tam Giới`,
      bgIndex: 2,
      arenaRankTarget: rival.rank,
      staminaCost: 2,
      rewards: {
        coin: 4500 + (300 - rival.rank) * 20,
        exp: 600,
        merit: 80,
        dollar: rival.rank < state.arenaRank ? 30 : 0,
      },
      enemies,
    });
  };

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${rawUrl('ui/system/disable/disable_bg_lundao_01.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div className="mhv-parchment" style={{ padding: 11, textAlign: 'center' }}>
        <div className="mhv-title" style={{ fontSize: 19 }}>ĐẤU PHÁP • LUẬN TIÊN</div>
        <div style={{ marginTop: 5, display: 'flex', justifyContent: 'center', gap: 16, fontSize: 12.5, fontWeight: 900 }}>
          <span style={{ color: '#b91c1c' }}>Thứ hạng: #{state.arenaRank}</span>
          <span style={{ color: '#0369a1' }}>Điểm Đấu Trường: {state.arenaPoints}</span>
        </div>
        <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <button onClick={() => setTab('rank')} className={`mhv-btn ${tab === 'rank' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}>
            Luận Tiên
          </button>
          <button onClick={() => setTab('exchange')} className={`mhv-btn ${tab === 'exchange' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}>
            Đổi Điểm ({state.arenaPoints})
          </button>
        </div>
      </div>

      {tab === 'rank' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {rivals.map((r) => (
            <div
              key={`${r.rank}_${r.name}`}
              className="mhv-panel"
              style={{
                padding: '9px 10px',
                background: 'linear-gradient(180deg, rgba(246,235,214,0.94), rgba(226,204,168,0.95))',
                borderColor: '#92400e',
                color: '#3b1808',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div style={{ width: 34, textAlign: 'center', flexShrink: 0 }}>
                <div style={{ fontWeight: 900, fontSize: 17, color: '#b91c1c' }}>{r.rank}</div>
                <div style={{ fontSize: 9.5, fontWeight: 800, color: '#78350f' }}>Hạng</div>
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 900, fontSize: 13, color: '#7c2d12', marginBottom: 4 }}>
                  {r.name} • <span style={{ color: '#b45309' }}>Tiên Lực {r.power.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {r.squad.map((h, i) => (
                    <img
                      key={i}
                      src={getHeroAvatar(h.code)}
                      alt={h.name}
                      style={{ width: 38, height: 38, borderRadius: 6, border: '1.5px solid #b45309', objectFit: 'cover' }}
                    />
                  ))}
                </div>
              </div>

              <button onClick={() => challenge(r)} className="mhv-btn" style={{ padding: '8px 13px', fontSize: 12.5, flexShrink: 0 }}>
                Chiến
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {exchangeItems.map((it) => (
            <div
              key={it.type}
              className="mhv-panel"
              style={{
                padding: 10,
                background: 'linear-gradient(180deg, rgba(246,235,214,0.94), rgba(226,204,168,0.95))',
                color: '#3b1808',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <img src={spriteUrl(it.sprite)} alt={it.name} style={{ width: 42, height: 42, objectFit: 'contain' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 900, fontSize: 13.5, color: '#991b1b' }}>{it.name}</div>
                <div style={{ fontSize: 11, color: '#5c3310' }}>{it.desc}</div>
              </div>
              <button
                onClick={() => redeemArenaReward(it.points, it.type)}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: '7px 10px', fontSize: 11.5, flexShrink: 0 }}
              >
                {it.points} Điểm
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
