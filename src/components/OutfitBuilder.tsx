import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Copy,
  Heart,
  Link2,
  RotateCcw,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import { PRODUCT_MAP, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { Occasion, Product, SavedOutfit } from '../types';
import { cn, formatINR, formatShortDate } from '../utils/format';
import { ProductImage } from './ProductImage';
import { AnimatedPrice } from './AnimatedPrice';
import { EDITORIAL_EASE, FADE_TRANSITION } from '../utils/motion';

type ActivePickerSlot = 'top' | 'bottom' | 'footwearOrAccessory';

const PICKER_TABS: Array<{ key: ActivePickerSlot; label: string }> = [
  { key: 'top', label: 'Tops' },
  { key: 'bottom', label: 'Bottoms' },
  { key: 'footwearOrAccessory', label: 'Footwear & Acc.' },
];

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
  const [occasionFilter, setOccasionFilter] = useState<'All' | Occasion>('All');
  const [outfitName, setOutfitName] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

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

  const dominantOccasion = useMemo<Occasion>(() => {
    if (selectedItems.length === 0) return 'Casual';
    const counts: Record<Occasion, number> = { Casual: 0, Ethnic: 0, Party: 0, Office: 0 };
    selectedItems.forEach((p) => {
      counts[p.occasion] += 1;
    });
    return (Object.entries(counts) as Array<[Occasion, number]>).sort((a, b) => b[1] - a[1])[0][0];
  }, [selectedItems]);

  const pickerProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (activeSlot === 'top' && p.category !== 'Tops') return false;
      if (activeSlot === 'bottom' && p.category !== 'Bottoms') return false;
      if (
        activeSlot === 'footwearOrAccessory' &&
        p.category !== 'Footwear' &&
        p.category !== 'Accessories'
      ) {
        return false;
      }
      if (occasionFilter !== 'All' && p.occasion !== occasionFilter) return false;
      return true;
    });
  }, [activeSlot, occasionFilter]);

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
      showToast('Select at least one piece to copy a link', 'warning');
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
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
    showToast('Shareable look link copied');
  };

  const handleSaveLook = () => {
    if (selectedItems.length === 0) {
      showToast('Add at least one piece before saving', 'warning');
      return;
    }
    saveCurrentOutfit(outfitName);
    setOutfitName('');
  };

  const handleShuffle = () => {
    const occList: Occasion[] = ['Casual', 'Office', 'Ethnic', 'Party'];
    const occ = occList[Math.floor(Math.random() * occList.length)];
    const tops = PRODUCTS.filter((p) => p.category === 'Tops' && p.occasion === occ);
    const bots = PRODUCTS.filter((p) => p.category === 'Bottoms' && p.occasion === occ);
    const extras = PRODUCTS.filter(
      (p) => (p.category === 'Footwear' || p.category === 'Accessories') && p.occasion === occ
    );
    const pick = (arr: Product[]) => arr[Math.floor(Math.random() * arr.length)]?.id ?? null;

    loadOutfitIds(
      { top: pick(tops), bottom: pick(bots), footwearOrAccessory: pick(extras) },
      false
    );
    showToast(`Curated a ${occ.toLowerCase()} look`, 'info');
  };

  const slots: Array<{ key: ActivePickerSlot; label: string; product: Product | null }> = [
    { key: 'top', label: 'Topwear', product: selectedTop },
    { key: 'bottom', label: 'Bottomwear', product: selectedBottom },
    { key: 'footwearOrAccessory', label: 'Footwear / Acc.', product: selectedExtra },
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
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      {/* Studio Heading */}
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-200/80 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6B6B]">
            Lookbook Studio
          </p>
          <h1 className="font-editorial mt-1 text-4xl leading-none text-[#141414] sm:text-5xl">
            Outfit Builder
          </h1>
          <p className="mt-2 text-sm text-[#6B6B6B]">
            Compose a three-piece look side by side. Sets of two or more save 10% automatically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 border border-neutral-200/80 bg-white px-4 py-2 text-xs font-medium text-[#141414] transition-colors hover:border-[#141414]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={clearOutfit}
            className="inline-flex items-center gap-1.5 border border-neutral-200/80 bg-white px-4 py-2 text-xs font-medium text-[#6B6B6B] transition-colors hover:border-[#141414] hover:text-[#141414]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Split-Screen Studio Layout */}
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* LEFT SIDE: Styled Flat-Lay Outfit Board & Bundle Summary */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          className="lg:col-span-7"
        >
          <div className="border border-neutral-200/80 bg-[#F3F1ED] p-5 sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6B6B6B]">
                  Flat-Lay Board
                </p>
                <p className="font-editorial mt-0.5 text-2xl leading-none text-[#141414]">
                  {selectedItems.length > 0 ? `${dominantOccasion} Edition` : 'Untitled Look'}
                </p>
              </div>
              <span className="border border-neutral-300 bg-white/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#141414]">
                {selectedItems.length} / 3 Selected
              </span>
            </div>

            {/* Editorial Side-by-Side Moodboard Collage */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {slots.map(({ key, label, product }, idx) => {
                const isFocused = activeSlot === key;
                return (
                  <div
                    key={key}
                    onClick={() => setActiveSlot(key)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setActiveSlot(key);
                    }}
                    className={cn(
                      'flex cursor-pointer flex-col border bg-white p-2 transition-colors',
                      isFocused
                        ? 'border-[#141414]'
                        : 'border-neutral-200/80 hover:border-neutral-400'
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6B6B6B]">
                        0{idx + 1} · {label}
                      </span>
                      {product && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearOutfitSlot(key);
                          }}
                          aria-label={`Remove ${product.name}`}
                          className="text-[#6B6B6B] transition-colors hover:text-[#E11D48]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <AnimatePresence mode="wait">
                      {product ? (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, scale: 0.92, y: 16 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.94, y: -12 }}
                          transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                          className="flex flex-1 flex-col will-change-transform"
                        >
                          <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                            <ProductImage src={product.image} alt={product.name} />
                          </div>
                          <div className="px-1 pt-2.5">
                            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B6B6B]">
                              {product.brand}
                            </p>
                            <p className="truncate text-xs font-medium text-[#141414]">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs font-semibold tabular-nums text-[#141414]">
                              {formatINR(product.price)}
                            </p>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`empty-${key}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={FADE_TRANSITION}
                          className="flex aspect-[3/4] flex-col items-center justify-center border border-dashed border-neutral-300 bg-[#FAF9F7] px-3 text-center"
                        >
                          <p className="text-[11px] font-medium text-[#6B6B6B]">
                            Choose {label.toLowerCase()}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Live 10% Bundle Breakdown Footer inside Board */}
            <div className="mt-5 border border-neutral-200/80 bg-white p-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:items-end">
                <div className="space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between text-[#6B6B6B]">
                    <span>Individual Prices ({selectedItems.length})</span>
                    <span className={cn(totalMrp > subtotal && 'line-through')}>
                      {formatINR(totalMrp)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#141414]">
                    <span>Subtotal</span>
                    <AnimatedPrice value={subtotal} />
                  </div>
                  <div className="flex justify-between font-medium text-[#0F766E]">
                    <span>10% Bundle Savings{!bundleEligible && ' (select 2+)'}</span>
                    <AnimatedPrice value={bundleDiscount} prefix="−" />
                  </div>
                  <div className="flex items-baseline justify-between border-t border-neutral-200 pt-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#141414]">
                      Look Total
                    </span>
                    <AnimatedPrice
                      value={finalPrice}
                      className="font-editorial text-3xl leading-none text-[#141414]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    disabled={selectedItems.length === 0}
                    onClick={() => {
                      addBundleToCart(selectedItems, recommendedSize ?? undefined);
                      setActiveTab('cart');
                    }}
                    className="w-full bg-[#E11D48] py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#BE123C] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Add Complete Look to Bag
                  </motion.button>

                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleCopyShareLink()}
                      className="inline-flex items-center justify-center gap-1.5 border border-neutral-300 bg-white py-2 text-[11px] font-semibold text-[#141414] transition-colors hover:border-[#141414]"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5" />
                          Copy Share Link
                        </>
                      )}
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={handleSaveLook}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#141414] py-2 text-[11px] font-semibold text-white transition-colors hover:bg-neutral-800"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      Save Look
                    </motion.button>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-neutral-100 pt-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={outfitName}
                  onChange={(e) => setOutfitName(e.target.value)}
                  placeholder={`Name this look (e.g. ${dominantOccasion} Weekend Edit)`}
                  className="min-w-0 flex-1 border border-neutral-200/80 bg-[#FAF9F7] px-3 py-1.5 text-xs text-[#141414] placeholder-[#6B6B6B] outline-none focus:border-[#141414] focus:bg-white"
                />
                <code className="truncate bg-[#FAF9F7] px-2.5 py-1.5 font-mono text-[10px] text-[#6B6B6B] ring-1 ring-neutral-200/80">
                  ?top={outfit.top ?? '—'}&amp;bottom={outfit.bottom ?? '—'}&amp;footwear=
                  {outfit.footwearOrAccessory ?? '—'}
                </code>
              </div>
            </div>
          </div>
        </motion.section>

        {/* RIGHT SIDE: Quick Picker Shelf */}
        <motion.aside
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, delay: 0.1, ease: EDITORIAL_EASE }}
          className="lg:col-span-5"
        >
          <div className="border border-neutral-200/80 bg-white">
            {/* Slot Tabs with Sliding Underline */}
            <div className="flex border-b border-neutral-200/80 px-4">
              {PICKER_TABS.map(({ key, label }) => {
                const isActive = activeSlot === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveSlot(key)}
                    className={cn(
                      'relative mr-6 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] transition-colors',
                      isActive ? 'text-[#141414]' : 'text-[#6B6B6B] hover:text-[#141414]'
                    )}
                  >
                    {label}
                    {isActive && (
                      <motion.span
                        layoutId="pickerTabUnderline"
                        transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#E11D48]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Occasion Filter Chips */}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-neutral-100 px-4 py-3">
              {(['All', 'Casual', 'Office', 'Ethnic', 'Party'] as const).map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasionFilter(occ)}
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-colors',
                    occasionFilter === occ
                      ? 'bg-[#141414] text-white'
                      : 'bg-[#FAF9F7] text-[#6B6B6B] hover:text-[#141414]'
                  )}
                >
                  {occ}
                </button>
              ))}
            </div>

            {/* Picker Product Shelf */}
            <motion.div
              key={`${activeSlot}-${occasionFilter}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={FADE_TRANSITION}
              className="grid max-h-[540px] grid-cols-2 gap-3 overflow-y-auto p-4"
            >
              {pickerProducts.map((product) => {
                const isSelected = outfit[activeSlot] === product.id;
                return (
                  <motion.button
                    key={product.id}
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    onClick={() => selectForOutfit(product)}
                    className={cn(
                      'group flex flex-col border text-left transition-colors',
                      isSelected
                        ? 'border-[#141414] bg-[#FAF9F7]'
                        : 'border-neutral-200/80 bg-white hover:border-neutral-400'
                    )}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                      />
                      {isSelected && (
                        <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#141414] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B6B6B]">
                        {product.brand}
                      </p>
                      <p className="truncate text-xs font-medium text-[#141414]">{product.name}</p>
                      <p className="mt-1 text-xs font-semibold tabular-nums text-[#141414]">
                        {formatINR(product.price)}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>
        </motion.aside>
      </div>

      {/* Saved Looks Archive */}
      <section className="mt-16 border-t border-neutral-200/80 pt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="font-editorial text-3xl text-[#141414]">
            Saved Looks{' '}
            <span className="font-sans text-sm font-normal text-[#6B6B6B]">
              ({savedOutfits.length})
            </span>
          </h2>
          <p className="text-xs text-[#6B6B6B]">Persisted in your browser</p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedOutfits.map((saved, idx) => {
            const thumbs = [
              saved.topId ? PRODUCT_MAP[saved.topId] : null,
              saved.bottomId ? PRODUCT_MAP[saved.bottomId] : null,
              saved.footwearOrAccessoryId ? PRODUCT_MAP[saved.footwearOrAccessoryId] : null,
            ].filter((p): p is Product => Boolean(p));

            return (
              <motion.div
                key={saved.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: (idx % 4) * 0.07, ease: EDITORIAL_EASE }}
                whileHover={{ y: -4 }}
                className="flex flex-col border border-neutral-200/80 bg-white transition-shadow hover:shadow-[0_10px_24px_rgba(20,20,20,0.06)]"
              >
                <div className="grid h-44 grid-cols-3 gap-px bg-neutral-200/80">
                  {thumbs.map((p) => (
                    <div key={p.id} className="overflow-hidden bg-neutral-100">
                      <ProductImage src={p.image} alt={p.name} />
                    </div>
                  ))}
                  {Array.from({ length: Math.max(0, 3 - thumbs.length) }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-center bg-[#FAF9F7] text-[10px] text-[#6B6B6B]"
                    >
                      —
                    </div>
                  ))}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#141414]">{saved.name}</p>
                      <p className="text-[11px] text-[#6B6B6B]">
                        {saved.occasion} · {formatShortDate(saved.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => incrementOutfitSaveCount(saved.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-200/80 px-2 py-0.5 text-[11px] font-medium text-[#141414] transition-colors hover:border-[#E11D48] hover:text-[#E11D48]"
                    >
                      <Heart className="h-3 w-3" />
                      {saved.saves}
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
                    <span className="text-sm font-semibold text-[#141414]">
                      {formatINR(saved.discountedPrice)}
                    </span>
                    {saved.totalPrice > saved.discountedPrice && (
                      <span className="text-xs text-[#6B6B6B] line-through">
                        {formatINR(saved.totalPrice)}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto flex items-center gap-1.5 pt-4">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleLoadSaved(saved)}
                      className="flex-1 bg-[#141414] py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#E11D48]"
                    >
                      Load Look
                    </motion.button>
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
                      className="flex h-8 w-8 items-center justify-center border border-neutral-200/80 text-[#6B6B6B] transition-colors hover:border-[#141414] hover:text-[#141414]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedOutfit(saved.id)}
                      aria-label="Delete saved look"
                      className="flex h-8 w-8 items-center justify-center border border-neutral-200/80 text-[#6B6B6B] transition-colors hover:border-[#E11D48] hover:text-[#E11D48]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
