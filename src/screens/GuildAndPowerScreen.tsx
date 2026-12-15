import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { spriteUrl } from '../data/gameDb';
import { buildScaledEventSquad } from '../engine/combat';

export const GuildScreen: React.FC = () => {
  const { state, navigate, donateGuild, buyGuildShop, startBattle, grantEventReward, showToast } = useGame();
  const [tab, setTab] = useState<'build' | 'war' | 'shop' | 'rank'>('build');
  const todayKey = new Date().toISOString().slice(0, 10);
  const savedWar = (() => {
    try {
      const raw = JSON.parse(localStorage.getItem('mhv_guild_war_v1') || '{}');
      if (raw.dailyDate !== todayKey) {
        return { ...raw, dailyDate: todayKey, taxClaimed: false, warRuns: 0 };
      }
      return raw;
    } catch {
      return {};
    }
  })();
  const [capturedTemples, setCapturedTemples] = useState<string[]>(savedWar.capturedTemples || ['Nam Thiên Môn']);
  const [taxClaimed, setTaxClaimed] = useState<boolean>(Boolean(savedWar.taxClaimed));
  const [warRuns, setWarRuns] = useState<number>(Number(savedWar.warRuns || 0));
  const persistWar = (patch: Record<string, unknown>) => {
    try {
      const cur = JSON.parse(localStorage.getItem('mhv_guild_war_v1') || '{}');
      localStorage.setItem('mhv_guild_war_v1', JSON.stringify({ ...cur, dailyDate: todayKey, ...patch }));
    } catch {
      // ignore
    }
  };
  const g = state.guild;
  const needExp = g.level * 300;
  const pct = Math.min(100, Math.round((g.exp / needExp) * 100));

  const mockGuilds = [
    { rank: 1, name: 'Thiên Đình Đế Tộc', lv: Math.max(g.level + 3, 6), leader: 'Ngọc Hoàng', members: '30/30', power: 185400 },
    { rank: 2, name: 'Linh Sơn Phật Môn', lv: Math.max(g.level + 2, 5), leader: 'Như Lai', members: '28/30', power: 162100 },
    { rank: 3, name: g.name, lv: g.level, leader: state.name, members: '24/30', power: 98500 + g.level * 8000, isMine: true },
    { rank: 4, name: 'Hỏa Diệm Yêu Tộc', lv: Math.max(1, g.level), leader: 'Ngưu Ma Vương', members: '21/30', power: 84200 },
    { rank: 5, name: 'Đông Hải Long Cung', lv: 1, leader: 'Ngao Quảng', members: '19/30', power: 71800 },
  ];

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        backgroundImage: `linear-gradient(180deg, rgba(28,14,6,0.38), rgba(20,10,5,0.52)), url(${spriteUrl(tab === 'war' ? 'bg_jiaopai_11.png' : 'bg_27.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          background: 'linear-gradient(180deg, #4b1d0c, #280d05)',
          borderBottom: '2px solid #c99242',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img src={spriteUrl('vn_ic_040.png')} alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} />
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#ffe59c' }}>{g.name}</div>
            <div style={{ fontSize: 11, color: '#f3c987' }}>
              Bang Cấp {g.level} • Cống hiến: <b style={{ color: '#7ef39c' }}>{g.contribution}</b>
            </div>
          </div>
        </div>
        <button className="btn-wood" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => navigate('home')}>
          Trở về
        </button>
      </div>

      {/* EXP + Passive Bonus Banner */}
      <div
        style={{
          margin: '8px 10px 4px',
          padding: '8px 10px',
          borderRadius: 10,
          background: 'rgba(42,18,8,0.88)',
          border: '1px solid #b57b32',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#ffd98e', marginBottom: 4 }}>
          <span>Kinh Nghiệm Bang Hội (Cấp {g.level})</span>
          <span>
            {g.exp} / {needExp}
          </span>
        </div>
        <div style={{ height: 8, background: '#1c0b05', borderRadius: 6, overflow: 'hidden', border: '1px solid #6b3d16' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #e07b22, #ffda66)' }} />
        </div>
        <div style={{ marginTop: 6, fontSize: 11, color: '#9cf2a7' }}>
          Phúc lợi toàn đội 8 tướng: +{(g.level - 1) * 20} Công • +{(g.level - 1) * 15} Thủ • +{(g.level - 1) * 60} Máu • +{(g.level - 1) * 18} Pháp
        </div>
      </div>

      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: 6, padding: '4px 10px' }}>
        {[
          { id: 'build' as const, label: 'Xây Dựng' },
          { id: 'war' as const, label: 'Tiên Minh Chiến' },
          { id: 'shop' as const, label: 'Cửa Hàng' },
          { id: 'rank' as const, label: 'Xếp Hạng' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              flex: 1,
              padding: '6px 0',
              borderRadius: 8,
              border: tab === t.id ? '1.5px solid #ffd56b' : '1px solid #6b4122',
              background: tab === t.id ? 'linear-gradient(180deg, #9f3518, #5c1908)' : 'rgba(30,14,7,0.8)',
              color: tab === t.id ? '#fff2be' : '#cfa87e',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {tab === 'war' && (() => {
          const warTemples = [
            { name: 'Nam Thiên Môn', guard: 'Thác Tháp Thiên Vương', code: 'friend026', lv: state.level + 2, merit: 220, coin: 28000 },
            { name: 'Linh Tiêu Bảo Điện', guard: 'Ngọc Hoàng Đại Đế', code: 'friend008', lv: state.level + 5, merit: 360, coin: 42000 },
            { name: 'Bàn Đào Viên', guard: 'Vương Mẫu Nương Nương', code: 'friend009', lv: state.level + 4, merit: 300, coin: 36000 },
            { name: 'Đâu Suất Cung', guard: 'Thái Thượng Lão Quân', code: 'friend011', lv: state.level + 6, merit: 420, coin: 52000 },
            { name: 'Đại Lôi Âm Tự', guard: 'Như Lai Phật Tổ', code: 'friend010', lv: state.level + 8, merit: 550, coin: 68000 },
          ];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 11.5, color: '#fde68a', background: 'rgba(69,26,3,0.78)', padding: '6px 9px', borderRadius: 8, border: '1px solid #b45309' }}>
                <span><b>Tiên Minh Chiến</b> • Chiếm: <b style={{ color: '#4ade80' }}>{capturedTemples.length}/5</b> • Lượt: <b style={{ color: '#fef08a' }}>{5 - warRuns}/5</b></span>
                <button
                  disabled={taxClaimed || capturedTemples.length === 0}
                  onClick={() => {
                    setTaxClaimed(true);
                    persistWar({ taxClaimed: true });
                    const sGain = capturedTemples.length * 15000;
                    const mGain = capturedTemples.length * 120;
                    grantEventReward({
                      silver: sGain,
                      merit: mGain,
                      gold: capturedTemples.length * 40,
                      message: `Thu thuế ${capturedTemples.length} Thần Miếu thành công! (+${sGain.toLocaleString()} Bạc • +${mGain} CĐ)`,
                    });
                  }}
                  className={`mhv-btn ${taxClaimed ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
                  style={{ padding: '4px 8px', fontSize: 10.5 }}
                >
                  {taxClaimed ? 'Đã Thu Thuế' : 'Thu Thuế'}
                </button>
              </div>
              {warTemples.map((wt) => {
                const owned = capturedTemples.includes(wt.name);
                return (
                  <div
                    key={wt.name}
                    className="parchment-card"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 9, gap: 8 }}
                  >
                    <img
                      src={spriteUrl(`${wt.code}_d.png`)}
                      alt={wt.guard}
                      style={{ width: 44, height: 44, borderRadius: '50%', border: '2px solid #92400e', objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 900, fontSize: 13.5, color: '#4a1d08' }}>
                        {wt.name} {owned ? '✓' : ''}
                      </div>
                      <div style={{ fontSize: 11, color: '#6b3b16' }}>Trấn thủ: {wt.guard} (Lv.{wt.lv})</div>
                      <div style={{ fontSize: 10.5, color: '#15803d', fontWeight: 700 }}>
                        +{wt.merit} CĐ • +{wt.coin.toLocaleString()} Bạc
                      </div>
                    </div>
                    <button
                      className="btn-gold"
                      style={{ padding: '6px 10px', fontSize: 11.5, flexShrink: 0 }}
                      onClick={() => {
                        if (warRuns >= 5) {
                          showToast('Hôm nay đã hết 5/5 lượt Tiên Minh Chiến!');
                          return;
                        }
                        const nextRuns = warRuns + 1;
                        setWarRuns(nextRuns);
                        persistWar({ warRuns: nextRuns });
                        if (!owned) {
                          const next = [...capturedTemples, wt.name];
                          setCapturedTemples(next);
                          persistWar({ capturedTemples: next });
                        }
                        const templeIdx = warTemples.findIndex((x) => x.name === wt.name);
                        const ratio = 0.78 + Math.max(0, templeIdx) * 0.12;
                        startBattle({
                          mode: 'arena',
                          title: `Tiên Minh Chiến • ${wt.name}`,
                          subtitle: `Công chiếm cứ điểm ${wt.name}`,
                          bgIndex: 2,
                          staminaCost: 0,
                          rewards: { coin: wt.coin, exp: 1200, merit: wt.merit, dollar: 60 },
                          enemies: buildScaledEventSquad(
                            state,
                            [
                              {
                                uid: `war_${wt.code}`,
                                name: wt.guard,
                                code: wt.code,
                                quality: 5,
                                levelOffset: templeIdx + 1,
                                hpWeight: 1.35,
                                atkWeight: 1.0,
                                magicName: 'Tiên Minh Thần Trận',
                                magicScope: 1,
                                magicElement: 3,
                                magicPower: 38,
                              },
                              {
                                uid: `war_guard_${wt.code}`,
                                name: 'Hộ Vệ Thần Miếu',
                                code: 'monster005',
                                quality: 3,
                                levelOffset: templeIdx,
                                hpWeight: 0.78,
                                atkWeight: 0.8,
                                magicName: 'Thiên Binh Trảm',
                                magicScope: 0,
                                magicElement: 1,
                                magicPower: 26,
                              },
                            ],
                            ratio
                          ),
                        });
                      }}
                    >
                      {owned ? 'Thủ Miếu' : 'Công Chiếm'}
                    </button>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {tab === 'build' && (
          <>
            <div style={{ fontSize: 12, color: '#f3d49c', textAlign: 'center' }}>
              Lượt quyên góp hôm nay: <b style={{ color: '#ffe57f' }}>{g.donationsToday} / 10</b>
            </div>
            <div
              className="parchment-card"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, gap: 10 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img src={spriteUrl('ic_zhujiemian_09.png')} alt="" style={{ width: 38, height: 38 }} />
                <div>
                  <div style={{ fontWeight: 800, color: '#4a1d08', fontSize: 14 }}>Quyên Góp Bạc</div>
                  <div style={{ fontSize: 11, color: '#6b3b16' }}>Tốn 10.000 Bạc → +80 Cống Hiến, +50 EXP Bang</div>
                </div>
              </div>
              <button className="btn-gold" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => donateGuild('silver')}>
                Quyên Góp
              </button>
            </div>

            <div
              className="parchment-card"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, gap: 10 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img src={spriteUrl('ic_zhujiemian_08.png')} alt="" style={{ width: 38, height: 38 }} />
                <div>
                  <div style={{ fontWeight: 800, color: '#7a1908', fontSize: 14 }}>Đại Quyên Góp Vàng</div>
                  <div style={{ fontSize: 11, color: '#6b3b16' }}>Tốn 80 Vàng → +250 Cống Hiến, +160 EXP Bang</div>
                </div>
              </div>
              <button className="btn-red" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => donateGuild('gold')}>
                Quyên Góp
              </button>
            </div>
          </>
        )}

        {tab === 'shop' && (
          <>
            {[
              { id: 'merit' as const, name: '300 Công Đức', desc: 'Dùng bồi dưỡng Kim Thân, Mật Pháp & Long Châu', cost: 120, icon: 'item007_b.png' },
              { id: 'peach' as const, name: '2 Bàn Đào Tiên', desc: 'Hồi nhanh Thể Lực đi Ải & Sự Kiện', cost: 150, icon: 'item006_b.png' },
              { id: 'chest' as const, name: '2 Rương Vàng', desc: 'Mở ngẫu nhiên Trang Bị & Pháp Bảo phẩm cao', cost: 200, icon: 'item001_b.png' },
            ].map((item) => (
              <div
                key={item.id}
                className="parchment-card"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, gap: 10 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src={spriteUrl(item.icon)} alt="" style={{ width: 40, height: 40, borderRadius: 6 }} />
                  <div>
                    <div style={{ fontWeight: 800, color: '#4a1d08', fontSize: 13 }}>{item.name}</div>
                    <div style={{ fontSize: 11, color: '#6b3b16' }}>{item.desc}</div>
                    <div style={{ fontSize: 11, color: '#9f2a0d', fontWeight: 700 }}>Giá: {item.cost} Cống Hiến</div>
                  </div>
                </div>
                <button className="btn-gold" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => buyGuildShop(item.id)}>
                  Đổi
                </button>
              </div>
            ))}
          </>
        )}

        {tab === 'rank' && (
          <>
            {mockGuilds.map((mg) => (
              <div
                key={mg.rank}
                className="parchment-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  border: mg.isMine ? '2px solid #d97706' : undefined,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: mg.rank <= 3 ? '#b45309' : '#57361e',
                      color: '#fff4cf',
                      fontWeight: 800,
                      fontSize: 13,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {mg.rank}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: mg.isMine ? '#a31606' : '#4a1d08', fontSize: 13 }}>
                      {mg.name} {mg.isMine ? '(Bang của bạn)' : ''}
                    </div>
                    <div style={{ fontSize: 11, color: '#6b3b16' }}>
                      Bang chủ: {mg.leader} • Cấp {mg.lv} • Thành viên {mg.members}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#9c2d09' }}>{mg.power.toLocaleString()}</div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export const PowerSystemsScreen: React.FC = () => {
  const { state, navigate, upgradePowerSystem } = useGame();
  const [tab, setTab] = useState<'longChau' | 'luyenDan' | 'amKhi'>('longChau');

  const meta = {
    longChau: {
      title: 'Long Châu Hộ Thể',
      subtitle: 'Tụ linh khí Đông Hải Long Cung — Tăng vĩnh viễn Công & Pháp toàn đội',
      lv: state.longChauLv,
      icon: 'item007_b.png',
      bonus: `+${state.longChauLv * 32} Công • +${state.longChauLv * 36} Pháp`,
      nextBonus: `+${(state.longChauLv + 1) * 32} Công • +${(state.longChauLv + 1) * 36} Pháp`,
      color: '#38bdf8',
    },
    luyenDan: {
      title: 'Lò Luyện Đan Thái Thượng',
      subtitle: 'Luyện Cửu Chuyển Kim Đan — Tăng vĩnh viễn Máu & Thủ toàn đội',
      lv: state.luyenDanLv,
      icon: 'item006_b.png',
      bonus: `+${state.luyenDanLv * 110} Máu • +${state.luyenDanLv * 24} Thủ`,
      nextBonus: `+${(state.luyenDanLv + 1) * 110} Máu • +${(state.luyenDanLv + 1) * 24} Thủ`,
      color: '#fbbf24',
    },
    amKhi: {
      title: 'Ám Khí Thiên La',
      subtitle: 'Chế tác ám khí tuyệt thế — Tăng vĩnh viễn Công & Máu toàn đội',
      lv: state.amKhiLv,
      icon: 'equip001_b.png',
      bonus: `+${state.amKhiLv * 40} Công • +${state.amKhiLv * 55} Máu`,
      nextBonus: `+${(state.amKhiLv + 1) * 40} Công • +${(state.amKhiLv + 1) * 55} Máu`,
      color: '#f43f5e',
    },
  }[tab];

  const silverCost = 12000 + meta.lv * 6000;
  const meritCost = 120 + meta.lv * 60;

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        backgroundImage: `linear-gradient(180deg, rgba(28,14,6,0.34), rgba(18,8,4,0.55)), url(${spriteUrl('bg_shennongding_02.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          background: 'linear-gradient(180deg, #3c1738, #1d0a1f)',
          borderBottom: '2px solid #d49e47',
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, color: '#ffe59c' }}>Long Châu • Luyện Đan • Ám Khí</div>
        <button className="btn-wood" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => navigate('home')}>
          Trở về
        </button>
      </div>

      {/* 3 Tabs */}
      <div style={{ display: 'flex', gap: 6, padding: '8px 10px 4px' }}>
        {[
          { id: 'longChau' as const, label: `Long Châu (Lv.${state.longChauLv})` },
          { id: 'luyenDan' as const, label: `Luyện Đan (Lv.${state.luyenDanLv})` },
          { id: 'amKhi' as const, label: `Ám Khí (Lv.${state.amKhiLv})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              flex: 1,
              padding: '7px 4px',
              borderRadius: 8,
              border: tab === t.id ? '1.5px solid #ffd86f' : '1px solid #593b6b',
              background: tab === t.id ? 'linear-gradient(180deg, #8e2845, #4d1022)' : 'rgba(26,14,38,0.85)',
              color: tab === t.id ? '#fff2be' : '#d2b4de',
              fontWeight: 700,
              fontSize: 11.5,
              cursor: 'pointer',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Card */}
      <div style={{ flex: 1, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
        <div
          style={{
            borderRadius: 14,
            padding: 16,
            background: 'radial-gradient(circle at top, rgba(96,42,120,0.45), rgba(20,10,28,0.92))',
            border: `2px solid ${meta.color}`,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 82,
              height: 82,
              margin: '0 auto 10px',
              borderRadius: '50%',
              border: `3px solid ${meta.color}`,
              boxShadow: `0 0 22px ${meta.color}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(10,6,16,0.85)',
            }}
          >
            <img src={spriteUrl(meta.icon)} alt="" style={{ width: 58, height: 58, objectFit: 'contain' }} />
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, color: '#ffe8a3' }}>
            {meta.title} — Tầng {meta.lv}
          </div>
          <div style={{ fontSize: 11.5, color: '#d9c2e8', marginTop: 4 }}>{meta.subtitle}</div>

          <div
            style={{
              marginTop: 14,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              textAlign: 'left',
            }}
          >
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(0,0,0,0.45)', border: '1px solid #6b4c7a' }}>
              <div style={{ fontSize: 10.5, color: '#c4b5fd' }}>Hiện tại (Tầng {meta.lv})</div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#ffffff', marginTop: 4 }}>{meta.bonus}</div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(20,60,30,0.45)', border: '1px solid #4ade80' }}>
              <div style={{ fontSize: 10.5, color: '#86efac' }}>Tầng kế (Tầng {meta.lv + 1})</div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#bbf7d0', marginTop: 4 }}>{meta.nextBonus}</div>
            </div>
          </div>

          <div style={{ marginTop: 14, fontSize: 12, color: '#fde68a' }}>
            Tiêu hao: <b>{silverCost.toLocaleString()} Bạc</b> + <b>{meritCost} Công Đức</b> (Hiện có: {state.merit} Công Đức)
          </div>

          <button
            className="btn-gold"
            style={{ marginTop: 12, width: '100%', padding: '10px 0', fontSize: 14, fontWeight: 800 }}
            onClick={() => upgradePowerSystem(tab)}
          >
            Tăng Bậc {tab === 'longChau' ? 'Long Châu' : tab === 'luyenDan' ? 'Luyện Đan' : 'Ám Khí'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ChatModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, sendChat } = useGame();
  const [channel, setChannel] = useState<'all' | 'guild'>('all');
  const [text, setText] = useState('');

  const filtered = state.chatMessages.filter((m) => (channel === 'all' ? true : m.channel === 'guild'));

  const handleSend = () => {
    if (!text.trim()) return;
    sendChat(channel === 'guild' ? 'guild' : 'world', text);
    setText('');
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 80,
        background: 'rgba(0,0,0,0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          height: '78%',
          background: 'linear-gradient(180deg, #3b1c0e, #1f0d06)',
          border: '2px solid #d49b46',
          borderRadius: 12,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            background: '#4e220e',
            borderBottom: '1px solid #b57a30',
          }}
        >
          <div style={{ fontWeight: 800, color: '#ffe59c', fontSize: 14 }}>Kênh Trò Chuyện Tam Giới</div>
          <button className="btn-wood" style={{ padding: '2px 10px', fontSize: 12 }} onClick={onClose}>
            Đóng
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, padding: '6px 10px' }}>
          {[
            { id: 'all' as const, label: 'Tất Cả (Thế Giới)' },
            { id: 'guild' as const, label: `Liên Minh (${state.guild.name})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setChannel(t.id)}
              style={{
                flex: 1,
                padding: '5px 0',
                borderRadius: 6,
                border: channel === t.id ? '1.5px solid #ffd56b' : '1px solid #6b4122',
                background: channel === t.id ? '#8b2b10' : 'rgba(20,8,4,0.8)',
                color: channel === t.id ? '#fff2be' : '#cfa87e',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {filtered.map((m) => (
            <div
              key={m.id}
              style={{
                padding: '6px 8px',
                borderRadius: 8,
                background: 'rgba(255,244,218,0.1)',
                border: '1px solid rgba(212,155,70,0.28)',
                fontSize: 12,
                lineHeight: 1.4,
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  padding: '1px 5px',
                  borderRadius: 4,
                  fontSize: 10,
                  fontWeight: 800,
                  marginRight: 5,
                  background: m.channel === 'guild' ? '#15803d' : '#b45309',
                  color: '#fff',
                }}
              >
                {m.channel === 'guild' ? 'Bang' : 'Thế Giới'}
              </span>
              <span style={{ color: '#facc15', fontWeight: 800, marginRight: 4 }}>[VIP{m.vip}]</span>
              <span style={{ color: '#93c5fd', fontWeight: 700 }}>{m.sender}: </span>
              <span style={{ color: '#fef3c7' }}>{m.text}</span>
              <span style={{ float: 'right', fontSize: 10, color: '#a89078', marginLeft: 6 }}>{m.time}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            gap: 6,
            padding: 8,
            background: '#2a1207',
            borderTop: '1px solid #8a5620',
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={channel === 'guild' ? 'Nhắn cho anh em Bang Hội...' : 'Nhập tin nhắn Thế Giới...'}
            style={{
              flex: 1,
              padding: '7px 10px',
              borderRadius: 6,
              border: '1px solid #a8702e',
              background: '#140804',
              color: '#fff5d6',
              fontSize: 12,
              outline: 'none',
            }}
          />
          <button className="btn-gold" style={{ padding: '6px 14px', fontSize: 12 }} onClick={handleSend}>
            Gửi
          </button>
        </div>
      </div>
    </div>
  );
};
