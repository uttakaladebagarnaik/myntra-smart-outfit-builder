import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Ruler,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { PreferredFit, Product } from '../types';
import { cn, formatINR } from '../utils/format';
import { calculateSizeRecommendation, SIZE_GUIDE_ROWS } from '../utils/sizeCalculator';
import { ProductImage } from './ProductImage';
import {
  LUXE_EASE,
  LUXE_SPRING,
  LuxeRadialGauge,
} from './motion/MotionPrimitives';

interface SizeAdvisorContentProps {
  product?: Product | null;
  isModal?: boolean;
  onClose?: () => void;
}

const FIT_OPTIONS: Array<{ value: PreferredFit; title: string; subtitle: string }> = [
  { value: 'Slim', title: 'Slim Fit', subtitle: 'Contoured & sharp' },
  { value: 'Regular', title: 'Regular Fit', subtitle: 'Classic everyday drape' },
  { value: 'Relaxed', title: 'Relaxed Fit', subtitle: 'Roomy & effortless' },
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

  const isBestMatch = recommendation.confidence >= 88;
  const confidenceColor =
    recommendation.confidence >= 90
      ? 'from-emerald-500 via-teal-400 to-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.45)]'
      : recommendation.confidence >= 83
        ? 'from-[#FF3F6C] via-[#FF6B8B] to-[#FF905A] shadow-[0_0_14px_rgba(255,63,108,0.42)]'
        : 'from-amber-500 to-orange-400 shadow-[0_0_14px_rgba(245,158,11,0.4)]';

  const confidenceTextColor =
    recommendation.confidence >= 90
      ? 'text-emerald-600'
      : recommendation.confidence >= 83
        ? 'text-[#FF3F6C]'
        : 'text-amber-600';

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
    showToast(
      `Saved Size ${recommendation.size} (${recommendation.confidence}% confidence) as your default!`
    );
    if (isModal && onClose) onClose();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Measurement Inputs */}
      <div className={cn('space-y-5', isModal ? 'lg:col-span-6' : 'lg:col-span-7')}>
        {/* Target Product Context */}
        <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAEAEC] bg-[#F5F5F6]/70 p-3.5">
          <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-white shadow-sm">
            <ProductImage src={activeProduct.image} alt={activeProduct.name} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF3F6C]">
              Checking Fit For
            </p>
            {product ? (
              <>
                <p className="truncate text-sm font-extrabold text-[#282C3F]">
                  {product.brand} — {product.name}
                </p>
                <p className="text-xs font-semibold text-[#535766]">
                  {formatINR(product.price)} · Available: {product.sizes.join(', ')}
                </p>
              </>
            ) : (
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                aria-label="Select product to check fit"
                className="mt-1 w-full rounded-lg border border-[#EAEAEC] bg-white px-2.5 py-1.5 text-xs font-bold text-[#282C3F] outline-none focus:border-[#FF3F6C]"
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

        {/* Height Input */}
        <div className="rounded-2xl border border-[#EAEAEC] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <label
              htmlFor="height-range"
              className="text-xs font-extrabold uppercase tracking-wide text-[#282C3F]"
            >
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
                className="w-16 rounded-lg border border-[#EAEAEC] bg-[#F5F5F6] px-2 py-1 text-center text-sm font-extrabold text-[#282C3F] outline-none focus:border-[#FF3F6C] focus:bg-white"
              />
              <span className="text-xs font-semibold text-[#7E818C]">cm</span>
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
            className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#EAEAEC] accent-[#FF3F6C]"
          />
          <div className="mt-1 flex justify-between text-[10px] font-medium text-[#7E818C]">
            <span>145 cm (4&apos;9&quot;)</span>
            <span>175 cm (5&apos;9&quot;)</span>
            <span>205 cm (6&apos;9&quot;)</span>
          </div>
        </div>

        {/* Weight Input */}
        <div className="rounded-2xl border border-[#EAEAEC] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <label
              htmlFor="weight-range"
              className="text-xs font-extrabold uppercase tracking-wide text-[#282C3F]"
            >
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
                className="w-16 rounded-lg border border-[#EAEAEC] bg-[#F5F5F6] px-2 py-1 text-center text-sm font-extrabold text-[#282C3F] outline-none focus:border-[#FF3F6C] focus:bg-white"
              />
              <span className="text-xs font-semibold text-[#7E818C]">kg</span>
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
            className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#EAEAEC] accent-[#FF3F6C]"
          />
          <div className="mt-1 flex justify-between text-[10px] font-medium text-[#7E818C]">
            <span>40 kg</span>
            <span>85 kg</span>
            <span>130 kg</span>
          </div>
        </div>

        {/* Preferred Fit */}
        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[#282C3F]">
            Preferred Fit
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {FIT_OPTIONS.map((option) => {
              const selected = sizeProfile.preferredFit === option.value;
              return (
                <motion.button
                  key={option.value}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSizeProfile({ ...sizeProfile, preferredFit: option.value })}
                  className={cn(
                    'relative rounded-2xl border-2 p-3 text-left transition',
                    selected
                      ? 'border-[#FF3F6C] bg-[#FFF4F6] shadow-sm'
                      : 'border-[#EAEAEC] bg-white hover:border-[#FFD1DC]'
                  )}
                >
                  <p
                    className={cn(
                      'text-xs font-extrabold',
                      selected ? 'text-[#FF3F6C]' : 'text-[#282C3F]'
                    )}
                  >
                    {option.title}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#7E818C]">{option.subtitle}</p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Animated Radial Confidence Gauge & Size Recommendation */}
      <div className={cn('flex flex-col gap-4', isModal ? 'lg:col-span-6' : 'lg:col-span-5')}>
        <div className="rounded-3xl border border-[#FFD1DC] bg-gradient-to-br from-[#FFF4F6] via-white to-[#F0FDF9] p-5 shadow-[0_14px_38px_rgba(40,44,63,0.07)] sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              {/* Pulsing Best Match Badge */}
              <motion.span
                animate={
                  isBestMatch
                    ? { scale: [1, 1.05, 1], opacity: [0.95, 1, 0.95] }
                    : undefined
                }
                transition={
                  isBestMatch ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : undefined
                }
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] shadow-sm',
                  isBestMatch
                    ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.55)] ring-4 ring-emerald-500/20'
                    : 'bg-white text-[#FF3F6C] ring-1 ring-[#FFD1DC]'
                )}
              >
                <Sparkles className="h-3 w-3" />
                {isBestMatch ? 'Best Fit Match' : 'AI Fit Prediction'}
              </motion.span>

              <p className="mt-3 text-xs font-semibold text-[#535766]">Recommended Size</p>
              <div className="mt-0.5 flex items-center gap-2.5">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={recommendation.size}
                    initial={{ scale: 0.6, opacity: 0, y: 10 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.6, opacity: 0, y: -8 }}
                    transition={LUXE_SPRING}
                    className="text-5xl font-extrabold tracking-tight text-[#282C3F]"
                  >
                    {recommendation.size}
                  </motion.span>
                </AnimatePresence>
                <span className="rounded-full bg-[#282C3F] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {sizeProfile.preferredFit}
                </span>
              </div>
            </div>

            {/* Animated Circular Radial Gauge */}
            <LuxeRadialGauge value={recommendation.confidence} size={128} strokeWidth={11} />
          </div>

          {/* Glowing Linear Progress Bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
              <span className="text-[#535766]">Fit Confidence Score</span>
              <span className={confidenceTextColor}>{recommendation.confidence}% Match</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-white shadow-inner ring-1 ring-[#EAEAEC]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${recommendation.confidence}%` }}
                transition={{ duration: 0.65, ease: LUXE_EASE }}
                className={cn('h-full rounded-full bg-gradient-to-r', confidenceColor)}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] font-medium text-[#94969F]">
              <span>Fair</span>
              <span>Strong Fit</span>
              <span>Spot-On</span>
            </div>
          </div>

          {/* Explanation */}
          <p className="mt-4 rounded-xl bg-white/90 p-3 text-xs leading-relaxed text-[#535766] ring-1 ring-[#F0F0F2]">
            {recommendation.explanation}
          </p>

          {/* Alternative Options */}
          {recommendation.alternatives.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {recommendation.alternatives.map((alt) => (
                <div
                  key={alt.size}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#535766] ring-1 ring-[#EAEAEC]"
                >
                  <span className="font-extrabold text-[#282C3F]">Or {alt.size}:</span>
                  <span>{alt.note}</span>
                </div>
              ))}
            </div>
          )}

          {/* CTAs */}
          <div className="mt-5 space-y-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleApplyAndAdd}
              className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3F6C] to-[#FF647F] px-4 py-3 text-sm font-bold text-white shadow-[0_8px_22px_rgba(255,63,108,0.3)] transition hover:shadow-[0_12px_28px_rgba(255,63,108,0.42)]"
            >
              <ShoppingBag className="h-4 w-4" />
              Apply Size ({recommendation.size}) &amp; Add to Cart
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleSaveProfileOnly}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#EAEAEC] bg-white px-4 py-2.5 text-xs font-bold text-[#282C3F] transition hover:border-[#282C3F]"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Save Size {recommendation.size} to My Profile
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
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3F6C]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF3F6C]">
            <Ruler className="h-3.5 w-3.5" />
            Smart Fit Engine
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#282C3F] sm:text-3xl">
            Size &amp; Fit Confidence Advisor
          </h1>
          <p className="mt-1 text-sm text-[#535766]">
            Reduce size-related returns with personalized sizing calibrated to every garment&apos;s
            cut.
          </p>
        </div>

        {recommendedSize && (
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            Saved Default: Size {recommendedSize}
            {lastConfidence ? ` (${lastConfidence}%)` : ''}
          </div>
        )}
      </div>

      <div className="mt-6">
        <SizeAdvisorContent />
      </div>

      {/* Reference Size Chart */}
      <section className="mt-10 overflow-hidden rounded-2xl border border-[#EAEAEC] bg-white shadow-sm">
        <div className="border-b border-[#F0F0F2] bg-[#F5F5F6]/70 px-5 py-3.5">
          <h2 className="text-sm font-extrabold text-[#282C3F]">Standard Size Guide Reference</h2>
          <p className="text-xs text-[#7E818C]">
            Use alongside our AI Fit Prediction for structured shirts, trousers, and ethnic wear.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="bg-white text-[11px] font-bold uppercase tracking-wider text-[#7E818C]">
              <tr className="border-b border-[#F0F0F2]">
                <th className="px-5 py-3">Size</th>
                <th className="px-5 py-3">Chest</th>
                <th className="px-5 py-3">Waist</th>
                <th className="px-5 py-3">Typical Height</th>
                <th className="px-5 py-3">Typical Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F2] font-medium text-[#535766]">
              {SIZE_GUIDE_ROWS.map((row) => {
                const isMine = recommendedSize === row.size;
                return (
                  <tr
                    key={row.size}
                    className={cn(isMine && 'bg-[#FFF4F6] font-bold text-[#282C3F]')}
                  >
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-extrabold',
                          isMine
                            ? 'bg-[#FF3F6C] text-white'
                            : 'bg-[#F5F5F6] text-[#282C3F]'
                        )}
                      >
                        {row.size}
                      </span>
                    </td>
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
        <motion.div
          key="fit-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#282C3F]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fit-modal-title"
          onClick={closeFitModal}
        >
          <motion.div
            key="fit-modal-panel"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={LUXE_SPRING}
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between border-b border-[#F0F0F2] pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF3F6C]/10 text-[#FF3F6C]">
                  <Ruler className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 id="fit-modal-title" className="text-base font-extrabold text-[#282C3F]">
                    Check Your Fit &amp; Confidence
                  </h2>
                  <p className="text-xs text-[#7E818C]">
                    Personalized size estimate for {fitModalProduct.brand}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeFitModal}
                aria-label="Close fit advisor modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEC] text-[#535766] transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <SizeAdvisorContent product={fitModalProduct} isModal onClose={closeFitModal} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
