import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Flame } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import FoodCard from '../../components/menu/FoodCard';
import VegBadge from '../../components/ui/VegBadge';

export default function MenuPage() {
  const { categories, menuItems } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef(null);

  const initialCat = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialDiet = searchParams.get('diet') || 'all';
  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [query, setQuery] = useState(initialQuery);
  const [dietFilter, setDietFilter] = useState(
    ['all', 'veg', 'non-veg'].includes(initialDiet) ? initialDiet : 'all'
  );
  const [spicyOnly, setSpicyOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramQ = searchParams.get('q');
    const paramDiet = searchParams.get('diet');
    if (paramCat) setActiveCategory(paramCat);
    if (paramQ !== null) setQuery(paramQ);
    if (paramDiet && ['all', 'veg', 'non-veg'].includes(paramDiet)) setDietFilter(paramDiet);
    if (searchParams.get('focus') === 'search') {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [searchParams]);

  const handleCategoryChange = (catId) => {
    setActiveCategory(catId);
    if (catId === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catId);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const vegCount = useMemo(() => menuItems.filter((i) => i.isVeg).length, [menuItems]);
  const nonVegCount = useMemo(() => menuItems.filter((i) => !i.isVeg).length, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = menuItems.filter((item) => {
      if (activeCategory === 'bestsellers' && !item.isBestseller) return false;
      if (activeCategory !== 'all' && activeCategory !== 'bestsellers' && item.category !== activeCategory) {
        return false;
      }
      if (dietFilter === 'veg' && !item.isVeg) return false;
      if (dietFilter === 'non-veg' && item.isVeg) return false;
      if (spicyOnly && item.spiceLevel < 2) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.categoryName.toLowerCase().includes(q) &&
        !item.tags?.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [menuItems, activeCategory, query, dietFilter, spicyOnly, sortBy]);

  const showGrouped =
    activeCategory === 'all' && !query.trim() && sortBy === 'featured' && !spicyOnly;

  const groupedSections = useMemo(() => {
    return categories
      .filter((c) => c.id !== 'bestsellers')
      .map((cat) => ({
        category: cat,
        items: filteredItems.filter((item) => item.category === cat.id),
      }))
      .filter((g) => g.items.length > 0);
  }, [categories, filteredItems]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 md:pt-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 mb-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-herb">
              <VegBadge isVeg /> {vegCount} Veg
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-chili">
              <VegBadge isVeg={false} /> {nonVegCount} Non-Veg
            </span>
          </div>
          <h1 className="text-[26px] md:text-[34px] font-extrabold text-espresso tracking-tight">
            Our Cafe Menu
          </h1>
          <p className="text-[13.5px] text-cocoa">
            {menuItems.length} handcrafted dishes across Veg, Chicken, Mutton, Seafood, Egg &amp; Desserts.
          </p>
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 shrink-0">
          <SlidersHorizontal className="w-4 h-4 text-cocoa" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3.5 py-2 rounded-full bg-white border border-sand text-[13px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
          >
            <option value="featured">Recommended</option>
            <option value="rating">Top Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Search + Dietary filter chips */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-[18px] h-[18px] text-cocoa absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Chicken, Mutton, Prawns, Salmon, Egg, Cold Coffee, Pasta..."
            className="w-full h-12 pl-11 pr-10 rounded-2xl bg-white border border-sand shadow-card text-[14px] text-espresso placeholder:text-cocoa/60 focus:outline-none focus:border-terracotta"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-cream-deep flex items-center justify-center text-cocoa hover:text-espresso"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setDietFilter((d) => (d === 'veg' ? 'all' : 'veg'))}
            className={`h-12 px-4 rounded-2xl border text-[13px] font-semibold inline-flex items-center gap-2 shrink-0 transition ${
              dietFilter === 'veg'
                ? 'bg-herb-soft border-herb text-herb'
                : 'bg-white border-sand text-espresso hover:border-herb/50'
            }`}
          >
            <VegBadge isVeg /> Veg Only
          </button>
          <button
            type="button"
            onClick={() => setDietFilter((d) => (d === 'non-veg' ? 'all' : 'non-veg'))}
            className={`h-12 px-4 rounded-2xl border text-[13px] font-semibold inline-flex items-center gap-2 shrink-0 transition ${
              dietFilter === 'non-veg'
                ? 'bg-red-50 border-chili text-chili'
                : 'bg-white border-sand text-espresso hover:border-chili/50'
            }`}
          >
            <VegBadge isVeg={false} /> Non-Veg Only
          </button>
          <button
            type="button"
            onClick={() => setSpicyOnly((s) => !s)}
            className={`h-12 px-4 rounded-2xl border text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition ${
              spicyOnly
                ? 'bg-terracotta-soft border-terracotta text-terracotta'
                : 'bg-white border-sand text-espresso hover:border-terracotta/50'
            }`}
          >
            <Flame className={`w-4 h-4 ${spicyOnly ? 'fill-terracotta' : ''}`} /> Spicy Hits
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => handleCategoryChange('all')}
          className={`px-4 py-2 rounded-full text-[13px] font-semibold shrink-0 transition border ${
            activeCategory === 'all'
              ? 'bg-espresso text-white border-espresso'
              : 'bg-white text-espresso border-sand hover:bg-cream-deep'
          }`}
        >
          All Menu ({menuItems.length})
        </button>
        {categories.map((cat) => {
          const count =
            cat.id === 'bestsellers'
              ? menuItems.filter((i) => i.isBestseller).length
              : menuItems.filter((i) => i.category === cat.id).length;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-4 py-2 rounded-full text-[13px] font-semibold shrink-0 transition border ${
                active
                  ? 'bg-terracotta text-white border-terracotta shadow-sm'
                  : 'bg-white text-espresso border-sand hover:bg-cream-deep'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Results count */}
      {(query.trim() || dietFilter !== 'all' || spicyOnly || activeCategory !== 'all') && (
        <p className="text-[12.5px] font-semibold text-cocoa">
          Showing <span className="text-espresso font-bold">{filteredItems.length}</span>{' '}
          {filteredItems.length === 1 ? 'dish' : 'dishes'}
        </p>
      )}

      {/* Results */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-sand">
          <p className="text-[17px] font-bold text-espresso">No dishes matched your filter</p>
          <p className="text-[13px] text-cocoa mt-1">
            Try clearing your search or switching Veg / Non-Veg filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSpicyOnly(false);
              setDietFilter('all');
              handleCategoryChange('all');
            }}
            className="mt-4 px-5 py-2.5 rounded-full bg-terracotta text-white font-semibold text-[13px]"
          >
            Reset Filters
          </button>
        </div>
      ) : showGrouped ? (
        <div className="space-y-9">
          {groupedSections.map(({ category, items }) => (
            <section key={category.id} className="space-y-3.5">
              <div className="flex items-end justify-between border-b border-sand pb-2.5">
                <div>
                  <h2 className="text-[20px] sm:text-[22px] font-extrabold text-espresso">
                    {category.name}
                  </h2>
                  <p className="text-[12.5px] text-cocoa">{category.description}</p>
                </div>
                <span className="text-[12px] font-bold text-terracotta bg-terracotta-soft px-2.5 py-1 rounded-full shrink-0">
                  {items.length} items
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {items.map((item) => (
                  <FoodCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
