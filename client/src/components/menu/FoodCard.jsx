import React from 'react';
import { Plus, Minus, Flame, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import VegBadge from '../ui/VegBadge';

export default function FoodCard({ item, compact = false }) {
  const { getItemQty, addToCart, updateCartQty, setSelectedItem } = useApp();
  const qty = getItemQty(item.id);

  return (
    <div
      className={`group relative bg-white rounded-2xl border border-sand/80 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col overflow-hidden ${
        !item.isAvailable ? 'opacity-65' : ''
      } ${compact ? 'min-w-[158px] w-[158px] sm:w-auto sm:min-w-0' : ''}`}
    >
      {/* Image area matching reference warm cream backdrop */}
      <button
        type="button"
        onClick={() => setSelectedItem(item)}
        className={`relative w-full bg-cream-soft overflow-hidden block text-left ${
          compact ? 'aspect-[4/3.6]' : 'aspect-[4/3]'
        }`}
      >
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {/* Veg indicator */}
        <div className="absolute top-2.5 left-2.5">
          <VegBadge isVeg={item.isVeg} />
        </div>

        {/* Spicy / Bestseller badge */}
        {!compact && item.isBestseller && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-espresso/85 text-cream text-[10px] font-semibold backdrop-blur-sm">
            <Flame className="w-2.5 h-2.5 text-terracotta fill-terracotta" />
            Bestseller
          </span>
        )}
        {compact && item.spiceLevel >= 2 && (
          <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-terracotta text-white flex items-center justify-center shadow-sm">
            <Flame className="w-3 h-3 fill-white" />
          </span>
        )}

        {!item.isAvailable && (
          <div className="absolute inset-0 bg-espresso/45 flex items-center justify-center">
            <span className="px-2.5 py-1 rounded-full bg-white text-espresso text-[11px] font-bold">
              Sold Out
            </span>
          </div>
        )}
      </button>

      {/* Details */}
      <div className={`flex flex-col flex-1 ${compact ? 'p-2.5' : 'p-3.5'}`}>
        <button
          type="button"
          onClick={() => setSelectedItem(item)}
          className="text-left focus:outline-none"
        >
          <h3
            className={`font-semibold text-espresso leading-snug line-clamp-2 group-hover:text-terracotta transition-colors ${
              compact ? 'text-[13px] min-h-[34px]' : 'text-[15px]'
            }`}
          >
            {item.name}
          </h3>
          <p
            className={`text-cocoa leading-snug line-clamp-1 mt-0.5 ${
              compact ? 'text-[11px]' : 'text-[12.5px]'
            }`}
          >
            {item.description}
          </p>
        </button>

        {/* Rating + tags (desktop / standard card) */}
        {!compact && (
          <div className="flex items-center flex-wrap gap-1.5 mt-2">
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-espresso bg-cream-deep px-1.5 py-0.5 rounded-md">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              {item.rating.toFixed(1)}
            </span>
            {item.tags?.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-md ${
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
        )}

        {/* Bottom row: price left (terracotta) + circular orange '+' right */}
        <div className={`flex items-center justify-between gap-2 mt-auto ${compact ? 'pt-2.5' : 'pt-3.5'}`}>
          <span
            className={`font-bold text-terracotta tabular-nums ${
              compact ? 'text-[14px]' : 'text-[16px]'
            }`}
          >
            {formatCurrency(item.price)}
          </span>

          {item.isAvailable ? (
            qty === 0 ? (
              <button
                type="button"
                onClick={() => addToCart(item.id)}
                aria-label={`Add ${item.name} to cart`}
                className={`${
                  compact ? 'w-7 h-7' : 'w-9 h-9'
                } rounded-full bg-terracotta hover:bg-terracotta-hover active:scale-95 text-white flex items-center justify-center shadow-sm transition-all`}
              >
                <Plus className={compact ? 'w-4 h-4 stroke-[2.5]' : 'w-[18px] h-[18px] stroke-[2.5]'} />
              </button>
            ) : (
              <div
                className={`inline-flex items-center gap-1 bg-terracotta text-white rounded-full shadow-sm ${
                  compact ? 'px-1 py-0.5' : 'px-1.5 py-1'
                }`}
              >
                <button
                  type="button"
                  onClick={() => updateCartQty(item.id, -1)}
                  aria-label="Decrease quantity"
                  className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center"
                >
                  <Minus className="w-3 h-3 stroke-[2.5]" />
                </button>
                <span className="text-[12px] font-bold tabular-nums min-w-[14px] text-center">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => updateCartQty(item.id, 1)}
                  aria-label="Increase quantity"
                  className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center"
                >
                  <Plus className="w-3 h-3 stroke-[2.5]" />
                </button>
              </div>
            )
          ) : (
            <span className="text-[11px] font-semibold text-cocoa">Unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
}
