import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  Copy,
  Heart,
  Link2,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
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
      showToast('Select at least one item to copy a link', 'warning');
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
    showToast('Shareable outfit link copied!');
  };

  const handleSaveLook = () => {
    if (selectedItems.length === 0) {
      showToast('Add at least one item before saving', 'warning');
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
    showToast(`Styled a ${occ} look`, 'info');
  };

  const slots: Array<{
    key: ActivePickerSlot;
    label: string;
    emptyPrompt: string;
    product: Product | null;
  }> = [
    { key: 'top', label: 'Topwear', emptyPrompt: 'Pick topwear', product: selectedTop },
    { key: 'bottom', label: 'Bottomwear', emptyPrompt: 'Pick bottomwear', product: selectedBottom },
    {
      key: 'footwearOrAccessory',
      label: 'Footwear / Acc.',
      emptyPrompt: 'Pick footwear',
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
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      {/* Studio Heading */}
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF3F6C]">
            Lookbook Studio
          </p>
          <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-[#0B0B0D] sm:text-4xl">
            Outfit Builder
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Pair 1 Top + 1 Bottom + 1 Footwear or Accessory. Sets of 2+ save 10% automatically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-[#0B0B0D] shadow-sm transition hover:border-[#0B0B0D]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={clearOutfit}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-600 transition hover:border-[#0B0B0D] hover:text-[#0B0B0D]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </motion.button>
        </div>
      </div>

      {/* Split-Screen Dark / Light Studio */}
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* LEFT: DRAMATIC OBSIDIAN OUTFIT BOARD */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
          className="lg:col-span-7"
        >
          <div className="rounded-3xl bg-[#0B0B0D] p-5 text-white shadow-2xl sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                  Studio Board
                </p>
                <p className="font-display mt-0.5 text-2xl font-extrabold text-white">
                  {selectedItems.length > 0 ? `${dominantOccasion} Look` : 'Empty Board'}
                </p>
              </div>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold text-white">
                {selectedItems.length} / 3 Pieces
              </span>
            </div>

            {/* 3 Outfit Slots with Swap / Remove Actions & Clickable Empty States */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {slots.map(({ key, label, emptyPrompt, product }, idx) => {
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
                      'group/slot flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 bg-white text-[#0B0B0D] transition-all',
                      isFocused
                        ? 'border-[#FF3F6C] shadow-lg shadow-[#FF3F6C]/20'
                        : 'border-white/10 hover:border-white/40'
                    )}
                  >
                    <div className="flex items-center justify-between gap-1 border-b border-neutral-100 px-3 py-2">
                      <span className="truncate text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                        0{idx + 1} &bull; {label}
                      </span>
                      {product && (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            title={`Swap ${label.toLowerCase()}`}
                            aria-label={`Swap ${product.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveSlot(key);
                              showToast(`Select a replacement from ${label}`, 'info');
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold text-neutral-700 transition hover:bg-[#0B0B0D] hover:text-white"
                          >
                            <ArrowLeftRight className="h-2.5 w-2.5" />
                            <span>Swap</span>
                          </button>
                          <button
                            type="button"
                            title="Remove from board"
                            aria-label={`Remove ${product.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              clearOutfitSlot(key);
                            }}
                            className="rounded-md p-1 text-neutral-400 transition hover:bg-[#FF3F6C]/10 hover:text-[#FF3F6C]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    <AnimatePresence mode="wait">
                      {product ? (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, scale: 0.9, y: 18 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, y: -12 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="flex flex-1 flex-col will-change-transform"
                        >
                          <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                            <ProductImage src={product.image} alt={product.name} />
                          </div>
                          <div className="p-3">
                            <p className="truncate text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                              {product.brand}
                            </p>
                            <p className="truncate text-xs font-bold text-[#0B0B0D]">
                              {product.name}
                            </p>
                            <p className="mt-1 text-sm font-extrabold tabular-nums text-[#0B0B0D]">
                              {formatINR(product.price)}
                            </p>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.button
                          type="button"
                          key={`empty-${key}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={FADE_TRANSITION}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSlot(key);
                          }}
                          className="flex aspect-[3/4] w-full flex-col items-center justify-center border-2 border-dashed border-neutral-300 bg-[#F7F5F2] px-4 text-center transition-colors hover:border-[#FF3F6C] hover:bg-[#FF3F6C]/5"
                        >
                          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-neutral-400 bg-white text-neutral-600 transition group-hover/slot:border-[#FF3F6C] group-hover/slot:text-[#FF3F6C]">
                            <Plus className="h-4 w-4" />
                          </span>
                          <span className="mt-3 text-xs font-extrabold text-[#0B0B0D]">
                            + {emptyPrompt}
                          </span>
                          <span className="mt-1 text-[10px] font-medium text-neutral-500">
                            Opens shelf tab
                          </span>
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Live Pricing Footer */}
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:items-end">
                <div className="space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between text-neutral-400">
                    <span>MRP ({selectedItems.length} pieces)</span>
                    <span className={cn(totalMrp > subtotal && 'line-through')}>
                      {formatINR(totalMrp)}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-200">
                    <span>Subtotal</span>
                    <AnimatedPrice value={subtotal} className="font-semibold" />
                  </div>
                  <div className="flex justify-between font-bold text-emerald-400">
                    <span>Bundle Discount (10%){!bundleEligible && ' · 2+'}</span>
                    <AnimatedPrice value={bundleDiscount} prefix="−" />
                  </div>
                  <div className="flex items-baseline justify-between border-t border-white/10 pt-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                      Total
                    </span>
                    <AnimatedPrice
                      value={finalPrice}
                      className="font-display text-3xl font-extrabold text-white"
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
                    className="w-full rounded-xl bg-[#FF3F6C] py-3 text-xs font-extrabold uppercase tracking-[0.1em] text-white shadow-lg shadow-[#FF3F6C]/25 transition hover:bg-[#E62E59] disabled:opacity-40"
                  >
                    Add Outfit to Bag
                  </motion.button>

                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleCopyShareLink()}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 py-2.5 text-[11px] font-bold text-white transition hover:bg-white hover:text-[#0B0B0D]"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5" />
                          Copy Link
                        </>
                      )}
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSaveLook}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-[11px] font-bold text-[#0B0B0D] transition hover:bg-neutral-200"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      Save Look
                    </motion.button>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={outfitName}
                  onChange={(e) => setOutfitName(e.target.value)}
                  placeholder={`Name this look (e.g. ${dominantOccasion} Weekend)`}
                  className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs text-white placeholder-neutral-400 outline-none focus:border-[#FF3F6C]"
                />
                <code className="truncate rounded-lg bg-black/50 px-2.5 py-2 font-mono text-[10px] text-neutral-300">
                  ?top={outfit.top ?? '—'}&amp;bottom={outfit.bottom ?? '—'}&amp;footwear=
                  {outfit.footwearOrAccessory ?? '—'}
                </code>
              </div>
            </div>
          </div>
        </motion.section>

        {/* RIGHT: CRISP WHITE QUICK PICKER SHELF */}
        <motion.aside
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.5, delay: 0.1, ease: EDITORIAL_EASE }}
          className="lg:col-span-5"
        >
          <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
            <div className="flex border-b border-neutral-200 px-4">
              {PICKER_TABS.map(({ key, label }) => {
                const isActive = activeSlot === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveSlot(key)}
                    className={cn(
                      'relative mr-5 py-4 text-xs font-extrabold uppercase tracking-wider transition-colors',
                      isActive ? 'text-[#0B0B0D]' : 'text-neutral-400 hover:text-[#0B0B0D]'
                    )}
                  >
                    {label}
                    {isActive && (
                      <motion.span
                        layoutId="picker-underline"
                        transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                        className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#FF3F6C]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-neutral-100 px-4 py-3">
              {(['All', 'Casual', 'Office', 'Ethnic', 'Party'] as const).map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasionFilter(occ)}
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-colors',
                    occasionFilter === occ
                      ? 'bg-[#0B0B0D] text-white'
                      : 'bg-[#F7F5F2] text-neutral-600 hover:text-[#0B0B0D]'
                  )}
                >
                  {occ}
                </button>
              ))}
            </div>

            <motion.div
              key={`${activeSlot}-${occasionFilter}`}
              initial={{ opacity: 0, y: 10 }}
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
                    onClick={() => selectForOutfit(product)}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-all',
                      isSelected
                        ? 'border-[#FF3F6C] bg-[#FF3F6C]/5 shadow-md'
                        : 'border-neutral-200 bg-white hover:border-[#0B0B0D]'
                    )}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="transition-transform duration-500 group-hover:scale-[1.06]"
                      />
                      {isSelected && (
                        <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#FF3F6C] text-white shadow">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                        {product.brand}
                      </p>
                      <p className="truncate text-xs font-bold text-[#0B0B0D]">{product.name}</p>
                      <p className="mt-1 text-xs font-extrabold tabular-nums text-[#0B0B0D]">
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
      <section className="mt-16 border-t border-neutral-200 pt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-extrabold text-[#0B0B0D] sm:text-3xl">
            Saved Looks{' '}
            <span className="ml-1 font-sans text-sm font-semibold text-neutral-400">
              ({savedOutfits.length})
            </span>
          </h2>
          <p className="text-xs font-medium text-neutral-500">Stored in your browser</p>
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
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, delay: (idx % 4) * 0.06, ease: EDITORIAL_EASE }}
                whileHover={{ y: -5 }}
                className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-lg"
              >
                <div className="grid h-44 grid-cols-3 gap-0.5 bg-neutral-200">
                  {thumbs.map((p) => (
                    <div key={p.id} className="overflow-hidden bg-neutral-100">
                      <ProductImage src={p.image} alt={p.name} />
                    </div>
                  ))}
                  {Array.from({ length: Math.max(0, 3 - thumbs.length) }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-center bg-[#F7F5F2] text-[10px] font-bold text-neutral-400"
                    >
                      —
                    </div>
                  ))}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#0B0B0D]">{saved.name}</p>
                      <p className="text-[11px] text-neutral-500">
                        {saved.occasion} &bull; {formatShortDate(saved.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => incrementOutfitSaveCount(saved.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FF3F6C]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white"
                    >
                      <Heart className="h-3 w-3 fill-current" />
                      {saved.saves}
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
                    <span className="text-sm font-extrabold text-[#0B0B0D]">
                      {formatINR(saved.discountedPrice)}
                    </span>
                    {saved.totalPrice > saved.discountedPrice && (
                      <span className="text-xs text-neutral-400 line-through">
                        {formatINR(saved.totalPrice)}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto flex items-center gap-1.5 pt-4">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleLoadSaved(saved)}
                      className="flex-1 rounded-xl bg-[#0B0B0D] py-2 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-[#FF3F6C]"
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
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 transition hover:border-[#0B0B0D] hover:text-[#0B0B0D]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedOutfit(saved.id)}
                      aria-label="Delete saved look"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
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
