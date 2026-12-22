import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Catalog } from './components/Catalog';
import { OutfitBuilder } from './components/OutfitBuilder';
import { SizeAdvisor, SizeAdvisorModal } from './components/SizeAdvisor';
import { CartCheckout } from './components/CartCheckout';
import { CartDrawer } from './components/CartDrawer';
import { StoreInsights } from './components/StoreInsights';
import { StylistChat } from './components/StylistChat';
import { Toast } from './components/Toast';
import { FADE_TRANSITION } from './utils/motion';

function AppShell() {
  const { activeTab } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <Navbar />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={FADE_TRANSITION}
          >
            {activeTab === 'catalog' && <Catalog />}
            {activeTab === 'builder' && <OutfitBuilder />}
            {activeTab === 'size-advisor' && <SizeAdvisor />}
            {activeTab === 'cart' && <CartCheckout />}
            {activeTab === 'insights' && <StoreInsights />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-neutral-200 bg-neutral-50 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-neutral-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-neutral-700">
            StyleMatch Studio — Curated Outfit Builder &amp; Size Guide
          </p>
          <p>Demo storefront · Prices in INR · Local browser storage</p>
        </div>
      </footer>

      <SizeAdvisorModal />
      <CartDrawer />
      <StylistChat />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </MotionConfig>
  );
}
