import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Check, RotateCcw, Search, Star, X } from 'lucide-react';
import { CATEGORIES, OCCASIONS, PRODUCTS, SIZES } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Category, Occasion, Product, Size } from '../types';
import { cn, formatINR, getDiscountPercent } from '../utils/format';
import { ProductImage } from './ProductImage';
import { EDITORIAL_EASE } from '../utils/motion';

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

  // Scroll-linked parallax depth on staggered 3-photo hero collage
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const colLeftY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const colRightTopY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const colRightBotY = useTransform(scrollYProgress, [0, 1], [0, -30]);

  useEffect(() => {
    if (searchInputTrigger > 0) {
      collectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => searchInputRef.current?.focus(), 320);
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

  const heroMain = PRODUCTS[3];
  const heroSecond = PRODUCTS[0];
  const heroThird = PRODUCTS[7];

  return (
    <div>
      {/* DRAMATIC DEEP OBSIDIAN FULL-WIDTH HERO */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-white/10 bg-[#0B0B0D] text-white"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,63,108,0.16),transparent_48%)]" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          {/* Oversized Kinetic Typography */}
          <div className="relative z-10 lg:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-200"
            >
              <span className="h-2 w-2 rounded-full bg-[#FF3F6C]" />
              Myntra Luxe Edit &bull; 2026
            </motion.p>

            <h1 className="font-display mt-6 text-[clamp(2.8rem,6.5vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-white">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ opacity: 0, y: 44 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
                  className="block will-change-transform"
                >
                  CURATED
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ opacity: 0, y: 44 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.2, ease: EDITORIAL_EASE }}
                  className="block text-[#FF3F6C] will-change-transform"
                >
                  OUTFITS.
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ opacity: 0, y: 44 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.32, ease: EDITORIAL_EASE }}
                  className="block will-change-transform"
                >
                  TRUE FIT.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42, ease: EDITORIAL_EASE }}
              className="mt-5 max-w-md text-[15px] leading-relaxed text-neutral-400"
            >
              Build complete three-piece looks with instant 10% bundle savings, check honest size
              guidance before buying, and share looks in one link.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.52, ease: EDITORIAL_EASE }}
              className="mt-8 flex flex-wrap gap-3.5"
            >
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={scrollToCollection}
                className="rounded-full bg-[#FF3F6C] px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.12em] text-white shadow-lg shadow-[#FF3F6C]/25 transition-colors hover:bg-[#E62E59]"
              >
                Explore Collection
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveTab('builder')}
                className="rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.12em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#0B0B0D]"
              >
                Build an Outfit
              </motion.button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.62, ease: EDITORIAL_EASE }}
              className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6"
            >
              <div>
                <p className="font-display text-2xl font-extrabold text-white">20+</p>
                <p className="mt-0.5 text-[11px] font-medium text-neutral-400">Curated Styles</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-[#FF3F6C]">10%</p>
                <p className="mt-0.5 text-[11px] font-medium text-neutral-400">Bundle Savings</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-emerald-400">92%</p>
                <p className="mt-0.5 text-[11px] font-medium text-neutral-400">Fit Confidence</p>
              </div>
            </motion.div>
          </div>

          {/* Staggered 3-Photo Lookbook Collage with Scroll Parallax */}
          <div className="grid grid-cols-12 items-start gap-4 lg:col-span-6">
            <motion.div
              style={{ y: colLeftY }}
              initial={{ opacity: 0, x: -24, y: 20, scale: 1.06 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.16, ease: EDITORIAL_EASE }}
              className="col-span-7 overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-2 shadow-2xl will-change-transform"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-xl bg-neutral-900">
                <ProductImage
                  src={heroMain.image}
                  alt={heroMain.name}
                  className="transition-transform duration-500 hover:scale-[1.06]"
                />
              </div>
              <div className="flex items-center justify-between px-2 pt-3 pb-1 text-xs">
                <span className="font-bold uppercase tracking-wider text-white">
                  {heroMain.brand}
                </span>
                <span className="font-semibold text-[#FF3F6C]">{formatINR(heroMain.price)}</span>
              </div>
            </motion.div>

            <div className="col-span-5 mt-8 space-y-4 sm:mt-12">
              <motion.div
                style={{ y: colRightTopY }}
                initial={{ opacity: 0, x: 24, y: -14, scale: 1.06 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.28, ease: EDITORIAL_EASE }}
                className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-2 shadow-2xl will-change-transform"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-xl bg-neutral-900">
                  <ProductImage
                    src={heroSecond.image}
                    alt={heroSecond.name}
                    className="transition-transform duration-500 hover:scale-[1.06]"
                  />
                </div>
              </motion.div>

              <motion.div
                style={{ y: colRightBotY }}
                initial={{ opacity: 0, x: 22, y: 24, scale: 1.06 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.4, ease: EDITORIAL_EASE }}
                className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-2 shadow-2xl will-change-transform"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-neutral-900">
                  <ProductImage
                    src={heroThird.image}
                    alt={heroThird.name}
                    className="transition-transform duration-500 hover:scale-[1.06]"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* CRISP STUDIO IVORY PRODUCT CANVAS */}
      <section
        ref={collectionRef}
        id="collection"
        className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 lg:px-8"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF3F6C]">
              The Catalog
            </p>
            <h2 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-[#0B0B0D] sm:text-4xl">
              Latest Drops
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={catalogSearchQuery}
                onChange={(e) => setCatalogSearchQuery(e.target.value)}
                placeholder="Search brands, styles, colors..."
                className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-9 text-xs font-medium text-[#0B0B0D] placeholder-neutral-400 shadow-sm outline-none transition focus:border-[#0B0B0D]"
              />
              {catalogSearchQuery && (
                <button
                  type="button"
                  onClick={() => setCatalogSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#0B0B0D]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort collection"
              className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B0B0D] shadow-sm outline-none focus:border-[#0B0B0D]"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </motion.div>

        {/* Crisp White Filter Panel on Ivory Canvas */}
        <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
              {CATEGORIES.map((category) => (
                <motion.button
                  key={category}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors',
                    selectedCategory === category
                      ? 'bg-[#0B0B0D] text-white'
                      : 'border border-neutral-200 bg-[#F7F5F2] text-neutral-700 hover:border-[#0B0B0D] hover:text-[#0B0B0D]'
                  )}
                >
                  {category}
                </motion.button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                {OCCASIONS.map((occ) => (
                  <motion.button
                    key={occ}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedOccasion(occ)}
                    className={cn(
                      'shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-colors',
                      selectedOccasion === occ
                        ? 'bg-[#FF3F6C] text-white'
                        : 'bg-[#F7F5F2] text-neutral-600 hover:bg-neutral-200 hover:text-[#0B0B0D]'
                    )}
                  >
                    {occ}
                  </motion.button>
                ))}
              </div>

              <div className="flex items-center gap-1 border-l border-neutral-200 pl-4">
                {SIZES.map((sz) => (
                  <motion.button
                    key={sz}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedSize(sz)}
                    className={cn(
                      'h-7 min-w-7 rounded-lg px-1.5 text-[11px] font-bold transition-colors',
                      selectedSize === sz
                        ? 'bg-[#0B0B0D] text-white'
                        : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#0B0B0D]'
                    )}
                  >
                    {sz}
                  </motion.button>
                ))}
              </div>

              <div className="flex items-center gap-2.5 border-l border-neutral-200 pl-4">
                <span className="whitespace-nowrap text-[11px] font-bold tabular-nums text-[#0B0B0D]">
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
                  className="h-1.5 w-24 cursor-pointer appearance-none rounded-full bg-neutral-200 accent-[#FF3F6C]"
                />
              </div>

              {hasActiveFilters && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FF3F6C]/10 px-3 py-1 text-[11px] font-bold text-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </motion.button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs font-semibold text-neutral-600">
          <span>
            Showing <strong className="text-[#0B0B0D]">{filteredProducts.length}</strong> of{' '}
            {PRODUCTS.length} items
          </span>
          {recommendedSize && (
            <span className="rounded-full bg-[#059669]/10 px-3 py-1 text-[11px] font-bold text-[#059669]">
              Default Size: {recommendedSize}
            </span>
          )}
        </div>

        {/* High-Contrast White Cards on Studio Ivory Canvas */}
        {filteredProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-2xl border border-neutral-200 bg-white px-6 py-24 text-center shadow-sm"
          >
            <h3 className="font-display text-2xl font-extrabold text-[#0B0B0D]">
              No matching pieces
            </h3>
            <p className="mt-2 text-sm text-neutral-500">
              Try raising your budget range or clearing a filter.
            </p>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={resetFilters}
              className="mt-6 rounded-full bg-[#FF3F6C] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#E62E59]"
            >
              Reset Filters
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product, index) => {
                const inOutfit = isInOutfit(product);
                const defaultSize = getDefaultSize(product);
                const discount = getDiscountPercent(product.price, product.mrp);

                return (
                  <motion.article
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      layout: { duration: 0.35, ease: EDITORIAL_EASE },
                      opacity: { duration: 0.48, delay: (index % 4) * 0.06, ease: EDITORIAL_EASE },
                      y: { duration: 0.52, delay: (index % 4) * 0.06, ease: EDITORIAL_EASE },
                    }}
                    whileHover={{ y: -8, transition: { duration: 0.28, ease: EDITORIAL_EASE } }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow duration-300 hover:border-neutral-300 hover:shadow-xl will-change-transform"
                  >
                    {/* Tall 3:4 Portrait Photo */}
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                      <ProductImage
                        src={product.image}
                        alt={`${product.brand} ${product.name}`}
                        className="transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                      />

                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span className="rounded-full bg-[#0B0B0D]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                          {product.occasion}
                        </span>
                        {inOutfit && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-2.5 py-1 text-[10px] font-bold text-white shadow">
                            <Check className="h-3 w-3" />
                            In Look
                          </span>
                        )}
                      </div>

                      <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-[#0B0B0D] shadow-sm">
                        <span>{product.rating.toFixed(1)}</span>
                        <Star className="h-3 w-3 fill-[#059669] text-[#059669]" />
                      </div>

                      {/* Dark Glass Quick-Action Bar Sliding Up */}
                      <div className="absolute inset-x-2.5 bottom-2.5 grid grid-cols-3 gap-1 rounded-xl border border-white/15 bg-[#0B0B0D]/85 p-1.5 text-white backdrop-blur-md transition-all duration-300 md:translate-y-4 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => selectForOutfit(product)}
                          className={cn(
                            'rounded-lg py-2 text-[10px] font-bold uppercase tracking-wide transition-colors',
                            inOutfit
                              ? 'bg-[#059669] text-white'
                              : 'bg-white/10 text-white hover:bg-white hover:text-[#0B0B0D]'
                          )}
                        >
                          {inOutfit ? 'Added' : '+ Outfit'}
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => openFitModal(product)}
                          className="rounded-lg bg-white/10 py-2 text-[10px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-white hover:text-[#0B0B0D]"
                        >
                          Check Fit
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => addToCart(product, defaultSize)}
                          className="rounded-lg bg-[#FF3F6C] py-2 text-[10px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#E62E59]"
                        >
                          Add to Bag
                        </motion.button>
                      </div>
                    </div>

                    {/* Crisp Card Body */}
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-neutral-500">
                        {product.brand}
                      </p>
                      <h3 className="mt-1 truncate text-sm font-bold text-[#0B0B0D]">
                        {product.name}
                      </h3>
                      <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                        <span className="text-base font-extrabold text-[#0B0B0D]">
                          {formatINR(product.price)}
                        </span>
                        <span className="text-xs text-neutral-400 line-through">
                          {formatINR(product.mrp)}
                        </span>
                        {discount > 0 && (
                          <span className="text-xs font-bold text-[#FF3F6C]">
                            {discount}% OFF
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </div>
  );
}
