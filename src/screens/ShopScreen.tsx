import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { HeroScrollCard } from '../components/HeroScrollCard';
import { QUALITY_META, VIP_CONFIGS, getHeroFullBody, rawUrl, spriteUrl } from '../data/gameDb';
import type { HeroDef } from '../types/game';

export const ShopScreen: React.FC = () => {
  const { state, navigate, recruitHeroes, buyShopBundle, claimVipPack } = useGame();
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

  const mountainTiers = [
    {
      id: 'silver' as const,
      title: 'Vô Danh Sơn Mạch',
      badges: [
        { label: 'Ất', bg: '#0284c7' },
        { label: 'Bính', bg: '#16a34a' },
        { label: 'Đinh', bg: '#475569' },
      ],
      ribbon: '',
      subline: 'Chiêu mộ bằng Bạc • 5.000 🪙 / lần',
      btnLabel: 'Tìm Tiên',
      bgSprite: 'bg_chouka_01.png',
      tint: 'linear-gradient(90deg, rgba(16,80,72,0.18) 0%, rgba(240,253,244,0.82) 38%, rgba(209,250,229,0.88) 72%, rgba(20,83,45,0.4) 100%)',
    },
    {
      id: 'gold' as const,
      title: 'Chung Nam Tiên Sơn',
      badges: [
        { label: 'Thần', bg: '#b45309' },
        { label: 'Giáp', bg: '#9333ea' },
        { label: 'Ất', bg: '#0284c7' },
      ],
      ribbon: 'Lần Đầu Được Giáp',
      subline: 'Chiêu mộ KNB • 280 💎 / lần',
      btnLabel: 'Tìm Tiên',
      bgSprite: 'bg_chouka_02.png',
      tint: 'linear-gradient(90deg, rgba(30,41,59,0.22) 0%, rgba(241,245,249,0.84) 38%, rgba(226,232,240,0.88) 72%, rgba(51,65,85,0.38) 100%)',
    },
    {
      id: 'ten' as const,
      title: 'Bồng Lai Tiên Sơn',
      badges: [
        { label: 'Thần', bg: '#b91c1c' },
        { label: 'Cực', bg: '#ea580c' },
        { label: 'Giáp', bg: '#9333ea' },
      ],
      ribbon: 'Chắc Chắn Thần • Cực',
      subline: 'Thập Liên x10 • 2.480 💎 / 10 lần',
      btnLabel: 'Tìm x10',
      bgSprite: 'bg_chouka_03.png',
      tint: 'linear-gradient(90deg, rgba(120,53,15,0.22) 0%, rgba(254,249,195,0.82) 38%, rgba(254,243,199,0.88) 72%, rgba(146,64,14,0.38) 100%)',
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
        /* Authentic 3 Immortal Mountain Banners (Screenshot 3: Vô Danh / Chung Nam / Bồng Lai) */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {mountainTiers.map((t) => (
            <div
              key={t.id}
              style={{
                position: 'relative',
                borderRadius: 10,
                border: '2px solid #78350f',
                backgroundImage: `${t.tint}, url(${spriteUrl(t.bgSprite)})`,
                backgroundSize: 'cover',
                backgroundPosition: 'left center',
                minHeight: 118,
                padding: '10px 10px 10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                boxShadow: '0 6px 16px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,255,255,0.75)',
                overflow: 'hidden',
              }}
            >
              {/* Left Vertical Black-Ink Ribbon (like "Lần Đầu Được Giáp") */}
              {t.ribbon && (
                <div
                  style={{
                    writingMode: 'vertical-rl',
                    textOrientation: 'mixed',
                    background: 'linear-gradient(180deg, #1c1917 0%, #44403c 100%)',
                    border: '1px solid #f59e0b',
                    color: '#fef08a',
                    fontSize: 9.5,
                    fontWeight: 900,
                    padding: '6px 3px',
                    borderRadius: 5,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.65)',
                    flexShrink: 0,
                    maxHeight: 96,
                    textAlign: 'center',
                  }}
                >
                  {t.ribbon}
                </div>
              )}

              {/* Center Mountain Title + Quality Seals + Cost */}
              <div style={{ flex: 1, minWidth: 0, textAlign: 'center', padding: '0 4px' }}>
                <div
                  style={{
                    fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                    fontWeight: 900,
                    fontSize: 16.5,
                    color: '#1c1917',
                    textShadow: '0 1px 0 rgba(255,255,255,0.85)',
                  }}
                >
                  {t.title}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#3f200d', marginTop: 3 }}>
                  Nhận được Tiên Hữu cấp:
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginTop: 4 }}>
                  {t.badges.map((b) => (
                    <span
                      key={b.label}
                      style={{
                        background: b.bg,
                        border: '1px solid #fef08a',
                        color: '#fffbeb',
                        fontSize: 10.5,
                        fontWeight: 900,
                        padding: '1px 6px',
                        borderRadius: 4,
                        boxShadow: '0 1px 3px rgba(0,0,0,0.45)',
                      }}
                    >
                      {b.label}
                    </span>
                  ))}
                </div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#7c2d12', marginTop: 5 }}>
                  {t.subline}
                </div>
              </div>

              {/* Right Glowing Golden Circular Seal Button ("Tìm Tiên") */}
              <button
                onClick={() => doPull(t.id)}
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  border: '3px solid #7c2d12',
                  background:
                    'radial-gradient(circle at 38% 32%, #fffbeb 0%, #fde047 38%, #f59e0b 72%, #b45309 100%)',
                  boxShadow:
                    '0 0 16px rgba(250,204,21,0.75), inset 0 2px 4px rgba(255,255,255,0.9), 0 4px 10px rgba(0,0,0,0.55)',
                  color: '#7f1d1d',
                  fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                  fontWeight: 900,
                  fontSize: 14,
                  lineHeight: 1.1,
                  cursor: 'pointer',
                  flexShrink: 0,
                  textShadow: '0 1px 0 #fef9c3',
                }}
              >
                {t.btnLabel}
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

      {/* Authentic Celestial Summoning Pedestal Reveal (Screenshot 4: Đài Chiêu Tiên) */}
      {pulled && (() => {
        const featured = [...pulled].sort((a, b) => b.quality - a.quality)[0];
        const fq = QUALITY_META[featured.quality] || QUALITY_META[2];
        return (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, #5eead4 0%, #99f6e4 26%, #14b8a6 58%, #0f766e 80%, #042f2e 100%)',
              zIndex: 60,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 12px 18px',
              overflowY: 'auto',
            }}
          >
            {/* Misty Celestial Mountain Layer */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${spriteUrl('bg_longgong_03.png')})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 0.28,
                mixBlendMode: 'overlay',
                pointerEvents: 'none',
              }}
            />

            {/* Top Floating Wooden Name Banner (like "Hao Thiên Khuyển") */}
            <div style={{ position: 'relative', zIndex: 4, textAlign: 'center', width: '100%' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 26px',
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(120,76,34,0.92) 15%, rgba(120,76,34,0.92) 85%, transparent 100%)',
                  color: '#fffbeb',
                  fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                  fontWeight: 900,
                  fontSize: 18,
                  textShadow: '0 2px 4px rgba(0,0,0,0.75)',
                }}
              >
                <span
                  style={{
                    background: fq.border,
                    color: '#1c0f08',
                    fontSize: 11,
                    padding: '1px 6px',
                    borderRadius: 4,
                  }}
                >
                  {fq.label}
                </span>
                <span>{pulled.length === 1 ? featured.name : `Chiêu Mộ x${pulled.length} • ${featured.name}`}</span>
              </div>
            </div>

            {pulled.length === 1 ? (
              /* Single Pull: Hero standing dramatically ON the glowing Jade-Gold Altar */
              <div
                style={{
                  position: 'relative',
                  zIndex: 4,
                  flex: 1,
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 4,
                }}
              >
                {/* Full-body hero floating above the altar */}
                <img
                  src={getHeroFullBody(featured.code)}
                  alt={featured.name}
                  className="anim-float"
                  style={{
                    position: 'relative',
                    zIndex: 6,
                    width: 245,
                    height: 310,
                    objectFit: 'contain',
                    objectPosition: 'center bottom',
                    filter: 'drop-shadow(0 0 18px rgba(254,240,138,0.85)) drop-shadow(0 10px 14px rgba(0,0,0,0.55))',
                    marginBottom: -38,
                  }}
                />

                {/* Glowing Jade-Gold Summoning Pedestal (Đài Chiêu Tiên) */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 4,
                    width: 280,
                    height: 82,
                    borderRadius: '50%',
                    background:
                      'radial-gradient(ellipse at center, #fef08a 0%, #5eead4 36%, #0f766e 66%, #451a03 100%)',
                    border: '4px solid #b45309',
                    boxShadow:
                      '0 0 28px rgba(254,240,138,0.85), inset 0 0 18px rgba(255,255,255,0.85), 0 14px 24px rgba(0,0,0,0.75)',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 8,
                      borderRadius: '50%',
                      border: '2px dashed rgba(254,240,138,0.85)',
                    }}
                  />
                </div>

                <div
                  style={{
                    position: 'relative',
                    zIndex: 6,
                    marginTop: 10,
                    background: 'rgba(4,47,46,0.78)',
                    border: '1px solid #5eead4',
                    borderRadius: 99,
                    padding: '4px 14px',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#fef08a',
                  }}
                >
                  Công {featured.atk} • Thủ {featured.def} • Máu {featured.hp} • Pháp {featured.mag}
                </div>
              </div>
            ) : (
              /* 10-Pull: Scroll cards grid over emerald mountain backdrop */
              <div
                style={{
                  position: 'relative',
                  zIndex: 4,
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 8,
                  width: '100%',
                  maxHeight: '72%',
                  overflowY: 'auto',
                  padding: '8px 0',
                }}
              >
                {pulled.map((h, i) => (
                  <HeroScrollCard
                    key={`${h.id}_${i}`}
                    hero={h}
                    size="sm"
                    hintText={`Công ${h.atk} • Máu ${h.hp}`}
                  />
                ))}
              </div>
            )}

            {/* Bottom Two Golden Buttons (Screenshot 4: Danh sách Tiên Hữu | Tiếp tục) */}
            <div style={{ position: 'relative', zIndex: 5, display: 'flex', gap: 12, width: '100%', maxWidth: 320 }}>
              <button
                onClick={() => {
                  setPulled(null);
                  navigate('heroes');
                }}
                className="mhv-btn mhv-btn-gold"
                style={{ flex: 1, padding: '10px 8px', fontSize: 13 }}
              >
                Danh sách Tiên Hữu
              </button>
              <button
                onClick={() => setPulled(null)}
                className="mhv-btn"
                style={{ flex: 1, padding: '10px 8px', fontSize: 13 }}
              >
                Tiếp tục
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
