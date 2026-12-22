import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { ProductImage } from './ProductImage';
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
            className="fixed inset-0 z-50 bg-black/35"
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
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-[#FAF9F7] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200/80 bg-white px-6 py-4">
              <div>
                <h2 className="font-editorial text-2xl leading-none text-[#141414]">
                  Shopping Bag
                </h2>
                <p className="mt-1 text-xs text-[#6B6B6B]">
                  {totalQty >= 2
                    ? `${totalQty} items · 10% bundle discount applied`
                    : `${totalQty} item${totalQty === 1 ? '' : 's'} · Add 2+ for 10% off`}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCartDrawer}
                aria-label="Close bag"
                className="p-1 text-[#6B6B6B] transition-colors hover:text-[#141414]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-8 w-8 stroke-[1.4] text-neutral-300" />
                  <p className="font-editorial mt-3 text-2xl text-[#141414]">Your bag is empty</p>
                  <p className="mt-1 text-xs text-[#6B6B6B]">
                    Explore the collection or compose a look in Outfit Builder.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCartDrawer();
                      setActiveTab('catalog');
                    }}
                    className="mt-5 bg-[#141414] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#E11D48]"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {cart.map((item) => {
                    const product = PRODUCT_MAP[item.productId];
                    if (!product) return null;
                    return (
                      <li
                        key={`${item.productId}-${item.size}`}
                        className="flex gap-3.5 border border-neutral-200/80 bg-white p-3"
                      >
                        <div className="h-24 w-20 shrink-0 overflow-hidden bg-neutral-100">
                          <ProductImage src={product.image} alt={product.name} />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B6B6B]">
                                {product.brand}
                              </p>
                              <p className="truncate text-xs font-medium text-[#141414]">
                                {product.name}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.size)}
                              aria-label={`Remove ${product.name}`}
                              className="p-1 text-[#6B6B6B] transition-colors hover:text-[#E11D48]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="mt-1 text-[11px] text-[#6B6B6B]">
                            Size {item.size}
                            {item.fitConfidence ? (
                              <span className="text-[#0F766E]"> · {item.fitConfidence}% fit</span>
                            ) : null}
                          </p>

                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="inline-flex items-center border border-neutral-200/80">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.productId, item.size, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-6 w-6 items-center justify-center text-[#141414] hover:bg-[#FAF9F7]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-6 text-center text-[11px] font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.productId, item.size, 1)}
                                aria-label="Increase quantity"
                                className="flex h-6 w-6 items-center justify-center text-[#141414] hover:bg-[#FAF9F7]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-xs font-semibold tabular-nums text-[#141414]">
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
              <div className="border-t border-neutral-200/80 bg-white px-6 py-5">
                <div className="space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between text-[#6B6B6B]">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between font-medium text-[#0F766E]">
                    <span>Bundle Discount (10%)</span>
                    <span>−{formatINR(discount)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-neutral-200/80 pt-2.5">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#141414]">
                      Total
                    </span>
                    <span className="font-editorial text-2xl leading-none text-[#141414]">
                      {formatINR(total)}
                    </span>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={goToCheckout}
                  className="mt-4 w-full bg-[#E11D48] py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#BE123C]"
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
