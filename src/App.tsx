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
import { AmbientBackground } from './components/motion/AmbientBackground';
import { CustomCursor } from './components/motion/CustomCursor';
import { SmoothScrollProvider } from './components/motion/SmoothScroll';
import { LUXE_EASE } from './components/motion/MotionPrimitives';

function AppShell() {
  const { activeTab } = useStore();

  return (
    <SmoothScrollProvider>
      <div className="relative flex min-h-screen flex-col text-[#282C3F]">
        <AmbientBackground />
        <CustomCursor />
        <Navbar />

        <main className="relative z-10 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: LUXE_EASE }}
            >
              {activeTab === 'catalog' && <Catalog />}
              {activeTab === 'builder' && <OutfitBuilder />}
              {activeTab === 'size-advisor' && <SizeAdvisor />}
              {activeTab === 'cart' && <CartCheckout />}
              {activeTab === 'insights' && <StoreInsights />}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="relative z-10 border-t border-[#EAEAEC]/80 bg-white/75 py-6 text-center text-xs text-[#7E818C] backdrop-blur">
          <p className="font-semibold text-[#535766]">
            StyleMatch AI — Myntra Smart Outfit Builder &amp; Size-Confidence Storefront
          </p>
          <p className="mt-1">
            Built for Myntra Campus Hackathon 2026 · React + Framer Motion + Lenis
          </p>
        </footer>

        <SizeAdvisorModal />
        <CartDrawer />
        <StylistChat />
        <Toast />
      </div>
    </SmoothScrollProvider>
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
