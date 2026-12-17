import React, { useEffect, useRef } from 'react';
import {
  Camera,
  CameraOff,
  FlipHorizontal2,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCameraBooth } from '../../hooks/useCameraBooth';
import { ExternalCameraPanel } from './ExternalCameraPanel';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  studioName: string;
  onChangeStudioName: (name: string) => void;
  camera: ReturnType<typeof useCameraBooth>;
  filledCount: number;
  onBatchUploadPhotos: (files: FileList) => void;
  onLoadDemoPhotos: () => void;
  onClearPhotos: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  studioName,
  onChangeStudioName,
  camera,
  filledCount,
  onBatchUploadPhotos,
  onLoadDemoPhotos,
  onClearPhotos,
}) => {
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Studio"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onBatchUploadPhotos(e.target.files);
            onClose();
          }
          e.target.value = '';
        }}
        className="hidden"
        aria-label="Upload foto dari perangkat"
      />

      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-zinc-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-5 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111114]">Pengaturan Booth</h2>
            <p className="text-xs text-zinc-500">
              Atur nama studio, kamera utama, Sony / DSLR eksternal, dan preferensi sesi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:text-[#111114] hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Nama Studio */}
          <div className="space-y-2">
            <label
              htmlFor="studio-name-input"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-500"
            >
              Nama Studio
            </label>
            <div className="flex items-center gap-2">
              <input
                id="studio-name-input"
                type="text"
                maxLength={32}
                value={studioName}
                onChange={(e) => onChangeStudioName(e.target.value)}
                placeholder="Contoh: StudioKlip"
                className="flex-1 min-h-[44px] px-3.5 py-2 text-sm font-medium rounded-xl border border-zinc-300 bg-[#FAFAFA] text-[#111114] focus:outline-none focus:ring-2 focus:ring-[#E11D48]"
              />
              {studioName.trim() !== 'StudioKlip' && (
                <button
                  type="button"
                  onClick={() => onChangeStudioName('StudioKlip')}
                  className="min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-xl border border-zinc-300 bg-white text-zinc-700 hover:text-[#111114] cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            <p className="text-xs text-zinc-500">
              Ditampilkan di menu atas, judul default frame foto, dan nama file unduhan.
            </p>
          </div>

          {/* Sumber Foto & Kontrol Kamera */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Kamera &amp; Sumber Foto
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {camera.cameraActive ? (
                <button
                  type="button"
                  onClick={camera.stopCamera}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-zinc-300 bg-white text-[#111114] hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <CameraOff className="w-4 h-4 text-zinc-700" />
                  <span>Matikan Kamera</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => camera.startCamera()}
                  disabled={camera.cameraLoading}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-[#111114] hover:bg-zinc-800 text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Camera className="w-4 h-4" />
                  <span>{camera.cameraLoading ? 'Membuka Kamera...' : 'Nyalakan Kamera'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-zinc-300 bg-white text-[#111114] hover:border-zinc-400 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Foto</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onLoadDemoPhotos();
                  onClose();
                }}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-zinc-300 bg-white text-[#111114] hover:border-zinc-400 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#E11D48]" />
                <span>Pakai Foto Contoh</span>
              </button>

              <button
                type="button"
                disabled={filledCount === 0}
                onClick={onClearPhotos}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-zinc-300 bg-white text-zinc-700 hover:text-[#E11D48] hover:border-rose-300 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Kosongkan Pose</span>
              </button>
            </div>
          </div>

          {/* Sony / Kamera Eksternal & Tethering */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Sony / Kamera Eksternal
            </h3>
            <ExternalCameraPanel
              videoDevices={camera.videoDevices}
              selectedDeviceId={camera.selectedDeviceId}
              hdQuality={camera.hdQuality}
              tetherActive={camera.tetherActive}
              tetherDir={camera.tetherDir}
              onSelectDevice={camera.selectCameraDevice}
              onRefreshDevices={camera.refreshDevices}
              onToggleHd={camera.toggleHdQuality}
              onStartTethering={camera.startTethering}
              onStopTethering={camera.stopTethering}
            />
          </div>

          {/* Preferensi Tampilan & Suara */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Preferensi Pengambilan Foto
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => camera.setIsMirrored((v) => !v)}
                className={`min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                  camera.isMirrored
                    ? 'border-[#111114] bg-zinc-50 text-[#111114]'
                    : 'border-zinc-200 bg-white text-zinc-600'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <FlipHorizontal2 className="w-4 h-4" />
                  <span>Cermin Kamera</span>
                </span>
                <span className="text-xs font-mono">
                  {camera.isMirrored ? 'Aktif' : 'Mati'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => camera.setSoundEnabled((v) => !v)}
                className={`min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                  camera.soundEnabled
                    ? 'border-[#111114] bg-zinc-50 text-[#111114]'
                    : 'border-zinc-200 bg-white text-zinc-600'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {camera.soundEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                  <span>Suara Shutter</span>
                </span>
                <span className="text-xs font-mono">
                  {camera.soundEnabled ? 'Aktif' : 'Bisukan'}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-zinc-200 bg-[#FAFAFA] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-zinc-500">
            Semua foto diproses langsung di perangkat Anda.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2 text-sm font-semibold rounded-xl bg-[#111114] hover:bg-zinc-800 text-white cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
