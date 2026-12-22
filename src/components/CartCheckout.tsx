import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Minus, Plus, Trash2 } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { FeedbackReason, Order, Size } from '../types';
import { cn, formatINR, formatShortDate } from '../utils/format';
import { ProductImage } from './ProductImage';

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

  // Checkout form state
  const [customerName, setCustomerName] = useState('Aarav Mehta');
  const [email, setEmail] = useState('aarav.mehta@example.com');
  const [address, setAddress] = useState('14 Church Street, MG Road');
  const [city, setCity] = useState('Bengaluru');
  const [pincode, setPincode] = useState('560001');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');

  // Feedback form state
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
      showToast('Please fill in all delivery details', 'warning');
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
      <div className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                Order Confirmed
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-neutral-900">
                Thank you, {confirmedOrder.customerName}
              </h1>
              <p className="mt-1 text-xs text-neutral-600">
                Order <span className="font-mono font-semibold text-neutral-900">{confirmedOrder.id}</span> ·{' '}
                {confirmedOrder.paymentMethod} · Delivering to {confirmedOrder.city}
              </p>
            </div>
            <div className="tabular-nums sm:text-right">
              <p className="text-[11px] uppercase tracking-[0.08em] text-neutral-500">Total</p>
              <p className="text-xl font-semibold text-neutral-900">
                {formatINR(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-5 border-t border-neutral-200 pt-4 text-xs text-neutral-600">
            <span>Estimated delivery: 2–3 business days</span>
            <span>Average fit confidence: {confirmedOrder.avgFitConfidence}%</span>
          </div>
        </div>

        {/* Post-Order Fit Feedback */}
        <section className="mt-6 border border-neutral-200 bg-white p-6 sm:p-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">
            Fit Feedback
          </p>
          <h2 className="mt-1 text-lg font-semibold text-neutral-900">How did it fit?</h2>
          <p className="mt-1 text-xs text-neutral-600">
            Your feedback updates the Store Insights dashboard immediately.
          </p>

          {confirmedOrder.feedbackSubmitted ? (
            <div className="mt-5 border border-neutral-200 bg-neutral-50 p-6">
              <p className="text-sm font-medium text-neutral-900">
                Feedback recorded. Thank you for sharing.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('insights')}
                  className="bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#FF3F6C]"
                >
                  View Store Insights
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('bag');
                    setActiveTab('catalog');
                  }}
                  className="border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-900 hover:border-neutral-900"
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
              <div>
                <p className="mb-2 text-xs font-medium text-neutral-800">Select a reason</p>
                <div className="flex flex-wrap gap-2">
                  {FEEDBACK_REASONS.map((reason) => {
                    const selected = feedbackReason === reason;
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setFeedbackReason(reason)}
                        className={cn(
                          'border px-3.5 py-2 text-xs font-medium transition-colors',
                          selected
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-900'
                        )}
                      >
                        {reason}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-800">Size</label>
                  <select
                    value={feedbackSize}
                    onChange={(e) => setFeedbackSize(e.target.value as Size)}
                    aria-label="Size purchased"
                    className="w-full border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-neutral-900"
                  >
                    {(['S', 'M', 'L', 'XL'] as Size[]).map((sz) => (
                      <option key={sz} value={sz}>
                        Size {sz}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-medium text-neutral-800">
                    Note (optional)
                  </label>
                  <input
                    type="text"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Share a brief note about sizing or fabric..."
                    className="w-full border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="submit"
                  className="bg-[#FF3F6C] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#E0325D]"
                >
                  Submit Feedback
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('bag');
                    setActiveTab('catalog');
                  }}
                  className="border border-neutral-200 px-4 py-2.5 text-xs font-medium text-neutral-700 hover:border-neutral-900"
                >
                  Skip
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-200 pb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-500">
            {step === 'checkout' ? 'Checkout' : 'Shopping Bag'}
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-neutral-900 sm:text-3xl">
            {step === 'checkout'
              ? 'Delivery & Payment'
              : `Your Bag (${totalQuantity})`}
          </h1>
        </div>

        {step === 'checkout' && (
          <button
            type="button"
            onClick={() => setStep('bag')}
            className="inline-flex items-center gap-1.5 border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-800 hover:border-neutral-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Bag
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="mt-8 border border-dashed border-neutral-300 bg-neutral-50 px-6 py-20 text-center">
          <p className="text-base font-medium text-neutral-900">Your bag is empty</p>
          <p className="mt-1 text-sm text-neutral-500">
            Explore the catalog or build an outfit to save 10% on 2 or more items.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="bg-neutral-900 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#FF3F6C]"
            >
              Browse Catalog
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              className="border border-neutral-300 bg-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-neutral-900 hover:border-neutral-900"
            >
              Outfit Builder
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {step === 'bag' ? (
              <div className="divide-y divide-neutral-200 border border-neutral-200 bg-white">
                {cart.map((item) => {
                  const product = PRODUCT_MAP[item.productId];
                  if (!product) return null;
                  return (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="flex gap-4 p-4 sm:p-5"
                    >
                      <div className="h-28 w-22 shrink-0 overflow-hidden bg-neutral-100">
                        <ProductImage src={product.image} alt={product.name} />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-neutral-500">
                              {product.brand}
                            </p>
                            <h3 className="truncate text-sm font-medium text-neutral-900">
                              {product.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.size)}
                            aria-label={`Remove ${product.name}`}
                            className="p-1 text-neutral-400 transition-colors hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="mt-1.5 text-xs text-neutral-500">
                          Size {item.size} · {product.occasion}
                          {item.fitConfidence ? ` · ${item.fitConfidence}% fit confidence` : ''}
                        </p>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                          <div className="inline-flex items-center border border-neutral-200">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.productId, item.size, -1)}
                              aria-label="Decrease quantity"
                              className="flex h-8 w-8 items-center justify-center text-neutral-700 hover:bg-neutral-50"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-8 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.productId, item.size, 1)}
                              aria-label="Increase quantity"
                              className="flex h-8 w-8 items-center justify-center text-neutral-700 hover:bg-neutral-50"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="tabular-nums">
                            <span className="text-sm font-semibold text-neutral-900">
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
                className="space-y-5 border border-neutral-200 bg-white p-6"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-neutral-800">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-neutral-800">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-800">
                    Address
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-neutral-800">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-neutral-800">
                      Pincode
                    </label>
                    <input
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-neutral-800">Payment Method</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['UPI', 'Card', 'COD'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={cn(
                          'border py-2.5 text-xs font-medium transition-colors',
                          paymentMethod === method
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-900'
                        )}
                      >
                        {method === 'COD' ? 'Cash on Delivery' : method}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="border-t border-neutral-100 pt-3 text-xs text-neutral-500">
                  Demo checkout — no real payment is processed.
                </p>
              </form>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-20 border border-neutral-200 bg-neutral-50 p-6">
              <h2 className="border-b border-neutral-200 pb-3 text-xs font-semibold uppercase tracking-[0.1em] text-neutral-900">
                Order Summary
              </h2>

              <div className="mt-4 space-y-2.5 text-sm tabular-nums">
                <div className="flex justify-between text-neutral-500">
                  <span>MRP Total</span>
                  <span className="line-through">{formatINR(totalMrp)}</span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Bundle Discount (10%){totalQuantity < 2 && ' · add 1 more'}</span>
                  <span>−{formatINR(discount)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-neutral-200 pt-3">
                  <span className="font-semibold text-neutral-900">Total</span>
                  <span className="text-lg font-semibold text-neutral-900">
                    {formatINR(finalTotal)}
                  </span>
                </div>
              </div>

              {step === 'bag' ? (
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-6 w-full bg-[#FF3F6C] py-3 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#E0325D]"
                >
                  Continue to Checkout
                </button>
              ) : (
                <button
                  type="submit"
                  form="mock-checkout-form"
                  className="mt-6 w-full bg-[#FF3F6C] py-3 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#E0325D]"
                >
                  Place Order · {formatINR(finalTotal)}
                </button>
              )}

              <p className="mt-3 text-center text-[11px] text-neutral-500">
                Free 14-day size exchanges
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Recent Orders & Fit Feedback */}
      <section className="mt-14 border-t border-neutral-200 pt-8">
        <div className="flex items-baseline justify-between">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">Recent Orders</h2>
            <p className="text-xs text-neutral-500">
              Submit fit feedback on any order to update Store Insights.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('insights')}
            className="text-xs font-medium text-neutral-900 underline underline-offset-4 hover:text-[#FF3F6C]"
          >
            View Insights
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {orders.slice(0, 6).map((order) => (
            <div key={order.id} className="border border-neutral-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold text-neutral-900">{order.id}</p>
                  <p className="text-[11px] text-neutral-500">
                    {order.customerName} · {order.city} · {formatShortDate(order.createdAt)}
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums text-neutral-900">
                  {formatINR(order.total)}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3">
                <span className="text-[11px] text-neutral-500">
                  {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s) ·{' '}
                  {order.avgFitConfidence}% fit confidence
                </span>
                {order.feedbackSubmitted ? (
                  <span className="text-[11px] font-medium text-emerald-700">Feedback logged</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackOrderId(order.id === feedbackOrderId ? null : order.id);
                      setFeedbackSize(order.items[0]?.size ?? 'M');
                    }}
                    className="border border-neutral-900 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-neutral-900 transition-colors hover:bg-neutral-900 hover:text-white"
                  >
                    {feedbackOrderId === order.id ? 'Close' : 'Rate Fit'}
                  </button>
                )}
              </div>

              {!order.feedbackSubmitted && feedbackOrderId === order.id && (
                <form
                  onSubmit={(e) => handleFeedbackSubmit(e, order.id)}
                  className="mt-3 space-y-2.5 border border-neutral-200 bg-neutral-50 p-3"
                >
                  <div className="flex flex-wrap gap-1.5">
                    {FEEDBACK_REASONS.map((reason) => (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setFeedbackReason(reason)}
                        className={cn(
                          'border px-2.5 py-1 text-[10px] font-medium transition-colors',
                          feedbackReason === reason
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700'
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
                      className="min-w-0 flex-1 border border-neutral-200 bg-white px-2.5 py-1.5 text-[11px] outline-none focus:border-neutral-900"
                    />
                    <button
                      type="submit"
                      className="bg-neutral-900 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#FF3F6C]"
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
