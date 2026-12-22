import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { PRODUCT_MAP } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { ProductImage } from './ProductImage';
import { DRAWER_TRANSITION, FADE_TRANSITION } from '../utils/motion';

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
            transition={DRAWER_TRANSITION}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Shopping Bag ({totalQty})
                </h2>
                <p className="text-xs text-neutral-500">
                  {totalQty >= 2
                    ? '10% bundle discount applied'
                    : 'Add 2+ items to save 10%'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCartDrawer}
                aria-label="Close bag"
                className="p-1 text-neutral-500 transition-colors hover:text-neutral-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-8 w-8 stroke-[1.5] text-neutral-300" />
                  <p className="mt-3 text-sm font-medium text-neutral-900">Your bag is empty</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Browse the catalog or put together a look in the Outfit Builder.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCartDrawer();
                      setActiveTab('catalog');
                    }}
                    className="mt-5 bg-neutral-900 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#FF3F6C]"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-neutral-200">
                  {cart.map((item) => {
                    const product = PRODUCT_MAP[item.productId];
                    if (!product) return null;
                    return (
                      <li key={`${item.productId}-${item.size}`} className="flex gap-3.5 py-4 first:pt-0">
                        <div className="h-24 w-20 shrink-0 overflow-hidden bg-neutral-100">
                          <ProductImage src={product.image} alt={product.name} />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-neutral-500">
                                {product.brand}
                              </p>
                              <p className="truncate text-xs font-medium text-neutral-900">
                                {product.name}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.size)}
                              aria-label={`Remove ${product.name}`}
                              className="p-1 text-neutral-400 transition-colors hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="mt-1 text-[11px] text-neutral-500">
                            Size {item.size}
                            {item.fitConfidence ? ` · ${item.fitConfidence}% fit confidence` : ''}
                          </p>

                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="inline-flex items-center border border-neutral-200">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.productId, item.size, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-6 w-6 items-center justify-center text-neutral-700 hover:bg-neutral-50"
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
                                className="flex h-6 w-6 items-center justify-center text-neutral-700 hover:bg-neutral-50"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-xs font-semibold tabular-nums text-neutral-900">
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
              <div className="border-t border-neutral-200 bg-neutral-50 px-5 py-4">
                <div className="space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>Bundle Discount (10%)</span>
                    <span>−{formatINR(discount)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-neutral-200 pt-2">
                    <span className="text-sm font-semibold text-neutral-900">Total</span>
                    <span className="text-base font-semibold text-neutral-900">
                      {formatINR(total)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={goToCheckout}
                  className="mt-4 w-full bg-[#FF3F6C] py-3 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#E0325D]"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
