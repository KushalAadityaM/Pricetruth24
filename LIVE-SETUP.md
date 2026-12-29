# PriceTruth Enhanced — Live Setup & Additive Changes

The original 4 core files (`styles.css`, `data.js`, `app.js`, and `README.md`) are kept **100% untouched**, and `index.html` only has 4 additive `<link>` / `<script>` tags.

## What Was Added

1. **100 Demo Products (`data-extra.js`)** — Adds 50 realistic products on top of the original 50 in `data.js` (exact total: **100**).
2. **Google Reviews & Cross-Site Reviews (`reviews-data.js`)** — Adds aggregated ratings, sentiment bars, 5★–1★ distribution, pros/cons, and per-retailer review snippets + direct links for all 100 products (clearly labeled **Demo data** unless live API data is returned).
3. **High Contrast Theme (`enhancements.css` + `enhancements.js`)** — Adds a 3-mode theme switcher (**Light / Dark / High Contrast**) with WCAG AAA-inspired pure-black surfaces, crisp white text, vivid yellow focus/brand accents, and thick 2px borders.
4. **Deal Score + 5-Star Ratings on Main Page Cards** — Every card on the home page now shows both the verdict tag + numeric score (e.g., `Looks genuine • 91/100`) and crisp Deal Score **stars out of 5** (`★★★★½ 4.6/5`). The report gauge also displays the star rating.
5. **Professional Animations (`enhancements.css` + `enhancements.js`)** — Scroll-progress indicator, header elevation on scroll, smooth staggered IntersectionObserver card reveals across all 100 products, SVG price-line draw-in animation, interactive sheen/hover lift, animated 6-step live analysis pipeline, and full `prefers-reduced-motion` support.
6. **Authorised Live-Link Backend (`server/server.js` & `server/server.ps1`)** — Zero-dependency backend (works with Node.js or native Windows PowerShell) implementing:
   - Receive & SSRF-safe validate pasted URL
   - Identify retailer (Amazon.in/com, Flipkart, Croma, Reliance Digital, Vijay Sales, Tata CLiQ, Myntra, Ajio, Nykaa, JioMart, Snapdeal, or generic store)
   - Extract product identifier (ASIN, PID, SKU, style ID, slug)
   - Respect `robots.txt` and never bypass CAPTCHAs/403/429/login walls
   - Fetch authorised live prices & review data (public Schema.org JSON-LD / OpenGraph when permitted + optional env-configured authorised APIs in `.env.example`)
   - Return data in the **exact same schema** as `data.js` with direct retailer links

## Starting the Live Backend

- **Windows (no install needed):** Double-click `Start-PriceTruth.bat` (auto-detects Node.js, otherwise runs `server/server.ps1`).
- **Node.js (macOS/Linux/Windows):** Run `npm start` and open `http://localhost:8787`.
- **Static Demo Mode:** You can still double-click `index.html` directly — all 100 demo products, Google/cross-site reviews, scores, stars, themes, and animations work offline with zero setup.

## Optional Authorised API Keys

See `.env.example` for optional environment variables (`SERPAPI_KEY`, `GOOGLE_CSE_KEY`, `GOOGLE_CSE_CX`, `RAINFOREST_API_KEY`, `KEEPA_API_KEY`, `FLIPKART_AFFILIATE_ID`, `FLIPKART_AFFILIATE_TOKEN`). Without keys, the backend honestly reports when a retailer blocks automated access and still provides the detected retailer, extracted product identifier, and direct retailer & Google review links — never inventing fake live prices.
