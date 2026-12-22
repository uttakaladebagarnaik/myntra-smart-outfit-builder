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
import {
  KineticText,
  LUXE_EASE,
  LUXE_SPRING,
  TiltCard,
} from './motion/MotionPrimitives';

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

  // Multi-layer scroll-linked parallax inside the hero
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const watermarkX = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const watermarkY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 26]);
  const cardFrontY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const cardBackY = useTransform(scrollYProgress, [0, 1], [0, 32]);
  const tagDriftX = useTransform(scrollYProgress, [0, 1], [0, 28]);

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

  const heroLookA = PRODUCTS[2]; // Festive Kurta
  const heroLookB = PRODUCTS[3]; // Satin Wrap Evening Blouse

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Cinematic Editorial Hero Banner with Multi-Layer Parallax & Masked Kinetic Type */}
      <section
        ref={heroRef}
        className="animate-luxe-gradient relative overflow-hidden rounded-[2rem] border border-[#FFD1DC]/80 bg-gradient-to-br from-[#FFF1F4] via-[#FFFFFF] via-45% to-[#FFF2E4] px-6 py-9 shadow-[0_24px_60px_rgba(255,63,108,0.09)] sm:px-10 sm:py-12 lg:px-12 lg:py-14"
      >
        {/* Giant Background Watermark Typography shifting on scroll */}
        <motion.div
          style={{ x: watermarkX, y: watermarkY }}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -left-6 select-none whitespace-nowrap text-[clamp(5.5rem,14vw,12rem)] font-black leading-none tracking-[-0.06em] text-[#FF3F6C]/[0.055] will-change-transform"
        >
          STYLEMATCH
        </motion.div>

        <div className="pointer-events-none absolute -right-14 -top-16 h-80 w-80 rounded-full bg-gradient-to-br from-[#FF3F6C]/20 to-[#FF905A]/20 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Editorial Copy */}
          <motion.div style={{ y: copyY }} className="lg:col-span-7 will-change-transform">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: LUXE_EASE }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD1DC] bg-white/85 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF3F6C] shadow-sm backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Myntra Campus Hackathon 2026 · Luxe Edit
            </motion.span>

            <h1 className="mt-5 text-[2.25rem] font-black leading-[1.04] tracking-[-0.03em] text-[#282C3F] sm:text-5xl lg:text-[3.45rem]">
              <KineticText text="Build Complete Looks." delay={0.05} />
              <br />
              <KineticText
                text="Shop with Fit Confidence."
                delay={0.28}
                wordClassName="bg-gradient-to-r from-[#FF3F6C] via-[#FF5E7E] to-[#FF8A5B] bg-clip-text text-transparent"
              />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.52, ease: LUXE_EASE }}
              className="mt-4 max-w-xl text-sm leading-relaxed text-[#535766] sm:text-[15px]"
            >
              Mix and match a 3-piece outfit to unlock an instant{' '}
              <strong className="text-[#282C3F]">10% bundle discount</strong>, verify your size with
              our radial fit-confidence gauge, and share lookbook URLs in a single click.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.62, ease: LUXE_EASE }}
              className="mt-7 flex flex-wrap gap-3"
            >
              <motion.button
                type="button"
                data-cursor="STYLE"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={LUXE_SPRING}
                onClick={() => setActiveTab('builder')}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF3F6C] to-[#FF647F] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_32px_rgba(255,63,108,0.4)] transition hover:shadow-[0_16px_38px_rgba(255,63,108,0.52)]"
              >
                <Layers className="h-4 w-4" />
                Open Outfit Builder
              </motion.button>
              <motion.button
                type="button"
                data-cursor="FIT"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={LUXE_SPRING}
                onClick={() => setActiveTab('size-advisor')}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4D5D9]/80 bg-white/85 px-6 py-3.5 text-sm font-bold text-[#282C3F] shadow-sm backdrop-blur transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
              >
                <Ruler className="h-4 w-4" />
                {recommendedSize ? `My Size: ${recommendedSize}` : 'Calculate My Size'}
              </motion.button>
            </motion.div>

            {/* Compact Hero Stats */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.72, ease: LUXE_EASE }}
              className="mt-8 flex flex-wrap gap-6 border-t border-[#282C3F]/10 pt-5"
            >
              {[
                { label: 'Curated Pieces', value: `${PRODUCTS.length}+` },
                { label: 'Bundle Discount', value: '10% OFF' },
                { label: 'Fit Accuracy', value: '92% Avg' },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-xl font-black tracking-tight text-[#282C3F]">{s.value}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7E818C]">
                    {s.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Multi-Layer Floating Fashion Cards */}
          <div className="relative hidden h-[360px] lg:col-span-5 lg:block">
            {/* Back Tilted Card */}
            <motion.div
              style={{ y: cardBackY }}
              initial={{ opacity: 0, x: 30, rotate: 9 }}
              animate={{ opacity: 1, x: 0, rotate: 7 }}
              transition={{ duration: 0.75, delay: 0.3, ease: LUXE_EASE }}
              className="absolute right-2 top-2 w-48 overflow-hidden rounded-3xl border border-white bg-white p-2 shadow-[0_22px_50px_rgba(40,44,63,0.16)] will-change-transform"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-[#F5F5F6]">
                <ProductImage src={heroLookA.image} alt={heroLookA.name} />
              </div>
              <div className="px-1.5 pt-2">
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#FF3F6C]">
                  {heroLookA.occasion} Edit
                </p>
                <p className="truncate text-xs font-extrabold text-[#282C3F]">
                  {heroLookA.brand}
                </p>
              </div>
            </motion.div>

            {/* Front Hero Look Card */}
            <motion.div
              style={{ y: cardFrontY }}
              initial={{ opacity: 0, x: -24, rotate: -7 }}
              animate={{ opacity: 1, x: 0, rotate: -5 }}
              transition={{ duration: 0.75, delay: 0.18, ease: LUXE_EASE }}
              data-cursor="STYLE"
              onClick={() => setActiveTab('builder')}
              className="absolute bottom-2 left-4 w-56 cursor-pointer overflow-hidden rounded-3xl border border-white bg-white p-2.5 shadow-[0_28px_65px_rgba(40,44,63,0.22)] transition-transform duration-300 hover:scale-[1.03] will-change-transform"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-[#F5F5F6]">
                <ProductImage src={heroLookB.image} alt={heroLookB.name} />
              </div>
              <div className="flex items-center justify-between px-1.5 pt-2.5">
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-[#FF3F6C]">
                    Featured Look
                  </p>
                  <p className="truncate text-xs font-extrabold text-[#282C3F]">
                    {heroLookB.brand}
                  </p>
                </div>
                <span className="rounded-full bg-[#282C3F] px-2 py-0.5 text-[10px] font-bold text-white">
                  {formatINR(heroLookB.price)}
                </span>
              </div>
            </motion.div>

            {/* Floating Tag Chips drifting subtly */}
            <motion.div
              style={{ x: tagDriftX }}
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute left-2 top-8 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/90 px-3 py-1.5 text-[11px] font-bold text-emerald-700 shadow-lg backdrop-blur-md"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              AI Fit 92% Match
            </motion.div>

            <motion.div
              style={{ x: tagDriftX }}
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="pointer-events-none absolute bottom-10 right-0 inline-flex items-center gap-1.5 rounded-full border border-[#FFD1DC] bg-white/90 px-3 py-1.5 text-[11px] font-bold text-[#FF3F6C] shadow-lg backdrop-blur-md"
            >
              <Tag className="h-3.5 w-3.5" />
              10% Bundle Off
            </motion.div>
          </div>
        </div>
      </section>

      {/* Search & Smart Filters */}
      <section className="mt-6 rounded-2xl border border-[#EAEAEC] bg-white/90 p-4 shadow-[0_8px_28px_rgba(40,44,63,0.04)] backdrop-blur-md sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E818C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brands, styles, occasions (e.g. linen, kurta, office, black)..."
              className="w-full rounded-xl border border-[#EAEAEC] bg-[#F5F5F6]/90 py-2.5 pl-10 pr-9 text-sm font-medium text-[#282C3F] placeholder-[#7E818C] outline-none transition focus:border-[#FF3F6C] focus:bg-white focus:ring-2 focus:ring-[#FF3F6C]/15"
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

        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#F0F0F2] pt-4 lg:grid-cols-12 lg:items-center">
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

      {/* Product Grid with layout + AnimatePresence Shuffling & Spotlight 3D Tilt Cards */}
      {filteredProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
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
          layout
          className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => {
              const discount = getDiscountPercent(product.price, product.mrp);
              const inOutfit = isInOutfit(product);
              const chosenSize = getChosenSize(product);

              return (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.95 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: {
                      duration: 0.36,
                      delay: Math.min(index * 0.03, 0.25),
                      ease: LUXE_EASE,
                    },
                  }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
                >
                  <TiltCard maxTilt={6.5}>
                    {({ imgX, imgY }) => (
                      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#EAEAEC] bg-white shadow-[0_4px_18px_rgba(40,44,63,0.04)] transition-shadow duration-300 hover:border-[#FFD1DC] hover:shadow-[0_24px_48px_rgba(40,44,63,0.13)]">
                        {/* Image Container with inner depth parallax */}
                        <div
                          data-cursor="VIEW"
                          onClick={() => openFitModal(product)}
                          className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-[#F5F5F6]"
                        >
                          <motion.div
                            style={{ x: imgX, y: imgY }}
                            className="h-[108%] w-[108%] -translate-x-[4%] -translate-y-[4%] will-change-transform"
                          >
                            <ProductImage
                              src={product.image}
                              alt={`${product.brand} ${product.name}`}
                              className="transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          </motion.div>

                          {/* Subtle hover vignette */}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#282C3F]/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                          {/* Top Badges */}
                          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#282C3F] shadow-sm backdrop-blur">
                              {product.occasion}
                            </span>
                            {inOutfit && (
                              <motion.span
                                initial={{ scale: 0.6 }}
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
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute inset-x-3 bottom-3 flex translate-y-3 items-center gap-1.5 rounded-xl border border-white/50 bg-white/80 p-1.5 opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                          >
                            <button
                              type="button"
                              data-cursor="STYLE"
                              onClick={() => selectForOutfit(product)}
                              className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#282C3F] px-2 py-1.5 text-[10px] font-bold text-white transition hover:bg-[#FF3F6C]"
                            >
                              {inOutfit ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <Layers className="h-3 w-3" />
                              )}
                              {inOutfit ? 'In Look' : 'Style It'}
                            </button>
                            <button
                              type="button"
                              data-cursor="FIT"
                              onClick={() => openFitModal(product)}
                              className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-white/95 px-2 py-1.5 text-[10px] font-bold text-[#282C3F] transition hover:text-[#FF3F6C]"
                            >
                              <Ruler className="h-3 w-3 text-[#FF3F6C]" />
                              Quick Fit
                            </button>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="relative z-30 flex flex-1 flex-col p-4">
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

                          <div className="mt-auto pt-4">
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                data-cursor="STYLE"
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
                                data-cursor="FIT"
                                onClick={() => openFitModal(product)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-2.5 py-2 text-xs font-bold text-[#282C3F] transition hover:border-[#282C3F] hover:bg-white"
                              >
                                <Ruler className="h-3.5 w-3.5 text-[#FF3F6C]" />
                                Check Fit
                              </button>
                            </div>
                            <motion.button
                              type="button"
                              data-cursor="ADD"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => addToCart(product, chosenSize)}
                              className="btn-shimmer mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF3F6C] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#E62E59]"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              Add to Cart ({chosenSize})
                            </motion.button>
                          </div>
                        </div>
                      </article>
                    )}
                  </TiltCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
