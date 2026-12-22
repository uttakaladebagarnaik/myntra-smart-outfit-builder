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
  'Perfect Fit': 'bg-[#059669]',
  'Too Tight': 'bg-[#FF3F6C]',
  'Too Loose': 'bg-[#0B0B0D]',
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
      <div className="flex flex-col justify-between gap-2 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF3F6C]">
            Analytics
          </p>
          <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-[#0B0B0D] sm:text-4xl">
            Store Insights
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Live orders, saved outfits, and post-order fit feedback.
          </p>
        </div>
        <span className="rounded-full bg-[#059669]/10 px-3.5 py-1.5 text-xs font-bold text-[#059669]">
          {feedbackList.length} feedback entries synced
        </span>
      </div>

      {/* High-Contrast Bento Grid */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0, ease: EDITORIAL_EASE }}
          className="rounded-2xl bg-[#0B0B0D] p-6 text-white shadow-lg lg:col-span-3"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Total Orders
          </p>
          <p className="font-display mt-3 text-4xl font-extrabold">{metrics.totalOrders}</p>
          <p className="mt-1.5 text-xs text-neutral-400">
            {formatINR(metrics.totalRevenue)} total GMV
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.07, ease: EDITORIAL_EASE }}
          className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-3"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Avg Fit Confidence
          </p>
          <p className="font-display mt-3 text-4xl font-extrabold text-[#059669]">
            {metrics.avgConfidence}%
          </p>
          <p className="mt-1.5 text-xs text-neutral-500">Across placed orders</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14, ease: EDITORIAL_EASE }}
          className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-3"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Saved Outfits
          </p>
          <p className="font-display mt-3 text-4xl font-extrabold text-[#0B0B0D]">
            {savedOutfits.length}
          </p>
          <p className="mt-1.5 text-xs text-neutral-500">
            {savedOutfits.reduce((s, o) => s + o.saves, 0)} saves total
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.21, ease: EDITORIAL_EASE }}
          className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-3"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Perfect Fit Rate
          </p>
          <p className="font-display mt-3 text-4xl font-extrabold text-[#FF3F6C]">
            {metrics.perfectFitRate}%
          </p>
          <p className="mt-1.5 text-xs text-neutral-500">From customer surveys</p>
        </motion.div>

        {/* Animated Sizing Breakdown Bars */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-neutral-100 pb-4">
            <div>
              <h2 className="text-sm font-extrabold text-[#0B0B0D]">Top Sizing Issues</h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                Breakdown of customer fit and return reasons
              </p>
            </div>
            <span className="text-xs font-bold text-neutral-400">n = {feedbackList.length}</span>
          </div>

          <div className="mt-6 space-y-5">
            {reasonCounts.map((item, idx) => (
              <div key={item.reason}>
                <div className="mb-1.5 flex items-baseline justify-between text-xs">
                  <span className="font-bold text-[#0B0B0D]">{item.reason}</span>
                  <span className="tabular-nums text-neutral-500">
                    <strong className="text-[#0B0B0D]">{item.count}</strong> ({item.percent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F7F5F2]">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: `${Math.max(item.percent, item.count > 0 ? 4 : 0)}%` }}
                    transition={{ duration: 0.8, delay: 0.12 + idx * 0.08, ease: EDITORIAL_EASE }}
                    className={`h-full rounded-full ${REASON_BAR_COLOR[item.reason]}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Occasion Demand */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="border-b border-neutral-100 pb-4">
            <h2 className="text-sm font-extrabold text-[#0B0B0D]">Demand by Occasion</h2>
            <p className="mt-0.5 text-xs text-neutral-500">Weighted by saves and orders</p>
          </div>

          <div className="mt-7 flex h-44 items-end justify-between gap-4 px-1">
            {occasionStats.map((stat, idx) => (
              <div
                key={stat.occasion}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs font-extrabold tabular-nums text-[#0B0B0D]">
                  {stat.score}
                </span>
                <div className="flex h-32 w-full max-w-14 items-end overflow-hidden rounded-t-xl bg-[#F7F5F2]">
                  <motion.div
                    initial={{ height: '0%' }}
                    animate={{ height: `${Math.max(stat.percent, 12)}%` }}
                    transition={{ duration: 0.8, delay: 0.15 + idx * 0.09, ease: EDITORIAL_EASE }}
                    className={`w-full rounded-t-xl ${idx === 0 ? 'bg-[#FF3F6C]' : 'bg-[#0B0B0D]'}`}
                  />
                </div>
                <span className="text-[11px] font-bold text-neutral-600">{stat.occasion}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Most-Saved Outfits Leaderboard */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="border-b border-neutral-100 pb-4">
            <h2 className="text-sm font-extrabold text-[#0B0B0D]">Most-Saved Outfits</h2>
            <p className="mt-0.5 text-xs text-neutral-500">Top combinations ranked by saves</p>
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
                  <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F7F5F2] text-xs font-extrabold text-[#0B0B0D]">
                    {idx + 1}
                  </span>

                  <div className="flex shrink-0 -space-x-2">
                    {items.map((p) => (
                      <div
                        key={p.id}
                        className="h-12 w-9 overflow-hidden rounded-lg border-2 border-white bg-neutral-100 shadow-sm"
                      >
                        <ProductImage src={p.image} alt={p.name} />
                      </div>
                    ))}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#0B0B0D]">{outfit.name}</p>
                    <p className="text-xs text-neutral-500">
                      {outfit.occasion} &bull; {formatINR(outfit.discountedPrice)} bundle
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FF3F6C]/10 px-2.5 py-1 text-xs font-bold text-[#FF3F6C]">
                      <Heart className="h-3 w-3 fill-current" />
                      {outfit.saves}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() =>
                        loadOutfitIds({
                          top: outfit.topId,
                          bottom: outfit.bottomId,
                          footwearOrAccessory: outfit.footwearOrAccessoryId,
                        })
                      }
                      className="hidden rounded-lg bg-[#0B0B0D] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#FF3F6C] sm:inline-block"
                    >
                      Open
                    </motion.button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Feedback */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="border-b border-neutral-100 pb-4">
            <h2 className="text-sm font-extrabold text-[#0B0B0D]">Recent Feedback</h2>
            <p className="mt-0.5 text-xs text-neutral-500">Latest customer fit notes</p>
          </div>

          <div className="mt-2 max-h-96 divide-y divide-neutral-100 overflow-y-auto pr-1">
            {feedbackList.slice(0, 8).map((fb) => (
              <div key={fb.id} className="py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      fb.reason === 'Perfect Fit'
                        ? 'bg-[#059669]/10 text-[#059669]'
                        : fb.reason === 'Too Tight'
                          ? 'bg-[#FF3F6C]/10 text-[#FF3F6C]'
                          : 'bg-[#F7F5F2] text-[#0B0B0D]'
                    }`}
                  >
                    {fb.reason}
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    Size {fb.sizePurchased} &bull; {formatShortDate(fb.submittedAt)}
                  </span>
                </div>
                {fb.comment && (
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">{fb.comment}</p>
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
