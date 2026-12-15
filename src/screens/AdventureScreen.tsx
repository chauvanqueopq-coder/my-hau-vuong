import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { HERO_MAP, getHeroAvatar, rawUrl, spriteUrl } from '../data/gameDb';
import type { BattleUnit } from '../types/game';

type ActTab =
  | 'tournament'
  | 'lantern'
  | 'wilderness'
  | 'sevenDay'
  | 'boss'
  | 'island'
  | 'seclusion'
  | 'peach'
  | 'bowl'
  | 'temple'
  | 'exchange'
  | 'books';

export const AdventureScreen: React.FC = () => {
  const {
    state,
    claimCheckin,
    prayTemple,
    spinJubaopen,
    studyBook,
    claimSevenDay,
    trainSeclusion,
    exploreIsland,
    claimSpendMilestone,
    exchangeEventItem,
    recordTournamentWin,
    contributeLantern,
    claimLanternChest,
    betMinhChu,
    runWilderness,
    buyWildernessShop,
    startBattle,
    showToast,
  } = useGame();

  const [tab, setTab] = useState<ActTab>('tournament');
  const [minhChuSub, setMinhChuSub] = useState<'arena' | 'gods'>('arena');
  const [wildSub, setWildSub] = useState<'quest' | 'shop'>('quest');
  const [lanternSub, setLanternSub] = useState<'build' | 'rank'>('build');
  const [islandTier, setIslandTier] = useState<1 | 2 | 3>(1);
  const [autoGods, setAutoGods] = useState(false);
  const [seclusionUid, setSeclusionUid] = useState<string>(state.heroes[0]?.uid || '');

  const tabs: { id: ActTab; label: string; sprite: string }[] = [
    { id: 'tournament', label: 'Đại Minh Chủ', sprite: 'vn_ic_045.png' },
    { id: 'lantern', label: 'Hoa Đăng', sprite: 'ic_huodong_019.png' },
    { id: 'wilderness', label: 'Dã Ngoại', sprite: 'vn_ic_042.png' },
    { id: 'sevenDay', label: 'Quà 7 Ngày', sprite: 'item005_b.png' },
    { id: 'boss', label: 'Boss Đế', sprite: 'friend007_d.png' },
    { id: 'island', label: 'Long Cung', sprite: 'bg_shenmiao_25.png' },
    { id: 'seclusion', label: 'Hàn Ngọc', sprite: 'item007_b.png' },
    { id: 'peach', label: 'Bàn Đào', sprite: 'bg_tili_04.png' },
    { id: 'bowl', label: 'Tụ Bảo', sprite: 'bg_jubaopen_02.png' },
    { id: 'temple', label: 'Bái Phật', sprite: 'bg_baishenxian_01.png' },
    { id: 'exchange', label: 'Đổi Quà', sprite: 'item001_b.png' },
    { id: 'books', label: 'Thiên Thư', sprite: 'book001_b.png' },
  ];

  const launchWorldBoss = () => {
    if (state.bossAttemptsToday >= 5) {
      showToast('Hôm nay bạn đã khiêu chiến Boss Thế Giới đủ 5 lượt!');
      return;
    }
    const bossHp = 18000 + state.level * 2200;
    const enemies: BattleUnit[] = [
      {
        uid: 'world_boss_vothien',
        side: 'enemy',
        slot: 0,
        name: 'Vô Thiên Tà Đế (Boss)',
        code: 'friend007',
        quality: 5,
        level: state.level + 8,
        maxHp: bossHp,
        hp: bossHp,
        atk: 420 + state.level * 48,
        def: 240 + state.level * 24,
        mag: 520 + state.level * 55,
        magicName: 'Hắc Liên Diệt Thế',
        magicScope: 1,
        magicElement: 3,
        magicPower: 55,
      },
      {
        uid: 'world_boss_guard1',
        side: 'enemy',
        slot: 1,
        name: 'Hắc Bào Hộ Pháp',
        code: 'monster005',
        quality: 4,
        level: state.level + 4,
        maxHp: Math.round(bossHp * 0.45),
        hp: Math.round(bossHp * 0.45),
        atk: 260 + state.level * 30,
        def: 150 + state.level * 15,
        mag: 280 + state.level * 30,
        magicName: 'Ma Khí Xung Thiên',
        magicScope: 0,
        magicElement: 1,
        magicPower: 35,
      },
    ];

    startBattle({
      mode: 'boss',
      title: 'Vô Thiên Tà Đế',
      subtitle: 'Boss Thế Giới Tam Giới',
      bgIndex: 4,
      staminaCost: 0,
      rewards: { coin: 25000, exp: 1200, merit: 260, dollar: 60 },
      enemies,
    });
  };

  const sevenDays = [
    { day: 1, title: 'Ngày 1 • Khởi Hành', reward: '+500 Vàng • +50.000 Bạc • 3 Rương Vàng' },
    { day: 2, title: 'Ngày 2 • Thần Binh', reward: 'Vũ Khí Giáp (+5) • +300 Vàng' },
    { day: 3, title: 'Ngày 3 • Tu Luyện', reward: '+1.000 Công Đức • 5 Bàn Đào Tiên' },
    { day: 4, title: 'Ngày 4 • Bảo Vật', reward: 'Pháp Bảo Giáp (Lv.3) • +400 Vàng' },
    { day: 5, title: 'Ngày 5 • Thần Thú', reward: 'Tọa Kỵ Giáp (Lv.3) • +500 Vàng' },
    { day: 6, title: 'Ngày 6 • Kỳ Thư', reward: 'Thiên Thư Giáp (Lv.3) • +800 Vàng' },
    { day: 7, title: 'Ngày 7 • ĐẠI THÁNH!', reward: 'Thần Tướng Đấu Chiến Thắng Phật • +1.500 Vàng' },
  ];

  const nextBowlCost = 100 + state.jubaopenLevel * 80;
  const nextBookCost = 300 + state.booksUnlocked * 180;

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${rawUrl('ui/shenmiao/disable/bg_shenmiao_05.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {/* Horizontal Scrollable Event Icon Strip (exact match to 00:34-01:06 in video) */}
      <div className="mhv-panel" style={{ padding: '7px 6px' }}>
        <div
          style={{
            display: 'flex',
            gap: 6,
            overflowX: 'auto',
            paddingBottom: 4,
            scrollbarWidth: 'thin',
          }}
        >
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  width: 66,
                  flexShrink: 0,
                  padding: '5px 3px',
                  borderRadius: 9,
                  border: active ? '2px solid #fde047' : '1px solid #784c1b',
                  background: active
                    ? 'linear-gradient(180deg, #b91c1c, #7f1d1d)'
                    : 'rgba(18, 9, 4, 0.82)',
                  color: active ? '#fef08a' : '#e5d0b1',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                  cursor: 'pointer',
                  boxShadow: active ? '0 0 12px rgba(250,204,21,0.55)' : 'none',
                }}
              >
                <img
                  src={spriteUrl(t.sprite)}
                  alt={t.label}
                  style={{ width: 34, height: 34, objectFit: 'contain', borderRadius: 6 }}
                />
                <span style={{ fontSize: 9.5, fontWeight: 800, whiteSpace: 'nowrap' }}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. QUÀ 7 NGÀY OPEN BETA */}
      {tab === 'sevenDay' && (
        <div className="mhv-panel" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="mhv-title" style={{ textAlign: 'center', fontSize: 19 }}>
            QUÀ ĐĂNG NHẬP 7 NGÀY • OPEN BETA
          </div>
          {sevenDays.map((d) => {
            const claimed = state.sevenDayClaimed.includes(d.day);
            return (
              <div
                key={d.day}
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: d.day === 7 ? '1.5px solid #facc15' : '1px solid #6b421c',
                  background: d.day === 7 ? 'rgba(124,45,18,0.85)' : 'rgba(18,9,4,0.82)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  opacity: claimed ? 0.6 : 1,
                }}
              >
                <div>
                  <div style={{ fontWeight: 900, fontSize: 13, color: d.day === 7 ? '#fde047' : '#fef3c7' }}>
                    {d.title}
                  </div>
                  <div style={{ fontSize: 11, color: '#86efac', fontWeight: 700 }}>{d.reward}</div>
                </div>
                <button
                  disabled={claimed}
                  onClick={() => claimSevenDay(d.day)}
                  className={`mhv-btn ${claimed ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
                  style={{ padding: '6px 11px', fontSize: 11.5, flexShrink: 0 }}
                >
                  {claimed ? 'Đã nhận' : 'Nhận'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. SỰ KIỆN ĐẠI MINH CHỦ (TRƯỜNG TÀI TỶ VÕ 00:44 + ĐẠI CHIẾN KIM THẦN 01:02) */}
      {tab === 'tournament' && (() => {
        const champions = [
          { rank: 1, name: 'Đấu Chiến Thắng Phật', code: 'friend001', power: 198500, lv: state.level + 6 },
          { rank: 2, name: 'Nhị Lang Hiển Thánh', code: 'friend003', power: 174200, lv: state.level + 4 },
          { rank: 3, name: 'Bồ Đề Tổ Sư', code: 'friend004', power: 158900, lv: state.level + 2 },
        ];
        const launchMinhChuDuel = (champ: (typeof champions)[number]) => {
          const hpBase = 4800 + champ.lv * 620;
          const enemies: BattleUnit[] = [
            {
              uid: `mc_${champ.rank}_1`,
              side: 'enemy',
              slot: 0,
              name: `${champ.name} (Minh Chủ #${champ.rank})`,
              code: champ.code,
              quality: 5,
              level: champ.lv,
              maxHp: hpBase,
              hp: hpBase,
              atk: 280 + champ.lv * 32,
              def: 160 + champ.lv * 18,
              mag: 310 + champ.lv * 34,
              magicName: 'Đại Minh Chủ Chưởng',
              magicScope: 1,
              magicElement: 1,
              magicPower: 45,
            },
            {
              uid: `mc_${champ.rank}_2`,
              side: 'enemy',
              slot: 1,
              name: 'Kim Giáp Hộ Vệ',
              code: 'friend012',
              quality: 4,
              level: Math.max(1, champ.lv - 2),
              maxHp: Math.round(hpBase * 0.6),
              hp: Math.round(hpBase * 0.6),
              atk: 190 + champ.lv * 20,
              def: 120 + champ.lv * 14,
              mag: 190 + champ.lv * 20,
              magicName: 'Thiên Lôi Trảm',
              magicScope: 0,
              magicElement: 2,
              magicPower: 32,
            },
          ];
          startBattle({
            mode: 'arena',
            title: `Đại Minh Chủ • Khiêu Chiến ${champ.name}`,
            subtitle: 'Trường Tài Tỷ Võ — Tranh Ngôi Minh Chủ Tam Giới',
            bgIndex: 2,
            staminaCost: 0,
            rewards: { coin: 32000, exp: 1400, merit: 320, dollar: 150 },
            enemies,
          });
        };

        const launchTwelveGodsBoss = () => {
          const hp = 24000 + state.level * 2600;
          const enemies: BattleUnit[] = [
            {
              uid: 'mc_god_1',
              side: 'enemy',
              slot: 0,
              name: 'Kim Thân Đại Minh Chủ',
              code: 'friend001',
              quality: 6,
              level: state.level + 9,
              maxHp: hp,
              hp,
              atk: 450 + state.level * 50,
              def: 260 + state.level * 25,
              mag: 520 + state.level * 55,
              magicName: 'Thập Nhị Kim Thần Trận',
              magicScope: 1,
              magicElement: 1,
              magicPower: 58,
            },
            {
              uid: 'mc_god_2',
              side: 'enemy',
              slot: 1,
              name: 'Hộ Pháp Kim Cương',
              code: 'friend053',
              quality: 5,
              level: state.level + 5,
              maxHp: Math.round(hp * 0.45),
              hp: Math.round(hp * 0.45),
              atk: 300 + state.level * 30,
              def: 180 + state.level * 18,
              mag: 300 + state.level * 30,
              magicName: 'Kim Quang Phổ Chiếu',
              magicScope: 0,
              magicElement: 2,
              magicPower: 40,
            },
          ];
          startBattle({
            mode: 'boss',
            title: 'Đại Chiến Đại Minh Chủ',
            subtitle: 'Sự Kiện Toàn Server • Vòng Nhận Thưởng',
            bgIndex: 1,
            staminaCost: 0,
            rewards: { coin: 40000, exp: 1800, merit: 420, dollar: 120 },
            enemies,
          });
        };

        return (
          <div
            className="mhv-panel"
            style={{
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              backgroundImage: `linear-gradient(180deg, rgba(28,10,4,0.72), rgba(16,6,3,0.95)), url(${spriteUrl('bg_lundao_05.png')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div className="mhv-title" style={{ fontSize: 20, color: '#fde047' }}>
                🏆 SỰ KIỆN ĐẠI MINH CHỦ
              </div>
              <div style={{ fontSize: 11.5, color: '#fed7aa', marginTop: 2 }}>
                Mùa giải đang mở • Đóng sau: <b style={{ color: '#4ade80' }}>04:12:00</b>
              </div>
            </div>

            {/* 2 sub-tabs matching 00:44 (Trường Tài Tỷ Võ) & 01:02 (Đại Chiến Minh Chủ) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button
                onClick={() => setMinhChuSub('arena')}
                className={`mhv-btn ${minhChuSub === 'arena' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ padding: '7px 6px', fontSize: 12 }}
              >
                Trường Tài Tỷ Võ
              </button>
              <button
                onClick={() => setMinhChuSub('gods')}
                className={`mhv-btn ${minhChuSub === 'gods' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ padding: '7px 6px', fontSize: 12 }}
              >
                Đại Chiến Minh Chủ
              </button>
            </div>

            {minhChuSub === 'arena' ? (
              <>
                <div
                  style={{
                    background: 'rgba(15,7,3,0.84)',
                    border: '1.5px solid #d97706',
                    borderRadius: 10,
                    padding: '9px 10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12,
                  }}
                >
                  <div>
                    <div style={{ color: '#fde68a', fontWeight: 800 }}>
                      Danh hiệu:{' '}
                      <span style={{ color: '#4ade80' }}>
                        {state.tournamentWins >= 6
                          ? 'Đại Minh Chủ Tam Giới'
                          : state.tournamentWins >= 3
                          ? 'Tam Giới Minh Chủ'
                          : 'Tân Thủ Thượng Đài'}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#f3d098', marginTop: 2 }}>
                      Đã thắng: <b style={{ color: '#fde047' }}>{state.tournamentWins} trận</b> (Mỗi 3 trận +500 Vàng)
                    </div>
                  </div>
                  <button
                    onClick={recordTournamentWin}
                    className="mhv-btn mhv-btn-gold"
                    style={{ padding: '6px 10px', fontSize: 11.5 }}
                  >
                    Thượng Đài Nhanh
                  </button>
                </div>

                {/* Top 3 Minh Chủ Bảng — Khiêu Chiến thật hoặc Đặt Cược */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {champions.map((c) => (
                    <div
                      key={c.rank}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 9,
                        padding: '8px 9px',
                        borderRadius: 9,
                        background: 'rgba(32,14,6,0.9)',
                        border: c.rank === 1 ? '1.5px solid #facc15' : '1px solid #854d0e',
                      }}
                    >
                      <img
                        src={getHeroAvatar(c.code)}
                        alt={c.name}
                        style={{ width: 46, height: 46, borderRadius: '50%', border: '2px solid #facc15', objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 900, fontSize: 13, color: '#fde047' }}>
                          Top {c.rank} • {c.name}
                        </div>
                        <div style={{ fontSize: 11, color: '#fed7aa' }}>
                          Tiên Lực: {c.power.toLocaleString()} • Cấp {c.lv}
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <button
                          onClick={() => launchMinhChuDuel(c)}
                          className="mhv-btn"
                          style={{ padding: '4px 9px', fontSize: 11 }}
                        >
                          Thượng Đài
                        </button>
                        <button
                          disabled={state.minhChuBetUsedToday}
                          onClick={() => betMinhChu(c.name)}
                          className={`mhv-btn ${state.minhChuBetUsedToday ? 'mhv-btn-dark' : 'mhv-btn-emerald'}`}
                          style={{ padding: '3px 8px', fontSize: 10.5 }}
                        >
                          {state.minhChuBetUsedToday ? 'Đã Cược' : 'Đặt Cược'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    borderRadius: 10,
                    padding: 12,
                    background: 'radial-gradient(circle at top, rgba(180,83,9,0.55), rgba(20,8,4,0.95))',
                    border: '2px solid #facc15',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 900, color: '#fde047' }}>
                    ĐẠI CHIẾN THẬP NHỊ KIM THẦN • TOÀN SERVER
                  </div>
                  <div style={{ fontSize: 11.5, color: '#fef3c7', marginTop: 4 }}>
                    Hợp lực đánh bại Kim Thân Đại Minh Chủ — Sát thương càng cao, thưởng Vàng & Công Đức càng lớn!
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      gap: 10,
                      margin: '10px 0',
                    }}
                  >
                    <img
                      src={getHeroAvatar('friend001')}
                      alt="Đại Minh Chủ"
                      style={{ width: 68, height: 68, borderRadius: '50%', border: '3px solid #facc15', boxShadow: '0 0 18px #f59e0b' }}
                    />
                    <div style={{ textAlign: 'left', fontSize: 11.5, color: '#fde68a' }}>
                      <div>Sát thương của bạn: <b style={{ color: '#4ade80' }}>{state.bossDamage.toLocaleString()}</b></div>
                      <div>Top 1 Server: <b>Đấu Chiến (185.400)</b></div>
                      <div>Thưởng mốc: <b style={{ color: '#fde047' }}>+120 Vàng • +420 Công Đức</b></div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => {
                        setAutoGods((v) => !v);
                        showToast(!autoGods ? 'Đã bật Tự Động Khiêu Chiến Đại Minh Chủ!' : 'Đã tắt Tự Động.');
                      }}
                      className={`mhv-btn ${autoGods ? 'mhv-btn-emerald' : 'mhv-btn-dark'}`}
                      style={{ flex: 1, padding: '9px 6px', fontSize: 12 }}
                    >
                      {autoGods ? '✓ Tự Động: BẬT' : 'Tự Động: TẮT'}
                    </button>
                    <button
                      onClick={launchTwelveGodsBoss}
                      className="mhv-btn mhv-btn-gold"
                      style={{ flex: 1.5, padding: '9px 6px', fontSize: 13 }}
                    >
                      ⚔️ Khiêu Chiến Ngay
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        );
      })()}

      {/* 2B. HOA ĐĂNG THIÊN GIỚI (00:40 trong video — Xây Dựng + Bảng Xếp Hạng động) */}
      {tab === 'lantern' && (() => {
        const board = [
          { name: 'Thiên Đình Đế Tộc', pts: 580, reward: 'Top 1: +800 Vàng' },
          { name: 'Linh Sơn Phật Môn', pts: 340, reward: 'Top 2: +500 Vàng' },
          { name: `${state.name} (Bạn)`, pts: state.lanternPoints, reward: 'Thưởng theo Top', isMe: true },
          { name: 'Hỏa Diệm Yêu Tộc', pts: 190, reward: 'Top 4: +200 Vàng' },
        ].sort((a, b) => b.pts - a.pts);

        return (
          <div
            className="mhv-panel"
            style={{
              padding: 13,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              backgroundImage: `linear-gradient(180deg, rgba(64,12,18,0.82), rgba(24,6,8,0.95)), url(${spriteUrl('bg_baishenxian_02.png')})`,
              backgroundSize: 'cover',
            }}
          >
            <div className="mhv-title" style={{ textAlign: 'center', fontSize: 19, color: '#fde047' }}>
              🏮 HOA ĐĂNG THIÊN GIỚI
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button
                onClick={() => setLanternSub('build')}
                className={`mhv-btn ${lanternSub === 'build' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ padding: '6px', fontSize: 12 }}
              >
                Xây Dựng & Rương
              </button>
              <button
                onClick={() => setLanternSub('rank')}
                className={`mhv-btn ${lanternSub === 'rank' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ padding: '6px', fontSize: 12 }}
              >
                Xếp Hạng Hoa Đăng
              </button>
            </div>

            {lanternSub === 'build' ? (
              <>
                <div style={{ fontSize: 12, color: '#fed7aa', textAlign: 'center' }}>
                  Tích điểm Hoa Đăng mở 3 mốc rương bảo vật & tranh Top Server! Hiện có:{' '}
                  <b style={{ color: '#4ade80' }}>{state.lanternPoints} điểm</b>
                </div>

                <div style={{ height: 10, background: '#1c0b05', borderRadius: 6, overflow: 'hidden', border: '1px solid #b45309' }}>
                  <div
                    style={{
                      width: `${Math.min(100, Math.round((state.lanternPoints / 600) * 100))}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #f97316, #fde047)',
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
                  {[
                    { m: 100, rw: '+200 Vàng' },
                    { m: 300, rw: '+450 Vàng' },
                    { m: 600, rw: '+900 Vàng' },
                  ].map((ch) => {
                    const claimed = state.lanternClaimed.includes(ch.m);
                    const ready = state.lanternPoints >= ch.m && !claimed;
                    return (
                      <button
                        key={ch.m}
                        onClick={() => claimLanternChest(ch.m)}
                        disabled={claimed}
                        className={`mhv-btn ${claimed ? 'mhv-btn-dark' : ready ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                        style={{ padding: '8px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}
                      >
                        <img src={spriteUrl('item001_b.png')} alt="" style={{ width: 32, height: 32 }} />
                        <span style={{ fontSize: 11, fontWeight: 800 }}>Mốc {ch.m}đ</span>
                        <span style={{ fontSize: 10, color: claimed ? '#9ca3af' : '#fef08a' }}>
                          {claimed ? 'Đã nhận' : ch.rw}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button onClick={() => contributeLantern('silver')} className="mhv-btn mhv-btn-gold" style={{ padding: 10, fontSize: 12 }}>
                    Xây Dựng (10k Bạc)
                  </button>
                  <button onClick={() => contributeLantern('gold')} className="mhv-btn" style={{ padding: 10, fontSize: 12 }}>
                    Đại Hoa Đăng (60 Vàng)
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {board.map((row, idx) => (
                  <div
                    key={row.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: row.isMe ? 'rgba(180,83,9,0.45)' : 'rgba(20,8,4,0.85)',
                      border: row.isMe ? '1.5px solid #fde047' : '1px solid #78350f',
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <b style={{ color: '#fde047' }}>#{idx + 1}</b>{' '}
                      <span style={{ color: row.isMe ? '#86efac' : '#fef3c7', fontWeight: 800 }}>{row.name}</span>
                      <div style={{ fontSize: 10.5, color: '#fed7aa' }}>{row.reward}</div>
                    </div>
                    <b style={{ color: '#fbbf24' }}>{row.pts} điểm</b>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* 2C. HÀNH TẨU DÃ NGOẠI (01:07-01:10 — Đánh trận thật 3 bản đồ + Cửa Hàng Điểm Dã Ngoại) */}
      {tab === 'wilderness' && (() => {
        const maps = [
          {
            tier: 1 as const,
            title: 'Hoa Quả Sơn • Yêu Tướng Phục Kích',
            bossName: 'Hắc Hùng Tinh',
            bossCode: 'monster005',
            lv: state.level + 2,
            pts: 120,
            coin: 22000,
            gold: 40,
            reward: '+120 Điểm • +22k Bạc • +40 Vàng • 1 Rương',
          },
          {
            tier: 2 as const,
            title: 'Hỏa Diệm Sơn • Quỷ Hỏa Trấn Ải',
            bossName: 'Hồng Hài Nhi',
            bossCode: 'friend007',
            lv: state.level + 5,
            pts: 240,
            coin: 38000,
            gold: 75,
            reward: '+240 Điểm • +38k Bạc • +75 Vàng • 1 Rương',
          },
          {
            tier: 3 as const,
            title: 'Lăng Tiêu Bảo Điện • Thiên Binh Tuần Tra',
            bossName: 'Cự Linh Thần',
            bossCode: 'friend012',
            lv: state.level + 8,
            pts: 420,
            coin: 62000,
            gold: 130,
            reward: '+420 Điểm • +62k Bạc • +130 Vàng • 2 Rương',
          },
        ];

        const launchWildBattle = (m: (typeof maps)[number]) => {
          if (state.wildernessRunsToday >= 3) {
            showToast('Hôm nay đã hết 3/3 lượt Hành Tẩu Dã Ngoại!');
            return;
          }
          runWilderness(m.tier);
          const hp = 3600 + m.lv * 520;
          const enemies: BattleUnit[] = [
            {
              uid: `wild_${m.tier}_1`,
              side: 'enemy',
              slot: 0,
              name: `${m.bossName} (Thủ Lĩnh)`,
              code: m.bossCode,
              quality: m.tier + 2,
              level: m.lv,
              maxHp: hp,
              hp,
              atk: 220 + m.lv * 28,
              def: 130 + m.lv * 16,
              mag: 240 + m.lv * 28,
              magicName: m.tier === 3 ? 'Thiên Phủ Trọng Kích' : m.tier === 2 ? 'Tam Muội Chân Hỏa' : 'Hắc Phong Trảo',
              magicScope: m.tier >= 2 ? 1 : 0,
              magicElement: m.tier,
              magicPower: 35 + m.tier * 8,
            },
            {
              uid: `wild_${m.tier}_2`,
              side: 'enemy',
              slot: 1,
              name: 'Hộ Vệ Dã Ngoại',
              code: 'monster001',
              quality: 3,
              level: Math.max(1, m.lv - 2),
              maxHp: Math.round(hp * 0.55),
              hp: Math.round(hp * 0.55),
              atk: 150 + m.lv * 18,
              def: 95 + m.lv * 12,
              mag: 140 + m.lv * 16,
              magicName: 'Cuồng Phong Trảm',
              magicScope: 0,
              magicElement: 1,
              magicPower: 25,
            },
          ];
          startBattle({
            mode: 'campaign',
            title: m.title,
            subtitle: `Hành Tẩu Dã Ngoại • Thưởng thêm +${m.coin.toLocaleString()} Bạc`,
            bgIndex: m.tier + 2,
            staminaCost: 0,
            rewards: { coin: m.coin, exp: 900 + m.tier * 400, merit: 140 * m.tier, dollar: m.gold },
            enemies,
          });
        };

        return (
          <div className="mhv-panel" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div className="mhv-title" style={{ textAlign: 'center', fontSize: 19, color: '#fde047' }}>
              🗺️ HÀNH TẨU DÃ NGOẠI • TẦM BẢO
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: 12, fontWeight: 800, color: '#fde68a' }}>
              <span>Số lượt còn: <b style={{ color: '#4ade80' }}>{Math.max(0, 3 - state.wildernessRunsToday)}/3</b></span>
              <span>Điểm Dã Ngoại: <b style={{ color: '#facc15' }}>{state.wildernessPoints}</b></span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button
                onClick={() => setWildSub('quest')}
                className={`mhv-btn ${wildSub === 'quest' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ padding: '6px', fontSize: 12 }}
              >
                Nhiệm Vụ Hành Tẩu
              </button>
              <button
                onClick={() => setWildSub('shop')}
                className={`mhv-btn ${wildSub === 'shop' ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                style={{ padding: '6px', fontSize: 12 }}
              >
                Đổi Quà ({state.wildernessPoints}đ)
              </button>
            </div>

            {wildSub === 'quest' ? (
              maps.map((m) => (
                <div
                  key={m.tier}
                  style={{
                    padding: '9px 10px',
                    borderRadius: 10,
                    background: 'linear-gradient(90deg, rgba(127,29,29,0.92), rgba(69,10,10,0.95))',
                    border: '1.5px solid #f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                  }}
                >
                  <img
                    src={getHeroAvatar(m.bossCode)}
                    alt={m.bossName}
                    style={{ width: 46, height: 46, borderRadius: 10, border: '2px solid #facc15', objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 900, fontSize: 12.5, color: '#fef08a' }}>{m.title}</div>
                    <div style={{ fontSize: 10.5, color: '#fde68a' }}>Thủ lĩnh: {m.bossName} (Lv.{m.lv})</div>
                    <div style={{ fontSize: 10.5, color: '#86efac', marginTop: 2 }}>{m.reward}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <button
                      disabled={state.wildernessRunsToday >= 3}
                      onClick={() => launchWildBattle(m)}
                      className={`mhv-btn ${state.wildernessRunsToday >= 3 ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
                      style={{ padding: '5px 9px', fontSize: 11 }}
                    >
                      ⚔️ Chiến
                    </button>
                    <button
                      disabled={state.wildernessRunsToday >= 3}
                      onClick={() => runWilderness(m.tier)}
                      className="mhv-btn mhv-btn-dark"
                      style={{ padding: '3px 8px', fontSize: 10 }}
                    >
                      Quét Nhanh
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {[
                  { id: 'chest' as const, name: '3 Rương Vàng + 30k Bạc', cost: 150, icon: 'item001_b.png' },
                  { id: 'scroll' as const, name: '3 Truyền Công Đan + 300 Công Đức', cost: 220, icon: 'item007_b.png' },
                  { id: 'book' as const, name: 'Thiên Thư Phẩm Cao (Ngẫu nhiên)', cost: 350, icon: 'book001_b.png' },
                  { id: 'magic' as const, name: 'Pháp Bảo 4-5★ (Ngẫu nhiên)', cost: 400, icon: 'magic001_b.png' },
                  { id: 'hero5' as const, name: 'Thần Tướng 5★ (Ngẫu nhiên)', cost: 650, icon: 'item005_b.png' },
                ].map((it) => (
                  <div
                    key={it.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'rgba(20,9,4,0.88)',
                      border: '1px solid #b45309',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <img src={spriteUrl(it.icon)} alt="" style={{ width: 34, height: 34, objectFit: 'contain' }} />
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 800, color: '#fef08a' }}>{it.name}</div>
                        <div style={{ fontSize: 11, color: '#facc15' }}>Giá: {it.cost} Điểm Dã Ngoại</div>
                      </div>
                    </div>
                    <button
                      disabled={state.wildernessPoints < it.cost}
                      onClick={() => buyWildernessShop(it.id)}
                      className={`mhv-btn ${state.wildernessPoints < it.cost ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
                      style={{ padding: '6px 10px', fontSize: 11.5 }}
                    >
                      Đổi
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* 3. BOSS THẾ GIỚI */}
      {tab === 'boss' && (
        <div className="mhv-panel" style={{ padding: 14, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="mhv-title" style={{ fontSize: 20 }}>BOSS THẾ GIỚI: VÔ THIÊN TÀ ĐẾ</div>
          <img
            src={spriteUrl('friend007_d.png')}
            alt="Vô Thiên Tà Đế"
            className="anim-float"
            style={{ width: 108, height: 108, margin: '2px auto', borderRadius: 14, border: '2.5px solid #facc15' }}
          />
          <div style={{ fontSize: 12.5, color: '#fef3c7', lineHeight: 1.5 }}>
            Hợp sức toàn Tam Giới đánh bại Vô Thiên Tà Đế! Nhận ngay <strong>+25.000 Bạc, +260 Công Đức, +60 Vàng</strong> mỗi lượt!
          </div>
          <div
            style={{
              background: 'rgba(15, 7, 3, 0.8)',
              border: '1px solid #926227',
              borderRadius: 8,
              padding: 9,
              fontSize: 12.5,
              fontWeight: 800,
              display: 'flex',
              justifyContent: 'space-around',
            }}
          >
            <span style={{ color: '#fca5a5' }}>Tổng ST: {state.bossDamage.toLocaleString()}</span>
            <span style={{ color: '#fde047' }}>Lượt: {state.bossAttemptsToday}/5</span>
          </div>
          <button onClick={launchWorldBoss} className="mhv-btn mhv-btn-gold" style={{ width: '100%', padding: 12, fontSize: 15 }}>
            Khiêu Chiến Boss Thế Giới
          </button>
        </div>
      )}

      {/* 4. LONG CUNG TẦM BẢO / ĐẢO ĐÀO HOA (00:49 trong video — 3 Đảo + Khai Thác & Cướp Tàu PvP thật) */}
      {tab === 'island' && (() => {
        const islands = [
          { tier: 1 as const, name: 'Đảo San Hô', mult: 'x1.0', boss: 'Tôm Tướng Tuần Hải', code: 'monster002' },
          { tier: 2 as const, name: 'Long Cung Ngoại Vi', mult: 'x1.5', boss: 'Quy Thừa Tướng', code: 'monster004' },
          { tier: 3 as const, name: 'Long Vương Bảo Khố', mult: 'x2.2', boss: 'Đông Hải Long Vương', code: 'friend005' },
        ];
        const curIsland = islands.find((i) => i.tier === islandTier) || islands[0];

        const launchIslandRaid = () => {
          if (state.islandExploresToday >= 5) {
            showToast('Đã hết 5 lượt Long Cung Tầm Bảo hôm nay!');
            return;
          }
          exploreIsland('raid', islandTier);
          const lv = state.level + islandTier * 3;
          const hp = 4200 + lv * 550;
          const enemies: BattleUnit[] = [
            {
              uid: `isl_${islandTier}_1`,
              side: 'enemy',
              slot: 0,
              name: `${curIsland.boss} (Thuyền Báu)`,
              code: curIsland.code,
              quality: islandTier + 2,
              level: lv,
              maxHp: hp,
              hp,
              atk: 230 + lv * 26,
              def: 145 + lv * 17,
              mag: 260 + lv * 28,
              magicName: 'Thủy Long Cuồng Nộ',
              magicScope: 1,
              magicElement: 2,
              magicPower: 38 + islandTier * 7,
            },
          ];
          startBattle({
            mode: 'duobao',
            title: `Cướp Tàu • ${curIsland.name}`,
            subtitle: `Đoạt kho báu hệ số ${curIsland.mult}`,
            bgIndex: 0,
            staminaCost: 0,
            rewards: { coin: 28000 * islandTier, exp: 1100, merit: 240 * islandTier, dollar: 45 * islandTier },
            enemies,
          });
        };

        return (
          <div
            className="mhv-panel"
            style={{
              padding: 13,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
              backgroundImage: `linear-gradient(180deg, rgba(10,32,38,0.75), rgba(10,24,30,0.95)), url(${spriteUrl('bg_longgong_03.png')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="mhv-title" style={{ fontSize: 19 }}>⚓ LONG CUNG TẦM BẢO (ĐẢO ĐÀO HOA)</div>
            <div style={{ fontSize: 12, color: '#7dd3fc', fontWeight: 800 }}>
              Lượt còn hôm nay: {Math.max(0, 5 - state.islandExploresToday)}/5 • Chọn đảo để Khai Thác hoặc Cướp Tàu!
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {islands.map((isl) => (
                <button
                  key={isl.tier}
                  onClick={() => setIslandTier(isl.tier)}
                  style={{
                    padding: '7px 4px',
                    borderRadius: 9,
                    border: islandTier === isl.tier ? '2px solid #38bdf8' : '1px solid #334155',
                    background: islandTier === isl.tier ? 'rgba(14,165,233,0.3)' : 'rgba(15,23,42,0.82)',
                    color: '#e0f2fe',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 900, color: '#fde047' }}>{isl.name}</div>
                  <div style={{ fontSize: 10, color: '#86efac', fontWeight: 800 }}>Thưởng {isl.mult}</div>
                </button>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: 9,
                borderRadius: 9,
                background: 'rgba(6,24,34,0.88)',
                border: '1px solid #0284c7',
                textAlign: 'left',
              }}
            >
              <img src={getHeroAvatar(curIsland.code)} alt={curIsland.boss} style={{ width: 48, height: 48, borderRadius: 10, border: '2px solid #38bdf8' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 900, color: '#fef08a' }}>{curIsland.name} ({curIsland.mult})</div>
                <div style={{ fontSize: 11, color: '#bae6fd' }}>Trấn thủ: {curIsland.boss}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                disabled={state.islandExploresToday >= 5}
                onClick={() => exploreIsland('mine', islandTier)}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: 10, fontSize: 12 }}
              >
                ⛏️ Khai Thác ({curIsland.mult})
              </button>
              <button
                disabled={state.islandExploresToday >= 5}
                onClick={launchIslandRaid}
                className="mhv-btn"
                style={{ padding: 10, fontSize: 12 }}
              >
                ⚔️ Cướp Tàu (Đánh Thật)
              </button>
            </div>
          </div>
        );
      })()}

      {/* 5. GIƯỜNG HÀN NGỌC / BẾ QUAN TU LUYỆN (00:46-00:48 — Đủ 3 nút Trùng Tụ / Luyện Dương / Truyền Công) */}
      {tab === 'seclusion' && (() => {
        const activeUid = seclusionUid || state.heroes[0]?.uid;
        const activeHero = state.heroes.find((h) => h.uid === activeUid) || state.heroes[0];
        const activeDef = activeHero ? HERO_MAP.get(activeHero.heroId) : undefined;
        return (
          <div
            className="mhv-panel"
            style={{
              padding: 13,
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
              backgroundImage: `linear-gradient(180deg, rgba(8,28,42,0.82), rgba(6,16,26,0.96)), url(${spriteUrl('bg_longgong_03.png')})`,
              backgroundSize: 'cover',
            }}
          >
            <div className="mhv-title" style={{ textAlign: 'center', fontSize: 19, color: '#7dd3fc' }}>
              ❄️ GIƯỜNG HÀN NGỌC • BẾ QUAN
            </div>

            {activeHero && activeDef && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: 9,
                  borderRadius: 10,
                  background: 'rgba(12,38,56,0.85)',
                  border: '1.5px solid #38bdf8',
                }}
              >
                <img
                  src={getHeroAvatar(activeDef.code)}
                  alt={activeDef.name}
                  style={{ width: 56, height: 56, borderRadius: '50%', border: '2px solid #7dd3fc', objectFit: 'cover' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 900, fontSize: 14, color: '#fef08a' }}>
                    {activeDef.quality === 6 ? state.name : activeDef.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#bae6fd', marginTop: 2 }}>
                    Cấp <b>{activeHero.level}</b> • Tiến hóa <b>+{activeHero.evolve}</b> • Kim Thân <b>{activeHero.jinshenLv || 0}</b> • Mật Pháp <b>{activeHero.mifaLv || 0}</b>
                  </div>
                  <div style={{ fontSize: 10.5, color: '#86efac', marginTop: 2 }}>
                    Tổng lượt bế quan: {state.seclusionCount} lần
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
              {state.heroes.map((h) => {
                const d = HERO_MAP.get(h.heroId);
                if (!d) return null;
                const sel = activeHero?.uid === h.uid;
                return (
                  <button
                    key={h.uid}
                    onClick={() => setSeclusionUid(h.uid)}
                    style={{
                      width: 60,
                      flexShrink: 0,
                      padding: 4,
                      borderRadius: 9,
                      border: sel ? '2px solid #38bdf8' : '1px solid #475569',
                      background: sel ? 'rgba(14,165,233,0.35)' : 'rgba(15,23,42,0.82)',
                      cursor: 'pointer',
                    }}
                  >
                    <img src={getHeroAvatar(d.code)} alt={d.name} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} />
                    <div style={{ fontSize: 9.5, color: '#fef08a', fontWeight: 800 }}>Lv.{h.level}</div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              <button
                onClick={() => activeHero && trainSeclusion(activeHero.uid, 'trungtu')}
                className="mhv-btn mhv-btn-blue"
                style={{ padding: '8px 4px', fontSize: 11, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}
              >
                <b>Trùng Tụ</b>
                <span style={{ fontSize: 9.5, color: '#e0f2fe' }}>20k Bạc • +1 Cấp</span>
              </button>
              <button
                onClick={() => activeHero && trainSeclusion(activeHero.uid, 'luyenduong')}
                className="mhv-btn mhv-btn-emerald"
                style={{ padding: '8px 4px', fontSize: 11, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}
              >
                <b>Luyện Dương</b>
                <span style={{ fontSize: 9.5, color: '#dcfce7' }}>220 CĐ • +KT/MP</span>
              </button>
              <button
                onClick={() => activeHero && trainSeclusion(activeHero.uid, 'truyencong')}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: '8px 4px', fontSize: 11, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}
              >
                <b>Truyền Công</b>
                <span style={{ fontSize: 9.5, color: '#fef08a' }}>80 Vàng • Đột Phá</span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* 6. TIỆC BÀN ĐÀO */}
      {tab === 'peach' && (
        <div
          className="mhv-panel"
          style={{
            padding: 16,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            backgroundImage: `linear-gradient(180deg, rgba(20,10,5,0.68), rgba(20,10,5,0.88)), url(${spriteUrl('bg_tili_01.png')})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="mhv-title" style={{ fontSize: 21 }}>TIỆC BÀN ĐÀO DAO TRÌ</div>
          <img
            src={spriteUrl('bg_tili_04.png')}
            alt="Vương Mẫu Bàn Đào"
            className="anim-float"
            style={{ width: 120, height: 120, margin: '0 auto', objectFit: 'contain' }}
          />
          <p style={{ fontSize: 13, color: '#fef3c7', lineHeight: 1.5 }}>
            Ăn đào tiên Dao Trì nhận ngay <strong>+15 Thể Lực, +20.000 Bạc và +300 Vàng</strong> mỗi ngày.
          </p>
          <button
            onClick={claimCheckin}
            disabled={state.checkedInToday}
            className="mhv-btn mhv-btn-emerald"
            style={{ width: '100%', padding: 13, fontSize: 15 }}
          >
            {state.checkedInToday ? 'Đã Thưởng Thức Bàn Đào Hôm Nay' : 'Ăn Bàn Đào Ngay'}
          </button>
        </div>
      )}

      {/* 7. TỤ BẢO BỒN */}
      {tab === 'bowl' && (
        <div className="mhv-panel" style={{ padding: 16, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="mhv-title" style={{ fontSize: 21 }}>TỤ BẢO BỒN THẦN TÀI</div>
          <img
            src={spriteUrl('bg_jubaopen_02.png')}
            alt="Tụ Bảo Bồn"
            className="anim-float"
            style={{ width: 128, height: 112, margin: '0 auto', objectFit: 'contain' }}
          />
          <div style={{ fontSize: 13, color: '#fde68a', fontWeight: 800 }}>Tầng hiện tại: Cấp {state.jubaopenLevel}</div>
          <p style={{ fontSize: 12.5, color: '#fef3c7', lineHeight: 1.5 }}>
            Dâng <strong>{nextBowlCost} Vàng</strong> vào Tụ Bảo Bồn — chắc chắn sinh lời <strong>125%–170% Vàng</strong> cùng hàng vạn Bạc!
          </p>
          <button onClick={spinJubaopen} className="mhv-btn mhv-btn-gold" style={{ width: '100%', padding: 13, fontSize: 15 }}>
            Khai Mở Tụ Bảo Bồn ({nextBowlCost} Vàng)
          </button>
        </div>
      )}

      {/* 8. THẦN MIẾU BÁI PHẬT */}
      {tab === 'temple' && (
        <div
          className="mhv-panel"
          style={{
            padding: 16,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            backgroundImage: `linear-gradient(180deg, rgba(16,8,3,0.6), rgba(16,8,3,0.9)), url(${spriteUrl('bg_baishenxian_02.png')})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="mhv-title" style={{ fontSize: 20 }}>THẦN MIẾU • BÁI PHẬT TỔ</div>
          <img
            src={spriteUrl('bg_baishenxian_01.png')}
            alt="Phật Tổ"
            className="anim-float"
            style={{ width: 106, height: 126, margin: '0 auto', objectFit: 'contain' }}
          />
          <div style={{ fontSize: 12.5, color: '#fde68a' }}>
            Thần Miếu <strong>Lv.{state.templeLevel}</strong> • Tín đồ: <strong>{state.believers.toLocaleString()}</strong>
          </div>
          <button
            onClick={prayTemple}
            disabled={state.prayedToday >= 3}
            style={{
              background: 'none',
              border: 'none',
              cursor: state.prayedToday >= 3 ? 'not-allowed' : 'pointer',
              margin: '4px auto 0',
              opacity: state.prayedToday >= 3 ? 0.5 : 1,
            }}
          >
            <img src={spriteUrl('bt_baishenxian_normal01.png')} alt="Thăm Bái" style={{ height: 76, width: 'auto', display: 'block' }} />
          </button>
          <div style={{ fontSize: 11.5, color: '#fde68a', fontWeight: 700 }}>Lượt hôm nay: {state.prayedToday}/3</div>
        </div>
      )}

      {/* 9. ĐỔI QUÀ SỰ KIỆN & TÍCH TIÊU KNB */}
      {tab === 'exchange' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="mhv-panel" style={{ padding: 11 }}>
            <div className="mhv-title" style={{ fontSize: 17, marginBottom: 8 }}>ĐỔI QUÀ SỰ KIỆN HẠN GIỜ</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {[
                { id: 'silver_to_merit', name: 'Đổi 500 Công Đức', cost: '20.000 Bạc' },
                { id: 'gold_to_scroll', name: '3 Truyền Công Đan + 3 Rương Vàng', cost: '120 Vàng' },
                { id: 'merit_to_god', name: 'Triệu Hồi 1 Thần Tướng Ngẫu Nhiên', cost: '1.500 Công Đức' },
              ].map((ex) => {
                const used = state.eventExchanges[ex.id] || 0;
                return (
                  <div
                    key={ex.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid #784c1b',
                      background: 'rgba(18,9,4,0.85)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 12.5, color: '#fef08a' }}>{ex.name}</div>
                      <div style={{ fontSize: 11, color: '#d6b88d' }}>
                        Giá: {ex.cost} • Đã đổi: {used}/5
                      </div>
                    </div>
                    <button onClick={() => exchangeEventItem(ex.id)} className="mhv-btn mhv-btn-gold" style={{ padding: '6px 11px', fontSize: 11.5 }}>
                      Đổi
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mhv-panel" style={{ padding: 11 }}>
            <div className="mhv-title" style={{ fontSize: 16, marginBottom: 6 }}>
              TÍCH TIÊU KNB (Đã tiêu: {state.spentGoldTotal.toLocaleString()} Vàng)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {[200, 800, 2000].map((m) => {
                const claimed = state.claimedSpendMilestones.includes(m);
                const ok = state.spentGoldTotal >= m;
                return (
                  <button
                    key={m}
                    disabled={claimed || !ok}
                    onClick={() => claimSpendMilestone(m)}
                    className={`mhv-btn ${claimed ? 'mhv-btn-dark' : ok ? 'mhv-btn-emerald' : 'mhv-btn-dark'}`}
                    style={{ flexDirection: 'column', padding: '8px 4px', fontSize: 11 }}
                  >
                    <span>Mốc {m}</span>
                    <span style={{ fontSize: 9.5 }}>{claimed ? 'Đã nhận' : ok ? 'Nhận quà!' : 'Chưa đủ'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 10. THIÊN THƯ CÁC */}
      {tab === 'books' && (
        <div className="mhv-panel" style={{ padding: 16, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="mhv-title" style={{ fontSize: 21 }}>TÀNG KINH CÁC • THIÊN THƯ</div>
          <img src={spriteUrl('book001_b.png')} alt="Thiên Thư" style={{ width: 84, height: 84, margin: '0 auto' }} />
          <div style={{ fontSize: 13, color: '#fde68a', fontWeight: 800 }}>
            Đang sở hữu: {state.books.length} cuốn Thiên Thư
          </div>
          <p style={{ fontSize: 12.5, color: '#fef3c7', lineHeight: 1.5 }}>
            Dùng Công Đức thỉnh 1 cuốn Thiên Thư ngẫu nhiên trong 40 cuốn gốc để lắp vào ô Thiên Thư trong Tiên Trận!
          </p>
          <button onClick={studyBook} className="mhv-btn mhv-btn-gold" style={{ width: '100%', padding: 12, fontSize: 14.5 }}>
            Thỉnh Thiên Thư ({nextBookCost} Công Đức)
          </button>
        </div>
      )}
    </div>
  );
};
