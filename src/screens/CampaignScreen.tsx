import React, { useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  DIALOGS,
  EQUIPS,
  LEVELS,
  NPCS,
  SCENES,
  getHeroAvatar,
  rawUrl,
} from '../data/gameDb';
import { buildEnemySquad } from '../engine/combat';

export const CampaignScreen: React.FC = () => {
  const { state, startBattle, showToast } = useGame();
  const storyScenes = useMemo(() => SCENES.filter((s) => s.type === 0), []);
  const [sceneId, setSceneId] = useState(storyScenes[0]?.id || 1);

  const stageList = useMemo(
    () => LEVELS.filter((lv) => lv.groupId === sceneId),
    [sceneId]
  );

  const launchStage = (lv: (typeof LEVELS)[number]) => {
    if (state.stamina < lv.stamina) {
      showToast('Không đủ Thể lực! Hãy ăn Bàn Đào hoặc mua Thể Lực trong Thương Thành.');
      return;
    }
    const chapterIndex = Math.max(1, storyScenes.findIndex((s) => s.id === sceneId) + 1);
    const baseCount = chapterIndex <= 1 ? 3 : chapterIndex <= 3 ? 5 : chapterIndex <= 6 ? 6 : 7;
    const count = Math.min(8, baseCount + (lv.difficulty >= 2 ? 2 : lv.difficulty === 1 ? 1 : 0));
    const chapterPowerMult =
      chapterIndex === 1
        ? 1.15 + lv.difficulty * 0.15
        : 1.45 + (chapterIndex - 1) * 0.34 + Math.pow(chapterIndex - 1, 1.35) * 0.16;

    const enemies = buildEnemySquad(lv.npcId, lv.lv, count, lv.difficulty, chapterPowerMult);
    const dropEquip =
      lv.difficulty >= 2 && Math.random() < 0.45
        ? EQUIPS[Math.floor(Math.random() * Math.min(25, EQUIPS.length))].id
        : undefined;

    startBattle({
      mode: 'campaign',
      title: lv.name,
      subtitle: `${lv.groupName} • Chương ${chapterIndex} • Đề nghị Lv.${lv.lv}`,
      bgIndex: sceneId,
      levelId: lv.id,
      staminaCost: lv.stamina,
      rewards: {
        coin: Math.round(lv.coin * (1 + (chapterIndex - 1) * 0.15)),
        exp: Math.round(lv.exp * (1 + (chapterIndex - 1) * 0.12)),
        merit: (lv.difficulty >= 1 ? 45 : 20) + chapterIndex * 8,
        dollar: lv.difficulty >= 2 && !state.clearedLevels[lv.id] ? 60 + chapterIndex * 5 : 0,
        dropEquipId: dropEquip,
      },
      enemies,
      dialogs: DIALOGS[String(lv.id)],
    });
  };

  return (
    <div
      style={{
        minHeight: '100%',
        backgroundImage: `linear-gradient(180deg, rgba(62,38,20,0.88), rgba(38,21,10,0.95)), url(${rawUrl('ui/task/disable/bg_fuben_06.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '8px 6px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      {/* Classic Horizontal Scroll Roller Chapter Bar (exact match to screenshot) */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          background: 'linear-gradient(180deg, #ede0c8 0%, #d4be98 55%, #b89a6e 100%)',
          borderTop: '2px solid #5c3a1a',
          borderBottom: '2.5px solid #452810',
          borderRadius: 6,
          padding: '6px 12px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,250,240,0.85)',
        }}
      >
        {/* Left Scroll Roller Rod */}
        <div
          style={{
            position: 'absolute',
            left: 2,
            top: -3,
            bottom: -3,
            width: 8,
            borderRadius: 4,
            background: 'linear-gradient(90deg, #991b1b 0%, #f5efe2 35%, #d6c29f 70%, #7f1d1d 100%)',
            border: '1px solid #3f1d0b',
            boxShadow: '1px 0 3px rgba(0,0,0,0.5)',
          }}
        />
        {/* Right Scroll Roller Rod */}
        <div
          style={{
            position: 'absolute',
            right: 2,
            top: -3,
            bottom: -3,
            width: 8,
            borderRadius: 4,
            background: 'linear-gradient(90deg, #7f1d1d 0%, #f5efe2 35%, #d6c29f 70%, #991b1b 100%)',
            border: '1px solid #3f1d0b',
            boxShadow: '-1px 0 3px rgba(0,0,0,0.5)',
          }}
        />

        <div
          style={{
            display: 'flex',
            gap: 6,
            overflowX: 'auto',
            scrollbarWidth: 'none',
            width: '100%',
            padding: '1px 2px',
          }}
        >
          {storyScenes.map((sc) => {
            const active = sc.id === sceneId;
            return (
              <button
                key={sc.id}
                onClick={() => setSceneId(sc.id)}
                style={{
                  flexShrink: 0,
                  padding: '6px 12px',
                  borderRadius: 5,
                  border: active ? '2px solid #f59e0b' : '2px solid #57534e',
                  boxShadow: active
                    ? 'inset 0 0 0 1px #fef08a, 0 2px 5px rgba(0,0,0,0.55)'
                    : 'inset 0 0 0 1px #a8a29e, 0 2px 4px rgba(0,0,0,0.45)',
                  background: active
                    ? 'linear-gradient(180deg, #991b1b 0%, #6b1111 100%)'
                    : 'linear-gradient(180deg, #b87c3e 0%, #8c5522 100%)',
                  color: active ? '#fde047' : '#fffbeb',
                  fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                  fontWeight: 900,
                  fontSize: 12.5,
                  textShadow: '0 1px 2px rgba(0,0,0,0.85)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {sc.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Wooden Planks List (exact match to screenshot: light wood normal rows, crimson Boss row) */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 7,
          padding: '6px 5px',
          background: 'rgba(26, 13, 6, 0.72)',
          border: '2px solid #4a2810',
          borderRadius: 8,
          boxShadow: 'inset 0 0 16px rgba(0,0,0,0.65)',
        }}
      >
        {stageList.map((lv) => {
          const stars = state.clearedLevels[lv.id] || 0;
          const npc = NPCS[String(lv.npcId)];
          const isBoss = lv.difficulty >= 2;
          return (
            <div
              key={lv.id}
              style={{
                position: 'relative',
                padding: '7px 10px 7px 8px',
                borderRadius: 6,
                border: isBoss ? '2px solid #dc2626' : '2px solid #784c1b',
                background: isBoss
                  ? 'linear-gradient(180deg, #991b1b 0%, #6e1111 52%, #4a0a0a 100%)'
                  : 'linear-gradient(180deg, #e7cfa8 0%, #d5b483 52%, #c29b64 100%)',
                boxShadow: isBoss
                  ? 'inset 0 1px 0 rgba(254,202,202,0.3), 0 3px 6px rgba(0,0,0,0.55)'
                  : 'inset 0 1px 0 rgba(255,251,235,0.7), 0 3px 6px rgba(0,0,0,0.45)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              {/* Square Framed Enemy Portrait */}
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 6,
                  border: isBoss ? '2px solid #fde047' : '2px solid #451a03',
                  overflow: 'hidden',
                  background: '#1c0f08',
                  flexShrink: 0,
                  boxShadow: '0 2px 5px rgba(0,0,0,0.55)',
                }}
              >
                <img
                  src={getHeroAvatar(npc?.code || 'monster001')}
                  alt={lv.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {/* Clean Calligraphic Stage Name + Subtle Stamina/Reward Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                    fontWeight: 900,
                    fontSize: 15.5,
                    color: isBoss ? '#fde047' : '#241105',
                    textShadow: isBoss ? '0 1px 3px rgba(0,0,0,0.9)' : '0 1px 0 rgba(255,251,235,0.55)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {lv.name}
                </div>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: isBoss ? '#fecaca' : '#5c3310',
                    marginTop: 2,
                  }}
                >
                  Lv.{lv.lv} • +{lv.coin.toLocaleString()} Bạc • Tốn {lv.stamina} Thể Lực
                </div>
              </div>

              {/* Classic Bevelled "Đánh" Button with Stars Floating on Top Edge */}
              <div style={{ position: 'relative', flexShrink: 0, paddingTop: 6 }}>
                {stars > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -4,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      display: 'flex',
                      gap: 1,
                      fontSize: 14,
                      color: '#facc15',
                      textShadow: '0 1px 2px #000, 0 0 4px rgba(0,0,0,0.85)',
                      lineHeight: 1,
                      zIndex: 3,
                      pointerEvents: 'none',
                    }}
                  >
                    {'★'.repeat(stars)}
                  </div>
                )}
                <button
                  onClick={() => launchStage(lv)}
                  style={{
                    minWidth: 82,
                    padding: '8px 14px',
                    borderRadius: 5,
                    border: '2.5px solid #57534e',
                    boxShadow: 'inset 0 1px 0 rgba(254,240,138,0.6), 0 2px 5px rgba(0,0,0,0.55)',
                    background: 'linear-gradient(180deg, #c27829 0%, #8f4e14 60%, #6b3609 100%)',
                    color: '#fffbeb',
                    fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                    fontWeight: 900,
                    fontSize: 14.5,
                    textShadow: '0 1px 2px #000',
                    cursor: 'pointer',
                  }}
                >
                  Đánh
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
