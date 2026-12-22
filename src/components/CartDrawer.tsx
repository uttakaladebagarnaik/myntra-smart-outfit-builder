import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { ProductImage } from './ProductImage';
import { AnimatedPrice } from './AnimatedPrice';
import { DRAWER_SPRING, FADE_TRANSITION } from '../utils/motion';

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
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={FADE_TRANSITION}
            onClick={closeCartDrawer}
            className="fixed inset-0 z-50 bg-[#0B0B0D]/60 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            key="cart-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={DRAWER_SPRING}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-[#F7F5F2] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0B0B0D] px-6 py-4 text-white">
              <div>
                <h2 className="font-display text-lg font-extrabold">Shopping Bag ({totalQty})</h2>
                <p className="text-xs text-neutral-400">
                  {totalQty >= 2
                    ? '10% bundle discount active'
                    : 'Add 2+ items to unlock 10% off'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCartDrawer}
                aria-label="Close bag"
                className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
                    <ShoppingBag className="h-7 w-7 text-neutral-400" />
                  </div>
                  <p className="font-display mt-4 text-xl font-extrabold text-[#0B0B0D]">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Explore the collection or build a complete outfit.
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      closeCartDrawer();
                      setActiveTab('catalog');
                    }}
                    className="mt-5 rounded-full bg-[#FF3F6C] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
                  >
                    Explore Collection
                  </motion.button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {cart.map((item) => {
                    const product = PRODUCT_MAP[item.productId];
                    if (!product) return null;
                    return (
                      <li
                        key={`${item.productId}-${item.size}`}
                        className="flex gap-3.5 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm"
                      >
                        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                          <ProductImage src={product.image} alt={product.name} />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                                {product.brand}
                              </p>
                              <p className="truncate text-xs font-bold text-[#0B0B0D]">
                                {product.name}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.size)}
                              aria-label={`Remove ${product.name}`}
                              className="p-1 text-neutral-400 hover:text-[#FF3F6C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                            <span className="rounded bg-[#F7F5F2] px-2 py-0.5 font-bold text-[#0B0B0D]">
                              Size {item.size}
                            </span>
                            {item.fitConfidence ? (
                              <span className="rounded bg-[#059669]/10 px-2 py-0.5 font-bold text-[#059669]">
                                {item.fitConfidence}% Fit
                              </span>
                            ) : null}
                          </div>

                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-[#F7F5F2]">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.productId, item.size, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-6 w-6 items-center justify-center text-[#0B0B0D] hover:bg-neutral-200"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-6 text-center text-[11px] font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.productId, item.size, 1)}
                                aria-label="Increase quantity"
                                className="flex h-6 w-6 items-center justify-center text-[#0B0B0D] hover:bg-neutral-200"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-xs font-extrabold tabular-nums text-[#0B0B0D]">
                              {formatINR(product.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-neutral-200 bg-white px-6 py-5">
                <div className="space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between text-neutral-500">
                    <span>Subtotal</span>
                    <AnimatedPrice value={subtotal} className="font-semibold text-[#0B0B0D]" />
                  </div>
                  <div className="flex justify-between font-bold text-[#059669]">
                    <span>Bundle Discount (10%)</span>
                    <AnimatedPrice value={discount} prefix="−" />
                  </div>
                  <div className="flex items-baseline justify-between border-t border-neutral-200 pt-2.5">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D]">
                      Total
                    </span>
                    <AnimatedPrice
                      value={total}
                      className="font-display text-2xl font-extrabold text-[#0B0B0D]"
                    />
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={goToCheckout}
                  className="mt-4 w-full rounded-xl bg-[#FF3F6C] py-3.5 text-xs font-extrabold uppercase tracking-[0.1em] text-white shadow-lg shadow-[#FF3F6C]/25 transition hover:bg-[#E62E59]"
                >
                  Proceed to Checkout
                </motion.button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
