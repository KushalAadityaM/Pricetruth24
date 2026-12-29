/**
 * PriceTruth — Demo Product Dataset (50 Realistic Sample Products)
 * ----------------------------------------------------------------
 * All data in this file is clearly labeled sample/demo data so the website
 * works instantly on GitHub Pages (or by double-clicking index.html) with
 * no login, no server, and no API keys.
 *
 * Price histories are generated deterministically from anchor segments so
 * every product shows realistic daily price changes, rises, and drops.
 * All numbers shown in the UI (highest, lowest, average, savings, Deal Score,
 * cross-site sorting, and recent moves) are computed directly from this data.
 */

(function () {
  "use strict";

  // Reference "today" date for demo timelines (ISO YYYY-MM-DD)
  const DEMO_AS_OF = "2026-12-29";

  function daysAgo(n) {
    const d = new Date(DEMO_AS_OF + "T00:00:00");
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }

  /**
   * Build a daily price history ending on DEMO_AS_OF from chronological segments.
   * Each event entry marks an exact date offset back from DEMO_AS_OF.
   */
  function buildHistory(segments, eventOffsets) {
    const totalDays = segments.reduce((sum, seg) => sum + seg.days, 0);
    const endDate = new Date(DEMO_AS_OF + "T00:00:00");
    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - (totalDays - 1));

    const eventsMap = {};
    if (eventOffsets) {
      for (const offset of Object.keys(eventOffsets)) {
        eventsMap[daysAgo(Number(offset))] = eventOffsets[offset];
      }
    }

    const history = [];
    let dayIndex = 0;

    for (const seg of segments) {
      for (let i = 0; i < seg.days; i++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + dayIndex);
        const dateStr = d.toISOString().slice(0, 10);
        const entry = { date: dateStr, price: seg.price };
        if (eventsMap[dateStr]) {
          entry.event = eventsMap[dateStr];
        }
        history.push(entry);
        dayIndex++;
      }
    }
    return history;
  }

  /**
   * Helper to build each product cleanly with consistent structure.
   */
  function makeProduct(cfg) {
    const trackingDays = cfg.segments.reduce((s, x) => s + x.days, 0);
    return {
      id: cfg.id,
      name: cfg.name,
      shortName: cfg.shortName,
      variant: cfg.variant,
      category: cfg.category,
      icon: cfg.icon,
      storeName: cfg.storeName,
      storeDomain: cfg.storeDomain,
      sampleUrl: cfg.sampleUrl,
      matchPaths: cfg.matchPaths,
      currency: "INR",
      advertisedOriginal: cfg.advertisedOriginal,
      currentPrice: cfg.currentPrice,
      extraCharges: cfg.extraCharges,
      trackingDays,
      discountVerdict: cfg.discountVerdict,
      discountExplanation: cfg.discountExplanation,
      buyVerdict: cfg.buyVerdict,
      priceHistory: buildHistory(cfg.segments, cfg.events),
      otherSites: cfg.otherSites,
      hikeReasons: cfg.hikeReasons
    };
  }

  function freeDel(note) {
    return [{ label: "Standard delivery", amount: 0, note: note || "Free delivery" }];
  }

  const DEMO_PRODUCTS = [
    // =========================================================================
    // AUDIO (5 products)
    // =========================================================================
    makeProduct({
      id: "sony-wh1000xm5",
      name: "Sony WH-1000XM5 Wireless Noise-Canceling Headphones",
      shortName: "Sony WH-1000XM5",
      variant: "Black • Over-Ear • 30h Battery",
      category: "Audio",
      icon: "headphones",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B09XS7JWHH",
      matchPaths: ["/dp/b09xs7jwhh"],
      advertisedOriginal: 34990,
      currentPrice: 24990,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "The advertised original price (₹34,990) matches the actual price this product was sold at earlier in the past 6 months. The current price is noticeably below its typical selling price, making this drop look real.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary:
          "This is within ₹500 of the lowest price recorded in the past 6 months, with zero extra charges. A solid time to buy if you already want these headphones."
      },
      segments: [
        { days: 28, price: 34990 }, { days: 24, price: 31990 }, { days: 18, price: 29990 },
        { days: 22, price: 28990 }, { days: 16, price: 27990 }, { days: 12, price: 24490 },
        { days: 18, price: 29490 }, { days: 20, price: 28490 }, { days: 12, price: 26990 },
        { days: 10, price: 24990 }
      ],
      events: { 151: "Dropped from launch price", 71: "Seasonal sale low", 59: "Festival sale ended", 9: "Year-end price drop" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 24990, extraTotal: 0, extraLabel: "Free delivery", seller: "Appario / Brand Authorized", delivery: "1–2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 25490, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 25290, extraTotal: 199, extraLabel: "₹199 express shipping", seller: "Reliance Retail", delivery: "2 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 26490, extraTotal: 49, extraLabel: "₹49 secured packaging", seller: "RetailNet", delivery: "2–4 days" },
        { store: "Vijay Sales", domain: "vijaysales.com", price: 26990, extraTotal: 0, extraLabel: "Free delivery", seller: "Vijay Sales", delivery: "3–4 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Previous sale price bounced back", confidence: "high", evidence: "After dropping to ₹24,490 roughly 10 weeks ago, the price jumped back up to ₹29,490 within a single day — a common pattern when a short festival promotion ends.", note: "Right now, the price has dropped again near that sale level." },
        { type: "seller_change", title: "Higher prices at competing stores", confidence: "medium", evidence: "Two other shopping sites list prices ₹1,500–₹2,000 higher with different third-party sellers.", note: "Different sellers set different prices even for the same box." },
        { type: "demand", title: "Seasonal gifting demand", confidence: "low", evidence: "Audio gear often sees temporary price swings around festive and year-end weeks, though we cannot directly measure how many people are buying.", note: "Possible background factor, not confirmed." }
      ]
    }),

    makeProduct({
      id: "boat-airdopes-141",
      name: "boAt Airdopes 141 ANC True Wireless Earbuds",
      shortName: "boAt Airdopes 141 ANC",
      variant: "Gunmetal Black • 42h Playtime",
      category: "Audio",
      icon: "earbuds",
      storeName: "Flipkart",
      storeDomain: "flipkart.com",
      sampleUrl: "https://www.flipkart.com/boat-airdopes-141-anc/p/itm7a2b3c4",
      matchPaths: ["/boat-airdopes-141-anc/p/itm7a2b3c4"],
      advertisedOriginal: 5990,
      currentPrice: 1799,
      extraCharges: [
        { label: "Delivery fee", amount: 49, note: "Standard shipping" },
        { label: "Secure packaging fee", amount: 5, note: "Non-optional" }
      ],
      discountVerdict: "inflated",
      discountExplanation:
        "The store advertises \"70% off\" from ₹5,990, but over the past 6 months this model never sold anywhere near ₹5,990 — its highest recorded price was ₹1,999. The actual total (₹1,853) is above its usual selling price.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "Despite the big \"70% off\" tag, these earbuds usually sell closer to ₹1,499–₹1,549. Waiting or picking a cheaper store saves money right now."
      },
      segments: [
        { days: 30, price: 1499 }, { days: 22, price: 1599 }, { days: 18, price: 1299 },
        { days: 32, price: 1499 }, { days: 26, price: 1549 }, { days: 18, price: 1399 },
        { days: 16, price: 1699 }, { days: 10, price: 1999 }, { days: 8, price: 1799 }
      ],
      events: { 127: "Lowest 6-month price", 33: "Price rose after sale", 17: "Brief peak price", 7: "Small pullback" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 1449, extraTotal: 0, extraLabel: "Free delivery", seller: "Brand Storefront", delivery: "1–2 days" },
        { store: "Croma", domain: "croma.com", price: 1499, extraTotal: 49, extraLabel: "₹49 delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 1599, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "2–4 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 1799, extraTotal: 54, extraLabel: "₹49 delivery + ₹5 packaging", seller: "Third-party seller", delivery: "3–4 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "charges", title: "Added delivery and packaging fees", confidence: "high", evidence: "₹49 delivery and ₹5 secure packaging raise your real total from ₹1,799 to ₹1,853.", note: "Directly visible on the checkout total." },
        { type: "offer_ending", title: "Regular sale price ended", confidence: "medium", evidence: "It stayed around ₹1,399–₹1,549 for most of 6 months before jumping up to ₹1,999 and settling at ₹1,799.", note: "Budget earbuds frequently drop again during monthly sales." },
        { type: "demand", title: "Higher year-end demand", confidence: "low", evidence: "Gift-priced audio items sometimes cost more in late December, though sales volume isn't public.", note: "Treated as a possible clue only." }
      ]
    }),

    makeProduct({
      id: "apple-airpods-pro-2",
      name: "Apple AirPods Pro (2nd Gen, USB-C MagSafe)",
      shortName: "AirPods Pro (2nd Gen)",
      variant: "White • Active Noise Cancellation",
      category: "Audio",
      icon: "earbuds",
      storeName: "Croma",
      storeDomain: "croma.com",
      sampleUrl: "https://www.croma.com/apple-airpods-pro-2nd-gen-usbc/p/301842",
      matchPaths: ["/apple-airpods-pro-2nd-gen-usbc/p/301842"],
      advertisedOriginal: 24900,
      currentPrice: 18990,
      extraCharges: freeDel("Free doorstep delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹24,900 matches Apple's standard price, and our 6-month history confirms it regularly sold at ₹23,900–₹24,900. Today's ₹18,990 is a genuine markdown close to its half-year low.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Cheapest total across major stores with zero extra fees and a verified discount well below the typical price."
      },
      segments: [
        { days: 34, price: 24900 }, { days: 28, price: 23900 }, { days: 26, price: 22990 },
        { days: 24, price: 21490 }, { days: 18, price: 18490 }, { days: 26, price: 21990 },
        { days: 14, price: 20490 }, { days: 10, price: 18990 }
      ],
      events: { 145: "First slight discount", 67: "Major festival low", 49: "Price bounced back", 9: "Year-end price cut" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 18990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "1–2 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 19499, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "1–2 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 19990, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "2–3 days" },
        { store: "Vijay Sales", domain: "vijaysales.com", price: 19290, extraTotal: 299, extraLabel: "₹299 express shipping", seller: "Vijay Sales", delivery: "2 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Earlier sale rebounded sharply", confidence: "high", evidence: "After hitting ₹18,490 about two months ago, it jumped ₹3,500 back up to ₹21,990 when that promotion closed.", note: "Today's price is back within ₹500 of that low." },
        { type: "demand", title: "Popular gift item swings", confidence: "low", evidence: "Flagship earbuds often fluctuate between stores during gifting months, though live sales volume isn't public.", note: "Possible background factor only." }
      ]
    }),

    makeProduct({
      id: "jbl-flip-6",
      name: "JBL Flip 6 Portable Bluetooth Speaker (IP67)",
      shortName: "JBL Flip 6 Speaker",
      variant: "Squad / Teal • 12h Playtime",
      category: "Audio",
      icon: "headphones",
      storeName: "Reliance Digital",
      storeDomain: "reliancedigital.in",
      sampleUrl: "https://www.reliancedigital.in/jbl-flip-6-bluetooth-speaker/p/492574011",
      matchPaths: ["/jbl-flip-6-bluetooth-speaker/p/492574011"],
      advertisedOriginal: 13999,
      currentPrice: 10999,
      extraCharges: [{ label: "Express shipping", amount: 99, note: "Standard courier charge" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The store shows \"21% off\" from ₹13,999, yet this speaker has mostly sold between ₹8,499 and ₹9,999 over the last 6 months (highest seen: ₹11,499). With ₹99 shipping, you're paying above average.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "It frequently drops below ₹9,000 on Amazon and Croma. Unless you need it today, waiting or checking another store saves ₹1,500+."
      },
      segments: [
        { days: 28, price: 9499 }, { days: 24, price: 8999 }, { days: 20, price: 7999 },
        { days: 32, price: 9299 }, { days: 26, price: 8999 }, { days: 20, price: 9499 },
        { days: 18, price: 11499 }, { days: 12, price: 10999 }
      ],
      events: { 127: "6-month low", 29: "Jump to ₹11,499", 11: "Slight pullback" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 8999, extraTotal: 0, extraLabel: "Free delivery", seller: "Harman Authorized", delivery: "1–2 days" },
        { store: "Croma", domain: "croma.com", price: 9199, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 9499, extraTotal: 49, extraLabel: "₹49 packaging fee", seller: "SuperComNet", delivery: "3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 10999, extraTotal: 99, extraLabel: "₹99 shipping", seller: "Reliance Retail", delivery: "2–4 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Long discount window closed", confidence: "high", evidence: "After spending 5 months between ₹7,999 and ₹9,499, the price jumped ₹2,000 four weeks ago.", note: "Other stores are still running lower prices." },
        { type: "charges", title: "Added shipping fee", confidence: "high", evidence: "₹99 courier fee raises your total from ₹10,999 to ₹11,098.", note: "Directly shown in the checkout summary." },
        { type: "demand", title: "New Year party speaker demand", confidence: "medium", evidence: "Portable outdoor speakers commonly see small price firmness in late December.", note: "Seasonal clue — not confirmed seller strategy." }
      ]
    }),

    makeProduct({
      id: "sennheiser-momentum-4",
      name: "Sennheiser Momentum 4 Wireless Headphones",
      shortName: "Sennheiser Momentum 4",
      variant: "Graphite • 60h Battery • Adaptive ANC",
      category: "Audio",
      icon: "headphones",
      storeName: "Tata CLiQ",
      storeDomain: "tatacliq.com",
      sampleUrl: "https://www.tatacliq.com/sennheiser-momentum-4-wireless/p-mp0000000841",
      matchPaths: ["/sennheiser-momentum-4-wireless/p-mp0000000841"],
      advertisedOriginal: 34990,
      currentPrice: 27990,
      extraCharges: freeDel("Free insured delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹34,990 matches the earlier retail price recorded at the start of our 6-month tracking. Today's price (₹27,990) is a genuine drop, though it has dipped to ₹23,990 before.",
      buyVerdict: {
        action: "caution",
        label: "Fair price — or wait",
        summary: "A real discount and no extra charges, just not the lowest we've seen. Buy now if you want them soon, or wait for another dip near ₹24,000."
      },
      segments: [
        { days: 26, price: 34990 }, { days: 28, price: 31990 }, { days: 26, price: 29990 },
        { days: 18, price: 23990 }, { days: 30, price: 28990 }, { days: 28, price: 27490 },
        { days: 24, price: 27990 }
      ],
      events: { 153: "Price stepped down", 99: "Deepest sale seen", 81: "Back to regular sale range" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 26990, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "1–2 days" },
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 27990, extraTotal: 0, extraLabel: "Free delivery", seller: "Tata CLiQ Direct", delivery: "3–4 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 28990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Big sale low expired", confidence: "high", evidence: "It dropped to ₹23,990 roughly three months ago for 18 days before climbing back to ₹28,990.", note: "Audiophile headphones often cycle back on quarterly sales." },
        { type: "stock", title: "Fewer competing listings", confidence: "low", evidence: "Only 3 major retailers currently stock this Graphite color variant.", note: "Limited seller competition can keep prices steadier." }
      ]
    }),

    // =========================================================================
    // SMARTPHONES (5 products)
    // =========================================================================
    makeProduct({
      id: "iphone-16-128",
      name: "Apple iPhone 16 (128GB, Ultramarine)",
      shortName: "iPhone 16 (128GB)",
      variant: "Ultramarine • 128GB • A18 Chip",
      category: "Smartphones",
      icon: "phone",
      storeName: "Vijay Sales",
      storeDomain: "vijaysales.com",
      sampleUrl: "https://www.vijaysales.com/apple-iphone-16-128gb-ultramarine/p/231904",
      matchPaths: ["/apple-iphone-16-128gb-ultramarine/p/231904"],
      advertisedOriginal: 79900,
      currentPrice: 66900,
      extraCharges: freeDel("Free insured delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹79,900 matches the real launch price seen earlier in our 6-month history. Today's ₹66,900 price is genuinely ₹8,000+ below its typical selling price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Strong verified discount with free insured shipping and the lowest total across major stores — very close to its best tracked price."
      },
      segments: [
        { days: 42, price: 79900 }, { days: 30, price: 76900 }, { days: 26, price: 74900 },
        { days: 20, price: 71900 }, { days: 14, price: 65900 }, { days: 22, price: 72900 },
        { days: 14, price: 69900 }, { days: 12, price: 66900 }
      ],
      events: { 137: "First retail cut", 61: "Lowest tracked price", 47: "Sale ended", 11: "Year-end drop" },
      otherSites: [
        { store: "Vijay Sales", domain: "vijaysales.com", price: 66900, extraTotal: 0, extraLabel: "Free insured delivery", seller: "Vijay Sales", delivery: "1–2 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 67900, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "1–2 days" },
        { store: "Croma", domain: "croma.com", price: 68900, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 67499, extraTotal: 199, extraLabel: "₹199 secured packaging", seller: "TrueComRetail", delivery: "2–3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Earlier sale rebounded", confidence: "high", evidence: "After hitting ₹65,900 two months ago, it jumped back by ₹7,000 once that short offer ended.", note: "Right now it's nearly back to that low." },
        { type: "demand", title: "Popular color variation", confidence: "low", evidence: "New colorways occasionally swing between stores depending on local stock.", note: "General retail pattern, not confirmed." }
      ]
    }),

    makeProduct({
      id: "galaxy-s24-ultra",
      name: "Samsung Galaxy S24 Ultra 5G (256GB)",
      shortName: "Galaxy S24 Ultra",
      variant: "Titanium Gray • 12GB / 256GB",
      category: "Smartphones",
      icon: "phone",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0CS5XW6TN",
      matchPaths: ["/dp/b0cs5xw6tn"],
      advertisedOriginal: 134999,
      currentPrice: 109999,
      extraCharges: [{ label: "Express secure delivery", amount: 149, note: "Signature required" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The listing shows \"19% off\" from ₹1,34,999, but over the past 6 months this model hasn't sold above ₹1,14,999 — its usual price hovered near ₹94,999–₹99,999. Today's total (₹1,10,148) is actually well above average.",
      buyVerdict: {
        action: "wait",
        label: "Wait — overpriced right now",
        summary: "You'd pay around ₹12,000+ more than this phone's typical selling price. Compare cheaper stores below or wait for a price reset."
      },
      segments: [
        { days: 28, price: 99999 }, { days: 26, price: 94999 }, { days: 20, price: 89999 },
        { days: 30, price: 96999 }, { days: 28, price: 94999 }, { days: 22, price: 97999 },
        { days: 14, price: 114999 }, { days: 12, price: 109999 }
      ],
      events: { 125: "Lowest price in 6 months", 25: "Sudden ₹17,000 jump", 11: "Slight drop" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 96999, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 95999, extraTotal: 199, extraLabel: "₹199 shipping", seller: "Reliance Retail", delivery: "2–3 days" },
        { store: "Vijay Sales", domain: "vijaysales.com", price: 97499, extraTotal: 0, extraLabel: "Free delivery", seller: "Vijay Sales", delivery: "3 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 109999, extraTotal: 149, extraLabel: "₹149 express fee", seller: "Third-party seller", delivery: "2–4 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "seller_change", title: "Moved to a third-party seller", confidence: "high", evidence: "The featured seller shifted away from Samsung's authorized storefront right when the price jumped from ₹97,999 to ₹1,14,999.", note: "Check Croma or Reliance Digital before buying." },
        { type: "offer_ending", title: "Festive discount ended", confidence: "high", evidence: "This phone stayed under ₹1,00,000 for 5 consecutive months before spiking 3.5 weeks ago.", note: "Authorized stores are still selling near ₹96k–₹97k." },
        { type: "charges", title: "Added secure delivery fee", confidence: "high", evidence: "₹149 extra fee pushes the total to ₹1,10,148.", note: "Directly verified at checkout." }
      ]
    }),

    makeProduct({
      id: "oneplus-13r",
      name: "OnePlus 13R 5G (12GB / 256GB, New Launch)",
      shortName: "OnePlus 13R 5G",
      variant: "Nebula Noir • Snapdragon 8 Gen 3",
      category: "Smartphones",
      icon: "phone",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0DS13R999",
      matchPaths: ["/dp/b0ds13r999"],
      advertisedOriginal: 44999,
      currentPrice: 42999,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 16 days of price history for this newly released phone. We need at least 30 days of tracked prices before judging if ₹44,999 is a genuine everyday price.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "It's brand new with limited history. You're getting the best current total among sampled stores, though early-launch prices often stay flat for a month."
      },
      segments: [{ days: 10, price: 44999 }, { days: 6, price: 42999 }],
      events: { 15: "Tracking began (launch)", 5: "First small cut seen" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 42999, extraTotal: 0, extraLabel: "Free delivery", seller: "OnePlus Official", delivery: "1–2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 43499, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 43999, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "2–4 days" }
      ],
      hikeReasons: [
        { type: "stock", title: "New launch rollout", confidence: "medium", evidence: "Only 3 major retailers list steady stock so far, with prices clustered within ₹1,000.", note: "Prices typically start fluctuating more after the first 4–6 weeks." }
      ]
    }),

    makeProduct({
      id: "pixel-9a",
      name: "Google Pixel 9a (128GB, Obsidian — New Release)",
      shortName: "Google Pixel 9a",
      variant: "Obsidian • 128GB • Tensor G4",
      category: "Smartphones",
      icon: "phone",
      storeName: "Flipkart",
      storeDomain: "flipkart.com",
      sampleUrl: "https://www.flipkart.com/google-pixel-9a-128gb/p/itm9a128px",
      matchPaths: ["/google-pixel-9a-128gb/p/itm9a128px"],
      advertisedOriginal: 49999,
      currentPrice: 46999,
      extraCharges: [
        { label: "Secured packaging fee", amount: 99, note: "Mandatory for smartphones" },
        { label: "Express delivery", amount: 49, note: "Priority slot" }
      ],
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 12 days of history since this phone went on sale. That isn't enough time to confirm whether ₹49,999 represents a long-term selling price.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "Watch the extra ₹148 packaging and delivery fees — Croma matches the sticker price with free delivery. Give it a few more weeks of tracking if you aren't in a hurry."
      },
      segments: [{ days: 7, price: 49999 }, { days: 5, price: 46999 }],
      events: { 11: "Launch tracking started", 4: "First ₹3,000 drop" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 46999, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 46999, extraTotal: 148, extraLabel: "₹99 packaging + ₹49 shipping", seller: "SuperComNet", delivery: "1–2 days", isCurrentLink: true },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 47999, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "charges", title: "Packaging and shipping fees added", confidence: "high", evidence: "₹99 packaging + ₹49 express shipping push your total to ₹47,147 while Croma charges ₹46,999 all-in.", note: "Directly visible on checkout." },
        { type: "stock", title: "Early-launch supply limits", confidence: "medium", evidence: "Limited color and storage options are currently listed across only 3 stores.", note: "New Pixel releases often see steadier pricing early on." }
      ]
    }),

    makeProduct({
      id: "nothing-phone-2a-plus",
      name: "Nothing Phone (2a) Plus (8GB / 256GB)",
      shortName: "Nothing Phone (2a) Plus",
      variant: "Metallic Grey • 50MP Dual Camera",
      category: "Smartphones",
      icon: "phone",
      storeName: "Flipkart",
      storeDomain: "flipkart.com",
      sampleUrl: "https://www.flipkart.com/nothing-phone-2a-plus-256/p/itm2aplus9",
      matchPaths: ["/nothing-phone-2a-plus-256/p/itm2aplus9"],
      advertisedOriginal: 29999,
      currentPrice: 23499,
      extraCharges: [{ label: "Secured packaging fee", amount: 59, note: "Phone box seal" }],
      discountVerdict: "genuine",
      discountExplanation:
        "₹29,999 matches the actual selling price recorded in the first month of our 6-month history. Today's ₹23,558 total is clearly below its average price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "A verified discount close to its 6-month low, even with the small ₹59 packaging fee included."
      },
      segments: [
        { days: 28, price: 29999 }, { days: 28, price: 27999 }, { days: 24, price: 26499 },
        { days: 20, price: 22999 }, { days: 30, price: 25999 }, { days: 28, price: 24999 },
        { days: 22, price: 23499 }
      ],
      events: { 151: "Price reduced", 99: "Lowest price seen", 79: "Rebounded after sale", 21: "Year-end discount" },
      otherSites: [
        { store: "Flipkart", domain: "flipkart.com", price: 23499, extraTotal: 59, extraLabel: "₹59 packaging fee", seller: "Official Partner", delivery: "2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 24499, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Vijay Sales", domain: "vijaysales.com", price: 24999, extraTotal: 0, extraLabel: "Free delivery", seller: "Vijay Sales", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "charges", title: "Small packaging fee at checkout", confidence: "high", evidence: "₹59 secured packaging fee moves the total from ₹23,499 to ₹23,558.", note: "Still cheaper overall than Croma and Vijay Sales." },
        { type: "offer_ending", title: "Earlier flash sale ended", confidence: "medium", evidence: "It previously touched ₹22,999 for 20 days before climbing ₹3,000 back up.", note: "Today's price is only ₹500 above that low." }
      ]
    }),

    // =========================================================================
    // LAPTOPS & TABLETS (5 products)
    // =========================================================================
    makeProduct({
      id: "macbook-air-m3",
      name: 'Apple MacBook Air 13" (M3, 16GB RAM, 256GB SSD)',
      shortName: 'MacBook Air 13" M3',
      variant: "Midnight • 16GB / 256GB",
      category: "Laptops & Tablets",
      icon: "laptop",
      storeName: "Reliance Digital",
      storeDomain: "reliancedigital.in",
      sampleUrl: "https://www.reliancedigital.in/apple-macbook-air-m3-16gb/p/494493120",
      matchPaths: ["/apple-macbook-air-m3-16gb/p/494493120"],
      advertisedOriginal: 114900,
      currentPrice: 94990,
      extraCharges: freeDel("Free insured delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹1,14,900 matches Apple's standard launch price, and this laptop actually sold at that level earlier in our 6-month history. Today's price (₹94,990) is ₹10,500+ below its typical selling price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Strong, verified discount at the best total price across major stores, with zero extra charges. Only ₹1,000 above the lowest price seen."
      },
      segments: [
        { days: 40, price: 114900 }, { days: 30, price: 109900 }, { days: 25, price: 104900 },
        { days: 18, price: 99990 }, { days: 14, price: 93990 }, { days: 24, price: 104900 },
        { days: 17, price: 99990 }, { days: 12, price: 94990 }
      ],
      events: { 139: "First regular discount", 66: "Lowest price recorded", 52: "Returned to normal range", 11: "Year-end price drop" },
      otherSites: [
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 94990, extraTotal: 0, extraLabel: "Free insured delivery", seller: "Reliance Retail", delivery: "2 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 95990, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "1–2 days" },
        { store: "Croma", domain: "croma.com", price: 97490, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Vijay Sales", domain: "vijaysales.com", price: 96990, extraTotal: 499, extraLabel: "₹499 priority delivery", seller: "Vijay Sales", delivery: "1–2 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Brief rebound after an earlier sale", confidence: "high", evidence: "After hitting ₹93,990 two months ago, the price quickly rose back by ₹10,910 once that short sale closed.", note: "Shows why strong laptop drops don't always last." },
        { type: "demand", title: "Steady year-end laptop demand", confidence: "low", evidence: "Holiday weeks often trigger shifting discounts across retailers, though exact inventory isn't public.", note: "Possible background factor only." }
      ]
    }),

    makeProduct({
      id: "lenovo-yoga-slim-7i",
      name: 'Lenovo Yoga Slim 7i (Intel Core Ultra 5, 16GB / 512GB)',
      shortName: "Lenovo Yoga Slim 7i",
      variant: "Luna Grey • OLED Display • 14\"",
      category: "Laptops & Tablets",
      icon: "laptop",
      storeName: "Croma",
      storeDomain: "croma.com",
      sampleUrl: "https://www.croma.com/lenovo-yoga-slim-7i-ultra5/p/305621",
      matchPaths: ["/lenovo-yoga-slim-7i-ultra5/p/305621"],
      advertisedOriginal: 108990,
      currentPrice: 82990,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "inflated",
      discountExplanation:
        "The listing highlights \"24% off\" from ₹1,08,990, yet this laptop never sold above ₹88,990 over the last 6 months. Its usual selling price sat near ₹75,000–₹78,000.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "You can normally buy this laptop around ₹75,000–₹77,000. Wait or check Amazon.in below to avoid overpaying."
      },
      segments: [
        { days: 30, price: 78990 }, { days: 26, price: 74990 }, { days: 20, price: 71990 },
        { days: 34, price: 76990 }, { days: 28, price: 75990 }, { days: 18, price: 77990 },
        { days: 14, price: 88990 }, { days: 10, price: 82990 }
      ],
      events: { 123: "Lowest tracked price", 23: "Sharp ₹11,000 jump", 9: "Partial drop" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 76490, extraTotal: 0, extraLabel: "Free delivery", seller: "Lenovo Authorized", delivery: "2 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 77990, extraTotal: 299, extraLabel: "₹299 express shipping", seller: "Reliance Retail", delivery: "2–3 days" },
        { store: "Croma", domain: "croma.com", price: 82990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Standard sale pricing ended", confidence: "high", evidence: "After staying below ₹79,000 for 5 months, it jumped ₹11,000 three weeks ago.", note: "Amazon.in still lists it ₹6,500 lower." },
        { type: "stock", title: "Possible low stock on this config", confidence: "medium", evidence: "Two stores show slightly higher prices on the 16GB/512GB OLED variant compared to last month.", note: "Warehouse counts aren't public, so this stays a likely clue." }
      ]
    }),

    makeProduct({
      id: "asus-rog-zephyrus-g14",
      name: 'ASUS ROG Zephyrus G14 OLED (Ryzen 9, RTX 4060)',
      shortName: "ROG Zephyrus G14",
      variant: "Eclipse Gray • 16GB / 1TB SSD",
      category: "Laptops & Tablets",
      icon: "laptop",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0CZG14RTX",
      matchPaths: ["/dp/b0czg14rtx"],
      advertisedOriginal: 184990,
      currentPrice: 152990,
      extraCharges: freeDel("Free insured delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹1,84,990 matches the real high recorded earlier in our 6-month history. Today's ₹1,52,990 is a genuine ₹13,000+ saving versus its average price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Verified discount within ₹3,000 of its 6-month low, with free insured delivery and the best total among major retailers."
      },
      segments: [
        { days: 32, price: 184990 }, { days: 28, price: 174990 }, { days: 24, price: 168990 },
        { days: 20, price: 149990 }, { days: 30, price: 166990 }, { days: 26, price: 159990 },
        { days: 20, price: 152990 }
      ],
      events: { 147: "Stepped down from MRP", 95: "Best price recorded", 75: "Sale closed", 19: "Year-end discount" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 152990, extraTotal: 0, extraLabel: "Free delivery", seller: "ASUS Official Store", delivery: "2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 156990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "3–4 days" },
        { store: "Vijay Sales", domain: "vijaysales.com", price: 158490, extraTotal: 0, extraLabel: "Free delivery", seller: "Vijay Sales", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Previous mega-sale ended", confidence: "high", evidence: "Dropped to ₹1,49,990 roughly three months ago for 20 days before bouncing back ₹17,000.", note: "Right now it's nearly back down to that level." },
        { type: "demand", title: "Creator & gaming season interest", confidence: "low", evidence: "High-end OLED gaming laptops often shift prices around festive/year-end weeks.", note: "Possible background clue only." }
      ]
    }),

    makeProduct({
      id: "ipad-air-11-m2",
      name: 'Apple iPad Air 11" (M2, Wi-Fi, 128GB)',
      shortName: 'iPad Air 11" M2',
      variant: "Starlight • 128GB • Liquid Retina",
      category: "Laptops & Tablets",
      icon: "tablet",
      storeName: "Reliance Digital",
      storeDomain: "reliancedigital.in",
      sampleUrl: "https://www.reliancedigital.in/apple-ipad-air-11-m2-128gb/p/494420881",
      matchPaths: ["/apple-ipad-air-11-m2-128gb/p/494420881"],
      advertisedOriginal: 59900,
      currentPrice: 52900,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹59,900 matches Apple's standard price seen earlier in our 6-month history. Today's price is genuinely discounted, though it dipped slightly lower during a major sale.",
      buyVerdict: {
        action: "caution",
        label: "Fair price — or wait",
        summary: "Good honest price with zero fees, just ₹3,000 above its 6-month low. Buy now if you need a tablet for work or study, or wait for the next sale."
      },
      segments: [
        { days: 30, price: 59900 }, { days: 28, price: 56900 }, { days: 24, price: 54900 },
        { days: 18, price: 49900 }, { days: 30, price: 54900 }, { days: 28, price: 53900 },
        { days: 22, price: 52900 }
      ],
      events: { 149: "First price dip", 97: "Festival low", 79: "Returned to ₹54,900" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 51900, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "1–2 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 52900, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 53490, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Short festival offer ended", confidence: "high", evidence: "It dropped to ₹49,900 for 18 days three months ago before climbing back to ₹54,900.", note: "Amazon.in is currently ₹1,000 cheaper." }
      ]
    }),

    makeProduct({
      id: "galaxy-tab-s10-fe",
      name: 'Samsung Galaxy Tab S10 FE (10.9", Wi-Fi, 128GB)',
      shortName: "Galaxy Tab S10 FE",
      variant: "Silver • S Pen Included • New Launch",
      category: "Laptops & Tablets",
      icon: "tablet",
      storeName: "Croma",
      storeDomain: "croma.com",
      sampleUrl: "https://www.croma.com/samsung-galaxy-tab-s10-fe-128gb/p/310205",
      matchPaths: ["/samsung-galaxy-tab-s10-fe-128gb/p/310205"],
      advertisedOriginal: 42999,
      currentPrice: 39999,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We have only tracked this new tablet for 15 days. That's too short to verify whether ₹42,999 was ever a steady selling price.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "Brand-new model with zero extra fees, matching the best total among stores — just wait for more history if you want to be sure of a bargain."
      },
      segments: [{ days: 9, price: 42999 }, { days: 6, price: 39999 }],
      events: { 14: "Launch tracking started", 5: "First ₹3,000 cut" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 39999, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 39999, extraTotal: 0, extraLabel: "Free delivery", seller: "Samsung Authorized", delivery: "1–2 days" },
        { store: "Vijay Sales", domain: "vijaysales.com", price: 40999, extraTotal: 0, extraLabel: "Free delivery", seller: "Vijay Sales", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "stock", title: "Early-launch retail availability", confidence: "medium", evidence: "All major stores launched within ₹1,000 of each other over the past two weeks.", note: "Common pattern for newly introduced tablets." }
      ]
    }),

    // =========================================================================
    // HOME & APPLIANCES (5 products)
    // =========================================================================
    makeProduct({
      id: "dyson-washg1",
      name: "Dyson WashG1 Cordless Wet Floor Cleaner",
      shortName: "Dyson WashG1",
      variant: "Matte Black / Blue • New Launch",
      category: "Home & Appliances",
      icon: "home",
      storeName: "Croma",
      storeDomain: "croma.com",
      sampleUrl: "https://www.croma.com/dyson-washg1-wet-floor-cleaner/p/309412",
      matchPaths: ["/dyson-washg1-wet-floor-cleaner/p/309412"],
      advertisedOriginal: 64900,
      currentPrice: 59900,
      extraCharges: [
        { label: "Express delivery", amount: 299, note: "Large appliance shipping" },
        { label: "Home setup & demo", amount: 199, note: "Optional add-on pre-selected" }
      ],
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 14 days of price history because this model is newly launched. We need at least 30 days of tracked prices before saying whether ₹64,900 is genuine or inflated.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "With only 2 weeks of data we can't verify if ₹59,900 is a real bargain. Uncheck the optional ₹199 setup fee if you don't need it."
      },
      segments: [{ days: 9, price: 64900 }, { days: 5, price: 59900 }],
      events: { 13: "Tracking began (launch)", 4: "First price cut seen" },
      otherSites: [
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 59900, extraTotal: 0, extraLabel: "Free delivery", seller: "Brand Authorized", delivery: "3–5 days" },
        { store: "Croma", domain: "croma.com", price: 59900, extraTotal: 498, extraLabel: "₹299 delivery + ₹199 setup", seller: "Croma Direct", delivery: "2–3 days", isCurrentLink: true },
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 62900, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Partner", delivery: "4–6 days" }
      ],
      hikeReasons: [
        { type: "charges", title: "Delivery and pre-selected setup add-on", confidence: "high", evidence: "₹299 shipping and a ₹199 home-setup add-on raise your total to ₹60,398, even though the sticker matches Reliance Digital.", note: "Check cart options carefully before paying." },
        { type: "stock", title: "Limited early-launch stock", confidence: "medium", evidence: "Only 3 major stores carry this model so far, and Tata CLiQ lists a longer dispatch window.", note: "New releases often stay near launch price until wider stock arrives." }
      ]
    }),

    makeProduct({
      id: "lg-7kg-washing-machine",
      name: "LG 7 kg 5-Star Front Load Washing Machine (Inverter)",
      shortName: "LG 7kg Front Load Washer",
      variant: "Middle Black • Steam Wash • Direct Drive",
      category: "Home & Appliances",
      icon: "home",
      storeName: "Reliance Digital",
      storeDomain: "reliancedigital.in",
      sampleUrl: "https://www.reliancedigital.in/lg-7kg-front-load-washer/p/491959112",
      matchPaths: ["/lg-7kg-front-load-washer/p/491959112"],
      advertisedOriginal: 42990,
      currentPrice: 28990,
      extraCharges: freeDel("Free delivery & standard demo"),
      discountVerdict: "genuine",
      discountExplanation:
        "This washer genuinely sold near ₹36,990–₹39,990 earlier in our 6-month history. Today's ₹28,990 is a verified discount below its usual price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Best total across major appliance stores, free delivery and standard demo included, and within ₹1,000 of its 6-month low."
      },
      segments: [
        { days: 28, price: 39990 }, { days: 26, price: 36990 }, { days: 26, price: 33990 },
        { days: 22, price: 31990 }, { days: 18, price: 27990 }, { days: 26, price: 32990 },
        { days: 20, price: 30490 }, { days: 14, price: 28990 }
      ],
      events: { 151: "Price reduced", 77: "Lowest festival price", 59: "Bounced back to ₹32,990", 13: "Year-end cut" },
      otherSites: [
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 28990, extraTotal: 0, extraLabel: "Free delivery & demo", seller: "Reliance Retail", delivery: "2–4 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 29490, extraTotal: 0, extraLabel: "Free delivery", seller: "LG Authorized", delivery: "2–3 days" },
        { store: "Croma", domain: "croma.com", price: 29190, extraTotal: 599, extraLabel: "₹599 installation fee", seller: "Croma Direct", delivery: "2–4 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 29990, extraTotal: 199, extraLabel: "₹199 handling fee", seller: "OmniTechRetail", delivery: "3–5 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Previous festival low ended", confidence: "high", evidence: "It dropped to ₹27,990 about two months ago before jumping back ₹5,000.", note: "Right now it's nearly back to that sale level." },
        { type: "charges", title: "Watch installation fees elsewhere", confidence: "medium", evidence: "Croma charges ₹599 extra for installation while Reliance Digital includes standard demo free.", note: "Always compare the installed total cost." }
      ]
    }),

    makeProduct({
      id: "eureka-forbes-robovac",
      name: "Eureka Forbes Lvac Voice Nuo Robotic Vacuum",
      shortName: "Eureka Forbes Robo Vac",
      variant: "Black • LiDAR • Wet & Dry Mop",
      category: "Home & Appliances",
      icon: "home",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0DFROBO22",
      matchPaths: ["/dp/b0dfrobo22"],
      advertisedOriginal: 39999,
      currentPrice: 23999,
      extraCharges: [{ label: "Bulky item delivery", amount: 149, note: "Standard shipping" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The store highlights \"40% off\" from ₹39,999, but over 6 months this robot vacuum never sold above ₹25,499 — usually sitting around ₹18,999–₹20,999.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "Around ₹3,500+ above its usual selling price. Wait for a sale closer to ₹18,500–₹19,500 or pick Croma below."
      },
      segments: [
        { days: 30, price: 20499 }, { days: 24, price: 19499 }, { days: 22, price: 17999 },
        { days: 30, price: 19999 }, { days: 26, price: 19499 }, { days: 22, price: 20999 },
        { days: 14, price: 25499 }, { days: 12, price: 23999 }
      ],
      events: { 125: "6-month low", 25: "Price jumped ₹4,500", 11: "Small dip" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 19999, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "3 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 20499, extraTotal: 99, extraLabel: "₹99 handling fee", seller: "Authorized Seller", delivery: "3–5 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 23999, extraTotal: 149, extraLabel: "₹149 delivery", seller: "Third-party seller", delivery: "3–4 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "seller_change", title: "Higher-priced third-party listing", confidence: "high", evidence: "The main brand listing rotated to a third-party seller right as the price jumped from ₹20,999 to ₹25,499.", note: "Croma still offers the model at ₹19,999." },
        { type: "charges", title: "Extra delivery charge", confidence: "high", evidence: "₹149 bulky delivery fee pushes the total to ₹24,148.", note: "Visible at checkout." }
      ]
    }),

    makeProduct({
      id: "havells-bldc-fan",
      name: "Havells Ambrose 1200mm BLDC Ceiling Fan",
      shortName: "Havells BLDC Fan",
      variant: "Espresso Brown • Remote Controlled",
      category: "Home & Appliances",
      icon: "home",
      storeName: "Flipkart",
      storeDomain: "flipkart.com",
      sampleUrl: "https://www.flipkart.com/havells-ambrose-bldc-1200/p/itm7bldcfn",
      matchPaths: ["/havells-ambrose-bldc-1200/p/itm7bldcfn"],
      advertisedOriginal: 6290,
      currentPrice: 3699,
      extraCharges: [{ label: "Delivery & handling", amount: 79, note: "Standard shipping" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The listing shows \"41% off\" from ₹6,290, yet its highest recorded price in 6 months was ₹3,999 and its typical selling price is near ₹3,199–₹3,399.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a better price",
        summary: "With ₹79 shipping added, the total (₹3,778) is higher than its usual selling price. Check Amazon.in below or wait for a drop."
      },
      segments: [
        { days: 28, price: 3299 }, { days: 26, price: 3199 }, { days: 22, price: 2999 },
        { days: 30, price: 3299 }, { days: 26, price: 3399 }, { days: 22, price: 3499 },
        { days: 14, price: 3999 }, { days: 12, price: 3699 }
      ],
      events: { 125: "6-month low", 25: "Price peak at ₹3,999", 11: "Dropped ₹300" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 3299, extraTotal: 0, extraLabel: "Free delivery", seller: "Havells Official", delivery: "2 days" },
        { store: "Croma", domain: "croma.com", price: 3399, extraTotal: 49, extraLabel: "₹49 shipping", seller: "Croma Direct", delivery: "3 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 3699, extraTotal: 79, extraLabel: "₹79 delivery", seller: "Third-party seller", delivery: "3–4 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "charges", title: "Extra delivery & handling fee", confidence: "high", evidence: "₹79 shipping moves the cost from ₹3,699 to ₹3,778.", note: "Amazon.in offers free delivery at ₹3,299." },
        { type: "offer_ending", title: "Off-season discount ended", confidence: "medium", evidence: "Prices stayed near ₹2,999–₹3,399 for most of 6 months before rising recently.", note: "BLDC fans frequently drop again during monthly sales." }
      ]
    }),

    makeProduct({
      id: "sharp-dehumidifier",
      name: "Sharp 16L Air Dehumidifier (DW-E16FA)",
      shortName: "Sharp 16L Dehumidifier",
      variant: "White • Plasmacluster • New Listing",
      category: "Home & Appliances",
      icon: "home",
      storeName: "Tata CLiQ",
      storeDomain: "tatacliq.com",
      sampleUrl: "https://www.tatacliq.com/sharp-dehumidifier-dw-e16fa/p-mp0000001420",
      matchPaths: ["/sharp-dehumidifier-dw-e16fa/p-mp0000001420"],
      advertisedOriginal: 34990,
      currentPrice: 28990,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 19 days of tracking for this listing so far — not enough to confirm whether ₹34,990 is a genuine typical price.",
      buyVerdict: {
        action: "caution",
        label: "Good sign, but limited history",
        summary: "Tata CLiQ matches the lowest current total with zero extra fees, though we recommend waiting for more history if it isn't urgent."
      },
      segments: [{ days: 11, price: 32990 }, { days: 8, price: 28990 }],
      events: { 18: "Tracking started", 7: "₹4,000 drop recorded" },
      otherSites: [
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 28990, extraTotal: 0, extraLabel: "Free delivery", seller: "Sharp Authorized", delivery: "3–5 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 29490, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "2–4 days" },
        { store: "Croma", domain: "croma.com", price: 29990, extraTotal: 299, extraLabel: "₹299 delivery", seller: "Croma Direct", delivery: "3–4 days" }
      ],
      hikeReasons: [
        { type: "stock", title: "Niche appliance with few sellers", confidence: "medium", evidence: "Only 3 major retailers carry this exact 16L model right now.", note: "Specialty appliances change prices less frequently." }
      ]
    }),

    // =========================================================================
    // KITCHEN (5 products)
    // =========================================================================
    makeProduct({
      id: "philips-air-fryer",
      name: "Philips Digital Air Fryer HD9252/90 (4.1L)",
      shortName: "Philips Air Fryer 4.1L",
      variant: "Black • Rapid Air Technology • Touch Panel",
      category: "Kitchen",
      icon: "kitchen",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B097RJ867P",
      matchPaths: ["/dp/b097rj867p"],
      advertisedOriginal: 11995,
      currentPrice: 8490,
      extraCharges: [{ label: "Standard delivery", amount: 99, note: "Added for bulky box" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The listing shows \"29% off\" from ₹11,995, but this air fryer has not sold near ₹11,995 in the last 6 months (highest seen: ₹8,799). Even worse, it recently jumped sharply from ₹6,799.",
      buyVerdict: {
        action: "wait",
        label: "Wait — price just spiked",
        summary: "You'd pay around ₹1,400 more than its usual price here. Buy from a cheaper store below or wait for it to return near ₹6,500–₹7,000."
      },
      segments: [
        { days: 32, price: 7299 }, { days: 24, price: 6999 }, { days: 20, price: 5999 },
        { days: 34, price: 7199 }, { days: 28, price: 6899 }, { days: 20, price: 6799 },
        { days: 12, price: 8799 }, { days: 10, price: 8490 }
      ],
      events: { 123: "Deep discount low", 21: "Sharp ₹2,000 jump", 9: "Small drop to ₹8,490" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 6999, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 6890, extraTotal: 149, extraLabel: "₹149 shipping", seller: "Reliance Retail", delivery: "3–4 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 7199, extraTotal: 69, extraLabel: "₹69 delivery + fee", seller: "KitchenMart", delivery: "2–4 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 8490, extraTotal: 99, extraLabel: "₹99 delivery", seller: "Third-party seller", delivery: "3 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "seller_change", title: "Switch to a third-party seller", confidence: "high", evidence: "The lowest listing shifted from the brand-authorized store to a smaller third-party seller right when the price spiked to ₹8,799.", note: "Common when the main seller temporarily sells out." },
        { type: "offer_ending", title: "Long-running discount ended", confidence: "high", evidence: "It stayed between ₹5,999 and ₹7,299 for nearly 5 months before jumping ₹2,000 three weeks ago.", note: "Competing stores like Croma are still near ₹6,999." },
        { type: "stock", title: "Possible low stock at the main store", confidence: "medium", evidence: "Automated listings often move to pricier backup sellers when main stock thins out.", note: "We can't see exact warehouse counts." },
        { type: "charges", title: "Added shipping fee", confidence: "high", evidence: "A ₹99 delivery fee pushes the total to ₹8,589, whereas Croma offers free delivery at ₹6,999.", note: "Directly verified from checkout." }
      ]
    }),

    makeProduct({
      id: "prestige-induction-pic20",
      name: "Prestige PIC 20.0 1600W Induction Cooktop",
      shortName: "Prestige PIC 20 Cooktop",
      variant: "Black • Push Button • Indian Menu",
      category: "Kitchen",
      icon: "kitchen",
      storeName: "Flipkart",
      storeDomain: "flipkart.com",
      sampleUrl: "https://www.flipkart.com/prestige-pic-20-induction/p/itmpic2000",
      matchPaths: ["/prestige-pic-20-induction/p/itmpic2000"],
      advertisedOriginal: 3295,
      currentPrice: 1849,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹3,295 matches the real upper price range recorded early in our history (₹2,995 peak). Today's ₹1,849 is below its usual 6-month average price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Great everyday price with zero extra fees — close to its 6-month low of ₹1,699."
      },
      segments: [
        { days: 24, price: 2995 }, { days: 28, price: 2499 }, { days: 28, price: 2299 },
        { days: 24, price: 1699 }, { days: 30, price: 2199 }, { days: 26, price: 2049 },
        { days: 20, price: 1849 }
      ],
      events: { 155: "Normal retail cut", 103: "Best price recorded", 79: "Returned above ₹2,100" },
      otherSites: [
        { store: "Flipkart", domain: "flipkart.com", price: 1849, extraTotal: 0, extraLabel: "Free delivery", seller: "Prestige Authorized", delivery: "2 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 1899, extraTotal: 0, extraLabel: "Free delivery", seller: "RetailEZ", delivery: "1–2 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 1999, extraTotal: 49, extraLabel: "₹49 shipping", seller: "Reliance Retail", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Previous flash low rebounded", confidence: "medium", evidence: "It briefly hit ₹1,699 three months ago before settling back near ₹2,049–₹2,199.", note: "Right now it's only ₹150 above that low." }
      ]
    }),

    makeProduct({
      id: "nespresso-essenza-mini",
      name: "Nespresso Essenza Mini Espresso Machine",
      shortName: "Nespresso Essenza Mini",
      variant: "Piano Black • 19 Bar • Compact",
      category: "Kitchen",
      icon: "kitchen",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B074736NSP",
      matchPaths: ["/dp/b074736nsp"],
      advertisedOriginal: 18990,
      currentPrice: 14990,
      extraCharges: [{ label: "Courier shipping", amount: 149, note: "Fragile box handling" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The store highlights \"21% off\" from ₹18,990, but over 6 months this machine usually sold around ₹11,990–₹13,490 and peaked at ₹15,490.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "Around ₹2,000+ higher than its typical price, plus ₹149 shipping. Check Tata CLiQ below or wait for a better sale."
      },
      segments: [
        { days: 28, price: 12990 }, { days: 26, price: 12490 }, { days: 22, price: 11490 },
        { days: 30, price: 12990 }, { days: 28, price: 12990 }, { days: 22, price: 13490 },
        { days: 14, price: 15490 }, { days: 10, price: 14990 }
      ],
      events: { 125: "6-month low", 23: "Price climbed ₹2,000", 9: "Slight dip" },
      otherSites: [
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 12990, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Partner", delivery: "3–4 days" },
        { store: "Croma", domain: "croma.com", price: 13490, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 14990, extraTotal: 149, extraLabel: "₹149 fragile shipping", seller: "Third-party importer", delivery: "4–5 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "seller_change", title: "Listed by a third-party importer", confidence: "high", evidence: "Imported coffee machines often jump in price when official stock rotates out.", note: "Tata CLiQ currently offers it ₹2,149 cheaper all-in." },
        { type: "charges", title: "Added fragile shipping fee", confidence: "high", evidence: "₹149 courier fee brings your total to ₹15,139.", note: "Verified on checkout breakdown." }
      ]
    }),

    makeProduct({
      id: "bosch-mixer-1000w",
      name: "Bosch TrueMixx Pro 1000W Mixer Grinder",
      shortName: "Bosch 1000W Mixer",
      variant: "Black • 4 Jars • Stone Pounding Blade",
      category: "Kitchen",
      icon: "kitchen",
      storeName: "Croma",
      storeDomain: "croma.com",
      sampleUrl: "https://www.croma.com/bosch-truemixx-pro-1000w/p/248911",
      matchPaths: ["/bosch-truemixx-pro-1000w/p/248911"],
      advertisedOriginal: 10990,
      currentPrice: 6799,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "This mixer sold at ₹9,990 earlier in our 6-month history, so the advertised original (₹10,990) is plausible and today's ₹6,799 is genuinely below average.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Solid verified price with zero extra fees — just ₹300 above its 6-month low."
      },
      segments: [
        { days: 26, price: 9990 }, { days: 26, price: 8990 }, { days: 24, price: 7999 },
        { days: 20, price: 6499 }, { days: 32, price: 7699 }, { days: 28, price: 7299 },
        { days: 24, price: 6799 }
      ],
      events: { 153: "Price stepped down", 103: "Lowest price recorded", 83: "Sale ended" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 6799, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 6899, extraTotal: 0, extraLabel: "Free delivery", seller: "Bosch Authorized", delivery: "1–2 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 6699, extraTotal: 199, extraLabel: "₹199 shipping", seller: "Reliance Retail", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "charges", title: "Lower sticker elsewhere has shipping", confidence: "high", evidence: "Reliance Digital lists ₹6,699 but adds ₹199 shipping (₹6,898 total), making Croma (₹6,799) cheaper overall.", note: "Good example of why comparing totals matters." }
      ]
    }),

    makeProduct({
      id: "instant-pot-duo-7in1",
      name: "Instant Pot Duo 7-in-1 Electric Pressure Cooker (6 Qt)",
      shortName: "Instant Pot Duo 6 Qt",
      variant: "Stainless Steel • 2026 Edition • New",
      category: "Kitchen",
      icon: "kitchen",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0INSTDUO6",
      matchPaths: ["/dp/b0instduo6"],
      advertisedOriginal: 14999,
      currentPrice: 10999,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 21 days of tracking for this updated 2026 edition. Wait until we gather 30+ days before judging if ₹14,999 is a real reference price.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "Amazon.in does have the lowest total with free shipping right now, just keep the short 21-day price history in mind."
      },
      segments: [{ days: 12, price: 12999 }, { days: 9, price: 10999 }],
      events: { 20: "Tracking began", 8: "First ₹2,000 drop" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 10999, extraTotal: 0, extraLabel: "Free delivery", seller: "Instant Brands Official", delivery: "2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 11499, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "3 days" },
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 11999, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Partner", delivery: "4 days" }
      ],
      hikeReasons: [
        { type: "stock", title: "Freshly stocked 2026 version", confidence: "medium", evidence: "Older Instant Pot editions fluctuated more, while this new listing only has 3 weeks of observations.", note: "We'll know more once a full month passes." }
      ]
    }),

    // =========================================================================
    // TV & DISPLAY (4 products)
    // =========================================================================
    makeProduct({
      id: "samsung-55-crystal-tv",
      name: 'Samsung 55" Crystal 4K Vivid Pro Smart TV',
      shortName: 'Samsung 55" 4K TV',
      variant: "55 inch • 4K UHD • Crystal Processor",
      category: "TV & Display",
      icon: "tv",
      storeName: "Tata CLiQ",
      storeDomain: "tatacliq.com",
      sampleUrl: "https://www.tatacliq.com/samsung-55-crystal-4k-vivid-pro/p-mp0000000219",
      matchPaths: ["/samsung-55-crystal-4k-vivid-pro/p-mp0000000219"],
      advertisedOriginal: 54900,
      currentPrice: 43990,
      extraCharges: [
        { label: "Standard delivery", amount: 0, note: "Free doorstep delivery" },
        { label: "Wall-mount kit", amount: 499, note: "Added at checkout if needed" }
      ],
      discountVerdict: "genuine",
      discountExplanation:
        "The ₹54,900 original price is realistic — this TV sold at ₹52,990 earlier in the last 6 months. Today's price is genuinely discounted, though it sits right around its usual selling average.",
      buyVerdict: {
        action: "caution",
        label: "Fair price — or wait",
        summary: "Not a bad deal, just not its best price. It has dipped to ₹39,990 before. Buy now if you need a TV soon, or wait for the next major sale."
      },
      segments: [
        { days: 25, price: 52990 }, { days: 30, price: 47990 }, { days: 26, price: 45990 },
        { days: 18, price: 39990 }, { days: 32, price: 44990 }, { days: 27, price: 42990 },
        { days: 22, price: 43990 }
      ],
      events: { 154: "Dropped from peak price", 98: "Festival mega-sale low", 80: "Rebounded after sale" },
      otherSites: [
        { store: "Vijay Sales", domain: "vijaysales.com", price: 42990, extraTotal: 599, extraLabel: "₹599 wall-mount & setup", seller: "Vijay Sales", delivery: "2–4 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 43490, extraTotal: 0, extraLabel: "Free delivery & mount", seller: "Authorized Seller", delivery: "2–3 days" },
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 43990, extraTotal: 499, extraLabel: "₹499 wall-mount kit", seller: "Tata CLiQ Direct", delivery: "3–5 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 44990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" }
      ],
      hikeReasons: [
        { type: "charges", title: "Wall-mount kit adds extra cost", confidence: "high", evidence: "Vijay Sales shows the lowest sticker (₹42,990), but adding ₹599 for mounting pushes its total to ₹43,589. Amazon.in (₹43,490 all-in) ends up cheapest overall.", note: "Always compare total cost including installation accessories." },
        { type: "offer_ending", title: "Previous festival low ended", confidence: "high", evidence: "It dipped to ₹39,990 about three months ago for 18 days before climbing back to ₹44,990.", note: "Large TVs frequently repeat similar lows during quarterly sales." }
      ]
    }),

    makeProduct({
      id: "lg-c4-55-oled",
      name: 'LG C4 55" 4K Evo OLED Smart TV (144Hz)',
      shortName: 'LG C4 55" OLED TV',
      variant: "55 inch • Dolby Vision • Gaming OLED",
      category: "TV & Display",
      icon: "tv",
      storeName: "Vijay Sales",
      storeDomain: "vijaysales.com",
      sampleUrl: "https://www.vijaysales.com/lg-c4-55-oled-smart-tv/p/229805",
      matchPaths: ["/lg-c4-55-oled-smart-tv/p/229805"],
      advertisedOriginal: 189990,
      currentPrice: 118990,
      extraCharges: freeDel("Free delivery & wall mount"),
      discountVerdict: "genuine",
      discountExplanation:
        "This OLED TV traded near ₹1,54,990–₹1,64,990 early in our 6-month tracking, making the discount genuine. Today's ₹1,18,990 is well below its average price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Best total across major stores with free delivery and wall mount, and right next to its 6-month low."
      },
      segments: [
        { days: 28, price: 164990 }, { days: 28, price: 149990 }, { days: 26, price: 139990 },
        { days: 20, price: 117990 }, { days: 30, price: 132990 }, { days: 28, price: 126990 },
        { days: 20, price: 118990 }
      ],
      events: { 151: "Price cut from launch", 97: "Lowest tracked price", 77: "Rebounded ₹15,000", 19: "Year-end OLED deal" },
      otherSites: [
        { store: "Vijay Sales", domain: "vijaysales.com", price: 118990, extraTotal: 0, extraLabel: "Free delivery & mount", seller: "Vijay Sales", delivery: "2–3 days", isCurrentLink: true },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 121990, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "3–4 days" },
        { store: "Croma", domain: "croma.com", price: 122990, extraTotal: 999, extraLabel: "₹999 swivel mount", seller: "Croma Direct", delivery: "2–4 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Earlier OLED sale ended quickly", confidence: "high", evidence: "After hitting ₹1,17,990 roughly three months ago, it jumped ₹15,000 back up once that offer closed.", note: "Today's price is only ₹1,000 above that low." }
      ]
    }),

    makeProduct({
      id: "dell-ultrasharp-27-4k",
      name: 'Dell UltraSharp 27" 4K USB-C Hub Monitor (U2723QE)',
      shortName: 'Dell 27" 4K Monitor',
      variant: "IPS Black • 90W USB-C • 60Hz",
      category: "TV & Display",
      icon: "tv",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B09T1DL27K",
      matchPaths: ["/dp/b09t1dl27k"],
      advertisedOriginal: 69999,
      currentPrice: 54999,
      extraCharges: [{ label: "Courier shipping", amount: 249, note: "Large monitor box" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The listing shows \"21% off\" from ₹69,999, yet our 6-month history shows this monitor never exceeded ₹56,999 and usually sold near ₹46,999–₹49,999.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "Around ₹6,000+ above its usual price once shipping is included. Croma offers it much closer to average below."
      },
      segments: [
        { days: 30, price: 49999 }, { days: 26, price: 46999 }, { days: 20, price: 44499 },
        { days: 30, price: 48499 }, { days: 28, price: 47999 }, { days: 22, price: 48999 },
        { days: 14, price: 56999 }, { days: 10, price: 54999 }
      ],
      events: { 123: "Lowest tracked price", 23: "Spiked ₹8,000", 9: "Slight dip" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 47999, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 48999, extraTotal: 199, extraLabel: "₹199 shipping", seller: "Reliance Retail", delivery: "3 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 54999, extraTotal: 249, extraLabel: "₹249 shipping", seller: "Third-party seller", delivery: "3–5 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "seller_change", title: "Backup seller raised the price", confidence: "high", evidence: "The lowest Amazon listing switched to a third-party seller right when the price jumped from ₹48,999 to ₹56,999.", note: "Croma still sells it for ₹47,999 with free delivery." },
        { type: "charges", title: "Extra shipping charge", confidence: "high", evidence: "₹249 shipping lifts the total to ₹55,248.", note: "Visible at checkout." }
      ]
    }),

    makeProduct({
      id: "benq-screenbar-halo",
      name: "BenQ ScreenBar Halo LED Monitor Light Bar",
      shortName: "BenQ ScreenBar Halo",
      variant: "Wireless Dial • Auto-Dimming • New",
      category: "TV & Display",
      icon: "tv",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0BENQHALO",
      matchPaths: ["/dp/b0benqhalo"],
      advertisedOriginal: 17990,
      currentPrice: 15490,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 17 days of recorded prices for this accessory — not enough history yet to judge whether ₹17,990 is a regular retail price.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "Zero extra charges and the best current total, though with under 3 weeks of data we can't verify how good this price really is."
      },
      segments: [{ days: 10, price: 16990 }, { days: 7, price: 15490 }],
      events: { 16: "Tracking began", 6: "₹1,500 drop seen" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 15490, extraTotal: 0, extraLabel: "Free delivery", seller: "BenQ Official", delivery: "2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 15990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "3–4 days" }
      ],
      hikeReasons: [
        { type: "stock", title: "Small number of official sellers", confidence: "medium", evidence: "Only 2 major retailers currently stock this model.", note: "Desk accessories often stay steady when fewer sellers compete." }
      ]
    }),

    // =========================================================================
    // WEARABLES (4 products)
    // =========================================================================
    makeProduct({
      id: "garmin-forerunner-165",
      name: "Garmin Forerunner 165 Music GPS Watch",
      shortName: "Garmin Forerunner 165",
      variant: "Slate Grey • AMOLED • Music Edition",
      category: "Wearables",
      icon: "watch",
      storeName: "Vijay Sales",
      storeDomain: "vijaysales.com",
      sampleUrl: "https://www.vijaysales.com/garmin-forerunner-165-music/p/228910",
      matchPaths: ["/garmin-forerunner-165-music/p/228910"],
      advertisedOriginal: 33490,
      currentPrice: 28990,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We have only tracked this watch for 18 days so far. That isn't long enough to confirm whether ₹33,490 was its normal everyday price or whether ₹28,990 is a rare drop.",
      buyVerdict: {
        action: "caution",
        label: "Good sign, but limited history",
        summary: "Vijay Sales has the lowest total among sampled stores with zero extra fees — just remember we don't have a full month of history yet."
      },
      segments: [{ days: 7, price: 33490 }, { days: 6, price: 30990 }, { days: 5, price: 28990 }],
      events: { 17: "Tracking began", 10: "First price drop", 4: "Dipped again" },
      otherSites: [
        { store: "Vijay Sales", domain: "vijaysales.com", price: 28990, extraTotal: 0, extraLabel: "Free delivery", seller: "Vijay Sales", delivery: "2–3 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 29490, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "2 days" },
        { store: "Croma", domain: "croma.com", price: 29990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "3–4 days" }
      ],
      hikeReasons: [
        { type: "stock", title: "Small number of authorized sellers", confidence: "medium", evidence: "Only 3 major retailers currently list this watch, differing by ₹500–₹1,000.", note: "Specialty running watches drop more slowly than mainstream watches." },
        { type: "demand", title: "New Year fitness interest", confidence: "low", evidence: "Late December often brings stronger interest in fitness trackers.", note: "General seasonal trend, not confirmed seller behavior." }
      ]
    }),

    makeProduct({
      id: "apple-watch-series-10",
      name: "Apple Watch Series 10 (GPS, 46mm, Jet Black)",
      shortName: "Apple Watch Series 10",
      variant: "46mm • Aluminium • Always-On OLED",
      category: "Wearables",
      icon: "watch",
      storeName: "Croma",
      storeDomain: "croma.com",
      sampleUrl: "https://www.croma.com/apple-watch-series-10-46mm-gps/p/308710",
      matchPaths: ["/apple-watch-series-10-46mm-gps/p/308710"],
      advertisedOriginal: 49900,
      currentPrice: 41900,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹49,900 matches Apple's launch price seen early in our 6-month history. Today's ₹41,900 is a verified discount below its usual price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Best total across sampled stores, zero extra charges, and close to its lowest recorded price."
      },
      segments: [
        { days: 38, price: 49900 }, { days: 30, price: 47900 }, { days: 26, price: 46900 },
        { days: 20, price: 41490 }, { days: 30, price: 45900 }, { days: 22, price: 43900 },
        { days: 14, price: 41900 }
      ],
      events: { 141: "First store discount", 85: "Lowest recorded price", 65: "Rebounded after sale", 13: "Year-end cut" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 41900, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "1–2 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 42490, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "1–2 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 42900, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "2–3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Previous discount bounced back", confidence: "high", evidence: "It dropped to ₹41,490 earlier before rising ₹4,410 once the short offer ended.", note: "Today's price is only ₹410 above that low." }
      ]
    }),

    makeProduct({
      id: "amazfit-active-2",
      name: "Amazfit Active 2 Round Smartwatch (New Launch)",
      shortName: "Amazfit Active 2",
      variant: "Leather Strap • Sapphire • 10-Day Battery",
      category: "Wearables",
      icon: "watch",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0AMAZACT2",
      matchPaths: ["/dp/b0amazact2"],
      advertisedOriginal: 14999,
      currentPrice: 11999,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 11 days of price data for this newly released smartwatch. Give it at least 30 days before deciding if ₹14,999 is a real everyday price.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "Amazon.in has the best launch total with free delivery, though we need more tracking history to confirm long-term value."
      },
      segments: [{ days: 6, price: 13999 }, { days: 5, price: 11999 }],
      events: { 10: "Launch tracking started", 4: "First ₹2,000 drop" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 11999, extraTotal: 0, extraLabel: "Free delivery", seller: "Amazfit Official", delivery: "2 days", isCurrentLink: true },
        { store: "Flipkart", domain: "flipkart.com", price: 12499, extraTotal: 49, extraLabel: "₹49 packaging fee", seller: "RetailNet", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "demand", title: "New Year smartwatch season", confidence: "low", evidence: "Freshly launched fitness watches often see strong early interest in late December.", note: "General trend, not verified seller data." }
      ]
    }),

    makeProduct({
      id: "casio-gshock-ga2100",
      name: "Casio G-Shock GA-2100-1A1DR \"CasiOak\" Watch",
      shortName: "Casio G-Shock GA-2100",
      variant: "Stealth Black • Analog-Digital • 200m WR",
      category: "Wearables",
      icon: "watch",
      storeName: "Myntra",
      storeDomain: "myntra.com",
      sampleUrl: "https://www.myntra.com/watches/casio/ga-2100-1a1dr/11203455/buy",
      matchPaths: ["/watches/casio/ga-2100-1a1dr/11203455/buy"],
      advertisedOriginal: 11995,
      currentPrice: 9195,
      extraCharges: [
        { label: "Platform fee", amount: 23, note: "Applied on order" },
        { label: "Express shipping", amount: 99, note: "Added at checkout" }
      ],
      discountVerdict: "inflated",
      discountExplanation:
        "The listing shows \"23% off\" from ₹11,995, but over 6 months this watch usually sold between ₹6,895 and ₹7,995 and peaked at ₹9,295. Added fees make it even pricier.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "About ₹1,600 above its typical price after fees. Check Tata CLiQ or Ajio below for better totals."
      },
      segments: [
        { days: 28, price: 7695 }, { days: 26, price: 7295 }, { days: 22, price: 6695 },
        { days: 30, price: 7495 }, { days: 28, price: 7395 }, { days: 24, price: 7995 },
        { days: 12, price: 9295 }, { days: 10, price: 9195 }
      ],
      events: { 125: "6-month low", 21: "Jumped ₹1,300", 9: "Still elevated" },
      otherSites: [
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 7495, extraTotal: 0, extraLabel: "Free delivery", seller: "Casio Authorized", delivery: "3 days" },
        { store: "Ajio", domain: "ajio.com", price: 7695, extraTotal: 49, extraLabel: "₹49 handling fee", seller: "Brand Partner", delivery: "3–4 days" },
        { store: "Myntra", domain: "myntra.com", price: 9195, extraTotal: 122, extraLabel: "₹23 platform + ₹99 shipping", seller: "WatchHub", delivery: "3 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "charges", title: "Platform and shipping fees", confidence: "high", evidence: "₹23 platform fee + ₹99 shipping raise your total from ₹9,195 to ₹9,317.", note: "Tata CLiQ offers it at ₹7,495 with free delivery." },
        { type: "demand", title: "Iconic colorway stays popular", confidence: "medium", evidence: "The all-black GA-2100 frequently swings higher on fashion marketplaces.", note: "Watch specialty retailers are often cheaper." }
      ]
    }),

    // =========================================================================
    // FOOTWEAR & BAGS (4 products)
    // =========================================================================
    makeProduct({
      id: "nike-pegasus-41",
      name: "Nike Air Zoom Pegasus 41 Running Shoes",
      shortName: "Nike Pegasus 41",
      variant: "White / Racer Blue • Men's UK 9",
      category: "Footwear & Bags",
      icon: "shoe",
      storeName: "Myntra",
      storeDomain: "myntra.com",
      sampleUrl: "https://www.myntra.com/sports-shoes/nike/pegasus-41/28910422/buy",
      matchPaths: ["/sports-shoes/nike/pegasus-41/28910422/buy"],
      advertisedOriginal: 14995,
      currentPrice: 10995,
      extraCharges: [
        { label: "Platform fee", amount: 23, note: "Applied to all orders" },
        { label: "Convenience / shipping fee", amount: 149, note: "Below free-ship promo" }
      ],
      discountVerdict: "inflated",
      discountExplanation:
        "The store highlights a drop from ₹14,995, yet our 6-month history shows this colorway usually sells between ₹8,695 and ₹10,495 and never reached ₹14,995. Adding ₹172 in fees makes today's total worse than usual.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a better price",
        summary: "You can usually snag these shoes for ₹1,200–₹2,000 less during standard sales. Extra platform and shipping fees make this link the priciest option."
      },
      segments: [
        { days: 28, price: 11895 }, { days: 30, price: 9995 }, { days: 22, price: 8695 },
        { days: 34, price: 9495 }, { days: 26, price: 9295 }, { days: 18, price: 8995 },
        { days: 12, price: 10495 }, { days: 10, price: 10995 }
      ],
      events: { 121: "Best price in 6 months", 21: "End-of-month increase", 9: "Stepped up again" },
      otherSites: [
        { store: "Ajio", domain: "ajio.com", price: 9495, extraTotal: 99, extraLabel: "₹99 handling fee", seller: "Brand Partner", delivery: "3–5 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 9890, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "2–3 days" },
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 10295, extraTotal: 0, extraLabel: "Free delivery", seller: "Nike Partner", delivery: "3–4 days" },
        { store: "Myntra", domain: "myntra.com", price: 10995, extraTotal: 172, extraLabel: "₹23 platform + ₹149 shipping", seller: "SuperComNet", delivery: "3–4 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "charges", title: "Platform and shipping fees added", confidence: "high", evidence: "A ₹23 platform fee plus ₹149 shipping raises your checkout total from ₹10,995 to ₹11,167.", note: "Small extra fees quietly eat into claimed discounts." },
        { type: "offer_ending", title: "Seasonal shoe discount ended", confidence: "medium", evidence: "It sat below ₹9,500 for nearly two months before climbing twice over the past 3 weeks.", note: "Running shoes typically rotate back onto sale every 6–8 weeks." },
        { type: "stock", title: "Fewer units in popular sizes", confidence: "low", evidence: "UK 9 is one of the most popular sizes, which often holds higher prices when stock thins.", note: "General pattern — exact stock counts aren't public." }
      ]
    }),

    makeProduct({
      id: "adidas-ultraboost-light",
      name: "Adidas Ultraboost Light Running Shoes",
      shortName: "Adidas Ultraboost Light",
      variant: "Core Black • Men's UK 8",
      category: "Footwear & Bags",
      icon: "shoe",
      storeName: "Ajio",
      storeDomain: "ajio.com",
      sampleUrl: "https://www.ajio.com/adidas-ultraboost-light/p/469501233",
      matchPaths: ["/adidas-ultraboost-light/p/469501233"],
      advertisedOriginal: 18999,
      currentPrice: 10499,
      extraCharges: [{ label: "Platform fee", amount: 29, note: "Standard marketplace fee" }],
      discountVerdict: "genuine",
      discountExplanation:
        "This model sold around ₹16,999–₹18,999 at the start of our 6-month tracking. Today's ₹10,528 total is a genuine, substantial markdown.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Verified deep discount at the lowest total across all compared stores, even with the small ₹29 fee."
      },
      segments: [
        { days: 26, price: 18999 }, { days: 28, price: 16999 }, { days: 28, price: 14499 },
        { days: 22, price: 12999 }, { days: 26, price: 9999 }, { days: 28, price: 11999 },
        { days: 22, price: 10499 }
      ],
      events: { 153: "First markdown", 75: "Deepest sale seen", 49: "Price bounced slightly", 21: "End-of-year cut" },
      otherSites: [
        { store: "Ajio", domain: "ajio.com", price: 10499, extraTotal: 29, extraLabel: "₹29 platform fee", seller: "Adidas Authorized", delivery: "3–4 days", isCurrentLink: true },
        { store: "Myntra", domain: "myntra.com", price: 10999, extraTotal: 23, extraLabel: "₹23 platform fee", seller: "Adidas India", delivery: "2–3 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 11499, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "2 days" }
      ],
      hikeReasons: [
        { type: "charges", title: "Small platform fee", confidence: "high", evidence: "₹29 platform fee lifts the total to ₹10,528 — still nearly ₹500 below Myntra.", note: "Directly shown at checkout." }
      ]
    }),

    makeProduct({
      id: "skechers-gowalk-6",
      name: "Skechers Go Walk 6 Slip-On Walking Shoes",
      shortName: "Skechers Go Walk 6",
      variant: "Navy • Air-Cooled Goga Mat • UK 9",
      category: "Footwear & Bags",
      icon: "shoe",
      storeName: "Myntra",
      storeDomain: "myntra.com",
      sampleUrl: "https://www.myntra.com/casual-shoes/skechers/go-walk-6/19204411/buy",
      matchPaths: ["/casual-shoes/skechers/go-walk-6/19204411/buy"],
      advertisedOriginal: 6999,
      currentPrice: 5499,
      extraCharges: [
        { label: "Platform fee", amount: 23, note: "Applied at checkout" },
        { label: "Delivery fee", amount: 79, note: "Standard shipping" }
      ],
      discountVerdict: "inflated",
      discountExplanation:
        "The page advertises \"21% off\" from ₹6,999, yet these shoes mostly traded between ₹3,899 and ₹4,499 over the last 6 months (peak ₹5,599).",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "Around ₹1,300 more than its usual price after fees. Amazon.in sells it much closer to average below."
      },
      segments: [
        { days: 30, price: 4299 }, { days: 26, price: 3999 }, { days: 22, price: 3699 },
        { days: 30, price: 4199 }, { days: 26, price: 4299 }, { days: 24, price: 4499 },
        { days: 12, price: 5599 }, { days: 10, price: 5499 }
      ],
      events: { 123: "6-month low", 21: "Jumped ₹1,100", 9: "Barely pulled back" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 4299, extraTotal: 0, extraLabel: "Free delivery", seller: "Skechers Official", delivery: "2 days" },
        { store: "Ajio", domain: "ajio.com", price: 4499, extraTotal: 29, extraLabel: "₹29 fee", seller: "Brand Partner", delivery: "3–4 days" },
        { store: "Myntra", domain: "myntra.com", price: 5499, extraTotal: 102, extraLabel: "₹23 platform + ₹79 delivery", seller: "Third-party seller", delivery: "3 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "charges", title: "Platform + delivery fees", confidence: "high", evidence: "₹102 in checkout fees raises your real total to ₹5,601.", note: "Amazon.in offers free shipping at ₹4,299." },
        { type: "offer_ending", title: "Usual shoe sale ended", confidence: "medium", evidence: "Spent over 5 months under ₹4,500 before climbing to ₹5,599 three weeks ago.", note: "Often drops again in monthly fashion sales." }
      ]
    }),

    makeProduct({
      id: "samsonite-kamiliant-trolley",
      name: "Kamiliant by American Tourister Cabin Trolley (55cm)",
      shortName: "Kamiliant Cabin Trolley",
      variant: "Harrier Dark Blue • Hard Shell • 34L",
      category: "Footwear & Bags",
      icon: "bag",
      storeName: "Flipkart",
      storeDomain: "flipkart.com",
      sampleUrl: "https://www.flipkart.com/kamiliant-harrier-55cm-cabin/p/itmkam55bl",
      matchPaths: ["/kamiliant-harrier-55cm-cabin/p/itmkam55bl"],
      advertisedOriginal: 6800,
      currentPrice: 2899,
      extraCharges: [{ label: "Bulky box shipping", amount: 99, note: "Standard luggage fee" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The listing shows \"57% off\" from ₹6,800, but luggage like this rarely sells at MRP — its highest recorded price in 6 months was ₹3,199 and its average was near ₹2,199.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "Even though \"57% off\" sounds huge, ₹2,998 all-in is above its usual price. Check Amazon.in below or wait for a luggage sale."
      },
      segments: [
        { days: 28, price: 2199 }, { days: 24, price: 1999 }, { days: 22, price: 1799 },
        { days: 32, price: 2199 }, { days: 28, price: 2299 }, { days: 22, price: 2399 },
        { days: 14, price: 3199 }, { days: 10, price: 2899 }
      ],
      events: { 127: "6-month low", 23: "Peak travel season jump", 9: "Dropped ₹300" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 2199, extraTotal: 0, extraLabel: "Free delivery", seller: "Samsonite Authorized", delivery: "2–3 days" },
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 2399, extraTotal: 0, extraLabel: "Free delivery", seller: "Brand Partner", delivery: "3–4 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 2899, extraTotal: 99, extraLabel: "₹99 shipping", seller: "LuggageWorld", delivery: "3–5 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "demand", title: "Holiday travel season demand", confidence: "medium", evidence: "Cabin luggage frequently rises around late-December holiday travel weeks.", note: "Amazon.in still has it ₹799 cheaper all-in." },
        { type: "charges", title: "Added luggage shipping fee", confidence: "high", evidence: "₹99 bulky shipping fee raises the total from ₹2,899 to ₹2,998.", note: "Directly shown at checkout." }
      ]
    }),

    // =========================================================================
    // GAMING (3 products)
    // =========================================================================
    makeProduct({
      id: "ps5-slim-disc",
      name: "Sony PlayStation 5 Slim Console (Disc Edition, 1TB)",
      shortName: "PS5 Slim (Disc)",
      variant: "White • 1TB SSD • DualSense Included",
      category: "Gaming",
      icon: "gaming",
      storeName: "Flipkart",
      storeDomain: "flipkart.com",
      sampleUrl: "https://www.flipkart.com/sony-ps5-slim-disc-1tb/p/itmps5slim1",
      matchPaths: ["/sony-ps5-slim-disc-1tb/p/itmps5slim1"],
      advertisedOriginal: 54990,
      currentPrice: 44990,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹54,990 matches Sony's real standard retail price seen throughout much of the past 6 months. Today's ₹44,990 is a verified ₹10,000 drop from launch price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Best total across major retailers with zero extra charges, matching the lowest price we've seen in 6 months."
      },
      segments: [
        { days: 42, price: 54990 }, { days: 34, price: 52990 }, { days: 32, price: 49990 },
        { days: 14, price: 44990 }, { days: 26, price: 51990 }, { days: 20, price: 47990 },
        { days: 12, price: 44990 }
      ],
      events: { 137: "First minor cut", 71: "Festival low ₹44,990", 57: "Returned to ₹51,990", 11: "Matched lowest price" },
      otherSites: [
        { store: "Flipkart", domain: "flipkart.com", price: 44990, extraTotal: 0, extraLabel: "Free delivery", seller: "Sony Authorized", delivery: "2–3 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 45990, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "1–2 days" },
        { store: "Croma", domain: "croma.com", price: 47990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Vijay Sales", domain: "vijaysales.com", price: 47490, extraTotal: 0, extraLabel: "Free delivery", seller: "Vijay Sales", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Console promos rebound sharply", confidence: "high", evidence: "Last time PS5 Slim dipped to ₹44,990 it bounced back ₹7,000 after 14 days.", note: "Strong deal while this promo stays active." }
      ]
    }),

    makeProduct({
      id: "nintendo-switch-oled",
      name: "Nintendo Switch OLED Model (White Joy-Con, 64GB)",
      shortName: "Nintendo Switch OLED",
      variant: "White • 7\" OLED Screen • Imported",
      category: "Gaming",
      icon: "gaming",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B098RKWHHZ",
      matchPaths: ["/dp/b098rkwhhz"],
      advertisedOriginal: 39999,
      currentPrice: 32990,
      extraCharges: [{ label: "Importer delivery fee", amount: 199, note: "Signature delivery" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The store highlights \"18% off\" from ₹39,999, yet this console typically sold between ₹26,490 and ₹28,990 over the last 6 months (peak ₹33,990).",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "Around ₹5,000+ above its usual selling price after shipping. Compare sellers carefully or wait for a restock."
      },
      segments: [
        { days: 28, price: 28490 }, { days: 26, price: 26990 }, { days: 22, price: 25490 },
        { days: 30, price: 27990 }, { days: 28, price: 27490 }, { days: 22, price: 28990 },
        { days: 14, price: 33990 }, { days: 10, price: 32990 }
      ],
      events: { 125: "6-month low", 23: "Imported stock jump", 9: "Dropped ₹1,000" },
      otherSites: [
        { store: "Flipkart", domain: "flipkart.com", price: 27990, extraTotal: 99, extraLabel: "₹99 delivery", seller: "GameZone Import", delivery: "3–5 days" },
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 28990, extraTotal: 0, extraLabel: "Free delivery", seller: "ConsolePartner", delivery: "4–6 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 32990, extraTotal: 199, extraLabel: "₹199 shipping", seller: "Third-party importer", delivery: "3–5 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "seller_change", title: "Higher-priced importer listing", confidence: "high", evidence: "Imported consoles swing widely when smaller sellers replace the previous lowest listing.", note: "Flipkart is nearly ₹5,100 cheaper all-in right now." },
        { type: "charges", title: "Added delivery fee", confidence: "high", evidence: "₹199 courier fee lifts the total to ₹33,189.", note: "Visible at checkout." }
      ]
    }),

    makeProduct({
      id: "logitech-superlight-2",
      name: "Logitech G Pro X Superlight 2 Gaming Mouse",
      shortName: "Logitech Superlight 2",
      variant: "Magenta • 60g • Wireless • New Listing",
      category: "Gaming",
      icon: "gaming",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0LOGISUP2",
      matchPaths: ["/dp/b0logisup2"],
      advertisedOriginal: 16995,
      currentPrice: 13495,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 20 days of price history for this colorway so far — not enough to confirm whether ₹16,995 is a genuine everyday selling price.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "Lowest current total with free shipping, just keep in mind we've tracked it for under a month."
      },
      segments: [{ days: 11, price: 14995 }, { days: 9, price: 13495 }],
      events: { 19: "Tracking began", 8: "First ₹1,500 cut" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 13495, extraTotal: 0, extraLabel: "Free delivery", seller: "Logitech Official", delivery: "1–2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 13995, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "stock", title: "Limited colorway availability", confidence: "medium", evidence: "The Magenta edition is carried by fewer retailers than the standard Black/White variants.", note: "Price tracking continues daily in live versions." }
      ]
    }),

    // =========================================================================
    // CAMERAS & E-READERS (4 products)
    // =========================================================================
    makeProduct({
      id: "sony-zv-e10-ii",
      name: "Sony Alpha ZV-E10 II Mirrorless Camera (16-50mm Kit)",
      shortName: "Sony ZV-E10 II Kit",
      variant: "Black • APS-C • 4K60 • New Launch",
      category: "Cameras & E-readers",
      icon: "camera",
      storeName: "Reliance Digital",
      storeDomain: "reliancedigital.in",
      sampleUrl: "https://www.reliancedigital.in/sony-zv-e10-ii-kit/p/494498112",
      matchPaths: ["/sony-zv-e10-ii-kit/p/494498112"],
      advertisedOriginal: 109990,
      currentPrice: 99990,
      extraCharges: freeDel("Free insured delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 13 days of tracking on this new camera release. Wait for 30+ days before judging whether ₹1,09,990 reflects a real selling price.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "Reliance Digital matches the best current total with free insured shipping — just early in its price history."
      },
      segments: [{ days: 8, price: 106990 }, { days: 5, price: 99990 }],
      events: { 12: "Launch tracking started", 4: "First price cut seen" },
      otherSites: [
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 99990, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "2–3 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 100990, extraTotal: 0, extraLabel: "Free delivery", seller: "Sony Authorized", delivery: "2 days" },
        { store: "Croma", domain: "croma.com", price: 101990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "3–4 days" }
      ],
      hikeReasons: [
        { type: "stock", title: "New camera launch supply", confidence: "medium", evidence: "Recently released mirrorless cameras generally stay close to launch pricing during the first month.", note: "Limited history so far — watch over the next few weeks." }
      ]
    }),

    makeProduct({
      id: "gopro-hero13-black",
      name: "GoPro HERO13 Black Action Camera",
      shortName: "GoPro HERO13 Black",
      variant: "Black • 5.3K60 • Waterproof",
      category: "Cameras & E-readers",
      icon: "camera",
      storeName: "Croma",
      storeDomain: "croma.com",
      sampleUrl: "https://www.croma.com/gopro-hero13-black-action-cam/p/308299",
      matchPaths: ["/gopro-hero13-black-action-cam/p/308299"],
      advertisedOriginal: 44990,
      currentPrice: 36990,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹44,990 matches the actual launch price recorded early in our 6-month history. Today's ₹36,990 is a verified discount below its usual price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Strong, genuine drop at the lowest total across major stores with zero extra fees."
      },
      segments: [
        { days: 34, price: 44990 }, { days: 30, price: 42990 }, { days: 26, price: 40990 },
        { days: 18, price: 35990 }, { days: 28, price: 39990 }, { days: 24, price: 38490 },
        { days: 20, price: 36990 }
      ],
      events: { 145: "First retail drop", 89: "Lowest recorded price", 71: "Sale ended", 19: "Year-end cut" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 36990, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2 days", isCurrentLink: true },
        { store: "Amazon.in", domain: "amazon.in", price: 37490, extraTotal: 0, extraLabel: "Free delivery", seller: "GoPro Authorized", delivery: "1–2 days" },
        { store: "Vijay Sales", domain: "vijaysales.com", price: 38290, extraTotal: 0, extraLabel: "Free delivery", seller: "Vijay Sales", delivery: "3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Previous holiday sale bounced back", confidence: "high", evidence: "It dropped to ₹35,990 about three months ago before jumping ₹4,000 back up.", note: "Right now it's within ₹1,000 of that low." }
      ]
    }),

    makeProduct({
      id: "fujifilm-instax-mini-12",
      name: "Fujifilm Instax Mini 12 Instant Camera",
      shortName: "Instax Mini 12",
      variant: "Lilac Purple • Selfie Mode",
      category: "Cameras & E-readers",
      icon: "camera",
      storeName: "Flipkart",
      storeDomain: "flipkart.com",
      sampleUrl: "https://www.flipkart.com/fujifilm-instax-mini-12-lilac/p/itminstax12",
      matchPaths: ["/fujifilm-instax-mini-12-lilac/p/itminstax12"],
      advertisedOriginal: 9499,
      currentPrice: 7499,
      extraCharges: [{ label: "Gift packaging & delivery", amount: 69, note: "Added at checkout" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The page shows \"21% off\" from ₹9,499, yet this instant camera mostly traded between ₹5,699 and ₹6,499 over 6 months (highest seen: ₹7,699).",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "Around ₹1,300 above its usual price with fees included. Amazon.in sells it near its normal price below."
      },
      segments: [
        { days: 30, price: 6299 }, { days: 26, price: 5999 }, { days: 22, price: 5499 },
        { days: 30, price: 6199 }, { days: 26, price: 6299 }, { days: 22, price: 6499 },
        { days: 14, price: 7699 }, { days: 10, price: 7499 }
      ],
      events: { 123: "6-month low", 23: "Peak gift-season hike", 9: "Small drop" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 6199, extraTotal: 0, extraLabel: "Free delivery", seller: "Fujifilm Authorized", delivery: "1–2 days" },
        { store: "Croma", domain: "croma.com", price: 6499, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 7499, extraTotal: 69, extraLabel: "₹69 delivery fee", seller: "GiftBoxSeller", delivery: "3 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "demand", title: "Peak festive & gifting demand", confidence: "medium", evidence: "Instant cameras often see temporary spikes around late-December gifting weeks.", note: "Amazon.in is still ₹1,369 cheaper all-in." },
        { type: "charges", title: "Added packaging fee", confidence: "high", evidence: "₹69 extra lifts the total from ₹7,499 to ₹7,568.", note: "Directly shown at checkout." }
      ]
    }),

    makeProduct({
      id: "kindle-paperwhite-12",
      name: 'Amazon Kindle Paperwhite (12th Gen, 16GB, 7")',
      shortName: "Kindle Paperwhite 12th Gen",
      variant: "Black • Waterproof • Glare-Free",
      category: "Cameras & E-readers",
      icon: "book",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0CFKIND12",
      matchPaths: ["/dp/b0cfkind12"],
      advertisedOriginal: 16999,
      currentPrice: 13499,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹16,999 matches Amazon's regular retail price seen across several months of our history. Today's ₹13,499 is a genuine, verified drop below average.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Best total across sampled stores with zero extra fees — close to its 6-month low of ₹12,999."
      },
      segments: [
        { days: 40, price: 16999 }, { days: 32, price: 15999 }, { days: 24, price: 14999 },
        { days: 18, price: 12999 }, { days: 30, price: 15499 }, { days: 22, price: 14499 },
        { days: 14, price: 13499 }
      ],
      events: { 139: "First small cut", 83: "Lowest tracked price", 65: "Back to ₹15,499", 13: "Year-end drop" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 13499, extraTotal: 0, extraLabel: "Free delivery", seller: "Amazon Devices", delivery: "1–2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 14499, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Previous device sale ended", confidence: "high", evidence: "Last time it dropped to ₹12,999, it climbed back ₹2,500 once the sale ended.", note: "Right now it's only ₹500 above that low." }
      ]
    }),

    // =========================================================================
    // BEAUTY & PERSONAL CARE (2 products)
    // =========================================================================
    makeProduct({
      id: "dyson-airwrap-id",
      name: "Dyson Airwrap i.d. Multi-Styler and Dryer",
      shortName: "Dyson Airwrap i.d.",
      variant: "Ceramic Patina / Topaz • Bluetooth",
      category: "Beauty & Care",
      icon: "beauty",
      storeName: "Nykaa",
      storeDomain: "nykaa.com",
      sampleUrl: "https://www.nykaa.com/dyson-airwrap-id-multi-styler/p/15092241",
      matchPaths: ["/dyson-airwrap-id-multi-styler/p/15092241"],
      advertisedOriginal: 49900,
      currentPrice: 42900,
      extraCharges: freeDel("Free insured delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹49,900 matches Dyson's actual launch price tracked earlier in our 6-month history. Today's ₹42,900 is a verified discount with no extra charges.",
      buyVerdict: {
        action: "caution",
        label: "Fair price — or wait",
        summary: "Genuine discount and free delivery on Nykaa, though it has dipped to ₹39,900 once before. Buy now if gifting soon, or wait for the next big beauty sale."
      },
      segments: [
        { days: 36, price: 49900 }, { days: 32, price: 47900 }, { days: 28, price: 45900 },
        { days: 14, price: 39900 }, { days: 30, price: 45900 }, { days: 24, price: 43900 },
        { days: 16, price: 42900 }
      ],
      events: { 143: "First discount", 83: "Pink Friday low ₹39,900", 69: "Rebounded after sale" },
      otherSites: [
        { store: "Nykaa", domain: "nykaa.com", price: 42900, extraTotal: 0, extraLabel: "Free delivery", seller: "Dyson Official", delivery: "2–3 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 43900, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 44900, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "3–4 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Big beauty sale ended", confidence: "high", evidence: "Dropped to ₹39,900 for 14 days during a major sale event before jumping back ₹6,000.", note: "Still ₹3,000 below that rebound price today." }
      ]
    }),

    makeProduct({
      id: "laneige-lip-mask-set",
      name: "Laneige Lip Sleeping Mask Berry (20g, Holiday Edition)",
      shortName: "Laneige Lip Mask 20g",
      variant: "Berry • 20g • Limited Jar",
      category: "Beauty & Care",
      icon: "beauty",
      storeName: "Nykaa",
      storeDomain: "nykaa.com",
      sampleUrl: "https://www.nykaa.com/laneige-lip-sleeping-mask-berry-20g/p/1500918",
      matchPaths: ["/laneige-lip-sleeping-mask-berry-20g/p/1500918"],
      advertisedOriginal: 1550,
      currentPrice: 1420,
      extraCharges: [{ label: "Shipping fee", amount: 70, note: "Below free-ship threshold" }],
      discountVerdict: "inflated",
      discountExplanation:
        "Although marked down slightly from ₹1,550, this jar usually sold between ₹1,080 and ₹1,250 over the past 6 months. With ₹70 shipping, the total (₹1,490) is higher than usual.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "You can normally grab this for ₹1,100–₹1,200 during regular beauty sales. Adding ₹70 shipping removes nearly all savings."
      },
      segments: [
        { days: 30, price: 1180 }, { days: 26, price: 1120 }, { days: 22, price: 999 },
        { days: 30, price: 1190 }, { days: 28, price: 1220 }, { days: 22, price: 1250 },
        { days: 12, price: 1480 }, { days: 10, price: 1420 }
      ],
      events: { 123: "6-month low", 21: "Jumped to ₹1,480", 9: "Slight dip" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 1199, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Store", delivery: "1–2 days" },
        { store: "Tata CLiQ", domain: "tatacliq.com", price: 1249, extraTotal: 40, extraLabel: "₹40 shipping", seller: "Brand Partner", delivery: "3 days" },
        { store: "Nykaa", domain: "nykaa.com", price: 1420, extraTotal: 70, extraLabel: "₹70 shipping fee", seller: "Nykaa Retail", delivery: "2–3 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "charges", title: "Small-order shipping fee", confidence: "high", evidence: "₹70 shipping pushes your real cost from ₹1,420 to ₹1,490.", note: "Often waived if you hit the store's minimum cart value." },
        { type: "demand", title: "Winter skincare demand", confidence: "medium", evidence: "Lip masks and moisturizers commonly stay closer to full price in December.", note: "Seasonal pattern — Amazon.in is still cheaper right now." }
      ]
    }),

    // =========================================================================
    // MORE POPULAR EVERYDAY PICKS (4 products -> 46 total!)
    // =========================================================================
    makeProduct({
      id: "bose-qc-ultra-earbuds",
      name: "Bose QuietComfort Ultra Wireless Earbuds",
      shortName: "Bose QC Ultra Earbuds",
      variant: "Black • Spatial Audio • ANC",
      category: "Audio",
      icon: "earbuds",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0BOSEQCULT",
      matchPaths: ["/dp/b0boseqcult"],
      advertisedOriginal: 25900,
      currentPrice: 19900,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "₹25,900 matches Bose's real selling price recorded in our first month of tracking. Today's ₹19,900 is clearly below its 6-month average.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Verified discount with zero extra charges and the best total among major stores."
      },
      segments: [
        { days: 30, price: 25900 }, { days: 28, price: 24500 }, { days: 26, price: 22900 },
        { days: 18, price: 18990 }, { days: 32, price: 22900 }, { days: 26, price: 21490 },
        { days: 20, price: 19900 }
      ],
      events: { 149: "Price stepped down", 95: "Lowest recorded", 77: "Back above ₹22,000", 19: "Year-end cut" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 19900, extraTotal: 0, extraLabel: "Free delivery", seller: "Bose Official", delivery: "1–2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 20900, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 21490, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "2–4 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Previous flash low rebounded", confidence: "high", evidence: "Briefly touched ₹18,990 before rebounding ₹3,910 once the promotion ended.", note: "Right now it's within ₹910 of that low." }
      ]
    }),

    makeProduct({
      id: "marshall-emberton-3",
      name: "Marshall Emberton III Portable Speaker",
      shortName: "Marshall Emberton III",
      variant: "Cream • 32h Playtime • New Release",
      category: "Audio",
      icon: "headphones",
      storeName: "Reliance Digital",
      storeDomain: "reliancedigital.in",
      sampleUrl: "https://www.reliancedigital.in/marshall-emberton-3-cream/p/494499301",
      matchPaths: ["/marshall-emberton-3-cream/p/494499301"],
      advertisedOriginal: 19999,
      currentPrice: 17999,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "insufficient",
      discountExplanation:
        "We only have 10 days of price tracking on this newer speaker release — wait until we reach 30+ days before judging if ₹19,999 is a real benchmark.",
      buyVerdict: {
        action: "caution",
        label: "Wait & track first",
        summary: "Matches the best current total with zero extra charges, just too new to verify long-term savings."
      },
      segments: [{ days: 6, price: 19999 }, { days: 4, price: 17999 }],
      events: { 9: "Launch tracking started", 3: "First ₹2,000 drop" },
      otherSites: [
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 17999, extraTotal: 0, extraLabel: "Free delivery", seller: "Reliance Retail", delivery: "2–3 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 17999, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 18499, extraTotal: 0, extraLabel: "Free delivery", seller: "Authorized Seller", delivery: "2 days" }
      ],
      hikeReasons: [
        { type: "stock", title: "Fresh retail launch", confidence: "medium", evidence: "All major stores opened near launch price over the past 10 days.", note: "Check back after a month of tracking." }
      ]
    }),

    makeProduct({
      id: "xiaomi-robot-s10",
      name: "Xiaomi Robot Vacuum Cleaner S10 (4000Pa)",
      shortName: "Xiaomi Robot Vacuum S10",
      variant: "White • LDS Laser • 2-in-1 Mop",
      category: "Home & Appliances",
      icon: "home",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B0XIAOMIS10",
      matchPaths: ["/dp/b0xiaomis10"],
      advertisedOriginal: 34999,
      currentPrice: 22999,
      extraCharges: [{ label: "Standard delivery", amount: 99, note: "Large box fee" }],
      discountVerdict: "inflated",
      discountExplanation:
        "The listing shows \"34% off\" from ₹34,999, but over 6 months this model stayed between ₹16,999 and ₹19,999 (peak ₹23,999). Today's total is above average.",
      buyVerdict: {
        action: "wait",
        label: "Wait for a drop",
        summary: "Around ₹4,000 above its typical price after fees. Flip back to Croma or Flipkart below, or wait for a sale."
      },
      segments: [
        { days: 30, price: 18999 }, { days: 26, price: 17999 }, { days: 22, price: 16999 },
        { days: 30, price: 18999 }, { days: 26, price: 18499 }, { days: 22, price: 19999 },
        { days: 14, price: 23999 }, { days: 10, price: 22999 }
      ],
      events: { 123: "6-month low", 23: "Jumped ₹4,000", 9: "Dropped ₹1,000" },
      otherSites: [
        { store: "Croma", domain: "croma.com", price: 18499, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–4 days" },
        { store: "Flipkart", domain: "flipkart.com", price: 18999, extraTotal: 99, extraLabel: "₹99 handling", seller: "Xiaomi Authorized", delivery: "3 days" },
        { store: "Amazon.in", domain: "amazon.in", price: 22999, extraTotal: 99, extraLabel: "₹99 delivery", seller: "Third-party seller", delivery: "3–4 days", isCurrentLink: true }
      ],
      hikeReasons: [
        { type: "seller_change", title: "Third-party seller replaced main store", confidence: "high", evidence: "The lowest Amazon offer moved to a smaller seller right when the price jumped from ₹19,999 to ₹23,999.", note: "Croma is ₹4,599 cheaper all-in right now." },
        { type: "charges", title: "Added delivery fee", confidence: "high", evidence: "₹99 box delivery fee pushes your total to ₹23,098.", note: "Visible at checkout." }
      ]
    }),

    makeProduct({
      id: "samsung-t7-shield-2tb",
      name: "Samsung T7 Shield 2TB Portable SSD (USB 3.2)",
      shortName: "Samsung T7 Shield 2TB",
      variant: "Blue • IP65 Rugged • 1050MB/s",
      category: "Laptops & Tablets",
      icon: "laptop",
      storeName: "Amazon.in",
      storeDomain: "amazon.in",
      sampleUrl: "https://www.amazon.in/dp/B09VLHR4RD",
      matchPaths: ["/dp/b09vlhr4rd"],
      advertisedOriginal: 22999,
      currentPrice: 14499,
      extraCharges: freeDel("Free delivery"),
      discountVerdict: "genuine",
      discountExplanation:
        "This rugged 2TB SSD traded near ₹19,999–₹21,499 earlier in our 6-month history. Today's ₹14,499 is a real discount well below its typical selling price.",
      buyVerdict: {
        action: "buy",
        label: "Buy now",
        summary: "Best total across sampled stores with zero extra fees and within ₹500 of its 6-month low."
      },
      segments: [
        { days: 28, price: 21499 }, { days: 26, price: 19999 }, { days: 26, price: 17499 },
        { days: 18, price: 13999 }, { days: 30, price: 16999 }, { days: 28, price: 15999 },
        { days: 24, price: 14499 }
      ],
      events: { 151: "Price cut", 99: "6-month low", 81: "Rebounded ₹3,000", 23: "Year-end drop" },
      otherSites: [
        { store: "Amazon.in", domain: "amazon.in", price: 14499, extraTotal: 0, extraLabel: "Free delivery", seller: "Samsung Authorized", delivery: "1–2 days", isCurrentLink: true },
        { store: "Croma", domain: "croma.com", price: 15499, extraTotal: 0, extraLabel: "Free delivery", seller: "Croma Direct", delivery: "2–3 days" },
        { store: "Reliance Digital", domain: "reliancedigital.in", price: 15199, extraTotal: 149, extraLabel: "₹149 shipping", seller: "Reliance Retail", delivery: "2–3 days" }
      ],
      hikeReasons: [
        { type: "offer_ending", title: "Storage deals bounce back quickly", confidence: "high", evidence: "After dropping to ₹13,999 roughly 3 months ago, it jumped ₹3,000 back up once the sale ended.", note: "Strong time to buy while prices are near that low." }
      ]
    })
  ];

  // Expose cleanly on window so file:// and GitHub Pages both work smoothly
  window.PRICETRUTH_DEMO = {
    asOf: DEMO_AS_OF,
    products: DEMO_PRODUCTS
  };
})();
