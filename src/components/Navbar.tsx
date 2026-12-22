import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Layers,
  Menu,
  Ruler,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { NavTab } from '../types';
import { cn } from '../utils/format';
import { LUXE_SPRING } from './motion/MotionPrimitives';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Store }> = [
  { id: 'catalog', label: 'Catalog', icon: Store },
  { id: 'builder', label: 'Outfit Builder', icon: Layers },
  { id: 'size-advisor', label: 'Size Advisor', icon: Ruler },
  { id: 'cart', label: 'Cart', icon: ShoppingBag },
  { id: 'insights', label: 'Store Insights', icon: BarChart3 },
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
    <header className="sticky top-0 z-40 border-b border-[#EAEAEC]/90 bg-white/85 shadow-[0_4px_24px_rgba(40,44,63,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => handleSelect('catalog')}
          className="group flex shrink-0 items-center gap-2.5 text-left"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3F6C] via-[#FF547C] to-[#FF8A7A] text-base font-extrabold text-white shadow-md shadow-[#FF3F6C]/25">
            M
            <motion.span
              animate={{ rotate: [0, 14, -10, 0], scale: [1, 1.15, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-1.5 -top-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 fill-amber-300 text-amber-300 drop-shadow" />
            </motion.span>
          </div>
          <div className="leading-none">
            <div className="text-[17px] font-extrabold tracking-tight text-[#282C3F]">
              StyleMatch <span className="bg-gradient-to-r from-[#FF3F6C] to-[#FF7B54] bg-clip-text text-transparent">AI</span>
            </div>
            <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7E818C]">
              Myntra Luxe Storefront
            </div>
          </div>
        </motion.button>

        {/* Desktop Nav Tabs with animated layoutId pill */}
        <nav
          className="hidden items-center gap-1 rounded-full border border-[#EAEAEC]/80 bg-[#F7F7F9]/80 p-1 backdrop-blur md:flex"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={cn(
                  'relative flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors',
                  isActive ? 'text-[#FF3F6C]' : 'text-[#535766] hover:text-[#282C3F]'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={LUXE_SPRING}
                    className="absolute inset-0 rounded-full bg-white shadow-[0_2px_12px_rgba(255,63,108,0.18)] ring-1 ring-[#FFD1DC]"
                  />
                )}
                {isActive && (
                  <motion.span
                    layoutId="activeNavGlow"
                    transition={LUXE_SPRING}
                    className="pointer-events-none absolute -bottom-1 left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#FF3F6C] to-[#FF905A] shadow-[0_0_10px_rgba(255,63,108,0.75)]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{label}</span>
                {id === 'cart' && cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={LUXE_SPRING}
                    className="relative z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF3F6C] px-1.5 text-[11px] font-bold text-white shadow-sm"
                  >
                    {cartCount}
                  </motion.span>
                )}
                {id === 'size-advisor' && recommendedSize && (
                  <span className="relative z-10 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    {recommendedSize}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Slide-Over Bag Drawer + Mobile Controls */}
        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={openCartDrawer}
            aria-label="Open quick bag drawer"
            className="relative inline-flex h-9 items-center gap-2 rounded-full border border-[#EAEAEC] bg-white px-3 text-xs font-bold text-[#282C3F] shadow-sm transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden lg:inline">Quick Bag</span>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={LUXE_SPRING}
                className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[10px] font-bold text-white"
              >
                {cartCount}
              </motion.span>
            )}
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEC] text-[#282C3F] transition hover:border-[#FF3F6C] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Dropdown Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#EAEAEC] bg-white/95 backdrop-blur-lg md:hidden"
          >
            <div className="grid grid-cols-1 gap-1 px-4 py-3">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(id)}
                    className={cn(
                      'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition',
                      isActive
                        ? 'bg-[#FF3F6C]/10 text-[#FF3F6C]'
                        : 'text-[#535766] hover:bg-[#F5F5F6] hover:text-[#282C3F]'
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {label}
                    </span>
                    {id === 'cart' && cartCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF3F6C] px-1.5 text-[11px] font-bold text-white">
                        {cartCount}
                      </span>
                    )}
                    {id === 'size-advisor' && recommendedSize && (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        Size {recommendedSize}
                      </span>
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
