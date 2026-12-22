import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Catalog } from './components/Catalog';
import { OutfitBuilder } from './components/OutfitBuilder';
import { SizeAdvisor, SizeAdvisorModal } from './components/SizeAdvisor';
import { CartCheckout } from './components/CartCheckout';
import { StoreInsights } from './components/StoreInsights';
import { StylistChat } from './components/StylistChat';
import { Toast } from './components/Toast';

function AppShell() {
  const { activeTab } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#282C3F]">
      <Navbar />

      <main className="flex-1">
        {activeTab === 'catalog' && <Catalog />}
        {activeTab === 'builder' && <OutfitBuilder />}
        {activeTab === 'size-advisor' && <SizeAdvisor />}
        {activeTab === 'cart' && <CartCheckout />}
        {activeTab === 'insights' && <StoreInsights />}
      </main>

      <footer className="border-t border-[#EAEAEC] bg-[#F5F5F6]/70 py-6 text-center text-xs text-[#7E818C]">
        <p className="font-semibold text-[#535766]">
          StyleMatch AI — Myntra Smart Outfit Builder &amp; Size-Confidence Storefront
        </p>
        <p className="mt-1">
          Built for Myntra Campus Hackathon 2026 · React + TypeScript + Tailwind CSS
        </p>
      </footer>

      <SizeAdvisorModal />
      <StylistChat />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
