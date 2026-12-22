import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { NavTab } from '../types';
import { cn } from '../utils/format';
import { FADE_TRANSITION } from '../utils/motion';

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
      {/* Announcement Strip with Team Branding */}
      <div className="bg-[#FF3F6C] px-4 py-1.5 text-center text-[10px] font-bold uppercase tracking-[0.1em] text-white sm:text-[11px] sm:tracking-[0.12em]">
        <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
          <span>Built by Team The Cyber Spider &bull; Myntra Campus Hackathon 2026</span>
          <span className="hidden opacity-60 md:inline">|</span>
          <span className="hidden md:inline">10% Off Complete Outfit Bundles</span>
        </span>
      </div>

      {/* Sleek Sticky Dark Glass Navbar */}
      <header className="border-b border-white/10 bg-[#0B0B0D]/90 text-white backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Bold Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelect('catalog')}
            className="font-display shrink-0 text-xl font-extrabold tracking-[0.04em] text-white transition-opacity hover:opacity-85 sm:text-[22px]"
          >
            STYLEMATCH<span className="text-[#FF3F6C]">.</span>
          </button>

          {/* Single-Line Tabs with Sliding #FF3F6C Pill Indicator */}
          <nav
            className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 md:flex"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map(({ id, label }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className={cn(
                    'relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold tracking-[0.01em] transition-colors',
                    isActive ? 'text-white' : 'text-neutral-400 hover:text-white'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#FF3F6C]"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                  {id === 'size-advisor' && recommendedSize && (
                    <span
                      className={cn(
                        'relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#059669]/25 text-emerald-300'
                      )}
                    >
                      {recommendedSize}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={requestSearchFocus}
              aria-label="Search collection"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-white/40 hover:bg-white/10"
            >
              <Search className="h-4 w-4" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={openCartDrawer}
              aria-label={`Open bag (${cartCount} items)`}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 text-xs font-bold text-white transition-colors hover:border-[#FF3F6C] hover:bg-[#FF3F6C]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Bag</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF3F6C] px-1.5 text-[11px] font-extrabold text-white">
                {cartCount}
              </span>
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white md:hidden"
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
              className="overflow-hidden border-t border-white/10 bg-[#0B0B0D] md:hidden"
            >
              <div className="divide-y divide-white/10 px-5 py-2">
                {NAV_ITEMS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(id)}
                    className={cn(
                      'flex w-full items-center justify-between py-3.5 text-sm font-semibold',
                      activeTab === id ? 'text-[#FF3F6C]' : 'text-neutral-200'
                    )}
                  >
                    <span>{label}</span>
                    {id === 'size-advisor' && recommendedSize && (
                      <span className="rounded-full bg-[#059669]/25 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                        Size {recommendedSize}
                      </span>
                    )}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleSelect('cart')}
                  className={cn(
                    'flex w-full items-center justify-between py-3.5 text-sm font-semibold',
                    activeTab === 'cart' ? 'text-[#FF3F6C]' : 'text-neutral-200'
                  )}
                >
                  <span>Full Cart &amp; Checkout</span>
                  <span className="rounded-full bg-[#FF3F6C] px-2 py-0.5 text-[11px] font-bold text-white">
                    {cartCount}
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}
