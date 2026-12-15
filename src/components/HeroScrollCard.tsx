import React from 'react';
import {
  MAGIC_MAP,
  QUALITY_META,
  getHeroAvatar,
  getHeroFullBody,
  getMagicIcon,
  hasFullBodyArt,
  spriteUrl,
} from '../data/gameDb';
import type { HeroDef } from '../types/game';

interface HeroScrollCardProps {
  hero: HeroDef;
  displayName?: string;
  level?: number;
  evolve?: number;
  goldTier?: number;
  size?: 'lg' | 'md' | 'sm';
  variant?: 'card' | 'stage';
  hintText?: string;
  onClick?: () => void;
  className?: string;
}

const QUALITY_PALETTE: Record<
  number,
  {
    bgGradient: string;
    halo: string;
    sealBg: string;
    ringSprite: string;
    nameColor: string;
    inkBg: string;
  }
> = {
  0: {
    bgGradient: 'linear-gradient(180deg, #f1f5f9 0%, #cbd5e1 55%, #94a3b8 100%)',
    halo: 'rgba(148, 163, 184, 0.45)',
    sealBg: '#475569',
    ringSprite: 'ic_051.png',
    nameColor: '#1e293b',
    inkBg: 'bg_tujian_01.png',
  },
  1: {
    bgGradient: 'linear-gradient(180deg, #ecfdf5 0%, #bbf7d0 55%, #6ee7b7 100%)',
    halo: 'rgba(34, 197, 94, 0.48)',
    sealBg: '#15803d',
    ringSprite: 'ic_053.png',
    nameColor: '#14532d',
    inkBg: 'bg_longgong_03.png',
  },
  2: {
    bgGradient: 'linear-gradient(180deg, #f0f9ff 0%, #bae6fd 55%, #7dd3fc 100%)',
    halo: 'rgba(14, 165, 233, 0.52)',
    sealBg: '#0369a1',
    ringSprite: 'ic_054.png',
    nameColor: '#0c4a6e',
    inkBg: 'bg_longgong_03.png',
  },
  3: {
    bgGradient: 'linear-gradient(180deg, #faf5ff 0%, #e9d5ff 52%, #c084fc 100%)',
    halo: 'rgba(168, 85, 247, 0.55)',
    sealBg: '#7e22ce',
    ringSprite: 'ic_052.png',
    nameColor: '#581c87',
    inkBg: 'bg_baishenxian_02.png',
  },
  4: {
    bgGradient: 'linear-gradient(180deg, #fff7ed 0%, #fed7aa 52%, #fb923c 100%)',
    halo: 'rgba(249, 115, 22, 0.6)',
    sealBg: '#c2410c',
    ringSprite: 'ic_050.png',
    nameColor: '#7c2d12',
    inkBg: 'bg_baishenxian_02.png',
  },
  5: {
    bgGradient: 'linear-gradient(180deg, #fefce8 0%, #fef08a 50%, #eab308 100%)',
    halo: 'rgba(250, 204, 21, 0.72)',
    sealBg: '#b91c1c',
    ringSprite: 'ic_049.png',
    nameColor: '#713f12',
    inkBg: 'bg_shenmiao_22.png',
  },
  6: {
    bgGradient: 'linear-gradient(180deg, #fefce8 0%, #fde047 50%, #d97706 100%)',
    halo: 'rgba(245, 158, 11, 0.72)',
    sealBg: '#b91c1c',
    ringSprite: 'ic_049.png',
    nameColor: '#78350f',
    inkBg: 'bg_shenmiao_22.png',
  },
};

export const HeroScrollCard: React.FC<HeroScrollCardProps> = ({
  hero,
  displayName,
  level,
  evolve,
  goldTier = 0,
  size = 'lg',
  variant = 'card',
  hintText,
  onClick,
  className = '',
}) => {
  const qMeta = QUALITY_META[hero.quality] || QUALITY_META[2];
  const pal = QUALITY_PALETTE[hero.quality] || QUALITY_PALETTE[2];
  const innateMagic = MAGIC_MAP.get(hero.magicId);
  const name = displayName || hero.name;
  const isGold = goldTier >= 1;

  const goldBorder = isGold ? '3px solid #fde047' : `2.5px solid ${qMeta.border}`;
  const goldGlow = isGold
    ? '0 0 28px rgba(250,204,21,0.95), 0 0 12px rgba(245,158,11,0.9), inset 0 0 14px rgba(254,240,138,0.65), 0 10px 22px rgba(0,0,0,0.75)'
    : `0 0 22px ${qMeta.glow}, inset 0 0 0 1.5px rgba(254,240,138,0.35), 0 10px 22px rgba(0,0,0,0.72)`;

  const goldBadge = isGold ? (
    <span
      style={{
        position: 'absolute',
        top: 5,
        right: 5,
        zIndex: 8,
        background: 'linear-gradient(180deg, #fef08a 0%, #f59e0b 55%, #b45309 100%)',
        border: '1px solid #fffbeb',
        color: '#451a03',
        fontSize: size === 'lg' ? 9.5 : 8.5,
        fontWeight: 900,
        padding: '1px 5px',
        borderRadius: 4,
        boxShadow: '0 0 10px rgba(250,204,21,0.95), 0 2px 4px rgba(0,0,0,0.7)',
      }}
    >
      ★ HK Cấp {goldTier}
    </span>
  ) : null;

  const dims =
    size === 'lg'
      ? { w: 162, h: 222, ring: 108, av: 90, titleSize: 13.5, pad: '8px 7px 7px' }
      : size === 'md'
      ? { w: 114, h: 156, ring: 76, av: 64, titleSize: 11.5, pad: '6px 5px 5px' }
      : { w: 128, h: 172, ring: 84, av: 70, titleSize: 11.5, pad: '6px 5px 6px' };

  if (hasFullBodyArt(hero.code)) {
    if (variant === 'stage') {
      return (
        <div
          onClick={onClick}
          className={`${className} ${isGold ? 'gold-stage-aura' : ''}`}
          style={{
            width: '100%',
            maxWidth: 230,
            height: 258,
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            cursor: onClick ? 'pointer' : 'default',
            flexShrink: 0,
            overflow: 'visible',
          }}
        >
          {/* Warm Parchment & Crimson-Gold Sunburst Backdrop (Mỹ Hầu Vương Mobile style) */}
          <div
            style={{
              position: 'absolute',
              inset: '4px -8px 10px',
              borderRadius: '50%',
              background: isGold
                ? 'radial-gradient(ellipse at 50% 48%, rgba(254,240,138,0.78) 0%, rgba(245,158,11,0.34) 48%, rgba(185,28,28,0.12) 72%, transparent 86%)'
                : 'radial-gradient(ellipse at 50% 50%, rgba(254,249,231,0.88) 0%, rgba(253,230,138,0.38) 46%, rgba(185,28,28,0.14) 72%, transparent 88%)',
              pointerEvents: 'none',
            }}
          />

          {/* Subtle Radial Sunburst Beams */}
          <div
            style={{
              position: 'absolute',
              inset: '2px -6px 14px',
              borderRadius: '50%',
              background:
                'repeating-conic-gradient(from -10deg at 50% 48%, rgba(185,28,28,0.11) 0deg 8deg, transparent 8deg 24deg)',
              WebkitMaskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.85) 20%, transparent 74%)',
              maskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.85) 20%, transparent 74%)',
              pointerEvents: 'none',
            }}
          />

          {/* Soft Cloud Mist Under Feet */}
          <div
            style={{
              position: 'absolute',
              bottom: 6,
              left: '8%',
              right: '8%',
              height: 28,
              borderRadius: '50%',
              background:
                'radial-gradient(ellipse at center, rgba(255,251,235,0.92) 0%, rgba(254,243,199,0.55) 55%, transparent 82%)',
              filter: 'blur(3px)',
              pointerEvents: 'none',
              zIndex: 4,
            }}
          />

          {/* Full-Body Standing Character (Uncropped Head-to-Toe) */}
          <img
            src={getHeroFullBody(hero.code)}
            alt={name}
            style={{
              position: 'relative',
              zIndex: 3,
              width: '100%',
              height: '96%',
              objectFit: 'contain',
              objectPosition: 'center bottom',
              borderRadius: 12,
              filter: isGold
                ? 'drop-shadow(0 0 12px rgba(250,204,21,0.9)) drop-shadow(0 8px 10px rgba(69,26,3,0.45))'
                : 'drop-shadow(0 6px 10px rgba(69,26,3,0.42))',
              pointerEvents: 'none',
            }}
          />

          {/* Top-Left Cinnabar Quality Seal */}
          <span
            style={{
              position: 'absolute',
              top: 6,
              left: 2,
              zIndex: 8,
              background: pal.sealBg,
              border: '1.5px solid #fef08a',
              color: '#fffbeb',
              fontSize: 10,
              fontWeight: 900,
              padding: '1px 6px',
              borderRadius: 4,
              boxShadow: '0 2px 5px rgba(0,0,0,0.55)',
            }}
          >
            {qMeta.label}
          </span>

          {/* Top-Right Traditional Calligraphy Name Callout (like "Đấu Chiến Thắng Phật") */}
          <div
            style={{
              position: 'absolute',
              top: 6,
              right: -2,
              zIndex: 8,
              maxWidth: 108,
              background: 'linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%)',
              border: isGold ? '1.5px solid #d97706' : '1.5px solid #991b1b',
              borderRadius: '10px 10px 10px 3px',
              padding: '3px 7px',
              boxShadow: '0 3px 8px rgba(69,26,3,0.35)',
              textAlign: 'center',
              lineHeight: 1.15,
            }}
          >
            <div
              style={{
                fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                fontWeight: 900,
                fontSize: 10.5,
                color: '#7f1d1d',
                wordBreak: 'break-word',
              }}
            >
              {name}
              {evolve && evolve > 0 ? ` +${evolve}` : ''}
            </div>
            {isGold && (
              <div style={{ fontSize: 8.5, fontWeight: 900, color: '#b45309', marginTop: 1 }}>
                ★ Hoàng Kim {goldTier}
              </div>
            )}
          </div>

          {hintText && (
            <div
              style={{
                position: 'absolute',
                bottom: 2,
                zIndex: 7,
                background: 'rgba(69, 26, 3, 0.72)',
                border: '1px solid rgba(254, 240, 138, 0.55)',
                color: '#fef3c7',
                fontSize: 9.5,
                fontWeight: 800,
                padding: '1px 8px',
                borderRadius: 99,
                boxShadow: '0 2px 4px rgba(0,0,0,0.45)',
              }}
            >
              {hintText}
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        onClick={onClick}
        className={`${className} ${isGold ? 'gold-card-frame' : ''}`}
        style={{
          width: dims.w,
          height: dims.h,
          borderRadius: 11,
          border: goldBorder,
          background: isGold
            ? 'radial-gradient(circle at 50% 42%, #fffbeb 0%, #fde68a 52%, #d97706 100%)'
            : 'radial-gradient(circle at 50% 45%, #fffdf5 0%, #f5e2ba 58%, #d6ad6e 100%)',
          boxShadow: goldGlow,
          overflow: 'hidden',
          position: 'relative',
          cursor: onClick ? 'pointer' : 'default',
          flexShrink: 0,
        }}
      >
        {/* Subtle Crimson-Gold Fan Rays Behind Full-Body Art */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'repeating-conic-gradient(from -10deg at 50% 45%, rgba(185,28,28,0.08) 0deg 10deg, transparent 10deg 26deg)',
            pointerEvents: 'none',
          }}
        />

        <img
          src={getHeroFullBody(hero.code)}
          alt={name}
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            height: '86%',
            marginTop: 4,
            objectFit: 'contain',
            objectPosition: 'center bottom',
            filter: 'drop-shadow(0 4px 6px rgba(69,26,3,0.35))',
          }}
        />

        {isGold && <div className="gold-shimmer-overlay" />}

        {/* Top-left traditional cinnabar quality stamp */}
        <span
          style={{
            position: 'absolute',
            top: 5,
            left: 5,
            zIndex: 8,
            background: pal.sealBg,
            border: '1px solid #fef08a',
            color: '#fffbeb',
            fontSize: size === 'lg' ? 10 : 9,
            fontWeight: 900,
            padding: '1px 5px',
            borderRadius: 4,
            boxShadow: '0 2px 4px rgba(0,0,0,0.65)',
          }}
        >
          {qMeta.label}
        </span>

        {goldBadge}

        {/* Bottom gradient caption */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 6,
            background: 'linear-gradient(180deg, transparent 0%, rgba(69,26,3,0.92) 55%)',
            padding: '12px 6px 5px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
              fontWeight: 900,
              fontSize: dims.titleSize - 0.5,
              color: '#fef08a',
              textShadow: '0 1px 3px #000',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {name}
            {evolve && evolve > 0 ? ` +${evolve}` : ''}
          </div>
          {hintText && (
            <div style={{ fontSize: 9.5, fontWeight: 700, color: '#fde68a', marginTop: 1 }}>
              {hintText}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Ornate Ink-Wash Xianxia Scroll Card for the 140+ heroes using original 93x93 APK face
  return (
    <div
      onClick={onClick}
      className={`${className} ${isGold ? 'gold-card-frame' : ''}`}
      style={{
        width: dims.w,
        height: dims.h,
        borderRadius: 11,
        border: goldBorder,
        background: isGold
          ? 'linear-gradient(180deg, #fffbeb 0%, #fde047 48%, #d97706 100%)'
          : pal.bgGradient,
        boxShadow: isGold
          ? goldGlow
          : `0 0 22px ${qMeta.glow}, inset 0 0 0 2px rgba(120,53,15,0.42), 0 10px 22px rgba(0,0,0,0.68)`,
        padding: dims.pad,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        flexShrink: 0,
      }}
    >
      {isGold && <div className="gold-shimmer-overlay" />}
      {goldBadge}
      {/* Subtle Ink-Wash Landscape Layer from APK */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${spriteUrl(pal.inkBg)})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.22,
          mixBlendMode: 'multiply',
          pointerEvents: 'none',
        }}
      />

      {/* Celestial Halo Rays Behind Portrait */}
      <div
        style={{
          position: 'absolute',
          top: '46%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: dims.w * 1.1,
          height: dims.w * 1.1,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${pal.halo} 0%, rgba(255,255,255,0.2) 45%, transparent 72%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Auspicious Corner Ornaments */}
      <div
        style={{
          position: 'absolute',
          inset: 4,
          border: '1px solid rgba(120, 53, 15, 0.35)',
          borderRadius: 7,
          pointerEvents: 'none',
        }}
      />

      {/* Top Row: Cinnabar Quality Chop + Calligraphy Name */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '0 2px',
        }}
      >
        <span
          style={{
            background: pal.sealBg,
            border: '1px solid #fef08a',
            color: '#fffbeb',
            fontSize: size === 'lg' ? 9.5 : 8.5,
            fontWeight: 900,
            padding: '1px 4px',
            borderRadius: 3,
            flexShrink: 0,
            lineHeight: '13px',
          }}
        >
          {qMeta.label}
        </span>
        <span
          style={{
            fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
            fontWeight: 900,
            fontSize: dims.titleSize,
            color: pal.nameColor,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            flex: 1,
            textShadow: '0 1px 0 rgba(255,255,255,0.75)',
          }}
        >
          {name}
        </span>
      </div>

      {/* Center Medallion: Original 93x93 Portrait inside APK Quality Ring */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: dims.ring,
          height: dims.ring,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          src={getHeroAvatar(hero.code)}
          alt={name}
          style={{
            width: dims.av,
            height: dims.av,
            borderRadius: '50%',
            objectFit: 'cover',
            boxShadow: '0 4px 10px rgba(0,0,0,0.45)',
          }}
        />
        <img
          src={spriteUrl(pal.ringSprite)}
          alt="Khung phẩm chất"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
          }}
        />
        {level !== undefined && (
          <span
            style={{
              position: 'absolute',
              bottom: 0,
              background: '#7c2d12',
              border: '1px solid #fde047',
              color: '#fef08a',
              fontSize: 9,
              fontWeight: 900,
              padding: '0 6px',
              borderRadius: 999,
            }}
          >
            Lv.{level}
            {evolve && evolve > 0 ? ` +${evolve}` : ''}
          </span>
        )}
      </div>

      {/* Bottom Innate Magic Treasure Badge + Hint */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          background: 'linear-gradient(90deg, rgba(69,26,3,0.9), rgba(124,45,18,0.88), rgba(69,26,3,0.9))',
          border: '1px solid rgba(250,204,21,0.55)',
          borderRadius: 6,
          padding: size === 'lg' ? '3px 5px' : '2px 4px',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <img
          src={getMagicIcon(innateMagic?.code || 'magic001')}
          alt={innateMagic?.name || 'Pháp Bảo'}
          style={{
            width: size === 'lg' ? 20 : 16,
            height: size === 'lg' ? 20 : 16,
            objectFit: 'contain',
            flexShrink: 0,
          }}
        />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: size === 'lg' ? 9.5 : 8.5,
              fontWeight: 800,
              color: '#fef08a',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {innateMagic?.name || 'Cửu Thiên Thần Công'}
          </div>
          {hintText && size === 'lg' && (
            <div style={{ fontSize: 8.5, color: '#fed7aa', fontWeight: 700 }}>{hintText}</div>
          )}
        </div>
      </div>
    </div>
  );
};
