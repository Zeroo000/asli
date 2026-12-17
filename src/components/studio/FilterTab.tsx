import React from 'react';
import { AESTHETIC_FILTERS, DEMO_PHOTOS } from '../../constants/filters';
import { AestheticFilter, FilterId } from '../../types/booth';

interface FilterTabProps {
  activeFilterId: FilterId;
  previewPhoto: string | null;
  grainIntensity: number;
  vignetteEnabled: boolean;
  onSelectFilter: (flt: AestheticFilter) => void;
  onChangeGrain: (val: number) => void;
  onToggleVignette: (val: boolean) => void;
}

export const FilterTab: React.FC<FilterTabProps> = ({
  activeFilterId,
  previewPhoto,
  grainIntensity,
  vignetteEnabled,
  onSelectFilter,
  onChangeGrain,
  onToggleVignette,
}) => {
  const sampleImg = previewPhoto || DEMO_PHOTOS[0];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {AESTHETIC_FILTERS.map((flt) => {
          const active = flt.id === activeFilterId;
          return (
            <button
              key={flt.id}
              type="button"
              onClick={() => onSelectFilter(flt)}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#E11D48] bg-rose-50/40 ring-1 ring-[#E11D48]'
                  : 'border-zinc-200 bg-[#FAFAFA] hover:border-zinc-400'
              }`}
            >
              <div className="aspect-[4/3] rounded-lg overflow-hidden bg-zinc-200 mb-2">
                <img
                  src={sampleImg}
                  alt={`Pratinjau filter ${flt.name}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  style={{ filter: flt.cssFilter }}
                />
              </div>
              <p className="text-xs font-bold text-[#111114] truncate">{flt.name}</p>
              <p className="text-[11px] text-zinc-500 truncate">{flt.subtitle}</p>
            </button>
          );
        })}
      </div>

      <div className="pt-4 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-8">
          <div className="flex justify-between text-xs font-semibold text-zinc-700 mb-1.5">
            <span>Butiran Film Analog (Grain)</span>
            <span className="font-mono tabular-nums">{grainIntensity}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={75}
            step={5}
            value={grainIntensity}
            onChange={(e) => onChangeGrain(Number(e.target.value))}
            className="w-full h-2 accent-[#E11D48] cursor-pointer"
          />
        </div>

        <div className="sm:col-span-4 flex sm:justify-end">
          <label className="min-h-[44px] inline-flex items-center gap-2.5 text-sm font-medium text-[#111114] cursor-pointer">
            <input
              type="checkbox"
              checked={vignetteEnabled}
              onChange={(e) => onToggleVignette(e.target.checked)}
              className="w-5 h-5 accent-[#E11D48] rounded"
            />
            <span>Vignette Tepi</span>
          </label>
        </div>
      </div>
    </div>
  );
};
