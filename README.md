# PriceTruth

PriceTruth is a simple, clean website that helps shoppers check if an online discount is actually real. Paste a product link and get an easy-to-read price report showing extra fees, prices on other shopping sites, past price changes, possible reasons for price rises, a Deal Score out of 100, and a short **Buy now or wait?** verdict.

> **Important note about Demo Data**  
> This version of PriceTruth uses realistic **sample (demo) data for 50 products**. It does **not** connect to live shopping websites yet. If you paste any other link, it honestly says **"Live tracking coming soon"** instead of making up fake numbers.

---

## What the report shows

- **Buy now or wait?** — A clear verdict right at the top of the page.
- **Price & extra charges** — Advertised original price, current listed price, and checkout fees (delivery, packaging, setup, or platform fees).
- **Is this discount real?** — Compares the claimed original price against past prices and shows one of three verdicts:
  - **Looks genuine**
  - **Looks inflated**
  - **Not enough data** (for newly launched products with fewer than 30 days tracked)
- **Interactive price history graph** — Shows highest, lowest, average, and recent rises and drops. Hover (or tap on a phone) to check any day.
- **Prices on other shopping sites** — Automatically sorts stores by the **real total cost** (including fees) and highlights the **Best Total**.
- **Price Hike Reasons** — Possible clues (such as an offer ending, seller change, limited stock, higher demand, or added charges), each with evidence and a confidence level (High / Medium / Low). Guesses are never presented as facts.
- **Deal Score (out of 100)** — A transparent score broken down into 4 simple parts so you can see exactly how it was calculated.
- **Light & dark mode** — Click the moon/sun button in the top-right corner.

---

## The 4 files in this folder

You don't need to edit these, but here is what each one does in simple words:

| File | What it does |
| --- | --- |
| `index.html` | The main page layout (the structure of the website). |
| `styles.css` | The design, colors, dark mode, animations, and phone layout. |
| `data.js` | The 50 sample products labeled as Demo data. |
| `app.js` | The brains that calculate prices, draw the chart, and switch screens. |

No login, no database, no API keys, and no extra tools required.

---

## How to open it on your computer

1. Open the `pricetruth` folder.
2. Double-click **`index.html`**.
3. It will open right away in your web browser (Chrome, Safari, Edge, or Firefox).
4. Click any of the **50 sample links** (or filter by verdict / search by product name) to see a full report, or paste any random web link (like `https://www.amazon.in/dp/something`) to test the "Live tracking coming soon" screen.

---

## How to put PriceTruth online for free (GitHub Pages)

You can publish this website on GitHub Pages in about 3 minutes with zero coding:

1. Create a free account (or sign in) at [github.com](https://github.com).
2. Click the **+** button in the top right and choose **New repository**.
3. Name it `pricetruth`, select **Public**, and click **Create repository**.
4. On the next page, click **uploading an existing file**.
5. Drag and drop **all 5 files** (`index.html`, `styles.css`, `data.js`, `app.js`, and `README.md`) into the upload box, then click **Commit changes**.
6. Click **Settings** (near the top of your repository) → **Pages** (on the left menu).
7. Under **Source**, make sure it says **Deploy from a branch**, pick **`main`** and **`/ (root)`**, then click **Save**.
8. Wait about 1–2 minutes and refresh the page. GitHub will show your live website link (it will look like `https://your-username.github.io/pricetruth/`).

---

## Note on honesty & safety

- All 50 products are sample demonstrations labeled **Demo data**.
- Every score, average, highest, lowest, and price change is calculated live from `data.js`.
- PriceTruth never invents results for links it does not track.
