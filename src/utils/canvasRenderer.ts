import {
  AestheticFilter,
  CustomFrameConfig,
  FrameLayoutId,
  StickerPackId,
} from '../types/booth';
import { formatShortDate, isLightHex } from './helpers';

interface RenderStripOptions {
  photos: string[];
  layoutId: FrameLayoutId;
  frame: CustomFrameConfig;
  filter: AestheticFilter;
  grainIntensity: number;
  vignetteEnabled: boolean;
  studioName?: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawBackgroundPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: CustomFrameConfig
) {
  ctx.fillStyle = frame.bgColor;
  ctx.fillRect(0, 0, width, height);

  const lightBg = isLightHex(frame.bgColor);

  if (frame.pattern === 'border') {
    ctx.save();
    ctx.strokeStyle = lightBg ? 'rgba(17, 17, 20, 0.22)' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, width - 36, height - 36);
    ctx.lineWidth = 1;
    ctx.strokeRect(26, 26, width - 52, height - 52);
    ctx.restore();
  } else if (frame.pattern === 'checker') {
    const size = 44;
    ctx.fillStyle = lightBg ? 'rgba(17, 17, 20, 0.08)' : 'rgba(255, 255, 255, 0.09)';
    for (let y = 0; y < height; y += size) {
      for (let x = 0; x < width; x += size) {
        if ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 0) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  } else if (frame.pattern === 'dots') {
    const spacing = 36;
    ctx.fillStyle = lightBg ? 'rgba(17, 17, 20, 0.1)' : 'rgba(255, 255, 255, 0.14)';
    for (let y = 18; y < height; y += spacing) {
      for (let x = 18; x < width; x += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (frame.pattern === 'grid') {
    const step = 42;
    ctx.strokeStyle = lightBg ? 'rgba(17, 17, 20, 0.08)' : 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.5;
    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  } else if (frame.pattern === 'film') {
    ctx.fillStyle = lightBg ? '#18181B' : '#09090B';
    ctx.fillRect(0, 0, 34, height);
    ctx.fillRect(width - 34, 0, 34, height);

    ctx.fillStyle = '#FAFAFA';
    const holeW = 14;
    const holeH = 22;
    for (let y = 26; y < height - 26; y += 46) {
      drawRoundedRectPath(ctx, 10, y, holeW, holeH, 3);
      ctx.fill();
      drawRoundedRectPath(ctx, width - 24, y, holeW, holeH, 3);
      ctx.fill();
    }
  }
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  color: string
) {
  const innerR = outerR * 0.34;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMinimalHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(0, topCurveHeight);
  ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
  ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.15, 0, size);
  ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.15, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
  ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStickers(
  ctx: CanvasRenderingContext2D,
  stickerPack: StickerPackId,
  width: number,
  height: number,
  footerTop: number,
  frame: CustomFrameConfig
) {
  if (stickerPack === 'none') return;

  if (stickerPack === 'stars') {
    drawFourPointStar(ctx, 42, 42, 16, frame.accentColor);
    drawFourPointStar(ctx, width - 48, 52, 12, frame.accentColor);
    drawFourPointStar(ctx, width - 54, footerTop - 16, 15, frame.accentColor);
    drawFourPointStar(ctx, 50, height - 48, 11, frame.accentColor);
  } else if (stickerPack === 'hearts') {
    drawMinimalHeart(ctx, 46, 30, 22, frame.accentColor);
    drawMinimalHeart(ctx, width - 46, 36, 18, frame.accentColor);
    drawMinimalHeart(ctx, width - 52, height - 66, 20, frame.accentColor);
  } else if (stickerPack === 'analog') {
    ctx.save();
    ctx.fillStyle = frame.accentColor;
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ISO 400 · 35MM', 44, 34);
    ctx.textAlign = 'right';
    ctx.fillText('EXP // 04', width - 44, 34);
    ctx.restore();
  }
}

function applyFilmGrain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  intensity: number
) {
  if (intensity <= 0) return;
  const grainCanvas = document.createElement('canvas');
  const gw = 160;
  const gh = 120;
  grainCanvas.width = gw;
  grainCanvas.height = gh;
  const gctx = grainCanvas.getContext('2d');
  if (!gctx) return;

  const imgData = gctx.createImageData(gw, gh);
  const data = imgData.data;
  const alpha = Math.min(48, Math.round((intensity / 100) * 44));

  for (let i = 0; i < data.length; i += 4) {
    const shade = Math.random() * 255;
    data[i] = shade;
    data[i + 1] = shade;
    data[i + 2] = shade;
    data[i + 3] = alpha;
  }
  gctx.putImageData(imgData, 0, 0);

  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  const pattern = ctx.createPattern(grainCanvas, 'repeat');
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

export async function renderPhotoStrip({
  photos,
  layoutId,
  frame,
  filter,
  grainIntensity,
  vignetteEnabled,
  studioName = 'StudioKlip',
}: RenderStripOptions): Promise<string> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak didukung di browser ini.');

  let overlayImg: HTMLImageElement | null = null;
  if (frame.uploadedFrameUrl) {
    try {
      overlayImg = await loadImage(frame.uploadedFrameUrl);
    } catch {
      overlayImg = null;
    }
  }

  let width = 720;
  let height = 2200;
  let cols = 1;
  let rows = 4;

  if (layoutId === 'strip-4') {
    width = 720;
    cols = 1;
    rows = 4;
  } else if (layoutId === 'strip-3') {
    width = 720;
    cols = 1;
    rows = 3;
  } else if (layoutId === 'grid-4') {
    width = 1080;
    cols = 2;
    rows = 2;
  } else if (layoutId === 'single-polaroid') {
    width = 860;
    cols = 1;
    rows = 1;
  }

  const paddingX = frame.pattern === 'film' && !overlayImg ? 58 : 44;
  const paddingTop = 52;
  const gap = 24;
  let footerHeight = layoutId === 'single-polaroid' ? 210 : 148;

  const photoW = Math.round((width - paddingX * 2 - (cols - 1) * gap) / cols);
  let photoH =
    layoutId === 'strip-4'
      ? Math.round(photoW * 0.72)
      : layoutId === 'strip-3'
      ? Math.round(photoW * 0.78)
      : layoutId === 'grid-4'
      ? Math.round(photoW * 0.85)
      : Math.round(photoW * 1.02);

  if (overlayImg && overlayImg.naturalWidth > 0 && overlayImg.naturalHeight > 0) {
    width = layoutId === 'grid-4' ? 1080 : 760;
    height = Math.round(width * (overlayImg.naturalHeight / overlayImg.naturalWidth));
    if (!frame.showTextOnUploaded) {
      footerHeight = Math.round(height * 0.1);
    }
    const usableH = Math.max(200, height - paddingTop - footerHeight);
    photoH = Math.round((usableH - (rows - 1) * gap) / rows);
  } else {
    height = paddingTop + rows * photoH + (rows - 1) * gap + footerHeight;
  }

  const finalPhotoW = Math.round((width - paddingX * 2 - (cols - 1) * gap) / cols);

  canvas.width = width;
  canvas.height = height;

  drawBackgroundPattern(ctx, width, height, frame);

  const cornerRadius = overlayImg
    ? 6
    : frame.cornerStyle === 'sharp'
    ? 4
    : frame.cornerStyle === 'rounded'
    ? 18
    : 34;

  const targetCount = cols * rows;
  const loadedImages: (HTMLImageElement | null)[] = await Promise.all(
    Array.from({ length: targetCount }).map(async (_, idx) => {
      const src = photos[idx];
      if (!src) return null;
      try {
        return await loadImage(src);
      } catch {
        return null;
      }
    })
  );

  for (let i = 0; i < targetCount; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = paddingX + col * (finalPhotoW + gap);
    const y = paddingTop + row * (photoH + gap);

    ctx.save();
    drawRoundedRectPath(ctx, x, y, finalPhotoW, photoH, cornerRadius);
    ctx.clip();

    const img = loadedImages[i];
    if (img) {
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = finalPhotoW / photoH;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (imgAspect > boxAspect) {
        sw = img.naturalHeight * boxAspect;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / boxAspect;
        sy = (img.naturalHeight - sh) / 2;
      }

      ctx.filter = filter.cssFilter;
      ctx.drawImage(img, sx, sy, sw, sh, x, y, finalPhotoW, photoH);
      ctx.filter = 'none';

      if (filter.tintOpacity > 0) {
        ctx.save();
        ctx.globalCompositeOperation = filter.tintBlend;
        ctx.globalAlpha = filter.tintOpacity;
        ctx.fillStyle = filter.tintColor;
        ctx.fillRect(x, y, finalPhotoW, photoH);
        ctx.restore();
      }

      if (grainIntensity > 0) {
        applyFilmGrain(ctx, x, y, finalPhotoW, photoH, grainIntensity);
      }

      if (vignetteEnabled) {
        const grad = ctx.createRadialGradient(
          x + finalPhotoW / 2,
          y + photoH / 2,
          finalPhotoW * 0.25,
          x + finalPhotoW / 2,
          y + photoH / 2,
          finalPhotoW * 0.78
        );
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.38)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, finalPhotoW, photoH);
      }
    } else {
      ctx.fillStyle = isLightHex(frame.bgColor)
        ? 'rgba(17,17,20,0.06)'
        : 'rgba(255,255,255,0.08)';
      ctx.fillRect(x, y, finalPhotoW, photoH);
      ctx.fillStyle = frame.textColor;
      ctx.globalAlpha = 0.45;
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Pose ${i + 1}`, x + finalPhotoW / 2, y + photoH / 2 + 8);
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    if (!overlayImg) {
      ctx.save();
      drawRoundedRectPath(ctx, x, y, finalPhotoW, photoH, cornerRadius);
      ctx.strokeStyle = isLightHex(frame.bgColor)
        ? 'rgba(17,17,20,0.12)'
        : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  if (overlayImg) {
    ctx.drawImage(overlayImg, 0, 0, width, height);
  } else {
    const footerTop = paddingTop + rows * photoH + (rows - 1) * gap;
    drawStickers(ctx, frame.stickerPack, width, height, footerTop, frame);
  }

  const shouldDrawText = !overlayImg || frame.showTextOnUploaded;
  if (shouldDrawText) {
    const footerTop = paddingTop + rows * photoH + (rows - 1) * gap;
    const captionY = footerTop + (layoutId === 'single-polaroid' ? 92 : 66);
    const titleText = frame.caption.trim() || studioName;

    ctx.save();
    ctx.fillStyle = frame.textColor;
    ctx.textAlign = 'center';
    ctx.font = '700 34px "Bricolage Grotesque", sans-serif';
    ctx.fillText(titleText, width / 2, captionY, width - paddingX * 2);

    if (frame.showDate) {
      ctx.globalAlpha = 0.65;
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText(`${formatShortDate()} · ${filter.name}`, width / 2, captionY + 34);
    }
    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}
