import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Plus, Minus, Flame } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { searchMenuCatalog } from '../../api/searchApi';
import { formatCurrency } from '../../utils/formatters';
import VegBadge from '../ui/VegBadge';

export default function HomeSearchBar() {
  const {
    menuItems,
    categories,
    setSelectedItem,
    getItemQty,
    addToCart,
    updateCartQty,
  } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [diet, setDiet] = useState('all'); // 'all' | 'veg' | 'non-veg'
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({ items: [], categories: [], totalItems: 0 });
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Debounced live search (uses backend GET /api/v1/search when configured, else local fallback)
  useEffect(() => {
    if (!open) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      const res = await searchMenuCatalog({
        query,
        diet,
        limit: 7,
        localItems: menuItems,
        localCategories: categories,
        signal: controller.signal,
      });
      setResults(res);
      setLoading(false);
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, diet, open, menuItems, categories]);

  const goToMenuSearch = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (diet !== 'all') params.set('diet', diet);
    setOpen(false);
    navigate(`/menu${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    goToMenuSearch();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className="relative z-30">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="w-[18px] h-[18px] text-terracotta absolute left-4 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search Cold Coffee, Chicken, Mutton, Prawns, Pasta, Brownie..."
          aria-label="Search menu dishes"
          className="w-full h-12 sm:h-[52px] pl-11 pr-24 sm:pr-28 rounded-2xl bg-white border border-sand shadow-card text-[13.5px] sm:text-[14.5px] text-espresso placeholder:text-cocoa/65 focus:outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15 transition"
        />

        <div className="absolute right-2 flex items-center gap-1.5">
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="w-8 h-8 rounded-xl bg-cream-deep hover:bg-sand text-cocoa hover:text-espresso flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            className="h-9 px-3.5 sm:px-4 rounded-xl bg-terracotta hover:bg-terracotta-hover text-white font-semibold text-[12.5px] sm:text-[13px] transition active:scale-95"
          >
            Search
          </button>
        </div>
      </form>

      {/* Live Search Dropdown */}
      {open && (
        <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-sand shadow-card-hover overflow-hidden animate-fade-up">
          {/* Quick Diet Filter Row */}
          <div className="px-3.5 py-2.5 bg-cream-soft border-b border-sand/70 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cocoa inline-flex items-center gap-1">
              {query.trim() ? (
                loading ? 'Searching...' : `${results.totalItems} matches`
              ) : (
                <>
                  <Flame className="w-3.5 h-3.5 text-terracotta fill-terracotta" />
                  Trending Picks
                </>
              )}
            </span>

            <div className="flex items-center gap-1.5">
              {[
                { key: 'all', label: 'All' },
                { key: 'veg', label: 'Veg', badge: true },
                { key: 'non-veg', label: 'Non-Veg', badge: false },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setDiet(opt.key)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                    diet === opt.key
                      ? opt.key === 'veg'
                        ? 'bg-herb-soft border-herb text-herb'
                        : opt.key === 'non-veg'
                        ? 'bg-red-50 border-chili text-chili'
                        : 'bg-espresso border-espresso text-white'
                      : 'bg-white border-sand text-cocoa hover:text-espresso'
                  }`}
                >
                  {opt.badge !== undefined && <VegBadge isVeg={opt.badge} />}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Matching Categories */}
          {results.categories?.length > 0 && (
            <div className="px-3.5 py-2.5 border-b border-sand/60 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {results.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(`/menu?category=${cat.id}`);
                  }}
                  className="px-3 py-1 rounded-full bg-cream-deep hover:bg-terracotta-soft text-espresso hover:text-terracotta text-[11.5px] font-semibold shrink-0 transition"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {/* Matching Dishes */}
          <div className="max-h-[340px] overflow-y-auto divide-y divide-sand/50">
            {results.items.length === 0 && !loading ? (
              <div className="px-4 py-8 text-center">
                <p className="text-[14px] font-bold text-espresso">No dishes found for &ldquo;{query}&rdquo;</p>
                <p className="text-[12px] text-cocoa mt-0.5">
                  Try searching for Coffee, Chicken, Mutton, Prawns, Pasta, or Brownie.
                </p>
              </div>
            ) : (
              results.items.map((item) => {
                const qty = getItemQty(item.id);
                return (
                  <div
                    key={item.id}
                    className="px-3.5 py-2.5 flex items-center gap-3 hover:bg-cream-soft transition"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedItem(item);
                        setOpen(false);
                      }}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover bg-cream-soft border border-sand/60 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <VegBadge isVeg={item.isVeg} />
                          <p className="text-[13.5px] font-bold text-espresso truncate">
                            {item.name}
                          </p>
                        </div>
                        <p className="text-[11.5px] text-cocoa truncate mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-[13.5px] font-bold text-terracotta tabular-nums">
                        {formatCurrency(item.price)}
                      </span>
                      {item.isAvailable ? (
                        qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => addToCart(item.id)}
                            aria-label={`Add ${item.name} to cart`}
                            className="w-8 h-8 rounded-full bg-terracotta hover:bg-terracotta-hover text-white flex items-center justify-center shadow-sm active:scale-95 transition"
                          >
                            <Plus className="w-4 h-4 stroke-[2.5]" />
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1 bg-terracotta text-white rounded-full px-1 py-0.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, -1)}
                              className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center"
                            >
                              <Minus className="w-3 h-3 stroke-[2.5]" />
                            </button>
                            <span className="text-[11.5px] font-bold tabular-nums min-w-[14px] text-center">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, 1)}
                              className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center"
                            >
                              <Plus className="w-3 h-3 stroke-[2.5]" />
                            </button>
                          </div>
                        )
                      ) : (
                        <span className="text-[10.5px] font-semibold text-cocoa">Sold Out</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer link to full menu search */}
          {results.totalItems > 0 && (
            <button
              type="button"
              onClick={goToMenuSearch}
              className="w-full px-4 py-2.5 bg-cream hover:bg-cream-deep border-t border-sand/70 text-[12.5px] font-bold text-terracotta flex items-center justify-center gap-1.5 transition"
            >
              {query.trim()
                ? `View all ${results.totalItems} results in Menu`
                : 'Explore full 107-item Menu'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
