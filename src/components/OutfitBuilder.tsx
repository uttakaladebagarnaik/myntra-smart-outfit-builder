import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Copy,
  Heart,
  Layers,
  Link2,
  RotateCcw,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { PRODUCT_MAP, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Occasion, Product, SavedOutfit } from '../types';
import { cn, formatINR, formatShortDate } from '../utils/format';
import { ProductImage } from './ProductImage';
import {
  AnimatedCounter,
  ConfettiBurst,
  ELASTIC_SPRING,
  LUXE_EASE,
  LUXE_SPRING,
  OdometerPrice,
} from './motion/MotionPrimitives';
import { fireLuxeConfetti } from '../utils/confetti';

type ActivePickerSlot = 'top' | 'bottom' | 'footwearOrAccessory';

export function OutfitBuilder() {
  const {
    outfit,
    selectForOutfit,
    clearOutfitSlot,
    clearOutfit,
    loadOutfitIds,
    savedOutfits,
    saveCurrentOutfit,
    deleteSavedOutfit,
    incrementOutfitSaveCount,
    addBundleToCart,
    showToast,
    setActiveTab,
    recommendedSize,
  } = useStore();

  const [activeSlot, setActiveSlot] = useState<ActivePickerSlot>('top');
  const [extraFilter, setExtraFilter] = useState<'All' | 'Footwear' | 'Accessories'>('All');
  const [occasionFilter, setOccasionFilter] = useState<'All' | Occasion>('All');
  const [outfitName, setOutfitName] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [saveBurstKey, setSaveBurstKey] = useState(0);
  const [shareBurstKey, setShareBurstKey] = useState(0);

  const selectedTop = outfit.top ? PRODUCT_MAP[outfit.top] : null;
  const selectedBottom = outfit.bottom ? PRODUCT_MAP[outfit.bottom] : null;
  const selectedExtra = outfit.footwearOrAccessory
    ? PRODUCT_MAP[outfit.footwearOrAccessory]
    : null;

  const selectedItems = useMemo(
    () =>
      [selectedTop, selectedBottom, selectedExtra].filter((item): item is Product =>
        Boolean(item)
      ),
    [selectedTop, selectedBottom, selectedExtra]
  );

  const subtotal = selectedItems.reduce((sum, item) => sum + item.price, 0);
  const totalMrp = selectedItems.reduce((sum, item) => sum + item.mrp, 0);
  const bundleEligible = selectedItems.length >= 2;
  const bundleDiscount = bundleEligible ? Math.round(subtotal * 0.1) : 0;
  const finalPrice = subtotal - bundleDiscount;

  const harmony = useMemo(() => {
    if (selectedItems.length === 0)
      return { label: 'Start styling your look', score: 0, occasion: 'Casual' as Occasion };
    const counts: Record<Occasion, number> = { Casual: 0, Ethnic: 0, Party: 0, Office: 0 };
    selectedItems.forEach((p) => {
      counts[p.occasion] += 1;
    });
    const topEntry = (Object.entries(counts) as Array<[Occasion, number]>).sort(
      (a, b) => b[1] - a[1]
    )[0];
    const score =
      selectedItems.length === 1
        ? 72
        : topEntry[1] === selectedItems.length
          ? 96
          : topEntry[1] >= 2
            ? 88
            : 78;
    const label =
      score >= 95
        ? `Perfect ${topEntry[0]} Harmony`
        : score >= 85
          ? `Balanced ${topEntry[0]} Fusion`
          : 'Eclectic Mix-and-Match';
    return { label, score, occasion: topEntry[0] };
  }, [selectedItems]);

  const pickerProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (activeSlot === 'top' && p.category !== 'Tops') return false;
      if (activeSlot === 'bottom' && p.category !== 'Bottoms') return false;
      if (activeSlot === 'footwearOrAccessory') {
        if (p.category !== 'Footwear' && p.category !== 'Accessories') return false;
        if (extraFilter !== 'All' && p.category !== extraFilter) return false;
      }
      if (occasionFilter !== 'All' && p.occasion !== occasionFilter) return false;
      return true;
    });
  }, [activeSlot, extraFilter, occasionFilter]);

  const buildShareUrl = (ids: {
    top: string | null;
    bottom: string | null;
    footwearOrAccessory: string | null;
  }) => {
    const url = new URL(window.location.href);
    url.search = '';
    if (ids.top) url.searchParams.set('top', ids.top);
    if (ids.bottom) url.searchParams.set('bottom', ids.bottom);
    if (ids.footwearOrAccessory) url.searchParams.set('footwear', ids.footwearOrAccessory);
    return url.toString();
  };

  const handleCopyShareLink = async (customIds?: {
    top: string | null;
    bottom: string | null;
    footwearOrAccessory: string | null;
  }) => {
    const targetIds = customIds ?? outfit;
    if (!targetIds.top && !targetIds.bottom && !targetIds.footwearOrAccessory) {
      showToast('Select at least one item to generate a share link', 'warning');
      return;
    }

    const shareUrl = buildShareUrl(targetIds);
    try {
      window.history.replaceState({}, '', shareUrl);
    } catch {
      // Ignore history restrictions
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }

    if (!customIds) {
      setCopiedLink(true);
      setShareBurstKey((k) => k + 1);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
    fireLuxeConfetti('subtle');
    showToast('Shareable outfit link copied to clipboard!');
  };

  const handleSaveOutfit = () => {
    if (selectedItems.length === 0) {
      showToast('Pick at least one item to save your look', 'warning');
      return;
    }
    saveCurrentOutfit(outfitName);
    setOutfitName('');
    setSaveBurstKey((k) => k + 1);
    fireLuxeConfetti('celebrate');
  };

  const handleShuffle = () => {
    const targetOccasions: Occasion[] = ['Casual', 'Office', 'Ethnic', 'Party'];
    const occ = targetOccasions[Math.floor(Math.random() * targetOccasions.length)];
    const tops = PRODUCTS.filter((p) => p.category === 'Tops' && p.occasion === occ);
    const bots = PRODUCTS.filter((p) => p.category === 'Bottoms' && p.occasion === occ);
    const extras = PRODUCTS.filter(
      (p) => (p.category === 'Footwear' || p.category === 'Accessories') && p.occasion === occ
    );
    const pick = (arr: Product[]) => arr[Math.floor(Math.random() * arr.length)]?.id ?? null;

    loadOutfitIds(
      {
        top: pick(tops),
        bottom: pick(bots),
        footwearOrAccessory: pick(extras),
      },
      false
    );
    showToast(`Styled a fresh ${occ} look for you!`, 'info');
  };

  const slots: Array<{
    key: ActivePickerSlot;
    title: string;
    subtitle: string;
    product: Product | null;
  }> = [
    { key: 'top', title: '1. Topwear', subtitle: 'Shirts, Kurtas & Tops', product: selectedTop },
    {
      key: 'bottom',
      title: '2. Bottomwear',
      subtitle: 'Jeans, Trousers & Palazzos',
      product: selectedBottom,
    },
    {
      key: 'footwearOrAccessory',
      title: '3. Footwear / Accessory',
      subtitle: 'Sneakers, Heels, Watches & Bags',
      product: selectedExtra,
    },
  ];

  const handleLoadSaved = (saved: SavedOutfit) => {
    loadOutfitIds(
      {
        top: saved.topId,
        bottom: saved.bottomId,
        footwearOrAccessory: saved.footwearOrAccessoryId,
      },
      false
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3F6C]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF3F6C]">
            <Layers className="h-3.5 w-3.5" />
            Mix-and-Match Lookbook
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#282C3F] sm:text-3xl">
            Smart Outfit Builder
          </h1>
          <p className="mt-1 text-sm text-[#535766]">
            Pair 1 Top + 1 Bottom + 1 Footwear or Accessory to unlock an instant{' '}
            <span className="font-bold text-[#FF3F6C]">10% bundle discount</span>.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEC] bg-white px-4 py-2 text-xs font-bold text-[#282C3F] shadow-sm transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Surprise Me
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={clearOutfit}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEC] bg-[#F5F5F6] px-4 py-2 text-xs font-bold text-[#535766] transition hover:bg-[#EAEAEC] hover:text-[#282C3F]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Slots
          </motion.button>
        </div>
      </div>

      {/* Builder Grid: Canvas + Summary */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 3 Interactive Outfit Slots with Spring Snap Physics */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {slots.map(({ key, title, subtitle, product }) => {
              const isFocused = activeSlot === key;
              return (
                <motion.div
                  key={key}
                  layout
                  transition={LUXE_SPRING}
                  whileHover={{ y: -3 }}
                  onClick={() => setActiveSlot(key)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setActiveSlot(key);
                  }}
                  className={cn(
                    'group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 bg-white transition-shadow',
                    isFocused
                      ? 'border-[#FF3F6C] shadow-[0_14px_34px_rgba(255,63,108,0.16)]'
                      : 'border-[#EAEAEC] hover:border-[#FFD1DC] hover:shadow-md'
                  )}
                >
                  <div className="flex items-center justify-between border-b border-[#F0F0F2] px-3.5 py-2.5">
                    <div>
                      <p className="text-xs font-extrabold text-[#282C3F]">{title}</p>
                      <p className="text-[10px] text-[#7E818C]">{subtitle}</p>
                    </div>
                    {product && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          clearOutfitSlot(key);
                        }}
                        aria-label={`Remove ${product.name}`}
                        className="rounded-full p-1 text-[#7E818C] transition hover:bg-[#FFF4F6] hover:text-[#FF3F6C]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </motion.button>
                    )}
                  </div>

                  <div style={{ perspective: 950 }} className="flex flex-1 flex-col">
                    <AnimatePresence mode="wait">
                      {product ? (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, rotateY: 82, scale: 0.9 }}
                          animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                          exit={{ opacity: 0, rotateY: -78, scale: 0.9 }}
                          transition={ELASTIC_SPRING}
                          style={{ transformStyle: 'preserve-3d' }}
                          className="flex flex-1 flex-col will-change-transform"
                        >
                          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F6]">
                            <ProductImage
                              src={product.image}
                              alt={product.name}
                              className="transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#282C3F] shadow-sm backdrop-blur">
                              {product.occasion}
                            </span>
                          </div>
                          <div className="p-3">
                            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#7E818C]">
                              {product.brand}
                            </p>
                            <p className="truncate text-xs font-semibold text-[#282C3F]">
                              {product.name}
                            </p>
                            <div className="mt-1 flex items-baseline gap-1.5">
                              <span className="text-sm font-extrabold text-[#282C3F]">
                                {formatINR(product.price)}
                              </span>
                              <span className="text-[11px] text-[#94969F] line-through">
                                {formatINR(product.mrp)}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`empty-${key}`}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="flex aspect-[4/5] flex-col items-center justify-center bg-[#F5F5F6]/60 p-6 text-center"
                        >
                          <motion.div
                            animate={{ y: [0, -4, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-[#D4D5D9] bg-white text-[#94969F] transition group-hover:border-[#FF3F6C] group-hover:text-[#FF3F6C]"
                          >
                            <Layers className="h-5 w-5" />
                          </motion.div>
                          <p className="mt-3 text-xs font-bold text-[#535766]">
                            Click to pick{' '}
                            {key === 'top'
                              ? 'a Top'
                              : key === 'bottom'
                                ? 'Bottoms'
                                : 'Footwear / Accessory'}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {isFocused && (
                    <motion.div
                      layoutId="activeSlotBar"
                      transition={LUXE_SPRING}
                      className="bg-gradient-to-r from-[#FF3F6C] to-[#FF7A9A] py-1 text-center text-[10px] font-bold uppercase tracking-wider text-white"
                    >
                      Editing Slot
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Interactive Item Picker for Focused Slot */}
          <div className="mt-6 rounded-2xl border border-[#EAEAEC] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-extrabold text-[#282C3F]">
                  Choose{' '}
                  {activeSlot === 'top'
                    ? 'Topwear'
                    : activeSlot === 'bottom'
                      ? 'Bottomwear'
                      : 'Footwear or Accessory'}
                </h2>
                <p className="text-xs text-[#7E818C]">
                  Click any piece below to snap it into your outfit preview with spring physics.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeSlot === 'footwearOrAccessory' &&
                  (['All', 'Footwear', 'Accessories'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setExtraFilter(type)}
                      className={cn(
                        'rounded-full px-3 py-1 text-[11px] font-bold transition',
                        extraFilter === type
                          ? 'bg-[#282C3F] text-white'
                          : 'bg-[#F5F5F6] text-[#535766] hover:bg-[#EAEAEC]'
                      )}
                    >
                      {type}
                    </button>
                  ))}

                {(['All', 'Casual', 'Office', 'Ethnic', 'Party'] as const).map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setOccasionFilter(occ)}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[11px] font-semibold transition',
                      occasionFilter === occ
                        ? 'bg-[#FF3F6C] text-white'
                        : 'border border-[#EAEAEC] bg-white text-[#535766] hover:border-[#FF3F6C]/40'
                    )}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            <motion.div
              key={`${activeSlot}-${extraFilter}-${occasionFilter}`}
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.04 } },
              }}
              className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
            >
              {pickerProducts.map((product) => {
                const isSelected = outfit[activeSlot] === product.id;
                return (
                  <motion.button
                    key={product.id}
                    type="button"
                    variants={{
                      hidden: { opacity: 0, y: 12, scale: 0.96 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        transition: { duration: 0.3, ease: LUXE_EASE },
                      },
                    }}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => selectForOutfit(product)}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-xl border text-left transition',
                      isSelected
                        ? 'border-[#FF3F6C] bg-[#FFF4F6] ring-2 ring-[#FF3F6C]/15'
                        : 'border-[#EAEAEC] bg-white hover:border-[#FF3F6C]/50 hover:shadow-md'
                    )}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F6]">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0, rotate: -45 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0 }}
                            transition={LUXE_SPRING}
                            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#FF3F6C] text-white shadow"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-[10px] font-bold uppercase text-[#7E818C]">
                        {product.brand}
                      </p>
                      <p className="truncate text-xs font-semibold text-[#282C3F]">
                        {product.name}
                      </p>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#282C3F]">
                          {formatINR(product.price)}
                        </span>
                        <span className="text-[10px] font-medium text-[#7E818C]">
                          {product.occasion}
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* Right: Pricing & Share Sidebar with Animated Counters & Confetti */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 space-y-4">
            <div className="rounded-2xl border border-[#EAEAEC] bg-white p-5 shadow-[0_12px_32px_rgba(40,44,63,0.06)]">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#282C3F]">Look Summary</h2>
                <span className="rounded-full bg-[#FF3F6C]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#FF3F6C]">
                  {selectedItems.length}/3 pieces
                </span>
              </div>

              {/* Style Harmony Gauge */}
              {selectedItems.length > 0 && (
                <div className="mt-4 rounded-xl bg-gradient-to-r from-[#FFF4F6] to-[#FFF9F0] p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#282C3F]">
                      <Sparkles className="h-3.5 w-3.5 text-[#FF3F6C]" />
                      {harmony.label}
                    </span>
                    <AnimatedCounter
                      value={harmony.score}
                      suffix="%"
                      className="text-[#FF3F6C]"
                    />
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${harmony.score}%` }}
                      transition={LUXE_SPRING}
                      className="h-full rounded-full bg-gradient-to-r from-[#FF3F6C] to-[#FF905A]"
                    />
                  </div>
                </div>
              )}

              {/* Animated Live Price Breakdown */}
              <div className="mt-4 space-y-2.5 border-t border-[#F0F0F2] pt-4 text-sm">
                <div className="flex justify-between text-[#535766]">
                  <span>Total MRP</span>
                  <AnimatedCounter value={totalMrp} currency className="line-through" />
                </div>
                <div className="flex justify-between text-[#535766]">
                  <span>Catalog Price</span>
                  <AnimatedCounter
                    value={subtotal}
                    currency
                    className="font-semibold text-[#282C3F]"
                  />
                </div>
                <div className="flex justify-between text-emerald-600">
                  <span className="font-semibold">
                    Bundle Discount (10%){!bundleEligible && ' — pick 2+ items'}
                  </span>
                  <span className="inline-flex items-baseline font-bold">
                    <OdometerPrice value={bundleDiscount} prefix="−" />
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#EAEAEC] pt-3">
                  <span className="text-base font-extrabold text-[#282C3F]">Final Look Price</span>
                  <OdometerPrice
                    value={finalPrice}
                    className="text-2xl font-extrabold text-[#FF3F6C]"
                  />
                </div>
                {totalMrp > finalPrice && (
                  <p className="text-right text-[11px] font-semibold text-emerald-600">
                    You save <AnimatedCounter value={totalMrp - finalPrice} currency /> total on
                    this look!
                  </p>
                )}
              </div>

              {/* Bundle to Cart */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                disabled={selectedItems.length === 0}
                onClick={() => {
                  addBundleToCart(selectedItems, recommendedSize ?? undefined);
                  setActiveTab('cart');
                }}
                className="btn-shimmer mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3F6C] to-[#FF647F] px-4 py-3 text-sm font-bold text-white shadow-[0_8px_22px_rgba(255,63,108,0.28)] transition hover:shadow-[0_12px_28px_rgba(255,63,108,0.4)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                Add Outfit Bundle to Bag
              </motion.button>

              {/* Shareable URL Link with Micro-Confetti */}
              <div className="relative mt-2.5">
                <ConfettiBurst triggerKey={shareBurstKey} />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleCopyShareLink()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#282C3F] bg-white px-4 py-2.5 text-xs font-bold text-[#282C3F] transition hover:bg-[#282C3F] hover:text-white"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-500" />
                      Link Copied!
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4" />
                      Copy Shareable Outfit Link
                    </>
                  )}
                </motion.button>
              </div>

              {/* Save to Profile with Micro-Confetti */}
              <div className="relative mt-4 border-t border-[#F0F0F2] pt-4">
                <label
                  htmlFor="outfit-name-input"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#7E818C]"
                >
                  Save Outfit to Profile
                </label>
                <div className="relative flex gap-2">
                  <ConfettiBurst triggerKey={saveBurstKey} />
                  <input
                    id="outfit-name-input"
                    type="text"
                    value={outfitName}
                    onChange={(e) => setOutfitName(e.target.value)}
                    placeholder={`e.g. ${harmony.occasion} Brunch Edit`}
                    className="min-w-0 flex-1 rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3 py-2 text-xs font-medium text-[#282C3F] outline-none focus:border-[#FF3F6C] focus:bg-white"
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.93 }}
                    onClick={handleSaveOutfit}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#282C3F] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#FF3F6C]"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    Save
                  </motion.button>
                </div>
              </div>
            </div>

            {/* URL Preview Chip */}
            <div className="rounded-2xl border border-[#EAEAEC] bg-[#F5F5F6]/70 p-3.5 text-[11px] text-[#535766]">
              <p className="font-bold text-[#282C3F]">Shareable Query Preview:</p>
              <code className="mt-1 block break-all rounded-lg bg-white px-2.5 py-1.5 font-mono text-[10px] text-[#FF3F6C]">
                ?top={outfit.top ?? '—'}&amp;bottom={outfit.bottom ?? '—'}&amp;footwear=
                {outfit.footwearOrAccessory ?? '—'}
              </code>
            </div>
          </div>
        </aside>
      </div>

      {/* Saved Outfits Gallery */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[#282C3F]">
              Saved Outfits{' '}
              <span className="ml-1 rounded-full bg-[#FF3F6C]/10 px-2.5 py-0.5 text-xs font-bold text-[#FF3F6C]">
                {savedOutfits.length}
              </span>
            </h2>
            <p className="text-xs text-[#7E818C]">
              Persisted locally in your browser. Click any look to reload or share its URL.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence>
            {savedOutfits.map((saved) => {
              const thumbs = [
                saved.topId ? PRODUCT_MAP[saved.topId] : null,
                saved.bottomId ? PRODUCT_MAP[saved.bottomId] : null,
                saved.footwearOrAccessoryId ? PRODUCT_MAP[saved.footwearOrAccessoryId] : null,
              ].filter((p): p is Product => Boolean(p));

              return (
                <motion.div
                  key={saved.id}
                  layout
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={LUXE_SPRING}
                  whileHover={{ y: -4 }}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#EAEAEC] bg-white shadow-sm transition-shadow hover:border-[#FFD1DC] hover:shadow-lg"
                >
                  <div className="grid h-40 grid-cols-3 gap-0.5 bg-[#F5F5F6]">
                    {thumbs.map((p) => (
                      <div key={p.id} className="overflow-hidden">
                        <ProductImage src={p.image} alt={p.name} />
                      </div>
                    ))}
                    {Array.from({ length: Math.max(0, 3 - thumbs.length) }).map((_, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-center bg-[#F5F5F6] text-[10px] font-semibold text-[#94969F]"
                      >
                        Empty
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-1 flex-col p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-[#282C3F]">
                          {saved.name}
                        </p>
                        <p className="text-[11px] text-[#7E818C]">
                          {saved.occasion} · {formatShortDate(saved.createdAt)}
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.8 }}
                        onClick={() => incrementOutfitSaveCount(saved.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFF4F6] px-2 py-0.5 text-[11px] font-bold text-[#FF3F6C] transition hover:bg-[#FF3F6C] hover:text-white"
                      >
                        <Heart className="h-3 w-3 fill-current" />
                        {saved.saves}
                      </motion.button>
                    </div>

                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="text-base font-extrabold text-[#282C3F]">
                        {formatINR(saved.discountedPrice)}
                      </span>
                      {saved.totalPrice > saved.discountedPrice && (
                        <span className="text-xs text-[#94969F] line-through">
                          {formatINR(saved.totalPrice)}
                        </span>
                      )}
                    </div>

                    <div className="mt-auto flex items-center gap-1.5 pt-3">
                      <button
                        type="button"
                        onClick={() => handleLoadSaved(saved)}
                        className="flex-1 rounded-lg bg-[#282C3F] py-1.5 text-xs font-bold text-white transition hover:bg-[#FF3F6C]"
                      >
                        Load Look
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyShareLink({
                            top: saved.topId,
                            bottom: saved.bottomId,
                            footwearOrAccessory: saved.footwearOrAccessoryId,
                          })
                        }
                        aria-label="Copy share link"
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#EAEAEC] text-[#535766] transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedOutfit(saved.id)}
                        aria-label="Delete saved outfit"
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#EAEAEC] text-[#535766] transition hover:border-red-300 hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
