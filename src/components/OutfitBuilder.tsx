import { useMemo, useState } from 'react';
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

  const harmony = useMemo(() => {
    if (selectedItems.length === 0) return { label: 'Start styling your look', score: 0, occasion: 'Casual' as Occasion };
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
      // Clipboard fallback
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }

    if (!customIds) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
    showToast('Shareable outfit link copied to clipboard!');
  };

  const handleSaveOutfit = () => {
    if (selectedItems.length === 0) {
      showToast('Pick at least one item to save your look', 'warning');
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
    showToast(`Styled a fresh ${occ} look for you!`, 'info');
  };

  const slots: Array<{
    key: ActivePickerSlot;
    title: string;
    subtitle: string;
    product: Product | null;
  }> = [
    { key: 'top', title: '1. Topwear', subtitle: 'Shirts, Kurtas & Tops', product: selectedTop },
    { key: 'bottom', title: '2. Bottomwear', subtitle: 'Jeans, Trousers & Palazzos', product: selectedBottom },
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
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEC] bg-white px-4 py-2 text-xs font-bold text-[#282C3F] shadow-sm transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Surprise Me
          </button>
          <button
            type="button"
            onClick={clearOutfit}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEC] bg-[#F5F5F6] px-4 py-2 text-xs font-bold text-[#535766] transition hover:bg-[#EAEAEC] hover:text-[#282C3F]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Slots
          </button>
        </div>
      </div>

      {/* Builder Grid: Canvas + Summary */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 3 Interactive Outfit Slots */}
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
                    'group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 bg-white transition-all',
                    isFocused
                      ? 'border-[#FF3F6C] shadow-[0_10px_28px_rgba(255,63,108,0.12)]'
                      : 'border-[#EAEAEC] hover:border-[#FFD1DC]'
                  )}
                >
                  <div className="flex items-center justify-between border-b border-[#F0F0F2] px-3.5 py-2.5">
                    <div>
                      <p className="text-xs font-extrabold text-[#282C3F]">{title}</p>
                      <p className="text-[10px] text-[#7E818C]">{subtitle}</p>
                    </div>
                    {product && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearOutfitSlot(key);
                        }}
                        aria-label={`Remove ${product.name}`}
                        className="rounded-full p-1 text-[#7E818C] transition hover:bg-[#FFF4F6] hover:text-[#FF3F6C]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {product ? (
                    <div className="flex flex-1 flex-col">
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F6]">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          className="transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#282C3F] shadow-sm">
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
                    </div>
                  ) : (
                    <div className="flex aspect-[4/5] flex-col items-center justify-center bg-[#F5F5F6]/60 p-6 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-[#D4D5D9] bg-white text-[#94969F] transition group-hover:border-[#FF3F6C] group-hover:text-[#FF3F6C]">
                        <Layers className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-xs font-bold text-[#535766]">
                        Click to pick {key === 'top' ? 'a Top' : key === 'bottom' ? 'Bottoms' : 'Footwear / Accessory'}
                      </p>
                    </div>
                  )}

                  {isFocused && (
                    <div className="bg-[#FF3F6C] py-1 text-center text-[10px] font-bold uppercase tracking-wider text-white">
                      Editing Slot
                    </div>
                  )}
                </div>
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
                  Click any piece below to swap it directly into your outfit preview.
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

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {pickerProducts.map((product) => {
                const isSelected = outfit[activeSlot] === product.id;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => selectForOutfit(product)}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-xl border text-left transition',
                      isSelected
                        ? 'border-[#FF3F6C] bg-[#FFF4F6] ring-2 ring-[#FF3F6C]/15'
                        : 'border-[#EAEAEC] bg-white hover:border-[#FF3F6C]/50'
                    )}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F6]">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="transition-transform duration-300 group-hover:scale-105"
                      />
                      {isSelected && (
                        <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#FF3F6C] text-white shadow">
                          <Check className="h-3.5 w-3.5" />
                        </div>
                      )}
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
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Pricing & Share Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 space-y-4">
            <div className="rounded-2xl border border-[#EAEAEC] bg-white p-5 shadow-sm">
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
                    <span className="text-[#FF3F6C]">{harmony.score}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FF3F6C] to-[#FF905A] transition-all duration-500"
                      style={{ width: `${harmony.score}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="mt-4 space-y-2.5 border-t border-[#F0F0F2] pt-4 text-sm">
                <div className="flex justify-between text-[#535766]">
                  <span>Total MRP</span>
                  <span className="line-through">{formatINR(totalMrp)}</span>
                </div>
                <div className="flex justify-between text-[#535766]">
                  <span>Catalog Price</span>
                  <span className="font-semibold text-[#282C3F]">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-emerald-600">
                  <span className="font-semibold">
                    Bundle Discount (10%){!bundleEligible && ' — pick 2+ items'}
                  </span>
                  <span className="font-bold">−{formatINR(bundleDiscount)}</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#EAEAEC] pt-3">
                  <span className="text-base font-extrabold text-[#282C3F]">Final Look Price</span>
                  <span className="text-xl font-extrabold text-[#FF3F6C]">
                    {formatINR(finalPrice)}
                  </span>
                </div>
                {totalMrp > finalPrice && (
                  <p className="text-right text-[11px] font-semibold text-emerald-600">
                    You save {formatINR(totalMrp - finalPrice)} total on this look!
                  </p>
                )}
              </div>

              {/* Bundle to Cart */}
              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() => {
                  addBundleToCart(selectedItems, recommendedSize ?? undefined);
                  setActiveTab('cart');
                }}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF3F6C] px-4 py-3 text-sm font-bold text-white shadow-sm shadow-[#FF3F6C]/25 transition hover:bg-[#E62E59] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                Add Outfit Bundle to Bag
              </button>

              {/* Shareable URL Link */}
              <button
                type="button"
                onClick={() => handleCopyShareLink()}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#282C3F] bg-white px-4 py-2.5 text-xs font-bold text-[#282C3F] transition hover:bg-[#282C3F] hover:text-white"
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
              </button>

              {/* Save to Profile */}
              <div className="mt-4 border-t border-[#F0F0F2] pt-4">
                <label
                  htmlFor="outfit-name-input"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#7E818C]"
                >
                  Save Outfit to Profile
                </label>
                <div className="flex gap-2">
                  <input
                    id="outfit-name-input"
                    type="text"
                    value={outfitName}
                    onChange={(e) => setOutfitName(e.target.value)}
                    placeholder={`e.g. ${harmony.occasion} Brunch Edit`}
                    className="min-w-0 flex-1 rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3 py-2 text-xs font-medium text-[#282C3F] outline-none focus:border-[#FF3F6C] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleSaveOutfit}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#282C3F] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#FF3F6C]"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    Save
                  </button>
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
          {savedOutfits.map((saved) => {
            const thumbs = [
              saved.topId ? PRODUCT_MAP[saved.topId] : null,
              saved.bottomId ? PRODUCT_MAP[saved.bottomId] : null,
              saved.footwearOrAccessoryId ? PRODUCT_MAP[saved.footwearOrAccessoryId] : null,
            ].filter((p): p is Product => Boolean(p));

            return (
              <div
                key={saved.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#EAEAEC] bg-white shadow-sm transition hover:border-[#FFD1DC] hover:shadow-md"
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
                      <p className="truncate text-sm font-extrabold text-[#282C3F]">{saved.name}</p>
                      <p className="text-[11px] text-[#7E818C]">
                        {saved.occasion} · {formatShortDate(saved.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => incrementOutfitSaveCount(saved.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFF4F6] px-2 py-0.5 text-[11px] font-bold text-[#FF3F6C] transition hover:bg-[#FF3F6C] hover:text-white"
                    >
                      <Heart className="h-3 w-3 fill-current" />
                      {saved.saves}
                    </button>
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
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
