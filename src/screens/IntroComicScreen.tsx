import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { spriteUrl } from '../data/gameDb';
import { audioEngine } from '../engine/audio';

const COMIC_PAGES = [
  {
    bg: 'part1_4.png',
    panels: ['part1_1.png', 'part1_2.png', 'part1_3.png'],
    title: 'Hồi I — Đại Náo Thiên Cung',
    caption: 'Năm xưa Mỹ Hầu Vương đại náo Thiên Đình, khiến chư vị Thần Tiên chấn động Tam Giới...',
  },
  {
    bg: 'part2_4.png',
    panels: ['part2_1.png', 'part2_2.png', 'part2_3.png'],
    title: 'Hồi II — Vô Thiên Xuất Thế',
    caption: 'Hậu Tây Du biến cố, Vô Thiên Tà Đế trỗi dậy gieo rắc tai ương khắp Địa Phủ và Thiên Giới!',
  },
  {
    bg: 'part3_4.png',
    panels: ['part3_1.png', 'part3_2.png', 'part3_3.png'],
    title: 'Hồi III — Hành Trình Cứu Tam Giới',
    caption: 'Hãy chiêu mộ chư vị Tiên Hữu, vượt qua 81 kiếp nạn và viết tiếp huyền thoại Mỹ Hầu Vương!',
  },
];

export const IntroComicScreen: React.FC = () => {
  const { navigate } = useGame();
  const [pageIdx, setPageIdx] = useState(0);
  const page = COMIC_PAGES[pageIdx];

  const handleNext = () => {
    audioEngine.playSfx('click');
    if (pageIdx + 1 < COMIC_PAGES.length) {
      setPageIdx((i) => i + 1);
    } else {
      navigate('home');
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundImage: `url(${spriteUrl(page.bg)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 14,
        backgroundColor: '#120804',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(12,5,2,0.55) 0%, rgba(12,5,2,0.2) 45%, rgba(12,5,2,0.88) 100%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="mhv-title" style={{ fontSize: 16 }}>
          {page.title} ({pageIdx + 1}/{COMIC_PAGES.length})
        </span>
        <button onClick={() => navigate('home')} className="mhv-btn mhv-btn-dark" style={{ padding: '4px 10px', fontSize: 11.5 }}>
          Bỏ qua ⏭
        </button>
      </div>

      {/* Original Comic Panels */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 10,
          padding: '10px 0',
        }}
      >
        {page.panels.map((p, i) => (
          <img
            key={`${pageIdx}_${p}`}
            src={spriteUrl(p)}
            alt={page.title}
            style={{
              maxWidth: '94%',
              maxHeight: i === 1 ? '34%' : '28%',
              objectFit: 'contain',
              borderRadius: 8,
              border: '2px solid #d4a048',
              boxShadow: '0 8px 20px rgba(0,0,0,0.8)',
            }}
          />
        ))}
      </div>

      <div className="mhv-panel" style={{ position: 'relative', zIndex: 2, padding: 14 }}>
        <p style={{ fontSize: 13, color: '#fef3c7', lineHeight: 1.5, textAlign: 'center' }}>
          {page.caption}
        </p>
        <button onClick={handleNext} className="mhv-btn mhv-btn-gold" style={{ width: '100%', marginTop: 10, padding: '10px 14px', fontSize: 14 }}>
          {pageIdx + 1 < COMIC_PAGES.length ? 'Trang Tiếp Theo ▸' : 'Vào Game Ngay!'}
        </button>
      </div>
    </div>
  );
};
