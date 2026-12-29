/**
 * PriceTruth — Additional 50 Demo Products (Total: 100 Sample Products)
 * -------------------------------------------------------------------
 * Strictly additive extension loaded immediately after data.js so data.js
 * remains untouched. Brings window.PRICETRUTH_DEMO.products from 50 to 100
 * using the exact same schema and deterministic price history builder.
 */

(function () {
  "use strict";

  const DEMO = window.PRICETRUTH_DEMO;
  if (!DEMO || !Array.isArray(DEMO.products)) return;

  const DEMO_AS_OF = DEMO.asOf || "2026-12-29";

  function daysAgo(n) {
    const d = new Date(DEMO_AS_OF + "T00:00:00");
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }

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
        if (eventsMap[dateStr]) entry.event = eventsMap[dateStr];
        history.push(entry);
        dayIndex++;
      }
    }
    return history;
  }

  function buildSearchUrl(domain, query) {
    const q = encodeURIComponent(query);
    switch ((domain || "").toLowerCase()) {
      case "amazon.in": return `https://www.amazon.in/s?k=${q}`;
      case "flipkart.com": return `https://www.flipkart.com/search?q=${q}`;
      case "croma.com": return `https://www.croma.com/searchB?q=${q}`;
      case "reliancedigital.in": return `https://www.reliancedigital.in/search?q=${q}`;
      case "vijaysales.com": return `https://www.vijaysales.com/search/${q}`;
      case "tatacliq.com": return `https://www.tatacliq.com/search/?searchCategory=all&text=${q}`;
      case "myntra.com": return `https://www.myntra.com/${encodeURIComponent(query.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}`;
      case "ajio.com": return `https://www.ajio.com/search/?text=${q}`;
      case "nykaa.com": return `https://www.nykaa.com/search/result/?q=${q}`;
      default: return `https://www.google.com/search?tbm=shop&q=${q}`;
    }
  }

  const STORE_META = {
    "amazon.in": { name: "Amazon.in", seller: "Authorized Seller", delivery: "1–2 days" },
    "flipkart.com": { name: "Flipkart", seller: "RetailNet / Partner", delivery: "2–3 days" },
    "croma.com": { name: "Croma", seller: "Croma Direct", delivery: "2–3 days" },
    "reliancedigital.in": { name: "Reliance Digital", seller: "Reliance Retail", delivery: "2–4 days" },
    "vijaysales.com": { name: "Vijay Sales", seller: "Vijay Sales", delivery: "2–4 days" },
    "tatacliq.com": { name: "Tata CLiQ", seller: "Tata CLiQ Direct", delivery: "3–4 days" },
    "myntra.com": { name: "Myntra", seller: "Brand Storefront", delivery: "2–4 days" },
    "ajio.com": { name: "Ajio", seller: "Brand Partner", delivery: "3–5 days" },
    "nykaa.com": { name: "Nykaa", seller: "Nykaa Retail", delivery: "2–3 days" }
  };

  /**
   * Compact, deterministic product factory that produces the exact same object
   * structure used in data.js — zero placeholders, real history segments.
   */
  function makeExtra(cfg) {
    const [
      id, name, shortName, variant, category, icon,
      domain, path, mrp, price, fee, feeLabel,
      verdict, profile, altStores
    ] = cfg;

    const meta = STORE_META[domain] || { name: domain, seller: "Store Direct", delivery: "2–4 days" };
    const sampleUrl = `https://www.${domain}${path}`;
    const cleanPath = path.toLowerCase().replace(/\/+$/, "");
    const extraCharges = fee > 0
      ? [{ label: feeLabel || "Delivery & handling fee", amount: fee, note: "Added at checkout" }]
      : [{ label: "Standard delivery", amount: 0, note: feeLabel || "Free delivery" }];

    let segments, events, discountExplanation, buyVerdict, hikeReasons;

    if (profile === "new") {
      const days1 = 9 + (name.length % 6);
      const days2 = 6 + (price % 5);
      const launchPrice = Math.min(mrp, Math.round(price * 1.07));
      segments = [{ days: days1, price: launchPrice }, { days: days2, price }];
      events = { [days1 + days2 - 1]: "Launch tracking started", [days2 - 1]: "First price adjustment" };
      discountExplanation =
        `We only have ${days1 + days2} days of recorded price history for this newer listing. We need at least 30 days of tracking before calling ₹${mrp.toLocaleString("en-IN")} a genuine everyday price.`;
      buyVerdict = {
        action: "caution",
        label: "Wait & track first",
        summary: `Limited tracking history (${days1 + days2} days). Compare the other stores below before buying, or wait a few weeks for a clearer trend.`
      };
      hikeReasons = [
        {
          type: "stock",
          title: "Early-launch retail availability",
          confidence: "medium",
          evidence: `Only ${altStores.length + 1} major retailers currently show regular stock, clustered closely around launch price.`,
          note: "Newly introduced products usually fluctuate more after their first 4–6 weeks."
        }
      ];
    } else if (verdict === "genuine") {
      const pHigh = Math.round(mrp * (0.95 + (name.length % 5) * 0.01));
      const pMid1 = Math.round((pHigh + price) * 0.56);
      const pMid2 = Math.round((pHigh + price) * 0.44);
      const pLow = Math.round(price * 0.96);
      const pBounce = Math.round(price * 1.14);
      const pRecent = Math.round(price * 1.05);
      segments = [
        { days: 28, price: pHigh },
        { days: 24, price: pMid1 },
        { days: 22, price: pMid2 },
        { days: 18, price: pLow },
        { days: 30, price: pBounce },
        { days: 24, price: pRecent },
        { days: 18, price: Math.round(price * 1.02) },
        { days: 16, price }
      ];
      events = {
        151: "Stepped down from peak",
        105: "Lowest recorded price",
        87: "Sale rebounded",
        15: "Year-end price drop"
      };
      const isBuy = profile !== "fair";
      discountExplanation =
        `The advertised original price (₹${mrp.toLocaleString("en-IN")}) is realistic — this item genuinely sold up to ₹${pHigh.toLocaleString("en-IN")} earlier in our 6-month history. Today's price sits ${isBuy ? "close to its 6-month low" : "comfortably below its peak"}.`;
      buyVerdict = isBuy
        ? {
            action: "buy",
            label: "Buy now",
            summary: `Verified drop near the lowest price seen in 6 months${fee === 0 ? " with zero extra fees" : ` (even with ₹${fee} fee)`}.`
          }
        : {
            action: "caution",
            label: "Fair price — or wait",
            summary: `Genuine discount compared to past highs, though it has dipped to ₹${pLow.toLocaleString("en-IN")} previously. Buy now if needed, or watch for another sale.`
          };
      hikeReasons = [
        {
          type: "offer_ending",
          title: "Previous sale price bounced back",
          confidence: "high",
          evidence: `After hitting ₹${pLow.toLocaleString("en-IN")} roughly 3 months ago, the listing climbed back to ₹${pBounce.toLocaleString("en-IN")} once that short offer ended.`,
          note: "Right now it has returned closer to that sale band."
        },
        ...(fee > 0
          ? [{
              type: "charges",
              title: "Minor checkout fee added",
              confidence: "high",
              evidence: `A ₹${fee} charge (${feeLabel}) pushes the total from ₹${price.toLocaleString("en-IN")} to ₹${(price + fee).toLocaleString("en-IN")}.`,
              note: "Always compare total checkout cost across retailers."
            }]
          : [{
              type: "demand",
              title: "Seasonal buying shifts",
              confidence: "low",
              evidence: `${category} items frequently dip around year-end sales and firm up shortly afterward.`,
              note: "General retail pattern, not confirmed seller intent."
            }])
      ];
    } else {
      // inflated
      const typical = Math.round(price * 0.80);
      const low = Math.round(price * 0.72);
      const peak = Math.round(price * 1.05);
      segments = [
        { days: 28, price: Math.round(typical * 1.04) },
        { days: 26, price: typical },
        { days: 22, price: low },
        { days: 30, price: Math.round(typical * 1.02) },
        { days: 28, price: Math.round(typical * 0.99) },
        { days: 22, price: Math.round(typical * 1.06) },
        { days: 14, price: peak },
        { days: 10, price }
      ];
      events = {
        125: "6-month lowest price",
        23: "Sharp price jump",
        9: "Partial pullback"
      };
      discountExplanation =
        `The listing claims a steep discount from ₹${mrp.toLocaleString("en-IN")}, yet over 6 months this item never sold above ₹${peak.toLocaleString("en-IN")} and typically traded around ₹${typical.toLocaleString("en-IN")}.`;
      buyVerdict = {
        action: "wait",
        label: "Wait for a drop",
        summary: `Even after the advertised discount, today's total (₹${(price + fee).toLocaleString("en-IN")}) sits well above its typical selling price of ~₹${typical.toLocaleString("en-IN")}.`
      };
      hikeReasons = [
        {
          type: "seller_change",
          title: "Shifted to a higher-priced listing",
          confidence: "high",
          evidence: `It stayed near ₹${low.toLocaleString("en-IN")}–₹${Math.round(typical * 1.06).toLocaleString("en-IN")} for nearly 5 months before jumping to ₹${peak.toLocaleString("en-IN")}.`,
          note: "Check the competing retailers listed below for lower totals."
        },
        ...(fee > 0
          ? [{
              type: "charges",
              title: "Extra checkout fee lifts total cost",
              confidence: "high",
              evidence: `₹${fee} (${feeLabel}) pushes your final total from ₹${price.toLocaleString("en-IN")} to ₹${(price + fee).toLocaleString("en-IN")}.`,
              note: "Directly visible in the checkout summary."
            }]
          : [{
              type: "offer_ending",
              title: "Usual promotional discount expired",
              confidence: "medium",
              evidence: `Popular ${category.toLowerCase()} products frequently return to ~₹${typical.toLocaleString("en-IN")} during monthly sales.`,
              note: "Waiting a few weeks could save significantly."
            }])
      ];
    }

    const otherSites = [
      {
        store: meta.name,
        domain,
        price,
        extraTotal: fee,
        extraLabel: fee > 0 ? `₹${fee} ${feeLabel.toLowerCase()}` : (feeLabel || "Free delivery"),
        seller: verdict === "inflated" ? "Third-party seller" : meta.seller,
        delivery: meta.delivery,
        isCurrentLink: true,
        url: sampleUrl
      },
      ...altStores.map(([altDomain, altPrice, altExtra, altExtraLabel]) => {
        const am = STORE_META[altDomain] || { name: altDomain, seller: "Authorized Partner", delivery: "2–4 days" };
        return {
          store: am.name,
          domain: altDomain,
          price: altPrice,
          extraTotal: altExtra,
          extraLabel: altExtraLabel,
          seller: am.seller,
          delivery: am.delivery,
          url: buildSearchUrl(altDomain, shortName)
        };
      })
    ];

    return {
      id,
      name,
      shortName,
      variant,
      category,
      icon,
      storeName: meta.name,
      storeDomain: domain,
      sampleUrl,
      matchPaths: [cleanPath],
      currency: "INR",
      advertisedOriginal: mrp,
      currentPrice: price,
      extraCharges,
      trackingDays: segments.reduce((s, x) => s + x.days, 0),
      discountVerdict: verdict,
      discountExplanation,
      buyVerdict,
      priceHistory: buildHistory(segments, events),
      otherSites,
      hikeReasons
    };
  }

  const EXTRA_SPECS = [
    // AUDIO (5)
    ["sony-wf1000xm5", "Sony WF-1000XM5 Noise-Canceling Earbuds", "Sony WF-1000XM5", "Black • LDAC • 24h Battery", "Audio", "earbuds", "amazon.in", "/dp/B0C33XXS56", 29990, 20990, 0, "Free delivery", "genuine", "buy", [["croma.com", 21990, 0, "Free delivery"], ["reliancedigital.in", 21490, 149, "₹149 shipping"], ["flipkart.com", 22490, 49, "₹49 packaging"]]],
    ["nothing-ear-a", "Nothing Ear (a) Wireless Earbuds (45dB ANC)", "Nothing Ear (a)", "Yellow • 42.5h Playtime", "Audio", "earbuds", "flipkart.com", "/nothing-ear-a-yellow/p/itmeara101", 9999, 6499, 49, "Secured packaging", "genuine", "buy", [["croma.com", 6999, 0, "Free delivery"], ["vijaysales.com", 6899, 0, "Free delivery"]]],
    ["marshall-major-v", "Marshall Major V On-Ear Bluetooth Headphones", "Marshall Major V", "Black • 100h Playtime", "Audio", "headphones", "reliancedigital.in", "/marshall-major-v/p/494499110", 17999, 15999, 99, "Express shipping", "inflated", "wait", [["amazon.in", 12999, 0, "Free delivery"], ["croma.com", 13499, 0, "Free delivery"], ["tatacliq.com", 13999, 0, "Free delivery"]]],
    ["soundcore-liberty-4-nc", "Anker Soundcore Liberty 4 NC Earbuds", "Soundcore Liberty 4 NC", "Velvet Black • 50h Battery", "Audio", "earbuds", "amazon.in", "/dp/B0BZV7M23Q", 11999, 8499, 79, "Shipping fee", "inflated", "wait", [["flipkart.com", 6999, 0, "Free delivery"], ["croma.com", 7299, 0, "Free delivery"]]],
    ["jbl-tune-770nc", "JBL Tune 770NC Adaptive Noise-Canceling Headphones", "JBL Tune 770NC", "Blue • 70h Playtime", "Audio", "headphones", "croma.com", "/jbl-tune-770nc-blue/p/275912", 9999, 5499, 0, "Free delivery", "genuine", "buy", [["amazon.in", 5699, 0, "Free delivery"], ["flipkart.com", 5599, 199, "₹199 shipping"], ["reliancedigital.in", 5899, 0, "Free delivery"]]],

    // SMARTPHONES (5)
    ["oneplus-12r-256", "OnePlus 12R 5G (16GB / 256GB, Iron Gray)", "OnePlus 12R (256GB)", "Iron Gray • 100W SuperVOOC", "Smartphones", "phone", "amazon.in", "/dp/B0CQYN9QDQ", 45999, 36999, 0, "Free insured delivery", "genuine", "buy", [["croma.com", 37999, 0, "Free delivery"], ["reliancedigital.in", 38499, 0, "Free delivery"], ["vijaysales.com", 38999, 0, "Free delivery"]]],
    ["realme-gt-6t", "Realme GT 6T 5G (8GB / 256GB)", "Realme GT 6T 5G", "Fluid Silver • Snapdragon 7+ Gen 3", "Smartphones", "phone", "amazon.in", "/dp/B0D3DW1CJ7", 35999, 32999, 99, "Secure delivery", "inflated", "wait", [["flipkart.com", 27999, 99, "₹99 packaging"], ["croma.com", 28499, 0, "Free delivery"]]],
    ["xiaomi-14-civi", "Xiaomi 14 Civi 5G (Leica Triple Camera, 256GB)", "Xiaomi 14 Civi", "Cruise Blue • 8GB / 256GB", "Smartphones", "phone", "flipkart.com", "/xiaomi-14-civi-256gb/p/itm14civi", 54999, 39999, 99, "Secured packaging", "genuine", "fair", [["amazon.in", 39499, 0, "Free delivery"], ["croma.com", 40999, 0, "Free delivery"]]],
    ["samsung-galaxy-a55", "Samsung Galaxy A55 5G (8GB / 256GB)", "Galaxy A55 5G", "Awesome Iceblue • IP67", "Smartphones", "phone", "reliancedigital.in", "/samsung-galaxy-a55-256gb/p/494352811", 45999, 41999, 149, "Express delivery", "inflated", "wait", [["amazon.in", 35999, 0, "Free delivery"], ["croma.com", 36499, 0, "Free delivery"], ["vijaysales.com", 36999, 0, "Free delivery"]]],
    ["motorola-edge-50-pro", "Motorola Edge 50 Pro 5G (12GB / 256GB)", "Moto Edge 50 Pro", "Luxe Lavender • 144Hz pOLED", "Smartphones", "phone", "flipkart.com", "/motorola-edge-50-pro-256gb/p/itme50pro", 41999, 28999, 0, "Free delivery", "genuine", "buy", [["amazon.in", 29999, 0, "Free delivery"], ["croma.com", 30499, 0, "Free delivery"]]],

    // LAPTOPS & TABLETS (5)
    ["hp-spectre-x360-14", 'HP Spectre x360 14" OLED 2-in-1 (Core Ultra 7)', "HP Spectre x360 14", "Nightfall Black • 32GB / 1TB", "Laptops & Tablets", "laptop", "croma.com", "/hp-spectre-x360-14-oled/p/306451", 179990, 144990, 0, "Free insured delivery", "genuine", "buy", [["amazon.in", 147990, 0, "Free delivery"], ["reliancedigital.in", 146990, 499, "₹499 express fee"]]],
    ["dell-inspiron-14-plus", 'Dell Inspiron 14 Plus (Core Ultra 5, 16GB / 1TB)', "Dell Inspiron 14 Plus", "Ice Blue • 2.2K Display", "Laptops & Tablets", "laptop", "amazon.in", "/dp/B0DELL14PLUS", 98990, 82990, 299, "Courier shipping", "inflated", "wait", [["croma.com", 72990, 0, "Free delivery"], ["vijaysales.com", 73490, 0, "Free delivery"]]],
    ["asus-zenbook-14-oled", 'ASUS Zenbook 14 OLED (Ryzen 7 8840HS, 16GB)', "ASUS Zenbook 14 OLED", "Jade Black • 120Hz OLED", "Laptops & Tablets", "laptop", "flipkart.com", "/asus-zenbook-14-oled-ryzen7/p/itmzb14", 118990, 88990, 0, "Free delivery", "genuine", "buy", [["amazon.in", 89990, 0, "Free delivery"], ["croma.com", 91490, 0, "Free delivery"]]],
    ["xiaomi-pad-7", 'Xiaomi Pad 7 (11.2" 3.2K, 8GB / 256GB — New)', "Xiaomi Pad 7", "Graphite Grey • 144Hz • New Launch", "Laptops & Tablets", "tablet", "amazon.in", "/dp/B0XMPAD7256", 34999, 29999, 0, "Free delivery", "insufficient", "new", [["flipkart.com", 30499, 49, "₹49 packaging"], ["croma.com", 30999, 0, "Free delivery"]]],
    ["macbook-pro-14-m4", 'Apple MacBook Pro 14" (M4, 16GB / 512GB)', "MacBook Pro 14 M4", "Space Black • Liquid Retina XDR", "Laptops & Tablets", "laptop", "vijaysales.com", "/apple-macbook-pro-14-m4-512/p/235900", 169900, 159900, 0, "Free insured delivery", "insufficient", "new", [["amazon.in", 161900, 0, "Free delivery"], ["croma.com", 162900, 0, "Free delivery"], ["reliancedigital.in", 161490, 0, "Free delivery"]]],

    // HOME & APPLIANCES (5)
    ["dyson-v12-detect", "Dyson V12 Detect Slim Cordless Vacuum", "Dyson V12 Detect Slim", "Yellow / Nickel • Laser Dust Detect", "Home & Appliances", "home", "croma.com", "/dyson-v12-detect-slim/p/259114", 55900, 41900, 0, "Free delivery", "genuine", "buy", [["amazon.in", 42900, 0, "Free delivery"], ["reliancedigital.in", 43490, 0, "Free delivery"]]],
    ["bluestar-1-5t-ac", "Blue Star 1.5 Ton 5-Star Inverter Split AC", "Blue Star 1.5T 5★ AC", "White • Copper Condenser • Wi-Fi", "Home & Appliances", "home", "reliancedigital.in", "/blue-star-1-5t-5star-ac/p/493664120", 62990, 48990, 1499, "Standard installation", "inflated", "wait", [["amazon.in", 41990, 1299, "₹1,299 installation"], ["croma.com", 42490, 999, "₹999 installation"], ["flipkart.com", 42990, 1499, "₹1,499 installation"]]],
    ["coway-airmega-150", "Coway AirMega 150 HEPA Air Purifier", "Coway AirMega 150", "Dove White • 355 sq ft • Green True HEPA", "Home & Appliances", "home", "amazon.in", "/dp/B08G2M9W9K", 34900, 12990, 0, "Free delivery", "genuine", "buy", [["croma.com", 13990, 0, "Free delivery"], ["reliancedigital.in", 13490, 149, "₹149 shipping"]]],
    ["philips-steam-iron", "Philips EasySpeed Plus Steam Iron (2000W)", "Philips 2000W Iron", "Blue • Ceramic Soleplate", "Home & Appliances", "home", "flipkart.com", "/philips-easyspeed-2000w-iron/p/itmir20", 2995, 2299, 49, "Delivery fee", "inflated", "wait", [["amazon.in", 1749, 0, "Free delivery"], ["croma.com", 1849, 0, "Free delivery"]]],
    ["kent-grand-plus-ro", "Kent Grand Plus RO+UV+UF Water Purifier (9L)", "Kent Grand Plus RO", "White • Mineral RO • Zero Water Wastage", "Home & Appliances", "home", "amazon.in", "/dp/B0859KENTRO", 21000, 14999, 0, "Free installation", "genuine", "fair", [["flipkart.com", 15499, 0, "Free installation"], ["croma.com", 15990, 0, "Free delivery"]]],

    // KITCHEN (5)
    ["kitchenaid-artisan-mixer", "KitchenAid Artisan 4.8L Tilt-Head Stand Mixer", "KitchenAid Artisan 4.8L", "Empire Red • 300W • 10 Speeds", "Kitchen", "kitchen", "amazon.in", "/dp/B00005UP2P", 56900, 44900, 299, "Heavy box shipping", "inflated", "wait", [["tatacliq.com", 39900, 0, "Free delivery"], ["croma.com", 40900, 0, "Free delivery"]]],
    ["agaro-royal-mixer", "Agaro Royal 1000W Stand Mixer (5L SS Bowl)", "Agaro Royal 1000W", "Black • 8 Speeds • 3 Attachments", "Kitchen", "kitchen", "amazon.in", "/dp/B09AGAROMX", 14999, 5499, 0, "Free delivery", "genuine", "buy", [["flipkart.com", 5799, 49, "₹49 delivery"], ["croma.com", 5999, 0, "Free delivery"]]],
    ["wonderchef-nutri-blend", "Wonderchef Nutri-Blend 400W Mixer Grinder", "Wonderchef Nutri-Blend", "Black • 2 Unbreakable Jars", "Kitchen", "kitchen", "flipkart.com", "/wonderchef-nutri-blend-400w/p/itmwc400", 5300, 2799, 69, "Packaging + delivery", "inflated", "wait", [["amazon.in", 2099, 0, "Free delivery"], ["reliancedigital.in", 2199, 0, "Free delivery"]]],
    ["breville-barista-express", "Breville Barista Express Espresso Machine", "Breville Barista Express", "Brushed Stainless • Built-In Grinder", "Kitchen", "kitchen", "tatacliq.com", "/breville-barista-express/p-mp0000009912", 89990, 69990, 0, "Free insured delivery", "genuine", "fair", [["amazon.in", 68990, 499, "₹499 fragile courier"], ["croma.com", 71990, 0, "Free delivery"]]],
    ["borosil-35l-otg", "Borosil Prima 35L OTG Oven Toaster Grill", "Borosil 35L OTG", "Silver • Convection + Rotisserie", "Kitchen", "kitchen", "amazon.in", "/dp/B0BOROSIL35", 11990, 7499, 0, "Free delivery", "genuine", "buy", [["flipkart.com", 7699, 99, "₹99 shipping"], ["croma.com", 7899, 0, "Free delivery"]]],

    // TV & DISPLAY (5)
    ["sony-bravia-3-55", 'Sony Bravia 3 55" 4K HDR Google TV', 'Sony Bravia 3 55" TV', "55 inch • Dolby Atmos • Triluminos Pro", "TV & Display", "tv", "croma.com", "/sony-bravia-3-55-4k-tv/p/307891", 129900, 73990, 0, "Free delivery & mount", "genuine", "buy", [["reliancedigital.in", 74990, 0, "Free delivery"], ["vijaysales.com", 74490, 499, "₹499 mount kit"], ["amazon.in", 75990, 0, "Free delivery"]]],
    ["lg-ultragear-27-165", 'LG UltraGear 27" QHD 165Hz IPS Gaming Monitor', "LG UltraGear 27\" QHD", "27GP850 • 1ms • Nano IPS", "TV & Display", "tv", "amazon.in", "/dp/B093MTSTKD", 39999, 21999, 0, "Free delivery", "genuine", "buy", [["flipkart.com", 22499, 99, "₹99 shipping"], ["croma.com", 23299, 0, "Free delivery"]]],
    ["benq-pd2705u-4k", 'BenQ PD2705U 27" 4K Designer Monitor', "BenQ PD2705U 4K", "IPS • 99% sRGB • USB-C 65W", "TV & Display", "tv", "amazon.in", "/dp/B09BENQPD27", 54990, 44990, 199, "Bulky shipping", "inflated", "wait", [["croma.com", 37990, 0, "Free delivery"], ["reliancedigital.in", 38490, 149, "₹149 shipping"]]],
    ["tcl-55-miniled", 'TCL 55" C755 QD-Mini LED 4K TV (144Hz)', 'TCL 55" Mini-LED TV', "55 inch • 1300 nits • Onkyo Audio", "TV & Display", "tv", "flipkart.com", "/tcl-55-c755-miniled/p/itmtclc755", 109990, 56990, 0, "Free delivery", "genuine", "buy", [["amazon.in", 57990, 0, "Free delivery"], ["croma.com", 59990, 0, "Free delivery"]]],
    ["samsung-odyssey-g7-32", 'Samsung Odyssey G7 32" 4K 144Hz Gaming Monitor', "Odyssey G7 32\" 4K", "IPS • HDMI 2.1 • Smart Hub", "TV & Display", "tv", "vijaysales.com", "/samsung-odyssey-g7-32-4k/p/228144", 72900, 54990, 299, "Express delivery", "inflated", "wait", [["amazon.in", 46990, 0, "Free delivery"], ["croma.com", 47990, 0, "Free delivery"]]],

    // WEARABLES (5)
    ["galaxy-watch-7-44", "Samsung Galaxy Watch 7 (44mm, Bluetooth)", "Galaxy Watch 7 44mm", "Green • BioActive Sensor • Wear OS", "Wearables", "watch", "amazon.in", "/dp/B0D7GW744G", 36999, 27999, 0, "Free delivery", "genuine", "buy", [["croma.com", 28999, 0, "Free delivery"], ["reliancedigital.in", 29499, 0, "Free delivery"]]],
    ["whoop-4-band", "WHOOP 4.0 Health & Fitness Tracker (12-Mo Sub)", "WHOOP 4.0 Band", "Obsidian • Screenless • HRV Tracking", "Wearables", "watch", "flipkart.com", "/whoop-4-0-band-12m/p/itmwhoop40", 29999, 24999, 0, "Free delivery", "insufficient", "new", [["amazon.in", 25499, 0, "Free delivery"]]],
    ["fitbit-charge-6", "Google Fitbit Charge 6 Fitness Tracker", "Fitbit Charge 6", "Porcelain • Built-in GPS • ECG", "Wearables", "watch", "croma.com", "/fitbit-charge-6-gps/p/302914", 16999, 14499, 49, "Delivery fee", "inflated", "wait", [["amazon.in", 11999, 0, "Free delivery"], ["reliancedigital.in", 12499, 0, "Free delivery"]]],
    ["noise-colorfit-pro-5", "Noise ColorFit Pro 5 Max AMOLED Smartwatch", "Noise ColorFit Pro 5", "Jet Black • 1.96\" AMOLED • BT Call", "Wearables", "watch", "amazon.in", "/dp/B0NOISEP5M", 9999, 4499, 0, "Free delivery", "inflated", "wait", [["flipkart.com", 3499, 49, "₹49 packaging"], ["myntra.com", 3699, 23, "₹23 platform fee"]]],
    ["fossil-gen-6-watch", "Fossil Gen 6 Stainless Steel Smartwatch (44mm)", "Fossil Gen 6 44mm", "Smoke Grey • Wear OS • SpO2", "Wearables", "watch", "tatacliq.com", "/fossil-gen-6-smoke/p-mp0000005112", 24995, 11995, 0, "Free delivery", "genuine", "buy", [["myntra.com", 12495, 23, "₹23 platform fee"], ["amazon.in", 12995, 0, "Free delivery"]]],

    // FOOTWEAR & BAGS (5)
    ["puma-velocity-nitro-3", "Puma Velocity Nitro 3 Running Shoes", "Puma Velocity Nitro 3", "Lime / Black • Men's UK 9", "Footwear & Bags", "shoe", "myntra.com", "/sports-shoes/puma/velocity-nitro-3/27411022/buy", 12999, 7499, 23, "Platform fee", "genuine", "buy", [["ajio.com", 7899, 29, "₹29 platform fee"], ["amazon.in", 7999, 0, "Free delivery"]]],
    ["nb-1080v13", "New Balance Fresh Foam X 1080v13", "New Balance 1080v13", "Slate Grey • Max Cushion • UK 8", "Footwear & Bags", "shoe", "ajio.com", "/new-balance-1080v13/p/469887101", 16999, 13999, 99, "Handling fee", "inflated", "wait", [["myntra.com", 11499, 23, "₹23 platform fee"], ["amazon.in", 11999, 0, "Free delivery"]]],
    ["asics-gel-nimbus-26", "ASICS Gel-Nimbus 26 Running Shoes", "ASICS Gel-Nimbus 26", "Black / Graphite • Men's UK 9", "Footwear & Bags", "shoe", "amazon.in", "/dp/B0ASICSGN26", 16999, 11499, 0, "Free delivery", "genuine", "fair", [["flipkart.com", 11999, 49, "₹49 delivery"], ["myntra.com", 12499, 23, "₹23 platform fee"]]],
    ["peak-design-20l", "Peak Design Everyday Backpack 20L (V2)", "Peak Design 20L V2", "Charcoal • Camera & Laptop Pack", "Footwear & Bags", "bag", "amazon.in", "/dp/B083PKDS20", 31990, 26490, 0, "Free delivery", "insufficient", "new", [["tatacliq.com", 27490, 0, "Free delivery"]]],
    ["wildcraft-hypagrip-bag", "Wildcraft Hypagrip 35L Laptop Backpack", "Wildcraft 35L Pack", "Olive • Rain Cover • Ergonomic", "Footwear & Bags", "bag", "flipkart.com", "/wildcraft-hypagrip-35l/p/itmwil35l", 3499, 2499, 69, "Delivery fee", "inflated", "wait", [["amazon.in", 1899, 0, "Free delivery"], ["myntra.com", 1999, 23, "₹23 platform fee"]]],

    // GAMING (4)
    ["xbox-series-x-1tb", "Microsoft Xbox Series X Console (1TB SSD)", "Xbox Series X 1TB", "Carbon Black • 4K 120fps", "Gaming", "gaming", "amazon.in", "/dp/B08H75RTZ8", 55990, 46990, 0, "Free delivery", "genuine", "buy", [["flipkart.com", 47990, 0, "Free delivery"], ["croma.com", 48990, 0, "Free delivery"]]],
    ["steelseries-arctis-nova-7", "SteelSeries Arctis Nova 7 Wireless Headset", "Arctis Nova 7 Wireless", "Black • Simultaneous 2.4GHz + BT", "Gaming", "gaming", "amazon.in", "/dp/B0B15QM5V9", 21999, 17999, 99, "Shipping fee", "inflated", "wait", [["croma.com", 14999, 0, "Free delivery"], ["vijaysales.com", 15299, 0, "Free delivery"]]],
    ["keychron-k2-pro", "Keychron K2 Pro QMK/VIA Mechanical Keyboard", "Keychron K2 Pro", "75% Hot-Swap • Gateron Brown • RGB", "Gaming", "gaming", "amazon.in", "/dp/B0KEYCHK2P", 13999, 9499, 0, "Free delivery", "genuine", "buy", [["tatacliq.com", 9999, 0, "Free delivery"]]],
    ["razer-deathadder-v3-pro", "Razer DeathAdder V3 Pro Wireless Mouse", "DeathAdder V3 Pro", "White • 64g • Focus Pro 30K", "Gaming", "gaming", "croma.com", "/razer-deathadder-v3-pro/p/269800", 15999, 10499, 0, "Free delivery", "genuine", "fair", [["amazon.in", 10799, 0, "Free delivery"], ["flipkart.com", 11199, 49, "₹49 delivery"]]],

    // CAMERAS & BEAUTY (6)
    ["fujifilm-x-s20", "Fujifilm X-S20 Mirrorless Camera (18-55mm Kit)", "Fujifilm X-S20 Kit", "Black • 26.1MP • 6.2K Open Gate", "Cameras & E-readers", "camera", "amazon.in", "/dp/B0C5XS20KIT", 159999, 129999, 0, "Free insured delivery", "genuine", "buy", [["croma.com", 132999, 0, "Free delivery"], ["reliancedigital.in", 134999, 0, "Free delivery"]]],
    ["dji-osmo-pocket-3", "DJI Osmo Pocket 3 Creator Combo (1-Inch CMOS)", "DJI Osmo Pocket 3", "Black • Mic 2 Included • 4K120", "Cameras & E-readers", "camera", "amazon.in", "/dp/B0CG1OSMO3", 69990, 58990, 199, "Signature delivery", "insufficient", "new", [["reliancedigital.in", 59490, 0, "Free delivery"], ["croma.com", 59990, 0, "Free delivery"]]],
    ["canon-eos-r50-kit", "Canon EOS R50 Mirrorless Camera (18-45mm)", "Canon EOS R50 Kit", "Black • 24.2MP • Dual Pixel AF II", "Cameras & E-readers", "camera", "flipkart.com", "/canon-eos-r50-18-45/p/itmr50kit", 75995, 59990, 0, "Free delivery", "genuine", "buy", [["amazon.in", 60990, 0, "Free delivery"], ["croma.com", 61490, 0, "Free delivery"]]],
    ["philips-lumea-ipl", "Philips Lumea Advanced IPL Hair Removal (BRI921)", "Philips Lumea IPL", "White / Rose • SenseIQ • 2 Attachments", "Beauty & Care", "beauty", "nykaa.com", "/philips-lumea-advanced-bri921/p/904210", 32995, 22995, 0, "Free delivery", "genuine", "fair", [["amazon.in", 23495, 0, "Free delivery"], ["croma.com", 23995, 0, "Free delivery"]]],
    ["dyson-supersonic-nural", "Dyson Supersonic Nural Hair Dryer (New)", "Dyson Supersonic Nural", "Vinca Blue / Topaz • Scalp Protect", "Beauty & Care", "beauty", "nykaa.com", "/dyson-supersonic-nural-dryer/p/1611029", 41900, 38900, 0, "Free insured delivery", "insufficient", "new", [["croma.com", 39400, 0, "Free delivery"], ["reliancedigital.in", 39900, 0, "Free delivery"]]],
    ["minimalist-niacinamide", "Minimalist 10% Niacinamide + Zinc Serum (30ml)", "Minimalist Niacinamide", "30ml • Blemish & Oil Control", "Beauty & Care", "beauty", "nykaa.com", "/minimalist-10-niacinamide-serum/p/1067988", 599, 569, 70, "Small-order shipping", "inflated", "wait", [["amazon.in", 499, 0, "Free delivery"], ["tatacliq.com", 529, 40, "₹40 shipping"]]]
  ];

  // Ensure no duplicate IDs and push strictly to reach 100
  const existingIds = new Set(DEMO.products.map((p) => p.id));
  for (const spec of EXTRA_SPECS) {
    if (!existingIds.has(spec[0])) {
      DEMO.products.push(makeExtra(spec));
      existingIds.add(spec[0]);
    }
  }
})();
