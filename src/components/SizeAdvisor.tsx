import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { PreferredFit, Product } from '../types';
import { cn, formatINR } from '../utils/format';
import { calculateSizeRecommendation, SIZE_GUIDE_ROWS } from '../utils/sizeCalculator';
import { ProductImage } from './ProductImage';
import { DRAWER_SPRING, EDITORIAL_EASE, FADE_TRANSITION } from '../utils/motion';

interface SizeAdvisorContentProps {
  product?: Product | null;
  isModal?: boolean;
  onClose?: () => void;
}

const FIT_OPTIONS: Array<{ value: PreferredFit; title: string; subtitle: string }> = [
  { value: 'Slim', title: 'Slim Fit', subtitle: 'Closer cut' },
  { value: 'Regular', title: 'Regular Fit', subtitle: 'Everyday drape' },
  { value: 'Relaxed', title: 'Relaxed Fit', subtitle: 'Extra room' },
];

function SizeAdvisorContent({ product, isModal = false, onClose }: SizeAdvisorContentProps) {
  const {
    sizeProfile,
    setSizeProfile,
    setRecommendedSize,
    setLastConfidence,
    addToCart,
    showToast,
    setActiveTab,
  } = useStore();

  const [selectedProductId, setSelectedProductId] = useState<string>(
    product?.id ?? PRODUCTS[0].id
  );

  const activeProduct = useMemo(() => {
    if (product) return product;
    return PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0];
  }, [product, selectedProductId]);

  const recommendation = useMemo(
    () => calculateSizeRecommendation(sizeProfile, activeProduct),
    [sizeProfile, activeProduct]
  );

  const oneLineReason = `Based on ${sizeProfile.heightCm} cm, ${sizeProfile.weightKg} kg, and a ${sizeProfile.preferredFit.toLowerCase()} preference — ${activeProduct.fitNote}`;

  const handleApplyAndAdd = () => {
    setRecommendedSize(recommendation.size);
    setLastConfidence(recommendation.confidence);
    addToCart(activeProduct, recommendation.size, recommendation.confidence);
    if (isModal && onClose) {
      onClose();
    } else {
      setActiveTab('cart');
    }
  };

  const handleSaveProfileOnly = () => {
    setRecommendedSize(recommendation.size);
    setLastConfidence(recommendation.confidence);
    showToast(`Saved size ${recommendation.size} as default`);
    if (isModal && onClose) onClose();
  };

  return (
    <div className={cn('grid grid-cols-1 gap-6', !isModal && 'lg:grid-cols-12')}>
      <div className={cn('space-y-5', !isModal && 'lg:col-span-6')}>
        <div className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
            <ProductImage src={activeProduct.image} alt={activeProduct.name} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF3F6C]">
              Garment Reference
            </p>
            {product ? (
              <>
                <p className="truncate text-sm font-bold text-[#0B0B0D]">
                  {product.brand} — {product.name}
                </p>
                <p className="text-xs text-neutral-500">
                  {formatINR(product.price)} &bull; Sizes: {product.sizes.join(' / ')}
                </p>
              </>
            ) : (
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                aria-label="Select item"
                className="mt-1 w-full rounded-lg border border-neutral-200 bg-[#F7F5F2] px-2.5 py-1.5 text-xs font-bold text-[#0B0B0D] outline-none focus:border-[#0B0B0D]"
              >
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} — {p.name} ({formatINR(p.price)})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Height */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <label htmlFor="height-range" className="text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D]">
              Height
            </label>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                min={140}
                max={210}
                value={sizeProfile.heightCm}
                onChange={(e) =>
                  setSizeProfile({
                    ...sizeProfile,
                    heightCm: Math.max(140, Math.min(210, Number(e.target.value) || 170)),
                  })
                }
                aria-label="Height in centimeters"
                className="w-24 min-w-[88px] shrink-0 rounded-lg border border-neutral-200 bg-[#F7F5F2] px-3 py-1.5 text-center font-sans text-base font-semibold tabular-nums text-[#0B0B0D] outline-none focus:border-[#FF3F6C] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="text-xs font-semibold text-neutral-500">cm</span>
            </div>
          </div>
          <input
            id="height-range"
            type="range"
            min={145}
            max={205}
            value={sizeProfile.heightCm}
            onChange={(e) =>
              setSizeProfile({ ...sizeProfile, heightCm: Number(e.target.value) })
            }
            className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-[#FF3F6C]"
          />
          <div className="mt-1.5 flex justify-between text-[10px] font-medium text-neutral-400">
            <span>145 cm</span>
            <span>175 cm</span>
            <span>205 cm</span>
          </div>
        </div>

        {/* Weight */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <label htmlFor="weight-range" className="text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D]">
              Weight
            </label>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                min={40}
                max={135}
                value={sizeProfile.weightKg}
                onChange={(e) =>
                  setSizeProfile({
                    ...sizeProfile,
                    weightKg: Math.max(40, Math.min(135, Number(e.target.value) || 65)),
                  })
                }
                aria-label="Weight in kilograms"
                className="w-24 min-w-[88px] shrink-0 rounded-lg border border-neutral-200 bg-[#F7F5F2] px-3 py-1.5 text-center font-sans text-base font-semibold tabular-nums text-[#0B0B0D] outline-none focus:border-[#FF3F6C] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="text-xs font-semibold text-neutral-500">kg</span>
            </div>
          </div>
          <input
            id="weight-range"
            type="range"
            min={40}
            max={130}
            value={sizeProfile.weightKg}
            onChange={(e) =>
              setSizeProfile({ ...sizeProfile, weightKg: Number(e.target.value) })
            }
            className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-[#FF3F6C]"
          />
          <div className="mt-1.5 flex justify-between text-[10px] font-medium text-neutral-400">
            <span>40 kg</span>
            <span>85 kg</span>
            <span>130 kg</span>
          </div>
        </div>

        {/* Fit Toggle */}
        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D]">
            Fit Preference
          </p>
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-sm">
            {FIT_OPTIONS.map((option) => {
              const selected = sizeProfile.preferredFit === option.value;
              return (
                <motion.button
                  key={option.value}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSizeProfile({ ...sizeProfile, preferredFit: option.value })}
                  className={cn(
                    'rounded-xl py-2.5 text-center transition-colors',
                    selected
                      ? 'bg-[#0B0B0D] text-white shadow'
                      : 'text-neutral-600 hover:text-[#0B0B0D]'
                  )}
                >
                  <p className="text-xs font-bold">{option.title}</p>
                  <p className={cn('mt-0.5 text-[10px]', selected ? 'text-neutral-300' : 'text-neutral-400')}>
                    {option.subtitle}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Bold Obsidian Recommendation Card */}
      <div className={cn(!isModal && 'lg:col-span-6')}>
        <div className="flex h-full flex-col justify-between rounded-3xl bg-[#0B0B0D] p-7 text-white shadow-2xl sm:p-8">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                Size Recommendation
              </p>
              <span className="rounded-full bg-[#059669]/20 px-3 py-1 text-[11px] font-bold text-emerald-300">
                {recommendation.confidence}% Fit Confidence
              </span>
            </div>

            <div className="mt-7 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-neutral-400">Recommended Size</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${recommendation.size}-${sizeProfile.preferredFit}`}
                    initial={{ opacity: 0, scale: 0.85, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -8 }}
                    transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                    className="font-display mt-1 text-7xl font-extrabold leading-none text-white sm:text-8xl"
                  >
                    {recommendation.size}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="text-right">
                <span className="inline-block rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold text-white">
                  {sizeProfile.preferredFit}
                </span>
                <p className="mt-2.5 text-xs text-neutral-400">{activeProduct.fabric}</p>
              </div>
            </div>

            {/* Animated Confidence Bar (0% -> target%) */}
            <div className="mt-8">
              <div className="mb-2 flex justify-between text-xs font-bold">
                <span className="text-neutral-300">Fit Confidence</span>
                <span className="tabular-nums text-emerald-400">{recommendation.confidence}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  key={`${recommendation.size}-${recommendation.confidence}`}
                  initial={{ width: '0%' }}
                  animate={{ width: `${recommendation.confidence}%` }}
                  transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
                  className="h-full rounded-full bg-[#059669]"
                />
              </div>
            </div>

            <p className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-neutral-300">
              {oneLineReason}
            </p>
          </div>

          <div className="mt-8 space-y-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleApplyAndAdd}
              className="w-full rounded-xl bg-[#FF3F6C] py-3.5 text-xs font-extrabold uppercase tracking-[0.1em] text-white shadow-lg shadow-[#FF3F6C]/25 transition hover:bg-[#E62E59]"
            >
              Add Size {recommendation.size} to Bag
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleSaveProfileOnly}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 py-3 text-xs font-bold text-white transition hover:bg-white hover:text-[#0B0B0D]"
            >
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Save as My Default Size
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SizeAdvisor() {
  const { recommendedSize, lastConfidence } = useStore();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF3F6C]">
            Size Guide
          </p>
          <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-[#0B0B0D] sm:text-4xl">
            Find Your Size
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Simple measurements paired with each item&apos;s cut for an honest size estimate.
          </p>
        </div>

        {recommendedSize && (
          <span className="inline-flex items-center rounded-full bg-[#059669]/10 px-4 py-1.5 text-xs font-bold text-[#059669]">
            Saved Default: Size {recommendedSize}
            {lastConfidence ? ` (${lastConfidence}%)` : ''}
          </span>
        )}
      </div>

      <div className="mt-8">
        <SizeAdvisorContent />
      </div>

      <section className="mt-12 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="border-b border-neutral-200 bg-[#F7F5F2] px-6 py-3.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D]">
            Measurement Reference
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="border-b border-neutral-200 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-6 py-3.5">Size</th>
                <th className="px-6 py-3.5">Chest</th>
                <th className="px-6 py-3.5">Waist</th>
                <th className="px-6 py-3.5">Height</th>
                <th className="px-6 py-3.5">Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-600">
              {SIZE_GUIDE_ROWS.map((row) => {
                const isMine = recommendedSize === row.size;
                return (
                  <tr
                    key={row.size}
                    className={cn(isMine && 'bg-[#059669]/5 font-bold text-[#0B0B0D]')}
                  >
                    <td className="px-6 py-3.5 font-extrabold text-[#0B0B0D]">{row.size}</td>
                    <td className="px-6 py-3.5">{row.chest}</td>
                    <td className="px-6 py-3.5">{row.waist}</td>
                    <td className="px-6 py-3.5">{row.height}</td>
                    <td className="px-6 py-3.5">{row.weight}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function SizeAdvisorModal() {
  const { fitModalProduct, closeFitModal } = useStore();

  return (
    <AnimatePresence>
      {fitModalProduct && (
        <>
          <motion.div
            key="size-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={FADE_TRANSITION}
            onClick={closeFitModal}
            className="fixed inset-0 z-50 bg-[#0B0B0D]/60 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            key="size-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fit-drawer-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={DRAWER_SPRING}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-[#F7F5F2] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0B0B0D] px-6 py-4 text-white">
              <div>
                <h2 id="fit-drawer-title" className="font-display text-lg font-extrabold">
                  Find Your Size
                </h2>
                <p className="text-xs text-neutral-400">{fitModalProduct.brand}</p>
              </div>
              <button
                type="button"
                onClick={closeFitModal}
                aria-label="Close size guide"
                className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <SizeAdvisorContent product={fitModalProduct} isModal onClose={closeFitModal} />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
