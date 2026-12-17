import React from 'react';
import { Plus } from 'lucide-react';
import { FRAME_THEMES } from '../../constants/frames';
import { CustomFrameConfig, FrameTheme, UploadedFrame } from '../../types/booth';

interface FrameCollectionTabProps {
  studioName: string;
  customFrame: CustomFrameConfig;
  setCustomFrame: React.Dispatch<React.SetStateAction<CustomFrameConfig>>;
  uploadedFrames: UploadedFrame[];
  onApplyTheme: (theme: FrameTheme) => void;
  onSelectUploadedFrame: (uf: UploadedFrame) => void;
  onOpenUploadTab: () => void;
  onTriggerFrameUpload: () => void;
}

export const FrameCollectionTab: React.FC<FrameCollectionTabProps> = ({
  studioName,
  customFrame,
  setCustomFrame,
  uploadedFrames,
  onApplyTheme,
  onSelectUploadedFrame,
  onOpenUploadTab,
  onTriggerFrameUpload,
}) => {
  return (
    <div className="space-y-5">
      {uploadedFrames.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold text-zinc-600">
              Frame Upload Sendiri ({uploadedFrames.length})
            </h3>
            <button
              type="button"
              onClick={onOpenUploadTab}
              className="text-xs font-semibold text-[#E11D48] cursor-pointer"
            >
              + Kelola Upload
            </button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
            {uploadedFrames.map((uf) => {
              const isSelected = customFrame.uploadedFrameId === uf.id;
              return (
                <button
                  key={uf.id}
                  type="button"
                  onClick={() => onSelectUploadedFrame(uf)}
                  className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#E11D48] bg-rose-50/50'
                      : 'border-zinc-200 bg-[#FAFAFA] hover:border-zinc-400'
                  }`}
                >
                  <div className="h-16 rounded-lg bg-zinc-200/70 overflow-hidden flex items-center justify-center mb-1.5">
                    <img
                      src={uf.dataUrl}
                      alt={uf.name}
                      className="max-h-full w-auto object-contain"
                    />
                  </div>
                  <p className="text-xs font-semibold text-[#111114] truncate">{uf.name}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-semibold text-zinc-600">Pilihan Frame Siap Pakai</h3>
          <button
            type="button"
            onClick={onTriggerFrameUpload}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#E11D48] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Upload Frame PNG</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {FRAME_THEMES.map((theme) => {
            const active = !customFrame.uploadedFrameId && customFrame.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onApplyTheme(theme)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#E11D48] bg-rose-50/40 ring-1 ring-[#E11D48]'
                    : 'border-zinc-200 bg-[#FAFAFA] hover:border-zinc-400'
                }`}
              >
                <div
                  className="h-14 rounded-lg p-1.5 mb-2 border flex items-center justify-center gap-1 overflow-hidden"
                  style={{
                    backgroundColor: theme.bgColor,
                    borderColor: theme.previewBorder,
                    backgroundImage:
                      theme.pattern === 'checker'
                        ? 'repeating-conic-gradient(rgba(128,128,128,0.18) 0% 25%, transparent 0% 50%)'
                        : theme.pattern === 'dots'
                        ? 'radial-gradient(rgba(128,128,128,0.28) 1.5px, transparent 1.5px)'
                        : theme.pattern === 'grid'
                        ? 'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)'
                        : undefined,
                    backgroundSize:
                      theme.pattern === 'checker'
                        ? '12px 12px'
                        : theme.pattern === 'dots'
                        ? '10px 10px'
                        : theme.pattern === 'grid'
                        ? '12px 12px'
                        : undefined,
                  }}
                >
                  <div
                    className={`w-5 h-7 bg-black/15 border border-black/10 ${
                      theme.cornerStyle === 'rounded'
                        ? 'rounded-sm'
                        : theme.cornerStyle === 'pill'
                        ? 'rounded-md'
                        : 'rounded-none'
                    }`}
                  />
                  <div
                    className={`w-5 h-7 bg-black/15 border border-black/10 ${
                      theme.cornerStyle === 'rounded'
                        ? 'rounded-sm'
                        : theme.cornerStyle === 'pill'
                        ? 'rounded-md'
                        : 'rounded-none'
                    }`}
                  />
                </div>

                <p className="text-xs font-bold text-[#111114] truncate">{theme.name}</p>
                <p className="text-[11px] text-zinc-500 truncate">{theme.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-3 border-t border-zinc-200">
        <label htmlFor="strip-caption" className="block text-xs font-semibold text-zinc-600 mb-1.5">
          Judul di Bawah Foto
        </label>
        <input
          id="strip-caption"
          type="text"
          maxLength={36}
          value={customFrame.caption}
          onChange={(e) =>
            setCustomFrame((prev) => ({ ...prev, caption: e.target.value }))
          }
          placeholder={`Default: ${studioName}`}
          className="w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl border border-zinc-300 bg-[#FAFAFA] text-[#111114] focus:outline-none focus:ring-2 focus:ring-[#E11D48]"
        />
      </div>
    </div>
  );
};
