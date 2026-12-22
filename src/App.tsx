import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Catalog } from './components/Catalog';
import { OutfitBuilder } from './components/OutfitBuilder';
import { SizeAdvisor, SizeAdvisorModal } from './components/SizeAdvisor';
import { CartCheckout } from './components/CartCheckout';
import { Toast } from './components/Toast';

function AppShell() {
  const { activeTab, setActiveTab } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#282C3F]">
      <Navbar />

      <main className="flex-1">
        {activeTab === 'catalog' ? (
          <Catalog />
        ) : activeTab === 'builder' ? (
          <OutfitBuilder />
        ) : activeTab === 'size-advisor' ? (
          <SizeAdvisor />
        ) : activeTab === 'cart' ? (
          <CartCheckout />
        ) : (
          <div className="mx-auto max-w-4xl px-4 py-16 text-center">
            <h2 className="text-2xl font-extrabold text-[#282C3F] capitalize">
              {activeTab.replace('-', ' ')} Module
            </h2>
            <p className="mt-2 text-sm text-[#535766]">
              Coming up in the next milestone commit.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="mt-4 rounded-full bg-[#FF3F6C] px-5 py-2 text-sm font-bold text-white"
            >
              Back to Catalog
            </button>
          </div>
        )}
      </main>

      <footer className="border-t border-[#EAEAEC] bg-[#F5F5F6]/70 py-6 text-center text-xs text-[#7E818C]">
        <p className="font-semibold text-[#535766]">
          StyleMatch AI — Myntra Smart Outfit Builder &amp; Size-Confidence Storefront
        </p>
        <p className="mt-1">Built for Myntra Campus Hackathon 2026 · Zero-backend Demo</p>
      </footer>

      <SizeAdvisorModal />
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
