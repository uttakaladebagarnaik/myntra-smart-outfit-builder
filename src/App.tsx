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
    <div className="flex min-h-screen flex-col bg-[#FAF9F7] text-[#141414]">
      <Navbar />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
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

      <footer className="border-t border-neutral-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-10 text-xs text-[#6B6B6B] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-baseline gap-3">
            <span className="font-editorial text-xl tracking-[0.04em] text-[#141414]">
              STYLEMATCH
            </span>
            <span>Curated outfits &amp; honest sizing.</span>
          </div>
          <p>Prices in INR · Free 14-day exchanges · Client-side demo storefront</p>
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
