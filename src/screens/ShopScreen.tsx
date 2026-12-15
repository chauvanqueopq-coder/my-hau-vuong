import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { HeroScrollCard } from '../components/HeroScrollCard';
import { VIP_CONFIGS, rawUrl } from '../data/gameDb';
import type { HeroDef } from '../types/game';

export const ShopScreen: React.FC = () => {
  const { state, recruitHeroes, buyShopBundle, claimVipPack } = useGame();
  const [tab, setTab] = useState<'recruit' | 'items' | 'vip'>('recruit');
  const [pulled, setPulled] = useState<HeroDef[] | null>(null);

  const doPull = (tier: 'silver' | 'gold' | 'ten') => {
    const res = recruitHeroes(tier);
    if (res.length > 0) setPulled(res);
  };

  const bundles = [
    { id: 'stamina', name: 'Bàn Đào Thể Lực (+20 🍑)', desc: 'Hồi phục Thể lực đi ải Tiên Lộ', cost: '50 💎' },
    { id: 'spirit', name: 'Nguyên Khí Đan (+15 ⚡)', desc: 'Hồi phục Nguyên khí Đấu Pháp', cost: '50 💎' },
    { id: 'silver_bag', name: 'Rương Bạc Lớn (+50.000 🪙)', desc: 'Dùng để tăng cấp & cường hóa', cost: '100 💎' },
    { id: 'equip_chest', name: 'Lễ Bao Trang Bị Giáp 🛡️', desc: 'Mở ra 1 Trang bị cấp Giáp trở lên', cost: '200 💎' },
    { id: 'magic_chest', name: 'Lễ Bao Pháp Bảo Giáp 🔮', desc: 'Mở ra 1 Pháp bảo cấp Giáp trở lên', cost: '220 💎' },
    { id: 'horse_chest', name: 'Lễ Bao Thần Thú 🐎', desc: 'Chiêu dụ 1 Tọa kỵ cấp Giáp trở lên', cost: '260 💎' },
  ];

  const scrollTiers = [
    {
      id: 'silver' as const,
      title: 'Bách Lý',
      sub: 'Chiêu Hồn',
      desc: 'Phẩm Bính • Ất • Giáp',
      cost: '5.000 🪙',
      accent: '#16a34a',
    },
    {
      id: 'gold' as const,
      title: 'Thiên Lý',
      sub: 'Mộ Tiên',
      desc: 'Tỉ lệ cao Giáp • Thần',
      cost: '280 💎',
      accent: '#9333ea',
    },
    {
      id: 'ten' as const,
      title: 'Vạn Lý',
      sub: 'Thập Liên x10',
      desc: 'Chắc chắn Thần / Cực!',
      cost: '2.480 💎',
      accent: '#dc2626',
    },
  ];

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${rawUrl('ui/common/disable/renwu_chouka_dk.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        position: 'relative',
      }}
    >
      {/* Classic Top Tab Bar: Tìm Tiên | Lễ Bao | VIP */}
      <div className="mhv-panel" style={{ overflow: 'hidden' }}>
        <div className="mhv-section-header">
          <span className="mhv-title">🏮 TÌM TIÊN & THƯƠNG THÀNH</span>
          <span style={{ fontSize: 11, color: '#fde68a', fontWeight: 700 }}>
            VIP{state.vip} • Đã mộ: {state.totalRecruits}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, padding: 8 }}>
          <button
            onClick={() => setTab('recruit')}
            className={`mhv-btn ${tab === 'recruit' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
            style={{ fontSize: 11.5, padding: '7px 4px' }}
          >
            📜 Tìm Tiên
          </button>
          <button
            onClick={() => setTab('items')}
            className={`mhv-btn ${tab === 'items' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
            style={{ fontSize: 11.5, padding: '7px 4px' }}
          >
            🎁 Lễ Bao
          </button>
          <button
            onClick={() => setTab('vip')}
            className={`mhv-btn ${tab === 'vip' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
            style={{ fontSize: 11.5, padding: '7px 4px' }}
          >
            👑 Đặc Quyền VIP
          </button>
        </div>
      </div>

      {tab === 'recruit' ? (
        /* Classic 3-Column Scroll Cards (matching 00:22-00:28 in reference video) */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {scrollTiers.map((t) => (
            <div
              key={t.id}
              style={{
                borderRadius: 10,
                border: `2px solid ${t.accent}`,
                background: 'linear-gradient(180deg, #fbf4e4 0%, #ead8b8 100%)',
                color: '#2d1608',
                padding: '10px 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                minHeight: 270,
                boxShadow: '0 6px 16px rgba(0,0,0,0.65)',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Playfair Display, serif', fontWeight: 900, fontSize: 16, color: t.accent }}>
                  {t.title}
                </div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#78350f' }}>{t.sub}</div>
              </div>

              <img
                src={`./assets/sprites/${t.id === 'silver' ? 'bg_chouka_01.png' : t.id === 'gold' ? 'bg_chouka_02.png' : 'bg_chouka_03.png'}`}
                alt={t.title}
                style={{
                  width: '100%',
                  height: 78,
                  borderRadius: 8,
                  border: `1.5px solid ${t.accent}`,
                  objectFit: 'cover',
                }}
              />

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: '#451a03', lineHeight: 1.35 }}>
                  {t.desc}
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 900, color: '#b91c1c', marginTop: 4 }}>
                  {t.cost}
                </div>
              </div>

              <button
                onClick={() => doPull(t.id)}
                className="mhv-btn"
                style={{ width: '100%', padding: '7px 4px', fontSize: 12 }}
              >
                Thu nhận
              </button>
            </div>
          ))}
        </div>
      ) : tab === 'items' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {bundles.map((b) => (
            <div
              key={b.id}
              className="mhv-panel"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                padding: '10px 12px',
              }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: '#fef08a' }}>{b.name}</div>
                <div style={{ fontSize: 11, color: '#d6b88d' }}>{b.desc}</div>
              </div>
              <button
                onClick={() => buyShopBundle(b.id)}
                className="mhv-btn"
                style={{ padding: '7px 12px', fontSize: 12, flexShrink: 0 }}
              >
                Mua ({b.cost})
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {VIP_CONFIGS.filter((v) => v.vip >= 1).map((v) => {
            const claimed = state.claimedVipPacks.includes(v.vip);
            const unlocked = state.vip >= v.vip;
            const perks = v.desc.split('|').filter(Boolean);
            return (
              <div
                key={v.id}
                className="mhv-panel"
                style={{
                  padding: '10px 12px',
                  borderColor: unlocked ? '#facc15' : '#6b421c',
                  opacity: claimed ? 0.65 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontWeight: 900, fontSize: 14, color: '#fde047' }}>
                    👑 ĐẶC QUYỀN VIP {v.vip}
                  </span>
                  <button
                    disabled={!unlocked || claimed}
                    onClick={() => claimVipPack(v.vip)}
                    className={`mhv-btn ${claimed ? 'mhv-btn-dark' : unlocked ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                    style={{ padding: '5px 10px', fontSize: 11.5 }}
                  >
                    {claimed ? 'Đã Nhận' : unlocked ? 'Nhận Quà VIP' : `Cần VIP ${v.vip}`}
                  </button>
                </div>
                <div style={{ fontSize: 11, color: '#fef3c7', lineHeight: 1.45 }}>
                  {perks.map((pk, idx) => (
                    <div key={idx}>• {pk}</div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Classic Scroll Card Reveal Modal (00:24 in reference video) */}
      {pulled && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(6, 3, 1, 0.92)',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            gap: 14,
          }}
        >
          <div className="mhv-title" style={{ fontSize: 22 }}>
            ✨ CHIÊU MỘ THÀNH CÔNG ✨
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 10,
              width: '100%',
              maxHeight: '68%',
              overflowY: 'auto',
              padding: '4px 0',
            }}
          >
            {pulled.map((h, i) => (
              <HeroScrollCard
                key={`${h.id}_${i}`}
                hero={h}
                size={pulled.length > 1 ? 'sm' : 'lg'}
                hintText={`Công ${h.atk} • Máu ${h.hp}`}
              />
            ))}
          </div>
          <button onClick={() => setPulled(null)} className="mhv-btn mhv-btn-gold" style={{ padding: '11px 30px', fontSize: 15 }}>
            Thu Nhận Vào Đội
          </button>
        </div>
      )}
    </div>
  );
};
