import React from 'react';
import { useGame } from '../context/GameContext';
import {
  computeTeamPower,
  expForLevel,
  spriteUrl,
} from '../data/gameDb';

export const TopHud: React.FC = () => {
  const { state, toggleMute, navigate } = useGame();
  const power = computeTeamPower(state);
  const nextExp = expForLevel(state.level);
  const expPct = Math.min(100, Math.round((state.exp / nextExp) * 100));

  const formatCoin = (n: number) =>
    n >= 10000 ? `${(n / 10000).toFixed(n >= 100000 ? 0 : 1)} Vạn` : n.toLocaleString();

  return (
    <div style={{ flexShrink: 0, zIndex: 20 }}>
      {/* Slim Original Top Announcement Strip (Screenshots 3, 7, 10) */}
      <div
        style={{
          background: 'linear-gradient(180deg, #4a1e0b 0%, #2c1005 100%)',
          borderBottom: '1px solid #92400e',
          padding: '2px 8px',
          fontSize: 10.5,
          color: '#fde68a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Chào mừng <b>{state.name}</b> • Lực chiến {power.toLocaleString()} • VIP{state.vip}
        </span>
        <button
          onClick={toggleMute}
          title={state.muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          style={{
            background: 'none',
            border: 'none',
            color: '#fde68a',
            fontSize: 12,
            cursor: 'pointer',
            padding: 0,
            flexShrink: 0,
          }}
        >
          {state.muted ? '🔇' : '🔊'}
        </button>
      </div>

      {/* Authentic Translucent Sky-Jade Top Bar (Screenshots 3 & 7) */}
      <div
        style={{
          position: 'relative',
          background:
            'linear-gradient(180deg, rgba(20, 184, 166, 0.92) 0%, rgba(13, 148, 136, 0.95) 60%, rgba(15, 118, 110, 0.98) 100%)',
          borderBottom: '2px solid #78350f',
          padding: '4px 8px 6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          boxShadow: '0 3px 8px rgba(0,0,0,0.45)',
        }}
      >
        {/* Left: Player Name + LV + Stamina */}
        <div
          onClick={() => navigate('formation')}
          style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, cursor: 'pointer' }}
        >
          <span
            style={{
              fontWeight: 900,
              fontSize: 12.5,
              color: '#ffffff',
              textShadow: '0 1px 2px #042f2e, 0 0 3px #000',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: 96,
            }}
          >
            {state.name}
          </span>
          <span
            style={{
              fontWeight: 900,
              fontSize: 13,
              color: '#fef08a',
              textShadow: '0 1px 2px #451a03, 0 0 3px #000',
              flexShrink: 0,
            }}
          >
            LV{state.level}
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: '#fffbeb',
              textShadow: '0 1px 2px #000',
              flexShrink: 0,
            }}
          >
            Thể {state.stamina}
          </span>
        </div>

        {/* Right: Gold (KNB) + Silver (Bạc) with original APK ingot icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div
            onClick={() => navigate('shop')}
            style={{ display: 'flex', alignItems: 'center', gap: 3, cursor: 'pointer' }}
            title="Kim Nguyên Bảo"
          >
            <img src={spriteUrl('ic_005.png')} alt="Vàng" style={{ width: 19, height: 19, objectFit: 'contain' }} />
            <span style={{ fontSize: 12, fontWeight: 900, color: '#fef08a', textShadow: '0 1px 2px #000' }}>
              {state.gold.toLocaleString()}
            </span>
          </div>

          <div
            onClick={() => navigate('shop')}
            style={{ display: 'flex', alignItems: 'center', gap: 3, cursor: 'pointer' }}
            title="Bạc"
          >
            <img src={spriteUrl('ic_006.png')} alt="Bạc" style={{ width: 19, height: 19, objectFit: 'contain' }} />
            <span style={{ fontSize: 12, fontWeight: 900, color: '#f8fafc', textShadow: '0 1px 2px #000' }}>
              {formatCoin(state.silver)}
            </span>
          </div>
        </div>

        {/* Thin Green EXP Progress Line at Bottom Edge */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            background: 'rgba(0,0,0,0.45)',
          }}
        >
          <div
            style={{
              width: `${expPct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #4ade80, #fde047)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>
    </div>
  );
};
