import React, { useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  DIALOGS,
  EQUIPS,
  LEVELS,
  NPCS,
  SCENES,
  getHeroAvatar,
  spriteUrl,
} from '../data/gameDb';
import { buildEnemySquad } from '../engine/combat';
import { SpriteFxPlayer } from '../components/SpriteFxPlayer';

export const CampaignScreen: React.FC = () => {
  const { state, startBattle, finishBattle, showToast } = useGame();
  const storyScenes = useMemo(() => SCENES.filter((s) => s.type === 0), []);
  const [sceneId, setSceneId] = useState(storyScenes[0]?.id || 1);
  const [raidFxId, setRaidFxId] = useState<number | null>(null);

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
    const baseCount = chapterIndex <= 1 ? 3 : chapterIndex <= 3 ? 4 : chapterIndex <= 6 ? 5 : 6;
    const count = Math.min(8, baseCount + (lv.difficulty >= 2 ? 1 : 0));
    const chapterPowerMult =
      chapterIndex === 1
        ? 0.78 + lv.difficulty * 0.1
        : 0.92 + (chapterIndex - 1) * 0.14 + lv.difficulty * 0.1;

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
        backgroundImage: `linear-gradient(180deg, rgba(12,56,58,0.22), rgba(45,25,10,0.42)), url(${spriteUrl('bg_01.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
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
                  position: 'relative',
                  flexShrink: 0,
                  padding: '6px 12px 6px 16px',
                  borderRadius: '4px 6px 6px 4px',
                  border: active ? '2px solid #f59e0b' : '2px solid #78350f',
                  borderLeft: active ? '7px solid #facc15' : '7px solid #991b1b',
                  boxShadow: active
                    ? 'inset 0 1px 0 #fef08a, 0 3px 8px rgba(245,158,11,0.55)'
                    : 'inset 0 1px 0 rgba(255,251,235,0.4), 0 2px 4px rgba(0,0,0,0.45)',
                  background: active
                    ? 'linear-gradient(180deg, #f97316 0%, #c2410c 55%, #9a3412 100%)'
                    : 'linear-gradient(180deg, #b91c1c 0%, #7f1d1d 100%)',
                  color: active ? '#fffbeb' : '#fde68a',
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
              {/* Circular Framed Enemy Portrait (Screenshot 7 style) */}
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  border: isBoss ? '2.5px solid #fde047' : '2.5px solid #15803d',
                  overflow: 'hidden',
                  background: '#1c0f08',
                  flexShrink: 0,
                  boxShadow: isBoss
                    ? '0 0 10px rgba(250,204,21,0.65), 0 2px 5px rgba(0,0,0,0.6)'
                    : '0 2px 5px rgba(0,0,0,0.55)',
                }}
              >
                <img
                  src={getHeroAvatar(npc?.code || 'monster001')}
                  alt={lv.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {/* Clean Calligraphic Stage Name + 3-Star Progress Row (Screenshot 7) */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                    fontWeight: 900,
                    fontSize: 15,
                    color: isBoss ? '#fde047' : '#241105',
                    textShadow: isBoss ? '0 1px 3px rgba(0,0,0,0.9)' : '0 1px 0 rgba(255,251,235,0.55)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {lv.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 2 }}>
                  {[1, 2, 3].map((s) => (
                    <span
                      key={s}
                      style={{
                        fontSize: 15,
                        lineHeight: 1,
                        color: stars >= s ? '#facc15' : isBoss ? 'rgba(255,255,255,0.28)' : 'rgba(120,53,15,0.32)',
                        textShadow: stars >= s ? '0 1px 2px #78350f' : 'none',
                      }}
                    >
                      ★
                    </span>
                  ))}
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: isBoss ? '#fecaca' : '#5c3310',
                      marginLeft: 4,
                    }}
                  >
                    Lv.{lv.lv} • {lv.stamina} TL
                  </span>
                </div>
              </div>

              {/* Golden-Wood "Đánh" + "Càn Quét" Buttons (Screenshot 7 + Raid.ccbi) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
                <button
                  onClick={() => launchStage(lv)}
                  style={{
                    minWidth: 78,
                    padding: stars >= 3 ? '6px 12px' : '9px 14px',
                    borderRadius: 6,
                    border: '2px solid #78350f',
                    boxShadow: 'inset 0 1px 0 rgba(255,251,235,0.85), 0 2px 5px rgba(0,0,0,0.48)',
                    background: 'linear-gradient(180deg, #fde047 0%, #f59e0b 55%, #d97706 100%)',
                    color: '#451a03',
                    fontFamily: 'Playfair Display, Be Vietnam Pro, serif',
                    fontWeight: 900,
                    fontSize: 14,
                    textShadow: '0 1px 0 rgba(255,255,255,0.65)',
                    cursor: 'pointer',
                  }}
                >
                  Đánh
                </button>
                {stars >= 3 && (
                  <button
                    onClick={() => {
                      const times = state.stamina >= lv.stamina * 5 ? 5 : 1;
                      if (state.stamina < lv.stamina) {
                        showToast('Không đủ Thể lực để Càn Quét!');
                        return;
                      }
                      const chapterIndex = Math.max(1, storyScenes.findIndex((s) => s.id === sceneId) + 1);
                      finishBattle(
                        {
                          mode: 'campaign',
                          title: lv.name,
                          subtitle: lv.groupName,
                          bgIndex: sceneId,
                          levelId: lv.id,
                          staminaCost: lv.stamina * times,
                          rewards: {
                            coin: Math.round(lv.coin * (1 + (chapterIndex - 1) * 0.15)) * times,
                            exp: Math.round(lv.exp * (1 + (chapterIndex - 1) * 0.12)) * times,
                            merit: ((lv.difficulty >= 1 ? 45 : 20) + chapterIndex * 8) * times,
                          },
                          enemies: [],
                        },
                        true,
                        3
                      );
                      showToast(`Càn Quét x${times} "${lv.name}" thành công!`);
                      const rid = Date.now();
                      setRaidFxId(rid);
                      setTimeout(() => setRaidFxId((cur) => (cur === rid ? null : cur)), 2000);
                    }}
                    style={{
                      minWidth: 78,
                      padding: '4px 8px',
                      borderRadius: 6,
                      border: '1.5px solid #166534',
                      background: 'linear-gradient(180deg, #22c55e 0%, #15803d 100%)',
                      color: '#fffbeb',
                      fontWeight: 900,
                      fontSize: 11,
                      cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.4)',
                    }}
                  >
                    Càn Quét {state.stamina >= lv.stamina * 5 ? 'x5' : 'x1'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {raidFxId && (
        <div
          key={raidFxId}
          style={{ position: 'absolute', inset: 0, zIndex: 80, pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <SpriteFxPlayer fxKey="ui_raid" width={340} height={340} fps={28} />
        </div>
      )}
    </div>
  );
};
