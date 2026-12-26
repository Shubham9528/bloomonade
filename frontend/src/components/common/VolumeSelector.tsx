import React from 'react';
import type { VolumeOption } from '../../data/folkData';

interface VolumeSelectorProps {
  options: VolumeOption[];
  value: string;
  onChange: (option: VolumeOption) => void;
}

export function VolumeSelector({
  options,
  value,
  onChange,
}: VolumeSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Choose volume"
      className="flex flex-wrap gap-2 sm:gap-2.5"
    >
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`${opt.value} — ${isSelected ? 'selected' : 'not selected'}`}
            onClick={() => onChange(opt)}
            className={`inline-flex items-center justify-center px-3 py-2 rounded-lg border text-[12px] sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isSelected
                ? 'bg-[#3D8A9C] text-white border-[#3D8A9C]'
                : 'bg-white text-[#111111] border-[#111111]/20 hover:border-[#3D8A9C]'
            }`}
          >
            {opt.value}
          </button>
        );
      })}
    </div>
  );
}
