import React from 'react';
import { Trash2, Upload } from 'lucide-react';
import {
  CORNER_OPTIONS,
  CUSTOM_COLOR_SWATCHES,
  FRAME_THEMES,
  PATTERN_OPTIONS,
  STICKER_OPTIONS,
} from '../../constants/frames';
import { CustomFrameConfig, FrameTheme, UploadedFrame } from '../../types/booth';

interface UploadCustomTabProps {
  customFrame: CustomFrameConfig;
  setCustomFrame: React.Dispatch<React.SetStateAction<CustomFrameConfig>>;
  uploadedFrames: UploadedFrame[];
  onTriggerFrameUpload: () => void;
  onSelectUploadedFrame: (uf: UploadedFrame) => void;
  onDeleteUploadedFrame: (id: string) => void;
  onApplyTheme: (theme: FrameTheme) => void;
}

export const UploadCustomTab: React.FC<UploadCustomTabProps> = ({
  customFrame,
  setCustomFrame,
  uploadedFrames,
  onTriggerFrameUpload,
  onSelectUploadedFrame,
  onDeleteUploadedFrame,
  onApplyTheme,
}) => {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-[#FAFAFA] p-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#111114]">
              Upload Frame Sendiri (PNG Transparan)
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Unggah desain frame dari Canva/Photoshop dengan area foto transparan agar bisa
              langsung dipilih klien.
            </p>
          </div>

          <button
            type="button"
            onClick={onTriggerFrameUpload}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Pilih File Frame</span>
          </button>
        </div>

        {uploadedFrames.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
            {uploadedFrames.map((uf) => {
              const isSelected = customFrame.uploadedFrameId === uf.id;
              return (
                <div
                  key={uf.id}
                  className={`rounded-xl border p-2.5 bg-white flex flex-col justify-between gap-2 ${
                    isSelected ? 'border-[#E11D48] ring-1 ring-[#E11D48]' : 'border-zinc-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectUploadedFrame(uf)}
                    className="h-24 rounded-lg bg-zinc-100 flex items-center justify-center overflow-hidden cursor-pointer"
                  >
                    <img
                      src={uf.dataUrl}
                      alt={uf.name}
                      className="max-h-full w-auto object-contain"
                    />
                  </button>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[#111114] truncate">{uf.name}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteUploadedFrame(uf.id)}
                      aria-label={`Hapus frame ${uf.name}`}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-[#E11D48] hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-zinc-500 bg-white border border-zinc-200 rounded-lg p-3">
            Belum ada frame unggahan. Disarankan menggunakan format PNG transparan rasio 1:3 (untuk
            Strip 4 Pose) atau 1:1 (untuk Kolase 2×2).
          </p>
        )}

        {customFrame.uploadedFrameUrl && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-200">
            <label className="min-h-[36px] inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={customFrame.showTextOnUploaded}
                onChange={(e) =>
                  setCustomFrame((prev) => ({
                    ...prev,
                    showTextOnUploaded: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-[#E11D48] rounded"
              />
              <span>Tampilkan teks judul &amp; tanggal di atas frame upload</span>
            </label>

            <button
              type="button"
              onClick={() => onApplyTheme(FRAME_THEMES[0])}
              className="text-xs font-semibold text-zinc-600 hover:text-[#111114] cursor-pointer"
            >
              Lepas Frame Upload
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-[#111114]">Kustomisasi Warna &amp; Pola Frame</h3>

        <div className="flex flex-wrap items-center gap-2.5">
          {CUSTOM_COLOR_SWATCHES.map((swatch) => (
            <button
              key={swatch.label}
              type="button"
              title={swatch.label}
              onClick={() =>
                setCustomFrame((prev) => ({
                  ...prev,
                  themeId: 'custom',
                  bgColor: swatch.bg,
                  textColor: swatch.text,
                  accentColor: swatch.accent,
                  uploadedFrameId: null,
                  uploadedFrameUrl: null,
                }))
              }
              className={`w-9 h-9 rounded-xl border cursor-pointer ${
                !customFrame.uploadedFrameId &&
                customFrame.bgColor.toLowerCase() === swatch.bg.toLowerCase()
                  ? 'ring-2 ring-[#E11D48] ring-offset-2 border-zinc-400'
                  : 'border-zinc-300'
              }`}
              style={{ backgroundColor: swatch.bg }}
              aria-label={swatch.label}
            />
          ))}
          <input
            type="color"
            aria-label="Pilih warna frame bebas"
            value={customFrame.bgColor}
            onChange={(e) =>
              setCustomFrame((prev) => ({
                ...prev,
                themeId: 'custom',
                bgColor: e.target.value,
                uploadedFrameId: null,
                uploadedFrameUrl: null,
              }))
            }
            className="w-9 h-9 rounded-xl border border-zinc-300 cursor-pointer p-0 bg-transparent"
          />
        </div>

        <div>
          <span className="text-xs font-medium text-zinc-500 block mb-2">Pola Latar</span>
          <div className="flex flex-wrap gap-2">
            {PATTERN_OPTIONS.map((pat) => (
              <button
                key={pat.id}
                type="button"
                onClick={() =>
                  setCustomFrame((prev) => ({
                    ...prev,
                    themeId: 'custom',
                    pattern: pat.id,
                    uploadedFrameId: null,
                    uploadedFrameUrl: null,
                  }))
                }
                className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border cursor-pointer ${
                  !customFrame.uploadedFrameId && customFrame.pattern === pat.id
                    ? 'bg-[#111114] text-white border-[#111114]'
                    : 'bg-white text-zinc-700 border-zinc-200'
                }`}
              >
                {pat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="text-xs font-medium text-zinc-500 block mb-2">Sudut Foto</span>
            <div className="flex flex-wrap gap-1.5">
              {CORNER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setCustomFrame((prev) => ({
                      ...prev,
                      themeId: 'custom',
                      cornerStyle: opt.id,
                      uploadedFrameId: null,
                      uploadedFrameUrl: null,
                    }))
                  }
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-xl border cursor-pointer ${
                    customFrame.cornerStyle === opt.id
                      ? 'bg-[#111114] text-white border-[#111114]'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-medium text-zinc-500 block mb-2">Stiker Vektor</span>
            <div className="flex flex-wrap gap-1.5">
              {STICKER_OPTIONS.map((stk) => (
                <button
                  key={stk.id}
                  type="button"
                  onClick={() =>
                    setCustomFrame((prev) => ({
                      ...prev,
                      themeId: 'custom',
                      stickerPack: stk.id,
                      uploadedFrameId: null,
                      uploadedFrameUrl: null,
                    }))
                  }
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-xl border cursor-pointer ${
                    customFrame.stickerPack === stk.id
                      ? 'bg-[#111114] text-white border-[#111114]'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {stk.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="min-h-[40px] inline-flex items-center gap-2.5 text-sm text-zinc-700 cursor-pointer">
          <input
            type="checkbox"
            checked={customFrame.showDate}
            onChange={(e) =>
              setCustomFrame((prev) => ({
                ...prev,
                showDate: e.target.checked,
              }))
            }
            className="w-5 h-5 accent-[#E11D48] rounded"
          />
          <span>Tampilkan Tanggal &amp; Nama Filter</span>
        </label>
      </div>
    </div>
  );
};
