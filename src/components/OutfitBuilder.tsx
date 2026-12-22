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
import { SETTLE_TRANSITION } from '../utils/motion';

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

  const occasionSummary = useMemo(() => {
    if (selectedItems.length === 0) return { label: 'Empty look', occasion: 'Casual' as Occasion };
    const counts: Record<Occasion, number> = { Casual: 0, Ethnic: 0, Party: 0, Office: 0 };
    selectedItems.forEach((p) => {
      counts[p.occasion] += 1;
    });
    const topEntry = (Object.entries(counts) as Array<[Occasion, number]>).sort(
      (a, b) => b[1] - a[1]
    )[0];
    const label =
      topEntry[1] === selectedItems.length
        ? `Matched ${topEntry[0]} set`
        : `${topEntry[0]} mix`;
    return { label, occasion: topEntry[0] };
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
    showToast('Outfit link copied to clipboard');
  };

  const handleSaveOutfit = () => {
    if (selectedItems.length === 0) {
      showToast('Select at least one item to save', 'warning');
      return;
    }
    saveCurrentOutfit(outfitName);
    setOutfitName('');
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
    showToast(`Loaded a ${occ.toLowerCase()} pairing`, 'info');
  };

  const slots: Array<{
    key: ActivePickerSlot;
    title: string;
    subtitle: string;
    product: Product | null;
  }> = [
    { key: 'top', title: '01 · Top', subtitle: 'Shirts, kurtas & tops', product: selectedTop },
    {
      key: 'bottom',
      title: '02 · Bottom',
      subtitle: 'Jeans, trousers & palazzos',
      product: selectedBottom,
    },
    {
      key: 'footwearOrAccessory',
      title: '03 · Footwear / Accessory',
      subtitle: 'Shoes, bags & finishing pieces',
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
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-500">
            Lookbook
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-neutral-900 sm:text-3xl">
            Outfit Builder
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Combine a top, bottom, and footwear or accessory. Pairing 2 or more items unlocks 10%
            off the set.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-900"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={clearOutfit}
            className="inline-flex items-center gap-1.5 border border-neutral-200 bg-neutral-50 px-4 py-2 text-xs font-medium text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Builder Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: 3 Slots + Picker */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {slots.map(({ key, title, subtitle, product }) => {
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
                    'flex cursor-pointer flex-col border bg-white transition-colors',
                    isFocused ? 'border-neutral-900' : 'border-neutral-200 hover:border-neutral-400'
                  )}
                >
                  <div className="flex items-center justify-between border-b border-neutral-200 px-3.5 py-2.5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-900">
                        {title}
                      </p>
                      <p className="text-[10px] text-neutral-500">{subtitle}</p>
                    </div>
                    {product && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearOutfitSlot(key);
                        }}
                        aria-label={`Remove ${product.name}`}
                        className="p-1 text-neutral-400 transition-colors hover:text-neutral-900"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    {product ? (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={SETTLE_TRANSITION}
                        className="flex flex-1 flex-col"
                      >
                        <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                          <ProductImage src={product.image} alt={product.name} />
                          <span className="absolute left-2.5 top-2.5 bg-white/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-neutral-800">
                            {product.occasion}
                          </span>
                        </div>
                        <div className="p-3">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-neutral-500">
                            {product.brand}
                          </p>
                          <p className="truncate text-xs font-medium text-neutral-900">
                            {product.name}
                          </p>
                          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                            <span className="text-sm font-semibold text-neutral-900">
                              {formatINR(product.price)}
                            </span>
                            <span className="text-[11px] text-neutral-400 line-through">
                              {formatINR(product.mrp)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`empty-${key}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={SETTLE_TRANSITION}
                        className="flex aspect-[3/4] flex-col items-center justify-center bg-neutral-50 p-6 text-center"
                      >
                        <p className="text-xs font-medium text-neutral-500">
                          Select{' '}
                          {key === 'top'
                            ? 'a top'
                            : key === 'bottom'
                              ? 'a bottom'
                              : 'footwear or an accessory'}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div
                    className={cn(
                      'border-t py-1.5 text-center text-[10px] font-medium uppercase tracking-[0.14em] transition-colors',
                      isFocused
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-100 bg-neutral-50 text-neutral-400'
                    )}
                  >
                    {isFocused ? 'Active Slot' : 'Click to Edit'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Slot Picker Grid */}
          <div className="mt-8 border border-neutral-200 bg-white p-5">
            <div className="flex flex-col justify-between gap-3 border-b border-neutral-100 pb-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  {activeSlot === 'top'
                    ? 'Topwear'
                    : activeSlot === 'bottom'
                      ? 'Bottomwear'
                      : 'Footwear & Accessories'}
                </h2>
                <p className="text-xs text-neutral-500">Select an item to place it in the slot.</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeSlot === 'footwearOrAccessory' &&
                  (['All', 'Footwear', 'Accessories'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setExtraFilter(type)}
                      className={cn(
                        'border px-2.5 py-1 text-[11px] font-medium transition-colors',
                        extraFilter === type
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 text-neutral-600 hover:border-neutral-900'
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
                      'border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      occasionFilter === occ
                        ? 'border-[#FF3F6C] bg-[#FF3F6C] text-white'
                        : 'border-neutral-200 text-neutral-600 hover:border-neutral-900'
                    )}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            <motion.div
              key={`${activeSlot}-${extraFilter}-${occasionFilter}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={SETTLE_TRANSITION}
              className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
            >
              {pickerProducts.map((product) => {
                const isSelected = outfit[activeSlot] === product.id;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => selectForOutfit(product)}
                    className={cn(
                      'group flex flex-col border text-left transition-colors',
                      isSelected
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200 bg-white hover:border-neutral-400'
                    )}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                      {isSelected && (
                        <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center bg-neutral-900 text-white">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-[10px] font-semibold uppercase tracking-[0.06em] text-neutral-500">
                        {product.brand}
                      </p>
                      <p className="truncate text-xs font-medium text-neutral-900">
                        {product.name}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-xs tabular-nums">
                        <span className="font-semibold text-neutral-900">
                          {formatINR(product.price)}
                        </span>
                        <span className="text-[10px] text-neutral-400">{product.occasion}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* Right: Look Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 space-y-4">
            <div className="border border-neutral-200 bg-white p-6">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-neutral-900">
                  Look Summary
                </h2>
                <span className="text-xs font-medium tabular-nums text-neutral-500">
                  {selectedItems.length} of 3 selected
                </span>
              </div>

              {selectedItems.length > 0 && (
                <p className="mt-3 text-xs text-neutral-600">{occasionSummary.label}</p>
              )}

              <div className="mt-4 space-y-2.5 text-sm tabular-nums">
                <div className="flex justify-between text-neutral-500">
                  <span>MRP Total</span>
                  <span className="line-through">{formatINR(totalMrp)}</span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Item Subtotal</span>
                  <span className="font-medium text-neutral-900">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Bundle Discount (10%){!bundleEligible && ' · add 2+'}</span>
                  <span className="font-medium">−{formatINR(bundleDiscount)}</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-neutral-200 pt-3">
                  <span className="text-sm font-semibold text-neutral-900">Total</span>
                  <span className="text-xl font-semibold text-neutral-900">
                    {formatINR(finalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() => {
                  addBundleToCart(selectedItems, recommendedSize ?? undefined);
                  setActiveTab('cart');
                }}
                className="mt-6 w-full bg-[#FF3F6C] py-3 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#E0325D] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add Outfit to Bag
              </button>

              <button
                type="button"
                onClick={() => handleCopyShareLink()}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 border border-neutral-300 bg-white py-2.5 text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-900"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Link Copied
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    Copy Shareable Link
                  </>
                )}
              </button>

              <div className="mt-5 border-t border-neutral-100 pt-4">
                <label
                  htmlFor="outfit-name-input"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.1em] text-neutral-500"
                >
                  Save to Profile
                </label>
                <div className="flex gap-2">
                  <input
                    id="outfit-name-input"
                    type="text"
                    value={outfitName}
                    onChange={(e) => setOutfitName(e.target.value)}
                    placeholder={`e.g. ${occasionSummary.occasion} Edit`}
                    className="min-w-0 flex-1 border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-neutral-900"
                  />
                  <button
                    type="button"
                    onClick={handleSaveOutfit}
                    className="inline-flex shrink-0 items-center gap-1.5 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#FF3F6C]"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>
              </div>
            </div>

            <div className="border border-neutral-200 bg-neutral-50 p-3.5 text-[11px] text-neutral-600">
              <p className="font-medium text-neutral-800">Share Link Query</p>
              <code className="mt-1 block break-all bg-white px-2.5 py-1.5 font-mono text-[10px] text-neutral-700 ring-1 ring-neutral-200">
                ?top={outfit.top ?? '—'}&amp;bottom={outfit.bottom ?? '—'}&amp;footwear=
                {outfit.footwearOrAccessory ?? '—'}
              </code>
            </div>
          </div>
        </aside>
      </div>

      {/* Saved Outfits */}
      <section className="mt-14 border-t border-neutral-200 pt-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">
            Saved Outfits{' '}
            <span className="ml-1 text-sm font-normal text-neutral-400">
              ({savedOutfits.length})
            </span>
          </h2>
          <p className="text-xs text-neutral-500">Stored locally in your browser</p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedOutfits.map((saved) => {
            const thumbs = [
              saved.topId ? PRODUCT_MAP[saved.topId] : null,
              saved.bottomId ? PRODUCT_MAP[saved.bottomId] : null,
              saved.footwearOrAccessoryId ? PRODUCT_MAP[saved.footwearOrAccessoryId] : null,
            ].filter((p): p is Product => Boolean(p));

            return (
              <div key={saved.id} className="flex flex-col border border-neutral-200 bg-white">
                <div className="grid h-40 grid-cols-3 gap-px bg-neutral-200">
                  {thumbs.map((p) => (
                    <div key={p.id} className="overflow-hidden bg-neutral-100">
                      <ProductImage src={p.image} alt={p.name} />
                    </div>
                  ))}
                  {Array.from({ length: Math.max(0, 3 - thumbs.length) }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-center bg-neutral-50 text-[10px] text-neutral-400"
                    >
                      Empty
                    </div>
                  ))}
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-neutral-900">{saved.name}</p>
                      <p className="text-[11px] text-neutral-500">
                        {saved.occasion} · {formatShortDate(saved.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => incrementOutfitSaveCount(saved.id)}
                      className="inline-flex shrink-0 items-center gap-1 border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-700 transition-colors hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
                    >
                      <Heart className="h-3 w-3" />
                      {saved.saves}
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
                    <span className="text-sm font-semibold text-neutral-900">
                      {formatINR(saved.discountedPrice)}
                    </span>
                    {saved.totalPrice > saved.discountedPrice && (
                      <span className="text-xs text-neutral-400 line-through">
                        {formatINR(saved.totalPrice)}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto flex items-center gap-1.5 pt-3.5">
                    <button
                      type="button"
                      onClick={() => handleLoadSaved(saved)}
                      className="flex-1 bg-neutral-900 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#FF3F6C]"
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
                      className="flex h-7 w-7 items-center justify-center border border-neutral-200 text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedOutfit(saved.id)}
                      aria-label="Delete saved outfit"
                      className="flex h-7 w-7 items-center justify-center border border-neutral-200 text-neutral-600 transition-colors hover:border-red-300 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
