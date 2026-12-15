import React from 'react';
import { useGame } from '../context/GameContext';
import { spriteUrl } from '../data/gameDb';
import type { GameScreen } from '../types/game';

const NAV_ITEMS: { id: GameScreen; label: string; sprite: string }[] = [
  { id: 'home', label: 'Trang Chủ', sprite: 'vn_ic_040.png' },
  { id: 'formation', label: 'Tiên Trận', sprite: 'vn_ic_041.png' },
  { id: 'campaign', label: 'Tiên Lộ', sprite: 'vn_ic_042.png' },
  { id: 'liudao', label: 'Hàng Yêu', sprite: 'vn_ic_043.png' },
  { id: 'adventure', label: 'Tiên Duyên', sprite: 'vn_ic_044.png' },
  { id: 'arena', label: 'Đấu Pháp', sprite: 'vn_ic_045.png' },
  { id: 'shop', label: 'Tìm Tiên', sprite: 'vn_ic_046.png' },
];

export const BottomNav: React.FC = () => {
  const { screen, navigate } = useGame();

  return (
    <div
      style={{
        flexShrink: 0,
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        background: 'linear-gradient(180deg, #e7c288 0%, #c89650 48%, #8f5c24 100%)',
        borderTop: '2.5px solid #5c3310',
        padding: '2px 2px 3px',
        gap: 2,
        zIndex: 20,
        boxShadow: 'inset 0 2px 0 rgba(255,244,214,0.6), 0 -4px 12px rgba(0,0,0,0.55)',
      }}
    >
      {NAV_ITEMS.map((item) => {
        const active = screen === item.id;
        return (
          <button
            key={item.id}
            onClick={() => navigate(item.id)}
            title={item.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2px 1px',
              borderRadius: 7,
              border: active ? '1.5px solid #fef08a' : '1px solid transparent',
              background: active
                ? 'radial-gradient(circle, rgba(254,240,138,0.85) 0%, rgba(234,179,8,0.45) 100%)'
                : 'transparent',
              cursor: 'pointer',
              boxShadow: active ? '0 0 12px rgba(250,204,21,0.85)' : 'none',
              transition: 'all 0.14s ease',
            }}
          >
            <img
              src={spriteUrl(item.sprite)}
              alt={item.label}
              style={{
                width: '100%',
                maxWidth: 58,
                height: 48,
                objectFit: 'contain',
                filter: active
                  ? 'drop-shadow(0 0 6px rgba(254,240,138,0.9))'
                  : 'drop-shadow(0 2px 3px rgba(0,0,0,0.55))',
              }}
            />
          </button>
        );
      })}
    </div>
  );
};
