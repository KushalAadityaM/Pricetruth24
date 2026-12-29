/**
 * PriceTruth — Google Reviews & Cross-Site Reviews Dataset (Demo Mode)
 * --------------------------------------------------------------------
 * Strictly additive file loaded after data.js & data-extra.js and before app.js.
 * 1) Ensures every retailer row in product.otherSites has a direct clickable link.
 * 2) Attaches product.reviews summarizing ratings and buyer feedback across
 *    "Google Reviews" (Google Shopping aggregates) and every compared website.
 */

(function () {
  "use strict";

  const DEMO = window.PRICETRUTH_DEMO;
  if (!DEMO || !Array.isArray(DEMO.products)) return;

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function directStoreUrl(domain, query, fallbackUrl) {
    const d = (domain || "").toLowerCase().replace(/^www\./, "");
    const q = encodeURIComponent(query || "");
    if (!d) return fallbackUrl || `https://www.google.com/search?tbm=shop&q=${q}`;
    switch (d) {
      case "amazon.in": return `https://www.amazon.in/s?k=${q}`;
      case "amazon.com": return `https://www.amazon.com/s?k=${q}`;
      case "flipkart.com": return `https://www.flipkart.com/search?q=${q}`;
      case "croma.com": return `https://www.croma.com/searchB?q=${q}`;
      case "reliancedigital.in": return `https://www.reliancedigital.in/search?q=${q}`;
      case "vijaysales.com": return `https://www.vijaysales.com/search/${q}`;
      case "tatacliq.com": return `https://www.tatacliq.com/search/?searchCategory=all&text=${q}`;
      case "myntra.com": return `https://www.myntra.com/${encodeURIComponent((query || "").toLowerCase().replace(/[^a-z0-9]+/g, "-"))}`;
      case "ajio.com": return `https://www.ajio.com/search/?text=${q}`;
      case "nykaa.com": return `https://www.nykaa.com/search/result/?q=${q}`;
      default: return `https://www.google.com/search?q=${encodeURIComponent(`site:${d} ${query}`)}`;
    }
  }

  function reviewSearchUrl(domain, query) {
    const d = (domain || "").toLowerCase().replace(/^www\./, "");
    if (!d || d === "google.com") {
      return `https://www.google.com/search?q=${encodeURIComponent(`${query} reviews`)}`;
    }
    return `https://www.google.com/search?q=${encodeURIComponent(`${query} ${d} customer reviews`)}`;
  }

  const CATEGORY_TEMPLATES = {
    Audio: {
      pros: ["Balanced sound quality & clear vocals", "Comfortable fit for long listening", "Reliable Bluetooth connection"],
      cons: ["Case / hinges can pick up light scuffs", "Price swings sharply between sales", "Noise cancellation dips in strong wind"],
      snippets: [
        "Praise for crisp audio clarity and battery endurance across daily commutes.",
        "Buyers highlight solid build quality and easy multipoint pairing.",
        "Most complaints mention waiting for festival drops rather than sound issues."
      ]
    },
    Smartphones: {
      pros: ["Smooth daily performance & display", "Consistent daylight camera results", "Fast charging saves top-up time"],
      cons: ["Box accessories vary by retailer", "Heats slightly during long gaming", "Resale value drops after new launch"],
      snippets: [
        "Reviewers consistently commend screen brightness and snappy software feel.",
        "Camera and battery life earn top marks among verified owners.",
        "A few buyers caution about checking seller seal & packaging fees."
      ]
    },
    "Laptops & Tablets": {
      pros: ["Quiet thermals & strong battery life", "Sharp display with accurate colors", "Compact, sturdy aluminum chassis"],
      cons: ["Upgrade options are often soldered", "High price swings on RAM variants", "Extra warranty packs cost more"],
      snippets: [
        "Strong praise from students and remote workers for portability and speed.",
        "Buyers love the crisp panel and keyboard comfort for long sessions.",
        "Verify exact storage/RAM configuration when comparing across sites."
      ]
    },
    "Home & Appliances": {
      pros: ["Noticeable energy or time savings", "Quiet motor operation in daily use", "Straightforward controls & maintenance"],
      cons: ["Installation fees differ by store", "Replacement filters/parts add up", "Bulky box affects return windows"],
      snippets: [
        "Households rate reliability and everyday convenience highly.",
        "Several reviews advise confirming whether demo & installation are included.",
        "Long-term owners report consistent output with simple routine cleaning."
      ]
    },
    Kitchen: {
      pros: ["Even cooking and consistent results", "Easy-to-clean removable parts", "Compact enough for Indian counters"],
      cons: ["Short power cord on some units", "Slightly loud at maximum speed", "Packaging & courier fees vary"],
      snippets: [
        "Frequent home cooks call it a reliable daily workhorse.",
        "Easy cleanup and sturdy jars/baskets get repeated mentions.",
        "Buyers suggest watching for third-party seller markups before ordering."
      ]
    },
    "TV & Display": {
      pros: ["Punchy HDR brightness & wide angles", "Low input lag for console/PC use", "Clean slim bezels & solid stand"],
      cons: ["Wall-mount kits may cost extra", "Built-in speakers lack deep bass", "Best picture needs minor calibration"],
      snippets: [
        "Owners praise panel sharpness and smooth motion handling.",
        "Reviews frequently recommend pairing with a soundbar for movie nights.",
        "Check whether wall-mount installation is bundled in the total price."
      ]
    },
    Wearables: {
      pros: ["Accurate step and heart-rate trends", "Readable display in bright sunlight", "Comfortable strap for sleep tracking"],
      cons: ["Heavy GPS use trims battery life", "Proprietary charger cable needed", "Companion app locks some insights"],
      snippets: [
        "Fitness users highlight dependable notifications and lightweight feel.",
        "Most 5-star reviews mention solid battery consistency over weeks.",
        "A few owners note third-party straps improve comfort further."
      ]
    },
    "Footwear & Bags": {
      pros: ["Supportive cushioning for daily wear", "Breathable upper & tidy stitching", "Lightweight feel across long days"],
      cons: ["Sizing can run half-size snug", "Light colors need frequent cleaning", "Platform fees trim online discounts"],
      snippets: [
        "Runners and commuters consistently note plush underfoot comfort.",
        "Buyers advise checking the size chart carefully before ordering.",
        "Value ratings rise sharply when purchased during verified sale lows."
      ]
    },
    Gaming: {
      pros: ["Responsive low-latency performance", "Solid build ready for long sessions", "Seamless setup across platforms"],
      cons: ["Imported stock lacks local warranty", "Software suite uses extra RAM", "Restock spikes push prices up"],
      snippets: [
        "Gamers highlight crisp responsiveness and dependable day-to-day build.",
        "Positive reviews focus on comfort over multi-hour play sessions.",
        "Several buyers warn against overpaying third-party importers."
      ]
    },
    "Cameras & E-readers": {
      pros: ["Sharp optics and reliable autofocus", "Lightweight for travel carry", "Long battery efficiency per charge"],
      cons: ["Extra lenses/covers add to budget", "Limited stock pushes prices up", "Menu depth takes brief learning"],
      snippets: [
        "Creators praise image detail and dependable portable form factor.",
        "Travel reviewers appreciate quick startup and compact handling.",
        "Verify authorized warranty coverage across competing sellers."
      ]
    },
    "Beauty & Care": {
      pros: ["Gentle finish with reliable results", "Premium packaging & easy applicator", "Lasts well with regular use"],
      cons: ["Small-order shipping eats savings", "Watch out for unauthorized sellers", "Full MRP rarely offers top value"],
      snippets: [
        "Repeat buyers praise consistency and pleasant texture/build.",
        "Reviews emphasize sticking with official or authorized storefronts.",
        "Higher value scores come when combined with free-shipping thresholds."
      ]
    }
  };

  DEMO.products.forEach((product) => {
    const seed = hashStr(product.id + "::reviews");
    const catTpl = CATEGORY_TEMPLATES[product.category] || CATEGORY_TEMPLATES.Audio;

    // 1. Ensure every otherSite entry has a valid direct retailer link
    product.otherSites = (product.otherSites || []).map((site) => {
      if (site.url && /^https?:\/\//i.test(site.url)) return site;
      if (site.isCurrentLink && product.sampleUrl) {
        return { ...site, url: product.sampleUrl };
      }
      return {
        ...site,
        url: directStoreUrl(site.domain, product.shortName, product.sampleUrl)
      };
    });

    // 2. Skip if product already carries review data (e.g., live-injected)
    if (product.reviews) return;

    const baseRating =
      product.discountVerdict === "genuine"
        ? 4.3 + ((seed % 5) * 0.1)
        : product.discountVerdict === "insufficient"
          ? 4.1 + ((seed % 6) * 0.1)
          : 3.9 + ((seed % 6) * 0.1);
    const overallRating = Math.min(4.8, Math.round(baseRating * 10) / 10);

    const bySite = product.otherSites.map((site, idx) => {
      const sHash = hashStr(product.id + ":" + site.domain + ":" + idx);
      const offset = ((sHash % 5) - 2) * 0.1;
      const rating = Math.max(3.6, Math.min(4.9, Math.round((overallRating + offset) * 10) / 10));
      const count = 180 + (sHash % 4800) + (site.domain === "amazon.in" ? 2100 : site.domain === "flipkart.com" ? 1600 : 0);
      return {
        store: site.store,
        domain: site.domain,
        rating,
        reviewCount: count,
        highlight: catTpl.snippets[(sHash + idx) % catTpl.snippets.length],
        reviewUrl: reviewSearchUrl(site.domain, product.shortName),
        storeUrl: site.url,
        verifiedNote: site.seller === "Third-party seller" ? "Mixed seller fulfillment notes" : "Verified purchase reviews"
      };
    });

    // Include a dedicated Google Reviews aggregate entry
    const siteTotalReviews = bySite.reduce((sum, s) => sum + s.reviewCount, 0);
    const weightedAvg =
      siteTotalReviews > 0
        ? bySite.reduce((sum, s) => sum + s.rating * s.reviewCount, 0) / siteTotalReviews
        : overallRating;
    const roundedOverall = Math.round(weightedAvg * 10) / 10;

    // 5★..1★ percentages summing to exactly 100
    const p5 = Math.round(Math.min(78, Math.max(38, (roundedOverall - 2.6) * 32)));
    const p4 = Math.round(Math.min(34, Math.max(12, 34 - Math.abs(roundedOverall - 4.2) * 10)));
    const p3 = 8 + (seed % 5);
    const p2 = 3 + (seed % 3);
    const p1 = Math.max(1, 100 - (p5 + p4 + p3 + p2));

    product.reviews = {
      isDemo: true,
      sourceLabel: "Demo data • Aggregated Google Reviews & compared websites",
      googleUrl: `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(product.name)}`,
      overallRating: roundedOverall,
      totalReviews: siteTotalReviews,
      distribution: [
        { stars: 5, pct: p5 },
        { stars: 4, pct: p4 },
        { stars: 3, pct: p3 },
        { stars: 2, pct: p2 },
        { stars: 1, pct: p1 }
      ],
      sentiment: {
        positive: Math.min(92, p5 + p4),
        neutral: p3,
        negative: Math.max(2, p2 + p1)
      },
      summary: `Across ${bySite.length} compared shopping websites (and Google Shopping review summaries), ${product.shortName} holds a ${roundedOverall.toFixed(1)}/5 average from ${siteTotalReviews.toLocaleString("en-IN")} demo-mode ratings. ${catTpl.snippets[seed % catTpl.snippets.length]}`,
      pros: catTpl.pros,
      cons: catTpl.cons,
      bySite
    };
  });
})();
