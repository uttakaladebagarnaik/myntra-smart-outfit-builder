import { useState } from 'react';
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

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Store }> = [
  { id: 'catalog', label: 'Catalog', icon: Store },
  { id: 'builder', label: 'Outfit Builder', icon: Layers },
  { id: 'size-advisor', label: 'Size Advisor', icon: Ruler },
  { id: 'cart', label: 'Cart', icon: ShoppingBag },
  { id: 'insights', label: 'Store Insights', icon: BarChart3 },
];

export function Navbar() {
  const { activeTab, setActiveTab, cartCount, recommendedSize } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: NavTab) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAEAEC] bg-white/95 shadow-[0_1px_10px_rgba(40,44,63,0.04)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleSelect('catalog')}
          className="group flex shrink-0 items-center gap-2.5 text-left"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3F6C] to-[#FF6B8B] text-base font-extrabold text-white shadow-sm transition group-hover:scale-105">
            M
            <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 fill-amber-300 text-amber-300 drop-shadow" />
          </div>
          <div className="leading-none">
            <div className="text-[17px] font-extrabold tracking-tight text-[#282C3F]">
              StyleMatch <span className="text-[#FF3F6C]">AI</span>
            </div>
            <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7E818C]">
              Myntra Smart Storefront
            </div>
          </div>
        </button>

        {/* Desktop Nav Tabs */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={cn(
                  'relative flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all',
                  isActive
                    ? 'bg-[#FF3F6C]/10 text-[#FF3F6C]'
                    : 'text-[#535766] hover:bg-[#F5F5F6] hover:text-[#282C3F]'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
                {id === 'cart' && cartCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF3F6C] px-1.5 text-[11px] font-bold text-white shadow-sm">
                    {cartCount}
                  </span>
                )}
                {id === 'size-advisor' && recommendedSize && (
                  <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    {recommendedSize}
                  </span>
                )}
                {isActive && (
                  <span className="absolute -bottom-[11px] left-1/2 h-[3px] w-8 -translate-x-1/2 rounded-full bg-[#FF3F6C]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => handleSelect('cart')}
            aria-label="Open shopping cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEC] text-[#282C3F] transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEC] text-[#282C3F] transition hover:border-[#FF3F6C]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileOpen && (
        <div className="border-t border-[#EAEAEC] bg-white px-4 py-3 md:hidden">
          <div className="grid grid-cols-1 gap-1">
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
        </div>
      )}
    </header>
  );
}
