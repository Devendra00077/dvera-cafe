import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  Coffee,
  Sandwich,
  Beef,
  Utensils,
  Sparkles,
  IceCream,
  Drumstick,
  Fish,
  Egg,
  CalendarClock,
  Star,
  Tag,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HERO_SLIDES, TESTIMONIALS } from '../../data/cafeData';
import FoodCard from '../../components/menu/FoodCard';
import HomeSearchBar from '../../components/menu/HomeSearchBar';

const ICON_MAP = {
  Flame,
  Coffee,
  Sandwich,
  Beef,
  Utensils,
  Sparkles,
  IceCream,
  Drumstick,
  Fish,
  Egg,
};

export default function HomePage() {
  const { categories, menuItems, coupons, settings, showToast } = useApp();
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState('bestsellers');

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const displayedItems =
    activeCategory === 'bestsellers'
      ? menuItems.filter((item) => item.isBestseller)
      : menuItems.filter((item) => item.category === activeCategory);

  const activeCatObj = categories.find((c) => c.id === activeCategory);
  const slide = HERO_SLIDES[activeSlide];

  const copyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    showToast(`Coupon ${code} copied!`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-3 md:pt-5 space-y-5 md:space-y-9">
      {/* 0. LIVE SEARCH BAR — Instant autocomplete across all 107 dishes & categories */}
      <HomeSearchBar />

      {/* 1. HERO CAROUSEL BANNER — Direct visual adaptation of reference image */}
      <section className="relative overflow-hidden rounded-[22px] md:rounded-3xl shadow-card-hover">
        <div
          className={`relative bg-gradient-to-br ${slide.bgClass} min-h-[210px] sm:min-h-[260px] md:min-h-[340px] flex items-center transition-all duration-500`}
        >
      {/* Left scrim ensures crisp WCAG contrast on mobile, tablet & desktop */}
          <div
            className={`absolute inset-0 pointer-events-none ${
              slide.isLight ? 'hero-pattern-dark' : 'hero-pattern'
            }`}
          />
          <div
            className={`absolute inset-y-0 left-0 w-[72%] sm:w-[62%] pointer-events-none z-[1] ${
              slide.isLight
                ? 'bg-gradient-to-r from-[#F5ECE0] via-[#F5ECE0]/90 to-transparent'
                : slide.id === 'slide-2'
                ? 'bg-gradient-to-r from-[#1E1712] via-[#2A2018]/90 to-transparent'
                : 'bg-gradient-to-r from-[#B83B1A] via-[#D84920]/85 to-transparent'
            }`}
          />

          {/* Left Copy Column */}
          <div className="relative z-10 w-[60%] sm:w-[55%] md:w-[50%] p-5 sm:p-8 md:p-12 space-y-2.5 md:space-y-4">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase ${
                slide.isLight
                  ? 'bg-terracotta-soft text-terracotta border border-terracotta/20'
                  : 'bg-white/15 backdrop-blur-sm text-white/95'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              {slide.eyebrow}
            </span>
            <h1
              className={`text-[24px] sm:text-[36px] md:text-[50px] font-extrabold leading-[1.06] tracking-tight whitespace-pre-line ${
                slide.isLight ? 'text-espresso' : 'text-white'
              }`}
            >
              {slide.headline}
            </h1>
            <p
              className={`text-[12px] sm:text-[14.5px] md:text-[16px] leading-snug max-w-md ${
                slide.isLight ? 'text-cocoa font-medium' : 'text-white/90'
              }`}
            >
              {slide.subtitle}
            </p>
            <div className="flex items-center flex-wrap gap-2.5 pt-1 md:pt-2">
              <Link
                to={slide.ctaTo}
                className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-espresso hover:bg-espresso-soft text-white font-semibold text-[12.5px] sm:text-[14px] shadow-md transition active:scale-95"
              >
                {slide.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/reservations"
                className={`hidden sm:inline-flex items-center gap-1.5 px-5 py-3 rounded-full font-semibold text-[13.5px] border transition ${
                  slide.isLight
                    ? 'bg-white/90 hover:bg-white text-espresso border-espresso/25 shadow-sm'
                    : 'bg-espresso/30 hover:bg-espresso/45 backdrop-blur-sm text-white border-white/40'
                }`}
              >
                <CalendarClock className="w-4 h-4" />
                Reserve Table
              </Link>
            </div>
          </div>

          {/* Right Food Photo */}
          <div className="absolute right-0 top-0 bottom-0 w-[48%] sm:w-[50%] md:w-[52%] pointer-events-none flex items-center justify-end">
            <img
              key={slide.id}
              src={slide.image}
              alt={slide.headline}
              className="w-full h-full object-cover object-center sm:rounded-l-[120px] transition-opacity duration-500"
              style={{
                maskImage: 'linear-gradient(to right, transparent 0%, black 22%, black 100%)',
                WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 22%, black 100%)',
              }}
            />
          </div>

          {/* 3-Dot Carousel Indicator */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeSlide
                    ? slide.isLight
                      ? 'w-5 bg-terracotta'
                      : 'w-5 bg-white'
                    : slide.isLight
                    ? 'w-1.5 bg-espresso/25 hover:bg-espresso/50'
                    : 'w-1.5 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. CATEGORY ICON TILE STRIP (Reference Match) */}
      <section aria-label="Menu categories">
        <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar py-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {categories.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Flame;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`flex flex-col items-center justify-center shrink-0 min-w-[74px] sm:min-w-[88px] h-[78px] sm:h-[86px] rounded-2xl border transition-all duration-200 ${
                  active
                    ? 'bg-white border-terracotta/25 shadow-card-hover -translate-y-0.5'
                    : 'bg-cream-deep/85 border-transparent hover:bg-white/70'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                    active ? 'bg-terracotta-soft text-terracotta' : 'text-espresso/80'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${active && cat.id === 'bestsellers' ? 'fill-terracotta' : ''}`}
                  />
                </div>
                <span
                  className={`text-[11px] sm:text-[12px] font-semibold mt-1 leading-none ${
                    active ? 'text-terracotta' : 'text-espresso/80'
                  }`}
                >
                  {cat.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. POPULAR PICKS / FILTERED CATEGORY ROW */}
      <section className="space-y-3.5 md:space-y-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-[19px] sm:text-[24px] font-extrabold text-espresso tracking-tight">
              {activeCategory === 'bestsellers' ? 'Popular Picks' : activeCatObj?.name}
            </h2>
            <p className="text-[12.5px] sm:text-[13.5px] text-cocoa hidden sm:block mt-0.5">
              {activeCatObj?.description}
            </p>
          </div>
          <Link
            to={activeCategory === 'bestsellers' ? '/menu' : `/menu?category=${activeCategory}`}
            className="inline-flex items-center gap-1 text-[13px] font-bold text-terracotta hover:text-terracotta-hover transition shrink-0"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Horizontal scroll on mobile, clean grid on tablet/desktop */}
        <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {displayedItems.slice(0, 8).map((item) => (
            <div key={item.id} className="sm:hidden">
              <FoodCard item={item} compact />
            </div>
          ))}
          {displayedItems.slice(0, 8).map((item) => (
            <div key={`desk-${item.id}`} className="hidden sm:block">
              <FoodCard item={item} />
            </div>
          ))}
        </div>
      </section>

      {/* 4. TABLE RESERVATION PROMO CARD (Direct visual slot of "Nando's Rewards") */}
      <section className="rounded-2xl md:rounded-3xl bg-cream-deep border border-sand p-4 sm:p-6 md:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-card">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 p-3 rounded-2xl bg-terracotta-soft text-terracotta flex items-center justify-center shrink-0">
            <CalendarClock className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <div>
            <h3 className="text-[16px] sm:text-[19px] font-extrabold text-terracotta leading-tight">
              Reserve Your Table
            </h3>
            <p className="text-[12.5px] sm:text-[14px] text-cocoa mt-0.5 max-w-md">
              Planning Lunch or Dinner? Choose your cozy corner, pick a time slot &amp; skip the wait.
            </p>
          </div>
        </div>
        <Link
          to="/reservations"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-espresso hover:bg-espresso-soft text-white font-semibold text-[13.5px] shadow-sm transition active:scale-95 shrink-0"
        >
          Book Now
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* 5. FULL SIGNATURE MENU SNAPSHOT (Desktop rich preview) */}
      <section className="hidden md:block space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-terracotta">
              Signature Veg &amp; Non-Veg Kitchen
            </span>
            <h2 className="text-[24px] font-extrabold text-espresso mt-0.5">
              Explore Our Cafe Classics
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-terracotta hover:text-terracotta-hover"
          >
            Browse All {menuItems.length} Items <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            ...menuItems.filter((i) => i.isVeg && !i.isBestseller).slice(0, 4),
            ...menuItems.filter((i) => !i.isVeg && i.isBestseller).slice(0, 4),
          ].map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* 6. ACTIVE OFFERS STRIP */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] sm:text-[22px] font-extrabold text-espresso">
            Exclusive Cafe Offers
          </h2>
          <Link
            to="/offers"
            className="inline-flex items-center gap-1 text-[13px] font-bold text-terracotta"
          >
            All Offers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {coupons.map((c) => (
            <div
              key={c.code}
              className="bg-white rounded-2xl border border-sand p-4 shadow-card flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-terracotta font-extrabold text-[14px]">
                  <Tag className="w-3.5 h-3.5" />
                  {c.title}
                </div>
                <p className="text-[12px] text-cocoa leading-snug">{c.description}</p>
                <p className="text-[10.5px] text-cocoa/75 font-medium">Valid till {c.validUntil}</p>
              </div>
              <button
                type="button"
                onClick={() => copyCoupon(c.code)}
                className="px-3 py-1.5 rounded-xl bg-terracotta-soft text-terracotta border border-dashed border-terracotta/50 font-bold text-[11.5px] tracking-wide hover:bg-terracotta hover:text-white transition shrink-0"
              >
                {c.code}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 7. GUEST REVIEWS */}
      <section className="space-y-3.5 pb-4">
        <h2 className="text-[18px] sm:text-[22px] font-extrabold text-espresso">
          Loved by Our Guests
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TESTIMONIALS.map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-2xl border border-sand p-5 shadow-card space-y-3"
            >
              <div className="flex items-center gap-0.5">
                {Array.from({ length: review.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />
                ))}
              </div>
              <p className="text-[13.5px] text-espresso/90 leading-relaxed">
                &ldquo;{review.quote}&rdquo;
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-sand/60 text-[12px]">
                <span className="font-bold text-espresso">{review.name}</span>
                <span className="text-terracotta font-semibold">{review.item}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mobile Visit D'VERA Info Card */}
      <section className="md:hidden bg-espresso text-cream rounded-2xl p-5 space-y-2.5 shadow-card">
        <h3 className="font-bold text-white text-[15px]">Visit D&apos;VERA</h3>
        <p className="text-[13px] text-cream/85">{settings.address}</p>
        <p className="text-[13px] text-cream/85">{settings.hours}</p>
        <a
          href={`tel:${settings.phone.replace(/\s+/g, '')}`}
          className="inline-block text-[13px] font-bold text-terracotta hover:underline"
        >
          {settings.phone}
        </a>
      </section>
    </div>
  );
}
