import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  EQUIP_MAP,
  GENIUS_MAP,
  HORSE_MAP,
  MAGIC_MAP,
  QUALITY_META,
  getEquipIcon,
  getHorseFullBody,
  getMagicIcon,
  spriteUrl,
} from '../data/gameDb';
import type { PlayerState } from '../types/game';

export const EquipScreen: React.FC = () => {
  const { state, strengthenEquip, upgradeMagic, trainHorse, rerollHorseGenius, useBagItem, buyShopBundle, gmApply, showToast, navigate } = useGame();
  const [tab, setTab] = useState<'bag' | 'equip' | 'magic' | 'horse' | 'stone'>('bag');
  const [stoneLv, setStoneLv] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('mhv_stones_v1') || '{"atk":1,"hp":1,"def":1,"mag":1}');
    } catch {
      return { atk: 1, hp: 1, def: 1, mag: 1 };
    }
  });

  const bagCatalog: {
    key: keyof PlayerState['bagItems'];
    name: string;
    desc: string;
    sprite: string;
    usable: boolean;
  }[] = [
    { key: 'goldChest', name: 'Rương Vàng', desc: 'Mở ra Trang bị cấp Giáp trở lên và KNB', sprite: 'item004_b.png', usable: true },
    { key: 'silverChest', name: 'Rương Bạc', desc: 'Mở ra nhiều Bạc và Công Đức', sprite: 'item003_b.png', usable: true },
    { key: 'peach', name: 'Bàn Đào Tiên', desc: 'Hồi ngay +15 Thể lực đi ải Tiên Lộ', sprite: 'item006_b.png', usable: true },
    { key: 'meritPill', name: 'Công Đức Đan', desc: 'Nhận ngay +250 Công Đức để Hóa Thần', sprite: 'item007_b.png', usable: true },
    { key: 'transferScroll', name: 'Truyền Công Đan', desc: 'Dùng trong Tiên Hữu để truyền 80% cấp độ', sprite: 'item008_b.png', usable: false },
  ];

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${spriteUrl(tab === 'horse' ? 'bg_01.png' : 'bg_19.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div className="mhv-panel" style={{ overflow: 'hidden' }}>
        <div className="mhv-section-header">
          <span className="mhv-title">HÀNH TRANG & BẢO VẬT</span>
          <button onClick={() => navigate('duobao')} className="mhv-btn mhv-btn-gold" style={{ padding: '4px 10px', fontSize: 11.5 }}>
            Đoạt Bảo
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, padding: 8 }}>
          <button onClick={() => setTab('bag')} className={`mhv-btn ${tab === 'bag' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ padding: '6px 2px', fontSize: 10.5 }}>
            Rương
          </button>
          <button onClick={() => setTab('equip')} className={`mhv-btn ${tab === 'equip' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ padding: '6px 2px', fontSize: 10.5 }}>
            Đồ ({state.equips.length})
          </button>
          <button onClick={() => setTab('magic')} className={`mhv-btn ${tab === 'magic' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ padding: '6px 2px', fontSize: 10.5 }}>
            Pháp ({state.magics.length})
          </button>
          <button onClick={() => setTab('horse')} className={`mhv-btn ${tab === 'horse' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ padding: '6px 2px', fontSize: 10.5 }}>
            Thú ({state.horses.length})
          </button>
          <button onClick={() => setTab('stone')} className={`mhv-btn ${tab === 'stone' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ padding: '6px 2px', fontSize: 10.5 }}>
            Linh Thạch
          </button>
        </div>
      </div>

      {tab === 'bag' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {bagCatalog.map((item) => {
            const qty = state.bagItems[item.key] || 0;
            return (
              <div
                key={item.key}
                className="mhv-panel"
                style={{
                  padding: 10,
                  background: 'linear-gradient(180deg, rgba(245,233,210,0.95), rgba(226,204,168,0.96))',
                  color: '#3b1808',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 10,
                    border: '2px solid #b45309',
                    background: '#2b1307',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 4,
                    flexShrink: 0,
                  }}
                >
                  <img src={`./assets/sprites/${item.sprite}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 900, fontSize: 13.5, color: '#991b1b' }}>
                    {item.name} <span style={{ color: '#15803d' }}>×{qty}</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#5c3310' }}>{item.desc}</div>
                </div>
                {item.usable && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <button
                      disabled={qty <= 0}
                      onClick={() => useBagItem(item.key, 1)}
                      className="mhv-btn"
                      style={{ padding: '4px 9px', fontSize: 11 }}
                    >
                      Sử dụng
                    </button>
                    {qty >= 2 && (
                      <button
                        onClick={() => useBagItem(item.key, 10)}
                        className="mhv-btn mhv-btn-gold"
                        style={{ padding: '3px 7px', fontSize: 10 }}
                      >
                        Dùng 10 lần
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'equip' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* YijianQhPanel.ccbi: One-Tap Enhance All */}
          {state.equips.length > 0 && (
            <div className="mhv-parchment" style={{ padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#5c3310' }}>
                Cường Hóa 1 Chạm • Nâng đồng loạt tất cả trang bị (+1)
              </div>
              <button
                onClick={() => {
                  state.equips.forEach((eq) => strengthenEquip(eq.uid, 1));
                  showToast('Đã cường hóa 1 chạm toàn bộ trang bị!');
                }}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: '6px 10px', fontSize: 11, flexShrink: 0 }}
              >
                Cường Hóa Hết
              </button>
            </div>
          )}
          {state.equips.map((eq) => {
            const def = EQUIP_MAP.get(eq.equipId);
            if (!def) return null;
            const qm = QUALITY_META[def.quality] || QUALITY_META[1];
            const cost = Math.max(500, def.cost + eq.level * 350);
            const partLabel = def.part === 1 ? 'Vũ khí' : def.part === 2 ? 'Áo giáp' : 'Trang sức';
            return (
              <div key={eq.uid} className="mhv-panel" style={{ padding: 10, borderColor: qm.border, display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src={getEquipIcon(def.code)}
                  alt={def.name}
                  style={{ width: 52, height: 52, borderRadius: 8, border: `1.5px solid ${qm.border}`, background: qm.bg, objectFit: 'contain' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: 13, color: qm.color }}>
                    [{qm.label}] {def.name} +{eq.level}
                  </div>
                  <div style={{ fontSize: 11, color: '#d6b88d' }}>
                    {partLabel} • Công +{def.atk + def.atkG * (eq.level - 1)} • Thủ +{def.def + def.defG * (eq.level - 1)} • Máu +{def.hp + def.hpG * (eq.level - 1)}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <button onClick={() => strengthenEquip(eq.uid, 1)} className="mhv-btn mhv-btn-gold" style={{ padding: '4px 8px', fontSize: 10.5 }}>
                    +1 ({cost.toLocaleString()})
                  </button>
                  <button onClick={() => strengthenEquip(eq.uid, 5)} className="mhv-btn mhv-btn-emerald" style={{ padding: '4px 8px', fontSize: 10.5 }}>
                    Nhanh +5
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'magic' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {state.magics.map((mg) => {
            const def = MAGIC_MAP.get(mg.magicId);
            if (!def) return null;
            const qm = QUALITY_META[def.quality] || QUALITY_META[1];
            const cost = 150 + mg.level * 120;
            return (
              <div key={mg.uid} className="mhv-panel" style={{ padding: 10, borderColor: qm.border, display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src={getMagicIcon(def.code)}
                  alt={def.name}
                  style={{ width: 52, height: 52, borderRadius: 8, border: `1.5px solid ${qm.border}`, background: qm.bg, objectFit: 'contain' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 13, color: qm.color }}>
                    [{qm.label}] {def.name} Lv.{mg.level}
                  </div>
                  <div style={{ fontSize: 11, color: '#fde68a' }}>
                    Uy lực {def.basePower + mg.level * 4} • {def.scope === 1 ? 'Quần công' : 'Đơn mục tiêu'}
                  </div>
                  <div style={{ fontSize: 11, color: '#d6b88d', marginTop: 2 }}>{def.desc}</div>
                </div>
                <button onClick={() => upgradeMagic(mg.uid)} className="mhv-btn mhv-btn-gold" style={{ padding: '6px 9px', fontSize: 11, flexShrink: 0 }}>
                  Nâng ({cost} CĐ)
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'horse' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* Authentic Horse Catching Panel (HorseCatchPanel.ccbi) */}
          <div
            className="mhv-panel"
            style={{
              padding: 10,
              background: 'linear-gradient(180deg, #f8efd8 0%, #e5cfa6 100%)',
              color: '#3b1808',
              borderColor: '#92400e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <img
              src={getHorseFullBody('pet020')}
              alt="Linh Thú"
              style={{ width: 68, height: 68, objectFit: 'contain', filter: 'drop-shadow(0 3px 6px rgba(69,26,3,0.4))', flexShrink: 0 }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'Playfair Display, Be Vietnam Pro, serif', fontWeight: 900, fontSize: 14, color: '#7c2d12' }}>
                Bắt Thú Cưỡi • Thuần Linh Thú
              </div>
              <div style={{ fontSize: 11, color: '#5c3310', marginTop: 2 }}>
                Sở hữu <b>{state.horses.length}</b> Linh Thú (đủ 36 ảnh toàn thân gốc)
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
              <button
                onClick={() => buyShopBundle('horse_chest')}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: '6px 10px', fontSize: 11 }}
              >
                Bắt Thú (260 Vàng)
              </button>
              <button
                onClick={() => {
                  if (state.horses.length < 2) {
                    showToast('Cần ít nhất 2 Thú Cưỡi để Truyền Thừa kinh nghiệm!');
                    return;
                  }
                  trainHorse(state.horses[0].uid);
                  showToast('Truyền Thừa Thú Cưỡi thành công — Thú chủ lực đã tăng cấp!');
                }}
                className="mhv-btn mhv-btn-dark"
                style={{ padding: '5px 8px', fontSize: 10.5 }}
              >
                Truyền Thừa Thú
              </button>
            </div>
          </div>

          {state.horses.map((hs) => {
            const def = HORSE_MAP.get(hs.horseId);
            if (!def) return null;
            const qm = QUALITY_META[def.quality] || QUALITY_META[1];
            const cost = 1200 + hs.level * 600;
            const geniusList = (hs.geniusIds || [])
              .map((gid) => GENIUS_MAP.get(gid))
              .filter((g): g is NonNullable<typeof g> => Boolean(g));
            return (
              <div key={hs.uid} className="mhv-panel" style={{ padding: 10, borderColor: qm.border, display: 'flex', flexDirection: 'column', gap: 7 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 82,
                      height: 82,
                      borderRadius: 10,
                      border: `2px solid ${qm.border}`,
                      background: 'radial-gradient(circle, #fffbeb 0%, #ead5ae 70%, #b88a4a 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={getHorseFullBody(def.code)}
                      alt={def.name}
                      style={{ width: '96%', height: '96%', objectFit: 'contain', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.4))' }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: 13.5, color: qm.color }}>
                      [{qm.label}] {def.name} Lv.{hs.level}
                    </div>
                    <div style={{ fontSize: 11, color: '#fde68a', marginTop: 2 }}>
                      Pháp +{def.mag + def.magG * (hs.level - 1)} • Công +{def.atk + def.atkG * (hs.level - 1)} • Máu +{def.hp + def.hpG * (hs.level - 1)}
                    </div>
                    <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>
                      <button onClick={() => trainHorse(hs.uid)} className="mhv-btn mhv-btn-emerald" style={{ padding: '4px 8px', fontSize: 10.5 }}>
                        Cho Ăn ({cost.toLocaleString()})
                      </button>
                      <button onClick={() => rerollHorseGenius(hs.uid)} className="mhv-btn mhv-btn-gold" style={{ padding: '4px 8px', fontSize: 10.5 }}>
                        Tẩy Thiên Phú (100 CĐ)
                      </button>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {geniusList.length > 0 ? (
                    geniusList.map((g, idx) => (
                      <span
                        key={`${g.id}_${idx}`}
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: 6,
                          background: 'rgba(20,83,45,0.65)',
                          border: '1px solid #4ade80',
                          color: '#dcfce7',
                        }}
                      >
                        ✦ {g.desc}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: 10.5, color: '#d6b88d' }}>
                      Chưa thức tỉnh Thiên Phú — bấm Tẩy Thiên Phú để kích hoạt chỉ số ẩn!
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {tab === 'stone' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="mhv-parchment" style={{ padding: 10, textAlign: 'center' }}>
            <div className="mhv-title" style={{ fontSize: 16 }}>LINH THẠCH TAM GIỚI • KHẢM NGỌC</div>
            <div style={{ fontSize: 11, color: '#5c3310', fontWeight: 700, marginTop: 2 }}>
              Khảm & nâng cấp 4 loại Linh Thạch tăng trực tiếp thuộc tính toàn đội hình!
            </div>
          </div>
          {[
            { id: 'atk', name: 'Hồng Bảo Linh Thạch', stat: 'Công Kích', perLv: 45, sprite: 'item001_b.png', col: '#dc2626' },
            { id: 'hp', name: 'Bích Ngọc Linh Thạch', stat: 'Sinh Lực', perLv: 160, sprite: 'item006_b.png', col: '#16a34a' },
            { id: 'def', name: 'Huyền Thiết Linh Thạch', stat: 'Phòng Thủ', perLv: 32, sprite: 'item003_b.png', col: '#0284c7' },
            { id: 'mag', name: 'Tử Tinh Linh Thạch', stat: 'Pháp Lực', perLv: 48, sprite: 'item007_b.png', col: '#9333ea' },
          ].map((st) => {
            const lv = stoneLv[st.id] || 1;
            return (
              <div key={st.id} className="mhv-parchment" style={{ padding: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                <img src={spriteUrl(st.sprite)} alt={st.name} style={{ width: 46, height: 46, borderRadius: 10, border: `2px solid ${st.col}`, background: '#1c0f08', padding: 4 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 900, fontSize: 13, color: st.col }}>{st.name} (Cấp {lv})</div>
                  <div style={{ fontSize: 11, color: '#5c3310', fontWeight: 700 }}>
                    Hiệu lực toàn đội: +{lv * st.perLv} {st.stat}
                  </div>
                </div>
                <button
                  onClick={() => {
                    const silverCost = 12000 + lv * 6000;
                    const meritCost = 120 + lv * 60;
                    if (state.silver < silverCost || state.merit < meritCost) {
                      showToast(`Cần ${silverCost.toLocaleString()} Bạc & ${meritCost} Công Đức để hợp ngọc!`);
                      return;
                    }
                    const nextMap = { ...stoneLv, [st.id]: lv + 1 };
                    setStoneLv(nextMap);
                    try {
                      localStorage.setItem('mhv_stones_v1', JSON.stringify(nextMap));
                    } catch {
                      // ignore
                    }
                    gmApply(
                      (prev) => ({
                        ...prev,
                        silver: Math.max(0, prev.silver - silverCost),
                        merit: Math.max(0, prev.merit - meritCost),
                        longChauLv: st.id === 'atk' || st.id === 'mag' ? prev.longChauLv + 1 : prev.longChauLv,
                        luyenDanLv: st.id === 'hp' || st.id === 'def' ? prev.luyenDanLv + 1 : prev.luyenDanLv,
                      }),
                      `Hợp ${st.name} lên Cấp ${lv + 1}! Toàn đội +${st.perLv} ${st.stat}`
                    );
                  }}
                  className="mhv-btn mhv-btn-gold"
                  style={{ padding: '6px 9px', fontSize: 10 }}
                >
                  Hợp ({Math.round((12000 + lv * 6000) / 1000)}k Bạc • {120 + lv * 60} CĐ)
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
