import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { FeedbackReason, Occasion, Product } from '../types';
import { formatINR, formatShortDate } from '../utils/format';
import { ProductImage } from './ProductImage';
import { EDITORIAL_EASE } from '../utils/motion';

const REASON_BAR_COLOR: Record<FeedbackReason, string> = {
  'Perfect Fit': 'bg-[#0F766E]',
  'Too Tight': 'bg-[#E11D48]',
  'Too Loose': 'bg-[#141414]',
  'Color Mismatch': 'bg-neutral-500',
  "Style Didn't Match": 'bg-neutral-300',
};

const ALL_REASONS: FeedbackReason[] = [
  'Perfect Fit',
  'Too Tight',
  'Too Loose',
  'Color Mismatch',
  "Style Didn't Match",
];

export function StoreInsights() {
  const { orders, feedbackList, savedOutfits, loadOutfitIds } = useStore();

  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const avgConfidence =
      totalOrders > 0
        ? Math.round(orders.reduce((sum, o) => sum + o.avgFitConfidence, 0) / totalOrders)
        : 0;
    const perfectFitCount = feedbackList.filter((f) => f.reason === 'Perfect Fit').length;
    const perfectFitRate =
      feedbackList.length > 0
        ? Math.round((perfectFitCount / feedbackList.length) * 100)
        : 0;

    return { totalOrders, totalRevenue, avgConfidence, perfectFitRate };
  }, [orders, feedbackList]);

  const reasonCounts = useMemo(() => {
    const map: Record<FeedbackReason, number> = {
      'Perfect Fit': 0,
      'Too Tight': 0,
      'Too Loose': 0,
      'Color Mismatch': 0,
      "Style Didn't Match": 0,
    };
    feedbackList.forEach((f) => {
      map[f.reason] = (map[f.reason] ?? 0) + 1;
    });
    return ALL_REASONS.map((reason) => ({
      reason,
      count: map[reason],
      percent: feedbackList.length > 0 ? Math.round((map[reason] / feedbackList.length) * 100) : 0,
    })).sort((a, b) => b.count - a.count);
  }, [feedbackList]);

  const occasionStats = useMemo(() => {
    const counts: Record<Occasion, number> = { Casual: 0, Office: 0, Ethnic: 0, Party: 0 };
    savedOutfits.forEach((o) => {
      counts[o.occasion] = (counts[o.occasion] ?? 0) + o.saves;
    });
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const prod = PRODUCT_MAP[item.productId];
        if (prod) counts[prod.occasion] += item.quantity * 12;
      });
    });
    const maxVal = Math.max(1, ...Object.values(counts));
    return (Object.entries(counts) as Array<[Occasion, number]>)
      .map(([occasion, score]) => ({
        occasion,
        score,
        percent: Math.round((score / maxVal) * 100),
      }))
      .sort((a, b) => b.score - a.score);
  }, [savedOutfits, orders]);

  const leaderboard = useMemo(
    () => [...savedOutfits].sort((a, b) => b.saves - a.saves).slice(0, 5),
    [savedOutfits]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-2 border-b border-neutral-200/80 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6B6B]">
            Overview
          </p>
          <h1 className="font-editorial mt-1 text-4xl leading-none text-[#141414] sm:text-5xl">
            Store Insights
          </h1>
          <p className="mt-2 text-sm text-[#6B6B6B]">
            Orders, saved looks, and post-order sizing reports updated in real time.
          </p>
        </div>
        <p className="text-xs font-medium text-[#6B6B6B]">
          {feedbackList.length} feedback submissions tracked
        </p>
      </div>

      {/* Executive Bento Grid */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        {/* KPI 1 */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0, ease: EDITORIAL_EASE }}
          className="border border-neutral-200/80 bg-white p-6 lg:col-span-3"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B6B6B]">
            Total Orders
          </p>
          <p className="font-editorial mt-3 text-5xl leading-none text-[#141414]">
            {metrics.totalOrders}
          </p>
          <p className="mt-2 text-xs text-[#6B6B6B]">
            {formatINR(metrics.totalRevenue)} order value
          </p>
        </motion.div>

        {/* KPI 2 */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE }}
          className="border border-neutral-200/80 bg-white p-6 lg:col-span-3"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B6B6B]">
            Avg Fit Confidence
          </p>
          <p className="font-editorial mt-3 text-5xl leading-none text-[#0F766E]">
            {metrics.avgConfidence}%
          </p>
          <p className="mt-2 text-xs text-[#6B6B6B]">Across placed orders</p>
        </motion.div>

        {/* KPI 3 */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.16, ease: EDITORIAL_EASE }}
          className="border border-neutral-200/80 bg-white p-6 lg:col-span-3"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B6B6B]">
            Saved Looks
          </p>
          <p className="font-editorial mt-3 text-5xl leading-none text-[#141414]">
            {savedOutfits.length}
          </p>
          <p className="mt-2 text-xs text-[#6B6B6B]">
            {savedOutfits.reduce((s, o) => s + o.saves, 0)} saves total
          </p>
        </motion.div>

        {/* KPI 4 */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.24, ease: EDITORIAL_EASE }}
          className="border border-neutral-200/80 bg-white p-6 lg:col-span-3"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B6B6B]">
            Perfect Fit Rate
          </p>
          <p className="font-editorial mt-3 text-5xl leading-none text-[#141414]">
            {metrics.perfectFitRate}%
          </p>
          <p className="mt-2 text-xs text-[#6B6B6B]">From post-order surveys</p>
        </motion.div>

        {/* Bento: Top Sizing Issues Horizontal Bars */}
        <section className="border border-neutral-200/80 bg-white p-6 sm:p-7 lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-neutral-100 pb-4">
            <div>
              <h2 className="text-sm font-semibold text-[#141414]">Top Sizing Issues</h2>
              <p className="mt-0.5 text-xs text-[#6B6B6B]">
                Live distribution of post-order fit and return reasons
              </p>
            </div>
            <span className="text-xs font-medium tabular-nums text-[#6B6B6B]">
              n = {feedbackList.length}
            </span>
          </div>

          <div className="mt-6 space-y-5">
            {reasonCounts.map((item, idx) => (
              <div key={item.reason}>
                <div className="mb-1.5 flex items-baseline justify-between text-xs">
                  <span className="font-medium text-[#141414]">{item.reason}</span>
                  <span className="tabular-nums text-[#6B6B6B]">
                    <strong className="font-semibold text-[#141414]">{item.count}</strong> (
                    {item.percent}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden bg-[#F3F1ED]">
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: `${Math.max(item.percent, item.count > 0 ? 3 : 0)}%` }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.75, delay: idx * 0.09, ease: EDITORIAL_EASE }}
                    className={`h-full ${REASON_BAR_COLOR[item.reason]}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bento: Occasion Demand */}
        <section className="border border-neutral-200/80 bg-white p-6 sm:p-7 lg:col-span-5">
          <div className="border-b border-neutral-100 pb-4">
            <h2 className="text-sm font-semibold text-[#141414]">Demand by Occasion</h2>
            <p className="mt-0.5 text-xs text-[#6B6B6B]">
              Combined index of saved looks and orders
            </p>
          </div>

          <div className="mt-7 flex h-44 items-end justify-between gap-4 px-1">
            {occasionStats.map((stat, idx) => (
              <div
                key={stat.occasion}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs font-semibold tabular-nums text-[#141414]">
                  {stat.score}
                </span>
                <div className="flex h-32 w-full max-w-12 items-end bg-[#F3F1ED]">
                  <motion.div
                    initial={{ height: '0%' }}
                    whileInView={{ height: `${Math.max(stat.percent, 10)}%` }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.75, delay: idx * 0.1, ease: EDITORIAL_EASE }}
                    className={`w-full ${idx === 0 ? 'bg-[#E11D48]' : 'bg-[#141414]'}`}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#6B6B6B]">{stat.occasion}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Bento: Visual Leaderboard of Most-Saved Outfits */}
        <section className="border border-neutral-200/80 bg-white p-6 sm:p-7 lg:col-span-7">
          <div className="border-b border-neutral-100 pb-4">
            <h2 className="text-sm font-semibold text-[#141414]">Most-Saved Outfits</h2>
            <p className="mt-0.5 text-xs text-[#6B6B6B]">
              Highest-performing lookbook combinations
            </p>
          </div>

          <div className="mt-2 divide-y divide-neutral-100">
            {leaderboard.map((outfit, idx) => {
              const items = [
                outfit.topId ? PRODUCT_MAP[outfit.topId] : null,
                outfit.bottomId ? PRODUCT_MAP[outfit.bottomId] : null,
                outfit.footwearOrAccessoryId ? PRODUCT_MAP[outfit.footwearOrAccessoryId] : null,
              ].filter((p): p is Product => Boolean(p));

              return (
                <div key={outfit.id} className="flex items-center gap-4 py-3.5">
                  <span className="font-editorial w-6 shrink-0 text-xl text-[#6B6B6B]">
                    {idx + 1}
                  </span>

                  <div className="flex shrink-0 gap-1">
                    {items.map((p) => (
                      <div key={p.id} className="h-14 w-10 overflow-hidden bg-neutral-100">
                        <ProductImage src={p.image} alt={p.name} />
                      </div>
                    ))}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#141414]">{outfit.name}</p>
                    <p className="text-xs text-[#6B6B6B]">
                      {outfit.occasion} · {formatINR(outfit.discountedPrice)} bundle
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-[#141414]">
                      <Heart className="h-3.5 w-3.5 text-[#E11D48]" />
                      {outfit.saves}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        loadOutfitIds({
                          top: outfit.topId,
                          bottom: outfit.bottomId,
                          footwearOrAccessory: outfit.footwearOrAccessoryId,
                        })
                      }
                      className="hidden border border-neutral-200/80 px-3 py-1.5 text-[11px] font-semibold text-[#141414] transition-colors hover:border-[#141414] sm:inline-block"
                    >
                      Open
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bento: Recent Fit Notes */}
        <section className="border border-neutral-200/80 bg-white p-6 sm:p-7 lg:col-span-5">
          <div className="border-b border-neutral-100 pb-4">
            <h2 className="text-sm font-semibold text-[#141414]">Recent Feedback</h2>
            <p className="mt-0.5 text-xs text-[#6B6B6B]">Latest customer sizing notes</p>
          </div>

          <div className="mt-2 max-h-96 divide-y divide-neutral-100 overflow-y-auto pr-1">
            {feedbackList.slice(0, 8).map((fb) => (
              <div key={fb.id} className="py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      fb.reason === 'Perfect Fit'
                        ? 'text-[#0F766E]'
                        : fb.reason === 'Too Tight'
                          ? 'text-[#E11D48]'
                          : 'text-[#141414]'
                    }`}
                  >
                    {fb.reason}
                  </span>
                  <span className="text-[11px] text-[#6B6B6B]">
                    Size {fb.sizePurchased} · {formatShortDate(fb.submittedAt)}
                  </span>
                </div>
                {fb.comment && (
                  <p className="mt-1 text-xs leading-relaxed text-[#6B6B6B]">{fb.comment}</p>
                )}
                <p className="mt-1 font-mono text-[10px] text-neutral-400">{fb.orderId}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
