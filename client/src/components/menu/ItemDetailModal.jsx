import React, { useState, useEffect } from 'react';
import { X, Star, Clock, Plus, Minus, Flame } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import VegBadge from '../ui/VegBadge';

export default function ItemDetailModal() {
  const { selectedItem, setSelectedItem, addToCart } = useApp();
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    setQty(1);
    setNote('');
  }, [selectedItem?.id]);

  if (!selectedItem) return null;

  const handleAdd = () => {
    addToCart(selectedItem.id, qty, note);
    setSelectedItem(null);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-espresso/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={() => setSelectedItem(null)}
    >
      <div
        className="w-full max-w-lg bg-cream rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-card-hover border border-sand max-h-[90vh] flex flex-col animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top image */}
        <div className="relative aspect-[16/10] bg-cream-soft shrink-0">
          <img
            src={selectedItem.image}
            alt={selectedItem.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => setSelectedItem(null)}
            aria-label="Close modal"
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 text-espresso shadow-md flex items-center justify-center hover:bg-white transition"
          >
            <X className="w-[18px] h-[18px]" />
          </button>
          <div className="absolute bottom-3 left-3.5 flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-white/95 shadow-sm inline-flex items-center gap-1.5">
              <VegBadge isVeg={selectedItem.isVeg} showLabel />
            </span>
            {selectedItem.isBestseller && (
              <span className="px-2.5 py-1 rounded-full bg-espresso text-cream text-[11px] font-semibold inline-flex items-center gap-1">
                <Flame className="w-3 h-3 text-terracotta fill-terracotta" />
                Bestseller
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-terracotta">
                {selectedItem.categoryName}
              </p>
              <h2 className="text-xl font-bold text-espresso mt-0.5">{selectedItem.name}</h2>
            </div>
            <span className="text-xl font-extrabold text-terracotta tabular-nums shrink-0">
              {formatCurrency(selectedItem.price)}
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-2 text-[12px]">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-sand font-semibold text-espresso">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {selectedItem.rating.toFixed(1)} ({selectedItem.reviewCount} reviews)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-sand font-medium text-cocoa">
              <Clock className="w-3.5 h-3.5" />
              ~{selectedItem.prepTimeMins} mins
            </span>
            {selectedItem.tags?.map((tag) => (
              <span
                key={tag}
                className={`px-2.5 py-1 rounded-full font-semibold ${
                  tag === 'Spicy'
                    ? 'bg-terracotta-soft text-terracotta'
                    : tag === 'No Sugar' || tag === 'Vegan'
                    ? 'bg-herb-soft text-herb'
                    : 'bg-cream-deep text-cocoa'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="text-[14px] text-cocoa leading-relaxed">
            {selectedItem.fullDescription || selectedItem.description}
          </p>

          <div>
            <label className="block text-[12px] font-semibold text-espresso mb-1.5">
              Kitchen Note (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Less sugar, extra spicy, no onions..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sand text-[13px] text-espresso placeholder:text-cocoa/60 focus:outline-none focus:border-terracotta"
            />
          </div>
        </div>

        {/* Sticky action bar */}
        <div className="p-4 bg-white border-t border-sand flex items-center gap-3 shrink-0">
          <div className="inline-flex items-center bg-cream-deep rounded-full p-1">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-8 h-8 rounded-full bg-white text-espresso flex items-center justify-center shadow-sm hover:bg-cream"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-9 text-center font-bold text-espresso tabular-nums text-[14px]">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              className="w-8 h-8 rounded-full bg-white text-espresso flex items-center justify-center shadow-sm hover:bg-cream"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            disabled={!selectedItem.isAvailable}
            onClick={handleAdd}
            className="flex-1 h-11 rounded-full bg-espresso hover:bg-espresso-soft disabled:opacity-50 text-cream font-semibold text-[14px] flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            {selectedItem.isAvailable
              ? `Add to Cart · ${formatCurrency(selectedItem.price * qty)}`
              : 'Currently Sold Out'}
          </button>
        </div>
      </div>
    </div>
  );
}
