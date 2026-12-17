import React from 'react';
import { Settings } from 'lucide-react';
import { WorkspaceView } from '../../types/booth';

interface NavbarProps {
  studioName: string;
  activeView: WorkspaceView;
  onChangeView: (view: WorkspaceView) => void;
  savedCount: number;
  onOpenSettings: () => void;
  onResetSession: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  studioName,
  activeView,
  onChangeView,
  savedCount,
  onOpenSettings,
  onResetSession,
}) => {
  return (
    <header className="shrink-0 z-40 bg-[#FAFAFA]/95 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 sm:gap-6">
        <button
          type="button"
          onClick={() => onChangeView('capture')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#111114] whitespace-nowrap shrink-0 cursor-pointer max-w-[140px] sm:max-w-[220px] truncate"
        >
          {studioName}
        </button>

        <nav
          aria-label="Langkah bilik foto"
          className="flex items-center gap-3 sm:gap-7 text-xs sm:text-sm font-medium overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => onChangeView('capture')}
            className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeView === 'capture'
                ? 'text-[#111114] font-semibold border-[#E11D48]'
                : 'text-zinc-500 border-transparent hover:text-[#111114]'
            }`}
          >
            1. Ambil Foto
          </button>
          <button
            type="button"
            onClick={() => onChangeView('customize')}
            className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeView === 'customize'
                ? 'text-[#111114] font-semibold border-[#E11D48]'
                : 'text-zinc-500 border-transparent hover:text-[#111114]'
            }`}
          >
            2. Frame &amp; Filter
          </button>
          <button
            type="button"
            onClick={() => onChangeView('gallery')}
            className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 tabular-nums ${
              activeView === 'gallery'
                ? 'text-[#111114] font-semibold border-[#E11D48]'
                : 'text-zinc-500 border-transparent hover:text-[#111114]'
            }`}
          >
            3. Galeri ({savedCount})
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Buka Pengaturan"
            title="Pengaturan"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-[#111114] bg-white border border-zinc-300 hover:border-zinc-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings className="w-4 h-4 text-zinc-600" />
            <span className="hidden sm:inline">Pengaturan</span>
          </button>

          <button
            type="button"
            onClick={onResetSession}
            className="min-h-[40px] px-2.5 sm:px-4 py-2 text-xs font-semibold text-[#111114] bg-white border border-zinc-300 hover:border-zinc-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sesi Baru
          </button>
        </div>
      </div>
    </header>
  );
};
