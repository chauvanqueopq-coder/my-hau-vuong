import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { HERO_MAP, STARTER_PROFILES, getHeroAvatar, getHeroFullBody, spriteUrl } from '../data/gameDb';
import { SpriteFxPlayer } from '../components/SpriteFxPlayer';
import { ChatModal } from './GuildAndPowerScreen';

export const HomeScreen: React.FC = () => {
  const { state, navigate, toggleMute, grantEventReward, gmApply, showToast, resetGame } = useGame();
  const [showChat, setShowChat] = useState(false);
  const [modal, setModal] = useState<'mail' | 'friends' | 'settings' | null>(null);
  const savedHome = (() => {
    try {
      return JSON.parse(localStorage.getItem('mhv_home_v1') || '{}');
    } catch {
      return {};
    }
  })();
  const [claimedMails, setClaimedMails] = useState<number[]>(savedHome.claimedMails || []);
  const [giftedFriends, setGiftedFriends] = useState<string[]>(savedHome.giftedFriends || []);
  const [newName, setNewName] = useState(state.name);
  const persistHome = (patch: Record<string, unknown>) => {
    try {
      const cur = JSON.parse(localStorage.getItem('mhv_home_v1') || '{}');
      localStorage.setItem('mhv_home_v1', JSON.stringify({ ...cur, ...patch }));
    } catch {
      // ignore
    }
  };

  const leadUid = state.formation.find(Boolean);
  const leadOwned = leadUid ? state.heroes.find((h) => h.uid === leadUid) : state.heroes[0];
  const leadDef = leadOwned ? HERO_MAP.get(leadOwned.heroId) : undefined;
  const leadCode = leadDef?.code || (STARTER_PROFILES[state.starterIdx] || STARTER_PROFILES[1]).code;

  const islandPins: {
    label: string;
    sub?: string;
    top: string;
    left: string;
    onClick: () => void;
  }[] = [
    {
      label: 'Tiến Hóa',
      sub: `${state.heroes.length} Tiên Hữu`,
      top: '23%',
      left: '20%',
      onClick: () => navigate('heroes'),
    },
    {
      label: 'Xếp Hạng',
      sub: `Bang Lv.${state.guild.level}`,
      top: '36%',
      left: '31%',
      onClick: () => navigate('guild'),
    },
    {
      label: 'Thần Miếu',
      sub: `Lv.${state.templeLevel}`,
      top: '34%',
      left: '64%',
      onClick: () => navigate('temple'),
    },
    {
      label: 'Thú Cưỡi',
      sub: 'Hành Trang',
      top: '56%',
      left: '18%',
      onClick: () => navigate('equip'),
    },
    {
      label: 'Hàng Yêu',
      sub: `Tầng ${state.liudao.floor}`,
      top: '53%',
      left: '78%',
      onClick: () => navigate('liudao'),
    },
    {
      label: 'Đấu Pháp',
      sub: `Hạng #${state.arenaRank}`,
      top: '74%',
      left: '58%',
      onClick: () => navigate('arena'),
    },
  ];

  const quickButtons = [
    { label: 'Kỳ Ngộ', sprite: 'bg_tili_04.png', onClick: () => navigate('adventure') },
    { label: 'Nhiệm Vụ', sprite: 'vn_ic_zhujiemian_19.png', onClick: () => navigate('tasks') },
    { label: 'Đoạt Bảo', sprite: 'magic001_b.png', onClick: () => navigate('duobao') },
    { label: 'Long Châu', sprite: 'item007_b.png', onClick: () => navigate('power') },
    { label: 'Chat', sprite: 'vn_ic_zhujiemian_20.png', onClick: () => setShowChat(true) },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 540,
        backgroundImage: `url(${spriteUrl('bg_shenmiao_22.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Authentic Ambient Sky-Island Effects: Gliding Immortal Crane & Soaring Bird Flock (APK uiEffect) */}
      <div
        style={{
          position: 'absolute',
          top: 52,
          left: 0,
          zIndex: 3,
          pointerEvents: 'none',
          animation: 'craneGlide 15s linear infinite',
        }}
      >
        <SpriteFxPlayer fxKey="ui_xianhecloud" width={92} height={92} fps={14} loop />
      </div>
      <div style={{ position: 'absolute', top: 62, left: '50%', transform: 'translateX(-50%)', zIndex: 2, pointerEvents: 'none', opacity: 0.88 }}>
        <SpriteFxPlayer fxKey="ui_birdae" width={400} height={210} fps={24} loop />
      </div>

      {/* Top Floating Quick-Access Row (Original Circular Icons) */}
      <div
        style={{
          position: 'relative',
          zIndex: 6,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          padding: '8px 8px 0',
          pointerEvents: 'none',
        }}
      >
        {/* Left: Event Badge + Mail / Friends / Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, pointerEvents: 'auto' }}>
          <button
            onClick={() => navigate('adventure')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                border: '2px solid #fde047',
                background: 'radial-gradient(circle, rgba(185,28,28,0.92), rgba(69,10,10,0.95))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 3px 10px rgba(0,0,0,0.55)',
              }}
            >
              <img src={spriteUrl('item005_b.png')} alt="Sự Kiện" style={{ width: 32, height: 32, objectFit: 'contain' }} />
            </div>
            <span
              style={{
                fontSize: 10,
                fontWeight: 900,
                color: '#fef08a',
                background: 'rgba(69,26,3,0.85)',
                padding: '1px 6px',
                borderRadius: 99,
                border: '1px solid #d97706',
              }}
            >
              Sự Kiện
            </span>
          </button>

          {[
            { id: 'mail' as const, label: 'Thư', sprite: 'item004_b.png' },
            { id: 'friends' as const, label: 'Bạn Bè', sprite: 'ic_005.png' },
            { id: 'settings' as const, label: 'Cài Đặt', sprite: 'item001_b.png' },
          ].map((b) => (
            <button
              key={b.id}
              onClick={() => setModal(b.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 7px 3px 4px',
                borderRadius: 99,
                border: '1.5px solid #fde047',
                background: 'linear-gradient(180deg, rgba(124,45,18,0.88), rgba(69,26,3,0.92))',
                color: '#fef08a',
                fontSize: 10,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.45)',
              }}
            >
              <img src={spriteUrl(b.sprite)} alt={b.label} style={{ width: 18, height: 18, objectFit: 'contain' }} />
              <span>{b.label}</span>
            </button>
          ))}
        </div>

        {/* Right: Vertical Stack of Authentic Quick Icons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, pointerEvents: 'auto' }}>
          {quickButtons.map((b) => (
            <button
              key={b.label}
              onClick={b.onClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 8px 3px 4px',
                borderRadius: 99,
                border: '1.5px solid #fde047',
                background: 'linear-gradient(180deg, rgba(124,45,18,0.88), rgba(69,26,3,0.92))',
                color: '#fef08a',
                fontSize: 10.5,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.45)',
              }}
            >
              <img src={spriteUrl(b.sprite)} alt={b.label} style={{ width: 22, height: 22, objectFit: 'contain' }} />
              <span>{b.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Lead Hero Standing on the Floating Temple Island (Screenshot 2) */}
      <div
        onClick={() => navigate('formation')}
        title="Chạm để vào Tiên Trận"
        style={{
          position: 'absolute',
          top: '48%',
          left: '49%',
          transform: 'translate(-50%, -50%)',
          zIndex: 4,
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <img
          src={getHeroFullBody(leadCode)}
          alt={leadDef?.name || state.name}
          className="anim-float"
          style={{
            width: 82,
            height: 108,
            objectFit: 'contain',
            filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.65))',
          }}
        />
        <span
          style={{
            marginTop: -6,
            fontSize: 9.5,
            fontWeight: 900,
            color: '#fef08a',
            background: 'rgba(45,18,6,0.82)',
            border: '1px solid #f59e0b',
            borderRadius: 99,
            padding: '0 7px',
            whiteSpace: 'nowrap',
          }}
        >
          {state.name}
        </span>
      </div>

      {/* Authentic Floating Island Wooden Signposts (Screenshot 2 style) */}
      {islandPins.map((pin) => (
        <button
          key={pin.label}
          onClick={pin.onClick}
          style={{
            position: 'absolute',
            top: pin.top,
            left: pin.left,
            transform: 'translate(-50%, -50%)',
            zIndex: 5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <div
            style={{
              padding: '5px 12px',
              borderRadius: 8,
              border: '2px solid #78350f',
              background: 'linear-gradient(180deg, #fde047 0%, #f59e0b 65%, #d97706 100%)',
              boxShadow: '0 4px 10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.85)',
              color: '#450a0a',
              fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
              fontWeight: 900,
              fontSize: 12.5,
              whiteSpace: 'nowrap',
              textShadow: '0 1px 0 rgba(255,255,255,0.65)',
            }}
          >
            {pin.label}
          </div>
          {pin.sub && (
            <span
              style={{
                marginTop: 2,
                fontSize: 9.5,
                fontWeight: 800,
                color: '#fffbeb',
                background: 'rgba(28,12,6,0.78)',
                padding: '0 6px',
                borderRadius: 99,
                border: '1px solid rgba(253,224,71,0.5)',
              }}
            >
              {pin.sub}
            </span>
          )}
          {/* Wooden Signpost Pole */}
          <div
            style={{
              width: 5,
              height: 12,
              background: 'linear-gradient(90deg, #451a03, #92400e, #451a03)',
              borderBottomLeftRadius: 2,
              borderBottomRightRadius: 2,
              marginTop: -1,
            }}
          />
        </button>
      ))}

      {showChat && <ChatModal onClose={() => setShowChat(false)} />}

      {/* HỘP THƯ (MailCell.ccbi) */}
      {modal === 'mail' && (
        <div
          style={{ position: 'absolute', inset: 0, zIndex: 70, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}
          onClick={() => setModal(null)}
        >
          <div className="mhv-parchment" style={{ width: '100%', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid #b45309', paddingBottom: 6 }}>
              <span className="mhv-title" style={{ fontSize: 16 }}>HỘP THƯ TAM GIỚI</span>
              <button onClick={() => setModal(null)} className="mhv-btn mhv-btn-dark" style={{ padding: '4px 10px', fontSize: 11 }}>Đóng</button>
            </div>
            {[
              { id: 1, title: 'Quà Khai Mở Server S1 Hoa Quả Sơn', desc: 'Tặng Đại Tiên 200 Vàng + 20.000 Bạc + 10 Thể Lực.', from: 'Hệ Thống' },
              { id: 2, title: 'Thưởng Xếp Hạng Đấu Pháp Hôm Nay', desc: 'Chúc mừng giữ vững thứ hạng trên bảng Luận Tiên!', from: 'Thiên Đình' },
              { id: 3, title: 'Lộc Thần Miếu Ban Phúc', desc: 'Tín đồ dâng hương đầy miếu, tặng thêm Công Đức.', from: 'Thần Miếu' },
            ].map((m) => {
              const done = claimedMails.includes(m.id);
              return (
                <div key={m.id} style={{ background: 'rgba(255,251,235,0.85)', border: '1px solid #b45309', borderRadius: 8, padding: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img src={spriteUrl('item004_b.png')} alt="Thư" style={{ width: 36, height: 36, objectFit: 'contain' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 900, fontSize: 12, color: '#7c2d12' }}>{m.title}</div>
                    <div style={{ fontSize: 10.5, color: '#5c3310' }}>{m.desc}</div>
                  </div>
                  <button
                    disabled={done}
                    onClick={() => {
                      const next = [...claimedMails, m.id];
                      setClaimedMails(next);
                      persistHome({ claimedMails: next });
                      grantEventReward({
                        gold: 200,
                        silver: 20000,
                        merit: 200,
                        stamina: 10,
                        message: `Đã nhận quà từ thư "${m.title}" (+200 Vàng • +20.000 Bạc • +10 TL)!`,
                      });
                    }}
                    className={`mhv-btn ${done ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
                    style={{ padding: '5px 9px', fontSize: 11, flexShrink: 0 }}
                  >
                    {done ? 'Đã nhận' : 'Nhận'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* BẠN BÈ (FriendsCell.ccbi) */}
      {modal === 'friends' && (
        <div
          style={{ position: 'absolute', inset: 0, zIndex: 70, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}
          onClick={() => setModal(null)}
        >
          <div className="mhv-parchment" style={{ width: '100%', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid #b45309', paddingBottom: 6 }}>
              <span className="mhv-title" style={{ fontSize: 16 }}>HẢO HỮU TAM GIỚI</span>
              <button onClick={() => setModal(null)} className="mhv-btn mhv-btn-dark" style={{ padding: '4px 10px', fontSize: 11 }}>Đóng</button>
            </div>
            {[
              { name: 'Tề Thiên Đại Thánh', lv: state.level + 4, code: 'friend001', power: 168500 },
              { name: 'Nhị Lang Hiển Thánh', lv: state.level + 2, code: 'friend004', power: 142000 },
              { name: 'Tử Hà Tiên Tử', lv: state.level + 1, code: 'friend015', power: 118400 },
              { name: 'Bồ Đề Tổ Sư', lv: state.level + 5, code: 'friend012', power: 194200 },
            ].map((f) => {
              const sent = giftedFriends.includes(f.name);
              return (
                <div key={f.name} style={{ background: 'rgba(255,251,235,0.85)', border: '1px solid #b45309', borderRadius: 8, padding: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img src={getHeroAvatar(f.code)} alt={f.name} style={{ width: 42, height: 42, borderRadius: '50%', border: '2px solid #b45309', objectFit: 'cover' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 900, fontSize: 12.5, color: '#7c2d12' }}>{f.name} (LV.{f.lv})</div>
                    <div style={{ fontSize: 10.5, color: '#5c3310' }}>Tiên Lực: {f.power.toLocaleString()}</div>
                  </div>
                  <button
                    disabled={sent}
                    onClick={() => {
                      const next = [...giftedFriends, f.name];
                      setGiftedFriends(next);
                      persistHome({ giftedFriends: next });
                      grantEventReward({
                        stamina: 5,
                        silver: 5000,
                        message: `Đã tặng & nhận +5 Thể Lực cùng ${f.name}!`,
                      });
                    }}
                    className={`mhv-btn ${sent ? 'mhv-btn-dark' : 'mhv-btn-gold'}`}
                    style={{ padding: '5px 8px', fontSize: 10.5 }}
                  >
                    {sent ? 'Đã tặng' : 'Tặng Thể'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CÀI ĐẶT • THÔNG BÁO • ĐỔI TÊN (GameSeting + GongGao + ChangeNameInfo) */}
      {modal === 'settings' && (
        <div
          style={{ position: 'absolute', inset: 0, zIndex: 70, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}
          onClick={() => setModal(null)}
        >
          <div className="mhv-parchment" style={{ width: '100%', padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid #b45309', paddingBottom: 6 }}>
              <span className="mhv-title" style={{ fontSize: 16 }}>CÀI ĐẶT & THÔNG BÁO</span>
              <button onClick={() => setModal(null)} className="mhv-btn mhv-btn-dark" style={{ padding: '4px 10px', fontSize: 11 }}>Đóng</button>
            </div>
            <div style={{ background: 'rgba(255,251,235,0.85)', border: '1px solid #b45309', borderRadius: 8, padding: 8, fontSize: 11.5, color: '#451a03' }}>
              <b>Thông Báo Máy Chủ S1 - Hoa Quả Sơn:</b>
              <div style={{ marginTop: 3 }}>Bản dựng chuẩn gốc Mỹ Hầu Vương 2.5.1 — Đầy đủ 160 tướng toàn thân, 46 hiệu ứng kỹ năng, 76 âm thanh gốc & 17 sự kiện.</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,251,235,0.85)', border: '1px solid #b45309', borderRadius: 8, padding: 8 }}>
              <span style={{ fontWeight: 800, fontSize: 12.5, color: '#451a03' }}>Nhạc nền & Hiệu ứng âm thanh</span>
              <button onClick={toggleMute} className="mhv-btn mhv-btn-gold" style={{ padding: '5px 12px', fontSize: 11.5 }}>
                {state.muted ? 'Đang Tắt' : 'Đang Bật'}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nhập danh hiệu mới..."
                style={{ flex: 1, padding: '6px 9px', borderRadius: 7, border: '1.5px solid #92400e', background: '#fffbeb', color: '#451a03', fontWeight: 700, fontSize: 12 }}
              />
              <button
                onClick={() => {
                  const clean = newName.trim();
                  if (clean.length < 2) {
                    showToast('Tên nhân vật cần ít nhất 2 ký tự!');
                    return;
                  }
                  gmApply((prev) => ({ ...prev, name: clean }), `Đã đổi tên thành "${clean}"!`);
                }}
                className="mhv-btn mhv-btn-gold"
                style={{ padding: '6px 10px', fontSize: 11.5 }}
              >
                Đổi Tên
              </button>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Xóa dữ liệu chơi hiện tại và tạo lại nhân vật mới?')) {
                  resetGame();
                  setModal(null);
                }
              }}
              className="mhv-btn mhv-btn-dark"
              style={{ width: '100%', padding: '7px', fontSize: 11.5 }}
            >
              Chơi Lại Từ Đầu
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
