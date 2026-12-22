import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { PreferredFit, Product } from '../types';
import { cn, formatINR } from '../utils/format';
import { calculateSizeRecommendation, SIZE_GUIDE_ROWS } from '../utils/sizeCalculator';
import { ProductImage } from './ProductImage';
import { DRAWER_TRANSITION, FADE_TRANSITION } from '../utils/motion';

interface SizeAdvisorContentProps {
  product?: Product | null;
  isModal?: boolean;
  onClose?: () => void;
}

const FIT_OPTIONS: Array<{ value: PreferredFit; title: string; subtitle: string }> = [
  { value: 'Slim', title: 'Slim', subtitle: 'Closer cut' },
  { value: 'Regular', title: 'Regular', subtitle: 'Classic fit' },
  { value: 'Relaxed', title: 'Relaxed', subtitle: 'Extra room' },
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
    showToast(`Saved default size: ${recommendation.size}`);
    if (isModal && onClose) onClose();
  };

  return (
    <div className={cn('grid grid-cols-1 gap-6', !isModal && 'lg:grid-cols-12')}>
      {/* Inputs */}
      <div className={cn('space-y-5', !isModal && 'lg:col-span-7')}>
        <div className="flex items-center gap-3.5 border border-neutral-200 bg-neutral-50 p-3.5">
          <div className="h-16 w-12 shrink-0 overflow-hidden bg-neutral-200/60">
            <ProductImage src={activeProduct.image} alt={activeProduct.name} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-500">
              Item
            </p>
            {product ? (
              <>
                <p className="truncate text-sm font-medium text-neutral-900">
                  {product.brand} — {product.name}
                </p>
                <p className="text-xs text-neutral-500">
                  {formatINR(product.price)} · Sizes: {product.sizes.join(', ')}
                </p>
              </>
            ) : (
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                aria-label="Select item for size guide"
                className="mt-1 w-full border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-900 outline-none focus:border-neutral-900"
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
        <div className="border border-neutral-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <label htmlFor="height-range" className="text-xs font-medium text-neutral-900">
              Height (cm)
            </label>
            <div className="flex items-center gap-1.5">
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
                className="w-16 border border-neutral-200 bg-neutral-50 px-2 py-1 text-center text-sm font-semibold tabular-nums text-neutral-900 outline-none focus:border-neutral-900 focus:bg-white"
              />
              <span className="text-xs text-neutral-500">cm</span>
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
            className="mt-3 h-1 w-full cursor-pointer appearance-none bg-neutral-200 accent-neutral-900"
          />
          <div className="mt-1.5 flex justify-between text-[10px] text-neutral-400">
            <span>145 cm</span>
            <span>175 cm</span>
            <span>205 cm</span>
          </div>
        </div>

        {/* Weight */}
        <div className="border border-neutral-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <label htmlFor="weight-range" className="text-xs font-medium text-neutral-900">
              Weight (kg)
            </label>
            <div className="flex items-center gap-1.5">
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
                className="w-16 border border-neutral-200 bg-neutral-50 px-2 py-1 text-center text-sm font-semibold tabular-nums text-neutral-900 outline-none focus:border-neutral-900 focus:bg-white"
              />
              <span className="text-xs text-neutral-500">kg</span>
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
            className="mt-3 h-1 w-full cursor-pointer appearance-none bg-neutral-200 accent-neutral-900"
          />
          <div className="mt-1.5 flex justify-between text-[10px] text-neutral-400">
            <span>40 kg</span>
            <span>85 kg</span>
            <span>130 kg</span>
          </div>
        </div>

        {/* Fit Preference */}
        <div>
          <p className="mb-2 text-xs font-medium text-neutral-900">Preferred Fit</p>
          <div className="grid grid-cols-3 gap-2">
            {FIT_OPTIONS.map((option) => {
              const selected = sizeProfile.preferredFit === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSizeProfile({ ...sizeProfile, preferredFit: option.value })}
                  className={cn(
                    'border p-3 text-left transition-colors',
                    selected
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-900 hover:border-neutral-400'
                  )}
                >
                  <p className="text-xs font-semibold">{option.title}</p>
                  <p
                    className={cn(
                      'mt-0.5 text-[10px]',
                      selected ? 'text-neutral-300' : 'text-neutral-500'
                    )}
                  >
                    {option.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommendation Panel */}
      <div className={cn(!isModal && 'lg:col-span-5')}>
        <div className="border border-neutral-200 bg-neutral-50 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-block border border-neutral-900 bg-neutral-900 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white">
                Recommended: {recommendation.size}
              </span>
              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="text-5xl font-semibold tracking-tight text-neutral-900">
                  {recommendation.size}
                </span>
                <span className="text-xs font-medium text-neutral-500">
                  {sizeProfile.preferredFit} fit
                </span>
              </div>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-2xl font-semibold text-neutral-900">
                {recommendation.confidence}%
              </p>
              <p className="text-[11px] text-neutral-500">Fit confidence</p>
            </div>
          </div>

          {/* Clean, Honest Horizontal Fit Bar */}
          <div className="mt-6">
            <div className="mb-1.5 flex justify-between text-[11px] text-neutral-500">
              <span>Confidence estimate</span>
              <span className="font-medium tabular-nums text-neutral-900">
                {recommendation.confidence}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden bg-neutral-200">
              <motion.div
                initial={false}
                animate={{ width: `${recommendation.confidence}%` }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="h-full bg-[#FF3F6C]"
              />
            </div>
          </div>

          <p className="mt-4 border-t border-neutral-200 pt-4 text-xs leading-relaxed text-neutral-600">
            {recommendation.explanation}
          </p>

          {recommendation.alternatives.length > 0 && (
            <div className="mt-3 space-y-1">
              {recommendation.alternatives.map((alt) => (
                <p key={alt.size} className="text-[11px] text-neutral-500">
                  <span className="font-semibold text-neutral-800">Size {alt.size}:</span>{' '}
                  {alt.note}
                </p>
              ))}
            </div>
          )}

          <div className="mt-6 space-y-2">
            <button
              type="button"
              onClick={handleApplyAndAdd}
              className="w-full bg-[#FF3F6C] py-3 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#E0325D]"
            >
              Add Size {recommendation.size} to Bag
            </button>
            <button
              type="button"
              onClick={handleSaveProfileOnly}
              className="inline-flex w-full items-center justify-center gap-1.5 border border-neutral-300 bg-white py-2.5 text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-900"
            >
              <Check className="h-3.5 w-3.5" />
              Save as My Default Size
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SizeAdvisor() {
  const { recommendedSize, lastConfidence } = useStore();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-500">
            Size Guide
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-neutral-900 sm:text-3xl">
            Find Your Size
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Enter your height, weight, and preferred fit for a straightforward size estimate based
            on each item&apos;s cut.
          </p>
        </div>

        {recommendedSize && (
          <p className="text-xs text-neutral-600">
            Saved size:{' '}
            <span className="font-semibold text-neutral-900">{recommendedSize}</span>
            {lastConfidence ? ` (${lastConfidence}% confidence)` : ''}
          </p>
        )}
      </div>

      <div className="mt-8">
        <SizeAdvisorContent />
      </div>

      {/* Reference Table */}
      <section className="mt-12 border border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 bg-neutral-50 px-5 py-3.5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-900">
            Measurement Reference
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="border-b border-neutral-200 bg-white text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">
              <tr>
                <th className="px-5 py-3">Size</th>
                <th className="px-5 py-3">Chest</th>
                <th className="px-5 py-3">Waist</th>
                <th className="px-5 py-3">Height</th>
                <th className="px-5 py-3">Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-700">
              {SIZE_GUIDE_ROWS.map((row) => {
                const isMine = recommendedSize === row.size;
                return (
                  <tr
                    key={row.size}
                    className={cn(isMine && 'bg-neutral-50 font-semibold text-neutral-900')}
                  >
                    <td className="px-5 py-3">{row.size}</td>
                    <td className="px-5 py-3">{row.chest}</td>
                    <td className="px-5 py-3">{row.waist}</td>
                    <td className="px-5 py-3">{row.height}</td>
                    <td className="px-5 py-3">{row.weight}</td>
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
            className="fixed inset-0 z-50 bg-black/35"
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
            transition={DRAWER_TRANSITION}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <div>
                <h2 id="fit-drawer-title" className="text-sm font-semibold text-neutral-900">
                  Size Guide
                </h2>
                <p className="text-xs text-neutral-500">{fitModalProduct.brand}</p>
              </div>
              <button
                type="button"
                onClick={closeFitModal}
                aria-label="Close size guide"
                className="p-1 text-neutral-500 transition-colors hover:text-neutral-900"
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
