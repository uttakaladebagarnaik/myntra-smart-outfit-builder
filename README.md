# StyleMatch AI — Myntra Smart Outfit Builder & Size-Confidence Storefront

> **Myntra Campus Hackathon 2026** — A modern, zero-backend fashion commerce experience combining **mix-and-match outfit curation**, **shareable lookbook URLs**, **AI-assisted size confidence**, and a **closed-loop post-order fit-feedback dashboard**.

---

## Key Features

### 1. Interactive Fashion Catalog & Smart Filters
- **20 curated products** spanning **Tops, Bottoms, Footwear, and Accessories** with real high-resolution Unsplash imagery, Indian Rupee (`₹`) pricing, MRP discounts, star ratings, stock-aware sizes (`S / M / L / XL`), fabric notes, and occasion tags (`Casual`, `Ethnic`, `Party`, `Office`).
- Real-time **multi-facet filtering** by Category, Occasion, Size Availability, Budget Range slider + quick caps, Sort order, and instant Search.
- Quick actions on every card: **Add to Outfit**, **Check Fit**, and **Add to Cart**.

### 2. Mix-and-Match Outfit Builder (Lookbook)
- Combine **1 Top + 1 Bottom + 1 Footwear/Accessory** into a cohesive outfit with a live **Style Harmony %** gauge.
- Automatic **10% bundle discount** preview when pairing 2 or more items.
- **Save Outfit to Profile** with `localStorage` persistence and an interactive Saved Outfits gallery (with hearts/saves counter and reload support).
- **Copy Shareable Outfit Link** encoding selections directly in URL query params (`?top=...&bottom=...&footwear=...`) — opening a shared URL automatically loads the outfit into the Builder with a toast notification.
- One-click **Surprise Me** outfit shuffler and **Add Outfit Bundle to Bag**.

### 3. Smart Size & Fit Confidence Advisor
- Works both as a **dedicated tab** and as a **Check Fit modal** on any product card.
- Inputs: **Height (cm)**, **Weight (kg)**, and **Preferred Fit** (`Slim` / `Regular` / `Relaxed`).
- Calculates a **Recommended Size** (`S / M / L / XL`), **Fit Confidence %** with an animated progress bar, garment-specific explanation, stock-aware fallback handling, and alternative size suggestions.
- **Apply Size & Add to Cart** saves your profile globally so the Catalog and Outfit Builder automatically pre-select your best size.

### 4. Shopping Cart, Mock Checkout & Post-Order Fit Feedback Loop
- Persistent shopping bag with quantity `− / +`, item removal, size & fit confidence badges, automatic 10% bundle discount calculation, and INR totals.
- Full **Mock Checkout** flow (delivery form + `UPI` / `Card` / `COD` selector) generating realistic order confirmations.
- **Closed-Loop Fit Feedback Form** (`Perfect Fit`, `Too Tight`, `Too Loose`, `Color Mismatch`, `Style Didn't Match`) that syncs directly into the Store Insights Dashboard in real time.

### 5. Store Insights Dashboard
- Live KPI cards: **Total Orders**, **Avg Fit Confidence %**, **Saved Outfits Count**, and **Perfect Fit Rate %**.
- Responsive **SVG Donut Chart** + horizontal breakdown bars tracking **Top Sizing & Return Issues**.
- **Engagement by Occasion** bar chart, **Most-Saved Outfits Leaderboard** (with 1-click *Load Look*), and a live **Recent Fit Feedback** stream.

### 6. Bonus: AI Stylist Chat Widget
- Floating bottom-right chat assistant powered by a rule-based occasion & budget parser (`src/utils/stylistEngine.ts`).
- Handles natural prompts like *"party outfit under ₹3000"*, *"office wear look"*, or *"festive ethnic under ₹4500"*.
- Returns rich visual outfit cards with a 1-click **Load in Builder** button.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 + TypeScript 5.8 |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS v4 (Myntra-inspired `#FF3F6C` palette) |
| Icons | Lucide React |
| State & Persistence | React Context API + `localStorage` |
| Sharing | URL SearchParams (`?top=&bottom=&footwear=`) |
| Charts | Custom responsive SVG & CSS visualizations |
| Deployment | Vercel-ready static SPA (`dist/`) |

---

## Architecture Overview

```text
myntra-smart-outfit-builder/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Catalog.tsx          # Hero, smart filters, search, 20-item product grid
│   │   ├── OutfitBuilder.tsx    # 3-slot lookbook, bundle math, URL sharing, saved gallery
│   │   ├── SizeAdvisor.tsx      # Dedicated tab + Check Fit modal + size guide table
│   │   ├── CartCheckout.tsx     # Bag, mock checkout, order confirmation, fit feedback
│   │   ├── StoreInsights.tsx    # Live KPIs, donut chart, occasion chart, leaderboard
│   │   ├── StylistChat.tsx      # Floating AI stylist bubble & look cards
│   │   ├── Navbar.tsx           # Sticky responsive navigation with live cart badge
│   │   ├── ProductImage.tsx     # Image wrapper with graceful branded fallback
│   │   └── Toast.tsx            # Global bottom-center notifications
│   ├── context/
│   │   └── StoreContext.tsx     # Unified state, URL sync, cart, orders, feedback, storage
│   ├── data/
│   │   ├── products.ts          # 20 curated fashion items across 4 categories
│   │   └── seedData.ts          # Seeded outfits, orders & feedback for live analytics
│   ├── types/
│   │   └── index.ts             # Shared TypeScript interfaces and domain types
│   ├── utils/
│   │   ├── format.ts            # INR currency formatter & helpers
│   │   ├── storage.ts           # Typed localStorage helpers
│   │   ├── sizeCalculator.ts    # Size & fit confidence prediction engine
│   │   └── stylistEngine.ts     # Natural-language occasion/budget outfit matcher
│   ├── App.tsx                  # Root layout shell & view switcher
│   ├── index.css                # Tailwind v4 theme tokens & animations
│   └── main.tsx                 # Vite entry point
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/uttakaladebagarnaik/myntra-smart-outfit-builder.git
cd myntra-smart-outfit-builder

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Run type-check & production build
npm run build

# 5. Preview production build locally
npm run preview
```

---

## Shareable Outfit Link Example

Open the deployed app with query parameters to auto-populate the Outfit Builder:

```text
/?top=top-4&bottom=bot-4&footwear=acc-2
```

---

## Deployment (Vercel)

This project requires **zero backend configuration or environment variables**.

1. Import `uttakaladebagarnaik/myntra-smart-outfit-builder` into Vercel.
2. Framework preset: **Vite**
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Click **Deploy**.

---

## License

Built for the **Myntra Campus Hackathon 2026** for educational and demonstration purposes. All product data and checkout flows are mock/simulated client-side.
