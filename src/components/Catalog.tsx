import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Check, RotateCcw, Search, X } from 'lucide-react';
import { CATEGORIES, OCCASIONS, PRODUCTS, SIZES } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Category, Occasion, Product, Size } from '../types';
import { cn, formatINR } from '../utils/format';
import { ProductImage } from './ProductImage';
import { EDITORIAL_EASE, FADE_TRANSITION } from '../utils/motion';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export function Catalog() {
  const {
    outfit,
    selectForOutfit,
    openFitModal,
    addToCart,
    setActiveTab,
    recommendedSize,
    catalogSearchQuery,
    setCatalogSearchQuery,
    searchInputTrigger,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [selectedOccasion, setSelectedOccasion] = useState<'All' | Occasion>('All');
  const [selectedSize, setSelectedSize] = useState<'All' | Size>('All');
  const [maxBudget, setMaxBudget] = useState<number>(3000);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const collectionRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  // Subtle scroll-linked depth on editorial lookbook photos
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const colLeftY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const colRightY = useTransform(scrollYProgress, [0, 1], [0, 26]);

  useEffect(() => {
    if (searchInputTrigger > 0) {
      collectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => searchInputRef.current?.focus(), 300);
    }
  }, [searchInputTrigger]);

  const filteredProducts = useMemo(() => {
    const query = catalogSearchQuery.trim().toLowerCase();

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
  }, [selectedCategory, selectedOccasion, selectedSize, maxBudget, catalogSearchQuery, sortBy]);

  const filterKey = `${selectedCategory}-${selectedOccasion}-${selectedSize}-${maxBudget}-${sortBy}-${catalogSearchQuery.trim().toLowerCase()}`;

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedOccasion !== 'All' ||
    selectedSize !== 'All' ||
    maxBudget < 3000 ||
    catalogSearchQuery.trim().length > 0;

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedOccasion('All');
    setSelectedSize('All');
    setMaxBudget(3000);
    setCatalogSearchQuery('');
    setSortBy('featured');
  };

  const isInOutfit = (product: Product): boolean =>
    outfit.top === product.id ||
    outfit.bottom === product.id ||
    outfit.footwearOrAccessory === product.id;

  const getDefaultSize = (product: Product): Size => {
    if (recommendedSize && product.sizes.includes(recommendedSize)) return recommendedSize;
    return product.sizes.includes('M') ? 'M' : product.sizes[0];
  };

  const scrollToCollection = () => {
    collectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const collageMain = PRODUCTS[3]; // Satin Wrap Evening Blouse
  const collageSecond = PRODUCTS[0]; // Oversized Linen Shirt
  const collageThird = PRODUCTS[7]; // Pleated Tapered Formal Trousers

  return (
    <div>
      {/* Full-Bleed Asymmetric Magazine Hero */}
      <section ref={heroRef} className="overflow-hidden border-b border-neutral-200/80 bg-[#FAF9F7]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          {/* Editorial Copy */}
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6B6B]">
              Autumn / Winter Lookbook &nbsp;•&nbsp; Edition 04
            </p>
            <h1 className="font-editorial mt-5 text-[clamp(3.25rem,7vw,5.4rem)] leading-[0.98] tracking-[-0.02em] text-[#141414]">
              Dress with <em className="italic text-[#E11D48]">certainty.</em>
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#6B6B6B]">
              Build cohesive outfits piece by piece, check how a cut will fit before ordering,
              and share a look in one link.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={scrollToCollection}
                className="bg-[#141414] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#E11D48]"
              >
                Explore Collection
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('builder')}
                className="border border-neutral-300 bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#141414] transition-colors hover:border-[#141414]"
              >
                Build an Outfit
              </button>
            </div>

            <div className="mt-10 flex flex-wrap gap-8 border-t border-neutral-200/80 pt-6 text-xs">
              <div>
                <p className="font-editorial text-2xl leading-none text-[#141414]">20</p>
                <p className="mt-1 text-[#6B6B6B]">Curated pieces</p>
              </div>
              <div>
                <p className="font-editorial text-2xl leading-none text-[#141414]">10%</p>
                <p className="mt-1 text-[#6B6B6B]">Off complete sets</p>
              </div>
              <div>
                <p className="font-editorial text-2xl leading-none text-[#0F766E]">14 Days</p>
                <p className="mt-1 text-[#6B6B6B]">Free size exchange</p>
              </div>
            </div>
          </div>

          {/* Curated Lookbook Collage with Subtle Scroll Depth */}
          <div className="grid grid-cols-12 items-start gap-3 sm:gap-4 lg:col-span-6">
            <motion.div
              style={{ y: colLeftY }}
              className="col-span-7 overflow-hidden border border-neutral-200/80 bg-white p-1.5 will-change-transform"
            >
              <div className="aspect-[3/4] overflow-hidden bg-neutral-100">
                <ProductImage
                  src={collageMain.image}
                  alt={collageMain.name}
                  className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between px-2 py-2.5 text-[11px]">
                <span className="font-semibold uppercase tracking-[0.08em] text-[#141414]">
                  {collageMain.brand}
                </span>
                <span className="text-[#6B6B6B]">{formatINR(collageMain.price)}</span>
              </div>
            </motion.div>

            <motion.div
              style={{ y: colRightY }}
              className="col-span-5 mt-8 space-y-3 sm:mt-12 sm:space-y-4 will-change-transform"
            >
              <div className="overflow-hidden border border-neutral-200/80 bg-white p-1.5">
                <div className="aspect-[3/4] overflow-hidden bg-neutral-100">
                  <ProductImage
                    src={collageSecond.image}
                    alt={collageSecond.name}
                    className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                  />
                </div>
              </div>
              <div className="overflow-hidden border border-neutral-200/80 bg-white p-1.5">
                <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                  <ProductImage
                    src={collageThird.image}
                    alt={collageThird.name}
                    className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Collection Section */}
      <section
        ref={collectionRef}
        id="collection"
        className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-200/80 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6B6B]">
              The Edit
            </p>
            <h2 className="font-editorial mt-1 text-4xl leading-none text-[#141414] sm:text-[44px]">
              Curated Collection
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B6B6B]" />
              <input
                ref={searchInputRef}
                type="text"
                value={catalogSearchQuery}
                onChange={(e) => setCatalogSearchQuery(e.target.value)}
                placeholder="Search brand, style, color..."
                className="w-full border border-neutral-200/80 bg-white py-2 pl-9 pr-8 text-xs text-[#141414] placeholder-[#6B6B6B] outline-none transition-colors focus:border-[#141414]"
              />
              {catalogSearchQuery && (
                <button
                  type="button"
                  onClick={() => setCatalogSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-[#141414]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort collection"
              className="border border-neutral-200/80 bg-white px-3 py-2 text-xs font-medium text-[#141414] outline-none transition-colors focus:border-[#141414]"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Clean Single-Surface Filter Bar */}
        <div className="flex flex-col gap-5 border-b border-neutral-200/80 py-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Categories */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  'shrink-0 px-3.5 py-1.5 text-xs font-medium transition-colors',
                  selectedCategory === category
                    ? 'bg-[#141414] text-white'
                    : 'border border-neutral-200/80 bg-white text-[#6B6B6B] hover:border-[#141414] hover:text-[#141414]'
                )}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Occasion */}
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setSelectedOccasion(occ)}
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-colors',
                    selectedOccasion === occ
                      ? 'bg-[#E11D48] text-white'
                      : 'text-[#6B6B6B] hover:bg-neutral-200/60 hover:text-[#141414]'
                  )}
                >
                  {occ}
                </button>
              ))}
            </div>

            {/* Sizes */}
            <div className="flex items-center gap-1 border-l border-neutral-200 pl-4">
              {SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={cn(
                    'h-7 min-w-7 px-1.5 text-[11px] font-medium transition-colors',
                    selectedSize === sz
                      ? 'border border-[#141414] bg-[#141414] text-white'
                      : 'border border-neutral-200/80 bg-white text-[#6B6B6B] hover:border-[#141414]'
                  )}
                >
                  {sz}
                </button>
              ))}
            </div>

            {/* Budget */}
            <div className="flex items-center gap-2.5 border-l border-neutral-200 pl-4">
              <span className="whitespace-nowrap text-[11px] font-medium tabular-nums text-[#6B6B6B]">
                Max {formatINR(maxBudget)}
              </span>
              <input
                type="range"
                min={500}
                max={3000}
                step={100}
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                aria-label="Maximum budget"
                className="h-1 w-24 cursor-pointer appearance-none bg-neutral-300 accent-[#141414]"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E11D48] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Count Line */}
        <div className="mt-5 flex items-center justify-between text-xs text-[#6B6B6B]">
          <span>
            Showing <strong className="font-semibold text-[#141414]">{filteredProducts.length}</strong>{' '}
            of {PRODUCTS.length} pieces
          </span>
          {recommendedSize && (
            <span className="text-[#0F766E]">
              Quick-add size set to <strong>{recommendedSize}</strong>
            </span>
          )}
        </div>

        {/* Elevated Clutter-Free 3:4 Fashion Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 border border-neutral-200/80 bg-white px-6 py-24 text-center">
            <h3 className="font-editorial text-3xl text-[#141414]">No matching pieces found</h3>
            <p className="mt-2 text-sm text-[#6B6B6B]">
              Adjust your budget range or clear a filter to see the full collection.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 bg-[#141414] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#E11D48]"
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
            className="mt-6 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredProducts.map((product) => {
              const inOutfit = isInOutfit(product);
              const defaultSize = getDefaultSize(product);

              return (
                <article key={product.id} className="group flex flex-col">
                  {/* Tall 3:4 Portrait Lookbook Frame */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden border border-neutral-200/80 bg-white">
                    <ProductImage
                      src={product.image}
                      alt={`${product.brand} ${product.name}`}
                      className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />

                    {/* Minimal Occasion Pill */}
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded-full bg-[#FAF9F7]/92 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.06em] text-[#141414] backdrop-blur-sm">
                        {product.occasion}
                      </span>
                      {inOutfit && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#141414] px-2 py-0.5 text-[10px] font-medium text-white">
                          <Check className="h-2.5 w-2.5" />
                          In Look
                        </span>
                      )}
                    </div>

                    {/* Hover Secondary Action Bar sliding smoothly over bottom of photo */}
                    <div
                      className="absolute inset-x-0 bottom-0 grid grid-cols-3 border-t border-neutral-200/80 bg-white/95 backdrop-blur-sm transition-transform duration-300 md:translate-y-full md:group-hover:translate-y-0"
                      style={{
                        transitionTimingFunction: `cubic-bezier(${EDITORIAL_EASE.join(',')})`,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => selectForOutfit(product)}
                        className={cn(
                          'border-r border-neutral-200/80 py-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors hover:bg-[#FAF9F7]',
                          inOutfit ? 'text-[#0F766E]' : 'text-[#141414]'
                        )}
                      >
                        {inOutfit ? 'Added' : '+ Outfit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openFitModal(product)}
                        className="border-r border-neutral-200/80 py-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#141414] transition-colors hover:bg-[#FAF9F7]"
                      >
                        Size Guide
                      </button>
                      <button
                        type="button"
                        onClick={() => addToCart(product, defaultSize)}
                        className="py-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#E11D48] transition-colors hover:bg-[#E11D48] hover:text-white"
                      >
                        Add to Bag
                      </button>
                    </div>
                  </div>

                  {/* Minimal Card Typography: Brand, Title, Price only */}
                  <div className="pt-3.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6B]">
                      {product.brand}
                    </p>
                    <div className="mt-1 flex items-baseline justify-between gap-3">
                      <h3 className="truncate text-[13.5px] font-medium text-[#141414]">
                        {product.name}
                      </h3>
                      <span className="shrink-0 text-[13.5px] font-semibold tabular-nums text-[#141414]">
                        {formatINR(product.price)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </motion.div>
        )}
      </section>
    </div>
  );
}
