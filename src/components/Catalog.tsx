import { useMemo, useState } from 'react';
import {
  Check,
  Layers,
  RotateCcw,
  Ruler,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { CATEGORIES, OCCASIONS, PRODUCTS, SIZES } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Category, Occasion, Product, Size } from '../types';
import { cn, formatINR, getDiscountPercent } from '../utils/format';
import { ProductImage } from './ProductImage';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export function Catalog() {
  const {
    outfit,
    selectForOutfit,
    openFitModal,
    addToCart,
    setActiveTab,
    recommendedSize,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [selectedOccasion, setSelectedOccasion] = useState<'All' | Occasion>('All');
  const [selectedSize, setSelectedSize] = useState<'All' | Size>('All');
  const [maxBudget, setMaxBudget] = useState<number>(3000);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedCardSizes, setSelectedCardSizes] = useState<Record<string, Size>>({});

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) return false;
      if (selectedOccasion !== 'All' && product.occasion !== selectedOccasion) return false;
      if (selectedSize !== 'All' && !product.sizes.includes(selectedSize)) return false;
      if (product.price > maxBudget) return false;

      if (query) {
        const haystack = [
          product.name,
          product.brand,
          product.category,
          product.occasion,
          product.color,
          ...product.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [selectedCategory, selectedOccasion, selectedSize, maxBudget, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedOccasion !== 'All' ||
    selectedSize !== 'All' ||
    maxBudget < 3000 ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedOccasion('All');
    setSelectedSize('All');
    setMaxBudget(3000);
    setSearchQuery('');
    setSortBy('featured');
  };

  const isInOutfit = (product: Product): boolean =>
    outfit.top === product.id ||
    outfit.bottom === product.id ||
    outfit.footwearOrAccessory === product.id;

  const getChosenSize = (product: Product): Size => {
    const manual = selectedCardSizes[product.id];
    if (manual && product.sizes.includes(manual)) return manual;
    if (recommendedSize && product.sizes.includes(recommendedSize)) return recommendedSize;
    return product.sizes.includes('M') ? 'M' : product.sizes[0];
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Crisp Editorial Hero Strip */}
      <section className="relative overflow-hidden rounded-3xl border border-[#FFD1DC] bg-gradient-to-br from-[#FFF4F6] via-white to-[#FFF9F0] p-6 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#FF3F6C]/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-amber-300/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3F6C]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF3F6C]">
              <Sparkles className="h-3.5 w-3.5" />
              Myntra Campus Hackathon 2026
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#282C3F] sm:text-4xl">
              Build Complete Looks.{' '}
              <span className="text-[#FF3F6C]">Shop with Fit Confidence.</span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#535766] sm:text-[15px]">
              Curate a 3-piece outfit to unlock an instant <strong>10% bundle discount</strong>,
              predict your ideal size with our confidence calculator, and share lookbook links in
              one click.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('builder')}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF3F6C] px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#FF3F6C]/25 transition hover:bg-[#E62E59] active:scale-[0.98]"
              >
                <Layers className="h-4 w-4" />
                Open Outfit Builder
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('size-advisor')}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4D5D9] bg-white px-5 py-2.5 text-sm font-bold text-[#282C3F] transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
              >
                <Ruler className="h-4 w-4" />
                {recommendedSize ? `My Size: ${recommendedSize}` : 'Calculate My Size'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:max-w-sm">
            {[
              { label: 'Curated Styles', value: `${PRODUCTS.length}+` },
              { label: 'Bundle Savings', value: '10% OFF' },
              { label: 'Fit Accuracy', value: '92%' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#EAEAEC] bg-white/90 p-3.5 text-center shadow-sm backdrop-blur"
              >
                <div className="text-lg font-extrabold text-[#282C3F] sm:text-xl">{stat.value}</div>
                <div className="mt-0.5 text-[11px] font-medium text-[#7E818C]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Search & Smart Filters */}
      <section className="mt-6 rounded-2xl border border-[#EAEAEC] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Real-time Search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E818C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brands, styles, occasions (e.g. linen, kurta, office, black)..."
              className="w-full rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] py-2.5 pl-10 pr-9 text-sm font-medium text-[#282C3F] placeholder-[#7E818C] outline-none transition focus:border-[#FF3F6C] focus:bg-white focus:ring-2 focus:ring-[#FF3F6C]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#7E818C] hover:bg-[#EAEAEC] hover:text-[#282C3F]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#535766]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF3F6C]" />
              <span>Sort:</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="rounded-xl border border-[#EAEAEC] bg-white px-3 py-2 text-xs font-semibold text-[#282C3F] outline-none transition focus:border-[#FF3F6C]"
            >
              <option value="featured">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-[#FFD1DC] bg-[#FFF4F6] px-3 py-2 text-xs font-bold text-[#FF3F6C] transition hover:bg-[#FF3F6C] hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Filter Rows */}
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#F0F0F2] pt-4 lg:grid-cols-12 lg:items-center">
          {/* Categories */}
          <div className="lg:col-span-5">
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#7E818C]">
              Category
            </div>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                    selectedCategory === category
                      ? 'bg-[#282C3F] text-white shadow-sm'
                      : 'bg-[#F5F5F6] text-[#535766] hover:bg-[#EAEAEC] hover:text-[#282C3F]'
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Occasions */}
          <div className="lg:col-span-4">
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#7E818C]">
              Occasion
            </div>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
              {OCCASIONS.map((occasion) => (
                <button
                  key={occasion}
                  type="button"
                  onClick={() => setSelectedOccasion(occasion)}
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition',
                    selectedOccasion === occasion
                      ? 'bg-[#FF3F6C] text-white shadow-sm'
                      : 'border border-[#EAEAEC] bg-white text-[#535766] hover:border-[#FF3F6C]/50 hover:text-[#FF3F6C]'
                  )}
                >
                  {occasion}
                </button>
              ))}
            </div>
          </div>

          {/* Size Availability */}
          <div className="lg:col-span-3">
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#7E818C]">
              Size Availability
            </div>
            <div className="flex gap-1.5">
              {SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    'flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-bold transition',
                    selectedSize === size
                      ? 'border-[#FF3F6C] bg-[#FF3F6C]/10 text-[#FF3F6C]'
                      : 'border-[#EAEAEC] bg-white text-[#535766] hover:border-[#282C3F]'
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Budget Range */}
        <div className="mt-4 flex flex-col gap-2 border-t border-[#F0F0F2] pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7E818C]">
              Budget Range:
            </span>
            <span className="rounded-full bg-[#FF3F6C]/10 px-2.5 py-0.5 text-xs font-bold text-[#FF3F6C]">
              Up to {formatINR(maxBudget)}
            </span>
          </div>
          <div className="flex flex-1 items-center gap-3 sm:max-w-md">
            <span className="text-xs font-medium text-[#7E818C]">₹500</span>
            <input
              type="range"
              min={500}
              max={3000}
              step={100}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              aria-label="Maximum budget filter"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#EAEAEC] accent-[#FF3F6C]"
            />
            <span className="text-xs font-medium text-[#7E818C]">₹3,000</span>
          </div>
          <div className="flex gap-1.5">
            {[1000, 1500, 2000, 3000].map((cap) => (
              <button
                key={cap}
                type="button"
                onClick={() => setMaxBudget(cap)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] font-semibold transition',
                  maxBudget === cap
                    ? 'bg-[#282C3F] text-white'
                    : 'bg-[#F5F5F6] text-[#535766] hover:bg-[#EAEAEC]'
                )}
              >
                {cap === 3000 ? 'All' : `≤ ₹${cap}`}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Header */}
      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#282C3F]">
          Showing <span className="text-[#FF3F6C]">{filteredProducts.length}</span> of{' '}
          {PRODUCTS.length} products
        </h2>
        {recommendedSize && (
          <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:inline-flex">
            <Check className="h-3.5 w-3.5" />
            Smart size pre-selected: {recommendedSize}
          </span>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D4D5D9] bg-[#F5F5F6]/60 px-6 py-16 text-center">
          <Search className="h-10 w-10 text-[#94969F]" />
          <h3 className="mt-3 text-lg font-bold text-[#282C3F]">No matching styles found</h3>
          <p className="mt-1 max-w-sm text-sm text-[#535766]">
            Try broadening your budget range, switching occasion tags, or clearing your search.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-full bg-[#FF3F6C] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#E62E59]"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => {
            const discount = getDiscountPercent(product.price, product.mrp);
            const inOutfit = isInOutfit(product);
            const chosenSize = getChosenSize(product);

            return (
              <article
                key={product.id}
                className="animate-fade-slide-up group flex flex-col overflow-hidden rounded-2xl border border-[#EAEAEC] bg-white shadow-[0_2px_10px_rgba(40,44,63,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFD1DC] hover:shadow-[0_12px_28px_rgba(40,44,63,0.08)]"
              >
                {/* Image Container */}
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F6]">
                  <ProductImage
                    src={product.image}
                    alt={`${product.brand} ${product.name}`}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Top Badges */}
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#282C3F] shadow-sm backdrop-blur">
                      {product.occasion}
                    </span>
                    {inOutfit && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FF3F6C] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                        <Check className="h-3 w-3" />
                        In Lookbook
                      </span>
                    )}
                  </div>

                  {/* Rating Pill */}
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[11px] font-bold text-[#282C3F] shadow-sm backdrop-blur">
                    <span>{product.rating.toFixed(1)}</span>
                    <Star className="h-3 w-3 fill-emerald-500 text-emerald-500" />
                    <span className="text-[#94969F]">|</span>
                    <span className="font-semibold text-[#535766]">
                      {product.ratingCount >= 1000
                        ? `${(product.ratingCount / 1000).toFixed(1)}k`
                        : product.ratingCount}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold uppercase tracking-wide text-[#282C3F]">
                        {product.brand}
                      </p>
                      <h3 className="mt-0.5 truncate text-sm font-medium text-[#535766]">
                        {product.name}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#F5F5F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#7E818C]">
                      {product.category}
                    </span>
                  </div>

                  {/* Price Row */}
                  <div className="mt-2.5 flex items-baseline gap-2">
                    <span className="text-base font-extrabold text-[#282C3F]">
                      {formatINR(product.price)}
                    </span>
                    <span className="text-xs text-[#94969F] line-through">
                      {formatINR(product.mrp)}
                    </span>
                    {discount > 0 && (
                      <span className="text-xs font-bold text-[#FF905A]">({discount}% OFF)</span>
                    )}
                  </div>

                  {/* Quick Size Picker */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#7E818C]">Sizes:</span>
                    <div className="flex gap-1">
                      {(['S', 'M', 'L', 'XL'] as Size[]).map((size) => {
                        const available = product.sizes.includes(size);
                        const selected = available && chosenSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            disabled={!available}
                            onClick={() =>
                              setSelectedCardSizes((prev) => ({ ...prev, [product.id]: size }))
                            }
                            className={cn(
                              'flex h-6 w-6 items-center justify-center rounded text-[10px] font-bold transition',
                              !available &&
                                'cursor-not-allowed border border-[#F0F0F2] text-[#C8C9D0] line-through',
                              available &&
                                !selected &&
                                'border border-[#EAEAEC] text-[#535766] hover:border-[#282C3F]',
                              selected && 'border border-[#FF3F6C] bg-[#FF3F6C]/10 text-[#FF3F6C]'
                            )}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-auto pt-4">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => selectForOutfit(product)}
                        className={cn(
                          'inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition',
                          inOutfit
                            ? 'border-[#FF3F6C] bg-[#FF3F6C]/10 text-[#FF3F6C]'
                            : 'border-[#EAEAEC] bg-white text-[#282C3F] hover:border-[#FF3F6C] hover:text-[#FF3F6C]'
                        )}
                      >
                        {inOutfit ? <Check className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}
                        {inOutfit ? 'Added' : 'Add to Outfit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openFitModal(product)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-2.5 py-2 text-xs font-bold text-[#282C3F] transition hover:border-[#282C3F] hover:bg-white"
                      >
                        <Ruler className="h-3.5 w-3.5 text-[#FF3F6C]" />
                        Check Fit
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(product, chosenSize)}
                      className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF3F6C] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#E62E59] active:scale-[0.98]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add to Cart ({chosenSize})
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
