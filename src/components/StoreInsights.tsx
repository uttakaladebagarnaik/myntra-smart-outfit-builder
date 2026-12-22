import { useMemo } from 'react';
import { Heart } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { FeedbackReason, Occasion, Product } from '../types';
import { formatINR, formatShortDate } from '../utils/format';
import { ProductImage } from './ProductImage';

const REASON_COLOR: Record<FeedbackReason, { stroke: string; bar: string }> = {
  'Perfect Fit': { stroke: '#1c1c1e', bar: 'bg-neutral-900' },
  'Too Tight': { stroke: '#ff3f6c', bar: 'bg-[#FF3F6C]' },
  'Too Loose': { stroke: '#737373', bar: 'bg-neutral-500' },
  'Color Mismatch': { stroke: '#a3a3a3', bar: 'bg-neutral-400' },
  "Style Didn't Match": { stroke: '#d4d4d4', bar: 'bg-neutral-300' },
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

  const donutSegments = useMemo(() => {
    const total = Math.max(1, feedbackList.length);
    const circumference = 2 * Math.PI * 56;
    let accumulated = 0;

    return reasonCounts
      .filter((r) => r.count > 0)
      .map((item) => {
        const dash = (item.count / total) * circumference;
        const offset = -accumulated;
        accumulated += dash;
        return {
          ...item,
          dashArray: `${dash} ${circumference - dash}`,
          dashOffset: offset,
          color: REASON_COLOR[item.reason].stroke,
        };
      });
  }, [reasonCounts, feedbackList.length]);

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
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-2 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-500">
            Analytics
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-neutral-900 sm:text-3xl">
            Store Insights
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Overview of orders, outfit saves, and post-order sizing feedback.
          </p>
        </div>
        <p className="text-xs text-neutral-500">
          Updated live · {feedbackList.length} feedback entries
        </p>
      </div>

      {/* KPI Grid */}
      <section className="mt-8 grid grid-cols-2 border border-neutral-200 bg-white lg:grid-cols-4">
        {[
          {
            label: 'Total Orders',
            value: String(metrics.totalOrders),
            sub: `${formatINR(metrics.totalRevenue)} total value`,
          },
          {
            label: 'Avg Fit Confidence',
            value: `${metrics.avgConfidence}%`,
            sub: 'Across placed orders',
          },
          {
            label: 'Saved Outfits',
            value: String(savedOutfits.length),
            sub: `${savedOutfits.reduce((s, o) => s + o.saves, 0)} saves combined`,
          },
          {
            label: 'Perfect Fit Rate',
            value: `${metrics.perfectFitRate}%`,
            sub: 'From customer feedback',
          },
        ].map(({ label, value, sub }, idx) => (
          <div
            key={label}
            className={`p-6 ${idx < 3 ? 'border-b border-neutral-200 lg:border-b-0 lg:border-r' : ''}`}
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-neutral-500">
              {label}
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-neutral-900">
              {value}
            </p>
            <p className="mt-1 text-xs text-neutral-500">{sub}</p>
          </div>
        ))}
      </section>

      {/* Charts */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="border border-neutral-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-sm font-semibold text-neutral-900">Sizing &amp; Return Feedback</h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Breakdown of reported fit and return reasons
          </p>

          <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row">
            <div className="relative h-40 w-40 shrink-0">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r="56"
                  fill="none"
                  stroke="#f5f5f5"
                  strokeWidth="14"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.reason}
                    cx="70"
                    cy="70"
                    r="56"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="14"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-semibold tabular-nums text-neutral-900">
                  {feedbackList.length}
                </span>
                <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                  Total
                </span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-3.5">
              {reasonCounts.map((item) => (
                <div key={item.reason}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-neutral-800">{item.reason}</span>
                    <span className="tabular-nums text-neutral-500">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden bg-neutral-100">
                    <div
                      className={`h-full transition-all duration-300 ${REASON_COLOR[item.reason].bar}`}
                      style={{ width: `${Math.max(item.percent, item.count > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border border-neutral-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-sm font-semibold text-neutral-900">Occasion Interest</h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Weighted by outfit saves and order volume
          </p>

          <div className="mt-6 flex h-44 items-end justify-between gap-4 px-2">
            {occasionStats.map((stat, idx) => (
              <div key={stat.occasion} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-medium tabular-nums text-neutral-700">
                  {stat.score}
                </span>
                <div className="flex h-32 w-full max-w-12 items-end bg-neutral-100">
                  <div
                    className={`w-full transition-all duration-300 ${
                      idx === 0 ? 'bg-[#FF3F6C]' : 'bg-neutral-900'
                    }`}
                    style={{ height: `${Math.max(stat.percent, 10)}%` }}
                  />
                </div>
                <span className="text-xs text-neutral-600">{stat.occasion}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Leaderboard + Feedback Feed */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="border border-neutral-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-sm font-semibold text-neutral-900">Most-Saved Outfits</h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Top combinations by customer save count
          </p>

          <div className="mt-4 divide-y divide-neutral-200">
            {leaderboard.map((outfit, index) => {
              const items = [
                outfit.topId ? PRODUCT_MAP[outfit.topId] : null,
                outfit.bottomId ? PRODUCT_MAP[outfit.bottomId] : null,
                outfit.footwearOrAccessoryId ? PRODUCT_MAP[outfit.footwearOrAccessoryId] : null,
              ].filter((p): p is Product => Boolean(p));

              return (
                <div key={outfit.id} className="flex items-center gap-3.5 py-3.5 first:pt-1">
                  <span className="w-6 shrink-0 text-xs font-medium tabular-nums text-neutral-400">
                    0{index + 1}
                  </span>

                  <div className="flex shrink-0 gap-1">
                    {items.map((p) => (
                      <div key={p.id} className="h-12 w-9 overflow-hidden bg-neutral-100">
                        <ProductImage src={p.image} alt={p.name} />
                      </div>
                    ))}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral-900">{outfit.name}</p>
                    <p className="text-xs text-neutral-500">
                      {outfit.occasion} · {formatINR(outfit.discountedPrice)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-neutral-700">
                      <Heart className="h-3.5 w-3.5" />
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
                      className="hidden border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-900 sm:inline-block"
                    >
                      Open
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="border border-neutral-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-sm font-semibold text-neutral-900">Recent Feedback</h2>
          <p className="mt-0.5 text-xs text-neutral-500">Latest notes from post-order surveys</p>

          <div className="mt-4 max-h-96 divide-y divide-neutral-200 overflow-y-auto pr-1">
            {feedbackList.slice(0, 8).map((fb) => (
              <div key={fb.id} className="py-3 first:pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-medium ${
                      fb.reason === 'Perfect Fit' ? 'text-neutral-900' : 'text-[#FF3F6C]'
                    }`}
                  >
                    {fb.reason}
                  </span>
                  <span className="text-[11px] text-neutral-400">
                    Size {fb.sizePurchased} · {formatShortDate(fb.submittedAt)}
                  </span>
                </div>
                {fb.comment && (
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600">{fb.comment}</p>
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
