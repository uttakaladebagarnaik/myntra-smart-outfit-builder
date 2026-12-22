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
import { EDITORIAL_EASE } from './utils/motion';

function AppShell() {
  const { activeTab } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F2] text-[#0B0B0D]">
      <Navbar />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
          >
            {activeTab === 'catalog' && <Catalog />}
            {activeTab === 'builder' && <OutfitBuilder />}
            {activeTab === 'size-advisor' && <SizeAdvisor />}
            {activeTab === 'cart' && <CartCheckout />}
            {activeTab === 'insights' && <StoreInsights />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-white/10 bg-[#0B0B0D] text-neutral-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-10 text-xs sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-extrabold tracking-wide text-white">
              STYLEMATCH<span className="text-[#FF3F6C]">.</span>
            </span>
            <span className="text-neutral-500">Outfit Builder &amp; Size Guide</span>
          </div>
          <p className="text-neutral-500">
            Prices in INR &bull; 10% Off Complete Looks &bull; Free 14-Day Exchanges
          </p>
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
