import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  HERO_MAP,
  LEVELS,
  QUALITY_META,
  getHeroAvatar,
  spriteUrl,
} from '../data/gameDb';
import { ChatModal } from './GuildAndPowerScreen';

export const HomeScreen: React.FC = () => {
  const { state, navigate, claimCheckin, showToast } = useGame();
  const [showChat, setShowChat] = useState(false);

  const deployedHeroes = state.formation
    .map((uid) => state.heroes.find((h) => h.uid === uid))
    .filter((h): h is NonNullable<typeof h> => Boolean(h));

  const clearedCount = Object.keys(state.clearedLevels).length;
  const nextLevel = LEVELS[Math.min(LEVELS.length - 1, clearedCount)] || LEVELS[0];
  const latestChat = state.chatMessages[state.chatMessages.length - 1];

  const mainGrid = [
    { label: 'Tiên Trận', sub: `${deployedHeroes.length}/8 Tướng`, sprite: 'vn_ic_041.png', onClick: () => navigate('formation') },
    { label: 'Tiên Hữu', sub: `${state.heroes.length} Tướng`, sprite: 'vn_ic_zhujiemian_20.png', onClick: () => navigate('heroes') },
    { label: 'Hành Trang', sub: `${state.bagItems.goldChest + state.bagItems.silverChest} Rương`, sprite: 'item004_b.png', onClick: () => navigate('equip') },
    { label: 'Giang Hồ', sub: `${clearedCount} Ải • 36 Chương`, sprite: 'vn_ic_042.png', onClick: () => navigate('campaign') },
    { label: 'Leo Tháp', sub: `Lục Đạo Cửa ${state.liudao.floor}`, sprite: 'vn_ic_043.png', onClick: () => navigate('liudao') },
    { label: 'Đấu Pháp', sub: `Hạng #${state.arenaRank}`, sprite: 'vn_ic_045.png', onClick: () => navigate('arena') },
    { label: 'Đại Minh Chủ', sub: '12 Sự Kiện', sprite: 'bg_tili_04.png', onClick: () => navigate('adventure') },
    { label: 'Bang Hội', sub: `Cấp ${state.guild.level}`, sprite: 'ic_zhujiemian_04.png', onClick: () => navigate('guild') },
    { label: 'Long Châu', sub: 'Đan • Ám Khí', sprite: 'item007_b.png', onClick: () => navigate('power') },
    { label: 'Đoạt Bảo', sub: 'Ghép Pháp', sprite: 'magic001_b.png', onClick: () => navigate('duobao') },
    { label: 'Nhiệm Vụ', sub: 'Thưởng KNB', sprite: 'vn_ic_zhujiemian_19.png', onClick: () => navigate('tasks') },
    { label: 'Thần Miếu', sub: `Cấp ${state.templeLevel}`, sprite: 'vn_ic_040.png', onClick: () => navigate('temple') },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100%',
        backgroundImage: `url(${spriteUrl('bg_shenmiao_22.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '8px 10px 10px',
        gap: 8,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(16,8,3,0.45) 0%, rgba(16,8,3,0.58) 65%, rgba(12,5,2,0.88) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Live World/Guild Chat Ticker (Click to open Chat Modal — 01:46 in video) */}
      <button
        onClick={() => setShowChat(true)}
        style={{
          position: 'relative',
          zIndex: 2,
          background: 'rgba(20, 9, 4, 0.88)',
          border: '1px solid #b88437',
          borderRadius: 999,
          padding: '5px 12px',
          fontSize: 11.5,
          color: '#fde68a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
          💬 <b style={{ color: '#93c5fd' }}>{latestChat?.sender || 'Thế Giới'}:</b> {latestChat?.text || 'Chào mừng đến với Mỹ Hầu Vương!'}
        </span>
        <span style={{ color: '#4ade80', fontWeight: 800, flexShrink: 0 }}>Chat ▸</span>
      </button>

      {/* Top Deployed Hero Lineup Showcase (exact classic Đại Minh Chủ / Mỹ Hầu Vương home look) */}
      <div
        className="mhv-panel"
        style={{
          position: 'relative',
          zIndex: 2,
          padding: '8px 8px 6px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 6,
            padding: '0 4px',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 900, color: '#fde047' }}>
            🔥 ĐỘI HÌNH XUẤT TRẬN ({deployedHeroes.length}/8)
          </span>
          <button
            onClick={() => navigate('formation')}
            className="mhv-btn mhv-btn-gold"
            style={{ padding: '3px 9px', fontSize: 10.5 }}
          >
            Bố Trận ▸
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 7,
            overflowX: 'auto',
            paddingBottom: 4,
            scrollbarWidth: 'none',
          }}
        >
          {deployedHeroes.map((h) => {
            const def = HERO_MAP.get(h.heroId);
            if (!def) return null;
            const qm = QUALITY_META[def.quality] || QUALITY_META[2];
            return (
              <div
                key={h.uid}
                onClick={() => navigate('formation')}
                style={{
                  width: 64,
                  flexShrink: 0,
                  borderRadius: 10,
                  border: `2px solid ${qm.border}`,
                  background: qm.bg,
                  padding: 3,
                  textAlign: 'center',
                  cursor: 'pointer',
                  boxShadow: `0 0 10px ${qm.glow}`,
                }}
              >
                <img
                  src={getHeroAvatar(def.code)}
                  alt={def.name}
                  style={{ width: 52, height: 52, borderRadius: 7, objectFit: 'cover' }}
                />
                <div
                  style={{
                    fontSize: 9.5,
                    fontWeight: 800,
                    color: '#fef08a',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    marginTop: 2,
                  }}
                >
                  {def.quality === 6 ? state.name : def.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Classic 4x3 Feature Button Grid (like 00:59 & 01:44 in video) */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 7,
        }}
      >
        {mainGrid.map((btn) => (
          <button
            key={btn.label}
            onClick={btn.onClick}
            className="mhv-panel"
            style={{
              padding: '8px 5px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              cursor: 'pointer',
              background: 'linear-gradient(180deg, rgba(124,45,18,0.92), rgba(69,26,3,0.96))',
              borderColor: '#eab308',
            }}
          >
            <img
              src={spriteUrl(btn.sprite)}
              alt={btn.label}
              style={{ width: 38, height: 34, objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.7))' }}
            />
            <span style={{ fontSize: 11.5, fontWeight: 900, color: '#fef08a' }}>{btn.label}</span>
            <span style={{ fontSize: 9.5, fontWeight: 700, color: '#fed7aa' }}>{btn.sub}</span>
          </button>
        ))}
      </div>

      {/* Quick Daily Activities Strip (Bàn Đào / Xuất Chinh) */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 8,
        }}
      >
        <button
          onClick={claimCheckin}
          className="mhv-btn mhv-btn-emerald"
          style={{ padding: '8px 10px', fontSize: 12 }}
        >
          🍑 {state.checkedInToday ? 'Đã Ăn Bàn Đào' : 'Ăn Bàn Đào (+15 🍑)'}
        </button>
        <button
          onClick={() => {
            showToast('Boss Vô Thiên Tà Đế đang chờ ở Tiên Lộ & Lục Đạo!');
            navigate('campaign');
          }}
          className="mhv-btn"
          style={{ padding: '8px 10px', fontSize: 12 }}
        >
          👹 Xuất Chinh: {nextLevel.name}
        </button>
      </div>

      {showChat && <ChatModal onClose={() => setShowChat(false)} />}
    </div>
  );
};
