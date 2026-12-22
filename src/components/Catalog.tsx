import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, RotateCcw, Search, Star, X } from 'lucide-react';
import { CATEGORIES, OCCASIONS, PRODUCTS, SIZES } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Category, Occasion, Product, Size } from '../types';
import { cn, formatINR, getDiscountPercent } from '../utils/format';
import { ProductImage } from './ProductImage';
import { FADE_TRANSITION } from '../utils/motion';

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

  const filterKey = `${selectedCategory}-${selectedOccasion}-${selectedSize}-${maxBudget}-${sortBy}-${searchQuery.trim().toLowerCase()}`;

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

  const featuredTop = PRODUCTS[0];
  const featuredBottom = PRODUCTS[7];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Quiet Editorial Hero */}
      <section className="overflow-hidden border border-neutral-200 bg-neutral-50">
        <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
              New Season · Curated Wardrobe
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-neutral-900 sm:text-5xl">
              Thoughtful outfits,
              <br />
              sized for how you wear them.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-neutral-600">
              Pair a top, bottom, and finishing piece in the Outfit Builder to save 10% on the
              set, or check the Size Guide for a grounded fit recommendation before adding to bag.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('builder')}
                className="bg-neutral-900 px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#FF3F6C]"
              >
                Build an Outfit
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('size-advisor')}
                className="border border-neutral-300 bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-neutral-900 transition-colors hover:border-neutral-900"
              >
                {recommendedSize ? `Size Guide (${recommendedSize})` : 'Find Your Size'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="overflow-hidden bg-neutral-200/60">
              <div className="aspect-[3/4] overflow-hidden">
                <ProductImage
                  src={featuredTop.image}
                  alt={featuredTop.name}
                  className="transition-transform duration-500 ease-out hover:scale-[1.03]"
                />
              </div>
              <div className="bg-white px-3 py-2.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500">
                  {featuredTop.brand}
                </p>
                <p className="truncate text-xs font-medium text-neutral-900">{featuredTop.name}</p>
              </div>
            </div>
            <div className="overflow-hidden bg-neutral-200/60">
              <div className="aspect-[3/4] overflow-hidden">
                <ProductImage
                  src={featuredBottom.image}
                  alt={featuredBottom.name}
                  className="transition-transform duration-500 ease-out hover:scale-[1.03]"
                />
              </div>
              <div className="bg-white px-3 py-2.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500">
                  {featuredBottom.brand}
                </p>
                <p className="truncate text-xs font-medium text-neutral-900">
                  {featuredBottom.name}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="mt-8 border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by brand, style, color, or occasion..."
              className="w-full border border-neutral-200 bg-white py-2.5 pl-10 pr-9 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition-colors focus:border-neutral-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-neutral-400 transition-colors hover:text-neutral-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="catalog-sort" className="text-xs font-medium text-neutral-500">
              Sort
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-900 outline-none transition-colors focus:border-neutral-900"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
            </select>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-900 hover:text-neutral-900"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 border-t border-neutral-100 pt-5 lg:grid-cols-12">
          {/* Category */}
          <div className="lg:col-span-5">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">
              Category
            </p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'shrink-0 border px-3.5 py-1.5 text-xs font-medium transition-colors',
                    selectedCategory === category
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-900 hover:text-neutral-900'
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Occasion */}
          <div className="lg:col-span-4">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">
              Occasion
            </p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
              {OCCASIONS.map((occasion) => (
                <button
                  key={occasion}
                  type="button"
                  onClick={() => setSelectedOccasion(occasion)}
                  className={cn(
                    'shrink-0 border px-3 py-1.5 text-xs font-medium transition-colors',
                    selectedOccasion === occasion
                      ? 'border-[#FF3F6C] bg-[#FF3F6C] text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-900 hover:text-neutral-900'
                  )}
                >
                  {occasion}
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div className="lg:col-span-3">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">
              Size
            </p>
            <div className="flex gap-1.5">
              {SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    'flex h-8 min-w-8 items-center justify-center border px-2 text-xs font-medium transition-colors',
                    selectedSize === size
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-900 hover:text-neutral-900'
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Price Ceiling */}
        <div className="mt-5 flex flex-col gap-3 border-t border-neutral-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">
              Budget
            </span>
            <span className="text-xs font-semibold tabular-nums text-neutral-900">
              Up to {formatINR(maxBudget)}
            </span>
          </div>
          <div className="flex flex-1 items-center gap-3 sm:max-w-md">
            <span className="text-xs text-neutral-400">₹500</span>
            <input
              type="range"
              min={500}
              max={3000}
              step={100}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              aria-label="Maximum budget filter"
              className="h-1 w-full cursor-pointer appearance-none bg-neutral-200 accent-neutral-900"
            />
            <span className="text-xs text-neutral-400">₹3,000</span>
          </div>
          <div className="flex gap-1.5">
            {[1000, 1500, 2000, 3000].map((cap) => (
              <button
                key={cap}
                type="button"
                onClick={() => setMaxBudget(cap)}
                className={cn(
                  'border px-2.5 py-1 text-[11px] font-medium transition-colors',
                  maxBudget === cap
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-200 text-neutral-600 hover:border-neutral-900'
                )}
              >
                {cap === 3000 ? 'All' : `≤ ₹${cap}`}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Bar */}
      <div className="mt-8 flex items-center justify-between border-b border-neutral-200 pb-3">
        <p className="text-xs font-medium text-neutral-600">
          <span className="font-semibold text-neutral-900">{filteredProducts.length}</span> of{' '}
          {PRODUCTS.length} items
        </p>
        {recommendedSize && (
          <p className="text-xs text-neutral-500">
            Default size from Size Guide:{' '}
            <span className="font-semibold text-neutral-900">{recommendedSize}</span>
          </p>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 border border-dashed border-neutral-300 bg-neutral-50 px-6 py-20 text-center">
          <p className="text-base font-medium text-neutral-900">No items match your filters</p>
          <p className="mt-1 text-sm text-neutral-500">
            Try raising your budget range or clearing one of the active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 bg-neutral-900 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#FF3F6C]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <motion.div
          key={filterKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={FADE_TRANSITION}
          className="mt-6 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filteredProducts.map((product) => {
            const discount = getDiscountPercent(product.price, product.mrp);
            const inOutfit = isInOutfit(product);
            const chosenSize = getChosenSize(product);

            return (
              <article key={product.id} className="group flex flex-col bg-white">
                {/* Clean Editorial Image Frame */}
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-neutral-200 bg-neutral-100">
                  <ProductImage
                    src={product.image}
                    alt={`${product.brand} ${product.name}`}
                    className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />

                  {/* Subtle Status Label */}
                  <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                    <span className="bg-white/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-neutral-800">
                      {product.occasion}
                    </span>
                    {inOutfit && (
                      <span className="inline-flex items-center gap-1 bg-neutral-900 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white">
                        <Check className="h-2.5 w-2.5" />
                        Selected
                      </span>
                    )}
                  </div>

                  {/* Rating Chip */}
                  <div className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 bg-white/95 px-1.5 py-0.5 text-[10px] font-medium text-neutral-800">
                    <span>{product.rating.toFixed(1)}</span>
                    <Star className="h-2.5 w-2.5 fill-neutral-800 text-neutral-800" />
                  </div>

                  {/* Crisp Slide-Up Quick Action Bar on Hover */}
                  <div className="absolute inset-x-0 bottom-0 flex translate-y-full border-t border-neutral-200 bg-white/95 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">
                    <button
                      type="button"
                      onClick={() => selectForOutfit(product)}
                      className="flex-1 border-r border-neutral-200 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-900 transition-colors hover:bg-neutral-50"
                    >
                      {inOutfit ? 'In Outfit' : 'Add to Outfit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openFitModal(product)}
                      className="flex-1 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-900 transition-colors hover:bg-neutral-50"
                    >
                      Check Fit
                    </button>
                  </div>
                </div>

                {/* Product Metadata */}
                <div className="flex flex-1 flex-col pt-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-900">
                        {product.brand}
                      </p>
                      <h3 className="mt-0.5 truncate text-sm font-normal text-neutral-600">
                        {product.name}
                      </h3>
                    </div>
                  </div>

                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="text-sm font-semibold text-neutral-900">
                      {formatINR(product.price)}
                    </span>
                    <span className="text-xs text-neutral-400 line-through">
                      {formatINR(product.mrp)}
                    </span>
                    {discount > 0 && (
                      <span className="text-xs font-medium text-[#FF3F6C]">{discount}% off</span>
                    )}
                  </div>

                  {/* Size Row */}
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-500">Size</span>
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
                              'flex h-6 w-6 items-center justify-center border text-[10px] font-medium transition-colors',
                              !available &&
                                'cursor-not-allowed border-neutral-100 text-neutral-300 line-through',
                              available &&
                                !selected &&
                                'border-neutral-200 text-neutral-700 hover:border-neutral-900',
                              selected && 'border-neutral-900 bg-neutral-900 text-white'
                            )}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-auto space-y-2 pt-3.5">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => selectForOutfit(product)}
                        className={cn(
                          'border py-2 text-[11px] font-medium transition-colors',
                          inOutfit
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 text-neutral-800 hover:border-neutral-900'
                        )}
                      >
                        {inOutfit ? 'In Outfit' : 'Add to Outfit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openFitModal(product)}
                        className="border border-neutral-200 py-2 text-[11px] font-medium text-neutral-800 transition-colors hover:border-neutral-900"
                      >
                        Check Fit
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(product, chosenSize)}
                      className="w-full bg-[#FF3F6C] py-2.5 text-xs font-medium tracking-[0.04em] text-white transition-colors hover:bg-[#E0325D]"
                    >
                      Add to Cart — {chosenSize}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
