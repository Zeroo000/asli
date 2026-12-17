import React from 'react';
import { FolderSync, RefreshCw } from 'lucide-react';
import { DirectoryHandleLike, VideoDeviceItem } from '../../types/booth';

interface ExternalCameraPanelProps {
  videoDevices: VideoDeviceItem[];
  selectedDeviceId: string;
  hdQuality: boolean;
  tetherActive: boolean;
  tetherDir: DirectoryHandleLike | null;
  onSelectDevice: (deviceId: string) => void;
  onRefreshDevices: () => void;
  onToggleHd: () => void;
  onStartTethering: () => void;
  onStopTethering: () => void;
  onClose?: () => void;
}

export const ExternalCameraPanel: React.FC<ExternalCameraPanelProps> = ({
  videoDevices,
  selectedDeviceId,
  hdQuality,
  tetherActive,
  tetherDir,
  onSelectDevice,
  onRefreshDevices,
  onToggleHd,
  onStartTethering,
  onStopTethering,
  onClose,
}) => {
  return (
    <div className="rounded-xl border border-zinc-200 bg-[#FAFAFA] p-4 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#111114]">
          Kamera Eksternal (Sony a6000 / DSLR / Capture Card)
        </h3>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-3 text-xs font-semibold text-zinc-600 hover:text-[#111114] cursor-pointer"
          >
            Tutup
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <div className="sm:col-span-7">
          <label
            htmlFor="external-camera-select"
            className="block text-xs font-medium text-zinc-700 mb-1"
          >
            Pilih Perangkat Kamera (USB / HDMI Capture / Imaging Edge)
          </label>
          <select
            id="external-camera-select"
            value={selectedDeviceId}
            onChange={(e) => onSelectDevice(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-zinc-300 bg-white text-[#111114] focus:outline-none focus:ring-2 focus:ring-[#E11D48]"
          >
            {videoDevices.length === 0 ? (
              <option value="">Klik Kamera atau Segarkan</option>
            ) : (
              videoDevices.map((dev) => (
                <option key={dev.deviceId} value={dev.deviceId}>
                  {dev.label} {dev.isExternal ? '(Eksternal)' : ''}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="sm:col-span-5 flex items-center gap-2">
          <button
            type="button"
            onClick={onRefreshDevices}
            className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-zinc-300 bg-white text-[#111114] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Segarkan</span>
          </button>

          <button
            type="button"
            onClick={onToggleHd}
            className={`min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-xl border cursor-pointer ${
              hdQuality
                ? 'bg-[#111114] text-white border-[#111114]'
                : 'bg-white text-zinc-700 border-zinc-300'
            }`}
          >
            {hdQuality ? '1080p' : '720p'}
          </button>
        </div>
      </div>

      <div className="pt-3 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-zinc-600">
          <strong className="text-[#111114]">Mode Tethering Folder (24MP):</strong>{' '}
          {tetherActive && tetherDir
            ? `Aktif memantau folder "${tetherDir.name}".`
            : 'Hubungkan folder Sony Imaging Edge Remote agar foto otomatis masuk.'}
        </div>

        {tetherActive ? (
          <button
            type="button"
            onClick={onStopTethering}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#E11D48] text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderSync className="w-4 h-4" />
            <span>Hentikan Tethering</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartTethering}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#111114] text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderSync className="w-4 h-4" />
            <span>Folder Tethering</span>
          </button>
        )}
      </div>
    </div>
  );
};
