import React from 'react';
import { Link } from 'react-router-dom';

export default function BrandLogo({ compact = false, light = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group shrink-0">
      {/* Custom geometric espresso cup + flame mark inspired by warm artisan branding */}
      <div
        className={`relative flex items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
          compact ? 'w-9 h-9' : 'w-11 h-11'
        } ${light ? 'bg-white/15 text-white' : 'bg-espresso text-cream shadow-sm'}`}
      >
        <svg viewBox="0 0 36 36" className={compact ? 'w-5 h-5' : 'w-6 h-6'} fill="none">
          {/* Flame/steam accent */}
          <path
            d="M18 5c2.2 2.4 2.8 4.4 1.2 6.6-1.1 1.5-1.2 2.6-.2 3.8"
            stroke="#DC4D24"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M13 8.5c1.3 1.4 1.5 2.7.4 4.1"
            stroke="#DC4D24"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Cafe cup */}
          <path
            d="M8.5 17.5h15.5v6.8a6 6 0 0 1-6 6h-3.5a6 6 0 0 1-6-6v-6.8Z"
            fill="currentColor"
          />
          <path
            d="M24 19.2h2.2a3 3 0 0 1 0 6H24"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-none">
        <div
          className={`font-brand font-bold tracking-tight ${
            compact ? 'text-[19px]' : 'text-[22px]'
          } ${light ? 'text-white' : 'text-chili'}`}
        >
          D&apos;VERA <span className={light ? 'text-white/90' : 'text-espresso'}>CAFE</span>
        </div>
        {!compact && (
          <p
            className={`text-[10.5px] font-medium tracking-wide mt-0.5 ${
              light ? 'text-white/75' : 'text-cocoa'
            }`}
          >
            Crafted Brews. Bold Bites.
          </p>
        )}
      </div>
    </Link>
  );
}
