import { PRODUCTS } from './data/products';
import { formatINR } from './utils/format';

export default function App() {
  return (
    <div className="min-h-screen bg-white text-[#282C3F]">
      <header className="sticky top-0 z-40 border-b border-[#EAEAEC] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF3F6C] text-lg font-extrabold text-white shadow-sm">
              M
            </div>
            <div>
              <p className="text-base font-extrabold leading-none tracking-tight text-[#282C3F]">
                StyleMatch <span className="text-[#FF3F6C]">AI</span>
              </p>
              <p className="text-[11px] font-medium text-[#7E818C]">
                Myntra Smart Outfit Builder
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#FF3F6C]/10 px-3 py-1 text-xs font-semibold text-[#FF3F6C]">
            {PRODUCTS.length} Curated Items Ready
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#282C3F]">
          StyleMatch AI Storefront Initialized
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#535766]">
          Catalog loaded with {PRODUCTS.length} products ranging from{' '}
          {formatINR(Math.min(...PRODUCTS.map((p) => p.price)))} to{' '}
          {formatINR(Math.max(...PRODUCTS.map((p) => p.price)))}.
        </p>
      </main>
    </div>
  );
}
