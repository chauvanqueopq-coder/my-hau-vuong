import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { spriteUrl } from '../data/gameDb';
import { ChatModal } from './GuildAndPowerScreen';

export const HomeScreen: React.FC = () => {
  const { state, navigate } = useGame();
  const [showChat, setShowChat] = useState(false);

  const islandPins: {
    label: string;
    sub?: string;
    top: string;
    left: string;
    arrow?: 'left' | 'right';
    onClick: () => void;
  }[] = [
    {
      label: 'Tiên Hữu',
      sub: `${state.heroes.length} Tướng`,
      top: '27%',
      left: '16%',
      arrow: 'right',
      onClick: () => navigate('heroes'),
    },
    {
      label: 'Thần Miếu',
      sub: `Lv.${state.templeLevel}`,
      top: '30%',
      left: '62%',
      arrow: 'left',
      onClick: () => navigate('temple'),
    },
    {
      label: 'Hàng Yêu Tháp',
      sub: `Tầng ${state.liudao.floor}`,
      top: '50%',
      left: '78%',
      arrow: 'left',
      onClick: () => navigate('liudao'),
    },
    {
      label: 'Hành Trang',
      sub: 'Trang Bị',
      top: '54%',
      left: '22%',
      arrow: 'right',
      onClick: () => navigate('equip'),
    },
    {
      label: 'Đấu Pháp',
      sub: `#${state.arenaRank}`,
      top: '74%',
      left: '48%',
      arrow: 'right',
      onClick: () => navigate('arena'),
    },
    {
      label: 'Bang Hội',
      sub: `Lv.${state.guild.level}`,
      top: '80%',
      left: '82%',
      arrow: 'left',
      onClick: () => navigate('guild'),
    },
  ];

  const quickButtons = [
    { label: 'Kỳ Ngộ', sprite: 'bg_tili_04.png', onClick: () => navigate('adventure') },
    { label: 'Nhiệm Vụ', sprite: 'vn_ic_zhujiemian_19.png', onClick: () => navigate('tasks') },
    { label: 'Đoạt Bảo', sprite: 'magic001_b.png', onClick: () => navigate('duobao') },
    { label: 'Long Châu', sprite: 'item007_b.png', onClick: () => navigate('power') },
    { label: 'Chat', sprite: 'vn_ic_zhujiemian_20.png', onClick: () => setShowChat(true) },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 540,
        backgroundImage: `url(${spriteUrl('bg_shenmiao_22.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Top Floating Quick-Access Row (Original Circular Icons) */}
      <div
        style={{
          position: 'relative',
          zIndex: 6,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          padding: '8px 8px 0',
          pointerEvents: 'none',
        }}
      >
        {/* Left: Compact Event / Check-in Badge */}
        <button
          onClick={() => navigate('adventure')}
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              border: '2px solid #fde047',
              background: 'radial-gradient(circle, rgba(185,28,28,0.92), rgba(69,10,10,0.95))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 3px 10px rgba(0,0,0,0.55)',
            }}
          >
            <img src={spriteUrl('item005_b.png')} alt="Sự Kiện" style={{ width: 34, height: 34, objectFit: 'contain' }} />
          </div>
          <span
            style={{
              fontSize: 10,
              fontWeight: 900,
              color: '#fef08a',
              background: 'rgba(69,26,3,0.82)',
              padding: '1px 6px',
              borderRadius: 99,
              border: '1px solid #d97706',
            }}
          >
            Sự Kiện
          </span>
        </button>

        {/* Right: Vertical Stack of Authentic Quick Icons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, pointerEvents: 'auto' }}>
          {quickButtons.map((b) => (
            <button
              key={b.label}
              onClick={b.onClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 8px 3px 4px',
                borderRadius: 99,
                border: '1.5px solid #fde047',
                background: 'linear-gradient(180deg, rgba(124,45,18,0.88), rgba(69,26,3,0.92))',
                color: '#fef08a',
                fontSize: 10.5,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.45)',
              }}
            >
              <img src={spriteUrl(b.sprite)} alt={b.label} style={{ width: 22, height: 22, objectFit: 'contain' }} />
              <span>{b.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Authentic Floating Island Wooden Signposts (Screenshot 2 style) */}
      {islandPins.map((pin) => (
        <button
          key={pin.label}
          onClick={pin.onClick}
          style={{
            position: 'absolute',
            top: pin.top,
            left: pin.left,
            transform: 'translate(-50%, -50%)',
            zIndex: 5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <div
            style={{
              padding: '5px 12px',
              borderRadius: 8,
              border: '2px solid #78350f',
              background: 'linear-gradient(180deg, #fde047 0%, #f59e0b 65%, #d97706 100%)',
              boxShadow: '0 4px 10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.85)',
              color: '#450a0a',
              fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
              fontWeight: 900,
              fontSize: 12.5,
              whiteSpace: 'nowrap',
              textShadow: '0 1px 0 rgba(255,255,255,0.65)',
            }}
          >
            {pin.label}
          </div>
          {pin.sub && (
            <span
              style={{
                marginTop: 2,
                fontSize: 9.5,
                fontWeight: 800,
                color: '#fffbeb',
                background: 'rgba(28,12,6,0.78)',
                padding: '0 6px',
                borderRadius: 99,
                border: '1px solid rgba(253,224,71,0.5)',
              }}
            >
              {pin.sub}
            </span>
          )}
          {/* Wooden Signpost Pole */}
          <div
            style={{
              width: 5,
              height: 12,
              background: 'linear-gradient(90deg, #451a03, #92400e, #451a03)',
              borderBottomLeftRadius: 2,
              borderBottomRightRadius: 2,
              marginTop: -1,
            }}
          />
        </button>
      ))}

      {showChat && <ChatModal onClose={() => setShowChat(false)} />}
    </div>
  );
};
