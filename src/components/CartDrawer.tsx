import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { ProductImage } from './ProductImage';
import { AnimatedCounter, LUXE_SPRING } from './motion/MotionPrimitives';

export function CartDrawer() {
  const {
    isCartDrawerOpen,
    closeCartDrawer,
    cart,
    updateCartQuantity,
    removeFromCart,
    setActiveTab,
  } = useStore();

  const subtotal = cart.reduce((sum, item) => {
    const product = PRODUCT_MAP[item.productId];
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const discount = totalQty >= 2 ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - discount;

  const goToCheckout = () => {
    closeCartDrawer();
    setActiveTab('cart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <>
          {/* Dim Backdrop */}
          <motion.div
            key="cart-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeCartDrawer}
            className="fixed inset-0 z-50 bg-[#282C3F]/50 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Spring Slide-Over Panel */}
          <motion.aside
            key="cart-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Quick shopping bag drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={LUXE_SPRING}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-white shadow-[-20px_0_60px_rgba(40,44,63,0.18)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#F0F0F2] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF3F6C]/10 text-[#FF3F6C]">
                  <ShoppingBag className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#282C3F]">
                    Quick Bag ({totalQty})
                  </h2>
                  <p className="text-[11px] font-medium text-[#7E818C]">
                    {totalQty >= 2
                      ? '10% bundle discount unlocked!'
                      : 'Add 2+ items for 10% bundle off'}
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={closeCartDrawer}
                aria-label="Close bag drawer"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEC] text-[#535766] transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            {/* Bundle Progress Bar */}
            {totalQty > 0 && (
              <div className="border-b border-[#F0F0F2] bg-gradient-to-r from-[#FFF4F6] to-[#FFFBF0] px-5 py-2.5">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 text-[#282C3F]">
                    <Sparkles className="h-3 w-3 text-[#FF3F6C]" />
                    {totalQty >= 2
                      ? 'Bundle Savings Active (10% OFF)'
                      : '1 item away from 10% Bundle Savings'}
                  </span>
                  <span className="text-[#FF3F6C]">{Math.min(totalQty, 2)}/2</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (totalQty / 2) * 100)}%` }}
                    transition={LUXE_SPRING}
                    className="h-full rounded-full bg-gradient-to-r from-[#FF3F6C] to-emerald-500"
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#F5F5F6] text-[#94969F]">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <p className="mt-4 text-base font-extrabold text-[#282C3F]">
                    Your Luxe Bag is Empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#7E818C]">
                    Explore curated pieces or snap together a 3-piece outfit to unlock 10% off.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCartDrawer();
                      setActiveTab('catalog');
                    }}
                    className="mt-5 rounded-full bg-[#FF3F6C] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#E62E59]"
                  >
                    Explore Catalog
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => {
                      const product = PRODUCT_MAP[item.productId];
                      if (!product) return null;
                      return (
                        <motion.li
                          key={`${item.productId}-${item.size}`}
                          layout
                          initial={{ opacity: 0, x: 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                          transition={LUXE_SPRING}
                          className="flex gap-3 rounded-2xl border border-[#F0F0F2] bg-[#FAFAFB] p-3"
                        >
                          <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-white shadow-sm">
                            <ProductImage src={product.image} alt={product.name} />
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[10px] font-extrabold uppercase text-[#7E818C]">
                                  {product.brand}
                                </p>
                                <p className="truncate text-xs font-bold text-[#282C3F]">
                                  {product.name}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId, item.size)}
                                aria-label={`Remove ${product.name}`}
                                className="rounded-md p-1 text-[#7E818C] transition hover:bg-red-50 hover:text-red-500"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="mt-1 flex items-center gap-1.5">
                              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#282C3F] ring-1 ring-[#EAEAEC]">
                                {item.size}
                              </span>
                              {item.fitConfidence && (
                                <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                  <ShieldCheck className="h-2.5 w-2.5" />
                                  {item.fitConfidence}%
                                </span>
                              )}
                            </div>

                            <div className="mt-auto flex items-center justify-between pt-2">
                              <div className="inline-flex items-center rounded-lg border border-[#EAEAEC] bg-white">
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(item.productId, item.size, -1)}
                                  aria-label="Decrease quantity"
                                  className="flex h-6 w-6 items-center justify-center text-[#282C3F] hover:bg-[#F5F5F6]"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-6 text-center text-[11px] font-extrabold">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(item.productId, item.size, 1)}
                                  aria-label="Increase quantity"
                                  className="flex h-6 w-6 items-center justify-center text-[#282C3F] hover:bg-[#F5F5F6]"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <span className="text-xs font-extrabold text-[#282C3F]">
                                {formatINR(product.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer Totals & CTA */}
            {cart.length > 0 && (
              <div className="border-t border-[#EAEAEC] bg-white px-5 py-4 shadow-[0_-8px_24px_rgba(40,44,63,0.04)]">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#535766]">
                    <span>Subtotal</span>
                    <AnimatedCounter value={subtotal} currency className="font-semibold" />
                  </div>
                  <div className="flex justify-between text-emerald-600">
                    <span>Bundle Discount (10%)</span>
                    <span className="font-bold">
                      −<AnimatedCounter value={discount} currency />
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[#F0F0F2] pt-2">
                    <span className="text-sm font-extrabold text-[#282C3F]">Total</span>
                    <AnimatedCounter
                      value={total}
                      currency
                      className="text-lg font-extrabold text-[#FF3F6C]"
                    />
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={goToCheckout}
                  className="btn-shimmer mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3F6C] to-[#FF647F] py-3 text-sm font-bold text-white shadow-[0_8px_22px_rgba(255,63,108,0.3)]"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
