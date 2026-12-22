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
  { value: 'Slim', title: 'Slim', subtitle: 'Closer contour' },
  { value: 'Regular', title: 'Regular', subtitle: 'Standard drape' },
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
    showToast(`Saved size ${recommendation.size} as your default`);
    if (isModal && onClose) onClose();
  };

  return (
    <div className={cn('grid grid-cols-1 gap-8', !isModal && 'lg:grid-cols-12')}>
      {/* Left: Clean Slider Inputs */}
      <div className={cn('space-y-6', !isModal && 'lg:col-span-6')}>
        <div className="flex items-center gap-4 border border-neutral-200/80 bg-white p-4">
          <div className="h-16 w-12 shrink-0 overflow-hidden bg-neutral-100">
            <ProductImage src={activeProduct.image} alt={activeProduct.name} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6B]">
              Garment Reference
            </p>
            {product ? (
              <>
                <p className="truncate text-sm font-semibold text-[#141414]">
                  {product.brand} — {product.name}
                </p>
                <p className="text-xs text-[#6B6B6B]">
                  {formatINR(product.price)} · Available: {product.sizes.join(' / ')}
                </p>
              </>
            ) : (
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                aria-label="Select item"
                className="mt-1 w-full border border-neutral-200/80 bg-[#FAF9F7] px-2.5 py-1.5 text-xs font-medium text-[#141414] outline-none focus:border-[#141414]"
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

        {/* Height Slider */}
        <div className="border border-neutral-200/80 bg-white p-5">
          <div className="flex items-baseline justify-between">
            <label htmlFor="height-range" className="text-xs font-semibold uppercase tracking-[0.1em] text-[#141414]">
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
                className="w-16 border-b border-neutral-300 bg-transparent pb-0.5 text-right font-editorial text-3xl text-[#141414] outline-none focus:border-[#141414]"
              />
              <span className="text-xs text-[#6B6B6B]">cm</span>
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
            className="mt-4 h-1 w-full cursor-pointer appearance-none bg-neutral-200 accent-[#141414]"
          />
          <div className="mt-2 flex justify-between text-[10px] text-[#6B6B6B]">
            <span>145 cm</span>
            <span>175 cm</span>
            <span>205 cm</span>
          </div>
        </div>

        {/* Weight Slider */}
        <div className="border border-neutral-200/80 bg-white p-5">
          <div className="flex items-baseline justify-between">
            <label htmlFor="weight-range" className="text-xs font-semibold uppercase tracking-[0.1em] text-[#141414]">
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
                className="w-16 border-b border-neutral-300 bg-transparent pb-0.5 text-right font-editorial text-3xl text-[#141414] outline-none focus:border-[#141414]"
              />
              <span className="text-xs text-[#6B6B6B]">kg</span>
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
            className="mt-4 h-1 w-full cursor-pointer appearance-none bg-neutral-200 accent-[#141414]"
          />
          <div className="mt-2 flex justify-between text-[10px] text-[#6B6B6B]">
            <span>40 kg</span>
            <span>85 kg</span>
            <span>130 kg</span>
          </div>
        </div>

        {/* Segmented Fit Toggle */}
        <div>
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#141414]">
            Fit Preference
          </p>
          <div className="grid grid-cols-3 border border-neutral-200/80 bg-white p-1">
            {FIT_OPTIONS.map((option) => {
              const selected = sizeProfile.preferredFit === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSizeProfile({ ...sizeProfile, preferredFit: option.value })}
                  className={cn(
                    'py-2.5 text-center transition-colors',
                    selected
                      ? 'bg-[#141414] text-white'
                      : 'text-[#6B6B6B] hover:text-[#141414]'
                  )}
                >
                  <p className="text-xs font-semibold">{option.title}</p>
                  <p
                    className={cn(
                      'mt-0.5 text-[10px]',
                      selected ? 'text-white/70' : 'text-[#6B6B6B]'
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

      {/* Right: Luxury Tailoring Card */}
      <div className={cn(!isModal && 'lg:col-span-6')}>
        <div className="flex h-full flex-col justify-between border border-neutral-200/80 bg-white p-7 sm:p-9">
          <div>
            <div className="flex items-center justify-between border-b border-neutral-200/80 pb-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6B6B6B]">
                Tailoring Note
              </p>
              <span className="text-[11px] font-semibold text-[#0F766E]">
                {recommendation.confidence}% Fit Confidence
              </span>
            </div>

            <div className="mt-7 flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#6B6B6B]">Recommended Size</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${recommendation.size}-${sizeProfile.preferredFit}`}
                    initial={{ opacity: 0, scale: 0.82, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -6 }}
                    transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                    className="font-editorial mt-1 text-7xl leading-none text-[#141414] sm:text-8xl"
                  >
                    {recommendation.size}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="text-right">
                <span className="inline-block border border-neutral-200/80 bg-[#FAF9F7] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#141414]">
                  {sizeProfile.preferredFit} Fit
                </span>
                <p className="mt-2 text-xs text-[#6B6B6B]">
                  Fabric: {activeProduct.fabric}
                </p>
              </div>
            </div>

            {/* Refined Horizontal Confidence Bar */}
            <div className="mt-8">
              <div className="mb-2 flex justify-between text-[11px]">
                <span className="font-medium text-[#6B6B6B]">Confidence scale</span>
                <span className="font-semibold tabular-nums text-[#0F766E]">
                  {recommendation.confidence}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden bg-neutral-200/80">
                <motion.div
                  key={`${recommendation.size}-${recommendation.confidence}`}
                  initial={{ width: '0%' }}
                  animate={{ width: `${recommendation.confidence}%` }}
                  transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
                  className="h-full bg-[#0F766E]"
                />
              </div>
            </div>

            {/* Honest One-Line Reason */}
            <p className="mt-6 border-l-2 border-[#0F766E] pl-4 text-[13px] leading-relaxed text-[#6B6B6B]">
              {oneLineReason}
            </p>
          </div>

          <div className="mt-8 space-y-2.5 border-t border-neutral-200/80 pt-6">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleApplyAndAdd}
              className="w-full bg-[#E11D48] py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#BE123C]"
            >
              Add Size {recommendation.size} to Bag
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleSaveProfileOnly}
              className="inline-flex w-full items-center justify-center gap-1.5 border border-neutral-300 bg-white py-3 text-xs font-semibold text-[#141414] transition-colors hover:border-[#141414]"
            >
              <Check className="h-3.5 w-3.5 text-[#0F766E]" />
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
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-200/80 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6B6B]">
            Size Guide
          </p>
          <h1 className="font-editorial mt-1 text-4xl leading-none text-[#141414] sm:text-5xl">
            Find Your Size
          </h1>
          <p className="mt-2 text-sm text-[#6B6B6B]">
            Simple measurements paired with each garment&apos;s cut for an honest recommendation.
          </p>
        </div>

        {recommendedSize && (
          <p className="text-xs font-medium text-[#0F766E]">
            Saved default: Size <strong>{recommendedSize}</strong>
            {lastConfidence ? ` (${lastConfidence}%)` : ''}
          </p>
        )}
      </div>

      <div className="mt-8">
        <SizeAdvisorContent />
      </div>

      {/* Reference Table */}
      <section className="mt-12 border border-neutral-200/80 bg-white">
        <div className="border-b border-neutral-200/80 bg-[#FAF9F7] px-6 py-3.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#141414]">
            Measurement Reference
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="border-b border-neutral-200/80 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B6B6B]">
              <tr>
                <th className="px-6 py-3.5">Size</th>
                <th className="px-6 py-3.5">Chest</th>
                <th className="px-6 py-3.5">Waist</th>
                <th className="px-6 py-3.5">Height</th>
                <th className="px-6 py-3.5">Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-[#6B6B6B]">
              {SIZE_GUIDE_ROWS.map((row) => {
                const isMine = recommendedSize === row.size;
                return (
                  <tr
                    key={row.size}
                    className={cn(isMine && 'bg-[#FAF9F7] font-semibold text-[#141414]')}
                  >
                    <td className="px-6 py-3.5 font-semibold text-[#141414]">{row.size}</td>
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
            transition={DRAWER_SPRING}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-[#FAF9F7] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200/80 bg-white px-6 py-4">
              <div>
                <h2 id="fit-drawer-title" className="font-editorial text-2xl leading-none text-[#141414]">
                  Find Your Size
                </h2>
                <p className="mt-1 text-xs text-[#6B6B6B]">{fitModalProduct.brand}</p>
              </div>
              <button
                type="button"
                onClick={closeFitModal}
                aria-label="Close size guide"
                className="p-1 text-[#6B6B6B] transition-colors hover:text-[#141414]"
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
