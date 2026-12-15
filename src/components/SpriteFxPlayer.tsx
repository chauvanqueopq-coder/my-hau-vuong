import React, { useEffect, useRef } from 'react';
import battleFxRaw from '../data/generated/battleFxManifest.json';

interface FxFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  ox: number;
  oy: number;
  sw: number;
  sh: number;
}

interface FxEntry {
  sheet: string;
  frames: FxFrame[];
}

export const BATTLE_FX_MANIFEST = battleFxRaw as Record<string, FxEntry>;
export type BattleFxKey = keyof typeof BATTLE_FX_MANIFEST;

const SHEET_CACHE = new Map<string, HTMLImageElement>();

function loadSheet(url: string, cb: (img: HTMLImageElement) => void) {
  const cached = SHEET_CACHE.get(url);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    cb(cached);
    return;
  }
  const img = cached || new Image();
  SHEET_CACHE.set(url, img);
  const onLoad = () => cb(img);
  if (img.complete && img.naturalWidth > 0) {
    cb(img);
  } else {
    img.addEventListener('load', onLoad, { once: true });
    if (!img.src) img.src = url;
  }
}

export function pickSkillFxKey(skillName?: string, element?: number): string {
  const s = (skillName || '').toLowerCase();
  if (s.includes('định hải') || s.includes('kim cô') || s.includes('như ý bổng')) return 'dinghaib';
  if (s.includes('hồ lô')) return 'hulu';
  if (s.includes('hỗn thiên')) return 'huntian';
  if (s.includes('càn khôn')) return 'qiankun';
  if (s.includes('hỗn nguyên') || s.includes('kim đấu')) return 'hunyuan';
  if (s.includes('chiếu yêu') || s.includes('kính')) return 'zhaoyaojing';
  if (s.includes('lạc hồn')) return 'luohunzhong';
  if (s.includes('khổn tiên') || s.includes('thằng')) return 'kunxian';
  if (s.includes('kim giao') || s.includes('tiễn')) return 'jinjiao';
  if (s.includes('trấn hồn')) return 'zhenhun';
  if (s.includes('lạc bảo') || s.includes('kim tiền')) return 'luobao';
  if (s.includes('độn long')) return 'dunlong';
  if (s.includes('định phong')) return 'dingfeng';
  if (s.includes('hoàng kim')) return 'huangjin';
  if (s.includes('kim bát') || s.includes('bát vàng')) return 'jinnao';
  if (s.includes('tứ tượng')) return 'sixiang';
  if (s.includes('liệt thiên')) return 'lietian';
  if (s.includes('thất tinh') || s.includes('thất sát')) return 'qishi';
  if (s.includes('thủy hỏa')) return 'shuihuo';
  if (s.includes('phù dao')) return 'fuyao';
  if (s.includes('nhân chủng')) return 'renzhong';
  if (s.includes('toản tâm') || s.includes('đinh')) return 'zuanxin';
  if (s.includes('tử kim linh') || s.includes('linh')) return 'zijin';
  if (s.includes('cương thôn')) return 'gangtun';
  if (s.includes('kim thân')) return 'jinshen';
  if (s.includes('quỷ trụ') || s.includes('quỷ')) return 'guizhu';
  if (s.includes('như lai') || s.includes('phật chưởng') || s.includes('thần chưởng')) return 'rulai';
  if (s.includes('phổ độ') || s.includes('liên hoa') || s.includes('tịnh thủy') || s.includes('phật')) return 'pudu';
  if (s.includes('cửu long') || s.includes('thần hỏa')) return 'jiulong';
  if (s.includes('hỏa') || s.includes('viêm') || s.includes('lửa') || s.includes('tam muội')) return 'sanwei';
  if (s.includes('vạn lôi')) return 'wanlei';
  if (s.includes('lôi') || s.includes('sét') || s.includes('điện')) return 'wulei';
  if (s.includes('thủy') || s.includes('hải') || s.includes('băng') || s.includes('sóng')) return 'shuiman';
  if (s.includes('ba tiêu') || s.includes('quạt') || s.includes('cuồng phong') || s.includes('phong')) return 'bajiaoshan';
  if (s.includes('bảo liên') || s.includes('đăng')) return 'baoliandeng';
  if (s.includes('diệt thế') || s.includes('hắc liên') || s.includes('ma khí') || s.includes('ma vực')) return 'mieshi';
  if (s.includes('khổ hải') || s.includes('u minh') || s.includes('âm')) return 'kuhai';
  if (s.includes('trảm') || s.includes('kiếm') || s.includes('đao')) return 'zhanxian';
  if (s.includes('phiên thiên') || s.includes('ấn')) return 'fantian';
  if (s.includes('bài sơn') || s.includes('sơn') || s.includes('bổng')) return 'paishan';
  if (s.includes('hỗn độn') || s.includes('chung')) return 'hundun';
  if (s.includes('nhật') || s.includes('nguyệt')) return 'riyue';
  if (s.includes('tam đầu')) return 'santou';
  if (s.includes('âm dương') || s.includes('bát quái')) return 'yinyang';

  if (element === 1) return 'sanwei';
  if (element === 2) return 'wulei';
  if (element === 3) return 'pudu';
  return 'dinghaib';
}

interface SpriteFxPlayerProps {
  fxKey: string;
  width?: number;
  height?: number;
  fps?: number;
  flipX?: boolean;
  loop?: boolean;
  style?: React.CSSProperties;
}

export const SpriteFxPlayer: React.FC<SpriteFxPlayerProps> = ({
  fxKey,
  width = 320,
  height = 320,
  fps = 22,
  flipX = false,
  loop = false,
  style,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const entry = BATTLE_FX_MANIFEST[fxKey];
    const canvas = canvasRef.current;
    if (!entry || !canvas || entry.frames.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let cancelled = false;
    const frameDur = 1000 / fps;

    const playableFrames = entry.frames.filter((fr) => fr.w > 0 && fr.h > 0);
    if (playableFrames.length === 0) return;

    loadSheet(entry.sheet, (img) => {
      if (cancelled) return;
      const startTime = performance.now();

      const draw = (now: number) => {
        if (cancelled) return;
        const rawIdx = Math.floor((now - startTime) / frameDur);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!loop && rawIdx >= playableFrames.length) {
          return;
        }
        const idx = loop ? rawIdx % playableFrames.length : rawIdx;

        const f = playableFrames[idx];
        if (f && f.w > 0 && f.h > 0) {
          const scale = Math.min(canvas.width / Math.max(1, f.sw), canvas.height / Math.max(1, f.sh));

          ctx.save();
          ctx.translate(canvas.width / 2, canvas.height / 2);
          if (flipX) ctx.scale(-1, 1);
          ctx.scale(scale, scale);
          ctx.translate(f.ox, -f.oy);

          if (f.r) {
            // Cocos2d TexturePacker rotated=true: stored 90deg clockwise as (f.h x f.w)
            ctx.rotate(-Math.PI / 2);
            ctx.drawImage(img, f.x, f.y, f.h, f.w, -f.h / 2, -f.w / 2, f.h, f.w);
          } else {
            ctx.drawImage(img, f.x, f.y, f.w, f.h, -f.w / 2, -f.h / 2, f.w, f.h);
          }
          ctx.restore();
        }

        rafId = requestAnimationFrame(draw);
      };

      rafId = requestAnimationFrame(draw);
    });

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [fxKey, fps, flipX, loop]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
};
