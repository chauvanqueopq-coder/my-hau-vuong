import React, { useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import { HeroScrollCard } from '../components/HeroScrollCard';
import { SpriteFxPlayer } from '../components/SpriteFxPlayer';
import {
  COMBINES,
  HERO_MAP,
  MAGIC_MAP,
  QUALITY_META,
  RECRUITABLE_HEROES,
  computeHeroStats,
  getEvolvedHeroDef,
  getHeroAvatar,
  getHeroFullBody,
  getMagicIcon,
  rawUrl,
  spriteUrl,
} from '../data/gameDb';

export const HeroesScreen: React.FC = () => {
  const {
    state,
    levelUpHero,
    evolveHero,
    upgradeJinshen,
    upgradeMifa,
    combineHero,
    transferHero,
    dismissHero,
    navigate,
  } = useGame();
  const [tab, setTab] = useState<'owned' | 'combine' | 'release' | 'gallery'>('owned');
  const [qFilter, setQFilter] = useState<number | 'all'>('all');
  const [detailUid, setDetailUid] = useState<string | null>(null);
  const [evolveModalUid, setEvolveModalUid] = useState<string | null>(null);
  const [transferSourceUid, setTransferSourceUid] = useState<string | null>(null);
  const [transformShowcase, setTransformShowcase] = useState<{
    fromCode: string;
    fromName: string;
    toCode: string;
    toName: string;
    toQuality: number;
  } | null>(null);
  const [releaseSelected, setReleaseSelected] = useState<string[]>([]);
  const [autoBinh, setAutoBinh] = useState(false);
  const [autoAt, setAutoAt] = useState(false);
  const [uiFx, setUiFx] = useState<{ key: string; id: number } | null>(null);

  const playUiFx = (key: 'ui_huashen' | 'ui_heti' | 'ui_chuancheng') => {
    const id = Date.now();
    setUiFx({ key, id });
    setTimeout(() => {
      setUiFx((cur) => (cur?.id === id ? null : cur));
    }, 1500);
  };

  const galleryList = useMemo(() => {
    const base = qFilter === 'all' ? RECRUITABLE_HEROES : RECRUITABLE_HEROES.filter((h) => h.quality === qFilter);
    return base.slice().sort((a, b) => b.quality - a.quality || b.atk - a.atk).slice(0, 80);
  }, [qFilter]);

  const ownedIdSet = useMemo(() => new Set(state.heroes.map((h) => h.heroId)), [state.heroes]);

  const validCombines = useMemo(
    () => COMBINES.filter((c) => HERO_MAP.has(c.targetId)).slice(0, 30),
    []
  );

  const detailHero = detailUid ? state.heroes.find((h) => h.uid === detailUid) : undefined;
  const detailDef = detailHero ? HERO_MAP.get(detailHero.heroId) : undefined;
  const detailStats = detailHero ? computeHeroStats(detailHero, state) : null;
  const detailMagic = detailDef ? MAGIC_MAP.get(detailDef.magicId) : undefined;

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${spriteUrl('bg_19.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        position: 'relative',
      }}
    >
      <div className="mhv-panel" style={{ overflow: 'hidden' }}>
        <div className="mhv-section-header">
          <span className="mhv-title">TIÊN HỮU TAM GIỚI</span>
          <button onClick={() => navigate('shop')} className="mhv-btn mhv-btn-gold" style={{ padding: '5px 10px', fontSize: 11.5 }}>
            Tìm Tiên
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, padding: 8 }}>
          <button onClick={() => setTab('owned')} className={`mhv-btn ${tab === 'owned' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11, padding: '6px 3px' }}>
            Của Ta ({state.heroes.length})
          </button>
          <button onClick={() => setTab('combine')} className={`mhv-btn ${tab === 'combine' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11, padding: '6px 3px' }}>
            Hợp Thể
          </button>
          <button onClick={() => setTab('release')} className={`mhv-btn ${tab === 'release' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11, padding: '6px 3px' }}>
            Siêu Độ
          </button>
          <button onClick={() => setTab('gallery')} className={`mhv-btn ${tab === 'gallery' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11, padding: '6px 3px' }}>
            Đồ Giám
          </button>
        </div>
      </div>

      {tab === 'owned' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {state.heroes.map((h) => {
            const def = HERO_MAP.get(h.heroId);
            if (!def) return null;
            const qm = QUALITY_META[def.quality] || QUALITY_META[1];
            const st = computeHeroStats(h, state);
            const inFormation = state.formation.includes(h.uid);
            return (
              <div
                key={h.uid}
                className="mhv-panel"
                onClick={() => setDetailUid(h.uid)}
                style={{
                  padding: 10,
                  borderColor: qm.border,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 10,
                    border: `2px solid ${qm.border}`,
                    background: qm.bg,
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  <img src={getHeroAvatar(def.code)} alt={def.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 900, color: qm.color, background: 'rgba(0,0,0,0.6)', padding: '1px 5px', borderRadius: 4 }}>
                      {qm.label}
                    </span>
                    <span style={{ fontWeight: 800, fontSize: 13.5, color: '#fef08a' }}>
                      {def.quality === 6 ? state.name : def.name}
                      {h.evolve > 0 ? ` +${h.evolve}` : ''}
                    </span>
                    {inFormation && <span style={{ fontSize: 10, color: '#4ade80', fontWeight: 800 }}>★ Ra trận</span>}
                  </div>
                  <div style={{ fontSize: 11, color: '#d6b88d', marginTop: 2 }}>
                    Lv.{h.level} • Kim Thân {h.jinshenLv || 0} • Mật Pháp {h.mifaLv || 0} • Lực {st.power.toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDetailUid(h.uid);
                  }}
                  className="mhv-btn mhv-btn-gold"
                  style={{ padding: '6px 10px', fontSize: 11 }}
                >
                  Chi tiết
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Authentic "Siêu độ Tiên Hữu" Parchment Screen (Screenshot 6) */}
      {tab === 'release' && (() => {
        const releasable = state.heroes.filter((h) => !state.formation.includes(h.uid) && HERO_MAP.get(h.heroId)?.quality !== 6);
        const togglePick = (uid: string) => {
          setReleaseSelected((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
        };
        const selectByMaxQuality = (maxQ: number, nextChecked: boolean) => {
          const matching = releasable.filter((h) => (HERO_MAP.get(h.heroId)?.quality ?? 9) <= maxQ).map((h) => h.uid);
          if (nextChecked) {
            setReleaseSelected((prev) => Array.from(new Set([...prev, ...matching])));
          } else {
            setReleaseSelected((prev) => prev.filter((uid) => !matching.includes(uid)));
          }
        };
        const previewMerit = releaseSelected.reduce((sum, uid) => {
          const oh = state.heroes.find((h) => h.uid === uid);
          const q = oh ? HERO_MAP.get(oh.heroId)?.quality ?? 1 : 0;
          return sum + 60 + q * 85;
        }, 0);
        const soulCounts = new Map<number, number>();
        for (const h of state.heroes) {
          soulCounts.set(h.heroId, (soulCounts.get(h.heroId) || 0) + 1);
        }
        const souls = Array.from(soulCounts.entries()).slice(0, 6);

        return (
          <div
            className="mhv-panel"
            style={{
              padding: 12,
              background: 'linear-gradient(180deg, #f8efd8 0%, #ead8b2 100%)',
              color: '#3b1808',
              borderColor: '#78350f',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontFamily: 'Playfair Display, Be Vietnam Pro, serif', fontWeight: 900, fontSize: 16, color: '#451a03' }}>
                Siêu độ Tiên Hữu
              </div>
              <div style={{ fontSize: 10.5, color: '#5c3310', marginTop: 3, lineHeight: 1.4, borderTop: '1.5px solid #b45309', paddingTop: 4 }}>
                Quy tắc siêu độ: Siêu độ không cần tiên hữu và nguyên thần, nhận được điểm công đức. Phẩm chất càng cao nhận công đức càng nhiều.
              </div>
            </div>

            {/* 2 Columns: Tiên Hữu (Left) | Nguyên Thần (Right) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div style={{ borderRight: '1px solid rgba(120,53,15,0.35)', paddingRight: 6 }}>
                <div style={{ textAlign: 'center', fontWeight: 900, fontSize: 14, color: '#b45309', textShadow: '0 1px 0 #fff', marginBottom: 6 }}>
                  Tiên Hữu
                </div>
                {releasable.length === 0 ? (
                  <div style={{ fontSize: 11, color: '#78716c', textAlign: 'center', padding: 12 }}>
                    Không có tướng ngoài trận.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                    {releasable.slice(0, 8).map((h) => {
                      const d = HERO_MAP.get(h.heroId);
                      if (!d) return null;
                      const qm = QUALITY_META[d.quality] || QUALITY_META[1];
                      const picked = releaseSelected.includes(h.uid);
                      return (
                        <button
                          key={h.uid}
                          onClick={() => togglePick(h.uid)}
                          style={{
                            position: 'relative',
                            background: 'none',
                            border: picked ? '2.5px solid #dc2626' : '2px solid transparent',
                            borderRadius: 10,
                            padding: 2,
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                          }}
                        >
                          <div style={{ position: 'relative', width: 54, height: 54, borderRadius: '50%', border: `2.5px solid ${qm.border}`, overflow: 'hidden', background: '#1c0f08' }}>
                            <img src={getHeroAvatar(d.code)} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                          <span style={{ position: 'absolute', top: 0, left: 2, background: '#b91c1c', color: '#fef08a', fontSize: 8.5, fontWeight: 900, padding: '0 4px', borderRadius: 3 }}>
                            {qm.label}
                          </span>
                          <span style={{ fontSize: 9.5, fontWeight: 800, color: '#451a03', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 62 }}>
                            {d.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <div style={{ textAlign: 'center', fontWeight: 900, fontSize: 14, color: '#b45309', textShadow: '0 1px 0 #fff', marginBottom: 6 }}>
                  Nguyên Thần
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                  {souls.map(([hid, cnt]) => {
                    const d = HERO_MAP.get(hid);
                    if (!d) return null;
                    const qm = QUALITY_META[d.quality] || QUALITY_META[1];
                    return (
                      <div key={hid} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ width: 54, height: 54, borderRadius: '50%', border: `2.5px solid ${qm.border}`, overflow: 'hidden', background: '#1c0f08' }}>
                          <img src={getHeroAvatar(d.code)} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <span style={{ position: 'absolute', top: 0, left: 4, background: '#b91c1c', color: '#fef08a', fontSize: 8.5, fontWeight: 900, padding: '0 4px', borderRadius: 3 }}>
                          {qm.label}
                        </span>
                        <span style={{ position: 'absolute', top: 0, right: 4, background: '#92400e', color: '#fef08a', fontSize: 9, fontWeight: 900, padding: '0 4px', borderRadius: 3, border: '1px solid #fde047' }}>
                          {cnt * 12}
                        </span>
                        <span style={{ fontSize: 9.5, fontWeight: 800, color: '#451a03', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 62 }}>
                          {d.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Auto-Checkboxes (Screenshot 6) */}
            <div style={{ borderTop: '1px solid rgba(120,53,15,0.35)', paddingTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 10.5, fontWeight: 700 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={autoBinh}
                  onChange={(e) => {
                    setAutoBinh(e.target.checked);
                    selectByMaxQuality(1, e.target.checked);
                  }}
                />
                Hấp thu cấp Bính trở xuống
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={autoAt}
                  onChange={(e) => {
                    setAutoAt(e.target.checked);
                    selectByMaxQuality(2, e.target.checked);
                  }}
                />
                Hấp thu cấp Ất trở xuống
              </label>
            </div>

            <div style={{ textAlign: 'center', fontWeight: 900, fontSize: 12.5, color: '#7c2d12' }}>
              Nhận được điểm công đức: <span style={{ color: '#b91c1c', fontSize: 15 }}>{previewMerit.toLocaleString()}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                disabled={releaseSelected.length === 0}
                onClick={() => {
                  releaseSelected.forEach((uid) => dismissHero(uid));
                  setReleaseSelected([]);
                  setAutoBinh(false);
                  setAutoAt(false);
                }}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: 9, fontSize: 13 }}
              >
                Siêu Độ ({releaseSelected.length})
              </button>
              <button onClick={() => setTab('owned')} className="mhv-btn mhv-btn-dark" style={{ padding: 9, fontSize: 13 }}>
                Đóng
              </button>
            </div>
          </div>
        );
      })()}

      {tab === 'combine' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="mhv-panel" style={{ padding: 9, fontSize: 11.5, color: '#fde68a', textAlign: 'center' }}>
            Công thức Hợp Thể gốc từ <strong>CombineBuddaConfig.csv</strong>: sở hữu tướng nguyên liệu + Công Đức để triệu hồi Tiên Hữu phẩm cao!
          </div>
          {validCombines.map((c) => {
            const target = HERO_MAP.get(c.targetId)!;
            const qm = QUALITY_META[target.quality] || QUALITY_META[3];
            const meritCost = 400 + target.quality * 200;
            const hasAnyReq = c.reqs.some((rid) => ownedIdSet.has(rid));
            return (
              <div key={c.targetId} className="mhv-panel" style={{ padding: 10, borderColor: qm.border }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img
                    src={getHeroAvatar(target.code)}
                    alt={target.name}
                    style={{ width: 52, height: 52, borderRadius: 10, border: `2px solid ${qm.border}`, objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 900, fontSize: 13.5, color: qm.color }}>
                      [{qm.label}] {target.name}
                    </div>
                    <div style={{ fontSize: 11, color: '#d6b88d', marginTop: 2 }}>
                      Nguyên liệu:{' '}
                      {c.reqs
                        .slice(0, 3)
                        .map((rid) => {
                          const rd = HERO_MAP.get(rid);
                          return rd ? `${ownedIdSet.has(rid) ? '✓' : ''}${rd.name}` : `#${rid}`;
                        })
                        .join(', ')}
                    </div>
                    <div style={{ fontSize: 10.5, color: '#fde047', marginTop: 2 }}>
                      Tốn: {meritCost} Công Đức
                    </div>
                  </div>
                  <button
                    onClick={() => combineHero(c.targetId)}
                    className={`mhv-btn ${hasAnyReq ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                    style={{ padding: '7px 10px', fontSize: 11.5, flexShrink: 0 }}
                  >
                    Hợp Thể
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'gallery' && (
        <>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(['all', 5, 4, 3, 2, 1, 0] as const).map((q) => (
              <button
                key={String(q)}
                onClick={() => setQFilter(q)}
                className={`mhv-btn ${qFilter === q ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ padding: '4px 9px', fontSize: 11 }}
              >
                {q === 'all' ? 'Tất cả' : QUALITY_META[q].label}
              </button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {galleryList.map((def) => {
              const qm = QUALITY_META[def.quality] || QUALITY_META[1];
              return (
                <div
                  key={def.id}
                  className="mhv-panel"
                  style={{ padding: 8, borderColor: qm.border, display: 'flex', gap: 8, alignItems: 'center' }}
                >
                  <img
                    src={getHeroAvatar(def.code)}
                    alt={def.name}
                    style={{ width: 46, height: 46, borderRadius: 8, border: `1.5px solid ${qm.border}`, objectFit: 'cover' }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 12, color: qm.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      [{qm.label}] {def.name}
                    </div>
                    <div style={{ fontSize: 10.5, color: '#d6b88d' }}>
                      Công {def.atk} • Máu {def.hp}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Authentic Full-Screen Hero Detail Showcase on Jade Celestial Pedestal (cardInfo_allBg.jpg) */}
      {detailHero && detailDef && detailStats && (() => {
        const dqm = QUALITY_META[detailDef.quality] || QUALITY_META[2];
        return (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${rawUrl('ui/xianyou/disable/cardInfo_allBg.jpg')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center top',
              zIndex: 60,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Top Carved Vermilion Header Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                background: 'linear-gradient(180deg, rgba(196,118,64,0.95) 0%, rgba(130,58,24,0.96) 100%)',
                borderBottom: '2px solid #78350f',
                boxShadow: '0 2px 8px rgba(0,0,0,0.45)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    background: dqm.border,
                    color: '#1c0f08',
                    fontSize: 10.5,
                    fontWeight: 900,
                    padding: '1px 6px',
                    borderRadius: 4,
                  }}
                >
                  {dqm.label}
                </span>
                <span
                  style={{
                    fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                    fontWeight: 900,
                    fontSize: 16,
                    color: '#fffbeb',
                    textShadow: '0 1px 3px #450a0a',
                  }}
                >
                  {detailDef.quality === 6 ? state.name : detailDef.name}
                  {detailHero.evolve > 0 ? ` +${detailHero.evolve}` : ''}
                </span>
                <span style={{ fontSize: 11.5, fontWeight: 900, color: '#fde047' }}>LV.{detailHero.level}</span>
              </div>
              <button
                onClick={() => setDetailUid(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fffbeb',
                  fontWeight: 900,
                  fontSize: 18,
                  cursor: 'pointer',
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '6px 10px 12px', gap: 8 }}>
              {/* Full-Body Hero Standing Directly on the Jade Celestial Pedestal */}
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 4 }}>
                <img
                  src={getHeroFullBody(detailDef.code)}
                  alt={detailDef.name}
                  className="anim-float"
                  style={{
                    width: 220,
                    height: 245,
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
                    padding: '3px 16px',
                    color: '#fde047',
                    fontSize: 12,
                    fontWeight: 900,
                    boxShadow: '0 3px 8px rgba(0,0,0,0.5)',
                  }}
                >
                  Tiên Lực: {detailStats.power.toLocaleString()}
                </div>
              </div>

              {/* Translucent Warm Parchment Stats + Skill + Lore Card */}
              <div
                style={{
                  background: 'rgba(253, 246, 227, 0.9)',
                  border: '2px solid #92400e',
                  borderRadius: 10,
                  padding: '9px 10px',
                  color: '#3b1808',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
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
                  <span>Máu {detailStats.hp}</span>
                  <span>Công {detailStats.atk}</span>
                  <span>Thủ {detailStats.def}</span>
                  <span>Pháp {detailStats.mag}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img
                    src={detailMagic ? getMagicIcon(detailMagic.code) : spriteUrl('magic001_b.png')}
                    alt="Tuyệt Kỹ"
                    style={{ width: 40, height: 40, borderRadius: 7, border: '1.5px solid #9333ea', background: '#1c0f08', objectFit: 'contain', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 900, fontSize: 12.5, color: '#991b1b' }}>
                      Tuyệt Kỹ: {detailMagic?.name || 'Cửu Thiên Thần Công'}
                    </div>
                    <div style={{ fontSize: 11, color: '#5c3310', lineHeight: 1.35 }}>{detailDef.desc}</div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                  <button onClick={() => levelUpHero(detailHero.uid)} className="mhv-btn mhv-btn-gold" style={{ padding: '6px 3px', fontSize: 11 }}>
                    Tăng Cấp
                  </button>
                  <button onClick={() => setEvolveModalUid(detailHero.uid)} className="mhv-btn mhv-btn-emerald" style={{ padding: '6px 3px', fontSize: 11 }}>
                    Hóa Thần (+{detailHero.evolve + 1})
                  </button>
                  <button onClick={() => upgradeJinshen(detailHero.uid)} className="mhv-btn mhv-btn-gold" style={{ padding: '6px 3px', fontSize: 11 }}>
                    Kim Thân {detailHero.jinshenLv || 0}
                  </button>
                  <button onClick={() => upgradeMifa(detailHero.uid)} className="mhv-btn mhv-btn-blue" style={{ padding: '6px 3px', fontSize: 11 }}>
                    Mật Pháp {detailHero.mifaLv || 0}
                  </button>
                  <button onClick={() => setTransferSourceUid(detailHero.uid)} className="mhv-btn mhv-btn-dark" style={{ padding: '6px 3px', fontSize: 11 }}>
                    Truyền Công ({state.bagItems.transferScroll})
                  </button>
                  <button
                    onClick={() => {
                      dismissHero(detailHero.uid);
                      setDetailUid(null);
                    }}
                    className="mhv-btn"
                    style={{ padding: '6px 3px', fontSize: 11 }}
                  >
                    Siêu Độ
                  </button>
                </div>

                {/* Thiên Duyên Box */}
                <div style={{ borderTop: '1px solid rgba(146,64,14,0.35)', paddingTop: 6 }}>
                  <div style={{ fontWeight: 900, fontSize: 12.5, color: '#991b1b', marginBottom: 4 }}>
                    Thiên Duyên ({detailStats.activeRelations.length}/{detailDef.relations.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {detailDef.relations.map((rel, i) => {
                      const active = detailStats.activeRelations.includes(rel.name);
                      return (
                        <div key={i} style={{ fontSize: 11, color: active ? '#b91c1c' : '#57534e', fontWeight: active ? 800 : 600 }}>
                          {active ? '♦ ' : '◇ '}
                          <strong>{rel.name}:</strong> {rel.desc}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Authentic "Tiên Hữu Hóa Thần" Modal (Screenshot 3) */}
      {evolveModalUid && (() => {
        const eh = state.heroes.find((h) => h.uid === evolveModalUid);
        const ed = eh ? HERO_MAP.get(eh.heroId) : undefined;
        if (!eh || !ed) return null;
        const eqm = QUALITY_META[ed.quality] || QUALITY_META[2];
        const nextForm = getEvolvedHeroDef(eh.heroId);
        const nextQm = nextForm ? QUALITY_META[nextForm.quality] || QUALITY_META[4] : eqm;
        const curPct = eh.evolve * 10 + 2;
        const nextPct = (eh.evolve + 1) * 10 + 2;
        const reqMerit = 200 + eh.evolve * 250;
        const stageProgress = eh.evolve % 3;
        const willTransformNow = (eh.evolve + 1) % 3 === 0 && Boolean(nextForm);
        return (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(10, 5, 2, 0.88)',
              zIndex: 75,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 12,
            }}
          >
            <div
              className="mhv-panel"
              style={{
                width: '100%',
                backgroundImage: `url(${spriteUrl('bg_19.png')})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center top',
                color: '#3b1808',
                borderColor: '#78350f',
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 11,
              }}
            >
              <div style={{ fontFamily: 'Playfair Display, Be Vietnam Pro, serif', fontWeight: 900, fontSize: 17, color: '#451a03', borderBottom: '1.5px solid #b45309', paddingBottom: 5 }}>
                Tiên Hữu Hóa Thần
              </div>

              {/* Top Avatar + Ink-Brush LV Bar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', border: `3px solid ${eqm.border}`, overflow: 'hidden', background: '#1c0f08', flexShrink: 0 }}>
                  <img src={getHeroAvatar(ed.code)} alt={ed.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 900, fontSize: 14.5, color: '#7c2d12' }}>
                    {ed.quality === 6 ? state.name : ed.name}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      background: 'linear-gradient(90deg, #1c0f08 0%, #29180d 80%, transparent 100%)',
                      borderRadius: 99,
                      padding: '3px 10px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span style={{ fontWeight: 900, fontSize: 12.5, color: '#fbbf24' }}>LV {eh.level}</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#4ade80' }}>
                      {(eh.level * 17) % 100 || 35}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Two-Column Stats: Left Info | Right Hiện Tại vs Giai Đoạn Sau */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 11.5 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontWeight: 800, color: '#5c3310' }}>
                  <div>Cấp: <span style={{ color: '#b91c1c' }}>{eqm.label}</span></div>
                  <div>Cấp độ hóa thần: <b style={{ color: '#451a03' }}>{eh.evolve}</b></div>
                  <div>Điểm Công Đức: <b style={{ color: state.merit >= reqMerit ? '#15803d' : '#b91c1c' }}>{state.merit}/{reqMerit}</b></div>
                  <div>Tiến độ biến thân: <b style={{ color: '#b91c1c' }}>{stageProgress}/3</b></div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontSize: 10, fontWeight: 900, color: '#78350f', textAlign: 'right' }}>
                    <span />
                    <span>Hiện tại</span>
                    <span>Sau</span>
                  </div>
                  {['Máu', 'Công', 'Thủ', 'Pháp'].map((stLabel) => (
                    <div key={stLabel} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontWeight: 900, textAlign: 'right' }}>
                      <span style={{ textAlign: 'left', color: '#991b1b' }}>{stLabel}</span>
                      <span style={{ color: '#451a03' }}>+{curPct}%</span>
                      <span style={{ color: '#15803d' }}>+{nextPct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Evolution Preview Box: "Hóa Thần đạt cấp 3, Tiên Hữu sẽ biến thân" */}
              <div
                style={{
                  background: '#fdf6e3',
                  border: '2px solid #b45309',
                  borderRadius: 10,
                  padding: '9px 10px',
                  textAlign: 'center',
                  boxShadow: 'inset 0 0 10px rgba(180,83,9,0.18)',
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#78350f', marginBottom: 8 }}>
                  {nextForm
                    ? willTransformNow
                      ? `Bấm Hóa Thần ngay để BIẾN THÂN thành ${nextForm.name}!`
                      : `Đạt Hóa Thần cấp ${eh.evolve - stageProgress + 3} sẽ biến thân thành ${nextForm.name}`
                    : `Đã đạt hình thái tối thượng (+${nextPct}% Toàn Thuộc Tính)`}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                    <div style={{ width: 58, height: 58, borderRadius: '50%', border: `2.5px solid ${eqm.border}`, overflow: 'hidden', background: '#1c0f08' }}>
                      <img src={getHeroAvatar(ed.code)} alt={ed.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, color: '#5c3310', maxWidth: 88, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ed.quality === 6 ? state.name : ed.name}
                    </span>
                  </div>
                  <span style={{ fontSize: 24, fontWeight: 900, color: '#d97706' }}>➜</span>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                    <div style={{ width: 62, height: 62, borderRadius: '50%', border: `3px solid ${nextQm.border}`, overflow: 'hidden', background: '#1c0f08', boxShadow: '0 0 16px rgba(250,204,21,0.9)' }}>
                      <img
                        src={getHeroAvatar((nextForm || ed).code)}
                        alt={(nextForm || ed).name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <span style={{ fontSize: 10.5, fontWeight: 900, color: '#b91c1c', maxWidth: 104, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {nextForm ? `[${nextQm.label}] ${nextForm.name}` : `${ed.name} +${eh.evolve + 1}`}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  onClick={() => {
                    const meritCost = 200 + eh.evolve * 250;
                    const canPay = state.merit >= meritCost;
                    const willSwap = canPay && (eh.evolve + 1) % 3 === 0 && Boolean(nextForm);
                    evolveHero(eh.uid);
                    if (canPay) {
                      playUiFx('ui_huashen');
                      if (willSwap && nextForm) {
                        setTransformShowcase({
                          fromCode: ed.code,
                          fromName: ed.quality === 6 ? state.name : ed.name,
                          toCode: nextForm.code,
                          toName: nextForm.name,
                          toQuality: nextForm.quality,
                        });
                      }
                    }
                  }}
                  className="mhv-btn mhv-btn-gold"
                  style={{ padding: 10, fontSize: 14 }}
                >
                  {willTransformNow ? 'Hóa Thần • Biến Thân!' : 'Hóa Thần'}
                </button>
                <button
                  onClick={() => setEvolveModalUid(null)}
                  className="mhv-btn mhv-btn-dark"
                  style={{ padding: 10, fontSize: 14 }}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {transferSourceUid && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 70,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 14,
          }}
        >
          <div className="mhv-panel" style={{ width: '100%', maxHeight: '78%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="mhv-section-header">
              <span className="mhv-title">Chọn Tiên Hữu Nhận Công Lực</span>
              <button onClick={() => setTransferSourceUid(null)} className="mhv-btn mhv-btn-dark" style={{ padding: '4px 10px' }}>
                Hủy
              </button>
            </div>
            <div style={{ padding: 10, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 7 }}>
              {state.heroes
                .filter((h) => h.uid !== transferSourceUid)
                .map((h) => {
                  const d = HERO_MAP.get(h.heroId);
                  if (!d) return null;
                  return (
                    <button
                      key={h.uid}
                      onClick={() => {
                        transferHero(transferSourceUid, h.uid);
                        playUiFx('ui_chuancheng');
                        setTransferSourceUid(null);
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
      {/* Full-Screen Biến Thân Thành Công Showcase */}
      {transformShowcase && (() => {
        const tq = QUALITY_META[transformShowcase.toQuality] || QUALITY_META[4];
        return (
          <div
            onClick={() => setTransformShowcase(null)}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 92,
              backgroundImage: `url(${rawUrl('ui/xianyou/disable/cardInfo_allBg.jpg')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
              gap: 12,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                padding: '6px 22px',
                borderRadius: 99,
                border: '2px solid #fde047',
                background: 'linear-gradient(90deg, rgba(127,29,29,0.92), rgba(185,28,28,0.96), rgba(127,29,29,0.92))',
                color: '#fef08a',
                fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                fontWeight: 900,
                fontSize: 18,
                boxShadow: '0 0 24px rgba(250,204,21,0.8)',
              }}
            >
              HÓA THẦN BIẾN THÂN THÀNH CÔNG!
            </div>

            <div style={{ fontSize: 13, fontWeight: 900, color: '#fffbeb', textShadow: '0 2px 4px #000' }}>
              {transformShowcase.fromName} ➜ <span style={{ color: '#fde047' }}>[{tq.label}] {transformShowcase.toName}</span>
            </div>

            <img
              src={getHeroFullBody(transformShowcase.toCode)}
              alt={transformShowcase.toName}
              className="anim-float"
              style={{
                width: 250,
                height: 300,
                objectFit: 'contain',
                filter: 'drop-shadow(0 0 22px rgba(254,240,138,0.95)) drop-shadow(0 12px 16px rgba(0,0,0,0.65))',
              }}
            />

            <button
              onClick={() => setTransformShowcase(null)}
              className="mhv-btn mhv-btn-gold"
              style={{ padding: '10px 28px', fontSize: 14 }}
            >
              Xác Nhận
            </button>
          </div>
        );
      })()}

      {/* Original APK UI Effect Overlay (HuaShen / HeTi / ChuanCheng) */}
      {uiFx && (
        <div
          key={uiFx.id}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 95,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SpriteFxPlayer fxKey={uiFx.key} width={360} height={360} fps={24} />
        </div>
      )}
    </div>
  );
};
