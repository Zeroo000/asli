import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  FlipHorizontal2,
  FolderSync,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FRAME_LAYOUTS } from '../../constants/frames';
import { useCameraBooth } from '../../hooks/useCameraBooth';
import {
  AestheticFilter,
  CustomFrameConfig,
  FrameLayout,
  FrameLayoutId,
} from '../../types/booth';
import { readFileAsDataUrl } from '../../utils/helpers';
import { FramePosePreview } from './FramePosePreview';

interface CaptureStageProps {
  studioName: string;
  camera: ReturnType<typeof useCameraBooth>;
  capturedPhotos: (string | null)[];
  setCapturedPhotos: React.Dispatch<React.SetStateAction<(string | null)[]>>;
  layoutId: FrameLayoutId;
  setLayoutId: React.Dispatch<React.SetStateAction<FrameLayoutId>>;
  customFrame: CustomFrameConfig;
  currentLayout: FrameLayout;
  currentFilter: AestheticFilter;
  filledCount: number;
  onNextStep: () => void;
  onNotify: (message: string) => void;
}

export const CaptureStage: React.FC<CaptureStageProps> = ({
  studioName,
  camera,
  capturedPhotos,
  setCapturedPhotos,
  layoutId,
  setLayoutId,
  customFrame,
  currentLayout,
  currentFilter,
  filledCount,
  onNextStep,
  onNotify,
}) => {
  const slotUploadRef = useRef<HTMLInputElement | null>(null);
  const [targetSlotForUpload, setTargetSlotForUpload] = useState(0);

  const handleSlotUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const dataUrl = await readFileAsDataUrl(file);
    if (dataUrl) {
      setCapturedPhotos((prev) => {
        const next = [...prev];
        next[targetSlotForUpload] = dataUrl;
        return next;
      });
      onNotify(`Pose ${targetSlotForUpload + 1} diperbarui.`);
    }
  };

  return (
    <div className="h-full min-h-0 grid grid-cols-1 grid-rows-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:grid-rows-1 md:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
      <input
        ref={slotUploadRef}
        type="file"
        accept="image/*"
        onChange={handleSlotUpload}
        className="hidden"
        aria-label="Upload foto untuk slot terpilih"
      />

      {/* Main Clean Camera Viewfinder (8 cols on tablet+) */}
      <div className="md:col-span-8 h-full min-h-0 rounded-2xl bg-white border border-zinc-200 p-3 sm:p-4 flex flex-col">
        <div className="flex-1 min-h-0 rounded-xl bg-[#0B0B0D] overflow-hidden relative flex items-center justify-center">
          <video
            ref={camera.videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transition-all duration-150 ${
              camera.cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
            } ${camera.isMirrored ? '-scale-x-100' : ''}`}
            style={{ filter: currentFilter.cssFilter }}
          />

          {camera.cameraActive && currentFilter.tintOpacity > 0 && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundColor: currentFilter.tintColor,
                opacity: currentFilter.tintOpacity,
                mixBlendMode: 'soft-light',
              }}
            />
          )}

          {camera.cameraActive && (
            <div className="absolute top-3 inset-x-3 flex items-center justify-between">
              <span className="px-3 py-1.5 rounded-lg bg-black/65 text-white font-mono text-xs sm:text-sm tabular-nums">
                Pose {Math.min(filledCount, currentLayout.shots)} / {currentLayout.shots}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => camera.setIsMirrored((v) => !v)}
                  title="Cermin Kamera"
                  aria-label="Cermin Kamera"
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    camera.isMirrored
                      ? 'bg-white text-[#111114]'
                      : 'bg-black/65 text-white hover:bg-black/80'
                  }`}
                >
                  <FlipHorizontal2 className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => camera.setSoundEnabled((v) => !v)}
                  title={camera.soundEnabled ? 'Bisukan Suara' : 'Aktifkan Suara'}
                  aria-label={camera.soundEnabled ? 'Bisukan Suara' : 'Aktifkan Suara'}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-black/65 text-white hover:bg-black/80 transition-colors cursor-pointer"
                >
                  {camera.soundEnabled ? (
                    <Volume2 className="w-5 h-5" />
                  ) : (
                    <VolumeX className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          )}

          {!camera.cameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              {camera.tetherActive && camera.tetherDir ? (
                <>
                  <FolderSync className="w-10 h-10 text-[#E11D48] mb-3" />
                  <p className="font-display text-lg font-semibold text-white">
                    Tethering Aktif · {camera.tetherDir.name}
                  </p>
                  <p className="mt-1.5 text-sm text-zinc-400 max-w-sm">
                    Tekan tombol shutter kamera Sony / DSLR Anda untuk mengisi pose otomatis.
                  </p>
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={camera.stopTethering}
                      className="min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-xl bg-zinc-800 text-white cursor-pointer"
                    >
                      Hentikan Tethering
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Camera className="w-10 h-10 text-zinc-400 mb-3" />
                  <p className="font-display text-lg font-semibold text-white">
                    {camera.cameraError ? 'Kamera Belum Aktif' : 'Siap Berpose?'}
                  </p>
                  <p className="mt-1.5 text-sm text-zinc-400 max-w-sm">
                    {camera.cameraError || 'Ketuk tombol di bawah untuk mulai menyalakan kamera.'}
                  </p>
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => camera.startCamera()}
                      disabled={camera.cameraLoading}
                      className="min-h-[48px] px-7 py-3 text-sm font-semibold rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {camera.cameraLoading ? 'Menghubungkan...' : 'Nyalakan Kamera'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {camera.countdownDisplay !== null && (
            <div className="absolute inset-0 bg-black/35 flex items-center justify-center pointer-events-none">
              <span className="font-display text-8xl sm:text-9xl font-bold text-white tabular-nums">
                {camera.countdownDisplay}
              </span>
            </div>
          )}

          <div
            className={`absolute inset-0 bg-white pointer-events-none transition-opacity duration-200 ${
              camera.flashActive ? 'opacity-90' : 'opacity-0'
            }`}
          />
        </div>

        {/* Timer & Big Shutter Bar */}
        <div className="shrink-0 mt-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-zinc-600">Timer:</span>
            <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-xl">
              {[
                { val: 0, label: '0s' },
                { val: 3, label: '3s' },
                { val: 5, label: '5s' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  disabled={camera.isCapturingSequence}
                  onClick={() => camera.setCountdownSeconds(opt.val)}
                  className={`min-h-[42px] px-4 py-1.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                    camera.countdownSeconds === opt.val
                      ? 'bg-white text-[#111114] shadow-xs'
                      : 'text-zinc-600 hover:text-[#111114]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {camera.isCapturingSequence ? (
            <button
              type="button"
              onClick={camera.cancelSequence}
              className="min-h-[52px] px-6 py-3 text-base font-semibold rounded-xl bg-zinc-900 text-white cursor-pointer"
            >
              Batalkan Hitungan
            </button>
          ) : (
            <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end">
              <button
                type="button"
                disabled={!camera.cameraActive}
                onClick={() => camera.shootSingle()}
                className="min-h-[52px] px-5 py-3 text-sm font-semibold rounded-xl border border-zinc-300 bg-white text-[#111114] disabled:opacity-40 cursor-pointer"
              >
                1 Foto
              </button>
              <button
                type="button"
                disabled={!camera.cameraActive}
                onClick={camera.shootAutoSequence}
                className="min-h-[52px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-7 py-3 text-base font-semibold rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white disabled:opacity-40 transition-colors cursor-pointer"
              >
                <Camera className="w-5 h-5" />
                <span>
                  {filledCount >= currentLayout.shots
                    ? 'Foto Ulang Semua'
                    : `Mulai Foto (${currentLayout.shots} Pose)`}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel (4 cols on tablet+): Template Frame Pose Preview + Next Step CTA */}
      <div className="md:col-span-4 h-full min-h-0 rounded-2xl bg-white border border-zinc-200 p-3 sm:p-4 flex flex-col gap-3">
        <div className="shrink-0 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#111114]">
            Hasil Pose ({filledCount}/{currentLayout.shots})
          </h2>
          {filledCount > 0 && (
            <button
              type="button"
              onClick={() => setCapturedPhotos([null, null, null, null])}
              className="min-h-[36px] px-2 text-xs font-semibold text-zinc-500 hover:text-[#E11D48] cursor-pointer"
            >
              Hapus Semua
            </button>
          )}
        </div>

        <div className="shrink-0 grid grid-cols-4 md:grid-cols-2 gap-1.5">
          {FRAME_LAYOUTS.map((layout) => (
            <button
              key={layout.id}
              type="button"
              onClick={() => setLayoutId(layout.id)}
              className={`min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                layout.id === layoutId
                  ? 'bg-[#111114] text-white border-[#111114]'
                  : 'bg-[#FAFAFA] text-zinc-700 border-zinc-200 hover:border-zinc-400'
              }`}
            >
              {layout.name}
            </button>
          ))}
        </div>

        <div className="flex-1 min-h-0">
          <FramePosePreview
            studioName={studioName}
            layoutId={layoutId}
            shots={currentLayout.shots}
            capturedPhotos={capturedPhotos}
            customFrame={customFrame}
            currentFilter={currentFilter}
            cameraActive={camera.cameraActive}
            onRetakeOrUploadSlot={(idx) => {
              if (camera.cameraActive) {
                camera.shootSingle(idx);
              } else {
                setTargetSlotForUpload(idx);
                slotUploadRef.current?.click();
              }
            }}
            onClearSlot={(idx) =>
              setCapturedPhotos((prev) => {
                const next = [...prev];
                next[idx] = null;
                return next;
              })
            }
          />
        </div>

        <button
          type="button"
          onClick={onNextStep}
          className="shrink-0 w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 px-5 py-3 text-base font-semibold rounded-xl bg-[#111114] hover:bg-zinc-800 text-white transition-colors cursor-pointer"
        >
          <span>Pilih Frame &amp; Filter</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
