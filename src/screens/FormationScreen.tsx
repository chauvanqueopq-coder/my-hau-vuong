import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { HeroScrollCard } from '../components/HeroScrollCard';
import { SpriteFxPlayer } from '../components/SpriteFxPlayer';
import {
  BOOK_MAP,
  EQUIP_MAP,
  HERO_MAP,
  HORSE_MAP,
  MAGIC_MAP,
  QUALITY_META,
  computeHeroStats,
  getBookIcon,
  getEquipIcon,
  getHeroAvatar,
  getHeroFullBody,
  getHorseIcon,
  getMagicIcon,
  rawUrl,
  spriteUrl,
} from '../data/gameDb';

type GearSlot = 'weapon' | 'armor' | 'accessory' | 'magic' | 'horse' | 'book';

const STAT_SHADOW = '0 1px 2px #fff8e7, 0 0 6px rgba(255,255,255,0.85)';

export const FormationScreen: React.FC = () => {
  const {
    state,
    deployHero,
    levelUpHero,
    evolveHero,
    upgradeJinshen,
    upgradeMifa,
    transferHero,
    equipGear,
    strengthenEquip,
    upgradeMagic,
    trainHorse,
    upgradeBook,
    breakthroughGold,
    navigate,
  } = useGame();
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [pickingHero, setPickingHero] = useState(false);
  const [pickingGear, setPickingGear] = useState<GearSlot | null>(null);
  const [inspectingGearSlot, setInspectingGearSlot] = useState<GearSlot | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [pickingTransferTarget, setPickingTransferTarget] = useState(false);
  const [lvUpFxId, setLvUpFxId] = useState<number | null>(null);

  const heroUid = state.formation[selectedSlot];
  const owned = heroUid ? state.heroes.find((h) => h.uid === heroUid) : undefined;
  const def = owned ? HERO_MAP.get(owned.heroId) : undefined;
  const stats = owned ? computeHeroStats(owned, state) : null;
  const qMeta = QUALITY_META[def?.quality ?? 3];

  const innateMagic = def ? MAGIC_MAP.get(def.magicId) : undefined;

  const getEquippedInfo = (slot: GearSlot) => {
    if (!owned) return null;
    if (slot === 'weapon' && owned.weaponUid) {
      const e = state.equips.find((x) => x.uid === owned.weaponUid);
      const d = e ? EQUIP_MAP.get(e.equipId) : undefined;
      return d ? { uid: e!.uid, name: d.name, lv: e!.level, icon: getEquipIcon(d.code), q: d.quality, statLine: `Công +${d.atk + d.atkG * (e!.level - 1)} • Thủ +${d.def + d.defG * (e!.level - 1)} • Máu +${d.hp + d.hpG * (e!.level - 1)} • Pháp +${d.mag + d.magG * (e!.level - 1)}`, desc: d.desc || 'Vũ khí thần binh trong Tam Giới.' } : null;
    }
    if (slot === 'armor' && owned.armorUid) {
      const e = state.equips.find((x) => x.uid === owned.armorUid);
      const d = e ? EQUIP_MAP.get(e.equipId) : undefined;
      return d ? { uid: e!.uid, name: d.name, lv: e!.level, icon: getEquipIcon(d.code), q: d.quality, statLine: `Công +${d.atk + d.atkG * (e!.level - 1)} • Thủ +${d.def + d.defG * (e!.level - 1)} • Máu +${d.hp + d.hpG * (e!.level - 1)} • Pháp +${d.mag + d.magG * (e!.level - 1)}`, desc: d.desc || 'Chiến giáp hộ thân bền vững.' } : null;
    }
    if (slot === 'accessory' && owned.accessoryUid) {
      const e = state.equips.find((x) => x.uid === owned.accessoryUid);
      const d = e ? EQUIP_MAP.get(e.equipId) : undefined;
      return d ? { uid: e!.uid, name: d.name, lv: e!.level, icon: getEquipIcon(d.code), q: d.quality, statLine: `Công +${d.atk + d.atkG * (e!.level - 1)} • Thủ +${d.def + d.defG * (e!.level - 1)} • Máu +${d.hp + d.hpG * (e!.level - 1)} • Pháp +${d.mag + d.magG * (e!.level - 1)}`, desc: d.desc || 'Ngọc bội linh khí hộ mệnh.' } : null;
    }
    if (slot === 'magic' && owned.magicUid) {
      const m = state.magics.find((x) => x.uid === owned.magicUid);
      const d = m ? MAGIC_MAP.get(m.magicId) : undefined;
      return d ? { uid: m!.uid, name: d.name, lv: m!.level, icon: getMagicIcon(d.code), q: d.quality, statLine: `Uy lực ${d.basePower} • Công +${d.atk + m!.level * 12} • Pháp +${d.mag + m!.level * 18}`, desc: d.desc || 'Pháp bảo trứ danh trong Tây Du Ký.' } : null;
    }
    if (slot === 'horse' && owned.horseUid) {
      const h = state.horses.find((x) => x.uid === owned.horseUid);
      const d = h ? HORSE_MAP.get(h.horseId) : undefined;
      return d ? { uid: h!.uid, name: d.name, lv: h!.level, icon: getHorseIcon(d.code), q: d.quality, statLine: `Pháp +${d.mag + d.magG * (h!.level - 1)} • Máu +${d.hp + d.hpG * (h!.level - 1)} • Thủ +${d.def + d.defG * (h!.level - 1)}`, desc: d.desc || 'Linh thú tọa kỵ cưỡi mây đạp gió.' } : null;
    }
    if (slot === 'book' && owned.bookUid) {
      const b = state.books.find((x) => x.uid === owned.bookUid);
      const d = b ? BOOK_MAP.get(b.bookId) : undefined;
      return d ? { uid: b!.uid, name: d.name, lv: b!.level, icon: getBookIcon(d.code), q: d.quality, statLine: `Công +${d.atk + d.atkG * (b!.level - 1)} • Thủ +${d.def + d.defG * (b!.level - 1)} • Máu +${d.hp + d.hpG * (b!.level - 1)}`, desc: d.desc || 'Thiên Thư bí điển lưu truyền ngàn năm.' } : null;
    }
    return null;
  };

  const renderEquipBox = (
    slot: GearSlot | 'innate_book' | 'innate_magic',
    label: string,
    fallbackIcon: string
  ) => {
    let iconSrc: string | null = null;
    let lv: number | null = null;
    let borderCol = '#22c55e';

    if (slot === 'innate_book') {
      iconSrc = spriteUrl('book001_b.png');
      lv = owned ? Math.max(1, owned.evolve + 1) : null;
      borderCol = '#38bdf8';
    } else if (slot === 'innate_magic') {
      iconSrc = innateMagic ? getMagicIcon(innateMagic.code) : spriteUrl('magic001_b.png');
      lv = owned ? Math.max(1, owned.level) : null;
      borderCol = '#a855f7';
    } else {
      const eq = getEquippedInfo(slot);
      if (eq) {
        iconSrc = eq.icon;
        lv = eq.lv;
        borderCol = (QUALITY_META[eq.q] || QUALITY_META[2]).border;
      } else {
        borderCol = '#334155';
      }
    }

    const clickable = slot !== 'innate_book' && slot !== 'innate_magic';
    const hasEquipped = clickable && Boolean(getEquippedInfo(slot as GearSlot));

    return (
      <button
        onClick={() => {
          if (!clickable || !owned) return;
          if (hasEquipped) {
            setInspectingGearSlot(slot as GearSlot);
          } else {
            setPickingGear(slot as GearSlot);
          }
        }}
        title={label}
        style={{
          position: 'relative',
          width: 64,
          height: 64,
          borderRadius: 8,
          border: `3px solid ${hasEquipped ? '#9333ea' : borderCol}`,
          background: hasEquipped
            ? 'radial-gradient(circle at 50% 45%, rgba(126,34,206,0.45) 0%, rgba(30,10,46,0.92) 78%, rgba(16,6,26,0.98) 100%)'
            : 'radial-gradient(circle at 50% 45%, rgba(69,36,18,0.65) 0%, rgba(28,14,8,0.88) 100%)',
          boxShadow: hasEquipped
            ? 'inset 0 0 0 1.5px rgba(254,240,138,0.55), 0 4px 8px rgba(69,26,3,0.45)'
            : 'inset 0 0 6px rgba(0,0,0,0.65), 0 2px 5px rgba(69,26,3,0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: clickable ? 'pointer' : 'default',
          padding: 4,
        }}
      >
        {iconSrc ? (
          <img src={iconSrc} alt={label} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        ) : (
          <img
            src={spriteUrl(fallbackIcon)}
            alt={label}
            style={{ width: '88%', height: '88%', objectFit: 'contain', opacity: 0.72 }}
          />
        )}
        {lv !== null && (
          <span
            style={{
              position: 'absolute',
              bottom: 1,
              right: 2,
              background: 'linear-gradient(180deg, #b45309, #78350f)',
              border: '1px solid #fde047',
              color: '#fffbeb',
              fontSize: 10,
              fontWeight: 900,
              padding: '0 5px',
              borderRadius: 999,
              lineHeight: '14px',
            }}
          >
            {lv}
          </span>
        )}
      </button>
    );
  };

  const renderGearPicker = () => {
    if (!pickingGear || !owned) return null;
    let items: { uid: string; name: string; icon: string; quality: number; info: string }[] = [];
    if (pickingGear === 'weapon' || pickingGear === 'armor' || pickingGear === 'accessory') {
      const part = pickingGear === 'weapon' ? 1 : pickingGear === 'armor' ? 2 : 3;
      items = state.equips
        .map((e) => ({ e, d: EQUIP_MAP.get(e.equipId) }))
        .filter((x) => x.d && x.d.part === part)
        .map(({ e, d }) => ({
          uid: e.uid,
          name: `${d!.name} +${e.level}`,
          icon: getEquipIcon(d!.code),
          quality: d!.quality,
          info: `Công +${d!.atk + d!.atkG * (e.level - 1)} • Thủ +${d!.def + d!.defG * (e.level - 1)} • Máu +${d!.hp + d!.hpG * (e.level - 1)}`,
        }));
    } else if (pickingGear === 'magic') {
      items = state.magics
        .map((m) => ({ m, d: MAGIC_MAP.get(m.magicId) }))
        .filter((x) => Boolean(x.d))
        .map(({ m, d }) => ({
          uid: m.uid,
          name: `${d!.name} Lv.${m.level}`,
          icon: getMagicIcon(d!.code),
          quality: d!.quality,
          info: `Uy lực ${d!.basePower} • ${d!.scope === 1 ? 'Quần công' : 'Đơn mục tiêu'}`,
        }));
    } else if (pickingGear === 'horse') {
      items = state.horses
        .map((h) => ({ h, d: HORSE_MAP.get(h.horseId) }))
        .filter((x) => Boolean(x.d))
        .map(({ h, d }) => ({
          uid: h.uid,
          name: `${d!.name} Lv.${h.level}`,
          icon: getHorseIcon(d!.code),
          quality: d!.quality,
          info: `Pháp +${d!.mag + d!.magG * (h.level - 1)} • Máu +${d!.hp + d!.hpG * (h.level - 1)}`,
        }));
    } else if (pickingGear === 'book') {
      items = state.books
        .map((b) => ({ b, d: BOOK_MAP.get(b.bookId) }))
        .filter((x) => Boolean(x.d))
        .map(({ b, d }) => ({
          uid: b.uid,
          name: `${d!.name} Lv.${b.level}`,
          icon: getBookIcon(d!.code),
          quality: d!.quality,
          info: `Công +${d!.atk + d!.atkG * (b.level - 1)} • Thủ +${d!.def + d!.defG * (b.level - 1)} • Máu +${d!.hp + d!.hpG * (b.level - 1)}`,
        }));
    }

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.78)',
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 14,
        }}
      >
        <div className="mhv-panel" style={{ width: '100%', maxHeight: '80%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="mhv-section-header">
            <span className="mhv-title">Chọn Trang Bị</span>
            <button onClick={() => setPickingGear(null)} className="mhv-btn mhv-btn-dark" style={{ padding: '4px 10px' }}>
              Đóng
            </button>
          </div>
          <div style={{ padding: 10, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              onClick={() => {
                equipGear(owned.uid, pickingGear, undefined);
                setPickingGear(null);
              }}
              className="mhv-btn mhv-btn-dark"
              style={{ width: '100%' }}
            >
              Tháo trang bị hiện tại
            </button>
            {items.length === 0 && (
              <div style={{ textAlign: 'center', padding: 20, color: '#d6b88d', fontSize: 13 }}>
                Chưa có vật phẩm phù hợp. Hãy vào Tìm Tiên / Thương Thành mở rương!
              </div>
            )}
            {items.map((it) => {
              const qm = QUALITY_META[it.quality] || QUALITY_META[1];
              return (
                <div
                  key={it.uid}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: 8,
                    borderRadius: 8,
                    border: `1px solid ${qm.border}`,
                    background: 'rgba(20,10,5,0.85)',
                  }}
                >
                  <img src={it.icon} alt={it.name} style={{ width: 42, height: 42, borderRadius: 6, objectFit: 'contain' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 13, color: qm.color }}>{it.name}</div>
                    <div style={{ fontSize: 11, color: '#d6b88d' }}>{it.info}</div>
                  </div>
                  <button
                    onClick={() => {
                      equipGear(owned.uid, pickingGear, it.uid);
                      setPickingGear(null);
                    }}
                    className="mhv-btn mhv-btn-gold"
                    style={{ padding: '6px 10px', fontSize: 12 }}
                  >
                    Mặc
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${spriteUrl('bg_19.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        backgroundColor: '#e8d8b5',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      {/* Soft warm sunlight glow behind character stage without hiding mountain/maple scenery */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 48%, rgba(255,250,235,0.22) 0%, rgba(244,225,186,0.08) 58%, rgba(92,51,16,0.22) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Classic Carved Vermilion Header Bar: "Trận hình" (Exact Screenshot 6) */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 32,
          background: 'linear-gradient(180deg, #e7a56e 0%, #c87642 52%, #9a4a24 100%)',
          borderBottom: '2px solid #78350f',
          boxShadow: 'inset 0 1px 0 rgba(255,244,214,0.65), 0 2px 6px rgba(69,26,3,0.35)',
        }}
      >
        <span
          style={{
            fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
            fontWeight: 900,
            fontSize: 15,
            color: '#450a0a',
            textShadow: '0 1px 0 rgba(255,244,214,0.75)',
            letterSpacing: 0.6,
          }}
        >
          ❖ Trận hình ❖
        </span>
        <button
          onClick={() => navigate('home')}
          title="Đóng"
          style={{
            position: 'absolute',
            right: 8,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            color: '#7f1d1d',
            fontWeight: 900,
            fontSize: 16,
            cursor: 'pointer',
            lineHeight: 1,
          }}
        >
          ✕
        </button>
      </div>

      {/* TOP AVATAR BAR (Warm translucent parchment + golden circular hero rings like Screenshot 6) */}
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          display: 'flex',
          alignItems: 'center',
          background: 'linear-gradient(180deg, rgba(248,235,210,0.82) 0%, rgba(231,202,160,0.74) 100%)',
          borderBottom: '2px solid #92400e',
          padding: '6px 6px',
          gap: 6,
          boxShadow: '0 3px 8px rgba(69,26,3,0.28)',
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            overflowX: 'auto',
            padding: '2px 2px',
            scrollbarWidth: 'none',
          }}
        >
          {state.formation.map((uid, idx) => {
            const oh = uid ? state.heroes.find((h) => h.uid === uid) : undefined;
            const hd = oh ? HERO_MAP.get(oh.heroId) : undefined;
            const active = selectedSlot === idx;
            return (
              <button
                key={idx}
                onClick={() => setSelectedSlot(idx)}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: active ? 10 : '50%',
                  border: active ? '2.5px solid #06b6d4' : '2.5px solid #b45309',
                  background: active
                    ? 'radial-gradient(circle, #cffafe, #0e7490)'
                    : 'radial-gradient(circle, #fef3c7, #92400e)',
                  boxShadow: active
                    ? '0 0 12px rgba(6,182,212,0.85), inset 0 0 6px rgba(255,255,255,0.6)'
                    : '0 2px 5px rgba(69,26,3,0.45)',
                  overflow: 'hidden',
                  flexShrink: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 2,
                }}
              >
                {hd ? (
                  <img
                    src={getHeroAvatar(hd.code)}
                    alt={hd.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                  />
                ) : (
                  <img
                    src={spriteUrl('ic_055.png')}
                    alt="Trống"
                    style={{ width: '92%', height: '92%', objectFit: 'contain', opacity: 0.85 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Authentic Red Vertical Bố Trận Button */}
        <button
          onClick={() => setShowUpgradeModal(true)}
          title="Bố Trận & Bồi Dưỡng"
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <img
            src={spriteUrl('vn_ft_zhenrong_normal01.png')}
            alt="Bố Trận"
            style={{ height: 60, width: 'auto', display: 'block', filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.7))' }}
          />
        </button>
      </div>

      {/* HERO DETAIL BODY */}
      {owned && def && stats ? (
        <div
          style={{
            position: 'relative',
            zIndex: 4,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '8px 10px 10px',
            gap: 6,
          }}
        >
          {/* Authentic Jagged Calligraphy Ink-Brush Name + Quality + LV + EXP bar (Screenshot 6) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
              background:
                'linear-gradient(90deg, rgba(24,14,8,0.96) 0%, rgba(16,8,4,0.98) 58%, rgba(28,16,8,0.88) 92%, rgba(28,16,8,0.2) 100%)',
              clipPath:
                'polygon(0.5% 18%, 7% 4%, 25% 12%, 48% 2%, 74% 10%, 92% 4%, 99.5% 24%, 97% 84%, 83% 96%, 54% 88%, 20% 96%, 2% 82%)',
              padding: '5px 14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <span
                style={{
                  fontWeight: 900,
                  fontSize: 13.5,
                  color: '#fef3c7',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {def.quality === 6 ? state.name : def.name}
                {owned.evolve > 0 ? ` +${owned.evolve}` : ''}
              </span>
              <span
                style={{
                  background: '#b91c1c',
                  border: `1px solid ${qMeta.border}`,
                  color: '#fef08a',
                  fontSize: 10.5,
                  fontWeight: 900,
                  padding: '0 6px',
                  borderRadius: 4,
                  flexShrink: 0,
                }}
              >
                {qMeta.label}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <span style={{ fontWeight: 900, fontSize: 13, color: '#fbbf24' }}>LV {owned.level}</span>
              <div
                style={{
                  width: 64,
                  height: 10,
                  borderRadius: 5,
                  background: '#1c0f08',
                  border: '1px solid #92400e',
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: `${Math.min(100, (owned.level * 17) % 100 || 38)}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #f97316, #fbbf24)',
                  }}
                />
              </div>
              <span style={{ fontSize: 11, fontWeight: 800, color: '#4ade80' }}>
                {(owned.level * 17) % 100 || 38}%
              </span>
            </div>
          </div>

          {/* 4-Stat Calligraphy Row: Máu / Công / Thủ / Pháp (Direct on Parchment, Screenshot 6) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              textAlign: 'center',
              fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
              fontSize: 13,
              fontWeight: 900,
              color: '#7c2d12',
              textShadow: '0 0 6px #fef08a, 0 1px 0 #fffbeb',
              padding: '1px 2px',
            }}
          >
            <span>Máu {stats.hp}</span>
            <span>Công {stats.atk}</span>
            <span>Thủ {stats.def}</span>
            <span>Pháp {stats.mag}</span>
          </div>

          {/* MAIN STAGE: Left 3 Slots | Center Hero + Đổi | Right 4 Slots */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
              minHeight: 240,
            }}
          >
            {/* Left 3 slots: Thiên Thư, Pháp Bảo, Tuyệt Kỹ (Exact Screenshot 6 symmetry) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
              {renderEquipBox('book', 'Thiên Thư', 'book001_b.png')}
              {renderEquipBox('magic', 'Pháp Bảo', 'magic001_b.png')}
              {renderEquipBox('innate_magic', 'Tuyệt Kỹ', 'magic002_b.png')}
            </div>

            {/* Center Full-Body Hero on Lotus Pedestal + Đổi button */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                position: 'relative',
                height: '100%',
              }}
            >
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, width: '100%' }}>
                <HeroScrollCard
                  hero={def}
                  displayName={def.quality === 6 ? state.name : def.name}
                  level={owned.level}
                  evolve={owned.evolve}
                  goldTier={owned.goldTier}
                  size="lg"
                  variant="stage"
                  hintText="Chạm xem chi tiết"
                  className="anim-float"
                  onClick={() => setShowUpgradeModal(true)}
                />

                {/* Authentic Red Wooden "Đổi" Button (Screenshot 2) */}
                <button
                  onClick={() => setPickingHero(true)}
                  style={{
                    position: 'absolute',
                    right: -4,
                    bottom: 12,
                    width: 34,
                    height: 54,
                    borderRadius: 8,
                    border: '2px solid #451a03',
                    background: 'linear-gradient(180deg, #ea580c 0%, #c2410c 55%, #9a3412 100%)',
                    color: '#fef08a',
                    fontWeight: 900,
                    fontSize: 13,
                    boxShadow: 'inset 0 1px 0 rgba(254,240,138,0.5), 0 4px 8px rgba(0,0,0,0.65)',
                    cursor: 'pointer',
                  }}
                >
                  Đổi
                </button>
              </div>

              {/* Floating Thiên Thư badge at top-right of character (Screenshot 6) */}
              <button
                onClick={() => setPickingGear('book')}
                title="Lắp Thiên Thư"
                style={{
                  position: 'absolute',
                  top: 38,
                  right: -2,
                  zIndex: 9,
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <img
                  src={spriteUrl('book001_b.png')}
                  alt="Thiên Thư"
                  style={{
                    width: 38,
                    height: 38,
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 2px 4px rgba(69,26,3,0.65))',
                  }}
                />
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 900,
                    color: '#7c2d12',
                    background: 'rgba(254,243,199,0.92)',
                    border: '1px solid #b45309',
                    borderRadius: 4,
                    padding: '0 4px',
                    marginTop: -4,
                  }}
                >
                  Thiên Thư
                </span>
              </button>

              {/* Position + Tiên Lực row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 2,
                  marginBottom: 4,
                }}
              >
                <span
                  style={{
                    background: 'linear-gradient(180deg, #fffbeb 0%, #fde68a 100%)',
                    border: '1.5px solid #78350f',
                    borderRadius: 6,
                    padding: '1px 7px',
                    fontSize: 11,
                    fontWeight: 900,
                    color: '#451a03',
                    boxShadow: '0 2px 4px rgba(69,26,3,0.25)',
                  }}
                >
                  Vị trí {selectedSlot + 1}
                </span>
                <img src={spriteUrl('vn_ic_020.png')} alt="Tiên Lực" style={{ height: 22, width: 'auto' }} />
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 900,
                    color: '#b91c1c',
                    textShadow: '0 1px 0 #fef08a',
                  }}
                >
                  {stats.power.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Right 4 slots: Vũ Khí, Áo Giáp, Trang Sức, Tọa Kỵ */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
              {renderEquipBox('weapon', 'Vũ Khí', 'ic_057.png')}
              {renderEquipBox('armor', 'Áo Giáp', 'ic_059.png')}
              {renderEquipBox('accessory', 'Trang Sức', 'ic_058.png')}
              {renderEquipBox('horse', 'Tọa Kỵ', 'ic_056.png')}
            </div>
          </div>

          {/* BOTTOM THIÊN DUYÊN PARCHMENT SCROLL (Screenshot 2) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'linear-gradient(180deg, #f5e6cc 0%, #e5cda5 100%)',
              border: '2px solid #5c3310',
              borderRadius: 10,
              padding: '6px 8px',
              boxShadow: 'inset 0 1px 0 #fffbeb, 0 4px 10px rgba(0,0,0,0.55)',
            }}
          >
            <img
              src={spriteUrl('vn_ic_zhengrong_21.png')}
              alt="Thiên Duyên"
              style={{ height: 64, width: 'auto', flexShrink: 0 }}
            />
            <div
              style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '4px 8px',
                fontSize: 11.5,
                fontWeight: 800,
              }}
            >
              {def.relations.length === 0 ? (
                <span style={{ gridColumn: '1 / -1', color: '#78350f' }}>
                  Nhân vật chính hưởng hào quang Thần Miếu toàn đội.
                </span>
              ) : (
                def.relations.slice(0, 6).map((rel, i) => {
                  const active = stats.activeRelations.includes(rel.name);
                  return (
                    <div
                      key={i}
                      title={rel.desc}
                      style={{
                        color: active ? '#b91c1c' : '#78716c',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {active ? '♦ ' : '◇ '}
                      {rel.name}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ position: 'relative', zIndex: 4, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 }}>
          <div className="mhv-panel" style={{ padding: 24, textAlign: 'center', width: '100%' }}>
            <div style={{ fontSize: 15, fontWeight: 900, color: '#fde047', marginBottom: 8 }}>
              Vị trí {selectedSlot + 1} đang trống
            </div>
            <p style={{ fontSize: 12.5, color: '#d6b88d', marginBottom: 14 }}>
              Chọn thêm Tiên Hữu ra trận để lấp đầy đội hình 8 người và kích hoạt Thiên Duyên!
            </p>
            <button onClick={() => setPickingHero(true)} className="mhv-btn mhv-btn-gold">
              + Chọn Tiên Hữu Ra Trận
            </button>
          </div>
        </div>
      )}

      {/* Classic Hero Detail Popup (exact match to 01:33 in reference video) */}
      {showUpgradeModal && owned && def && stats && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.82)',
            zIndex: 55,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
          }}
        >
          <div
            className="mhv-panel"
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              backgroundImage: `url(${rawUrl('ui/xianyou/disable/cardInfo_allBg.jpg')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center top',
              color: '#3b1808',
              borderColor: '#7c2d12',
              borderRadius: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                background: 'linear-gradient(180deg, rgba(196,118,64,0.95) 0%, rgba(130,58,24,0.96) 100%)',
                borderBottom: '2px solid #78350f',
              }}
            >
              <span className="mhv-title" style={{ color: '#fffbeb', fontSize: 15.5 }}>
                {def.quality === 6 ? state.name : def.name} • LV.{owned.level} {owned.evolve > 0 ? `+${owned.evolve}` : ''}
              </span>
              <button
                onClick={() => setShowUpgradeModal(false)}
                style={{ background: 'none', border: 'none', color: '#fffbeb', fontWeight: 900, fontSize: 18, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '6px 10px 12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {/* Full-Body Hero on Celestial Pedestal */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <img
                  src={getHeroFullBody(def.code)}
                  alt={def.name}
                  className="anim-float"
                  style={{
                    width: 215,
                    height: 235,
                    objectFit: 'contain',
                    objectPosition: 'center bottom',
                    filter: 'drop-shadow(0 0 14px rgba(254,240,138,0.65)) drop-shadow(0 10px 14px rgba(0,0,0,0.55))',
                  }}
                />
                <div
                  style={{
                    marginTop: -6,
                    background: 'linear-gradient(90deg, rgba(28,14,6,0.88), rgba(69,26,3,0.92), rgba(28,14,6,0.88))',
                    border: '1.5px solid #f59e0b',
                    borderRadius: 99,
                    padding: '3px 14px',
                    color: '#fde047',
                    fontSize: 11.5,
                    fontWeight: 900,
                  }}
                >
                  Tiên Lực: {stats.power.toLocaleString()} {owned.goldTier ? `• Hoàng Kim Cấp ${owned.goldTier}` : ''}
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(253, 246, 227, 0.9)',
                  border: '2px solid #92400e',
                  borderRadius: 10,
                  padding: '9px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    textAlign: 'center',
                    fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                    fontWeight: 900,
                    fontSize: 12.5,
                    color: '#7c2d12',
                    borderBottom: '1px solid rgba(146,64,14,0.35)',
                    paddingBottom: 5,
                  }}
                >
                  <span>Máu {stats.hp}</span>
                  <span>Công {stats.atk}</span>
                  <span>Thủ {stats.def}</span>
                  <span>Pháp {stats.mag}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img
                    src={innateMagic ? getMagicIcon(innateMagic.code) : spriteUrl('magic001_b.png')}
                    alt="Tuyệt Kỹ"
                    style={{ width: 38, height: 38, borderRadius: 7, border: '1.5px solid #9333ea', background: '#1c0f08', objectFit: 'contain', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 900, fontSize: 12, color: '#991b1b' }}>
                      Tuyệt Kỹ: {innateMagic?.name || 'Cửu Thiên Thần Công'}
                    </div>
                    <div style={{ fontSize: 11, color: '#5c3310', lineHeight: 1.35 }}>{def.desc}</div>
                  </div>
                </div>

              {/* Primary Video Buttons: Đổi nhân vật khác | Truyền công lực */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                <button
                  onClick={() => {
                    setShowUpgradeModal(false);
                    setPickingHero(true);
                  }}
                  className="mhv-btn mhv-btn-gold"
                  style={{ padding: 9 }}
                >
                  Đổi nhân vật khác
                </button>
                <button
                  onClick={() => setPickingTransferTarget(true)}
                  className="mhv-btn"
                  style={{ padding: 9 }}
                >
                  Truyền công lực ({state.bagItems.transferScroll})
                </button>
              </div>

              {/* Cultivation Row: Tăng Cấp / Hóa Thần / Kim Thân / Mật Pháp */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
                <button
                  onClick={() => {
                    levelUpHero(owned.uid);
                    const id = Date.now();
                    setLvUpFxId(id);
                    setTimeout(() => setLvUpFxId((cur) => (cur === id ? null : cur)), 950);
                  }}
                  className="mhv-btn mhv-btn-gold"
                  style={{ padding: '6px 2px', fontSize: 10.5 }}
                >
                  Tăng Cấp
                </button>
                <button onClick={() => evolveHero(owned.uid)} className="mhv-btn mhv-btn-emerald" style={{ padding: '6px 2px', fontSize: 10.5 }}>
                  {(owned.evolve + 1) % 3 === 0 ? 'Biến Thân!' : `Hóa Thần ${owned.evolve % 3}/3`}
                </button>
                <button onClick={() => upgradeJinshen(owned.uid)} className="mhv-btn mhv-btn-gold" style={{ padding: '6px 2px', fontSize: 10.5 }}>
                  Kim Thân {owned.jinshenLv || 0}
                </button>
                <button onClick={() => upgradeMifa(owned.uid)} className="mhv-btn mhv-btn-blue" style={{ padding: '6px 2px', fontSize: 10.5 }}>
                  Mật Pháp {owned.mifaLv || 0}
                </button>
              </div>

              {/* Đột Phá Hoàng Kim (Cấp 1 / Cấp 2 / Cấp 3 — giống Đại Minh Chủ 01:25-01:32) */}
              {(() => {
                const curG = owned.goldTier || 0;
                const nextG = curG + 1;
                const reqLv = nextG === 1 ? 15 : nextG === 2 ? 30 : 50;
                const reqMerit = nextG === 1 ? 800 : nextG === 2 ? 1600 : 2800;
                return (
                  <button
                    disabled={curG >= 3}
                    onClick={() => breakthroughGold(owned.uid)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '2px solid #fef08a',
                      background:
                        curG >= 3
                          ? '#44403c'
                          : 'linear-gradient(90deg, #b45309 0%, #f59e0b 50%, #b45309 100%)',
                      color: '#fffbeb',
                      fontWeight: 900,
                      fontSize: 12,
                      boxShadow: curG >= 3 ? 'none' : '0 0 14px rgba(250,204,21,0.7)',
                      cursor: curG >= 3 ? 'default' : 'pointer',
                    }}
                  >
                    {curG >= 3
                      ? 'Đã Đạt Hoàng Kim Cấp 3 Tối Đa (+75% Toàn Chỉ Số)'
                      : `Đột Phá Hoàng Kim Cấp ${nextG} (+${nextG * 25}% Chỉ Số • Cần Lv.${reqLv} & ${reqMerit} CĐ)`}
                  </button>
                );
              })()}

              {/* Full Duyên Phận Detail Scroll */}
              <div style={{ borderTop: '1.5px solid #92400e', paddingTop: 8 }}>
                <div style={{ fontWeight: 900, fontSize: 13, color: '#991b1b', marginBottom: 5 }}>
                  Duyên Phận ({stats.activeRelations.length}/{def.relations.length} đã kích hoạt)
                </div>
                {def.relations.length === 0 ? (
                  <div style={{ fontSize: 11.5, color: '#5c3310' }}>Nhân vật chính hưởng hào quang Thần Miếu toàn đội.</div>
                ) : (
                  def.relations.map((rel, i) => {
                    const active = stats.activeRelations.includes(rel.name);
                    return (
                      <div
                        key={i}
                        style={{
                          fontSize: 11.5,
                          marginBottom: 4,
                          color: active ? '#b91c1c' : '#57534e',
                          fontWeight: active ? 800 : 600,
                        }}
                      >
                        {active ? '♦ ' : '◇ '}
                        <strong>{rel.name}:</strong> {rel.desc}
                      </div>
                    );
                  })
                )}
              </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Truyền Công Picker inside Formation */}
      {pickingTransferTarget && owned && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.86)',
            zIndex: 65,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 14,
          }}
        >
          <div className="mhv-panel" style={{ width: '100%', maxHeight: '78%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="mhv-section-header">
              <span className="mhv-title">Chọn Tiên Hữu Nhận Công Lực</span>
              <button onClick={() => setPickingTransferTarget(false)} className="mhv-btn mhv-btn-dark" style={{ padding: '4px 10px' }}>
                Hủy
              </button>
            </div>
            <div style={{ padding: 10, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 7 }}>
              {state.heroes
                .filter((h) => h.uid !== owned.uid)
                .map((h) => {
                  const d = HERO_MAP.get(h.heroId);
                  if (!d) return null;
                  return (
                    <button
                      key={h.uid}
                      onClick={() => {
                        transferHero(owned.uid, h.uid);
                        setPickingTransferTarget(false);
                      }}
                      className="mhv-btn mhv-btn-dark"
                      style={{ justifyContent: 'space-between', padding: '8px 12px' }}
                    >
                      <span>{d.quality === 6 ? state.name : d.name}</span>
                      <span style={{ color: '#fde047' }}>Lv.{h.level} ▸ Truyền</span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Hero Picker Modal */}
      {pickingHero && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 55,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 14,
          }}
        >
          <div className="mhv-panel" style={{ width: '100%', maxHeight: '82%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="mhv-section-header">
              <span className="mhv-title">Chọn Tiên Hữu Ra Trận</span>
              <button onClick={() => setPickingHero(false)} className="mhv-btn mhv-btn-dark" style={{ padding: '4px 10px' }}>
                Đóng
              </button>
            </div>
            <div style={{ padding: 10, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 7 }}>
              {selectedSlot > 0 && owned && (
                <button
                  onClick={() => {
                    deployHero(selectedSlot, null);
                    setPickingHero(false);
                  }}
                  className="mhv-btn mhv-btn-dark"
                >
                  Hạ trận vị trí này
                </button>
              )}
              {state.heroes.map((h) => {
                const hd = HERO_MAP.get(h.heroId);
                if (!hd) return null;
                const qm = QUALITY_META[hd.quality] || QUALITY_META[1];
                const st = computeHeroStats(h, state);
                const inTeam = state.formation.includes(h.uid);
                return (
                  <div
                    key={h.uid}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: 8,
                      borderRadius: 8,
                      border: `1px solid ${qm.border}`,
                      background: 'rgba(20,10,5,0.9)',
                    }}
                  >
                    <img
                      src={getHeroAvatar(hd.code)}
                      alt={hd.name}
                      style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: 13, color: qm.color }}>
                        [{qm.label}] {hd.quality === 6 ? state.name : hd.name} Lv.{h.level}
                      </div>
                      <div style={{ fontSize: 11, color: '#d6b88d' }}>
                        Tiên Lực {st.power.toLocaleString()} {inTeam ? '• Đang ra trận' : ''}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        deployHero(selectedSlot, h.uid);
                        setPickingHero(false);
                      }}
                      className="mhv-btn mhv-btn-gold"
                      style={{ padding: '6px 10px', fontSize: 12 }}
                    >
                      Chọn
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {inspectingGearSlot && owned && (() => {
        const info = getEquippedInfo(inspectingGearSlot);
        if (!info) return null;
        const qm = QUALITY_META[info.q] || QUALITY_META[2];
        const isEquip = inspectingGearSlot === 'weapon' || inspectingGearSlot === 'armor' || inspectingGearSlot === 'accessory';
        const upgradeLabel = isEquip ? 'Cường Hóa' : inspectingGearSlot === 'magic' ? 'Thăng Cấp Pháp Bảo' : inspectingGearSlot === 'horse' ? 'Luyện Linh Thú' : 'Tu Luyện Thiên Thư';
        const handleUpgrade = () => {
          if (isEquip) strengthenEquip(info.uid, 1);
          else if (inspectingGearSlot === 'magic') upgradeMagic(info.uid);
          else if (inspectingGearSlot === 'horse') trainHorse(info.uid);
          else if (inspectingGearSlot === 'book') upgradeBook(info.uid);
        };
        return (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.78)',
              zIndex: 55,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
            onClick={() => setInspectingGearSlot(null)}
          >
            <div
              className="mhv-panel"
              style={{
                width: '100%',
                maxWidth: 360,
                padding: 14,
                border: `2px solid ${qm.border}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 10,
                    border: `2px solid ${qm.border}`,
                    background: 'rgba(15,8,4,0.9)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 4,
                    flexShrink: 0,
                  }}
                >
                  <img src={info.icon} alt={info.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: qm.color }}>{info.name}</div>
                  <div style={{ fontSize: 12, color: '#fde68a', fontWeight: 700, marginTop: 2 }}>
                    Phẩm chất: {qm.label} • Cấp {info.lv}
                  </div>
                </div>
                <button
                  onClick={() => setInspectingGearSlot(null)}
                  className="mhv-btn mhv-btn-dark"
                  style={{ padding: '4px 9px', fontSize: 12 }}
                >
                  ✕
                </button>
              </div>

              <div
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'rgba(0,0,0,0.45)',
                  border: '1px solid rgba(212,155,70,0.4)',
                  fontSize: 12,
                  color: '#86efac',
                  fontWeight: 700,
                }}
              >
                {info.statLine}
              </div>

              <div style={{ fontSize: 11.5, color: '#e7cfa6', lineHeight: 1.45 }}>{info.desc}</div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 2 }}>
                <button
                  className="mhv-btn mhv-btn-gold"
                  style={{ padding: '8px 6px', fontSize: 12.5 }}
                  onClick={handleUpgrade}
                >
                  {upgradeLabel}
                </button>
                <button
                  className="mhv-btn mhv-btn-blue"
                  style={{ padding: '8px 6px', fontSize: 12.5 }}
                  onClick={() => {
                    const sl = inspectingGearSlot;
                    setInspectingGearSlot(null);
                    setPickingGear(sl);
                  }}
                >
                  Thay Đổi
                </button>
              </div>
              <button
                className="mhv-btn mhv-btn-dark"
                style={{ width: '100%', padding: '6px', fontSize: 11.5 }}
                onClick={() => {
                  equipGear(owned.uid, inspectingGearSlot, undefined);
                  setInspectingGearSlot(null);
                }}
              >
                Tháo Trang Bị
              </button>
            </div>
          </div>
        );
      })()}

      {renderGearPicker()}
      {lvUpFxId && (
        <div
          key={lvUpFxId}
          style={{ position: 'absolute', inset: 0, zIndex: 90, pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <SpriteFxPlayer fxKey="ui_lvr" width={320} height={320} fps={20} />
        </div>
      )}
    </div>
  );
};
