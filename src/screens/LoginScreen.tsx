import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { rawUrl } from '../data/gameDb';
import { audioEngine } from '../engine/audio';

const SERVERS = [
  { id: 1, name: 'S1 - Hoa Quả Sơn', status: 'Mới mở', color: '#4ade80' },
  { id: 2, name: 'S2 - Đại Náo Thiên Cung', status: 'Đông đúc', color: '#facc15' },
  { id: 3, name: 'S3 - Lôi Âm Tự', status: 'Ổn định', color: '#38bdf8' },
];

export const LoginScreen: React.FC = () => {
  const { state, navigate, resetGame } = useGame();
  const [serverId, setServerId] = useState(1);

  const handleEnter = () => {
    audioEngine.playSfx('click');
    audioEngine.playBgm('default');
    if (state.created) {
      navigate('home');
    } else {
      navigate('create');
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundImage: `url(${rawUrl('ui/login/vn_background.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '32px 20px 28px',
      }}
    >
      {/* Top gradient scrim for readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(15,6,2,0.35) 0%, rgba(15,6,2,0.12) 45%, rgba(15,6,2,0.88) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Logo & Subtitle */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: 14,
        }}
      >
        <img
          src={rawUrl('ui/login/logoname.png')}
          alt="Mỹ Hầu Vương"
          className="anim-float anim-glow"
          style={{ maxWidth: '88%', height: 'auto', objectFit: 'contain' }}
        />
        <img
          src={rawUrl('ui/login/subtitle.png')}
          alt="Tây Du Ký"
          style={{ maxWidth: '64%', height: 'auto', marginTop: -6, objectFit: 'contain' }}
        />
        <div
          style={{
            marginTop: 8,
            padding: '3px 12px',
            borderRadius: 999,
            background: 'rgba(20, 9, 4, 0.72)',
            border: '1px solid #c6913f',
            fontSize: 11,
            color: '#fde68a',
            fontWeight: 700,
          }}
        >
          Phiên bản gốc 2.5.1 • Toàn bộ tài nguyên APK
        </div>
      </div>

      {/* Bottom Server Selector & Start Button */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 360,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div className="mhv-panel" style={{ padding: 12 }}>
          <div
            style={{
              fontSize: 11.5,
              color: '#d6b88d',
              fontWeight: 700,
              marginBottom: 8,
              textAlign: 'center',
            }}
          >
            CHỌN MÁY CHỦ TÂY DU
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {SERVERS.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  audioEngine.playSfx('click');
                  setServerId(s.id);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: serverId === s.id ? '1.5px solid #fde047' : '1px solid #5c3a1d',
                  background:
                    serverId === s.id
                      ? 'linear-gradient(90deg, rgba(180,83,9,0.55), rgba(124,45,18,0.65))'
                      : 'rgba(18, 9, 4, 0.7)',
                  color: '#fef3c7',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span>{s.name}</span>
                <span style={{ fontSize: 11, color: s.color }}>● {s.status}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleEnter}
          className="mhv-btn mhv-btn-gold"
          style={{
            width: '100%',
            padding: '14px 20px',
            fontSize: 16,
            letterSpacing: 0.8,
            boxShadow: '0 0 24px rgba(245, 158, 11, 0.55)',
          }}
        >
          {state.created ? `⚔️ TIẾP TỤC (${state.name} • Lv.${state.level})` : '🔥 BẮT ĐẦU TÂY DU KÝ'}
        </button>

        {state.created && (
          <button
            onClick={resetGame}
            className="mhv-btn mhv-btn-dark"
            style={{ width: '100%', padding: '8px 12px', fontSize: 12 }}
          >
            Tạo nhân vật mới (Xóa dữ liệu cũ)
          </button>
        )}
      </div>
    </div>
  );
};
