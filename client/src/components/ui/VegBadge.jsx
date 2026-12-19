import React from 'react';

export default function VegBadge({ isVeg = true, showLabel = false, size = 'sm' }) {
  const boxSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const dotSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`${boxSize} rounded-[3px] border-[1.5px] flex items-center justify-center bg-white/95 shrink-0 ${
          isVeg ? 'border-herb' : 'border-chili'
        }`}
        title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      >
        <span className={`${dotSize} rounded-full ${isVeg ? 'bg-herb' : 'bg-chili'}`} />
      </span>
      {showLabel && (
        <span
          className={`text-[11px] font-semibold ${isVeg ? 'text-herb' : 'text-chili'}`}
        >
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
}
