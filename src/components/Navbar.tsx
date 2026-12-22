import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { NavTab } from '../types';
import { cn } from '../utils/format';
import { EDITORIAL_EASE, FADE_TRANSITION } from '../utils/motion';

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'catalog', label: 'Collection' },
  { id: 'builder', label: 'Outfit Builder' },
  { id: 'size-advisor', label: 'Size Guide' },
  { id: 'insights', label: 'Insights' },
];

export function Navbar() {
  const {
    activeTab,
    setActiveTab,
    cartCount,
    recommendedSize,
    openCartDrawer,
    requestSearchFocus,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: NavTab) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Slim Dark Charcoal Announcement Bar */}
      <div className="bg-[#141414] px-4 py-2 text-center text-[11px] font-medium tracking-[0.06em] text-[#FAF9F7]/90">
        Complimentary Express Delivery on Outfit Bundles &nbsp;•&nbsp; 10% Off Complete Looks
      </div>

      {/* Sticky Glass Header */}
      <header className="border-b border-neutral-200/80 bg-[#FAF9F7]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Editorial Serif Wordmark */}
          <button
            type="button"
            onClick={() => handleSelect('catalog')}
            className="font-editorial shrink-0 text-[26px] leading-none tracking-[0.04em] text-[#141414] transition-opacity hover:opacity-75"
          >
            STYLEMATCH
          </button>

          {/* Single-Line Navigation with Sliding Underline */}
          <nav className="hidden h-full items-center gap-8 md:flex" aria-label="Main navigation">
            {NAV_ITEMS.map(({ id, label }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className={cn(
                    'relative flex h-full items-center gap-1.5 text-[13px] font-medium tracking-[0.02em] transition-colors',
                    isActive ? 'text-[#141414]' : 'text-[#6B6B6B] hover:text-[#141414]'
                  )}
                >
                  <span>{label}</span>
                  {id === 'size-advisor' && recommendedSize && (
                    <span className="text-[11px] font-semibold text-[#0F766E]">
                      {recommendedSize}
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#E11D48]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Minimal Utilities */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={requestSearchFocus}
              aria-label="Search collection"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#141414] transition-colors hover:bg-neutral-200/50"
            >
              <Search className="h-[17px] w-[17px] stroke-[1.6]" />
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={openCartDrawer}
              aria-label={`Open bag (${cartCount} items)`}
              className="relative flex h-9 items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white px-3 text-xs font-medium text-[#141414] transition-colors hover:border-[#141414]"
            >
              <ShoppingBag className="h-3.5 w-3.5 stroke-[1.6]" />
              <span className="tabular-nums">{cartCount}</span>
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200/80 bg-white text-[#141414] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={FADE_TRANSITION}
              className="overflow-hidden border-t border-neutral-200/80 bg-white md:hidden"
            >
              <div className="divide-y divide-neutral-100 px-5 py-1">
                {NAV_ITEMS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(id)}
                    className={cn(
                      'flex w-full items-center justify-between py-3.5 text-sm font-medium',
                      activeTab === id ? 'text-[#E11D48]' : 'text-[#141414]'
                    )}
                  >
                    <span>{label}</span>
                    {id === 'size-advisor' && recommendedSize && (
                      <span className="text-xs font-semibold text-[#0F766E]">
                        Size {recommendedSize}
                      </span>
                    )}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleSelect('cart')}
                  className={cn(
                    'flex w-full items-center justify-between py-3.5 text-sm font-medium',
                    activeTab === 'cart' ? 'text-[#E11D48]' : 'text-[#141414]'
                  )}
                >
                  <span>Full Cart &amp; Checkout</span>
                  <span className="text-xs text-[#6B6B6B]">{cartCount}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}
