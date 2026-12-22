import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { FeedbackReason, Order, Size } from '../types';
import { cn, formatINR, formatShortDate } from '../utils/format';
import { fireLuxeConfetti } from '../utils/confetti';
import { ProductImage } from './ProductImage';
import { OdometerPrice } from './motion/MotionPrimitives';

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
      showToast('Please complete all delivery fields', 'warning');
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
    fireLuxeConfetti('order');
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

  // Confirmation View
  if (step === 'confirmation' && confirmedOrder) {
    return (
      <div className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-[#FFF4F6] p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/25">
                <PackageCheck className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Order Confirmed
                </p>
                <h1 className="text-2xl font-extrabold text-[#282C3F]">
                  Thank you, {confirmedOrder.customerName}!
                </h1>
                <p className="text-xs font-medium text-[#535766]">
                  Order ID: <span className="font-mono font-bold text-[#282C3F]">{confirmedOrder.id}</span> ·{' '}
                  {confirmedOrder.paymentMethod} · Delivering to {confirmedOrder.city}
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-white px-4 py-2.5 text-right shadow-sm ring-1 ring-emerald-100">
              <p className="text-[10px] font-bold uppercase text-[#7E818C]">Total Paid</p>
              <p className="text-xl font-extrabold text-[#282C3F]">
                {formatINR(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5 border-t border-emerald-100 pt-4 text-xs text-[#535766]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-semibold shadow-sm">
              <Truck className="h-3.5 w-3.5 text-[#FF3F6C]" />
              Estimated delivery in 2–3 days
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-semibold shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Avg Fit Confidence: {confirmedOrder.avgFitConfidence}%
            </span>
          </div>
        </div>

        {/* Post-Order Fit Feedback Loop */}
        <section className="mt-6 rounded-3xl border border-[#EAEAEC] bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3F6C]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FF3F6C]">
                <Sparkles className="h-3 w-3" />
                Closed-Loop Fit Feedback
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-[#282C3F]">
                How did your order fit?
              </h2>
              <p className="mt-0.5 text-xs text-[#535766]">
                Simulate post-delivery feedback — your response feeds directly into the{' '}
                <strong>Store Insights Dashboard</strong> in real time.
              </p>
            </div>
          </div>

          {confirmedOrder.feedbackSubmitted ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl bg-emerald-50 p-6 text-center ring-1 ring-emerald-200">
              <CheckCircle2 className="h-9 w-9 text-emerald-500" />
              <h3 className="mt-2 text-base font-extrabold text-[#282C3F]">
                Feedback recorded &amp; synced to Store Insights!
              </h3>
              <p className="mt-1 text-xs text-[#535766]">
                Thank you for helping improve size predictions for future shoppers.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('insights')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3F6C] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#E62E59]"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  View Live Store Insights
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('bag');
                    setActiveTab('catalog');
                  }}
                  className="rounded-full border border-[#EAEAEC] bg-white px-5 py-2 text-xs font-bold text-[#282C3F] transition hover:border-[#282C3F]"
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
                <p className="mb-2 text-xs font-bold text-[#282C3F]">
                  Select Fit / Return Reason:
                </p>
                <div className="flex flex-wrap gap-2">
                  {FEEDBACK_REASONS.map((reason) => {
                    const selected = feedbackReason === reason;
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setFeedbackReason(reason)}
                        className={cn(
                          'rounded-full px-4 py-2 text-xs font-bold transition',
                          selected
                            ? reason === 'Perfect Fit'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'bg-[#FF3F6C] text-white shadow-sm'
                            : 'border border-[#EAEAEC] bg-[#F5F5F6] text-[#535766] hover:border-[#282C3F] hover:bg-white'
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
                  <label className="mb-1 block text-xs font-bold text-[#282C3F]">
                    Size Purchased
                  </label>
                  <select
                    value={feedbackSize}
                    onChange={(e) => setFeedbackSize(e.target.value as Size)}
                    aria-label="Size purchased"
                    className="w-full rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3 py-2 text-xs font-bold text-[#282C3F] outline-none focus:border-[#FF3F6C] focus:bg-white"
                  >
                    {(['S', 'M', 'L', 'XL'] as Size[]).map((sz) => (
                      <option key={sz} value={sz}>
                        Size {sz}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-bold text-[#282C3F]">
                    Optional Fit Note
                  </label>
                  <input
                    type="text"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="e.g., Shoulder fit was spot-on, sleeves comfortable..."
                    className="w-full rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3.5 py-2 text-xs font-medium text-[#282C3F] outline-none focus:border-[#FF3F6C] focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF3F6C] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#E62E59]"
                >
                  Submit Feedback to Store Insights
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('bag');
                    setActiveTab('catalog');
                  }}
                  className="rounded-xl border border-[#EAEAEC] bg-white px-4 py-2.5 text-xs font-bold text-[#535766] hover:border-[#282C3F]"
                >
                  Skip for Now
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3F6C]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF3F6C]">
            <ShoppingBag className="h-3.5 w-3.5" />
            {step === 'checkout' ? 'Secure Mock Checkout' : 'Shopping Bag'}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#282C3F] sm:text-3xl">
            {step === 'checkout'
              ? 'Delivery & Payment Details'
              : `Your Bag (${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'})`}
          </h1>
        </div>

        {step === 'checkout' && (
          <button
            type="button"
            onClick={() => setStep('bag')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEC] bg-white px-4 py-2 text-xs font-bold text-[#282C3F] hover:border-[#FF3F6C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Bag
          </button>
        )}
      </div>

      {/* Empty Cart */}
      {cart.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-[#D4D5D9] bg-[#F5F5F6]/60 px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-11 w-11 text-[#94969F]" />
          <h2 className="mt-3 text-lg font-extrabold text-[#282C3F]">Your shopping bag is empty</h2>
          <p className="mt-1 text-sm text-[#535766]">
            Explore curated styles or build a 3-piece outfit bundle to unlock 10% off.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="rounded-full bg-[#FF3F6C] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#E62E59]"
            >
              Browse Catalog
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              className="rounded-full border border-[#EAEAEC] bg-white px-5 py-2.5 text-sm font-bold text-[#282C3F] hover:border-[#FF3F6C]"
            >
              Open Outfit Builder
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Bag Items OR Checkout Form */}
          <div className="lg:col-span-8">
            {step === 'bag' ? (
              <div className="space-y-3.5">
                {cart.map((item) => {
                  const product = PRODUCT_MAP[item.productId];
                  if (!product) return null;
                  return (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="flex gap-4 rounded-2xl border border-[#EAEAEC] bg-white p-3.5 shadow-sm sm:p-4"
                    >
                      <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F5F5F6]">
                        <ProductImage src={product.image} alt={product.name} />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#7E818C]">
                              {product.brand}
                            </p>
                            <h3 className="truncate text-sm font-bold text-[#282C3F]">
                              {product.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.size)}
                            aria-label={`Remove ${product.name}`}
                            className="rounded-lg p-1.5 text-[#7E818C] transition hover:bg-red-50 hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#F5F5F6] px-2.5 py-0.5 text-[11px] font-bold text-[#282C3F]">
                            Size: {item.size}
                          </span>
                          <span className="rounded-md bg-[#FFF4F6] px-2 py-0.5 text-[11px] font-semibold text-[#FF3F6C]">
                            {product.occasion}
                          </span>
                          {item.fitConfidence && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                              <ShieldCheck className="h-3 w-3" />
                              {item.fitConfidence}% Fit Match
                            </span>
                          )}
                        </div>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                          {/* Quantity +/- */}
                          <div className="inline-flex items-center rounded-lg border border-[#EAEAEC] bg-[#F5F5F6]">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.productId, item.size, -1)}
                              aria-label="Decrease quantity"
                              className="flex h-8 w-8 items-center justify-center rounded-l-lg text-[#282C3F] transition hover:bg-[#EAEAEC]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-8 text-center text-xs font-extrabold text-[#282C3F]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.productId, item.size, 1)}
                              aria-label="Increase quantity"
                              className="flex h-8 w-8 items-center justify-center rounded-r-lg text-[#282C3F] transition hover:bg-[#EAEAEC]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="text-base font-extrabold text-[#282C3F]">
                              {formatINR(product.price * item.quantity)}
                            </span>
                            <span className="ml-2 text-xs text-[#94969F] line-through">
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
                className="space-y-5 rounded-2xl border border-[#EAEAEC] bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#282C3F]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#FF3F6C] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#282C3F]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#FF3F6C] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#282C3F]">
                    Delivery Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#FF3F6C] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#282C3F]">City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#FF3F6C] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#282C3F]">
                      Pincode *
                    </label>
                    <input
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full rounded-xl border border-[#EAEAEC] bg-[#F5F5F6] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#FF3F6C] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold text-[#282C3F]">Payment Method (Mock)</p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(['UPI', 'Card', 'COD'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={cn(
                          'flex items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-3 text-xs font-extrabold transition',
                          paymentMethod === method
                            ? 'border-[#FF3F6C] bg-[#FFF4F6] text-[#FF3F6C]'
                            : 'border-[#EAEAEC] bg-white text-[#535766] hover:border-[#282C3F]'
                        )}
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        {method === 'COD' ? 'Cash on Delivery' : method}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#F5F5F6] p-3 text-[11px] text-[#535766]">
                  Demo mode: No real payment is charged. Placing this order updates your Order
                  History and Store Insights live.
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Price Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-20 rounded-2xl border border-[#EAEAEC] bg-white p-5 shadow-sm">
              <h2 className="text-base font-extrabold text-[#282C3F]">Price Details</h2>

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#535766]">
                  <span>Total MRP</span>
                  <span className="line-through">{formatINR(totalMrp)}</span>
                </div>
                <div className="flex justify-between text-[#535766]">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold text-[#282C3F]">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-emerald-600">
                  <span className="font-semibold">
                    Bundle Discount (10%){totalQuantity < 2 && ' · add 1 more'}
                  </span>
                  <span className="font-bold">−{formatINR(discount)}</span>
                </div>
                <div className="flex justify-between text-[#535766]">
                  <span>Convenience Fee</span>
                  <span className="font-bold text-emerald-600">FREE</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#EAEAEC] pt-3">
                  <span className="text-base font-extrabold text-[#282C3F]">Total Amount</span>
                  <OdometerPrice
                    value={finalTotal}
                    className="text-xl font-extrabold text-[#FF3F6C]"
                  />
                </div>
              </div>

              {step === 'bag' ? (
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-5 w-full rounded-xl bg-[#FF3F6C] py-3 text-sm font-bold text-white shadow-sm shadow-[#FF3F6C]/25 transition hover:bg-[#E62E59] active:scale-[0.98]"
                >
                  Proceed to Checkout
                </button>
              ) : (
                <button
                  type="submit"
                  form="mock-checkout-form"
                  className="mt-5 w-full rounded-xl bg-[#FF3F6C] py-3 text-sm font-bold text-white shadow-sm shadow-[#FF3F6C]/25 transition hover:bg-[#E62E59] active:scale-[0.98]"
                >
                  Place Mock Order · {formatINR(finalTotal)}
                </button>
              )}

              <p className="mt-3 text-center text-[11px] text-[#7E818C]">
                Free 14-day size exchange &amp; instant fit feedback loop.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Order History & Quick Feedback */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-[#282C3F]">Recent Orders &amp; Fit Feedback</h2>
            <p className="text-xs text-[#7E818C]">
              Orders placed here can immediately submit feedback into Store Insights.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('insights')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD1DC] bg-[#FFF4F6] px-3.5 py-1.5 text-xs font-bold text-[#FF3F6C] transition hover:bg-[#FF3F6C] hover:text-white"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Store Insights
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {orders.slice(0, 6).map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-[#EAEAEC] bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-extrabold text-[#282C3F]">{order.id}</p>
                  <p className="text-[11px] text-[#7E818C]">
                    {order.customerName} · {order.city} · {formatShortDate(order.createdAt)}
                  </p>
                </div>
                <span className="text-sm font-extrabold text-[#282C3F]">
                  {formatINR(order.total)}
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F0F2] pt-2.5">
                <span className="text-[11px] font-semibold text-[#535766]">
                  {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s) ·{' '}
                  {order.avgFitConfidence}% Fit Confidence
                </span>
                {order.feedbackSubmitted ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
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
                  className="mt-3 space-y-2.5 rounded-xl bg-[#F5F5F6] p-3"
                >
                  <div className="flex flex-wrap gap-1.5">
                    {FEEDBACK_REASONS.map((reason) => (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setFeedbackReason(reason)}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[10px] font-bold transition',
                          feedbackReason === reason
                            ? 'bg-[#FF3F6C] text-white'
                            : 'bg-white text-[#535766] hover:bg-[#EAEAEC]'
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
                      placeholder="Quick comment (optional)..."
                      className="min-w-0 flex-1 rounded-lg border border-[#EAEAEC] bg-white px-2.5 py-1.5 text-[11px] outline-none focus:border-[#FF3F6C]"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#282C3F] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#FF3F6C]"
                    >
                      Send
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
