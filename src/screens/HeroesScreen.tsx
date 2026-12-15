import React, { useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import { HeroScrollCard } from '../components/HeroScrollCard';
import {
  COMBINES,
  HERO_MAP,
  MAGIC_MAP,
  QUALITY_META,
  RECRUITABLE_HEROES,
  computeHeroStats,
  getHeroAvatar,
  rawUrl,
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
  const [tab, setTab] = useState<'owned' | 'combine' | 'gallery'>('owned');
  const [qFilter, setQFilter] = useState<number | 'all'>('all');
  const [detailUid, setDetailUid] = useState<string | null>(null);
  const [transferSourceUid, setTransferSourceUid] = useState<string | null>(null);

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
        backgroundImage: `url(${rawUrl('ui/xianyou/disable/cardInfo_allBg.jpg')})`,
        backgroundSize: 'cover',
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, padding: 8 }}>
          <button onClick={() => setTab('owned')} className={`mhv-btn ${tab === 'owned' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11.5 }}>
            Của Ta ({state.heroes.length})
          </button>
          <button onClick={() => setTab('combine')} className={`mhv-btn ${tab === 'combine' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11.5 }}>
            Hợp Thể ({validCombines.length})
          </button>
          <button onClick={() => setTab('gallery')} className={`mhv-btn ${tab === 'gallery' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`} style={{ fontSize: 11.5 }}>
            Đồ Giám ({RECRUITABLE_HEROES.length})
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

      {/* Hero Detail + Duyên Phận + Kim Thân + Mật Pháp + Truyền Công Popup */}
      {detailHero && detailDef && detailStats && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.82)',
            zIndex: 60,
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
              maxHeight: '90%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              background: 'linear-gradient(180deg, #f5e6cc 0%, #dfbe8c 100%)',
              color: '#3b1808',
            }}
          >
            <div className="mhv-section-header">
              <span className="mhv-title">
                {detailDef.quality === 6 ? state.name : detailDef.name} (Lv.{detailHero.level})
              </span>
              <button onClick={() => setDetailUid(null)} className="mhv-btn mhv-btn-dark" style={{ padding: '4px 10px' }}>
                ✕
              </button>
            </div>

            <div style={{ padding: 12, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <HeroScrollCard
                  hero={detailDef}
                  displayName={detailDef.quality === 6 ? state.name : detailDef.name}
                  level={detailHero.level}
                  evolve={detailHero.evolve}
                  size="md"
                />
                <div style={{ flex: 1, fontSize: 12 }}>
                  <p style={{ lineHeight: 1.4, color: '#451a03' }}>{detailDef.desc}</p>
                  <div style={{ marginTop: 5, fontWeight: 900, color: '#991b1b' }}>
                    Tuyệt Kỹ: {detailMagic?.name || 'Cửu Thiên Thần Công'}
                  </div>
                  <div style={{ marginTop: 3, fontWeight: 800, color: '#78350f' }}>
                    Công {detailStats.atk} • Thủ {detailStats.def} • Máu {detailStats.hp} • Pháp {detailStats.mag}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button onClick={() => levelUpHero(detailHero.uid)} className="mhv-btn mhv-btn-gold">
                  Tăng Cấp
                </button>
                <button onClick={() => evolveHero(detailHero.uid)} className="mhv-btn mhv-btn-emerald">
                  Hóa Thần (+{detailHero.evolve + 1})
                </button>
                <button onClick={() => upgradeJinshen(detailHero.uid)} className="mhv-btn mhv-btn-gold">
                  Kim Thân (Lv.{detailHero.jinshenLv || 0})
                </button>
                <button onClick={() => upgradeMifa(detailHero.uid)} className="mhv-btn mhv-btn-blue">
                  Mật Pháp (Lv.{detailHero.mifaLv || 0})
                </button>
                <button onClick={() => setTransferSourceUid(detailHero.uid)} className="mhv-btn mhv-btn-dark">
                  Truyền Công ({state.bagItems.transferScroll})
                </button>
                <button
                  onClick={() => {
                    dismissHero(detailHero.uid);
                    setDetailUid(null);
                  }}
                  className="mhv-btn"
                >
                  Siêu Độ
                </button>
              </div>

              <div style={{ borderTop: '1.5px solid #92400e', paddingTop: 8 }}>
                <div style={{ fontWeight: 900, fontSize: 13, color: '#991b1b', marginBottom: 6 }}>
                  Duyên Phận ({detailStats.activeRelations.length}/{detailDef.relations.length})
                </div>
                {detailDef.relations.map((rel, i) => {
                  const active = detailStats.activeRelations.includes(rel.name);
                  return (
                    <div key={i} style={{ fontSize: 11.5, marginBottom: 4, color: active ? '#b91c1c' : '#57534e', fontWeight: active ? 800 : 600 }}>
                      {active ? '✦ ' : '○ '}
                      <strong>{rel.name}:</strong> {rel.desc}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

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
    </div>
  );
};
