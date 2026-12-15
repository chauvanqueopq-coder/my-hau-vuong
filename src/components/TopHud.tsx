import React from 'react';
import { useGame } from '../context/GameContext';
import {
  STARTER_PROFILES,
  computeTeamPower,
  expForLevel,
  getHeroAvatar,
} from '../data/gameDb';

export const TopHud: React.FC = () => {
  const { state, toggleMute, navigate } = useGame();
  const profile = STARTER_PROFILES[state.starterIdx] || STARTER_PROFILES[1];
  const power = computeTeamPower(state);
  const nextExp = expForLevel(state.level);
  const expPct = Math.min(100, Math.round((state.exp / nextExp) * 100));

  return (
    <div
      style={{
        flexShrink: 0,
        background: 'linear-gradient(180deg, #431d0c 0%, #240f06 100%)',
        borderBottom: '2px solid #c6913f',
        padding: '6px 10px 7px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.65)',
        zIndex: 20,
      }}
    >
      {/* Row 1: Avatar, Name, VIP, Power, Mute */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          onClick={() => navigate('formation')}
          style={{
            position: 'relative',
            width: 44,
            height: 44,
            borderRadius: 10,
            border: '2px solid #fbbf24',
            overflow: 'hidden',
            background: '#1c0f08',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <img
            src={getHeroAvatar(profile.code)}
            alt={state.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <span
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              background: '#7c2d12',
              color: '#fde047',
              fontSize: 10,
              fontWeight: 900,
              padding: '0 4px',
              borderTopLeftRadius: 5,
            }}
          >
            {state.level}
          </span>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                fontWeight: 800,
                fontSize: 13.5,
                color: '#fef3c7',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {state.name}
            </span>
            <span
              style={{
                background: 'linear-gradient(180deg,#f59e0b,#b45309)',
                color: '#fffbeb',
                fontSize: 10,
                fontWeight: 900,
                padding: '1px 5px',
                borderRadius: 4,
                border: '1px solid #fde68a',
              }}
            >
              VIP {state.vip}
            </span>
          </div>

          {/* EXP Bar */}
          <div
            style={{
              marginTop: 3,
              height: 7,
              background: '#110703',
              borderRadius: 4,
              border: '1px solid #784c1b',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${expPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #16a34a, #4ade80)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <div
            style={{
              marginTop: 2,
              fontSize: 11,
              color: '#fbbf24',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span>⚔️ Chiến lực: {power.toLocaleString()}</span>
          </div>
        </div>

        <button
          onClick={toggleMute}
          title={state.muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          className="mhv-btn mhv-btn-dark"
          style={{ padding: '5px 8px', fontSize: 13 }}
        >
          {state.muted ? '🔇' : '🔊'}
        </button>
      </div>

      {/* Row 2: Resources with Original APK Icons */}
      <div
        style={{
          marginTop: 6,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 5,
          fontSize: 11,
          fontWeight: 700,
        }}
      >
        <div
          style={{
            background: 'rgba(12, 6, 3, 0.72)',
            border: '1px solid #6b421c',
            borderRadius: 6,
            padding: '2px 6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 4,
          }}
        >
          <img src="./assets/sprites/ic_zhujiemian_09.png" alt="Bạc" style={{ width: 18, height: 15, objectFit: 'contain' }} />
          <span style={{ color: '#f8fafc' }}>{state.silver.toLocaleString()}</span>
        </div>
        <div
          style={{
            background: 'rgba(12, 6, 3, 0.72)',
            border: '1px solid #854d0e',
            borderRadius: 6,
            padding: '2px 6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 4,
          }}
        >
          <img src="./assets/sprites/ic_zhujiemian_08.png" alt="Vàng" style={{ width: 18, height: 15, objectFit: 'contain' }} />
          <span style={{ color: '#fde047' }}>{state.gold.toLocaleString()}</span>
        </div>
        <div
          style={{
            background: 'rgba(12, 6, 3, 0.72)',
            border: '1px solid #7f1d1d',
            borderRadius: 6,
            padding: '2px 6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 4,
          }}
        >
          <img src="./assets/sprites/item006_b.png" alt="Thể lực" style={{ width: 16, height: 16, objectFit: 'contain' }} />
          <span style={{ color: '#fda4af' }}>
            {state.stamina}/{state.maxStamina}
          </span>
        </div>
        <div
          style={{
            background: 'rgba(12, 6, 3, 0.72)',
            border: '1px solid #1e3a8a',
            borderRadius: 6,
            padding: '2px 6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 4,
          }}
        >
          <img src="./assets/sprites/item007_b.png" alt="Nguyên khí" style={{ width: 16, height: 16, objectFit: 'contain' }} />
          <span style={{ color: '#7dd3fc' }}>
            {state.spirit}/{state.maxSpirit}
          </span>
        </div>
      </div>
    </div>
  );
};
