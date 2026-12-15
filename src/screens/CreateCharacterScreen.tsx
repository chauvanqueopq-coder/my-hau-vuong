import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { HERO_NAMES, STARTER_PROFILES, spriteUrl } from '../data/gameDb';
import { audioEngine } from '../engine/audio';

export const CreateCharacterScreen: React.FC = () => {
  const { createCharacter } = useGame();
  const [selectedIdx, setSelectedIdx] = useState(1); // Default Mỹ Hầu
  const [name, setName] = useState(
    () => HERO_NAMES[Math.floor(Math.random() * HERO_NAMES.length)] || 'Tề Thiên Đại Thánh'
  );

  const current = STARTER_PROFILES[selectedIdx];

  const randomizeName = () => {
    audioEngine.playSfx('click');
    const pick = HERO_NAMES[Math.floor(Math.random() * HERO_NAMES.length)];
    if (pick) setName(pick);
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundImage: `url(${spriteUrl('bg_chuangjianjuese_06.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 14px 18px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(20,9,4,0.75) 0%, rgba(20,9,4,0.2) 40%, rgba(20,9,4,0.92) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Header */}
      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
        <div className="mhv-title" style={{ fontSize: 22 }}>
          KHỞI TẠO NHÂN VẬT
        </div>
        <div style={{ fontSize: 12, color: '#e7c99d', marginTop: 2 }}>
          Chọn hóa thân Tam Giới: Tiên • Yêu • Phật
        </div>
      </div>

      {/* Center Hero Full Artwork */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 0,
        }}
      >
        <img
          key={current.idx}
          src={current.art}
          alt={current.title}
          className="anim-float"
          style={{
            maxHeight: '58%',
            maxWidth: '82%',
            objectFit: 'contain',
            filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.85))',
          }}
        />
        <div
          className="mhv-panel"
          style={{
            marginTop: 8,
            padding: '10px 14px',
            width: '100%',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <span
              style={{
                background: '#991b1b',
                border: '1px solid #fbbf24',
                borderRadius: 6,
                padding: '1px 8px',
                fontSize: 11,
                fontWeight: 800,
                color: '#fde047',
              }}
            >
              {current.clan}
            </span>
            <span style={{ fontWeight: 800, fontSize: 15, color: '#fef08a' }}>
              {current.title}
            </span>
          </div>
          <p style={{ fontSize: 12, color: '#e5d0b1', marginTop: 5, lineHeight: 1.45 }}>
            {current.desc}
          </p>
        </div>
      </div>

      {/* Bottom 6 Character Selector + Name Input + Confirm */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
          {STARTER_PROFILES.map((p) => {
            const active = p.idx === selectedIdx;
            return (
              <button
                key={p.idx}
                onClick={() => {
                  audioEngine.playSfx('click');
                  setSelectedIdx(p.idx);
                }}
                style={{
                  padding: 3,
                  borderRadius: 8,
                  border: active ? '2px solid #fde047' : '1.5px solid #6b421c',
                  background: active ? 'rgba(180,83,9,0.75)' : 'rgba(20,10,5,0.75)',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <img
                  src={spriteUrl(`${p.code}_d.png`)}
                  alt={p.title}
                  style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', borderRadius: 5 }}
                />
                <span style={{ fontSize: 9.5, fontWeight: 700, color: active ? '#fef08a' : '#cbb28c', marginTop: 2 }}>
                  {p.clan.replace(' Tộc', '')}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            value={name}
            maxLength={18}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nhập danh hiệu..."
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: 8,
              border: '1.5px solid #c6913f',
              background: 'rgba(14, 7, 3, 0.9)',
              color: '#fef3c7',
              fontWeight: 700,
              fontSize: 14,
              outline: 'none',
            }}
          />
          <button
            onClick={randomizeName}
            className="mhv-btn mhv-btn-dark"
            style={{ padding: '0 14px', fontSize: 16 }}
            title="Tên ngẫu nhiên"
          >
            🎲
          </button>
        </div>

        <button
          onClick={() => createCharacter(name, selectedIdx)}
          className="mhv-btn mhv-btn-gold"
          style={{ width: '100%', padding: '13px 18px', fontSize: 15 }}
        >
          ✨ NHẬP THẾ TÂY DU
        </button>
      </div>
    </div>
  );
};
