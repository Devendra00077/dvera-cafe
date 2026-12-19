import React from 'react';
import { Link } from 'react-router-dom';
import { Tag, Copy, ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function OffersPage() {
  const { coupons, showToast, applyCoupon } = useApp();

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    showToast(`Copied ${code}!`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 md:pt-8 space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#D84920] via-[#DC4D24] to-[#B83B1A] text-white p-6 md:p-10 shadow-card-hover">
        <div className="absolute inset-0 hero-pattern pointer-events-none" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-[11px] font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" /> D&apos;VERA Deals
          </span>
          <h1 className="text-[28px] md:text-[38px] font-extrabold leading-tight text-white">
            Exclusive Offers &amp; Coupons
          </h1>
          <p className="text-[14px] text-white/90 mt-1.5 max-w-lg">
            Save big on Cold Coffee, Chicken &amp; Paneer favorites, Seafood specials &amp; warm Desserts.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div
            key={c.code}
            className="bg-white rounded-3xl border border-sand p-5 shadow-card flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-terracotta-soft text-terracotta text-[12px] font-extrabold">
                <Tag className="w-3.5 h-3.5" /> {c.title}
              </div>
              <p className="text-[13.5px] text-espresso leading-relaxed">{c.description}</p>
              <p className="text-[11.5px] text-cocoa">
                Min order: ₹{c.minOrderAmount} · Valid till {c.validUntil}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-cream border border-dashed border-terracotta/50">
                <span className="font-extrabold tracking-widest text-[13.5px] text-espresso">
                  {c.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(c.code)}
                  className="inline-flex items-center gap-1 text-[12px] font-bold text-terracotta"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
              <Link
                to="/cart"
                onClick={() => applyCoupon(c.code)}
                className="w-full py-2.5 rounded-full bg-espresso hover:bg-espresso-soft text-white font-semibold text-[13px] flex items-center justify-center gap-1.5 transition"
              >
                Apply &amp; View Cart <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
