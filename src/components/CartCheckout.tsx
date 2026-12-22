import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Minus, Plus, Trash2 } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { FeedbackReason, Order, Size } from '../types';
import { cn, formatINR, formatShortDate } from '../utils/format';
import { ProductImage } from './ProductImage';
import { AnimatedPrice } from './AnimatedPrice';

const FEEDBACK_REASONS: FeedbackReason[] = [
  'Perfect Fit',
  'Too Tight',
  'Too Loose',
  'Color Mismatch',
  "Style Didn't Match",
];

type CheckoutStep = 'bag' | 'checkout' | 'confirmation';

export function CartCheckout() {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    orders,
    submitOrderFeedback,
    setActiveTab,
    showToast,
  } = useStore();

  const [step, setStep] = useState<CheckoutStep>('bag');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [customerName, setCustomerName] = useState('Aarav Mehta');
  const [email, setEmail] = useState('aarav.mehta@example.com');
  const [address, setAddress] = useState('14 Church Street, MG Road');
  const [city, setCity] = useState('Bengaluru');
  const [pincode, setPincode] = useState('560001');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');

  const [feedbackOrderId, setFeedbackOrderId] = useState<string | null>(null);
  const [feedbackReason, setFeedbackReason] = useState<FeedbackReason>('Perfect Fit');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSize, setFeedbackSize] = useState<Size>('M');

  const subtotal = cart.reduce((sum, item) => {
    const product = PRODUCT_MAP[item.productId];
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  const totalMrp = cart.reduce((sum, item) => {
    const product = PRODUCT_MAP[item.productId];
    return sum + (product ? product.mrp * item.quantity : 0);
  }, 0);
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const discount = totalQuantity >= 2 ? Math.round(subtotal * 0.1) : 0;
  const finalTotal = subtotal - discount;

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !address.trim() || !city.trim() || !pincode.trim()) {
      showToast('Please complete all delivery details', 'warning');
      return;
    }

    const order = placeOrder({
      customerName: customerName.trim(),
      email: email.trim() || 'shopper@example.com',
      address: address.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      paymentMethod,
    });

    setConfirmedOrder(order);
    setFeedbackOrderId(order.id);
    setFeedbackSize(order.items[0]?.size ?? 'M');
    setFeedbackReason('Perfect Fit');
    setFeedbackComment('');
    setStep('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFeedbackSubmit = (e: FormEvent, orderId: string) => {
    e.preventDefault();
    submitOrderFeedback({
      orderId,
      reason: feedbackReason,
      comment: feedbackComment.trim(),
      sizePurchased: feedbackSize,
    });
    if (confirmedOrder && confirmedOrder.id === orderId) {
      setConfirmedOrder({ ...confirmedOrder, feedbackSubmitted: true });
    }
    setFeedbackComment('');
  };

  if (step === 'confirmation' && confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#0B0B0D] p-7 text-white shadow-2xl sm:p-9">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#059669]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <Check className="h-3.5 w-3.5" />
                Order Confirmed
              </p>
              <h1 className="font-display mt-3 text-3xl font-extrabold">
                Thank you, {confirmedOrder.customerName}
              </h1>
              <p className="mt-1.5 text-xs text-neutral-400">
                Order <span className="font-mono font-bold text-white">{confirmedOrder.id}</span>{' '}
                &bull; {confirmedOrder.paymentMethod} &bull; {confirmedOrder.city}
              </p>
            </div>
            <div className="tabular-nums sm:text-right">
              <p className="text-[11px] uppercase tracking-wider text-neutral-400">Total</p>
              <p className="font-display text-3xl font-extrabold text-[#FF3F6C]">
                {formatINR(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-4 border-t border-white/10 pt-4 text-xs text-neutral-300">
            <span>Express Delivery: 2–3 business days</span>
            <span className="text-emerald-400">
              Avg Fit Confidence: {confirmedOrder.avgFitConfidence}%
            </span>
          </div>
        </div>

        <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-7 shadow-sm sm:p-9">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF3F6C]">
            Fit Feedback
          </p>
          <h2 className="font-display mt-1 text-2xl font-extrabold text-[#0B0B0D]">
            How did it fit?
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Your feedback updates the Store Insights dashboard live.
          </p>

          {confirmedOrder.feedbackSubmitted ? (
            <div className="mt-5 rounded-xl bg-[#059669]/10 p-6">
              <p className="text-sm font-bold text-[#059669]">
                Feedback logged and synced to Store Insights.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('insights')}
                  className="rounded-xl bg-[#0B0B0D] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF3F6C]"
                >
                  View Insights
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('bag');
                    setActiveTab('catalog');
                  }}
                  className="rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-xs font-bold text-[#0B0B0D]"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => handleFeedbackSubmit(e, confirmedOrder.id)}
              className="mt-5 space-y-4"
            >
              <div className="flex flex-wrap gap-2">
                {FEEDBACK_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setFeedbackReason(reason)}
                    className={cn(
                      'rounded-full border px-4 py-2 text-xs font-bold transition-colors',
                      feedbackReason === reason
                        ? 'border-[#FF3F6C] bg-[#FF3F6C] text-white'
                        : 'border-neutral-200 bg-[#F7F5F2] text-[#0B0B0D] hover:border-[#0B0B0D]'
                    )}
                  >
                    {reason}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <select
                  value={feedbackSize}
                  onChange={(e) => setFeedbackSize(e.target.value as Size)}
                  aria-label="Size purchased"
                  className="rounded-xl border border-neutral-200 bg-[#F7F5F2] px-3 py-2.5 text-xs font-bold outline-none focus:border-[#0B0B0D]"
                >
                  {(['S', 'M', 'L', 'XL'] as Size[]).map((sz) => (
                    <option key={sz} value={sz}>
                      Size {sz}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Optional note about fit..."
                  className="rounded-xl border border-neutral-200 bg-[#F7F5F2] px-3.5 py-2.5 text-xs outline-none focus:border-[#0B0B0D] sm:col-span-3"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-[#FF3F6C] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#E62E59]"
              >
                Submit Feedback
              </button>
            </form>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-200 pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF3F6C]">
            {step === 'checkout' ? 'Checkout' : 'Shopping Bag'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-[#0B0B0D] sm:text-4xl">
            {step === 'checkout' ? 'Delivery & Payment' : `Your Bag (${totalQuantity})`}
          </h1>
        </div>

        {step === 'checkout' && (
          <button
            type="button"
            onClick={() => setStep('bag')}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-[#0B0B0D] hover:border-[#0B0B0D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Bag
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-neutral-200 bg-white px-6 py-24 text-center shadow-sm">
          <h2 className="font-display text-2xl font-extrabold text-[#0B0B0D]">Your bag is empty</h2>
          <p className="mt-2 text-sm text-neutral-500">
            Explore the collection or build a set to save 10%.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveTab('catalog')}
              className="rounded-full bg-[#FF3F6C] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white"
            >
              Explore Collection
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveTab('builder')}
              className="rounded-full border border-neutral-300 bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#0B0B0D]"
            >
              Outfit Builder
            </motion.button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {step === 'bag' ? (
              <div className="space-y-3.5">
                {cart.map((item) => {
                  const product = PRODUCT_MAP[item.productId];
                  if (!product) return null;
                  return (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm"
                    >
                      <div className="h-28 w-22 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                        <ProductImage src={product.image} alt={product.name} />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                              {product.brand}
                            </p>
                            <h3 className="truncate text-sm font-bold text-[#0B0B0D]">
                              {product.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.size)}
                            aria-label={`Remove ${product.name}`}
                            className="p-1 text-neutral-400 hover:text-[#FF3F6C]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="rounded bg-[#F7F5F2] px-2.5 py-0.5 font-bold text-[#0B0B0D]">
                            Size {item.size}
                          </span>
                          {item.fitConfidence ? (
                            <span className="rounded bg-[#059669]/10 px-2.5 py-0.5 font-bold text-[#059669]">
                              {item.fitConfidence}% Fit Confidence
                            </span>
                          ) : null}
                        </div>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                          <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-[#F7F5F2]">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.productId, item.size, -1)}
                              aria-label="Decrease quantity"
                              className="flex h-8 w-8 items-center justify-center text-[#0B0B0D] hover:bg-neutral-200"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-8 text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.productId, item.size, 1)}
                              aria-label="Increase quantity"
                              className="flex h-8 w-8 items-center justify-center text-[#0B0B0D] hover:bg-neutral-200"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="tabular-nums">
                            <span className="text-sm font-extrabold text-[#0B0B0D]">
                              {formatINR(product.price * item.quantity)}
                            </span>
                            <span className="ml-2 text-xs text-neutral-400 line-through">
                              {formatINR(product.mrp * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <form
                id="mock-checkout-form"
                onSubmit={handleCheckoutSubmit}
                className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-7"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="rounded-xl border border-neutral-200 bg-[#F7F5F2] px-4 py-3 text-sm outline-none focus:border-[#0B0B0D] focus:bg-white"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl border border-neutral-200 bg-[#F7F5F2] px-4 py-3 text-sm outline-none focus:border-[#0B0B0D] focus:bg-white"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Delivery Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-[#F7F5F2] px-4 py-3 text-sm outline-none focus:border-[#0B0B0D] focus:bg-white"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="rounded-xl border border-neutral-200 bg-[#F7F5F2] px-4 py-3 text-sm outline-none focus:border-[#0B0B0D] focus:bg-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="rounded-xl border border-neutral-200 bg-[#F7F5F2] px-4 py-3 text-sm outline-none focus:border-[#0B0B0D] focus:bg-white"
                  />
                </div>

                <div>
                  <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D]">
                    Payment Method
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['UPI', 'Card', 'COD'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={cn(
                          'rounded-xl border-2 py-3 text-xs font-bold transition-colors',
                          paymentMethod === method
                            ? 'border-[#0B0B0D] bg-[#0B0B0D] text-white'
                            : 'border-neutral-200 bg-white text-[#0B0B0D] hover:border-[#0B0B0D]'
                        )}
                      >
                        {method === 'COD' ? 'Cash on Delivery' : method}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-2xl bg-[#0B0B0D] p-6 text-white shadow-xl">
              <h2 className="border-b border-white/10 pb-3 text-xs font-extrabold uppercase tracking-wider text-neutral-300">
                Order Summary
              </h2>

              <div className="mt-4 space-y-2.5 text-sm tabular-nums">
                <div className="flex justify-between text-neutral-400">
                  <span>MRP Total</span>
                  <span className="line-through">{formatINR(totalMrp)}</span>
                </div>
                <div className="flex justify-between text-neutral-200">
                  <span>Subtotal</span>
                  <AnimatedPrice value={subtotal} />
                </div>
                <div className="flex justify-between font-bold text-emerald-400">
                  <span>Bundle Discount (10%)</span>
                  <AnimatedPrice value={discount} prefix="−" />
                </div>
                <div className="flex justify-between text-neutral-300">
                  <span>Shipping</span>
                  <span className="font-bold text-emerald-400">Free</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                    Total
                  </span>
                  <AnimatedPrice
                    value={finalTotal}
                    className="font-display text-2xl font-extrabold text-white"
                  />
                </div>
              </div>

              {step === 'bag' ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setStep('checkout')}
                  className="mt-6 w-full rounded-xl bg-[#FF3F6C] py-3.5 text-xs font-extrabold uppercase tracking-[0.1em] text-white shadow-lg shadow-[#FF3F6C]/25 hover:bg-[#E62E59]"
                >
                  Continue to Checkout
                </motion.button>
              ) : (
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  form="mock-checkout-form"
                  className="mt-6 w-full rounded-xl bg-[#FF3F6C] py-3.5 text-xs font-extrabold uppercase tracking-[0.1em] text-white shadow-lg shadow-[#FF3F6C]/25 hover:bg-[#E62E59]"
                >
                  Place Order &bull; {formatINR(finalTotal)}
                </motion.button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Recent Orders */}
      <section className="mt-16 border-t border-neutral-200 pt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-extrabold text-[#0B0B0D]">Recent Orders</h2>
          <button
            type="button"
            onClick={() => setActiveTab('insights')}
            className="text-xs font-bold text-[#FF3F6C] hover:underline"
          >
            View Insights &rarr;
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {orders.slice(0, 6).map((order) => (
            <div key={order.id} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-bold text-[#0B0B0D]">{order.id}</p>
                  <p className="text-[11px] text-neutral-500">
                    {order.customerName} &bull; {order.city} &bull;{' '}
                    {formatShortDate(order.createdAt)}
                  </p>
                </div>
                <span className="text-sm font-extrabold tabular-nums text-[#0B0B0D]">
                  {formatINR(order.total)}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3">
                <span className="text-[11px] text-neutral-500">
                  {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s) &bull;{' '}
                  {order.avgFitConfidence}% fit confidence
                </span>
                {order.feedbackSubmitted ? (
                  <span className="rounded-full bg-[#059669]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#059669]">
                    Feedback Logged
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackOrderId(order.id === feedbackOrderId ? null : order.id);
                      setFeedbackSize(order.items[0]?.size ?? 'M');
                    }}
                    className="rounded-full bg-[#FF3F6C] px-3 py-1 text-[10px] font-bold text-white hover:bg-[#E62E59]"
                  >
                    {feedbackOrderId === order.id ? 'Close' : 'Rate Fit'}
                  </button>
                )}
              </div>

              {!order.feedbackSubmitted && feedbackOrderId === order.id && (
                <form
                  onSubmit={(e) => handleFeedbackSubmit(e, order.id)}
                  className="mt-3 space-y-2.5 rounded-xl bg-[#F7F5F2] p-3"
                >
                  <div className="flex flex-wrap gap-1.5">
                    {FEEDBACK_REASONS.map((reason) => (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setFeedbackReason(reason)}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[10px] font-bold',
                          feedbackReason === reason
                            ? 'bg-[#0B0B0D] text-white'
                            : 'bg-white text-[#0B0B0D]'
                        )}
                      >
                        {reason}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder="Optional note..."
                      className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-[11px] outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#FF3F6C] px-3 py-1.5 text-[11px] font-bold text-white"
                    >
                      Save
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
