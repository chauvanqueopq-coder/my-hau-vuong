import React, { useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  BOOKS,
  EQUIPS,
  HEROES,
  HORSES,
  LEVELS,
  MAGICS,
  QUALITY_META,
  RECRUITABLE_HEROES,
  getBookIcon,
  getEquipIcon,
  getHeroAvatar,
  getHorseIcon,
  getMagicIcon,
} from '../data/gameDb';
import type { GameScreen } from '../types/game';

let gmSeq = Date.now();
function gmUid(prefix: string): string {
  gmSeq += 1;
  return `gm_${prefix}_${gmSeq.toString(36)}`;
}

export const GmToolOverlay: React.FC = () => {
  const { state, screen, gmApply, navigate, resetGame } = useGame();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'res' | 'hero' | 'gear' | 'prog' | 'sys'>('res');
  const [heroSearch, setHeroSearch] = useState('');
  const [heroQuality, setHeroQuality] = useState<number>(5);
  const [gearCat, setGearCat] = useState<'equip' | 'magic' | 'horse' | 'book'>('equip');
  const [gearSearch, setGearSearch] = useState('');

  const filteredHeroes = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    return HEROES.filter((h) => {
      if (heroQuality > 0 && h.quality !== heroQuality) return false;
      if (!q) return true;
      return h.name.toLowerCase().includes(q) || String(h.id).includes(q) || h.code.toLowerCase().includes(q);
    }).slice(0, 40);
  }, [heroSearch, heroQuality]);

  const filteredGear = useMemo(() => {
    const q = gearSearch.trim().toLowerCase();
    if (gearCat === 'equip') {
      return EQUIPS.filter((x) => !q || x.name.toLowerCase().includes(q) || String(x.id).includes(q))
        .slice(0, 40)
        .map((x) => ({ id: x.id, name: x.name, q: x.quality, icon: getEquipIcon(x.code), sub: `Công ${x.atk} • Thủ ${x.def} • Máu ${x.hp}` }));
    }
    if (gearCat === 'magic') {
      return MAGICS.filter((x) => !q || x.name.toLowerCase().includes(q) || String(x.id).includes(q))
        .slice(0, 40)
        .map((x) => ({ id: x.id, name: x.name, q: x.quality, icon: getMagicIcon(x.code), sub: `Uy lực ${x.basePower} • ${x.scope === 1 ? 'Quần công' : 'Đơn'}` }));
    }
    if (gearCat === 'horse') {
      return HORSES.filter((x) => !q || x.name.toLowerCase().includes(q) || String(x.id).includes(q))
        .slice(0, 40)
        .map((x) => ({ id: x.id, name: x.name, q: x.quality, icon: getHorseIcon(x.code), sub: `Pháp ${x.mag} • Máu ${x.hp}` }));
    }
    return BOOKS.filter((x) => !q || x.name.toLowerCase().includes(q) || String(x.id).includes(q))
      .slice(0, 40)
      .map((x) => ({ id: x.id, name: x.name, q: x.quality, icon: getBookIcon(x.code), sub: `Công ${x.atk} • Thủ ${x.def} • Máu ${x.hp}` }));
  }, [gearCat, gearSearch]);

  if (screen === 'login' || screen === 'create' || screen === 'intro' || screen === 'battle') {
    return null;
  }

  return (
    <>
      {/* Floating unobtrusive GM Button */}
      <button
        onClick={() => setOpen(true)}
        title="Mở GM Tool Test Game"
        style={{
          position: 'absolute',
          top: 56,
          right: 6,
          zIndex: 95,
          padding: '4px 9px',
          borderRadius: 999,
          border: '1.5px solid #fde047',
          background: 'linear-gradient(180deg, #dc2626, #7f1d1d)',
          color: '#fef08a',
          fontSize: 11,
          fontWeight: 900,
          cursor: 'pointer',
          boxShadow: '0 2px 10px rgba(0,0,0,0.65)',
          opacity: 0.92,
        }}
      >
        🛠️ GM
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 120,
            background: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 10,
          }}
          onClick={() => setOpen(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 440,
              height: '86%',
              background: 'linear-gradient(180deg, #1e1429, #100914)',
              border: '2px solid #facc15',
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              color: '#fef3c7',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '9px 12px',
                background: 'linear-gradient(90deg, #7f1d1d, #450a0a)',
                borderBottom: '1.5px solid #f59e0b',
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#fde047' }}>🛠️ GM TOOL • TEST GAME</div>
                <div style={{ fontSize: 10.5, color: '#fed7aa' }}>
                  {state.name} • Lv.{state.level} • VIP{state.vip} • {state.gold.toLocaleString()} Vàng
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="mhv-btn mhv-btn-dark"
                style={{ padding: '4px 10px', fontSize: 12 }}
              >
                Đóng
              </button>
            </div>

            {/* 5 Tabs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, padding: '6px 8px', background: '#160d1f' }}>
              {[
                { id: 'res' as const, label: 'Tài Nguyên' },
                { id: 'hero' as const, label: 'Tướng' },
                { id: 'gear' as const, label: 'Trang Bị' },
                { id: 'prog' as const, label: 'Tiến Độ' },
                { id: 'sys' as const, label: 'Hệ Thống' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  style={{
                    padding: '6px 2px',
                    borderRadius: 7,
                    border: tab === t.id ? '1.5px solid #fde047' : '1px solid #4c1d95',
                    background: tab === t.id ? '#b45309' : '#231633',
                    color: tab === t.id ? '#fffbeb' : '#d8b4fe',
                    fontSize: 10.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {tab === 'res' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                    <button
                      className="mhv-btn mhv-btn-gold"
                      style={{ padding: 9, fontSize: 12 }}
                      onClick={() => gmApply((p) => ({ ...p, gold: p.gold + 100000 }), '+100.000 Vàng (KNB)')}
                    >
                      +100.000 Vàng
                    </button>
                    <button
                      className="mhv-btn mhv-btn-gold"
                      style={{ padding: 9, fontSize: 12 }}
                      onClick={() => gmApply((p) => ({ ...p, silver: p.silver + 5000000 }), '+5.000.000 Bạc')}
                    >
                      +5.000.000 Bạc
                    </button>
                    <button
                      className="mhv-btn mhv-btn-emerald"
                      style={{ padding: 9, fontSize: 12 }}
                      onClick={() => gmApply((p) => ({ ...p, merit: p.merit + 10000 }), '+10.000 Công Đức')}
                    >
                      +10.000 Công Đức
                    </button>
                    <button
                      className="mhv-btn mhv-btn-blue"
                      style={{ padding: 9, fontSize: 12 }}
                      onClick={() =>
                        gmApply(
                          (p) => ({
                            ...p,
                            stamina: p.stamina + 500,
                            maxStamina: Math.max(p.maxStamina, 500),
                            spirit: p.spirit + 500,
                            maxSpirit: Math.max(p.maxSpirit, 500),
                          }),
                          '+500 Thể Lực & +500 Nguyên Khí'
                        )
                      }
                    >
                      +500 Thể Lực & NK
                    </button>
                    <button
                      className="mhv-btn"
                      style={{ padding: 9, fontSize: 12 }}
                      onClick={() => gmApply((p) => ({ ...p, level: p.level + 10 }), 'Tăng +10 Cấp Nhân Vật')}
                    >
                      +10 Cấp Nhân Vật
                    </button>
                    <button
                      className="mhv-btn"
                      style={{ padding: 9, fontSize: 12 }}
                      onClick={() => gmApply((p) => ({ ...p, vip: 15 }), 'Đã nâng lên VIP 15 Max!')}
                    >
                      Lên VIP 15 Max
                    </button>
                  </div>

                  <button
                    className="mhv-btn mhv-btn-gold"
                    style={{ width: '100%', padding: 10, fontSize: 12.5 }}
                    onClick={() =>
                      gmApply(
                        (p) => ({
                          ...p,
                          bagItems: {
                            goldChest: p.bagItems.goldChest + 50,
                            silverChest: p.bagItems.silverChest + 50,
                            peach: p.bagItems.peach + 50,
                            meritPill: p.bagItems.meritPill + 50,
                            transferScroll: p.bagItems.transferScroll + 50,
                          },
                        }),
                        '+50 Toàn Bộ Vật Phẩm Hành Trang!'
                      )
                    }
                  >
                    🎁 +50 Rương Vàng, Rương Bạc, Bàn Đào, Công Đức & Truyền Công
                  </button>

                  <button
                    className="mhv-btn mhv-btn-emerald"
                    style={{ width: '100%', padding: 10, fontSize: 12.5 }}
                    onClick={() =>
                      gmApply(
                        (p) => ({
                          ...p,
                          arenaPoints: p.arenaPoints + 5000,
                          wildernessPoints: p.wildernessPoints + 5000,
                          lanternPoints: p.lanternPoints + 600,
                          guild: { ...p.guild, contribution: p.guild.contribution + 5000 },
                        }),
                        '+5.000 Điểm Đấu Pháp, Dã Ngoại, Cống Hiến Bang & +600 Hoa Đăng!'
                      )
                    }
                  >
                    🏆 +5.000 Điểm Sự Kiện (Đấu Pháp • Dã Ngoại • Bang • Hoa Đăng)
                  </button>
                </>
              )}

              {tab === 'hero' && (
                <>
                  <button
                    className="mhv-btn mhv-btn-gold"
                    style={{ width: '100%', padding: 9, fontSize: 12 }}
                    onClick={() => {
                      const vipIds = [10097, 10085, 10099, 10086, 10059, 10058, 10071];
                      gmApply(
                        (p) => ({
                          ...p,
                          heroes: [
                            ...p.heroes,
                            ...vipIds.map((hid) => ({
                              uid: gmUid('hr'),
                              heroId: hid,
                              level: Math.max(30, p.level),
                              evolve: 3,
                              jinshenLv: 3,
                              mifaLv: 2,
                              goldTier: 1,
                            })),
                          ],
                        }),
                        'Đã nhận 7 Thần Tướng VIP Toàn Thân (Ngộ Không, Dương Tiễn, Phật Tổ, Bát Giới, Quan Âm, Na Tra, Ngưu Ma Vương)!'
                      );
                    }}
                  >
                    🌟 Nhận 7 Thần Tướng VIP Toàn Thân (Ngộ Không, Dương Tiễn, Phật Tổ, Bát Giới...)
                  </button>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    <button
                      className="mhv-btn mhv-btn-gold"
                      style={{ padding: 8, fontSize: 11.5 }}
                      onClick={() => {
                        const gods = RECRUITABLE_HEROES.filter((h) => h.quality === 5);
                        const picks = Array.from({ length: 5 }, () => gods[Math.floor(Math.random() * gods.length)] || HEROES[0]);
                        gmApply(
                          (p) => ({
                            ...p,
                            heroes: [
                              ...p.heroes,
                              ...picks.map((pk) => ({
                                uid: gmUid('hr'),
                                heroId: pk.id,
                                level: Math.max(30, p.level),
                                evolve: 3,
                                jinshenLv: 3,
                                mifaLv: 2,
                              })),
                            ],
                          }),
                          `Triệu hồi 5 Thần Tướng 5★ (Lv.30+): ${picks.map((x) => x.name).join(', ')}`
                        );
                      }}
                    >
                      +5 Thần Tướng 5★
                    </button>
                    <button
                      className="mhv-btn mhv-btn-emerald"
                      style={{ padding: 8, fontSize: 11.5 }}
                      onClick={() =>
                        gmApply(
                          (p) => {
                            const formSet = new Set(p.formation.filter(Boolean));
                            return {
                              ...p,
                              heroes: p.heroes.map((h) =>
                                formSet.has(h.uid)
                                  ? {
                                      ...h,
                                      level: h.level + 50,
                                      evolve: Math.min(10, h.evolve + 5),
                                      jinshenLv: (h.jinshenLv || 0) + 10,
                                      mifaLv: (h.mifaLv || 0) + 5,
                                      goldTier: Math.max(h.goldTier || 0, 2),
                                    }
                                  : h
                              ),
                            };
                          },
                          'Đội hình ra trận +50 Cấp, Hoàng Kim Cấp 2, +5 Tiến Hóa, +10 Kim Thân!'
                        )
                      }
                    >
                      Buff Max Đội Hình
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: 5 }}>
                    <input
                      value={heroSearch}
                      onChange={(e) => setHeroSearch(e.target.value)}
                      placeholder="Tìm tên / ID tướng trong 456 tướng..."
                      style={{
                        flex: 1,
                        padding: '6px 9px',
                        borderRadius: 7,
                        border: '1px solid #a855f7',
                        background: '#0f0817',
                        color: '#fff',
                        fontSize: 12,
                      }}
                    />
                    <select
                      value={heroQuality}
                      onChange={(e) => setHeroQuality(Number(e.target.value))}
                      style={{
                        padding: '6px',
                        borderRadius: 7,
                        border: '1px solid #a855f7',
                        background: '#0f0817',
                        color: '#fde047',
                        fontSize: 11.5,
                      }}
                    >
                      <option value={0}>Tất cả</option>
                      <option value={5}>5★ Thần</option>
                      <option value={4}>4★ Tiên</option>
                      <option value={3}>3★</option>
                      <option value={2}>2★</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {filteredHeroes.map((h) => {
                      const qm = QUALITY_META[h.quality] || QUALITY_META[2];
                      return (
                        <div
                          key={h.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '6px 8px',
                            borderRadius: 8,
                            background: 'rgba(255,255,255,0.06)',
                            border: `1px solid ${qm.border}`,
                          }}
                        >
                          <img src={getHeroAvatar(h.code)} alt={h.name} style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: qm.color }}>
                              [{qm.label}] {h.name}
                            </div>
                            <div style={{ fontSize: 10, color: '#d8b4fe' }}>
                              ID: {h.id} • Công {h.atk} • Máu {h.hp}
                            </div>
                          </div>
                          <button
                            className="mhv-btn mhv-btn-gold"
                            style={{ padding: '4px 8px', fontSize: 11 }}
                            onClick={() =>
                              gmApply(
                                (p) => ({
                                  ...p,
                                  heroes: [
                                    ...p.heroes,
                                    {
                                      uid: gmUid('hr'),
                                      heroId: h.id,
                                      level: Math.max(30, p.level),
                                      evolve: 2,
                                      jinshenLv: 2,
                                      mifaLv: 1,
                                    },
                                  ],
                                }),
                                `Đã thêm [${h.name}] (Lv.${Math.max(30, state.level)}) vào túi Tướng!`
                              )
                            }
                          >
                            + Nhận
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'gear' && (
                <>
                  <button
                    className="mhv-btn mhv-btn-gold"
                    style={{ width: '100%', padding: 9, fontSize: 12 }}
                    onClick={() => {
                      const w = EQUIPS.find((e) => e.part === 1 && e.quality >= 4) || EQUIPS[0];
                      const a = EQUIPS.find((e) => e.part === 2 && e.quality >= 4) || EQUIPS[1];
                      const acc = EQUIPS.find((e) => e.part === 3 && e.quality >= 4) || EQUIPS[2];
                      const mg = MAGICS.find((m) => m.quality >= 4) || MAGICS[0];
                      const hs = HORSES.find((h) => h.quality >= 4) || HORSES[0];
                      const bk = BOOKS.find((b) => b.quality >= 4) || BOOKS[0];
                      gmApply(
                        (p) => ({
                          ...p,
                          equips: [
                            ...p.equips,
                            { uid: gmUid('eq'), equipId: w.id, level: 20 },
                            { uid: gmUid('eq'), equipId: a.id, level: 20 },
                            { uid: gmUid('eq'), equipId: acc.id, level: 20 },
                          ],
                          magics: [...p.magics, { uid: gmUid('mg'), magicId: mg.id, level: 10 }],
                          horses: [...p.horses, { uid: gmUid('hs'), horseId: hs.id, level: 10 }],
                          books: [...p.books, { uid: gmUid('bk'), bookId: bk.id, level: 10 }],
                        }),
                        'Đã nhận Full Bộ Thần Trang (+20) + Pháp Bảo + Linh Thú + Thiên Thư!'
                      );
                    }}
                  >
                    ⚔️ Nhận Full 1 Bộ Thần Trang (+20) + Pháp Bảo + Thú + Thiên Thư
                  </button>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                    {[
                      { id: 'equip' as const, label: 'Trang Bị' },
                      { id: 'magic' as const, label: 'Pháp Bảo' },
                      { id: 'horse' as const, label: 'Linh Thú' },
                      { id: 'book' as const, label: 'Thiên Thư' },
                    ].map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setGearCat(c.id)}
                        className={`mhv-btn ${gearCat === c.id ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                        style={{ padding: '5px 2px', fontSize: 11 }}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>

                  <input
                    value={gearSearch}
                    onChange={(e) => setGearSearch(e.target.value)}
                    placeholder="Tìm tên vật phẩm..."
                    style={{
                      padding: '6px 9px',
                      borderRadius: 7,
                      border: '1px solid #a855f7',
                      background: '#0f0817',
                      color: '#fff',
                      fontSize: 12,
                    }}
                  />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {filteredGear.map((it) => {
                      const qm = QUALITY_META[it.q] || QUALITY_META[2];
                      return (
                        <div
                          key={it.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '6px 8px',
                            borderRadius: 8,
                            background: 'rgba(255,255,255,0.06)',
                            border: `1px solid ${qm.border}`,
                          }}
                        >
                          <img src={it.icon} alt={it.name} style={{ width: 34, height: 34, objectFit: 'contain' }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: qm.color }}>{it.name}</div>
                            <div style={{ fontSize: 10, color: '#d8b4fe' }}>{it.sub}</div>
                          </div>
                          <button
                            className="mhv-btn mhv-btn-gold"
                            style={{ padding: '4px 8px', fontSize: 11 }}
                            onClick={() =>
                              gmApply((p) => {
                                if (gearCat === 'equip') return { ...p, equips: [...p.equips, { uid: gmUid('eq'), equipId: it.id, level: 10 }] };
                                if (gearCat === 'magic') return { ...p, magics: [...p.magics, { uid: gmUid('mg'), magicId: it.id, level: 5 }] };
                                if (gearCat === 'horse') return { ...p, horses: [...p.horses, { uid: gmUid('hs'), horseId: it.id, level: 5 }] };
                                return { ...p, books: [...p.books, { uid: gmUid('bk'), bookId: it.id, level: 5 }] };
                              }, `Đã thêm [${it.name}] vào Hành Trang!`)
                            }
                          >
                            + Nhận
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'prog' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  <button
                    className="mhv-btn mhv-btn-gold"
                    style={{ padding: 10, fontSize: 12 }}
                    onClick={() =>
                      gmApply((p) => {
                        const cleared = { ...p.clearedLevels };
                        LEVELS.slice(0, 30).forEach((lv) => {
                          cleared[lv.id] = 3;
                        });
                        return { ...p, clearedLevels: cleared };
                      }, 'Đã mở khóa & vượt 3★ 30 ải Tiên Lộ đầu tiên!')
                    }
                  >
                    🗺️ Mở Khóa 30 Ải Tiên Lộ (3★)
                  </button>
                  <button
                    className="mhv-btn mhv-btn-blue"
                    style={{ padding: 10, fontSize: 12 }}
                    onClick={() =>
                      gmApply(
                        (p) => ({
                          ...p,
                          liudao: {
                            ...p.liudao,
                            floor: p.liudao.floor + 5,
                            totalStars: p.liudao.totalStars + 45,
                            freeStars: p.liudao.freeStars + 100,
                          },
                        }),
                        `Nhảy tới Lục Đạo Cửa ${state.liudao.floor + 5} & +100 Sao Buff!`
                      )
                    }
                  >
                    🗼 Lục Đạo +5 Tầng & +100 Sao (Test Rương Mốc 5 Tầng)
                  </button>
                  <button
                    className="mhv-btn mhv-btn-emerald"
                    style={{ padding: 10, fontSize: 12 }}
                    onClick={() =>
                      gmApply(
                        (p) => ({
                          ...p,
                          checkedInToday: false,
                          prayedToday: 0,
                          bossAttemptsToday: 0,
                          islandExploresToday: 0,
                          wildernessRunsToday: 0,
                          minhChuBetUsedToday: false,
                          guild: { ...p.guild, donationsToday: 0 },
                        }),
                        'Đã Reset toàn bộ lượt hoạt động & sự kiện trong ngày!'
                      )
                    }
                  >
                    🔄 Reset Toàn Bộ Lượt Hôm Nay (Boss, Dã Ngoại, Long Cung, Bang, Cược)
                  </button>
                  <button
                    className="mhv-btn"
                    style={{ padding: 10, fontSize: 12 }}
                    onClick={() => gmApply((p) => ({ ...p, arenaRank: 1 }), 'Đã lên Top #1 Đấu Pháp!')}
                  >
                    👑 Lên Hạng #1 Đấu Pháp
                  </button>
                  <button
                    className="mhv-btn mhv-btn-gold"
                    style={{ padding: 10, fontSize: 12 }}
                    onClick={() =>
                      gmApply(
                        (p) => ({
                          ...p,
                          longChauLv: p.longChauLv + 10,
                          luyenDanLv: p.luyenDanLv + 10,
                          amKhiLv: p.amKhiLv + 10,
                          guild: { ...p.guild, level: p.guild.level + 5 },
                          templeLevel: p.templeLevel + 5,
                        }),
                        'Tăng +10 Long Châu/Luyện Đan/Ám Khí & +5 Cấp Bang/Thần Miếu!'
                      )
                    }
                  >
                    ⚡ +10 Cấp Long Châu / Luyện Đan / Ám Khí & +5 Cấp Bang
                  </button>
                </div>
              )}

              {tab === 'sys' && (
                <>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#fde047' }}>Chuyển Nhanh Màn Hình:</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                    {(
                      [
                        ['home', 'Trang Chủ'],
                        ['formation', 'Tiên Trận'],
                        ['adventure', 'Đại Minh Chủ'],
                        ['liudao', 'Lục Đạo'],
                        ['campaign', 'Tiên Lộ'],
                        ['arena', 'Đấu Pháp'],
                        ['guild', 'Bang Hội'],
                        ['power', 'Long Châu'],
                        ['duobao', 'Đoạt Bảo'],
                        ['shop', 'Thương Thành'],
                        ['heroes', 'Tiên Hữu'],
                        ['equip', 'Hành Trang'],
                      ] as [GameScreen, string][]
                    ).map(([sc, lbl]) => (
                      <button
                        key={sc}
                        className="mhv-btn mhv-btn-dark"
                        style={{ padding: '7px 4px', fontSize: 11 }}
                        onClick={() => {
                          navigate(sc);
                          setOpen(false);
                        }}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <button
                    className="mhv-btn"
                    style={{ marginTop: 10, padding: 10, fontSize: 12, background: '#991b1b' }}
                    onClick={() => {
                      resetGame();
                      setOpen(false);
                    }}
                  >
                    🗑️ Xóa Dữ Liệu & Chơi Lại Từ Đầu
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
