import React from 'react';
import { useGame } from '../context/GameContext';
import {
  MAGICS,
  QUALITY_META,
  RECRUITABLE_HEROES,
  getMagicIcon,
  spriteUrl,
} from '../data/gameDb';
import { buildScaledEventSquad } from '../engine/combat';
import type { BattleUnit } from '../types/game';

export const DuobaoScreen: React.FC = () => {
  const { state, startBattle, craftMagic, showToast } = useGame();
  const targetMagics = MAGICS.filter((m) => m.quality >= 3).slice(0, 12);

  const raidFragment = (magic: (typeof MAGICS)[number]) => {
    if (state.spirit < 2) {
      showToast('Không đủ Nguyên khí (cần 2) để Đoạt Bảo!');
      return;
    }
    const enemies: BattleUnit[] = buildScaledEventSquad(
      state,
      [0, 1, 2].map((slot) => {
        const h = RECRUITABLE_HEROES[(magic.id * 5 + slot * 17) % RECRUITABLE_HEROES.length];
        return {
          uid: `duobao_${magic.id}_${slot}`,
          name: slot === 0 ? `Hộ Bảo • ${h.name}` : h.name,
          code: h.code,
          quality: Math.min(4, Math.max(2, h.quality)),
          levelOffset: -1,
          hpWeight: slot === 0 ? 1.1 : 0.85,
          atkWeight: 0.82,
          magicName: magic.name,
          magicScope: magic.scope,
          magicElement: magic.element || 1,
          magicPower: 26,
        };
      }),
      0.74
    );

    startBattle({
      mode: 'duobao',
      title: `Đoạt Mảnh ${magic.name}`,
      subtitle: 'Cướp Mảnh Pháp Bảo • Tốn 2 ',
      bgIndex: 3,
      duobaoMagicId: magic.id,
      staminaCost: 2,
      rewards: {
        coin: 3200,
        exp: 420,
        merit: 50,
      },
      enemies,
    });
  };

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${spriteUrl('bg_27.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div className="mhv-parchment" style={{ padding: 11, textAlign: 'center' }}>
        <div className="mhv-title" style={{ fontSize: 19 }}>ĐOẠT BẢO • CƯỚP MẢNH PHÁP BẢO</div>
        <div style={{ fontSize: 11.5, color: '#5c3310', marginTop: 3, fontWeight: 700 }}>
          Thu thập đủ <strong>4 mảnh</strong> để ghép thành Pháp Bảo cấp Giáp • Cực • Thần!
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {targetMagics.map((m) => {
          const qm = QUALITY_META[m.quality] || QUALITY_META[3];
          const frags = state.magicFragments[m.id] || 0;
          const canCraft = frags >= 4;
          return (
            <div
              key={m.id}
              className="mhv-parchment"
              style={{
                padding: 9,
                borderColor: canCraft ? '#16a34a' : '#92400e',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                textAlign: 'center',
              }}
            >
              <img
                src={getMagicIcon(m.code)}
                alt={m.name}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 10,
                  border: `2px solid ${qm.border}`,
                  background: qm.bg,
                  objectFit: 'contain',
                }}
              />
              <div style={{ fontWeight: 900, fontSize: 12.5, color: '#7c2d12' }}>{m.name}</div>
              <div style={{ fontSize: 11, fontWeight: 900, color: canCraft ? '#15803d' : '#b45309' }}>
                Mảnh: {frags} / 4
              </div>
              {canCraft ? (
                <button
                  onClick={() => craftMagic(m.id)}
                  className="mhv-btn mhv-btn-emerald"
                  style={{ width: '100%', padding: '6px 6px', fontSize: 11.5 }}
                >
                  Ghép Pháp Bảo
                </button>
              ) : (
                <button
                  onClick={() => raidFragment(m)}
                  className="mhv-btn mhv-btn-gold"
                  style={{ width: '100%', padding: '6px 6px', fontSize: 11.5 }}
                >
                  Đoạt Mảnh (2 )
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
