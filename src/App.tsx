/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GallerySection } from './components/gallery/GallerySection';
import { Navbar } from './components/layout/Navbar';
import { CaptureStage } from './components/studio/CaptureStage';
import { CustomizeStage } from './components/studio/CustomizeStage';
import { SettingsModal } from './components/studio/SettingsModal';
import { AESTHETIC_FILTERS, DEMO_PHOTOS } from './constants/filters';
import { FRAME_LAYOUTS, FRAME_THEMES } from './constants/frames';
import { useCameraBooth } from './hooks/useCameraBooth';
import { usePersistentStore } from './hooks/usePersistentStore';
import {
  CustomFrameConfig,
  FilterId,
  FrameLayoutId,
  SavedStrip,
  UploadedFrame,
  WorkspaceView,
} from './types/booth';
import { readFileAsDataUrl } from './utils/helpers';

const STUDIO_NAME_STORAGE_KEY = 'studioklip_studio_name_v1';
const GALLERY_STORAGE_KEY = 'studioklip_gallery_v1';
const UPLOADED_FRAMES_STORAGE_KEY = 'studioklip_uploaded_frames_v1';

export default function App() {
  const [studioName, setStudioName] = usePersistentStore<string>(
    STUDIO_NAME_STORAGE_KEY,
    'StudioKlip'
  );
  const displayStudioName = studioName.trim() || 'StudioKlip';

  const [activeView, setActiveView] = useState<WorkspaceView>('capture');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [capturedPhotos, setCapturedPhotos] = useState<(string | null)[]>([...DEMO_PHOTOS]);
  const [layoutId, setLayoutId] = useState<FrameLayoutId>('strip-4');
  const [activeFilterId, setActiveFilterId] = useState<FilterId>('kodak-gold');

  const currentFilter = useMemo(
    () => AESTHETIC_FILTERS.find((f) => f.id === activeFilterId) || AESTHETIC_FILTERS[0],
    [activeFilterId]
  );

  const [grainIntensity, setGrainIntensity] = useState<number>(currentFilter.defaultGrain);
  const [vignetteEnabled, setVignetteEnabled] = useState<boolean>(currentFilter.defaultVignette);

  const [customFrame, setCustomFrame] = useState<CustomFrameConfig>({
    themeId: FRAME_THEMES[0].id,
    bgColor: FRAME_THEMES[0].bgColor,
    textColor: FRAME_THEMES[0].textColor,
    accentColor: FRAME_THEMES[0].accentColor,
    pattern: FRAME_THEMES[0].pattern,
    cornerStyle: FRAME_THEMES[0].cornerStyle,
    caption: '',
    showDate: true,
    stickerPack: FRAME_THEMES[0].stickerPack,
    uploadedFrameId: null,
    uploadedFrameUrl: null,
    showTextOnUploaded: false,
  });

  const [uploadedFrames, setUploadedFrames] = usePersistentStore<UploadedFrame[]>(
    UPLOADED_FRAMES_STORAGE_KEY,
    []
  );
  const [savedStrips, setSavedStrips] = usePersistentStore<SavedStrip[]>(
    GALLERY_STORAGE_KEY,
    []
  );

  useEffect(() => {
    document.title = `${displayStudioName} — Photo Booth Digital`;
  }, [displayStudioName]);

  const handleChangeStudioName = useCallback(
    (nextRaw: string) => {
      setStudioName(nextRaw);
    },
    [setStudioName]
  );

  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setFeedbackMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setFeedbackMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const currentLayout = useMemo(
    () => FRAME_LAYOUTS.find((l) => l.id === layoutId) || FRAME_LAYOUTS[0],
    [layoutId]
  );

  const filledCount = useMemo(
    () => capturedPhotos.slice(0, currentLayout.shots).filter(Boolean).length,
    [capturedPhotos, currentLayout.shots]
  );

  const camera = useCameraBooth({
    requiredShots: currentLayout.shots,
    capturedPhotos,
    setCapturedPhotos,
    isCaptureViewActive: activeView === 'capture',
    onNotify: showToast,
  });

  const handleBatchUploadPhotos = useCallback(
    async (files: FileList) => {
      const selectedFiles = Array.from(files).slice(0, 4);
      const results = (await Promise.all(selectedFiles.map(readFileAsDataUrl))).filter(Boolean);
      if (results.length === 0) return;

      setCapturedPhotos((prev) => {
        const next = [...prev];
        let writeIdx = 0;
        for (const res of results) {
          while (writeIdx < 4 && next[writeIdx] !== null && results.length < 4) {
            writeIdx++;
          }
          if (writeIdx < 4) {
            next[writeIdx] = res;
            writeIdx++;
          }
        }
        return next;
      });
      showToast(`${results.length} foto dimuat.`);
    },
    [showToast]
  );

  const handleLoadDemoPhotos = useCallback(() => {
    camera.cancelSequence();
    setCapturedPhotos([...DEMO_PHOTOS]);
    showToast('Foto contoh siap.');
  }, [camera, showToast]);

  const handleClearPhotos = useCallback(() => {
    camera.cancelSequence();
    setCapturedPhotos([null, null, null, null]);
    showToast('Semua pose dikosongkan.');
  }, [camera, showToast]);

  const handleResetSession = useCallback(() => {
    camera.cancelSequence();
    setCapturedPhotos([null, null, null, null]);
    setActiveView('capture');
    showToast('Sesi baru dimulai.');
  }, [camera, showToast]);

  const handleSaveToGallery = useCallback(
    (dataUrl: string, layoutName: string, filterName: string, caption: string) => {
      const formatted = new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      const newItem: SavedStrip = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dataUrl,
        createdAt: formatted,
        layoutName,
        filterName,
        caption,
      };

      setSavedStrips((prev) => [newItem, ...prev].slice(0, 48));
    },
    [setSavedStrips]
  );

  const handleDeleteStrip = useCallback(
    (id: string) => {
      setSavedStrips((prev) => prev.filter((item) => item.id !== id));
      showToast('Foto dihapus dari galeri.');
    },
    [setSavedStrips, showToast]
  );

  return (
    <div className="h-dvh w-full overflow-hidden flex flex-col bg-[#FAFAFA] text-[#111114]">
      <Navbar
        studioName={displayStudioName}
        activeView={activeView}
        onChangeView={setActiveView}
        savedCount={savedStrips.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onResetSession={handleResetSession}
      />

      <main className="flex-1 min-h-0 overflow-hidden">
        {feedbackMessage && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-[#111114] text-white text-sm font-medium shadow-lg border border-zinc-800">
            {feedbackMessage}
          </div>
        )}

        <section className={activeView === 'gallery' ? 'hidden' : 'h-full min-h-0 py-3 sm:py-4'}>
          <div className="max-w-[1280px] h-full min-h-0 mx-auto px-3 sm:px-5">
            <div className={activeView === 'capture' ? 'h-full min-h-0' : 'hidden'}>
              <CaptureStage
                studioName={displayStudioName}
                camera={camera}
                capturedPhotos={capturedPhotos}
                setCapturedPhotos={setCapturedPhotos}
                layoutId={layoutId}
                setLayoutId={setLayoutId}
                customFrame={customFrame}
                currentLayout={currentLayout}
                currentFilter={currentFilter}
                filledCount={filledCount}
                onNextStep={() => setActiveView('customize')}
                onNotify={showToast}
              />
            </div>

            {activeView === 'customize' && (
              <CustomizeStage
                studioName={displayStudioName}
                capturedPhotos={capturedPhotos}
                layoutId={layoutId}
                setLayoutId={setLayoutId}
                activeFilterId={activeFilterId}
                setActiveFilterId={setActiveFilterId}
                grainIntensity={grainIntensity}
                setGrainIntensity={setGrainIntensity}
                vignetteEnabled={vignetteEnabled}
                setVignetteEnabled={setVignetteEnabled}
                customFrame={customFrame}
                setCustomFrame={setCustomFrame}
                uploadedFrames={uploadedFrames}
                setUploadedFrames={setUploadedFrames}
                currentLayout={currentLayout}
                currentFilter={currentFilter}
                filledCount={filledCount}
                onBackToCapture={() => setActiveView('capture')}
                onSaveToGallery={handleSaveToGallery}
                onNotify={showToast}
              />
            )}
          </div>
        </section>

        {activeView === 'gallery' && (
          <GallerySection
            savedStrips={savedStrips}
            onDeleteStrip={handleDeleteStrip}
            onBackToStudio={() => setActiveView('capture')}
          />
        )}
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        studioName={studioName}
        onChangeStudioName={handleChangeStudioName}
        camera={camera}
        filledCount={filledCount}
        onBatchUploadPhotos={handleBatchUploadPhotos}
        onLoadDemoPhotos={handleLoadDemoPhotos}
        onClearPhotos={handleClearPhotos}
      />
    </div>
  );
}
