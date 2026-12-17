import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Download, Save } from 'lucide-react';
import { AESTHETIC_FILTERS } from '../../constants/filters';
import { FRAME_LAYOUTS, FRAME_THEMES } from '../../constants/frames';
import {
  AestheticFilter,
  CustomFrameConfig,
  FilterId,
  FrameLayout,
  FrameLayoutId,
  FrameTheme,
  UploadedFrame,
} from '../../types/booth';
import { renderPhotoStrip } from '../../utils/canvasRenderer';
import { readFileAsDataUrl, triggerFileDownload } from '../../utils/helpers';
import { FilterTab } from './FilterTab';
import { FrameCollectionTab } from './FrameCollectionTab';
import { UploadCustomTab } from './UploadCustomTab';

interface CustomizeStageProps {
  studioName: string;
  capturedPhotos: (string | null)[];
  layoutId: FrameLayoutId;
  setLayoutId: React.Dispatch<React.SetStateAction<FrameLayoutId>>;
  activeFilterId: FilterId;
  setActiveFilterId: React.Dispatch<React.SetStateAction<FilterId>>;
  grainIntensity: number;
  setGrainIntensity: React.Dispatch<React.SetStateAction<number>>;
  vignetteEnabled: boolean;
  setVignetteEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  customFrame: CustomFrameConfig;
  setCustomFrame: React.Dispatch<React.SetStateAction<CustomFrameConfig>>;
  uploadedFrames: UploadedFrame[];
  setUploadedFrames: React.Dispatch<React.SetStateAction<UploadedFrame[]>>;
  currentLayout: FrameLayout;
  currentFilter: AestheticFilter;
  filledCount: number;
  onBackToCapture: () => void;
  onSaveToGallery: (
    stripDataUrl: string,
    layoutName: string,
    filterName: string,
    caption: string
  ) => void;
  onNotify: (message: string) => void;
}

export const CustomizeStage: React.FC<CustomizeStageProps> = ({
  studioName,
  capturedPhotos,
  layoutId,
  setLayoutId,
  activeFilterId,
  setActiveFilterId,
  grainIntensity,
  setGrainIntensity,
  vignetteEnabled,
  setVignetteEnabled,
  customFrame,
  setCustomFrame,
  uploadedFrames,
  setUploadedFrames,
  currentLayout,
  currentFilter,
  filledCount,
  onBackToCapture,
  onSaveToGallery,
  onNotify,
}) => {
  const frameUploadInputRef = useRef<HTMLInputElement | null>(null);
  const [customizeTab, setCustomizeTab] = useState<'frames' | 'filters' | 'upload'>('frames');
  const [renderedStripUrl, setRenderedStripUrl] = useState<string>('');
  const [isRenderingStrip, setIsRenderingStrip] = useState(false);

  const handleFilterChange = (flt: AestheticFilter) => {
    setActiveFilterId(flt.id);
    setGrainIntensity(flt.defaultGrain);
    setVignetteEnabled(flt.defaultVignette);
  };

  const applyThemePreset = (theme: FrameTheme) => {
    setCustomFrame((prev) => ({
      ...prev,
      themeId: theme.id,
      bgColor: theme.bgColor,
      textColor: theme.textColor,
      accentColor: theme.accentColor,
      pattern: theme.pattern,
      cornerStyle: theme.cornerStyle,
      stickerPack: theme.stickerPack,
      uploadedFrameId: null,
      uploadedFrameUrl: null,
    }));
  };

  const handleFrameUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    e.target.value = '';

    const items = await Promise.all(
      fileList.map(async (file) => {
        const dataUrl = await readFileAsDataUrl(file);
        const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 28) || 'Frame Kustom';
        return {
          id: `uf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          dataUrl,
          createdAt: new Date().toLocaleDateString('id-ID'),
        };
      })
    );

    const valid = items.filter((item) => Boolean(item.dataUrl));
    if (valid.length === 0) return;

    setUploadedFrames((prev) => [...valid, ...prev].slice(0, 20));
    const first = valid[0];
    setCustomFrame((prev) => ({
      ...prev,
      themeId: 'uploaded',
      uploadedFrameId: first.id,
      uploadedFrameUrl: first.dataUrl,
    }));
    onNotify(`${valid.length} frame PNG berhasil diunggah dan diterapkan.`);
  };

  const handleSelectUploadedFrame = (uf: UploadedFrame) => {
    setCustomFrame((prev) => ({
      ...prev,
      themeId: 'uploaded',
      uploadedFrameId: uf.id,
      uploadedFrameUrl: uf.dataUrl,
    }));
  };

  const handleDeleteUploadedFrame = (id: string) => {
    setUploadedFrames((prev) => prev.filter((item) => item.id !== id));
    if (customFrame.uploadedFrameId === id) {
      applyThemePreset(FRAME_THEMES[0]);
    }
    onNotify('Frame unggahan dihapus.');
  };

  useEffect(() => {
    let cancelled = false;
    setIsRenderingStrip(true);

    const timer = window.setTimeout(async () => {
      try {
        const activePhotos = capturedPhotos
          .slice(0, currentLayout.shots)
          .map((p) => p || '');
        const url = await renderPhotoStrip({
          photos: activePhotos,
          layoutId,
          frame: customFrame,
          filter: currentFilter,
          grainIntensity,
          vignetteEnabled,
          studioName,
        });
        if (!cancelled) {
          setRenderedStripUrl(url);
        }
      } catch {
        // Ignore transient render errors
      } finally {
        if (!cancelled) setIsRenderingStrip(false);
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    capturedPhotos,
    currentLayout.shots,
    layoutId,
    customFrame,
    currentFilter,
    grainIntensity,
    vignetteEnabled,
    studioName,
  ]);

  const handleDownloadStrip = () => {
    if (!renderedStripUrl) return;
    const stamp = new Date().toISOString().slice(0, 10);
    const safeSlug = (studioName.trim() || 'StudioKlip').replace(/[^a-zA-Z0-9_-]+/g, '-');
    triggerFileDownload(renderedStripUrl, `${safeSlug}-${layoutId}-${stamp}.png`);
    onNotify('Foto strip berhasil diunduh.');
  };

  const handleSaveStrip = () => {
    if (!renderedStripUrl || filledCount === 0) {
      onNotify('Ambil atau unggah foto dulu sebelum menyimpan.');
      return;
    }
    onSaveToGallery(
      renderedStripUrl,
      currentLayout.name,
      currentFilter.name,
      customFrame.caption.trim() || studioName
    );
    onNotify('Tersimpan di Galeri.');
  };

  return (
    <div className="h-full min-h-0 grid grid-cols-1 grid-rows-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:grid-rows-1 md:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
      <input
        ref={frameUploadInputRef}
        type="file"
        accept="image/png,image/webp,image/*"
        multiple
        onChange={handleFrameUpload}
        className="hidden"
        aria-label="Upload frame PNG kustom"
      />

      {/* LEFT (5 cols): Strip Preview + Primary Actions */}
      <div className="md:col-span-5 h-full min-h-0 rounded-2xl bg-white border border-zinc-200 p-3 sm:p-4 flex flex-col">
        <div className="shrink-0 flex items-center justify-between mb-2.5">
          <button
            type="button"
            onClick={onBackToCapture}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-700 hover:text-[#111114] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Kamera</span>
          </button>
          <span className="font-mono text-xs text-zinc-500">
            {isRenderingStrip ? 'Memproses...' : 'Siap Unduh'}
          </span>
        </div>

        <div className="flex-1 min-h-0 bg-zinc-100 rounded-xl p-3 flex items-center justify-center border border-zinc-200 overflow-hidden">
          {renderedStripUrl ? (
            <img
              src={renderedStripUrl}
              alt="Pratinjau strip foto Anda"
              className="max-h-full max-w-full w-auto h-auto rounded-md shadow-md object-contain"
            />
          ) : (
            <p className="text-sm text-zinc-500">Menyiapkan pratinjau...</p>
          )}
        </div>

        <div className="shrink-0 mt-3 grid grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadStrip}
            disabled={!renderedStripUrl}
            className="col-span-3 min-h-[52px] inline-flex items-center justify-center gap-2 px-4 py-3 text-base font-semibold rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            <span>Unduh PNG</span>
          </button>

          <button
            type="button"
            onClick={handleSaveStrip}
            disabled={!renderedStripUrl || filledCount === 0}
            className="col-span-2 min-h-[52px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-xl bg-[#111114] hover:bg-zinc-800 text-white transition-colors cursor-pointer disabled:opacity-45"
          >
            <Save className="w-4 h-4" />
            <span>Simpan</span>
          </button>
        </div>
      </div>

      {/* RIGHT (7 cols): Clean 3-Tab Customizer with internal scroll */}
      <div className="md:col-span-7 h-full min-h-0 rounded-2xl bg-white border border-zinc-200 p-3 sm:p-4 flex flex-col">
        <div className="shrink-0 space-y-3 pb-3 border-b border-zinc-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-500 whitespace-nowrap">
              Tata Letak Cetak
            </span>
            <div className="grid grid-cols-4 gap-1.5 w-full sm:w-auto">
              {FRAME_LAYOUTS.map((layout) => (
                <button
                  key={layout.id}
                  type="button"
                  onClick={() => setLayoutId(layout.id)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                    layout.id === layoutId
                      ? 'bg-[#111114] text-white border-[#111114]'
                      : 'bg-[#FAFAFA] text-zinc-700 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  {layout.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
            <button
              type="button"
              onClick={() => setCustomizeTab('frames')}
              className={`min-h-[42px] px-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                customizeTab === 'frames'
                  ? 'bg-white text-[#111114] shadow-xs'
                  : 'text-zinc-600 hover:text-[#111114]'
              }`}
            >
              Koleksi Frame ({FRAME_THEMES.length + uploadedFrames.length})
            </button>
            <button
              type="button"
              onClick={() => setCustomizeTab('filters')}
              className={`min-h-[42px] px-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                customizeTab === 'filters'
                  ? 'bg-white text-[#111114] shadow-xs'
                  : 'text-zinc-600 hover:text-[#111114]'
              }`}
            >
              Filter Estetis ({AESTHETIC_FILTERS.length})
            </button>
            <button
              type="button"
              onClick={() => setCustomizeTab('upload')}
              className={`min-h-[42px] px-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                customizeTab === 'upload'
                  ? 'bg-white text-[#111114] shadow-xs'
                  : 'text-zinc-600 hover:text-[#111114]'
              }`}
            >
              Upload &amp; Kustom
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto pt-3 pr-1">
          {customizeTab === 'frames' && (
            <FrameCollectionTab
              studioName={studioName}
              customFrame={customFrame}
              setCustomFrame={setCustomFrame}
              uploadedFrames={uploadedFrames}
              onApplyTheme={applyThemePreset}
              onSelectUploadedFrame={handleSelectUploadedFrame}
              onOpenUploadTab={() => setCustomizeTab('upload')}
              onTriggerFrameUpload={() => frameUploadInputRef.current?.click()}
            />
          )}

          {customizeTab === 'filters' && (
            <FilterTab
              activeFilterId={activeFilterId}
              previewPhoto={capturedPhotos[0]}
              grainIntensity={grainIntensity}
              vignetteEnabled={vignetteEnabled}
              onSelectFilter={handleFilterChange}
              onChangeGrain={setGrainIntensity}
              onToggleVignette={setVignetteEnabled}
            />
          )}

          {customizeTab === 'upload' && (
            <UploadCustomTab
              customFrame={customFrame}
              setCustomFrame={setCustomFrame}
              uploadedFrames={uploadedFrames}
              onTriggerFrameUpload={() => frameUploadInputRef.current?.click()}
              onSelectUploadedFrame={handleSelectUploadedFrame}
              onDeleteUploadedFrame={handleDeleteUploadedFrame}
              onApplyTheme={applyThemePreset}
            />
          )}
        </div>
      </div>
    </div>
  );
};
