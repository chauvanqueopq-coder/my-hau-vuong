import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { HERO_MAP, getHeroAvatar, getHeroFullBody, rawUrl, spriteUrl } from '../data/gameDb';
import { buildScaledEventSquad } from '../engine/combat';
import { SpriteFxPlayer } from '../components/SpriteFxPlayer';
import type { BattleUnit } from '../types/game';

type ActTab =
  | 'tournament'
  | 'checkin30'
  | 'firstpay'
  | 'lantern'
  | 'wilderness'
  | 'shennong'
  | 'wanshen'
  | 'qiyun'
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
    grantEventReward,
    showToast,
  } = useGame();

  const todayKey = new Date().toISOString().slice(0, 10);
  const savedEv = (() => {
    try {
      const raw = JSON.parse(localStorage.getItem('mhv_events_v1') || '{}');
      if (raw.dailyDate !== todayKey) {
        return {
          ...raw,
          dailyDate: todayKey,
          qiyunUsedToday: false,
          hongbaoGrabbed: false,
          monthlyClaimed: false,
          wanshenRuns: 0,
          minhChuRuns: 0,
          peachRuns: 0,
        };
      }
      return raw;
    } catch {
      return {};
    }
  })();

  const [tab, setTab] = useState<ActTab>('tournament');
  const [minhChuSub, setMinhChuSub] = useState<'arena' | 'gods'>('arena');
  const [wildSub, setWildSub] = useState<'quest' | 'shop'>('quest');
  const [lanternSub, setLanternSub] = useState<'build' | 'rank'>('build');
  const [islandTier, setIslandTier] = useState<1 | 2 | 3>(1);
  const [autoGods, setAutoGods] = useState(false);
  const [seclusionUid, setSeclusionUid] = useState<string>(state.heroes[0]?.uid || '');
  const [bossBuff, setBossBuff] = useState<0 | 1 | 2>(0); // 0: Thường, 1: Cổ Vũ +20%, 2: Cuồng Chiến +40%
  const [bossChestsClaimed, setBossChestsClaimed] = useState<number[]>(savedEv.bossChestsClaimed || []);
  const [voyageLog, setVoyageLog] = useState<string[]>([
    'Hạm đội đã sẵn sàng xuất kích tại Đông Hải Long Cung.',
  ]);
  const [bowlHistory, setBowlHistory] = useState<string[]>([]);
  const [bowlFxId, setBowlFxId] = useState<number | null>(null);
  const [qiyunResult, setQiyunResult] = useState<string | null>(null);
  const [qiyunUsedToday, setQiyunUsedToday] = useState<boolean>(Boolean(savedEv.qiyunUsedToday));
  const [hongbaoGrabbed, setHongbaoGrabbed] = useState<boolean>(Boolean(savedEv.hongbaoGrabbed));
  const [giftcode, setGiftcode] = useState('');
  const [usedCodes, setUsedCodes] = useState<string[]>(savedEv.usedCodes || []);
  const [signedDays, setSignedDays] = useState<number[]>(savedEv.signedDays || [1]);
  const [lastSignDate, setLastSignDate] = useState<string>(savedEv.lastSignDate || '');
  const [firstPayClaimed, setFirstPayClaimed] = useState<boolean>(Boolean(savedEv.firstPayClaimed));
  const [monthlyClaimed, setMonthlyClaimed] = useState<boolean>(Boolean(savedEv.monthlyClaimed));
  const [wanshenRuns, setWanshenRuns] = useState<number>(Number(savedEv.wanshenRuns || 0));
  const [minhChuRuns, setMinhChuRuns] = useState<number>(Number(savedEv.minhChuRuns || 0));
  const [peachRuns, setPeachRuns] = useState<number>(Number(savedEv.peachRuns || 0));

  const persistEv = (patch: Record<string, unknown>) => {
    try {
      const cur = JSON.parse(localStorage.getItem('mhv_events_v1') || '{}');
      localStorage.setItem('mhv_events_v1', JSON.stringify({ ...cur, dailyDate: todayKey, ...patch }));
    } catch {
      // ignore storage errors
    }
  };

  const tabs: { id: ActTab; label: string; sprite: string }[] = [
    { id: 'checkin30', label: 'Điểm Danh', sprite: 'item006_b.png' },
    { id: 'firstpay', label: 'Nạp Đầu', sprite: 'ic_005.png' },
    { id: 'tournament', label: 'Đại Minh Chủ', sprite: 'vn_ic_045.png' },
    { id: 'shennong', label: 'Thần Nông', sprite: 'ic_shennongding_01.png' },
    { id: 'wanshen', label: 'Vạn Thần', sprite: 'vn_ic_040.png' },
    { id: 'qiyun', label: 'Kỳ Vận', sprite: 'item004_b.png' },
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
    const buffMult = bossBuff === 2 ? 1.45 : bossBuff === 1 ? 1.22 : 1;
    const bossPhase = state.bossDamage >= 60000 ? 3 : state.bossDamage >= 20000 ? 2 : 1;
    const baseRatio = (0.88 + (bossPhase - 1) * 0.14) / buffMult;
    const enemies: BattleUnit[] = buildScaledEventSquad(
      state,
      [
        {
          uid: 'world_boss_vothien',
          name: `Vô Thiên Tà Đế (GĐ ${bossPhase})`,
          code: 'friend007',
          quality: 5,
          levelOffset: 4 + bossPhase,
          hpWeight: 2.2 + (bossPhase - 1) * 0.4,
          atkWeight: 0.92,
          magicName: bossPhase === 3 ? 'Hắc Liên Diệt Thế • Cuồng Bạo' : bossPhase === 2 ? 'Ma Vực Thôn Thiên' : 'Hắc Liên Diệt Thế',
          magicScope: 1,
          magicElement: 3,
          magicPower: 38 + bossPhase * 5,
        },
        {
          uid: 'world_boss_guard1',
          name: 'Hắc Bào Hộ Pháp',
          code: 'monster005',
          quality: 4,
          levelOffset: 2,
          hpWeight: 0.95,
          atkWeight: 0.78,
          magicName: 'Ma Khí Xung Thiên',
          magicScope: 0,
          magicElement: 1,
          magicPower: 28,
        },
        ...(bossPhase >= 2
          ? [
              {
                uid: 'world_boss_guard2',
                name: 'Hắc Liên Phân Thân',
                code: 'friend066',
                quality: 4,
                levelOffset: 3,
                hpWeight: 0.88,
                atkWeight: 0.82,
                magicName: 'U Minh Ám Ảnh',
                magicScope: 1,
                magicElement: 3,
                magicPower: 32,
              },
            ]
          : []),
      ],
      baseRatio
    );

    startBattle({
      mode: 'boss',
      title: `Vô Thiên Tà Đế • Giai Đoạn ${bossPhase}`,
      subtitle:
        bossBuff === 2
          ? 'Chiến Thuật: Cuồng Chiến (+45% Hiệu Quả • Thưởng x1.3)'
          : bossBuff === 1
          ? 'Chiến Thuật: Cổ Vũ (+22% Hiệu Quả • Thưởng x1.15)'
          : 'Boss Thế Giới Tam Giới',
      bgIndex: 4,
      staminaCost: 0,
      rewards: {
        coin: Math.round(25000 * buffMult),
        exp: Math.round(1200 * buffMult),
        merit: Math.round(260 * buffMult),
        dollar: Math.round(60 * buffMult),
      },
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

  const tabBgMap: Record<ActTab, string> = {
    checkin30: 'bg_huodong_05.png',
    firstpay: 'bg_huodong_05.png',
    sevenDay: 'bg_huodong_05.png',
    exchange: 'bg_huodong_05.png',
    shennong: 'bg_shennongding_02.png',
    wanshen: 'bg_01.png',
    tournament: 'bg_01.png',
    boss: 'bg_liudao_09.png',
    island: 'bg_longgong_03.png',
    seclusion: 'bg_lundao_05.png',
    peach: 'bg_tili_01.png',
    temple: 'bg_baishenxian_02.png',
    books: 'bg_tujian_01.png',
    qiyun: 'bg_27.png',
    lantern: 'bg_27.png',
    wilderness: 'bg_27.png',
    bowl: 'bg_27.png',
  };

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `url(${spriteUrl(tabBgMap[tab])})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        backgroundColor: '#e8d4ac',
        padding: '8px 8px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
      }}
    >
      {/* Authentic Bright Parchment Event Icon Strip (Original MHV Mobile style) */}
      <div className="mhv-parchment" style={{ padding: '6px 6px' }}>
        <div
          style={{
            display: 'flex',
            gap: 6,
            overflowX: 'auto',
            paddingBottom: 3,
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
                  border: active ? '2px solid #b91c1c' : '1.5px solid #b45309',
                  background: active
                    ? 'linear-gradient(180deg, #dc2626 0%, #991b1b 100%)'
                    : 'linear-gradient(180deg, #fffbeb 0%, #f5e2ba 100%)',
                  color: active ? '#fef08a' : '#451a03',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  boxShadow: active
                    ? '0 2px 8px rgba(185,28,28,0.45)'
                    : 'inset 0 1px 0 rgba(255,255,255,0.8)',
                }}
              >
                <img
                  src={spriteUrl(t.sprite)}
                  alt={t.label}
                  style={{ width: 32, height: 32, objectFit: 'contain', borderRadius: 6 }}
                />
                <span style={{ fontSize: 9.5, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 0A. ĐIỂM DANH 30 NGÀY (RegistrationCell.ccbi) */}
      {tab === 'checkin30' && (
        <div className="mhv-parchment" style={{ padding: 11, display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div className="mhv-title" style={{ textAlign: 'center', fontSize: 18 }}>
            ĐIỂM DANH THÁNG (30 NGÀY) • ĐÃ KÝ {signedDays.length}/30
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5 }}>
            {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
              const done = signedDays.includes(day);
              const isBig = day % 5 === 0;
              const nextDay = signedDays.length + 1;
              const signedToday = lastSignDate === todayKey;
              const canSign = !done && !signedToday && day === nextDay;
              return (
                <button
                  key={day}
                  disabled={!canSign}
                  onClick={() => {
                    if (!canSign) return;
                    const nextDays = [...signedDays, day];
                    setSignedDays(nextDays);
                    setLastSignDate(todayKey);
                    persistEv({ signedDays: nextDays, lastSignDate: todayKey });
                    if (isBig) {
                      grantEventReward({
                        gold: 150,
                        goldChest: 1,
                        merit: 150,
                        message: `Điểm danh Ngày ${day} thành công! (+1 Rương Vàng • +150 Vàng • +150 CĐ)`,
                      });
                    } else {
                      grantEventReward({
                        gold: Math.min(200, day * 20),
                        silver: 5000 + day * 500,
                        message: `Điểm danh Ngày ${day} thành công! (+${Math.min(200, day * 20)} Vàng • +${(5000 + day * 500).toLocaleString()} Bạc)`,
                      });
                    }
                  }}
                  style={{
                    padding: '6px 2px',
                    borderRadius: 7,
                    border: isBig ? '2px solid #b91c1c' : '1.5px solid #b45309',
                    background: done
                      ? 'rgba(120,53,15,0.22)'
                      : isBig
                      ? 'linear-gradient(180deg, #fef08a 0%, #fde047 100%)'
                      : '#fffbeb',
                    color: done ? '#78716c' : '#451a03',
                    cursor: done ? 'default' : 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <span style={{ fontSize: 9.5, fontWeight: 900 }}>Ngày {day}</span>
                  <span style={{ fontSize: 10, fontWeight: 900, color: done ? '#15803d' : isBig ? '#b91c1c' : '#b45309' }}>
                    {done ? '✓ Đã ký' : isBig ? 'Rương Vàng' : `+${day * 20} Vàng`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 0B. QUÀ NẠP ĐẦU & THẺ THÁNG VIP (RecharShowFirst + VipYueka) */}
      {tab === 'firstpay' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div className="mhv-parchment" style={{ padding: 12, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="mhv-title" style={{ fontSize: 19 }}>QUÀ NẠP ĐẦU • TẶNG ĐẠI THÁNH</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}>
              <img
                src={getHeroFullBody('friend068')}
                alt="Đấu Chiến Thắng Phật"
                style={{ width: 96, height: 112, objectFit: 'contain', flexShrink: 0 }}
              />
              <div style={{ fontSize: 11.5, color: '#451a03', lineHeight: 1.5, fontWeight: 700 }}>
                <div style={{ fontWeight: 900, fontSize: 13.5, color: '#b91c1c' }}>Gói Quà Tân Thủ Nạp Đầu</div>
                <div>• Thần Tướng <b>Đấu Chiến Thắng Phật</b></div>
                <div>• Vũ Khí Giáp <b>Kim Cô Bổng (+5)</b></div>
                <div>• +1.500 Kim Nguyên Bảo • +50.000 Bạc</div>
              </div>
            </div>
            <button
              disabled={firstPayClaimed || (state.spentGoldTotal < 500 && state.vip < 2)}
              onClick={() => {
                if (state.spentGoldTotal < 500 && state.vip < 2) {
                  showToast('Cần tích lũy tiêu 500 Vàng hoặc đạt VIP2 để mở khóa Quà Nạp Đầu!');
                  return;
                }
                setFirstPayClaimed(true);
                persistEv({ firstPayClaimed: true });
                grantEventReward({
                  gold: 888,
                  silver: 50000,
                  goldChest: 2,
                  message: 'Đã nhận trọn bộ Quà Nạp Đầu (+888 Vàng • +50.000 Bạc • 2 Rương Vàng)!',
                });
              }}
              className={`mhv-btn ${firstPayClaimed || (state.spentGoldTotal < 500 && state.vip < 2) ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
              style={{ width: '100%', padding: 10, fontSize: 13.5 }}
            >
              {firstPayClaimed
                ? '✓ Đã Nhận Quà Nạp Đầu'
                : state.spentGoldTotal < 500 && state.vip < 2
                ? `Tiêu ${state.spentGoldTotal}/500 Vàng để Mở Khóa`
                : 'Nhận Quà Nạp Đầu Ngay'}
            </button>
          </div>

          <div className="mhv-parchment" style={{ padding: 12, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="mhv-title" style={{ fontSize: 18 }}>THẺ THÁNG TÀI LỘC (VIP YUEKA)</div>
            <div style={{ fontSize: 12, color: '#5c3310', fontWeight: 700 }}>
              Nhận ngay <b>+300 Kim Nguyên Bảo</b> & <b>+20.000 Bạc</b> mỗi ngày trong 30 ngày!
            </div>
            <button
              disabled={monthlyClaimed}
              onClick={() => {
                setMonthlyClaimed(true);
                persistEv({ monthlyClaimed: true });
                grantEventReward({
                  gold: 300,
                  silver: 20000,
                  stamina: 10,
                  message: 'Đã lĩnh phúc lợi Thẻ Tháng hôm nay (+300 Vàng • +20.000 Bạc • +10 Thể Lực)!',
                });
              }}
              className={`mhv-btn ${monthlyClaimed ? 'mhv-btn-dark' : 'mhv-btn-emerald'}`}
              style={{ width: '100%', padding: 10, fontSize: 13 }}
            >
              {monthlyClaimed ? '✓ Đã Lĩnh Thẻ Tháng Hôm Nay' : 'Lĩnh Phúc Lợi Thẻ Tháng'}
            </button>
          </div>
        </div>
      )}

      {/* A. THẦN NÔNG ĐỈNH (ShennongDingPanel.ccbi) */}
      {tab === 'shennong' && (
        <div
          className="mhv-panel"
          style={{
            padding: 14,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            backgroundImage: `linear-gradient(180deg, rgba(24,14,8,0.72), rgba(14,8,4,0.94)), url(${spriteUrl('bg_shennongding_02.png')})`,
            backgroundSize: 'cover',
          }}
        >
          <div className="mhv-title" style={{ fontSize: 20 }}>THẦN NÔNG ĐỈNH • LUYỆN BẢO</div>
          <img
            src={spriteUrl('bg_shennongding_01.png')}
            alt="Thần Nông Đỉnh"
            className="anim-float"
            style={{ width: 150, height: 175, margin: '0 auto', objectFit: 'contain' }}
          />
          <div style={{ fontSize: 12, color: '#fde68a', lineHeight: 1.45 }}>
            Dùng Thần Nông Đỉnh luyện hóa tài nguyên thành <b>Công Đức</b>, <b>Rương Vàng</b> và <b>Thần Tướng 5★</b>!
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button onClick={() => exchangeEventItem('silver_to_merit')} className="mhv-btn mhv-btn-gold" style={{ padding: 10, fontSize: 12 }}>
              Luyện Công Đức (20k Bạc)
            </button>
            <button onClick={() => exchangeEventItem('gold_to_scroll')} className="mhv-btn mhv-btn-emerald" style={{ padding: 10, fontSize: 12 }}>
              Luyện Bảo Rương (120 Vàng)
            </button>
          </div>
          <button onClick={() => exchangeEventItem('merit_to_god')} className="mhv-btn" style={{ width: '100%', padding: 11, fontSize: 13.5 }}>
            Luyện Hồn Triệu Hồi Thần Tướng (1.500 Công Đức)
          </button>
        </div>
      )}

      {/* B. VẠN THẦN ĐIỆN (wanshenLayer.ccbi) */}
      {tab === 'wanshen' && (() => {
        const halls = [
          { name: 'Thiên Đình Điện', boss: 'Ngọc Hoàng Đại Đế', code: 'friend008', lv: state.level + 4, gold: 80, merit: 260 },
          { name: 'Linh Sơn Điện', boss: 'Như Lai Phật Tổ', code: 'friend010', lv: state.level + 6, gold: 110, merit: 340 },
          { name: 'Đạo Tổ Điện', boss: 'Thái Thượng Lão Quân', code: 'friend011', lv: state.level + 7, gold: 130, merit: 400 },
          { name: 'Hồng Hoang Điện', boss: 'Đông Hoàng Thái Nhất', code: 'friend223', lv: state.level + 9, gold: 180, merit: 520 },
        ];
        return (
          <div className="mhv-parchment" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="mhv-title" style={{ textAlign: 'center', fontSize: 18 }}>
              VẠN THẦN ĐIỆN • THỬ THÁCH CHƯ THẦN ({3 - wanshenRuns}/3 lượt)
            </div>
            {halls.map((h) => (
              <div
                key={h.name}
                style={{
                  padding: 9,
                  borderRadius: 9,
                  border: '1.5px solid #b45309',
                  background: '#fffbeb',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                }}
              >
                <img
                  src={getHeroFullBody(h.code)}
                  alt={h.boss}
                  style={{ width: 58, height: 74, objectFit: 'contain', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 900, fontSize: 13.5, color: '#7c2d12' }}>{h.name}</div>
                  <div style={{ fontSize: 11, color: '#5c3310' }}>Chủ Điện: <b>{h.boss}</b> (Lv.{h.lv})</div>
                  <div style={{ fontSize: 10.5, color: '#15803d', fontWeight: 800 }}>Thưởng: +{h.gold} Vàng • +{h.merit} Công Đức</div>
                </div>
                <button
                  disabled={wanshenRuns >= 3}
                  onClick={() => {
                    if (wanshenRuns >= 3) {
                      showToast('Hôm nay đã hết 3/3 lượt khiêu chiến Vạn Thần Điện!');
                      return;
                    }
                    const nextW = wanshenRuns + 1;
                    setWanshenRuns(nextW);
                    persistEv({ wanshenRuns: nextW });
                    const hallIdx = halls.findIndex((x) => x.name === h.name);
                    const ratio = 0.82 + Math.max(0, hallIdx) * 0.14;
                    startBattle({
                      mode: 'boss',
                      title: `Vạn Thần Điện • ${h.name}`,
                      subtitle: `Khiêu chiến ${h.boss}`,
                      bgIndex: 3,
                      staminaCost: 0,
                      rewards: { coin: 35000, exp: 1500, merit: h.merit, dollar: h.gold },
                      enemies: buildScaledEventSquad(
                        state,
                        [
                          {
                            uid: `ws_${h.code}`,
                            name: h.boss,
                            code: h.code,
                            quality: 5,
                            levelOffset: hallIdx + 2,
                            hpWeight: 1.45,
                            atkWeight: 1.0,
                            magicName: 'Vạn Thần Pháp Giới',
                            magicScope: 1,
                            magicElement: 3,
                            magicPower: 40,
                          },
                          {
                            uid: `ws_guard_${h.code}`,
                            name: 'Thiên Điện Hộ Pháp',
                            code: 'friend012',
                            quality: 4,
                            levelOffset: hallIdx + 1,
                            hpWeight: 0.82,
                            atkWeight: 0.82,
                            magicName: 'Thiên Uy Trảm',
                            magicScope: 0,
                            magicElement: 1,
                            magicPower: 28,
                          },
                        ],
                        ratio
                      ),
                    });
                  }}
                  className="mhv-btn mhv-btn-gold"
                  style={{ padding: '6px 10px', fontSize: 11.5, flexShrink: 0 }}
                >
                  Khiêu Chiến
                </button>
              </div>
            ))}
          </div>
        );
      })()}

      {/* C. KỲ VẬN • GIẬT HỒNG BAO • GIFTCODE (QiyunPanel + Qianghongbao + CDKey) */}
      {tab === 'qiyun' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div className="mhv-parchment" style={{ padding: 12, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="mhv-title" style={{ fontSize: 18 }}>KỲ VẬN TAM GIỚI • BỐC QUẺ</div>
            <div style={{ fontSize: 12, color: '#5c3310', fontWeight: 700 }}>
              {qiyunResult || 'Bốc quẻ Kỳ Vận hằng ngày nhận lộc Đại Cát (Vàng, Bạc, Công Đức)!'}
            </div>
            <button
              disabled={qiyunUsedToday}
              onClick={() => {
                const outcomes = [
                  { msg: 'Quẻ ĐẠI CÁT: Vạn sự hanh thông! (+200 Vàng • +20.000 Bạc)', gold: 200, silver: 20000 },
                  { msg: 'Quẻ THƯỢNG CÁT: Quý nhân phù trợ! (+150 Vàng • +300 Công Đức)', gold: 150, merit: 300 },
                  { msg: 'Quẻ HỒNG VẬN: Tài lộc dồi dào! (+300 Vàng • +15 Thể Lực)', gold: 300, stamina: 15 },
                ];
                const pick = outcomes[Math.floor(Math.random() * outcomes.length)];
                setQiyunResult(pick.msg);
                setQiyunUsedToday(true);
                persistEv({ qiyunUsedToday: true });
                grantEventReward({
                  gold: pick.gold,
                  silver: pick.silver,
                  merit: pick.merit,
                  stamina: pick.stamina,
                  message: pick.msg,
                });
              }}
              className={`mhv-btn ${qiyunUsedToday ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
              style={{ width: '100%', padding: 10, fontSize: 13 }}
            >
              {qiyunUsedToday ? 'Đã Gieo Quẻ Hôm Nay' : 'Gieo Quẻ Kỳ Vận'}
            </button>
          </div>

          <div className="mhv-parchment" style={{ padding: 12, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="mhv-title" style={{ fontSize: 18 }}>GIẬT HỒNG BAO TOÀN SERVER</div>
            <button
              disabled={hongbaoGrabbed}
              onClick={() => {
                setHongbaoGrabbed(true);
                persistEv({ hongbaoGrabbed: true });
                grantEventReward({
                  gold: 288,
                  silver: 28888,
                  merit: 200,
                  message: 'Chúc mừng! Giật Hồng Bao Đại Cát nhận +288 Vàng • +28.888 Bạc • +200 CĐ!',
                });
              }}
              className={`mhv-btn ${hongbaoGrabbed ? 'mhv-btn-dark' : 'mhv-btn-emerald'}`}
              style={{ width: '100%', padding: 10, fontSize: 13 }}
            >
              {hongbaoGrabbed ? 'Đã Giật Hồng Bao Hôm Nay' : 'Giật Hồng Bao Ngay'}
            </button>
          </div>

          <div className="mhv-parchment" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="mhv-title" style={{ fontSize: 17, textAlign: 'center' }}>NHẬP GIFTCODE (CDKEY)</div>
            <div style={{ fontSize: 11, color: '#7c2d12', textAlign: 'center', fontWeight: 700 }}>
              Mã gợi ý: <b>MHV2026</b> • <b>DAITHANH</b> • <b>VIP999</b> • <b>TANTHU</b>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                value={giftcode}
                onChange={(e) => setGiftcode(e.target.value.toUpperCase())}
                placeholder="Nhập mã Giftcode..."
                style={{
                  flex: 1,
                  padding: '7px 10px',
                  borderRadius: 7,
                  border: '1.5px solid #b45309',
                  background: '#1c0f08',
                  color: '#fef08a',
                  fontWeight: 800,
                  fontSize: 12.5,
                }}
              />
              <button
                onClick={() => {
                  const code = giftcode.trim().toUpperCase();
                  if (!['MHV2026', 'DAITHANH', 'VIP999', 'TANTHU'].includes(code)) {
                    showToast('Mã Giftcode không hợp lệ! Thử: MHV2026, DAITHANH, VIP999, TANTHU.');
                    return;
                  }
                  if (usedCodes.includes(code)) {
                    showToast(`Mã ${code} đã được sử dụng!`);
                    return;
                  }
                  const nextCodes = [...usedCodes, code];
                  setUsedCodes(nextCodes);
                  persistEv({ usedCodes: nextCodes });
                  setGiftcode('');
                  grantEventReward({
                    gold: 500,
                    silver: 50000,
                    merit: 500,
                    goldChest: 2,
                    message: `Đổi thành công Giftcode ${code}! (+500 Vàng • +50.000 Bạc • +500 CĐ • 2 Rương Vàng)`,
                  });
                }}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: '7px 14px', fontSize: 12.5 }}
              >
                Đổi Mã
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. QUÀ 7 NGÀY OPEN BETA */}
      {tab === 'sevenDay' && (
        <div className="mhv-parchment" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="mhv-title" style={{ textAlign: 'center', fontSize: 18 }}>
            QUÀ ĐĂNG NHẬP 7 NGÀY • OPEN BETA
          </div>
          {sevenDays.map((d) => {
            const claimed = state.sevenDayClaimed.includes(d.day);
            const reqLv = [1, 1, 3, 6, 10, 15, 20, 25][d.day] || 1;
            const locked = state.level < reqLv;
            return (
              <div
                key={d.day}
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: d.day === 7 ? '2px solid #b91c1c' : '1.5px solid #b45309',
                  background: d.day === 7 ? 'linear-gradient(180deg, #fef08a 0%, #fde047 100%)' : '#fffbeb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  opacity: claimed ? 0.58 : 1,
                }}
              >
                <div>
                  <div style={{ fontWeight: 900, fontSize: 13, color: d.day === 7 ? '#991b1b' : '#451a03' }}>
                    {d.title} <span style={{ fontSize: 10, color: '#78350f' }}>(Yêu cầu LV.{reqLv})</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#15803d', fontWeight: 800 }}>{d.reward}</div>
                </div>
                <button
                  disabled={claimed || locked}
                  onClick={() => claimSevenDay(d.day)}
                  className={`mhv-btn ${claimed || locked ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
                  style={{ padding: '6px 11px', fontSize: 11.5, flexShrink: 0 }}
                >
                  {claimed ? 'Đã nhận' : locked ? `Cần LV.${reqLv}` : 'Nhận'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. SỰ KIỆN ĐẠI MINH CHỦ (TRƯỜNG TÀI TỶ VÕ 00:44 + ĐẠI CHIẾN KIM THẦN 01:02) */}
      {tab === 'tournament' && (() => {
        const champions = [
          { rank: 1, name: 'Đấu Chiến Thắng Phật', code: 'friend068', power: 198500, lv: state.level + 6 },
          { rank: 2, name: 'Nhị Lang Hiển Thánh', code: 'friend093', power: 174200, lv: state.level + 4 },
          { rank: 3, name: 'Bồ Đề Tổ Sư', code: 'friend059', power: 158900, lv: state.level + 2 },
        ];
        const launchMinhChuDuel = (champ: (typeof champions)[number]) => {
          if (minhChuRuns >= 5) {
            showToast('Hôm nay đã hết 5/5 lượt khiêu chiến Đại Minh Chủ!');
            return;
          }
          const nextM = minhChuRuns + 1;
          setMinhChuRuns(nextM);
          persistEv({ minhChuRuns: nextM });
          const ratio = champ.rank === 3 ? 0.86 : champ.rank === 2 ? 0.98 : 1.12;
          const enemies: BattleUnit[] = buildScaledEventSquad(
            state,
            [
              {
                uid: `mc_${champ.rank}_1`,
                name: `${champ.name} (Minh Chủ #${champ.rank})`,
                code: champ.code,
                quality: 5,
                levelOffset: 4 - champ.rank,
                hpWeight: 1.3,
                atkWeight: 1.0,
                magicName: 'Đại Minh Chủ Chưởng',
                magicScope: 1,
                magicElement: 1,
                magicPower: 38,
              },
              {
                uid: `mc_${champ.rank}_2`,
                name: 'Kim Giáp Hộ Vệ',
                code: 'friend012',
                quality: 4,
                levelOffset: 2 - champ.rank,
                hpWeight: 0.85,
                atkWeight: 0.82,
                magicName: 'Thiên Lôi Trảm',
                magicScope: 0,
                magicElement: 2,
                magicPower: 28,
              },
            ],
            ratio
          );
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
          if (minhChuRuns >= 5) {
            showToast('Hôm nay đã hết 5/5 lượt khiêu chiến Đại Minh Chủ!');
            return;
          }
          const nextM = minhChuRuns + 1;
          setMinhChuRuns(nextM);
          persistEv({ minhChuRuns: nextM });
          const enemies: BattleUnit[] = buildScaledEventSquad(
            state,
            [
              {
                uid: 'mc_god_1',
                name: 'Kim Thân Đại Minh Chủ',
                code: 'friend001',
                quality: 6,
                levelOffset: 5,
                hpWeight: 1.9,
                atkWeight: 0.96,
                magicName: 'Thập Nhị Kim Thần Trận',
                magicScope: 1,
                magicElement: 1,
                magicPower: 44,
              },
              {
                uid: 'mc_god_2',
                name: 'Hộ Pháp Kim Cương',
                code: 'friend053',
                quality: 5,
                levelOffset: 3,
                hpWeight: 0.95,
                atkWeight: 0.85,
                magicName: 'Kim Quang Phổ Chiếu',
                magicScope: 0,
                magicElement: 2,
                magicPower: 32,
              },
            ],
            1.02
          );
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
                SỰ KIỆN ĐẠI MINH CHỦ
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
                      Khiêu Chiến Ngay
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
              HOA ĐĂNG THIÊN GIỚI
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
          const ratio = m.tier === 1 ? 0.74 : m.tier === 2 ? 0.92 : 1.1;
          const enemies: BattleUnit[] = buildScaledEventSquad(
            state,
            [
              {
                uid: `wild_${m.tier}_1`,
                name: `${m.bossName} (Thủ Lĩnh)`,
                code: m.bossCode,
                quality: m.tier + 2,
                levelOffset: m.tier,
                hpWeight: 1.2,
                atkWeight: 0.95,
                magicName: m.tier === 3 ? 'Thiên Phủ Trọng Kích' : m.tier === 2 ? 'Tam Muội Chân Hỏa' : 'Hắc Phong Trảo',
                magicScope: m.tier >= 2 ? 1 : 0,
                magicElement: m.tier,
                magicPower: 28 + m.tier * 6,
              },
              {
                uid: `wild_${m.tier}_2`,
                name: 'Hộ Vệ Dã Ngoại',
                code: 'monster001',
                quality: 3,
                levelOffset: m.tier - 1,
                hpWeight: 0.78,
                atkWeight: 0.8,
                magicName: 'Cuồng Phong Trảm',
                magicScope: 0,
                magicElement: 1,
                magicPower: 24,
              },
            ],
            ratio
          );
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
              HÀNH TẨU DÃ NGOẠI • TẦM BẢO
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
                      Chiến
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

      {/* 3. BOSS THẾ GIỚI — ĐA GIAI ĐOẠN, CHIẾN THUẬT CỔ VŨ, RƯƠNG MỐC & BXH */}
      {tab === 'boss' && (() => {
        const bossPhase = state.bossDamage >= 60000 ? 3 : state.bossDamage >= 20000 ? 2 : 1;
        const phaseName =
          bossPhase === 3
            ? 'GĐ 3 • Cuồng Bạo Diệt Thế'
            : bossPhase === 2
            ? 'GĐ 2 • Hắc Liên Hộ Thể'
            : 'GĐ 1 • Ma Khí Bộc Phát';
        const phasePct = Math.max(8, 100 - Math.min(92, Math.round((state.bossDamage / 120000) * 100)));
        const dmgBoard = [
          { name: 'Thiên Đình Đế Quân', dmg: 142800 },
          { name: 'Đại Thánh Tề Thiên', dmg: 96400 },
          { name: `${state.name} (Bạn)`, dmg: state.bossDamage, isMe: true },
          { name: 'Đông Hải Long Tử', dmg: 38200 },
        ].sort((a, b) => b.dmg - a.dmg);
        const milestones = [
          { dmg: 5000, label: '5k ST', reward: '+150 Vàng' },
          { dmg: 25000, label: '25k ST', reward: '+400 CĐ' },
          { dmg: 80000, label: '80k ST', reward: '+500 Vàng' },
        ];

        return (
          <div
            className="mhv-panel"
            style={{
              padding: 13,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
              backgroundImage: `linear-gradient(180deg, rgba(35,8,20,0.84), rgba(14,5,10,0.96)), url(${spriteUrl('bg_baishenxian_02.png')})`,
              backgroundSize: 'cover',
            }}
          >
            <div className="mhv-title" style={{ fontSize: 19, color: '#fde047' }}>
              BOSS THẾ GIỚI: VÔ THIÊN TÀ ĐẾ
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#fca5a5' }}>{phaseName}</div>

            {/* Full-Body Boss Cutout + Live Server HP Bar */}
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <img
                src={getHeroFullBody('friend007')}
                alt="Vô Thiên Tà Đế"
                className="anim-float"
                style={{
                  width: 175,
                  height: 215,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 0 18px rgba(220,38,38,0.85))',
                }}
              />
              <div style={{ width: '100%', height: 14, borderRadius: 99, background: '#1c0b08', border: '1.5px solid #dc2626', overflow: 'hidden', position: 'relative' }}>
                <div style={{ width: `${phasePct}%`, height: '100%', background: 'linear-gradient(90deg, #991b1b, #ef4444, #f97316)', transition: 'width 0.3s' }} />
                <span style={{ position: 'absolute', inset: 0, fontSize: 9.5, fontWeight: 900, color: '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  Sinh Lực Boss Toàn Server: {phasePct}%
                </span>
              </div>
            </div>

            {/* 3 Chiến Thuật Cổ Vũ */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
              {[
                { id: 0 as const, title: 'Tấn Công Thường', sub: 'Miễn phí • x1.0' },
                { id: 1 as const, title: 'Cổ Vũ Chiến Ý', sub: '+22% Hiệu Quả' },
                { id: 2 as const, title: 'Cuồng Chiến', sub: '+45% • Thưởng x1.4' },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setBossBuff(st.id)}
                  style={{
                    padding: '6px 4px',
                    borderRadius: 8,
                    border: bossBuff === st.id ? '2px solid #facc15' : '1px solid #78350f',
                    background: bossBuff === st.id ? 'rgba(180,83,9,0.5)' : 'rgba(20,9,4,0.82)',
                    color: '#fef3c7',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: 10.5, fontWeight: 900, color: '#fde047' }}>{st.title}</div>
                  <div style={{ fontSize: 9.5, color: '#86efac' }}>{st.sub}</div>
                </button>
              ))}
            </div>

            {/* 3 Mốc Rương Sát Thương */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {milestones.map((m) => {
                const claimed = bossChestsClaimed.includes(m.dmg);
                const ready = state.bossDamage >= m.dmg && !claimed;
                return (
                  <button
                    key={m.dmg}
                    disabled={!ready}
                    onClick={() => {
                      const nextClaimed = [...bossChestsClaimed, m.dmg];
                      setBossChestsClaimed(nextClaimed);
                      persistEv({ bossChestsClaimed: nextClaimed });
                      const goldAmt = m.dmg === 5000 ? 150 : m.dmg === 25000 ? 350 : 700;
                      const meritAmt = m.dmg === 5000 ? 200 : m.dmg === 25000 ? 500 : 1000;
                      grantEventReward({
                        gold: goldAmt,
                        merit: meritAmt,
                        goldChest: m.dmg >= 25000 ? 1 : 0,
                        message: `Đã mở Rương Boss mốc ${m.label}! (+${goldAmt} Vàng • +${meritAmt} CĐ)`,
                      });
                    }}
                    className={`mhv-btn ${claimed ? 'mhv-btn-dark' : ready ? 'mhv-btn-gold' : 'mhv-btn-dark'}`}
                    style={{ padding: '6px 4px', flexDirection: 'column', fontSize: 10.5 }}
                  >
                    <span>{m.label}</span>
                    <span style={{ fontSize: 9.5, color: claimed ? '#9ca3af' : '#fef08a' }}>
                      {claimed ? 'Đã nhận' : ready ? 'Nhận ngay!' : m.reward}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                background: 'rgba(15, 7, 3, 0.85)',
                border: '1px solid #926227',
                borderRadius: 8,
                padding: '7px 9px',
                fontSize: 11.5,
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
              }}
            >
              <div style={{ fontWeight: 900, color: '#fde047', marginBottom: 2 }}>
                BXH Sát Thương (Lượt: {state.bossAttemptsToday}/5 • ST bạn: {state.bossDamage.toLocaleString()})
              </div>
              {dmgBoard.map((r, i) => (
                <div key={r.name} style={{ display: 'flex', justifyContent: 'space-between', color: r.isMe ? '#4ade80' : '#fef3c7', fontWeight: r.isMe ? 900 : 600 }}>
                  <span>#{i + 1} {r.name}</span>
                  <span>{r.dmg.toLocaleString()} ST</span>
                </div>
              ))}
            </div>

            <button onClick={launchWorldBoss} className="mhv-btn mhv-btn-gold" style={{ width: '100%', padding: 11, fontSize: 14.5 }}>
              Khiêu Chiến Boss ({5 - state.bossAttemptsToday}/5 lượt)
            </button>
          </div>
        );
      })()}

      {/* 4. LONG CUNG TẦM BẢO / ĐẢO ĐÀO HOA (00:49 trong video — 3 Đảo + Khai Thác & Cướp Tàu PvP thật) */}
      {tab === 'island' && (() => {
        const islands = [
          { tier: 1 as const, name: 'Đảo San Hô', mult: 'x1.0', boss: 'Tôm Tướng Tuần Hải', code: 'friend072' },
          { tier: 2 as const, name: 'Long Cung Ngoại Vi', mult: 'x1.5', boss: 'Nam Hải Long Vương', code: 'friend074' },
          { tier: 3 as const, name: 'Long Vương Bảo Khố', mult: 'x2.2', boss: 'Đông Hải Long Vương', code: 'friend028' },
        ];
        const curIsland = islands.find((i) => i.tier === islandTier) || islands[0];

        const launchIslandRaid = () => {
          if (state.islandExploresToday >= 5) {
            showToast('Đã hết 5 lượt Long Cung Tầm Bảo hôm nay!');
            return;
          }
          exploreIsland('raid', islandTier);
          const ratio = islandTier === 1 ? 0.78 : islandTier === 2 ? 0.96 : 1.14;
          const enemies: BattleUnit[] = buildScaledEventSquad(
            state,
            [
              {
                uid: `isl_${islandTier}_1`,
                name: `${curIsland.boss} (Thuyền Báu)`,
                code: curIsland.code,
                quality: islandTier + 2,
                levelOffset: islandTier * 2,
                hpWeight: 1.35,
                atkWeight: 0.95,
                magicName: 'Thủy Long Cuồng Nộ',
                magicScope: 1,
                magicElement: 2,
                magicPower: 32 + islandTier * 6,
              },
            ],
            ratio
          );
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
            <div className="mhv-title" style={{ fontSize: 19 }}>LONG CUNG TẦM BẢO (ĐẢO ĐÀO HOA)</div>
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
              <img
                src={getHeroFullBody(curIsland.code)}
                alt={curIsland.boss}
                style={{ width: 68, height: 86, objectFit: 'contain', filter: 'drop-shadow(0 0 8px rgba(56,189,248,0.65))', flexShrink: 0 }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 900, color: '#fef08a' }}>{curIsland.name} ({curIsland.mult})</div>
                <div style={{ fontSize: 11, color: '#bae6fd' }}>Trấn thủ: <b>{curIsland.boss}</b></div>
                <div style={{ fontSize: 10.5, color: '#86efac', marginTop: 3 }}>
                  Phần thưởng cướp tàu: +{(28000 * islandTier).toLocaleString()} Bạc • +{45 * islandTier} Vàng
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                disabled={state.islandExploresToday >= 5}
                onClick={() => {
                  exploreIsland('mine', islandTier);
                  setVoyageLog((prev) => [
                    `Khai thác ${curIsland.name} (${curIsland.mult}) — thu về kho báu Long Cung!`,
                    ...prev.slice(0, 3),
                  ]);
                }}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: 10, fontSize: 12 }}
              >
                Khai Thác ({curIsland.mult})
              </button>
              <button
                disabled={state.islandExploresToday >= 5}
                onClick={() => {
                  setVoyageLog((prev) => [
                    `Xuất kích cướp thuyền báu ${curIsland.boss} tại ${curIsland.name}!`,
                    ...prev.slice(0, 3),
                  ]);
                  launchIslandRaid();
                }}
                className="mhv-btn"
                style={{ padding: 10, fontSize: 12 }}
              >
                Cướp Tàu (Đánh Thật)
              </button>
            </div>

            {/* Nhật ký hải trình */}
            <div style={{ background: 'rgba(4,16,24,0.82)', border: '1px solid #0369a1', borderRadius: 8, padding: '7px 9px', textAlign: 'left', fontSize: 10.5, color: '#bae6fd' }}>
              <div style={{ fontWeight: 900, color: '#38bdf8', marginBottom: 3 }}>Nhật Ký Hải Trình</div>
              {voyageLog.map((line, idx) => (
                <div key={idx} style={{ opacity: idx === 0 ? 1 : 0.72 }}>{line}</div>
              ))}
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
              GIƯỜNG HÀN NGỌC • BẾ QUAN
            </div>

            {activeHero && activeDef && (() => {
              const realm =
                activeHero.level >= 80
                  ? 'Đại Thừa Kỳ'
                  : activeHero.level >= 55
                  ? 'Hóa Thần Kỳ'
                  : activeHero.level >= 35
                  ? 'Nguyên Anh Kỳ'
                  : activeHero.level >= 20
                  ? 'Kim Đan Kỳ'
                  : activeHero.level >= 10
                  ? 'Trúc Cơ Kỳ'
                  : 'Luyện Khí Kỳ';
              return (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: 10,
                    borderRadius: 10,
                    background: 'radial-gradient(circle at 25% 50%, rgba(56,189,248,0.28), rgba(12,38,56,0.92))',
                    border: '1.5px solid #38bdf8',
                  }}
                >
                  <img
                    src={getHeroFullBody(activeDef.code)}
                    alt={activeDef.name}
                    className="anim-float"
                    style={{
                      width: 84,
                      height: 110,
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 0 12px rgba(125,211,252,0.85))',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 900, fontSize: 14.5, color: '#fef08a' }}>
                      {activeDef.quality === 6 ? state.name : activeDef.name}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 900, color: '#38bdf8', marginTop: 2 }}>
                      Cảnh Giới: {realm}
                    </div>
                    <div style={{ fontSize: 11, color: '#bae6fd', marginTop: 3 }}>
                      Cấp <b>{activeHero.level}</b> • Tiến hóa <b>+{activeHero.evolve}</b> • KT <b>{activeHero.jinshenLv || 0}</b> • MP <b>{activeHero.mifaLv || 0}</b>
                    </div>
                    <div style={{ fontSize: 10.5, color: '#86efac', marginTop: 3 }}>
                      Tổng lượt bế quan: {state.seclusionCount} lần
                    </div>
                  </div>
                </div>
              );
            })()}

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

      {/* 6. TIỆC BÀN ĐÀO — VƯƠNG MẪU CHỦ TRÌ + HỘ ĐÀO TRỪ YÊU */}
      {tab === 'peach' && (() => {
        const launchPeachDefense = () => {
          if (peachRuns >= 2) {
            showToast('Hôm nay đã hết 2/2 lượt Hộ Vệ Vườn Bàn Đào!');
            return;
          }
          const nextP = peachRuns + 1;
          setPeachRuns(nextP);
          persistEv({ peachRuns: nextP });
          startBattle({
            mode: 'campaign',
            title: 'Hộ Vệ Vườn Bàn Đào',
            subtitle: 'Đánh đuổi Hầu Yêu Trộm Đào • Thưởng Bạc & Vàng',
            bgIndex: 3,
            staminaCost: 0,
            rewards: { coin: 26000, exp: 1100, merit: 180, dollar: 55 },
            enemies: buildScaledEventSquad(
              state,
              [
                {
                  uid: 'peach_thief_1',
                  name: 'Lục Nhĩ Trộm Đào',
                  code: 'friend066',
                  quality: 4,
                  levelOffset: 1,
                  hpWeight: 1.2,
                  atkWeight: 0.88,
                  magicName: 'Đại Náo Vườn Đào',
                  magicScope: 1,
                  magicElement: 1,
                  magicPower: 32,
                },
              ],
              0.76
            ),
          });
        };

        return (
          <div
            className="mhv-panel"
            style={{
              padding: 14,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              backgroundImage: `linear-gradient(180deg, rgba(35,12,18,0.72), rgba(20,8,10,0.92)), url(${spriteUrl('bg_tili_01.png')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="mhv-title" style={{ fontSize: 20 }}>TIỆC BÀN ĐÀO DAO TRÌ</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <img
                src={getHeroFullBody('friend009')}
                alt="Vương Mẫu Nương Nương"
                className="anim-float"
                style={{ width: 118, height: 155, objectFit: 'contain', filter: 'drop-shadow(0 0 14px rgba(251,191,36,0.75))' }}
              />
              <div style={{ textAlign: 'left', flex: 1, fontSize: 11.5, color: '#fef3c7', lineHeight: 1.5 }}>
                <div style={{ fontWeight: 900, color: '#fde047', fontSize: 13 }}>Vương Mẫu Mở Yến Tiệc</div>
                <div>• Đào 3.000 năm: +15 Thể Lực</div>
                <div>• Đào 6.000 năm: +20.000 Bạc</div>
                <div>• Đào 9.000 năm: +300 Vàng</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                onClick={claimCheckin}
                disabled={state.checkedInToday}
                className="mhv-btn mhv-btn-emerald"
                style={{ padding: 11, fontSize: 13 }}
              >
                {state.checkedInToday ? '✓ Đã Ăn Đào Hôm Nay' : 'Ăn Bàn Đào'}
              </button>
              <button
                onClick={launchPeachDefense}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: 11, fontSize: 13 }}
              >
                Hộ Đào Trừ Yêu
              </button>
            </div>
          </div>
        );
      })()}

      {/* 7. TỤ BẢO BỒN — LỘ TRÌNH 8 TẦNG & LỊCH SỬ SINH LỜI */}
      {tab === 'bowl' && (
        <div className="mhv-panel" style={{ padding: 14, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="mhv-title" style={{ fontSize: 20 }}>TỤ BẢO BỒN THẦN TÀI</div>
          <img
            src={spriteUrl('bg_jubaopen_02.png')}
            alt="Tụ Bảo Bồn"
            className="anim-float"
            style={{ width: 118, height: 104, margin: '0 auto', objectFit: 'contain' }}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((tier) => {
              const reached = state.jubaopenLevel >= tier;
              const current = state.jubaopenLevel + 1 === tier;
              return (
                <div
                  key={tier}
                  style={{
                    padding: '5px 3px',
                    borderRadius: 7,
                    border: current ? '1.5px solid #fde047' : '1px solid #78350f',
                    background: reached ? 'rgba(22,163,74,0.32)' : current ? 'rgba(217,119,6,0.42)' : 'rgba(18,9,4,0.78)',
                    fontSize: 10,
                    fontWeight: 800,
                    color: reached ? '#86efac' : current ? '#fef08a' : '#a8a29e',
                  }}
                >
                  Tầng {tier}
                  <div style={{ fontSize: 9 }}>{reached ? '✓ Xong' : `${120 + tier * 6}%`}</div>
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: 12, color: '#fef3c7', lineHeight: 1.45 }}>
            Dâng <strong>{nextBowlCost} Vàng</strong> vào Tụ Bảo Bồn — chắc chắn sinh lời <strong>125%–170% Vàng</strong> cùng hàng vạn Bạc!
          </p>
          <button
            disabled={state.jubaopenLevel >= 8}
            onClick={() => {
              if (state.jubaopenLevel >= 8) {
                showToast('Bạn đã khai mở tối đa 8/8 tầng Tụ Bảo Bồn!');
                return;
              }
              if (state.gold >= nextBowlCost) {
                setBowlHistory((prev) => [
                  `Tầng ${state.jubaopenLevel + 1}: Dâng ${nextBowlCost} Vàng → Sinh lời lớn!`,
                  ...prev.slice(0, 3),
                ]);
                const fid = Date.now();
                setBowlFxId(fid);
                setTimeout(() => setBowlFxId((cur) => (cur === fid ? null : cur)), 1600);
              }
              spinJubaopen();
            }}
            className={`mhv-btn ${state.jubaopenLevel >= 8 ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
            style={{ width: '100%', padding: 12, fontSize: 14.5 }}
          >
            {state.jubaopenLevel >= 8
              ? 'Đã Khai Mở Tối Đa 8/8 Tầng Tụ Bảo Bồn'
              : `Khai Mở Tụ Bảo Bồn (${nextBowlCost} Vàng)`}
          </button>
          {bowlHistory.length > 0 && (
            <div style={{ background: 'rgba(15,7,3,0.8)', border: '1px solid #92400e', borderRadius: 8, padding: 7, textAlign: 'left', fontSize: 10.5, color: '#fde68a' }}>
              {bowlHistory.map((h, i) => (
                <div key={i}>{h}</div>
              ))}
            </div>
          )}
          {bowlFxId && (
            <div
              key={bowlFxId}
              style={{ position: 'absolute', inset: 0, zIndex: 50, pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <SpriteFxPlayer fxKey="ui_jubaopen" width={340} height={340} fps={22} />
            </div>
          )}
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
        <div className="mhv-parchment" style={{ padding: 16, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="mhv-title" style={{ fontSize: 20 }}>TÀNG KINH CÁC • THIÊN THƯ</div>
          <img src={spriteUrl('book001_b.png')} alt="Thiên Thư" style={{ width: 84, height: 84, margin: '0 auto' }} />
          <div style={{ fontSize: 13, color: '#991b1b', fontWeight: 900 }}>
            Đang sở hữu: {state.books.length} cuốn Thiên Thư
          </div>
          <p style={{ fontSize: 12.5, color: '#5c3310', lineHeight: 1.5, fontWeight: 700 }}>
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
