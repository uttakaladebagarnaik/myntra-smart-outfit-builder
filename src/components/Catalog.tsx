import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  Check,
  Layers,
  RotateCcw,
  Ruler,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { CATEGORIES, OCCASIONS, PRODUCTS, SIZES } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Category, Occasion, Product, Size } from '../types';
import { cn, formatINR, getDiscountPercent } from '../utils/format';
import { ProductImage } from './ProductImage';
import { LUXE_EASE, LUXE_SPRING, TiltCard } from './motion/MotionPrimitives';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const FLOATING_TAGS = [
  {
    label: 'AI Fit 92% Match',
    icon: ShieldCheck,
    className: 'right-4 top-4 text-emerald-700 bg-white/85 border-emerald-200/70',
    driftY: -8,
    delay: 0,
  },
  {
    label: '10% Bundle Savings',
    icon: Tag,
    className: 'right-10 bottom-6 text-[#FF3F6C] bg-white/85 border-[#FFD1DC]',
    driftY: 8,
    delay: 0.6,
  },
  {
    label: 'Myntra Luxe 2026',
    icon: Sparkles,
    className: 'right-40 top-10 text-[#282C3F] bg-white/80 border-[#EAEAEC]',
    driftY: -6,
    delay: 1.1,
  },
];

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

  // Smooth scroll-linked parallax on hero banner
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const orbParallaxY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const copyParallaxY = useTransform(scrollYProgress, [0, 1], [0, 22]);
  const badgesParallaxY = useTransform(scrollYProgress, [0, 1], [0, -24]);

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

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Luxury Animated Gradient Hero Banner with Parallax */}
      <section
        ref={heroRef}
        className="animate-luxe-gradient relative overflow-hidden rounded-3xl border border-[#FFD1DC]/80 bg-gradient-to-br from-[#FFF1F4] via-[#FFFFFF] via-45% to-[#FFF3E6] p-6 shadow-[0_18px_50px_rgba(255,63,108,0.08)] sm:p-8 lg:p-11"
      >
        {/* Parallax Glow Orbs */}
        <motion.div
          style={{ y: orbParallaxY }}
          className="pointer-events-none absolute -right-14 -top-14 h-72 w-72 rounded-full bg-gradient-to-br from-[#FF3F6C]/20 to-[#FF905A]/20 blur-3xl"
        />
        <motion.div
          style={{ y: badgesParallaxY }}
          className="pointer-events-none absolute -bottom-16 left-1/4 h-56 w-56 rounded-full bg-amber-300/20 blur-3xl"
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,63,108,0.08),transparent_48%)]" />

        {/* Subtle Floating Fashion Tag Badges (Desktop) */}
        <motion.div
          style={{ y: badgesParallaxY }}
          className="pointer-events-none hidden lg:block"
          aria-hidden="true"
        >
          {FLOATING_TAGS.map(({ label, icon: Icon, className, driftY, delay }) => (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: [0, driftY, 0],
              }}
              transition={{
                opacity: { duration: 0.5, delay: 0.25 + delay * 0.2 },
                scale: { duration: 0.5, delay: 0.25 + delay * 0.2 },
                y: { duration: 4.6 + delay, repeat: Infinity, ease: 'easeInOut' },
              }}
              className={cn(
                'absolute inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold shadow-[0_8px_24px_rgba(40,44,63,0.08)] backdrop-blur-md',
                className
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </motion.span>
          ))}
        </motion.div>

        <motion.div
          style={{ y: copyParallaxY }}
          className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center"
        >
          <div className="max-w-2xl">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: LUXE_EASE }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD1DC] bg-white/80 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#FF3F6C] shadow-sm backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Myntra Campus Hackathon 2026 · Luxe Edit
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: LUXE_EASE }}
              className="mt-4 text-3xl font-extrabold tracking-tight text-[#282C3F] sm:text-5xl sm:leading-[1.08]"
            >
              Build Complete Looks.{' '}
              <span className="bg-gradient-to-r from-[#FF3F6C] via-[#FF5E7E] to-[#FF8A5B] bg-clip-text text-transparent">
                Shop with Fit Confidence.
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: LUXE_EASE }}
              className="mt-3 max-w-xl text-sm leading-relaxed text-[#535766] sm:text-[15px]"
            >
              Curate a 3-piece outfit to unlock an instant <strong>10% bundle discount</strong>,
              predict your ideal size with our confidence calculator, and share lookbook links in
              one click.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: LUXE_EASE }}
              className="mt-6 flex flex-wrap gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={LUXE_SPRING}
                onClick={() => setActiveTab('builder')}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF3F6C] to-[#FF647F] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_28px_rgba(255,63,108,0.38)] transition hover:shadow-[0_14px_34px_rgba(255,63,108,0.5)]"
              >
                <Layers className="h-4 w-4" />
                Open Outfit Builder
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={LUXE_SPRING}
                onClick={() => setActiveTab('size-advisor')}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4D5D9]/80 bg-white/85 px-6 py-3 text-sm font-bold text-[#282C3F] shadow-sm backdrop-blur transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
              >
                <Ruler className="h-4 w-4" />
                {recommendedSize ? `My Size: ${recommendedSize}` : 'Calculate My Size'}
              </motion.button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.2, ease: LUXE_EASE }}
            className="grid grid-cols-3 gap-3 sm:max-w-sm lg:mt-16"
          >
            {[
              { label: 'Curated Styles', value: `${PRODUCTS.length}+` },
              { label: 'Bundle Savings', value: '10% OFF' },
              { label: 'Fit Accuracy', value: '92%' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                whileHover={{ y: -3, scale: 1.03 }}
                transition={LUXE_SPRING}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-white/80 bg-white/75 p-3.5 text-center shadow-[0_8px_24px_rgba(40,44,63,0.06)] backdrop-blur-md"
                style={{ transitionDelay: `${i * 40}ms` }}
              >
                <div className="text-lg font-extrabold text-[#282C3F] sm:text-xl">{stat.value}</div>
                <div className="mt-0.5 text-[11px] font-medium text-[#7E818C]">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Search & Smart Filters */}
      <section className="mt-6 rounded-2xl border border-[#EAEAEC] bg-white/95 p-4 shadow-[0_6px_24px_rgba(40,44,63,0.04)] backdrop-blur sm:p-5">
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

      {/* Product Grid with Staggered Entrance + 3D Tilt Cards */}
      <AnimatePresence mode="wait">
        {filteredProducts.length === 0 ? (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25, ease: LUXE_EASE }}
            className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D4D5D9] bg-[#F5F5F6]/60 px-6 py-16 text-center"
          >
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
          </motion.div>
        ) : (
          <motion.div
            key={filterKey}
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.045 },
              },
            }}
            className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredProducts.map((product) => {
              const discount = getDiscountPercent(product.price, product.mrp);
              const inOutfit = isInOutfit(product);
              const chosenSize = getChosenSize(product);

              return (
                <motion.div
                  key={product.id}
                  variants={{
                    hidden: { opacity: 0, y: 20, scale: 0.97 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: { duration: 0.38, ease: LUXE_EASE },
                    },
                  }}
                >
                  <TiltCard maxTilt={5}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#EAEAEC] bg-white shadow-[0_4px_16px_rgba(40,44,63,0.04)] transition-shadow duration-300 hover:border-[#FFD1DC] hover:shadow-[0_20px_42px_rgba(40,44,63,0.12)]">
                      {/* Image Container */}
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F6]">
                        <ProductImage
                          src={product.image}
                          alt={`${product.brand} ${product.name}`}
                          className="transition-transform duration-700 ease-out group-hover:scale-110"
                        />

                        {/* Subtle Luxury Dark Gradient on Hover */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#282C3F]/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                        {/* Top Badges */}
                        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#282C3F] shadow-sm backdrop-blur">
                            {product.occasion}
                          </span>
                          {inOutfit && (
                            <motion.span
                              initial={{ scale: 0.7 }}
                              animate={{ scale: 1 }}
                              transition={LUXE_SPRING}
                              className="inline-flex items-center gap-1 rounded-full bg-[#FF3F6C] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm"
                            >
                              <Check className="h-3 w-3" />
                              In Lookbook
                            </motion.span>
                          )}
                        </div>

                        {/* Rating Pill */}
                        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[11px] font-bold text-[#282C3F] shadow-sm backdrop-blur transition-opacity duration-200 group-hover:opacity-0">
                          <span>{product.rating.toFixed(1)}</span>
                          <Star className="h-3 w-3 fill-emerald-500 text-emerald-500" />
                          <span className="text-[#94969F]">|</span>
                          <span className="font-semibold text-[#535766]">
                            {product.ratingCount >= 1000
                              ? `${(product.ratingCount / 1000).toFixed(1)}k`
                              : product.ratingCount}
                          </span>
                        </div>

                        {/* Soft Glassmorphism Quick-Action Overlay on Hover */}
                        <div className="absolute inset-x-3 bottom-3 flex translate-y-3 items-center gap-1.5 rounded-xl border border-white/40 bg-white/80 p-1.5 opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => selectForOutfit(product)}
                            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#282C3F] px-2 py-1.5 text-[10px] font-bold text-white transition hover:bg-[#FF3F6C]"
                          >
                            {inOutfit ? <Check className="h-3 w-3" /> : <Layers className="h-3 w-3" />}
                            {inOutfit ? 'In Look' : 'Style It'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openFitModal(product)}
                            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-white/95 px-2 py-1.5 text-[10px] font-bold text-[#282C3F] transition hover:text-[#FF3F6C]"
                          >
                            <Ruler className="h-3 w-3 text-[#FF3F6C]" />
                            Quick Fit
                          </button>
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
                            <span className="text-xs font-bold text-[#FF905A]">
                              ({discount}% OFF)
                            </span>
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
                                    setSelectedCardSizes((prev) => ({
                                      ...prev,
                                      [product.id]: size,
                                    }))
                                  }
                                  className={cn(
                                    'flex h-6 w-6 items-center justify-center rounded text-[10px] font-bold transition',
                                    !available &&
                                      'cursor-not-allowed border border-[#F0F0F2] text-[#C8C9D0] line-through',
                                    available &&
                                      !selected &&
                                      'border border-[#EAEAEC] text-[#535766] hover:border-[#282C3F]',
                                    selected &&
                                      'border border-[#FF3F6C] bg-[#FF3F6C]/10 text-[#FF3F6C]'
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
                              {inOutfit ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Layers className="h-3.5 w-3.5" />
                              )}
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
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => addToCart(product, chosenSize)}
                            className="btn-shimmer mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF3F6C] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#E62E59]"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            Add to Cart ({chosenSize})
                          </motion.button>
                        </div>
                      </div>
                    </article>
                  </TiltCard>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
