<div align="center">

# StyleMatch — Smart Outfit Builder & Size-Confidence Storefront

![Team](https://img.shields.io/badge/Team_The_Cyber_Spider-Myntra_Campus_Hackathon_2026-FF3F6C?style=for-the-badge)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0B0B0D?style=flat-square&logo=framer&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

<br />

**[Live Demo](https://myntra-smart-outfit-builder.vercel.app/)** &nbsp;&bull;&nbsp; **[GitHub Repository](https://github.com/uttakaladebagarnaik/myntra-smart-outfit-builder)**

</div>

---

## Problem & Solution

**The Problem:** Online fashion shoppers frequently hesitate over two questions: *"Will these pieces actually look good together?"* and *"Will this size fit me right?"* That uncertainty leads to abandoned carts, guesswork ordering, and costly size- or style-related returns.

**The Solution:** **StyleMatch** brings together an interactive **Outfit Builder (Studio Board)**, a transparent **Size Guide & Fit Confidence Advisor**, and a **closed-loop post-order fit feedback dashboard** inside a crisp, zero-backend fashion storefront—helping shoppers buy complete looks with confidence while giving merchandisers live visibility into sizing pain points.

---

## Key Features

| Feature | Description |
| --- | --- |
| **Interactive Fashion Catalog & Filters** | 20 curated fashion pieces across Tops, Bottoms, Footwear, and Accessories with high-resolution lookbook imagery, INR (`₹`) pricing, MRP discounts, ratings, and real-time filtering by **Category**, **Occasion**, **Budget**, **Size**, and **Search**. |
| **Mix-and-Match Outfit Builder (Studio Board)** | Split-screen Obsidian/Ivory studio board pre-populated with a default 3-piece look so it never starts blank. Supports **Swap**, **Remove** with **1-click Undo toast**, clickable empty slot prompts, live **10% bundle discount** calculation with animated pricing, **`localStorage` saved looks**, and **shareable URL query links** (`?top=...&bottom=...&footwear=...`). |
| **Size Guide & Fit Confidence Advisor** | Enter **Height (cm)**, **Weight (kg)**, and **Fit Preference** (`Slim` / `Regular` / `Relaxed`) to calculate a recommended size (`S / M / L / XL`), an animated **Fit Confidence %** bar, garment-specific explanation, stock-aware fallback, and a full measurement reference table. Accessible as a dedicated tab and slide-over drawer. |
| **Bag, Mock Checkout & Fit Feedback Loop** | Spring-damped slide-over **Bag drawer** and full Checkout view with quantity `+/-`, remove, size & fit confidence tags, automatic 10% bundle discount, and `UPI` / `Card` / `COD` mock payment. Order confirmation includes a post-order fit feedback form (`Perfect Fit`, `Too Tight`, `Too Loose`, `Color Mismatch`, `Style Didn't Match`). |
| **Live Store Insights Dashboard** | Bento-grid merchandising dashboard tracking **Total Orders**, **Avg Fit Confidence %**, **Saved Looks**, and **Perfect Fit Rate %**, paired with animated horizontal breakdown bars for **Top Sizing Issues**, **Occasion Demand**, a **Most-Saved Outfits** leaderboard, and a live feedback stream. |
| **Floating Style Help Chat Widget** | Minimal fashion-editorial illustrated stylist avatar with hover tooltip opening a sleek slide-over drawer. Handles occasion & budget prompts (e.g., *"Office look under ₹3,000"*, *"Party outfit"*) and returns thumbnail recommendation cards with a **1-click "Load in Builder"** action. |

---

## Tech Stack & Architecture

- **Frontend:** React 19, TypeScript 5.8, Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), `Syne` + `Plus Jakarta Sans` (Google Fonts), Lucide Icons
- **Motion:** Framer Motion (scroll-linked hero parallax, staggered `whileInView` reveals, `layoutId` active nav pill, animated chart bars, spring-damped drawers)
- **Persistence & Sharing:** Client-side React Context + `localStorage` + URL `SearchParams`
- **Deployment:** Vercel (static SPA, zero environment variables required)

```text
myntra-smart-outfit-builder/
├── index.html                  # Google Fonts (Syne & Plus Jakarta Sans) & metadata
├── public/
│   └── favicon.svg
├── src/
│   ├── data/
│   │   ├── products.ts         # 20 curated products across 4 categories & 4 occasions
│   │   └── seedData.ts         # Seeded orders, saved looks & feedback for live analytics
│   ├── components/
│   │   ├── Navbar.tsx          # Team announcement strip & sticky dark glass navigation
│   │   ├── Catalog.tsx         # Obsidian parallax hero, filters & 3:4 product grid
│   │   ├── OutfitBuilder.tsx   # Studio Board, quick picker shelf, URL sharing & archive
│   │   ├── SizeAdvisor.tsx     # Dedicated Size Guide tab & slide-over Check Fit drawer
│   │   ├── CartDrawer.tsx      # Spring slide-over shopping bag drawer
│   │   ├── CartCheckout.tsx    # Full bag, mock checkout & post-order fit feedback form
│   │   ├── StoreInsights.tsx   # Live KPI bento grid, animated bars & leaderboard
│   │   ├── StylistChat.tsx     # Illustrated stylist avatar & Style Help drawer
│   │   ├── AnimatedPrice.tsx   # Smooth ticking INR currency counter
│   │   ├── ProductImage.tsx    # Image wrapper with graceful fallback state
│   │   └── Toast.tsx           # Bottom-center toast notifications with Undo support
│   ├── context/
│   │   └── StoreContext.tsx    # Global state, URL hydration, cart, orders & persistence
│   ├── utils/
│   │   ├── sizeCalculator.ts   # Size & fit confidence prediction engine
│   │   ├── stylistEngine.ts    # Occasion & budget rule-based outfit matcher
│   │   ├── motion.ts           # Shared easing curves & drawer spring presets
│   │   ├── storage.ts          # Typed localStorage helpers
│   │   └── format.ts           # INR currency, date & className helpers
│   ├── types/
│   │   └── index.ts            # Shared TypeScript interfaces
│   ├── App.tsx                 # App shell with AnimatePresence tab transitions
│   ├── index.css               # Tailwind v4 @import & custom design tokens
│   └── main.tsx                # Application entry point
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started (Local Setup)

```bash
# 1. Clone the repository
git clone https://github.com/uttakaladebagarnaik/myntra-smart-outfit-builder.git
cd myntra-smart-outfit-builder

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Run type-check and production build
npm run build
```

> **Try Shareable Outfit Links:** Append `?top=top-4&bottom=bot-4&footwear=acc-2` to the app URL to open the Studio Board pre-loaded with an evening party look.

---

## Team — The Cyber Spider

| Member | Role |
| --- | --- |
| **Uttakaladeba Garnaik** | Lead Full-Stack Developer & Deployment |
| **Ashirbada Barik** | UI/UX Testing & Product Data |
| **Aditya Anand** | Documentation & Demo Video |

---

<div align="center">

Built by **Team The Cyber Spider** for **Myntra Campus Hackathon 2026**.<br />
<sub>All product catalogs, orders, and checkout flows are simulated client-side for demonstration purposes.</sub>

</div>
