import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, Trash2, X } from 'lucide-react';
import { SavedStrip } from '../../types/booth';
import { triggerFileDownload } from '../../utils/helpers';

interface GallerySectionProps {
  savedStrips: SavedStrip[];
  onDeleteStrip: (id: string) => void;
  onBackToStudio: () => void;
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  savedStrips,
  onDeleteStrip,
  onBackToStudio,
}) => {
  const [selectedStrip, setSelectedStrip] = useState<SavedStrip | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedStrip(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleDownload = (strip: SavedStrip) => {
    triggerFileDownload(
      strip.dataUrl,
      `${strip.caption.replace(/\s+/g, '-')}-${strip.id.slice(0, 6)}.png`
    );
  };

  return (
    <section id="galeri" className="h-full min-h-0 bg-[#FAFAFA] py-3 sm:py-4">
      <div className="max-w-[1280px] h-full min-h-0 mx-auto px-3 sm:px-5 flex flex-col">
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToStudio}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl border border-zinc-300 bg-white text-[#111114] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111114]">
                Galeri Tersimpan
              </h2>
              <p className="text-xs text-zinc-500 tabular-nums">
                {savedStrips.length} foto tersimpan di perangkat ini
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
          {savedStrips.length === 0 ? (
            <div className="h-full rounded-2xl border border-zinc-200 bg-white p-6 flex flex-col items-center justify-center text-center">
              <h3 className="font-display text-lg font-bold text-[#111114]">
                Belum Ada Foto Tersimpan
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 max-w-md mx-auto">
                Ambil foto dan tekan tombol Simpan di halaman Frame &amp; Filter untuk melihatnya di
                sini.
              </p>
              <button
                type="button"
                onClick={onBackToStudio}
                className="mt-5 min-h-[48px] px-6 py-3 text-sm font-semibold rounded-xl bg-[#E11D48] text-white cursor-pointer"
              >
                Mulai Ambil Foto
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-2">
              {savedStrips.map((strip) => (
                <div
                  key={strip.id}
                  className="rounded-2xl bg-white border border-zinc-200 p-3.5 flex flex-col justify-between"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedStrip(strip)}
                    className="bg-zinc-100 rounded-xl p-3 h-56 flex items-center justify-center overflow-hidden mb-3 cursor-pointer"
                  >
                    <img
                      src={strip.dataUrl}
                      alt={`Strip foto ${strip.caption}`}
                      className="max-h-full w-auto object-contain rounded shadow-xs"
                    />
                  </button>

                  <div>
                    <p className="font-display text-sm font-bold text-[#111114] truncate">
                      {strip.caption}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 truncate">
                      {strip.layoutName} · {strip.filterName}
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownload(strip)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-100 text-[#111114] hover:bg-zinc-200 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Unduh</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteStrip(strip.id)}
                        aria-label={`Hapus strip ${strip.caption}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-500 hover:text-[#E11D48] hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedStrip && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedStrip.caption}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setSelectedStrip(null)}
        >
          <div
            className="relative max-w-xl w-full bg-white rounded-2xl p-6 shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedStrip(null)}
              aria-label="Tutup pratinjau"
              className="absolute top-4 right-4 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:text-[#111114] hover:bg-zinc-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-zinc-100 rounded-xl p-4 w-full flex items-center justify-center max-h-[65vh]">
              <img
                src={selectedStrip.dataUrl}
                alt={selectedStrip.caption}
                className="max-h-[58vh] w-auto object-contain rounded shadow-md"
              />
            </div>

            <div className="w-full mt-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#111114]">
                  {selectedStrip.caption}
                </h3>
                <p className="text-xs text-zinc-500">
                  {selectedStrip.layoutName} · {selectedStrip.filterName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleDownload(selectedStrip)}
                className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
