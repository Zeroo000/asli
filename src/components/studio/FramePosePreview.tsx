import React, { useMemo } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';
import {
  AestheticFilter,
  CustomFrameConfig,
  FrameLayoutId,
} from '../../types/booth';
import { formatShortDate, isLightHex } from '../../utils/helpers';

interface FramePosePreviewProps {
  studioName: string;
  layoutId: FrameLayoutId;
  shots: number;
  capturedPhotos: (string | null)[];
  customFrame: CustomFrameConfig;
  currentFilter: AestheticFilter;
  cameraActive: boolean;
  onRetakeOrUploadSlot: (index: number) => void;
  onClearSlot: (index: number) => void;
}

export const FramePosePreview: React.FC<FramePosePreviewProps> = ({
  studioName,
  layoutId,
  shots,
  capturedPhotos,
  customFrame,
  currentFilter,
  cameraActive,
  onRetakeOrUploadSlot,
  onClearSlot,
}) => {
  const lightBg = isLightHex(customFrame.bgColor);
  const hasOverlay = Boolean(customFrame.uploadedFrameUrl);
  const dateLabel = useMemo(() => formatShortDate(), []);

  const cornerClass = hasOverlay
    ? 'rounded-[3px]'
    : customFrame.cornerStyle === 'sharp'
    ? 'rounded-[3px]'
    : customFrame.cornerStyle === 'rounded'
    ? 'rounded-lg'
    : 'rounded-2xl';

  const frameSizeClass =
    layoutId === 'strip-4'
      ? 'h-full max-h-[460px] max-w-full aspect-[3/7]'
      : layoutId === 'strip-3'
      ? 'h-full max-h-[440px] max-w-full aspect-[1/1.95]'
      : layoutId === 'grid-4'
      ? 'w-full max-w-[310px] max-h-full aspect-[4/4.3]'
      : 'h-full max-h-[360px] max-w-full aspect-[4/4.8]';

  const gridLayoutClass =
    layoutId === 'strip-4'
      ? 'grid-cols-1 grid-rows-4 gap-1.5'
      : layoutId === 'strip-3'
      ? 'grid-cols-1 grid-rows-3 gap-1.5'
      : layoutId === 'grid-4'
      ? 'grid-cols-2 grid-rows-2 gap-1.5'
      : 'grid-cols-1 grid-rows-1';

  const getPatternStyle = (): React.CSSProperties => {
    if (hasOverlay) return { backgroundColor: customFrame.bgColor };

    const patternTint = lightBg ? 'rgba(17,17,20,0.08)' : 'rgba(255,255,255,0.11)';
    const dotTint = lightBg ? 'rgba(17,17,20,0.13)' : 'rgba(255,255,255,0.16)';

    if (customFrame.pattern === 'checker') {
      return {
        backgroundColor: customFrame.bgColor,
        backgroundImage: `repeating-conic-gradient(${patternTint} 0% 25%, transparent 0% 50%)`,
        backgroundSize: '18px 18px',
      };
    }
    if (customFrame.pattern === 'dots') {
      return {
        backgroundColor: customFrame.bgColor,
        backgroundImage: `radial-gradient(${dotTint} 1.5px, transparent 1.5px)`,
        backgroundSize: '14px 14px',
      };
    }
    if (customFrame.pattern === 'grid') {
      return {
        backgroundColor: customFrame.bgColor,
        backgroundImage: `linear-gradient(to right, ${patternTint} 1px, transparent 1px), linear-gradient(to bottom, ${patternTint} 1px, transparent 1px)`,
        backgroundSize: '16px 16px',
      };
    }
    return { backgroundColor: customFrame.bgColor };
  };

  const showFooterText = !hasOverlay || customFrame.showTextOnUploaded;

  return (
    <div className="w-full h-full min-h-0 bg-zinc-100 rounded-xl p-2.5 sm:p-3 border border-zinc-200 flex items-center justify-center overflow-hidden">
      <div
        className={`relative ${frameSizeClass} mx-auto rounded-md shadow-md overflow-hidden flex flex-col transition-colors ${
          customFrame.pattern === 'film' && !hasOverlay ? 'px-5 py-2.5' : 'p-2.5'
        }`}
        style={getPatternStyle()}
      >
        {customFrame.pattern === 'border' && !hasOverlay && (
          <div
            className="absolute inset-1.5 border pointer-events-none"
            style={{
              borderColor: lightBg ? 'rgba(17,17,20,0.2)' : 'rgba(255,255,255,0.24)',
            }}
          />
        )}

        {customFrame.pattern === 'film' && !hasOverlay && (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-3.5 flex flex-col justify-around items-center py-2 pointer-events-none"
              style={{ backgroundColor: lightBg ? '#18181B' : '#09090B' }}
            >
              {Array.from({ length: layoutId === 'strip-4' ? 10 : 7 }).map((_, i) => (
                <span key={i} className="w-1.5 h-2 rounded-[1px] bg-[#FAFAFA]" />
              ))}
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-3.5 flex flex-col justify-around items-center py-2 pointer-events-none"
              style={{ backgroundColor: lightBg ? '#18181B' : '#09090B' }}
            >
              {Array.from({ length: layoutId === 'strip-4' ? 10 : 7 }).map((_, i) => (
                <span key={i} className="w-1.5 h-2 rounded-[1px] bg-[#FAFAFA]" />
              ))}
            </div>
          </>
        )}

        {!hasOverlay && customFrame.stickerPack === 'analog' && (
          <div
            className="shrink-0 flex items-center justify-between text-[8px] font-mono mb-1 opacity-80"
            style={{ color: customFrame.accentColor }}
          >
            <span>ISO 400 · 35MM</span>
            <span>EXP // 04</span>
          </div>
        )}

        {!hasOverlay && (customFrame.stickerPack === 'stars' || customFrame.stickerPack === 'hearts') && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-10"
            style={{ color: customFrame.accentColor }}
          >
            <span className="absolute top-1.5 left-2 text-[10px] leading-none opacity-85">
              {customFrame.stickerPack === 'stars' ? '✦' : '♥'}
            </span>
            <span className="absolute top-2 right-2 text-[9px] leading-none opacity-80">
              {customFrame.stickerPack === 'stars' ? '✦' : '♥'}
            </span>
            <span className="absolute bottom-2 right-2.5 text-[10px] leading-none opacity-85">
              {customFrame.stickerPack === 'stars' ? '✦' : '♥'}
            </span>
          </div>
        )}

        <div className={`relative z-0 flex-1 min-h-0 grid ${gridLayoutClass}`}>
          {Array.from({ length: shots }).map((_, idx) => {
            const photo = capturedPhotos[idx];
            return (
              <div
                key={idx}
                className={`relative min-h-0 h-full w-full ${cornerClass} overflow-hidden border ${
                  lightBg
                    ? 'border-black/10 bg-black/[0.05]'
                    : 'border-white/15 bg-white/[0.08]'
                }`}
              >
                {photo ? (
                  <>
                    <img
                      src={photo}
                      alt={`Pose ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      style={{ filter: currentFilter.cssFilter }}
                    />
                    {currentFilter.tintOpacity > 0 && (
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          backgroundColor: currentFilter.tintColor,
                          opacity: currentFilter.tintOpacity,
                          mixBlendMode: 'soft-light',
                        }}
                      />
                    )}
                    <div className="absolute top-1 right-1 z-20 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onRetakeOrUploadSlot(idx)}
                        aria-label={`Ulangi Pose ${idx + 1}`}
                        className="w-7 h-7 rounded-md bg-black/70 text-white flex items-center justify-center hover:bg-black/85 cursor-pointer"
                      >
                        {cameraActive ? (
                          <RefreshCw className="w-3.5 h-3.5" />
                        ) : (
                          <ImagePlus className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onClearSlot(idx)}
                        aria-label={`Hapus Pose ${idx + 1}`}
                        className="w-7 h-7 rounded-md bg-black/70 text-rose-300 flex items-center justify-center hover:bg-black/85 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRetakeOrUploadSlot(idx)}
                    className="relative z-20 w-full h-full flex flex-col items-center justify-center gap-0.5 transition-opacity hover:opacity-80 cursor-pointer"
                    style={{ color: customFrame.textColor }}
                  >
                    <span className="font-mono text-xs font-semibold tabular-nums opacity-75">
                      Pose {idx + 1}
                    </span>
                    <span className="text-[10px] opacity-55">
                      {cameraActive ? 'Ketuk Jepret' : 'Ketuk Upload'}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {customFrame.uploadedFrameUrl && (
          <img
            src={customFrame.uploadedFrameUrl}
            alt="Template frame kustom"
            className="absolute inset-0 w-full h-full object-fill pointer-events-none z-10"
          />
        )}

        {showFooterText && (
          <div
            className={`relative z-0 shrink-0 text-center ${
              layoutId === 'single-polaroid' ? 'pt-3 pb-1.5' : 'pt-2 pb-0.5'
            }`}
            style={{ color: customFrame.textColor }}
          >
            <p className="font-display text-xs font-bold leading-tight truncate">
              {customFrame.caption.trim() || studioName}
            </p>
            {customFrame.showDate && (
              <p className="mt-0.5 font-mono text-[9px] opacity-65 truncate">
                {dateLabel} · {currentFilter.name}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
