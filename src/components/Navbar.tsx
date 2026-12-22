import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { NavTab } from '../types';
import { cn } from '../utils/format';
import { EDITORIAL_EASE, FADE_TRANSITION } from '../utils/motion';

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'catalog', label: 'Catalog' },
  { id: 'builder', label: 'Outfit Builder' },
  { id: 'size-advisor', label: 'Size Guide' },
  { id: 'cart', label: 'Cart' },
  { id: 'insights', label: 'Insights' },
];

export function Navbar() {
  const { activeTab, setActiveTab, cartCount, recommendedSize, openCartDrawer } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: NavTab) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Minimal Editorial Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('catalog')}
          className="flex shrink-0 items-baseline gap-2 text-left transition-opacity hover:opacity-80"
        >
          <span className="text-lg font-bold tracking-[-0.03em] text-neutral-900">
            StyleMatch
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400">
            Studio
          </span>
        </button>

        {/* Desktop Tabs with razor-thin sliding underline */}
        <nav className="hidden h-full items-center gap-7 md:flex" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={cn(
                  'relative flex h-full items-center gap-1.5 text-[13px] font-medium tracking-[0.01em] transition-colors',
                  isActive ? 'text-neutral-900' : 'text-neutral-500 hover:text-neutral-900'
                )}
              >
                <span>{label}</span>
                {id === 'cart' && cartCount > 0 && (
                  <span className="text-[11px] font-semibold text-[#FF3F6C]">
                    ({cartCount})
                  </span>
                )}
                {id === 'size-advisor' && recommendedSize && (
                  <span className="text-[11px] font-medium text-neutral-400">
                    {recommendedSize}
                  </span>
                )}
                {isActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#FF3F6C]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bag Drawer & Mobile Menu */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openCartDrawer}
            aria-label="Open bag"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-900"
          >
            <ShoppingBag className="h-3.5 w-3.5 stroke-[1.75]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="tabular-nums text-neutral-500">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-800 transition-colors hover:border-neutral-900 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={FADE_TRANSITION}
            className="overflow-hidden border-t border-neutral-200 bg-white md:hidden"
          >
            <div className="divide-y divide-neutral-100 px-4 py-1">
              {NAV_ITEMS.map(({ id, label }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(id)}
                    className={cn(
                      'flex w-full items-center justify-between py-3 text-sm font-medium transition-colors',
                      isActive ? 'text-[#FF3F6C]' : 'text-neutral-700'
                    )}
                  >
                    <span>{label}</span>
                    {id === 'cart' && cartCount > 0 && (
                      <span className="text-xs font-semibold text-[#FF3F6C]">{cartCount}</span>
                    )}
                    {id === 'size-advisor' && recommendedSize && (
                      <span className="text-xs text-neutral-400">Size {recommendedSize}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
