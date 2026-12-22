import { useMemo } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bookmark,
  CheckCircle2,
  Heart,
  Layers,
  MessageSquareText,
  Package,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { FeedbackReason, Occasion, Product } from '../types';
import { cn, formatINR, formatShortDate } from '../utils/format';
import { ProductImage } from './ProductImage';

const REASON_META: Record<FeedbackReason, { color: string; bar: string; bg: string; text: string }> = {
  'Perfect Fit': {
    color: '#10b981',
    bar: 'bg-emerald-500',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
  },
  'Too Tight': {
    color: '#ff3f6c',
    bar: 'bg-[#FF3F6C]',
    bg: 'bg-[#FFF4F6]',
    text: 'text-[#FF3F6C]',
  },
  'Too Loose': {
    color: '#f59e0b',
    bar: 'bg-amber-500',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
  },
  'Color Mismatch': {
    color: '#6366f1',
    bar: 'bg-indigo-500',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
  },
  "Style Didn't Match": {
    color: '#64748b',
    bar: 'bg-slate-500',
    bg: 'bg-slate-100',
    text: 'text-slate-700',
  },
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

  // SVG Donut chart segments
  const donutSegments = useMemo(() => {
    const total = Math.max(1, feedbackList.length);
    const circumference = 2 * Math.PI * 56;
    let accumulated = 0;

    return reasonCounts
      .filter((r) => r.count > 0)
      .map((item) => {
        const fraction = item.count / total;
        const dash = fraction * circumference;
        const offset = -accumulated;
        accumulated += dash;
        return {
          ...item,
          dashArray: `${dash} ${circumference - dash}`,
          dashOffset: offset,
          color: REASON_META[item.reason].color,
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
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3F6C]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF3F6C]">
            <BarChart3 className="h-3.5 w-3.5" />
            Live Merchandising Analytics
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#282C3F] sm:text-3xl">
            Store Insights Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#535766]">
            Updates live as shoppers save outfits, place orders, and submit post-order fit feedback.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          Live Sync Active · {feedbackList.length} Feedback Entries
        </span>
      </div>

      {/* KPI Row */}
      <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Total Orders',
            value: String(metrics.totalOrders),
            sub: `${formatINR(metrics.totalRevenue)} GMV`,
            icon: Package,
            accent: 'bg-[#FFF4F6] text-[#FF3F6C]',
          },
          {
            label: 'Avg Fit Confidence',
            value: `${metrics.avgConfidence}%`,
            sub: 'Across all orders',
            icon: ShieldCheck,
            accent: 'bg-emerald-50 text-emerald-600',
          },
          {
            label: 'Saved Outfits',
            value: String(savedOutfits.length),
            sub: `${savedOutfits.reduce((s, o) => s + o.saves, 0)} total hearts`,
            icon: Bookmark,
            accent: 'bg-indigo-50 text-indigo-600',
          },
          {
            label: 'Perfect Fit Rate',
            value: `${metrics.perfectFitRate}%`,
            sub: 'From live fit loop',
            icon: TrendingUp,
            accent: 'bg-amber-50 text-amber-600',
          },
        ].map(({ label, value, sub, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-2xl border border-[#EAEAEC] bg-white p-5 shadow-sm transition hover:border-[#FFD1DC]"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[#7E818C]">{label}</p>
              <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl', accent)}>
                <Icon className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#282C3F]">{value}</p>
            <p className="mt-1 text-xs font-semibold text-[#535766]">{sub}</p>
          </div>
        ))}
      </section>

      {/* Main Analytics Row */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Top Sizing / Return Issues with SVG Donut */}
        <section className="rounded-2xl border border-[#EAEAEC] bg-white p-5 shadow-sm sm:p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#282C3F]">
                <AlertTriangle className="h-4 w-4 text-[#FF3F6C]" />
                Top Sizing &amp; Return Issues
              </h2>
              <p className="mt-0.5 text-xs text-[#7E818C]">
                Direct feed from post-order Fit Feedback submissions ({feedbackList.length} total)
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
            {/* Responsive SVG Donut */}
            <div className="relative h-44 w-44 shrink-0">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r="56"
                  fill="none"
                  stroke="#F5F5F6"
                  strokeWidth="18"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.reason}
                    cx="70"
                    cy="70"
                    r="56"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap="butt"
                    className="transition-all duration-500"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold text-[#282C3F]">
                  {feedbackList.length}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7E818C]">
                  Responses
                </span>
              </div>
            </div>

            {/* Horizontal Bars */}
            <div className="w-full flex-1 space-y-3">
              {reasonCounts.map((item) => {
                const meta = REASON_META[item.reason];
                return (
                  <div key={item.reason}>
                    <div className="mb-1 flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-2 text-[#282C3F]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: meta.color }}
                        />
                        {item.reason}
                      </span>
                      <span className="text-[#535766]">
                        {item.count} ({item.percent}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F5F5F6]">
                      <div
                        className={cn('h-full rounded-full transition-all duration-500', meta.bar)}
                        style={{ width: `${Math.max(item.percent, item.count > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Occasion Demand Chart */}
        <section className="rounded-2xl border border-[#EAEAEC] bg-white p-5 shadow-sm sm:p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#282C3F]">
            <Layers className="h-4 w-4 text-[#FF3F6C]" />
            Engagement by Occasion
          </h2>
          <p className="mt-0.5 text-xs text-[#7E818C]">
            Combined weighted index of outfit saves &amp; orders
          </p>

          <div className="mt-6 flex h-48 items-end justify-between gap-4 px-2">
            {occasionStats.map((stat, idx) => (
              <div key={stat.occasion} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-extrabold text-[#282C3F]">{stat.score}</span>
                <div className="relative flex h-36 w-full max-w-16 items-end overflow-hidden rounded-t-xl bg-[#F5F5F6]">
                  <div
                    className={cn(
                      'w-full rounded-t-xl transition-all duration-500',
                      idx === 0
                        ? 'bg-gradient-to-t from-[#FF3F6C] to-[#FF7A9A]'
                        : idx === 1
                          ? 'bg-gradient-to-t from-[#282C3F] to-[#535766]'
                          : idx === 2
                            ? 'bg-gradient-to-t from-amber-500 to-amber-300'
                            : 'bg-gradient-to-t from-emerald-500 to-teal-300'
                    )}
                    style={{ height: `${Math.max(stat.percent, 12)}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#535766]">{stat.occasion}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Leaderboard + Live Feedback Feed */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Most-Saved Outfits Leaderboard */}
        <section className="rounded-2xl border border-[#EAEAEC] bg-white p-5 shadow-sm sm:p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#282C3F]">
            <Heart className="h-4 w-4 fill-[#FF3F6C] text-[#FF3F6C]" />
            Most-Saved Outfits Leaderboard
          </h2>
          <p className="mt-0.5 text-xs text-[#7E818C]">
            Top community lookbook combinations ranked by saves
          </p>

          <div className="mt-4 space-y-3">
            {leaderboard.map((outfit, index) => {
              const items = [
                outfit.topId ? PRODUCT_MAP[outfit.topId] : null,
                outfit.bottomId ? PRODUCT_MAP[outfit.bottomId] : null,
                outfit.footwearOrAccessoryId ? PRODUCT_MAP[outfit.footwearOrAccessoryId] : null,
              ].filter((p): p is Product => Boolean(p));

              return (
                <div
                  key={outfit.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-[#F0F0F2] bg-[#FAFAFB] p-3 transition hover:border-[#FFD1DC] hover:bg-white"
                >
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold',
                      index === 0
                        ? 'bg-amber-400 text-[#282C3F]'
                        : index === 1
                          ? 'bg-slate-300 text-[#282C3F]'
                          : index === 2
                            ? 'bg-orange-300 text-[#282C3F]'
                            : 'bg-[#EAEAEC] text-[#535766]'
                    )}
                  >
                    #{index + 1}
                  </div>

                  <div className="flex shrink-0 -space-x-2">
                    {items.map((p) => (
                      <div
                        key={p.id}
                        className="h-11 w-9 overflow-hidden rounded-lg border-2 border-white bg-[#F5F5F6] shadow-sm"
                      >
                        <ProductImage src={p.image} alt={p.name} />
                      </div>
                    ))}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-[#282C3F]">{outfit.name}</p>
                    <p className="text-[11px] font-medium text-[#7E818C]">
                      {outfit.occasion} · {formatINR(outfit.discountedPrice)} bundle
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4F6] px-2.5 py-1 text-xs font-bold text-[#FF3F6C]">
                      <Heart className="h-3 w-3 fill-current" />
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
                      className="hidden rounded-lg bg-[#282C3F] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#FF3F6C] sm:inline-block"
                    >
                      Load Look
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Feedback Stream */}
        <section className="rounded-2xl border border-[#EAEAEC] bg-white p-5 shadow-sm sm:p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#282C3F]">
            <MessageSquareText className="h-4 w-4 text-[#FF3F6C]" />
            Recent Fit Feedback
          </h2>
          <p className="mt-0.5 text-xs text-[#7E818C]">
            Latest entries captured from post-order surveys
          </p>

          <div className="mt-4 max-h-96 space-y-2.5 overflow-y-auto pr-1">
            {feedbackList.slice(0, 8).map((fb) => {
              const meta = REASON_META[fb.reason];
              return (
                <div
                  key={fb.id}
                  className="rounded-xl border border-[#F0F0F2] bg-[#FAFAFB] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                        meta.bg,
                        meta.text
                      )}
                    >
                      {fb.reason === 'Perfect Fit' && <CheckCircle2 className="h-3 w-3" />}
                      {fb.reason}
                    </span>
                    <span className="text-[10px] font-semibold text-[#7E818C]">
                      Size {fb.sizePurchased} · {formatShortDate(fb.submittedAt)}
                    </span>
                  </div>
                  {fb.comment && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#535766]">
                      &ldquo;{fb.comment}&rdquo;
                    </p>
                  )}
                  <p className="mt-1 font-mono text-[10px] text-[#94969F]">Order {fb.orderId}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
