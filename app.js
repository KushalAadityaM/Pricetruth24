/**
 * PriceTruth — Application Logic
 * --------------------------------
 * Pure vanilla JavaScript (no frameworks, no build tools, no API keys).
 * Computes all stats, comparisons, recent changes, and Deal Score live
 * from the sample dataset in data.js so every displayed number matches.
 */

(function () {
  "use strict";

  const DEMO = window.PRICETRUTH_DEMO;
  const PRODUCTS = DEMO.products;

  // State
  let currentProduct = null;
  let currentRangeDays = 180;
  let showOriginalLine = false;
  let activeVerdictFilter = "all";
  let activeSampleQuery = "";

  // DOM References
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const brandHomeLink = document.getElementById("brandHomeLink");
  const howItWorksBtn = document.getElementById("howItWorksBtn");
  const howItWorksSection = document.getElementById("howItWorksSection");

  const homeView = document.getElementById("homeView");
  const reportView = document.getElementById("reportView");
  const unknownView = document.getElementById("unknownView");

  const searchForm = document.getElementById("searchForm");
  const urlInput = document.getElementById("urlInput");
  const clearInputBtn = document.getElementById("clearInputBtn");
  const searchError = document.getElementById("searchError");
  const samplesGrid = document.getElementById("samplesGrid");
  const verdictFilterPills = document.getElementById("verdictFilterPills");
  const sampleFilterInput = document.getElementById("sampleFilterInput");
  const samplesCountMeta = document.getElementById("samplesCountMeta");
  const samplesEmpty = document.getElementById("samplesEmpty");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  const miniSearchForm = document.getElementById("miniSearchForm");
  const miniUrlInput = document.getElementById("miniUrlInput");
  const backHomeBtn = document.getElementById("backHomeBtn");
  const reportContent = document.getElementById("reportContent");

  const unknownDomainEl = document.getElementById("unknownDomain");
  const unknownBackBtn = document.getElementById("unknownBackBtn");
  const unknownQuickLinks = document.getElementById("unknownQuickLinks");

  /* ========================================================================
     1. Helpers & Safe Escaping
     ======================================================================== */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(amount, currency) {
    const code = currency || "INR";
    if (code === "INR") {
      return "₹" + Math.round(amount).toLocaleString("en-IN");
    }
    return "$" + Math.round(amount).toLocaleString("en-US");
  }

  function formatShortDate(isoDate) {
    const d = new Date(isoDate + "T00:00:00");
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  function formatFullDate(isoDate) {
    const d = new Date(isoDate + "T00:00:00");
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  /* ========================================================================
     2. Crisp Inline SVG Icons
     ======================================================================== */

  const ICONS = {
    headphones: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
    earbuds: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="3.5"/><path d="M8 11.5V19a1.5 1.5 0 0 0 3 0v-4"/><circle cx="16.5" cy="8" r="3.5"/><path d="M16.5 11.5V19a1.5 1.5 0 0 1-3 0v-4"/></svg>`,
    home: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></svg>`,
    laptop: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`,
    kitchen: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 13h8v4H8z"/></svg>`,
    tv: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
    shoe: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15l3-7 4 3 3-1 6 5v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3z"/><path d="M4 16h16"/></svg>`,
    watch: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3M12 9v3l2 1.5"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>`,
    tablet: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M11 17.5h2"/></svg>`,
    bag: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="14" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M8 20v1.5M16 20v1.5"/></svg>`,
    gaming: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M8 10v4M6 12h4M15.5 11h.01M17.5 13h.01"/></svg>`,
    camera: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 1 2-2h3l1.5-2h5L16 6h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z"/><circle cx="12" cy="12.5" r="3.2"/></svg>`,
    book: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3.5"/></svg>`,
    beauty: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    tag: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor"/></svg>`,
    store: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l2-5h14l2 5"/><path d="M3 9v10a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9"/><path d="M9 20v-6h6v6"/></svg>`,
    trend: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>`,
    box: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>`,
    receipt: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2Z"/><path d="M8 9h8M8 13h6"/></svg>`
  };

  function getReasonIcon(type) {
    switch (type) {
      case "offer_ending": return ICONS.tag;
      case "seller_change": return ICONS.store;
      case "demand": return ICONS.trend;
      case "stock": return ICONS.box;
      case "charges": return ICONS.receipt;
      default: return ICONS.alert;
    }
  }

  /* ========================================================================
     3. Theme Management
     ======================================================================== */

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem("pricetruth-theme");
    } catch (_) {}

    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved === "dark" || saved === "light" ? saved : prefersDark ? "dark" : "light";
    setTheme(initial, false);
  }

  function setTheme(theme, persist) {
    htmlEl.setAttribute("data-theme", theme);
    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
    if (persist) {
      try {
        localStorage.setItem("pricetruth-theme", theme);
      } catch (_) {}
    }
  }

  themeToggle.addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next, true);
  });

  /* ========================================================================
     4. Real Price Calculations & Transparent Deal Score
     ======================================================================== */

  function computeHistoryStats(history) {
    const prices = history.map((pt) => pt.price);
    const highest = Math.max(...prices);
    const lowest = Math.min(...prices);
    const average = Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length);
    return { highest, lowest, average };
  }

  function detectRecentMoves(history) {
    const moves = [];
    for (let i = 1; i < history.length; i++) {
      const prev = history[i - 1].price;
      const curr = history[i].price;
      if (curr !== prev) {
        const diff = curr - prev;
        const pct = (diff / prev) * 100;
        moves.push({
          date: history[i].date,
          from: prev,
          to: curr,
          diff,
          pct,
          event: history[i].event || (diff > 0 ? "Price increased" : "Price dropped")
        });
      }
    }
    // Newest first, show up to 6
    return moves.reverse().slice(0, 6);
  }

  function analyzeProduct(product) {
    const extraTotal = product.extraCharges.reduce((sum, c) => sum + c.amount, 0);
    const currentTotal = product.currentPrice + extraTotal;
    const stats = computeHistoryStats(product.priceHistory);
    const recentMoves = detectRecentMoves(product.priceHistory);

    const advertisedDiscountPct =
      product.advertisedOriginal > 0
        ? Math.round(((product.advertisedOriginal - product.currentPrice) / product.advertisedOriginal) * 100)
        : 0;

    // Positive means cheaper than average; negative means more expensive than average
    const vsAvgDiff = stats.average - currentTotal;
    const vsAvgPct = stats.average > 0 ? Math.round((vsAvgDiff / stats.average) * 100) : 0;

    // Sort other sites by real total cost
    const sites = product.otherSites
      .map((s) => ({ ...s, total: s.price + s.extraTotal }))
      .sort((a, b) => a.total - b.total);

    const bestSite = sites[0];
    const lowestStickerSite = [...sites].sort((a, b) => a.price - b.price)[0];
    const stickerTrap =
      lowestStickerSite &&
      bestSite &&
      lowestStickerSite.store !== bestSite.store &&
      lowestStickerSite.price < bestSite.price;

    // Transparent Deal Score out of 100
    // 1) Price vs. History (35 pts)
    let historyPts = 18;
    let historyReason = "";
    const range = stats.highest - stats.lowest;
    if (product.trackingDays < 30) {
      historyPts = 17;
      historyReason = `Only ${product.trackingDays} days tracked so far, so we give a neutral score.`;
    } else if (range > 0) {
      const position = clamp((currentTotal - stats.lowest) / range, 0, 1);
      historyPts = Math.round((1 - position) * 35);
      if (currentTotal <= stats.lowest + range * 0.15) {
        historyReason = "Close to the lowest price recorded in the past 6 months.";
      } else if (currentTotal <= stats.average) {
        historyReason = "Below its 6-month average price.";
      } else {
        historyReason = "Higher than its typical selling price over the past 6 months.";
      }
    }

    // 2) Discount Honesty (25 pts)
    let honestyPts = 12;
    let honestyReason = "";
    if (product.discountVerdict === "genuine") {
      honestyPts = 23;
      honestyReason = "Advertised original price matches past recorded selling prices.";
    } else if (product.discountVerdict === "insufficient") {
      honestyPts = 12;
      honestyReason = "Not enough tracking days to confirm if the discount is genuine.";
    } else {
      honestyPts = 5;
      honestyReason = "Claimed original price sits well above any price seen in the past 6 months.";
    }

    // 3) Cross-Site Value (25 pts)
    let siteGapPct = bestSite.total > 0 ? ((currentTotal - bestSite.total) / bestSite.total) * 100 : 0;
    let sitePts = Math.round(clamp(25 - siteGapPct * 1.4, 2, 25));
    let siteReason = "";
    if (currentTotal <= bestSite.total) {
      sitePts = 25;
      siteReason = "Best total price among all compared shopping sites.";
    } else {
      const diff = currentTotal - bestSite.total;
      siteReason = `${formatMoney(diff, product.currency)} more expensive than ${bestSite.store} (total).`;
    }

    // 4) Fee Transparency (15 pts)
    const feePct = product.currentPrice > 0 ? (extraTotal / product.currentPrice) * 100 : 0;
    let feePts = 15;
    let feeReason = "Zero extra delivery, packaging, or platform charges.";
    if (extraTotal > 0) {
      feePts = Math.round(clamp(15 - feePct * 3.8, 3, 13));
      feeReason = `${formatMoney(extraTotal, product.currency)} added at checkout (${feePct.toFixed(1)}% on top of listed price).`;
    }

    const totalScore = clamp(historyPts + honestyPts + sitePts + feePts, 0, 100);
    let scoreLabel = "Fair deal";
    let scoreTone = "amber";
    if (totalScore >= 80) {
      scoreLabel = "Strong deal";
      scoreTone = "green";
    } else if (totalScore < 45) {
      scoreLabel = "Weak deal";
      scoreTone = "red";
    }

    return {
      extraTotal,
      currentTotal,
      stats,
      recentMoves,
      advertisedDiscountPct,
      vsAvgDiff,
      vsAvgPct,
      sites,
      bestSite,
      lowestStickerSite,
      stickerTrap,
      score: {
        total: totalScore,
        label: scoreLabel,
        tone: scoreTone,
        factors: [
          { name: "Price vs. past history", points: historyPts, max: 35, reason: historyReason },
          { name: "Discount honesty", points: honestyPts, max: 25, reason: honestyReason },
          { name: "Price vs. other sites", points: sitePts, max: 25, reason: siteReason },
          { name: "Extra fee transparency", points: feePts, max: 15, reason: feeReason }
        ]
      }
    };
  }

  /* ========================================================================
     5. URL Validation & Strict Demo Matching
     ======================================================================== */

  function parseInputUrl(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      return { ok: false, error: `Please paste a product link or click one of the ${PRODUCTS.length} sample links below.` };
    }

    // Allow users who omit https:// (e.g., amazon.in/dp/...)
    let candidate = trimmed;
    if (!/^https?:\/\//i.test(candidate)) {
      if (candidate.includes(".") && !candidate.includes(" ")) {
        candidate = "https://" + candidate;
      } else {
        return {
          ok: false,
          error: "That doesn't look like a web link. Please paste a full link starting with https:// or pick a sample below."
        };
      }
    }

    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return { ok: false, error: "Please enter a standard http:// or https:// shopping link." };
      }
      if (!parsed.hostname || !parsed.hostname.includes(".")) {
        return { ok: false, error: "Please enter a valid website address (for example, amazon.in/...)." };
      }
      return { ok: true, url: parsed };
    } catch (_) {
      return { ok: false, error: "We couldn't read that link. Check for typos or pick a sample product below." };
    }
  }

  function findDemoProduct(parsedUrl) {
    const host = parsedUrl.hostname.toLowerCase().replace(/^www\./, "");
    const path = parsedUrl.pathname.toLowerCase().replace(/\/+$/, "");

    for (const product of PRODUCTS) {
      if (host === product.storeDomain.toLowerCase()) {
        for (const matchPath of product.matchPaths) {
          if (path === matchPath.toLowerCase().replace(/\/+$/, "")) {
            return product;
          }
        }
      }
    }
    return null;
  }

  /* ========================================================================
     6. View Switching & Home Samples
     ======================================================================== */

  function showView(view) {
    homeView.hidden = view !== "home";
    reportView.hidden = view !== "report";
    unknownView.hidden = view !== "unknown";

    homeView.classList.toggle("active", view === "home");
    reportView.classList.toggle("active", view === "report");
    unknownView.classList.toggle("active", view === "unknown");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getVerdictMeta(action) {
    if (action === "buy") return { tone: "green", short: "Buy now", icon: ICONS.check };
    if (action === "wait") return { tone: "red", short: "Wait", icon: ICONS.alert };
    return { tone: "amber", short: "Track / Fair", icon: ICONS.clock };
  }

  function getDiscountMeta(verdict) {
    if (verdict === "genuine") return { label: "Looks genuine", pillClass: "pill-green", tone: "green" };
    if (verdict === "inflated") return { label: "Looks inflated", pillClass: "pill-red", tone: "red" };
    return { label: "Not enough data", pillClass: "pill-amber", tone: "amber" };
  }

  function getConfidenceMeta(level) {
    if (level === "high") return { label: "High confidence", pillClass: "pill-green", bars: 3 };
    if (level === "medium") return { label: "Medium confidence", pillClass: "pill-amber", bars: 2 };
    return { label: "Low confidence", pillClass: "pill-neutral", bars: 1 };
  }

  function syncProductCounts() {
    document.querySelectorAll("[data-product-count]").forEach((el) => {
      el.textContent = String(PRODUCTS.length);
    });
  }

  function renderFilterPills() {
    if (!verdictFilterPills) return;
    const counts = {
      all: PRODUCTS.length,
      genuine: PRODUCTS.filter((p) => p.discountVerdict === "genuine").length,
      inflated: PRODUCTS.filter((p) => p.discountVerdict === "inflated").length,
      insufficient: PRODUCTS.filter((p) => p.discountVerdict === "insufficient").length
    };
    const defs = [
      { key: "all", label: `All (${counts.all})` },
      { key: "genuine", label: `Looks genuine (${counts.genuine})` },
      { key: "inflated", label: `Looks inflated (${counts.inflated})` },
      { key: "insufficient", label: `Not enough data (${counts.insufficient})` }
    ];
    verdictFilterPills.innerHTML = defs
      .map(
        (d) =>
          `<button type="button" class="filter-pill ${activeVerdictFilter === d.key ? "active" : ""}" data-filter="${d.key}" aria-pressed="${activeVerdictFilter === d.key}">${escapeHtml(d.label)}</button>`
      )
      .join("");

    verdictFilterPills.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeVerdictFilter = btn.getAttribute("data-filter");
        renderFilterPills();
        renderFilteredSamples();
      });
    });
  }

  function renderFilteredSamples() {
    const q = activeSampleQuery.trim().toLowerCase();
    const filtered = PRODUCTS.filter((p) => {
      if (activeVerdictFilter !== "all" && p.discountVerdict !== activeVerdictFilter) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.shortName} ${p.category} ${p.storeName} ${p.storeDomain}`.toLowerCase();
      return hay.includes(q);
    });

    if (samplesCountMeta) {
      samplesCountMeta.textContent =
        filtered.length === PRODUCTS.length
          ? `Showing all ${PRODUCTS.length} demo products`
          : `Showing ${filtered.length} of ${PRODUCTS.length} demo products`;
    }

    if (samplesEmpty) {
      samplesEmpty.hidden = filtered.length > 0;
    }

    samplesGrid.innerHTML = filtered.map((p) => {
      const analysis = analyzeProduct(p);
      const discMeta = getDiscountMeta(p.discountVerdict);
      return `
        <button type="button" class="sample-card" role="listitem" data-product-id="${escapeHtml(p.id)}">
          <div class="sample-card-top">
            <span class="sample-icon" aria-hidden="true">${ICONS[p.icon] || ICONS.tag}</span>
            <span class="sample-verdict-dot ${discMeta.pillClass}">${escapeHtml(discMeta.label)}</span>
          </div>
          <div class="sample-name">${escapeHtml(p.shortName)}</div>
          <div class="sample-store">${escapeHtml(p.storeDomain)} • ${escapeHtml(p.category)}</div>
          <div class="sample-card-bottom">
            <span class="sample-price tabular">${formatMoney(analysis.currentTotal, p.currency)}</span>
            <span class="sample-try">Check →</span>
          </div>
        </button>
      `;
    }).join("");

    samplesGrid.querySelectorAll(".sample-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-product-id");
        const product = PRODUCTS.find((p) => p.id === id);
        if (product) {
          urlInput.value = product.sampleUrl;
          clearInputBtn.hidden = false;
          hideSearchError();
          openProductReport(product, true);
        }
      });
    });
  }

  function renderSampleCards() {
    syncProductCounts();
    renderFilterPills();
    renderFilteredSamples();

    if (sampleFilterInput) {
      sampleFilterInput.addEventListener("input", () => {
        activeSampleQuery = sampleFilterInput.value;
        renderFilteredSamples();
      });
    }

    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener("click", () => {
        activeVerdictFilter = "all";
        activeSampleQuery = "";
        if (sampleFilterInput) sampleFilterInput.value = "";
        renderFilterPills();
        renderFilteredSamples();
      });
    }

    // Quick links inside the Unknown Link state
    unknownQuickLinks.innerHTML = PRODUCTS.slice(0, 6)
      .map(
        (p) =>
          `<button type="button" class="quick-chip" data-product-id="${escapeHtml(p.id)}">${escapeHtml(p.shortName)}</button>`
      )
      .join("");

    unknownQuickLinks.querySelectorAll(".quick-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const product = PRODUCTS.find((p) => p.id === chip.getAttribute("data-product-id"));
        if (product) {
          openProductReport(product, true);
        }
      });
    });
  }

  function showSearchError(msg) {
    searchError.textContent = msg;
    searchError.hidden = false;
  }

  function hideSearchError() {
    searchError.hidden = true;
    searchError.textContent = "";
  }

  /* ========================================================================
     7. Render Full Product Report
     ======================================================================== */

  function openProductReport(product, updateHash) {
    currentProduct = product;
    currentRangeDays = product.trackingDays >= 180 ? 180 : product.trackingDays;
    showOriginalLine = false;
    miniUrlInput.value = product.sampleUrl;

    if (updateHash) {
      history.replaceState(null, "", "#product=" + encodeURIComponent(product.id));
    }

    const analysis = analyzeProduct(product);
    const vMeta = getVerdictMeta(product.buyVerdict.action);
    const dMeta = getDiscountMeta(product.discountVerdict);

    // Score ring math (r=50 -> circumference ~314.16)
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const targetOffset = circumference * (1 - analysis.score.total / 100);
    const ringStroke =
      analysis.score.tone === "green"
        ? "var(--green-bright)"
        : analysis.score.tone === "red"
          ? "var(--red-bright)"
          : "var(--amber-bright)";

    // Savings vs average display text
    let vsAvgMain = "Same as avg";
    let vsAvgSub = "Right at typical price";
    let vsAvgClass = "sub-muted";
    if (product.trackingDays < 30) {
      vsAvgMain = "Limited data";
      vsAvgSub = `${product.trackingDays} days tracked`;
      vsAvgClass = "sub-amber";
    } else if (analysis.vsAvgDiff > 0) {
      vsAvgMain = formatMoney(analysis.vsAvgDiff, product.currency);
      vsAvgSub = `${Math.abs(analysis.vsAvgPct)}% below usual price`;
      vsAvgClass = "sub-green";
    } else if (analysis.vsAvgDiff < 0) {
      vsAvgMain = "+" + formatMoney(Math.abs(analysis.vsAvgDiff), product.currency);
      vsAvgSub = `${Math.abs(analysis.vsAvgPct)}% above usual price`;
      vsAvgClass = "sub-red";
    }

    // Comparison bars scale ("Is this discount real?")
    const barMax = Math.max(
      product.advertisedOriginal,
      analysis.stats.highest,
      analysis.stats.average,
      analysis.currentTotal,
      1
    );
    const barPct = (val) => Math.max(8, Math.round((val / barMax) * 100));

    // Recent moves HTML
    const movesHtml = analysis.recentMoves.length
      ? analysis.recentMoves
          .map((m) => {
            const isUp = m.diff > 0;
            return `
              <div class="move-item">
                <div class="move-left">
                  <span class="move-arrow ${isUp ? "up" : "down"}" aria-hidden="true">${isUp ? "▲" : "▼"}</span>
                  <div>
                    <div class="move-desc">${escapeHtml(m.event)}</div>
                    <div class="move-date">${formatFullDate(m.date)} • ${formatMoney(m.from, product.currency)} → ${formatMoney(m.to, product.currency)}</div>
                  </div>
                </div>
                <div class="move-delta">
                  <span class="move-amount tabular ${isUp ? "sub-red" : "sub-green"}">${isUp ? "+" : "−"}${formatMoney(Math.abs(m.diff), product.currency)}</span>
                  <span class="move-pct tabular ${isUp ? "sub-red" : "sub-green"}">${isUp ? "+" : ""}${m.pct.toFixed(1)}%</span>
                </div>
              </div>
            `;
          })
          .join("")
      : `<p class="card-subtitle">No sudden price jumps or drops in this tracking period.</p>`;

    // Other sites comparison HTML
    const sitesRowsHtml = analysis.sites
      .map((site, idx) => {
        const isBest = idx === 0;
        const diffFromBest = site.total - analysis.bestSite.total;
        return `
          <tr class="site-row ${isBest ? "is-best" : ""}">
            <td>
              <div class="site-name-cell">
                <div class="site-name-line">
                  <span class="site-store">${escapeHtml(site.store)}</span>
                  ${isBest ? `<span class="status-pill pill-green">Best Total</span>` : ""}
                  ${site.isCurrentLink ? `<span class="status-pill pill-brand">Your link</span>` : ""}
                </div>
                <span class="site-seller">${escapeHtml(site.seller)} • Est. ${escapeHtml(site.delivery)}</span>
              </div>
            </td>
            <td class="num tabular" data-label="Listed price">${formatMoney(site.price, product.currency)}</td>
            <td class="num" data-label="Extra charges">
              <span class="tabular ${site.extraTotal > 0 ? "sub-amber" : "sub-green"}">${site.extraTotal > 0 ? "+" + formatMoney(site.extraTotal, product.currency) : "₹0"}</span>
              <span class="breakdown-row-note">${escapeHtml(site.extraLabel)}</span>
            </td>
            <td class="num" data-label="Total cost">
              <span class="site-total tabular">${formatMoney(site.total, product.currency)}</span>
              <span class="site-diff tabular ${isBest ? "sub-green" : "sub-muted"}">${isBest ? "Lowest total" : "+" + formatMoney(diffFromBest, product.currency) + " more"}</span>
            </td>
          </tr>
        `;
      })
      .join("");

    // Extra charges rows
    const chargesRowsHtml = product.extraCharges
      .map(
        (c) => `
          <div class="breakdown-row">
            <span class="breakdown-row-label">
              ${escapeHtml(c.label)}
              <span class="breakdown-row-note">${escapeHtml(c.note)}</span>
            </span>
            <span class="tabular ${c.amount > 0 ? "sub-amber" : "sub-green"}"><strong>${c.amount > 0 ? "+" + formatMoney(c.amount, product.currency) : "₹0"}</strong></span>
          </div>
        `
      )
      .join("");

    // Price Hike Reasons HTML
    const reasonsHtml = product.hikeReasons
      .map((r) => {
        const cMeta = getConfidenceMeta(r.confidence);
        return `
          <article class="reason-card">
            <div class="reason-top">
              <div class="reason-title-wrap">
                <span class="reason-icon" aria-hidden="true">${getReasonIcon(r.type)}</span>
                <h3 class="reason-title">${escapeHtml(r.title)}</h3>
              </div>
              <span class="confidence-badge ${cMeta.pillClass}">
                <span class="conf-bars" aria-hidden="true">
                  <span class="conf-bar ${cMeta.bars >= 1 ? "on" : ""}"></span>
                  <span class="conf-bar ${cMeta.bars >= 2 ? "on" : ""}"></span>
                  <span class="conf-bar ${cMeta.bars >= 3 ? "on" : ""}"></span>
                </span>
                <span>${escapeHtml(cMeta.label)}</span>
              </span>
            </div>
            <p class="reason-evidence">
              <span class="reason-evidence-label">What we noticed (Evidence)</span>
              ${escapeHtml(r.evidence)}
            </p>
            <p class="reason-note">${escapeHtml(r.note)}</p>
          </article>
        `;
      })
      .join("");

    // Deal Score Breakdown HTML
    const scoreFactorsHtml = analysis.score.factors
      .map((f) => {
        const pct = Math.round((f.points / f.max) * 100);
        const barColor = pct >= 70 ? "fill-green" : pct >= 45 ? "fill-amber" : "fill-red";
        return `
          <div class="score-factor">
            <div class="score-factor-top">
              <span class="score-factor-name">${escapeHtml(f.name)}</span>
              <span class="score-factor-pts tabular">${f.points} / ${f.max}</span>
            </div>
            <div class="score-factor-bar">
              <div class="score-factor-fill ${barColor}" data-width="${pct}%" style="width: 0%;"></div>
            </div>
            <p class="score-factor-reason">${escapeHtml(f.reason)}</p>
          </div>
        `;
      })
      .join("");

    // Build full report HTML
    reportContent.innerHTML = `
      <!-- 1. TOP VERDICT HERO -->
      <article class="card verdict-hero tone-${vMeta.tone}">
        <div class="verdict-top-grid">
          <div>
            <div class="product-meta-row">
              <span class="product-cat-badge">${ICONS[product.icon] || ""} <span>${escapeHtml(product.category)}</span></span>
              <span class="status-pill pill-neutral">${escapeHtml(product.storeName)}</span>
              <span class="status-pill ${dMeta.pillClass}">${escapeHtml(dMeta.label)}</span>
            </div>
            <h1 class="product-title">${escapeHtml(product.name)}</h1>
            <p class="product-variant">${escapeHtml(product.variant)} • Sample link checked ${formatFullDate(DEMO.asOf)}</p>

            <div class="buy-verdict-box tone-${vMeta.tone}">
              <span class="verdict-box-icon" aria-hidden="true">${vMeta.icon}</span>
              <div>
                <div class="verdict-box-eyebrow">Buy now or wait?</div>
                <div class="verdict-box-label">${escapeHtml(product.buyVerdict.label)}</div>
                <p class="verdict-box-summary">${escapeHtml(product.buyVerdict.summary)}</p>
              </div>
            </div>
          </div>

          <div class="score-gauge-card" aria-label="Deal Score ${analysis.score.total} out of 100">
            <div class="score-ring-wrap">
              <svg class="score-ring-svg" viewBox="0 0 120 120">
                <circle class="score-ring-track" cx="60" cy="60" r="${radius}"></circle>
                <circle
                  class="score-ring-progress"
                  cx="60" cy="60" r="${radius}"
                  stroke="${ringStroke}"
                  stroke-dasharray="${circumference.toFixed(2)}"
                  stroke-dashoffset="${circumference.toFixed(2)}"
                  data-target-offset="${targetOffset.toFixed(2)}"
                ></circle>
              </svg>
              <div class="score-ring-center">
                <span class="score-number tabular" id="animatedScoreNum">0</span>
                <span class="score-denom">out of 100</span>
              </div>
            </div>
            <div>
              <div class="score-gauge-title">Deal Score</div>
              <div class="score-gauge-label ${analysis.score.tone === "green" ? "sub-green" : analysis.score.tone === "red" ? "sub-red" : "sub-amber"}">${escapeHtml(analysis.score.label)}</div>
            </div>
          </div>
        </div>

        <div class="quick-stats">
          <div class="quick-stat">
            <div class="quick-stat-label">Actual Total You Pay</div>
            <div class="quick-stat-value tabular">${formatMoney(analysis.currentTotal, product.currency)}</div>
            <div class="quick-stat-sub sub-muted">Includes extra charges</div>
          </div>
          <div class="quick-stat">
            <div class="quick-stat-label">Advertised Original</div>
            <div class="quick-stat-value struck tabular">${formatMoney(product.advertisedOriginal, product.currency)}</div>
            <div class="quick-stat-sub sub-muted">Store claims ${analysis.advertisedDiscountPct}% off</div>
          </div>
          <div class="quick-stat">
            <div class="quick-stat-label">Extra Charges</div>
            <div class="quick-stat-value tabular ${analysis.extraTotal > 0 ? "sub-amber" : "sub-green"}">${analysis.extraTotal > 0 ? "+" + formatMoney(analysis.extraTotal, product.currency) : "₹0"}</div>
            <div class="quick-stat-sub ${analysis.extraTotal > 0 ? "sub-amber" : "sub-green"}">${analysis.extraTotal > 0 ? "Check cart fees" : "No hidden fees"}</div>
          </div>
          <div class="quick-stat">
            <div class="quick-stat-label">vs. Typical Price</div>
            <div class="quick-stat-value tabular ${vsAvgClass}">${vsAvgMain}</div>
            <div class="quick-stat-sub ${vsAvgClass}">${escapeHtml(vsAvgSub)}</div>
          </div>
        </div>
      </article>

      <!-- 2. PRICE BREAKDOWN + "IS THIS DISCOUNT REAL?" -->
      <div class="report-grid-2">
        <article class="card report-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Price &amp; Extra Charges</h2>
              <p class="card-subtitle">What the store claims vs. what you actually pay</p>
            </div>
          </div>

          <div class="breakdown-rows">
            <div class="breakdown-row">
              <span class="breakdown-row-label">
                Advertised original price
                <span class="breakdown-row-note">Shown crossed out on the product page</span>
              </span>
              <span class="tabular" style="text-decoration:line-through;color:var(--text-muted)">${formatMoney(product.advertisedOriginal, product.currency)}</span>
            </div>

            <div class="breakdown-row">
              <span class="breakdown-row-label">
                <strong>Current listed price</strong>
                <span class="breakdown-row-note">${escapeHtml(product.storeName)} sticker price (${analysis.advertisedDiscountPct}% off claimed)</span>
              </span>
              <span class="tabular"><strong>${formatMoney(product.currentPrice, product.currency)}</strong></span>
            </div>

            <div class="breakdown-divider"></div>
            ${chargesRowsHtml}
          </div>

          <div class="breakdown-total">
            <span class="breakdown-total-label">Total you pay</span>
            <span class="breakdown-total-value tabular">${formatMoney(analysis.currentTotal, product.currency)}</span>
          </div>

          <div class="discount-compare-note">
            ${
              product.trackingDays < 30
                ? `Store advertises <strong>${analysis.advertisedDiscountPct}% off</strong>, but we need at least 30 days of price history to compare it reliably against a typical price.`
                : analysis.vsAvgDiff > 0
                  ? `Store advertises <strong>${analysis.advertisedDiscountPct}% off</strong>. Compared to its real 6-month average (${formatMoney(analysis.stats.average, product.currency)}), your true saving is <strong>${Math.abs(analysis.vsAvgPct)}%</strong> (${formatMoney(analysis.vsAvgDiff, product.currency)}).`
                  : `Store advertises <strong>${analysis.advertisedDiscountPct}% off</strong>, but your real total is actually <strong>${Math.abs(analysis.vsAvgPct)}% higher</strong> than its usual price (${formatMoney(analysis.stats.average, product.currency)}).`
            }
          </div>
        </article>

        <article class="card report-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Is this discount real?</h2>
              <p class="card-subtitle">Comparing claimed original price with ${product.trackingDays} days of history</p>
            </div>
            <span class="status-pill ${dMeta.pillClass}">${escapeHtml(dMeta.label)}</span>
          </div>

          <div class="compare-bars">
            <div class="cbar-item">
              <div class="cbar-header">
                <span class="cbar-label">Advertised original price</span>
                <span class="cbar-value tabular">${formatMoney(product.advertisedOriginal, product.currency)}</span>
              </div>
              <div class="cbar-track">
                <div class="cbar-fill ${product.discountVerdict === "inflated" ? "fill-red" : "fill-muted"}" data-width="${barPct(product.advertisedOriginal)}%" style="width:0%"></div>
              </div>
            </div>

            <div class="cbar-item">
              <div class="cbar-header">
                <span class="cbar-label">Highest price actually seen</span>
                <span class="cbar-value tabular">${formatMoney(analysis.stats.highest, product.currency)}</span>
              </div>
              <div class="cbar-track">
                <div class="cbar-fill fill-amber" data-width="${barPct(analysis.stats.highest)}%" style="width:0%"></div>
              </div>
            </div>

            <div class="cbar-item">
              <div class="cbar-header">
                <span class="cbar-label">Typical average (${product.trackingDays}d)</span>
                <span class="cbar-value tabular">${formatMoney(analysis.stats.average, product.currency)}</span>
              </div>
              <div class="cbar-track">
                <div class="cbar-fill fill-brand" data-width="${barPct(analysis.stats.average)}%" style="width:0%"></div>
              </div>
            </div>

            <div class="cbar-item">
              <div class="cbar-header">
                <span class="cbar-label">Today's total cost</span>
                <span class="cbar-value tabular">${formatMoney(analysis.currentTotal, product.currency)}</span>
              </div>
              <div class="cbar-track">
                <div class="cbar-fill ${vMeta.tone === "green" ? "fill-green" : vMeta.tone === "red" ? "fill-red" : "fill-amber"}" data-width="${barPct(analysis.currentTotal)}%" style="width:0%"></div>
              </div>
            </div>
          </div>

          <p class="honesty-explanation">${escapeHtml(product.discountExplanation)}</p>
        </article>
      </div>

      <!-- 3. INTERACTIVE PRICE HISTORY GRAPH -->
      <article class="card report-card-full">
        <div class="card-header">
          <div>
            <h2 class="card-title">Price History</h2>
            <p class="card-subtitle">Move your mouse or finger across the chart to inspect any day</p>
          </div>
          <div class="chart-controls">
            <div class="segmented" role="group" aria-label="Time range">
              <button type="button" class="seg-btn" data-range="30" ${product.trackingDays < 30 ? "disabled" : ""}>30D</button>
              <button type="button" class="seg-btn" data-range="90" ${product.trackingDays < 90 ? "disabled" : ""}>90D</button>
              <button type="button" class="seg-btn" data-range="${product.trackingDays}">${product.trackingDays >= 180 ? "180D" : `All (${product.trackingDays}D)`}</button>
            </div>
            <button type="button" class="toggle-chip" id="toggleOriginalBtn" aria-pressed="false">
              <span>Show original (${formatMoney(product.advertisedOriginal, product.currency)})</span>
            </button>
          </div>
        </div>

        <div class="history-stats-strip" id="historyStatsStrip"></div>
        <div id="chartCalloutSlot"></div>

        <div class="chart-stage" id="chartStage">
          <svg class="chart-svg" id="priceChartSvg" role="img" aria-label="Price history line chart"></svg>
          <div class="chart-tooltip" id="chartTooltip" aria-hidden="true"></div>
        </div>

        <div class="chart-legend">
          <span class="legend-item"><span class="legend-line"></span>Recorded listed price</span>
          <span class="legend-item"><span class="legend-dashed" style="border-color:var(--green-bright)"></span>Lowest</span>
          <span class="legend-item"><span class="legend-dashed" style="border-color:var(--brand)"></span>Average</span>
          <span class="legend-item"><span class="legend-dashed" style="border-color:var(--amber-bright)"></span>Highest</span>
          <span class="legend-item" id="origLegend" hidden><span class="legend-dashed" style="border-color:var(--red-bright)"></span>Advertised original</span>
        </div>

        ${
          product.trackingDays < 30
            ? `<div class="chart-limited-note">Only <strong>${product.trackingDays} days</strong> of history are available for this new product. We never fill in or guess older prices.</div>`
            : ""
        }

        <div class="moves-section">
          <h3 class="moves-heading">Recent rises &amp; drops</h3>
          <div class="moves-list">${movesHtml}</div>
        </div>
      </article>

      <!-- 4. OTHER SHOPPING SITES -->
      <article class="card report-card-full">
        <div class="card-header">
          <div>
            <h2 class="card-title">Prices on Other Shopping Sites</h2>
            <p class="card-subtitle">Sorted by real total cost (listed price + delivery &amp; extra fees)</p>
          </div>
          <span class="status-pill pill-green">Best total: ${escapeHtml(analysis.bestSite.store)} (${formatMoney(analysis.bestSite.total, product.currency)})</span>
        </div>

        ${
          analysis.stickerTrap
            ? `<div class="smart-tip">${ICONS.alert}<span><strong>Watch out for extra fees:</strong> ${escapeHtml(analysis.lowestStickerSite.store)} has a lower sticker price (${formatMoney(analysis.lowestStickerSite.price, product.currency)}), but after adding fees its total (${formatMoney(analysis.lowestStickerSite.total, product.currency)}) ends up higher than <strong>${escapeHtml(analysis.bestSite.store)}</strong> (${formatMoney(analysis.bestSite.total, product.currency)}).</span></div>`
            : ""
        }

        <div class="sites-table-wrap">
          <table class="sites-table">
            <thead>
              <tr>
                <th>Store &amp; Seller</th>
                <th class="num">Listed Price</th>
                <th class="num">Extra Charges</th>
                <th class="num">Total You Pay</th>
              </tr>
            </thead>
            <tbody>${sitesRowsHtml}</tbody>
          </table>
        </div>
      </article>

      <!-- 5. PRICE HIKE REASONS -->
      <article class="card report-card-full">
        <div class="card-header">
          <div>
            <h2 class="card-title">Price Hike Reasons</h2>
            <p class="card-subtitle">Possible causes behind price rises or extra costs — never presented as guaranteed fact</p>
          </div>
          <span class="honesty-note-chip">Clues + confidence levels</span>
        </div>
        <div class="reasons-grid">${reasonsHtml}</div>
      </article>

      <!-- 6. DEAL SCORE BREAKDOWN -->
      <article class="card report-card-full">
        <div class="card-header">
          <div>
            <h2 class="card-title">Deal Score Breakdown</h2>
            <p class="card-subtitle">How we add up the ${analysis.score.total} / 100 score in plain English</p>
          </div>
          <span class="status-pill ${analysis.score.tone === "green" ? "pill-green" : analysis.score.tone === "red" ? "pill-red" : "pill-amber"}">${analysis.score.total} / 100 • ${escapeHtml(analysis.score.label)}</span>
        </div>

        <div class="score-factors">${scoreFactorsHtml}</div>

        <div class="score-math-summary">
          <span><strong>Total: ${analysis.score.total} / 100</strong></span>
          <span>${analysis.score.factors.map((f) => f.points).join(" + ")} = ${analysis.score.total} points</span>
        </div>
      </article>

      <div class="report-footer-actions">
        <button type="button" class="btn-primary" id="reportBackBottomBtn">Check another sample link</button>
      </div>
    `;

    // Wire up interactive controls inside report
    document.getElementById("reportBackBottomBtn").addEventListener("click", goHome);

    const segButtons = reportContent.querySelectorAll(".seg-btn");
    segButtons.forEach((btn) => {
      if (Number(btn.getAttribute("data-range")) === currentRangeDays) {
        btn.classList.add("active");
      }
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        currentRangeDays = Number(btn.getAttribute("data-range"));
        segButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        drawPriceChart();
      });
    });

    const toggleOrigBtn = document.getElementById("toggleOriginalBtn");
    toggleOrigBtn.addEventListener("click", () => {
      showOriginalLine = !showOriginalLine;
      toggleOrigBtn.classList.toggle("active", showOriginalLine);
      toggleOrigBtn.setAttribute("aria-pressed", String(showOriginalLine));
      document.getElementById("origLegend").hidden = !showOriginalLine;
      drawPriceChart();
    });

    showView("report");
    drawPriceChart();
    animateReportVisuals(analysis.score.total);
  }

  function animateReportVisuals(targetScore) {
    // Animate score ring and horizontal bars on next frame
    requestAnimationFrame(() => {
      const ring = reportContent.querySelector(".score-ring-progress");
      if (ring) {
        ring.style.strokeDashoffset = ring.getAttribute("data-target-offset");
      }
      reportContent.querySelectorAll(".cbar-fill, .score-factor-fill").forEach((el) => {
        el.style.width = el.getAttribute("data-width");
      });
    });

    // Smooth count-up for Deal Score
    const numEl = document.getElementById("animatedScoreNum");
    if (!numEl) return;
    const duration = 650;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      numEl.textContent = String(Math.round(eased * targetScore));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ========================================================================
     8. Pure SVG Interactive Price History Chart
     ======================================================================== */

  function drawPriceChart() {
    if (!currentProduct) return;
    const svg = document.getElementById("priceChartSvg");
    const stage = document.getElementById("chartStage");
    const tooltip = document.getElementById("chartTooltip");
    const statsStrip = document.getElementById("historyStatsStrip");
    const calloutSlot = document.getElementById("chartCalloutSlot");
    if (!svg || !stage || !tooltip) return;

    const sliced = currentProduct.priceHistory.slice(-currentRangeDays);
    const stats = computeHistoryStats(sliced);
    const currentListed = sliced[sliced.length - 1].price;

    statsStrip.innerHTML = `
      <div class="hstat">
        <div class="hstat-label"><span class="hstat-dot" style="background:var(--amber-bright)"></span>Highest</div>
        <div class="hstat-val tabular">${formatMoney(stats.highest, currentProduct.currency)}</div>
      </div>
      <div class="hstat">
        <div class="hstat-label"><span class="hstat-dot" style="background:var(--green-bright)"></span>Lowest</div>
        <div class="hstat-val tabular">${formatMoney(stats.lowest, currentProduct.currency)}</div>
      </div>
      <div class="hstat">
        <div class="hstat-label"><span class="hstat-dot" style="background:var(--brand)"></span>Average</div>
        <div class="hstat-val tabular">${formatMoney(stats.average, currentProduct.currency)}</div>
      </div>
      <div class="hstat">
        <div class="hstat-label"><span class="hstat-dot" style="background:var(--text)"></span>Latest listed</div>
        <div class="hstat-val tabular">${formatMoney(currentListed, currentProduct.currency)}</div>
      </div>
    `;

    // Show helpful, accurate callout if original price is much higher than actual prices
    const fullHistoryStats = computeHistoryStats(currentProduct.priceHistory);
    if (showOriginalLine && currentProduct.advertisedOriginal > fullHistoryStats.highest * 1.15) {
      calloutSlot.innerHTML = `
        <div class="chart-callout">
          ${ICONS.alert}
          <span>The advertised original price (${formatMoney(currentProduct.advertisedOriginal, currentProduct.currency)}) is much higher than the highest price ever recorded here (${formatMoney(fullHistoryStats.highest, currentProduct.currency)}).</span>
        </div>
      `;
    } else if (showOriginalLine && currentProduct.advertisedOriginal > stats.highest * 1.15) {
      calloutSlot.innerHTML = `
        <div class="chart-callout" style="color:var(--amber);background:var(--amber-soft);border-color:var(--amber-border)">
          ${ICONS.clock}
          <span>Above the highest price in the last ${currentRangeDays} days (${formatMoney(stats.highest, currentProduct.currency)}), though it did reach ${formatMoney(fullHistoryStats.highest, currentProduct.currency)} earlier.</span>
        </div>
      `;
    } else {
      calloutSlot.innerHTML = "";
    }

    // SVG coordinate box
    const width = 900;
    const height = 270;
    const pad = { top: 24, right: 20, bottom: 34, left: 74 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    let minY = stats.lowest;
    let maxY = stats.highest;
    if (showOriginalLine) {
      maxY = Math.max(maxY, currentProduct.advertisedOriginal);
    }
    const rawPad = Math.max((maxY - minY) * 0.16, maxY * 0.04, 100);
    minY = Math.max(0, minY - rawPad);
    maxY = maxY + rawPad;
    const spanY = Math.max(maxY - minY, 1);

    const xAt = (idx) =>
      sliced.length === 1 ? pad.left + plotW / 2 : pad.left + (idx / (sliced.length - 1)) * plotW;
    const yAt = (price) => pad.top + (1 - (price - minY) / spanY) * plotH;

    // Build step-friendly clean polyline path
    const linePoints = sliced.map((pt, i) => `${xAt(i).toFixed(1)},${yAt(pt.price).toFixed(1)}`);
    const linePath = "M " + linePoints.join(" L ");
    const areaPath =
      linePath +
      ` L ${xAt(sliced.length - 1).toFixed(1)},${(pad.top + plotH).toFixed(1)}` +
      ` L ${xAt(0).toFixed(1)},${(pad.top + plotH).toFixed(1)} Z`;

    // Y grid ticks (4 steps)
    const ticks = 4;
    let gridHtml = "";
    for (let t = 0; t <= ticks; t++) {
      const val = minY + (spanY * t) / ticks;
      const y = yAt(val);
      gridHtml += `
        <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="var(--chart-grid)" stroke-width="1"/>
        <text x="${pad.left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="11.5" font-family="var(--font-sans)">${formatMoney(val, currentProduct.currency)}</text>
      `;
    }

    // X date labels (~5 labels)
    const xLabelCount = Math.min(5, sliced.length);
    let xLabelsHtml = "";
    for (let k = 0; k < xLabelCount; k++) {
      const idx = xLabelCount === 1 ? 0 : Math.round((k / (xLabelCount - 1)) * (sliced.length - 1));
      const x = xAt(idx);
      xLabelsHtml += `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="${k === 0 ? "start" : k === xLabelCount - 1 ? "end" : "middle"}" fill="var(--text-muted)" font-size="11.5" font-family="var(--font-sans)">${formatShortDate(sliced[idx].date)}</text>`;
    }

    // Reference lines
    const avgY = yAt(stats.average);
    const lowY = yAt(stats.lowest);
    const highY = yAt(stats.highest);
    const origY = yAt(currentProduct.advertisedOriginal);

    // Event dots
    const eventDotsHtml = sliced
      .map((pt, i) => {
        if (!pt.event) return "";
        return `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(pt.price).toFixed(1)}" r="4.5" fill="var(--bg-elevated)" stroke="var(--chart-line)" stroke-width="2.2"/>`;
      })
      .join("");

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.innerHTML = `
      <defs>
        <linearGradient id="priceAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--chart-area-top)"/>
          <stop offset="100%" stop-color="var(--chart-area-bottom)"/>
        </linearGradient>
      </defs>

      ${gridHtml}
      ${xLabelsHtml}

      <!-- Reference dashed lines -->
      <line x1="${pad.left}" y1="${highY.toFixed(1)}" x2="${width - pad.right}" y2="${highY.toFixed(1)}" stroke="var(--amber-bright)" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.8"/>
      <line x1="${pad.left}" y1="${avgY.toFixed(1)}" x2="${width - pad.right}" y2="${avgY.toFixed(1)}" stroke="var(--brand)" stroke-width="1.3" stroke-dasharray="5 5" opacity="0.75"/>
      <line x1="${pad.left}" y1="${lowY.toFixed(1)}" x2="${width - pad.right}" y2="${lowY.toFixed(1)}" stroke="var(--green-bright)" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.85"/>
      ${
        showOriginalLine
          ? `<line x1="${pad.left}" y1="${origY.toFixed(1)}" x2="${width - pad.right}" y2="${origY.toFixed(1)}" stroke="var(--red-bright)" stroke-width="1.8" stroke-dasharray="6 4"/>
             <text x="${width - pad.right}" y="${Math.max(14, origY - 6).toFixed(1)}" text-anchor="end" fill="var(--red)" font-size="11.5" font-weight="700" font-family="var(--font-sans)">Advertised original ${formatMoney(currentProduct.advertisedOriginal, currentProduct.currency)}</text>`
          : ""
      }

      <!-- Filled area & line -->
      <path d="${areaPath}" fill="url(#priceAreaGrad)"/>
      <path d="${linePath}" fill="none" stroke="var(--chart-line)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>

      ${eventDotsHtml}

      <!-- Interactive crosshair -->
      <line id="hoverGuide" x1="0" y1="${pad.top}" x2="0" y2="${pad.top + plotH}" stroke="var(--text-muted)" stroke-width="1.2" stroke-dasharray="3 3" visibility="hidden"/>
      <circle id="hoverDot" cx="0" cy="0" r="6" fill="var(--chart-line)" stroke="var(--bg-elevated)" stroke-width="2.5" visibility="hidden"/>

      <!-- Transparent hover/touch hit layer -->
      <rect id="chartHitRect" x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair"/>
    `;

    const hitRect = document.getElementById("chartHitRect");
    const hoverGuide = document.getElementById("hoverGuide");
    const hoverDot = document.getElementById("hoverDot");

    function updateHover(clientX) {
      const svgRect = svg.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      const relX = ((clientX - svgRect.left) / svgRect.width) * width;
      const ratio = clamp((relX - pad.left) / plotW, 0, 1);
      const idx = Math.round(ratio * (sliced.length - 1));
      const pt = sliced[idx];
      const cx = xAt(idx);
      const cy = yAt(pt.price);

      hoverGuide.setAttribute("x1", cx.toFixed(1));
      hoverGuide.setAttribute("x2", cx.toFixed(1));
      hoverGuide.setAttribute("visibility", "visible");
      hoverDot.setAttribute("cx", cx.toFixed(1));
      hoverDot.setAttribute("cy", cy.toFixed(1));
      hoverDot.setAttribute("visibility", "visible");

      tooltip.innerHTML = `
        <div class="tt-date">${formatFullDate(pt.date)}</div>
        <div class="tt-price tabular">${formatMoney(pt.price, currentProduct.currency)}</div>
        ${pt.event ? `<div class="tt-event">${escapeHtml(pt.event)}</div>` : ""}
      `;

      // Convert SVG coords back to container px & keep tooltip safely inside card
      const pxX = svgRect.left - stageRect.left + (cx / width) * svgRect.width;
      const pxY = svgRect.top - stageRect.top + (cy / height) * svgRect.height;
      const clampedX = clamp(pxX, 76, stageRect.width - 76);

      tooltip.style.left = `${clampedX}px`;
      tooltip.style.top = `${Math.max(46, pxY)}px`;
      tooltip.classList.add("visible");
    }

    function clearHover() {
      hoverGuide.setAttribute("visibility", "hidden");
      hoverDot.setAttribute("visibility", "hidden");
      tooltip.classList.remove("visible");
    }

    hitRect.addEventListener("pointermove", (e) => updateHover(e.clientX));
    hitRect.addEventListener("pointerdown", (e) => updateHover(e.clientX));
    hitRect.addEventListener("pointerleave", clearHover);
    svg.addEventListener("mouseleave", clearHover);
  }

  /* ========================================================================
     9. Navigation & Form Handling
     ======================================================================== */

  function handleCheckSubmission(rawValue, fromMini) {
    const parsed = parseInputUrl(rawValue);
    if (!parsed.ok) {
      if (fromMini) {
        goHome();
        urlInput.value = rawValue;
        clearInputBtn.hidden = !rawValue;
      }
      showSearchError(parsed.error);
      return;
    }

    hideSearchError();
    const matched = findDemoProduct(parsed.url);
    if (matched) {
      openProductReport(matched, true);
    } else {
      // Honest unknown-link state — never invent data!
      const cleanDomain = parsed.url.hostname.replace(/^www\./, "");
      unknownDomainEl.textContent = cleanDomain;
      history.replaceState(null, "", "#home");
      showView("unknown");
    }
  }

  function goHome() {
    currentProduct = null;
    history.replaceState(null, "", "#home");
    showView("home");
  }

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleCheckSubmission(urlInput.value, false);
  });

  miniSearchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleCheckSubmission(miniUrlInput.value, true);
  });

  urlInput.addEventListener("input", () => {
    clearInputBtn.hidden = !urlInput.value.trim();
    if (!searchError.hidden) hideSearchError();
  });

  clearInputBtn.addEventListener("click", () => {
    urlInput.value = "";
    clearInputBtn.hidden = true;
    hideSearchError();
    urlInput.focus();
  });

  brandHomeLink.addEventListener("click", (e) => {
    e.preventDefault();
    goHome();
  });

  backHomeBtn.addEventListener("click", goHome);
  unknownBackBtn.addEventListener("click", goHome);

  howItWorksBtn.addEventListener("click", () => {
    if (homeView.hidden) {
      goHome();
      setTimeout(() => {
        howItWorksSection.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      howItWorksSection.scrollIntoView({ behavior: "smooth" });
    }
  });

  // Restore product if page is opened/refreshed with #product=<id>
  function restoreFromHash() {
    const hash = window.location.hash;
    if (hash && hash.startsWith("#product=")) {
      const id = decodeURIComponent(hash.replace("#product=", ""));
      const product = PRODUCTS.find((p) => p.id === id);
      if (product) {
        urlInput.value = product.sampleUrl;
        clearInputBtn.hidden = false;
        openProductReport(product, false);
        return;
      }
    }
    showView("home");
  }

  /* ========================================================================
     10. Boot
     ======================================================================== */

  initTheme();
  renderSampleCards();
  restoreFromHash();
})();
