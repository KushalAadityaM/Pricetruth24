/**
 * PriceTruth Enhancements — Strictly Additive Client Module
 * ---------------------------------------------------------
 * Loaded after app.js so app.js, styles.css, and data.js remain 100% untouched.
 * Features:
 *  1. High Contrast theme support + 3-way Light / Dark / High Contrast switcher
 *  2. Deal Score numeric score + 5-star ratings on every home card & report gauge
 *  3. Google Reviews & Cross-Site Reviews section in every product report
 *  4. Direct clickable retailer links in "Prices on Other Shopping Sites"
 *  5. Live URL submission pipeline calling /api/analyze (with honest fallback)
 *  6. Scroll progress bar, staggered reveal animations & SVG chart-draw animation
 */

(function () {
  "use strict";

  const DEMO = window.PRICETRUTH_DEMO;
  if (!DEMO || !Array.isArray(DEMO.products)) return;

  const htmlEl = document.documentElement;
  const THEME_KEY = "pricetruth-theme";
  const VALID_THEMES = ["light", "dark", "high-contrast"];
  let starUid = 0;
  let bypassLiveIntercept = false;
  let activeLiveProduct = null;
  let activePartialResult = null;
  let lastLiveMetaShownFor = null;

  /* ========================================================================
     1. Utilities & Deal Score Calculation (mirrors app.js formula exactly)
     ======================================================================== */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeHref(url) {
    const s = String(url || "").trim();
    return /^https?:\/\//i.test(s) ? s : "";
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  function computeDealScore(product) {
    const extraTotal = (product.extraCharges || []).reduce((s, c) => s + (c.amount || 0), 0);
    const currentTotal = (product.currentPrice || 0) + extraTotal;
    const prices = (product.priceHistory || []).map((p) => p.price);
    const highest = prices.length ? Math.max(...prices) : currentTotal;
    const lowest = prices.length ? Math.min(...prices) : currentTotal;

    const sites = (product.otherSites || [])
      .map((s) => ({ ...s, total: (s.price || 0) + (s.extraTotal || 0) }))
      .sort((a, b) => a.total - b.total);
    const bestSite = sites[0] || { total: currentTotal };

    let historyPts = 18;
    const range = highest - lowest;
    if ((product.trackingDays || 0) < 30) {
      historyPts = 17;
    } else if (range > 0) {
      const position = clamp((currentTotal - lowest) / range, 0, 1);
      historyPts = Math.round((1 - position) * 35);
    }

    let honestyPts = 12;
    if (product.discountVerdict === "genuine") honestyPts = 23;
    else if (product.discountVerdict === "insufficient") honestyPts = 12;
    else honestyPts = 5;

    let siteGapPct = bestSite.total > 0 ? ((currentTotal - bestSite.total) / bestSite.total) * 100 : 0;
    let sitePts = currentTotal <= bestSite.total ? 25 : Math.round(clamp(25 - siteGapPct * 1.4, 2, 25));

    const feePct = product.currentPrice > 0 ? (extraTotal / product.currentPrice) * 100 : 0;
    let feePts = extraTotal > 0 ? Math.round(clamp(15 - feePct * 3.8, 3, 13)) : 15;

    const total = clamp(historyPts + honestyPts + sitePts + feePts, 0, 100);
    const tone = total >= 80 ? "green" : total < 45 ? "red" : "amber";
    const stars = Math.round((total / 20) * 10) / 10;
    return { total, tone, stars };
  }

  function renderStarsSvg(rating, toneClass) {
    const clamped = clamp(Number(rating) || 0, 0, 5);
    const stars = [];
    const starPath =
      "M12 2.2l2.92 5.92 6.53.95-4.73 4.61 1.12 6.5L12 17.1l-5.84 3.08 1.12-6.5-4.73-4.61 6.53-.95L12 2.2z";

    for (let i = 1; i <= 5; i++) {
      const fillAmt = clamp(clamped - (i - 1), 0, 1);
      if (fillAmt >= 0.8) {
        stars.push(
          `<svg class="pt-star-svg ${toneClass}" viewBox="0 0 24 24" aria-hidden="true"><path d="${starPath}" fill="currentColor"/></svg>`
        );
      } else if (fillAmt >= 0.25) {
        const gid = `ptHalfStar${++starUid}`;
        stars.push(
          `<svg class="pt-star-svg ${toneClass}" viewBox="0 0 24 24" aria-hidden="true">` +
            `<defs><linearGradient id="${gid}"><stop offset="${Math.round(fillAmt * 100)}%" stop-color="currentColor"/><stop offset="${Math.round(fillAmt * 100)}%" stop-color="transparent"/></linearGradient></defs>` +
            `<path d="${starPath}" fill="url(#${gid})" stroke="currentColor" stroke-width="1.6" opacity="0.9"/>` +
          `</svg>`
        );
      } else {
        stars.push(
          `<svg class="pt-star-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="${starPath}" fill="none" stroke="var(--border-strong)" stroke-width="1.7"/></svg>`
        );
      }
    }
    return `<span class="pt-stars-icons" aria-hidden="true">${stars.join("")}</span>`;
  }

  function findProductById(id) {
    if (activeLiveProduct && activeLiveProduct.id === id) return activeLiveProduct;
    return DEMO.products.find((p) => p.id === id) || null;
  }

  /* ========================================================================
     2. High Contrast Theme & 3-Way Switcher
     ======================================================================== */

  function applyTheme(theme, persist) {
    const safe = VALID_THEMES.includes(theme) ? theme : "light";
    htmlEl.setAttribute("data-theme", safe);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, safe);
      } catch (_) {}
    }
    document.querySelectorAll(".pt-theme-btn").forEach((btn) => {
      const active = btn.getAttribute("data-pt-theme") === safe;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function mountThemeSwitcher() {
    document.body.classList.add("pt-enhanced");
    const actions = document.querySelector(".header-actions");
    if (!actions || document.getElementById("ptThemeSwitcher")) return;

    const switcher = document.createElement("div");
    switcher.id = "ptThemeSwitcher";
    switcher.className = "pt-theme-switcher";
    switcher.setAttribute("role", "group");
    switcher.setAttribute("aria-label", "Color theme");
    switcher.innerHTML = `
      <button type="button" class="pt-theme-btn" data-pt-theme="light" title="Light theme" aria-label="Light theme">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        <span>Light</span>
      </button>
      <button type="button" class="pt-theme-btn" data-pt-theme="dark" title="Dark theme" aria-label="Dark theme">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        <span>Dark</span>
      </button>
      <button type="button" class="pt-theme-btn" data-pt-theme="high-contrast" title="High contrast theme" aria-label="High contrast theme">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>
        <span>High Contrast</span>
      </button>
    `;
    actions.appendChild(switcher);

    switcher.querySelectorAll(".pt-theme-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.getAttribute("data-pt-theme"), true);
      });
    });

    // Restore saved high-contrast (app.js only checks light/dark)
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (_) {}
    if (saved === "high-contrast") {
      applyTheme("high-contrast", false);
    } else {
      applyTheme(htmlEl.getAttribute("data-theme") || "light", false);
    }

    // Intercept legacy #themeToggle in capture phase to cycle all 3 modes
    const legacyToggle = document.getElementById("themeToggle");
    if (legacyToggle) {
      legacyToggle.addEventListener(
        "click",
        (e) => {
          e.stopImmediatePropagation();
          const cur = htmlEl.getAttribute("data-theme") || "light";
          const next = VALID_THEMES[(VALID_THEMES.indexOf(cur) + 1) % VALID_THEMES.length];
          applyTheme(next, true);
        },
        true
      );
    }
  }

  /* ========================================================================
     3. Scroll Progress Bar, Header Elevation & Staggered Reveals
     ======================================================================== */

  let revealObserver = null;

  function initScrollAndMotion() {
    const bar = document.createElement("div");
    bar.className = "pt-scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    const header = document.querySelector(".site-header");
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const doc = document.documentElement;
          const scrollable = Math.max(doc.scrollHeight - window.innerHeight, 1);
          bar.style.transform = `scaleX(${clamp(window.scrollY / scrollable, 0, 1)})`;
          if (header) header.classList.toggle("pt-scrolled", window.scrollY > 12);
          ticking = false;
        });
      },
      { passive: true }
    );

    if ("IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const el = entry.target;
              el.classList.add("pt-revealed");
              revealObserver.unobserve(el);
            }
          });
        },
        { rootMargin: "0px 0px -30px 0px", threshold: 0.04 }
      );
    }
  }

  function observeReveal(el, delayMs) {
    if (!el || el.classList.contains("pt-revealed")) return;
    if (!revealObserver) {
      el.classList.add("pt-revealed");
      return;
    }
    el.classList.add("pt-reveal");
    if (delayMs > 0) el.style.transitionDelay = `${Math.min(delayMs, 260)}ms`;
    revealObserver.observe(el);
  }

  /* ========================================================================
     4. Enhance Home Sample Cards (Score + 5-Star Deal Score)
     ======================================================================== */

  function enhanceSampleCards() {
    const grid = document.getElementById("samplesGrid");
    if (!grid) return;

    const cards = grid.querySelectorAll(".sample-card");
    cards.forEach((card, idx) => {
      if (card.getAttribute("data-pt-enhanced") === "1") return;
      const id = card.getAttribute("data-product-id");
      const product = findProductById(id);
      if (!product) return;

      const deal = computeDealScore(product);
      const toneClass = `pt-tone-${deal.tone}`;

      // 1. Add corresponding score to the verdict badge ("Looks genuine • 88")
      const pill = card.querySelector(".sample-verdict-dot");
      if (pill && !pill.querySelector(".pt-verdict-score-num")) {
        const sep = document.createElement("span");
        sep.className = "pt-verdict-score-sep";
        sep.textContent = "•";
        const num = document.createElement("span");
        num.className = "pt-verdict-score-num";
        num.textContent = `${deal.total}`;
        pill.appendChild(sep);
        pill.appendChild(num);
        pill.setAttribute("title", `Deal Score: ${deal.total} out of 100 (${deal.stars.toFixed(1)}/5 stars)`);
      }

      // 2. Add Deal Score stars out of 5 above the bottom price divider
      const bottom = card.querySelector(".sample-card-bottom");
      if (bottom && !card.querySelector(".pt-stars-row")) {
        const starRow = document.createElement("div");
        starRow.className = "pt-stars-row";
        starRow.setAttribute("aria-label", `Deal score ${deal.stars.toFixed(1)} out of 5 stars`);
        starRow.innerHTML =
          `${renderStarsSvg(deal.stars, toneClass)}` +
          `<span class="pt-stars-value">${deal.stars.toFixed(1)}/5</span>` +
          `<span class="pt-stars-caption">Deal score</span>`;
        card.insertBefore(starRow, bottom);
      }

      card.setAttribute("data-pt-enhanced", "1");
      observeReveal(card, (idx % 4) * 55);
    });
  }

  /* ========================================================================
     5. Enhance Report View (Stars, Direct Links, Google Reviews, Live Meta)
     ======================================================================== */

  function animateChartPath() {
    const svg = document.getElementById("priceChartSvg");
    if (!svg) return;
    const paths = svg.querySelectorAll("path");
    paths.forEach((p) => {
      if (p.getAttribute("fill") === "none") {
        try {
          const len = Math.ceil(p.getTotalLength());
          p.style.setProperty("--pt-line-len", String(len));
          p.setAttribute("stroke-dasharray", String(len));
          p.setAttribute("stroke-dashoffset", String(len));
          p.classList.remove("pt-chart-line-anim");
          void p.getBoundingClientRect();
          p.classList.add("pt-chart-line-anim");
        } catch (_) {}
      } else {
        p.classList.remove("pt-chart-area-anim");
        void p.getBoundingClientRect();
        p.classList.add("pt-chart-area-anim");
      }
    });
  }

  function buildReviewsCardHtml(product) {
    const rev = product.reviews;
    if (!rev || !rev.bySite || !rev.bySite.length) {
      return `
        <article class="card pt-reviews-card" id="ptReviewsSection">
          <div class="card-header">
            <div>
              <h2 class="card-title">Google Reviews &amp; Cross-Site Ratings</h2>
              <p class="card-subtitle">Buyer ratings across Google Shopping and compared websites</p>
            </div>
            <span class="status-pill pill-amber">No live reviews exposed</span>
          </div>
          <p class="pt-reviews-summary">
            Public review scores weren't exposed in this retailer's structured data without an authorised review API key. You can check verified buyer reviews directly on Google below.
          </p>
          <div class="pt-direct-links">
            <a class="pt-direct-link-chip" target="_blank" rel="noopener noreferrer" href="${escapeHtml(safeHref(`https://www.google.com/search?q=${encodeURIComponent(product.name + " reviews")}`))}">Search Google Reviews ↗</a>
          </div>
        </article>
      `;
    }

    const overallTone = rev.overallRating >= 4.2 ? "pt-tone-green" : rev.overallRating >= 3.6 ? "pt-tone-amber" : "pt-tone-red";
    const badgeClass = rev.isDemo ? "pill-amber" : "pill-green";
    const badgeText = rev.isDemo ? "Demo reviews data" : "Live authorised data";

    const distHtml =
      Array.isArray(rev.distribution) && rev.distribution.length
        ? `<div class="pt-dist-bars">
            ${rev.distribution
              .map(
                (row) => `
                <div class="pt-dist-row">
                  <span class="pt-dist-label">${row.stars} ★</span>
                  <div class="pt-dist-track"><div class="pt-dist-fill" data-pt-width="${row.pct}%"></div></div>
                  <span class="pt-dist-pct">${row.pct}%</span>
                </div>`
              )
              .join("")}
          </div>`
        : `<div class="pt-reviews-summary" style="align-self:center;margin:0;">Star distribution breakdown is only shown when returned by an authorised review API.</div>`;

    const sentimentHtml = rev.sentiment
      ? `<div class="pt-sentiment-row">
          <span class="status-pill pill-green">${rev.sentiment.positive}% positive</span>
          <span class="status-pill pill-neutral">${rev.sentiment.neutral}% neutral</span>
          <span class="status-pill pill-red">${rev.sentiment.negative}% critical</span>
        </div>`
      : "";

    const prosConsHtml =
      rev.pros && rev.pros.length && rev.cons && rev.cons.length
        ? `<div class="pt-pros-cons">
            <div class="pt-pc-box pros">
              <h3>✓ What buyers praise</h3>
              <ul>${rev.pros.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
            </div>
            <div class="pt-pc-box cons">
              <h3>! Common watch-outs</h3>
              <ul>${rev.cons.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
            </div>
          </div>`
        : "";

    const siteCardsHtml = rev.bySite
      .map((s) => {
        const sTone = s.rating >= 4.2 ? "pt-tone-green" : s.rating >= 3.6 ? "pt-tone-amber" : "pt-tone-red";
        const rUrl = safeHref(s.reviewUrl);
        const stUrl = safeHref(s.storeUrl);
        return `
          <article class="review-site-card">
            <div class="review-site-head">
              <span class="review-site-name">${escapeHtml(s.store)}</span>
              <span class="review-site-rating">${renderStarsSvg(s.rating, sTone)} ${Number(s.rating).toFixed(1)}</span>
            </div>
            <div class="review-site-meta">${s.reviewCount ? `${Number(s.reviewCount).toLocaleString("en-IN")} ratings` : "Rating summary"} • ${escapeHtml(s.verifiedNote || "Public review")}</div>
            <p class="review-site-snippet">${escapeHtml(s.highlight || "")}</p>
            <div class="review-site-links">
              ${stUrl ? `<a href="${escapeHtml(stUrl)}" target="_blank" rel="noopener noreferrer">Visit ${escapeHtml(s.store)} ↗</a>` : ""}
              ${rUrl ? `<a href="${escapeHtml(rUrl)}" target="_blank" rel="noopener noreferrer">Read reviews ↗</a>` : ""}
            </div>
          </article>
        `;
      })
      .join("");

    const gUrl = safeHref(rev.googleUrl);

    return `
      <article class="card pt-reviews-card" id="ptReviewsSection">
        <div class="card-header">
          <div>
            <h2 class="card-title">Google Reviews &amp; Cross-Site Ratings</h2>
            <p class="card-subtitle">${escapeHtml(rev.sourceLabel || "Aggregated ratings across compared shopping websites")}</p>
          </div>
          <span class="status-pill ${badgeClass}">${escapeHtml(badgeText)}</span>
        </div>

        <div class="pt-reviews-hero">
          <div class="pt-reviews-score-box">
            <div class="pt-reviews-big-num">${Number(rev.overallRating).toFixed(1)}<span> / 5</span></div>
            ${renderStarsSvg(rev.overallRating, overallTone)}
            <div class="pt-reviews-count">${rev.totalReviews ? `${Number(rev.totalReviews).toLocaleString("en-IN")} total ratings across ${rev.bySite.length} sites` : `From ${rev.bySite.length} live source${rev.bySite.length > 1 ? "s" : ""}`}</div>
            ${gUrl ? `<a class="pt-google-link" href="${escapeHtml(gUrl)}" target="_blank" rel="noopener noreferrer">View on Google Shopping ↗</a>` : ""}
          </div>
          ${distHtml}
        </div>

        ${sentimentHtml}
        <p class="pt-reviews-summary">${escapeHtml(rev.summary || "")}</p>
        ${prosConsHtml}
        <div class="pt-site-reviews-grid">${siteCardsHtml}</div>
      </article>
    `;
  }

  function enhanceReportContent() {
    const reportContent = document.getElementById("reportContent");
    if (!reportContent || !reportContent.children.length) return;
    if (reportContent.getAttribute("data-pt-report-done") === "1") return;

    const hash = window.location.hash || "";
    const id = hash.startsWith("#product=") ? decodeURIComponent(hash.replace("#product=", "")) : "";
    const product =
      (activeLiveProduct && (!id || activeLiveProduct.id === id) ? activeLiveProduct : null) ||
      findProductById(id);
    if (!product) return;

    // 1. Update Demo Banner honestly for live vs demo reports
    const banner = document.querySelector("#reportView .demo-banner");
    if (banner) {
      if (product.isLive) {
        banner.classList.add("pt-live-banner");
        const srcs = (product.liveMeta && product.liveMeta.authorizedSources) || [];
        banner.innerHTML =
          `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>` +
          `<span><strong>Live authorised data:</strong> Retrieved from ${escapeHtml(srcs.join(", ") || "permitted public metadata")}. No past prices are invented.</span>`;
      } else {
        banner.classList.remove("pt-live-banner");
        banner.innerHTML =
          `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 8v4M12 16h.01"></path></svg>` +
          `<span><strong>Demo data:</strong> This report uses realistic sample figures for demonstration. No live store data is fetched.</span>`;
      }
    }

    // 2. Add Deal Score Stars inside the score gauge card
    const gauge = reportContent.querySelector(".score-gauge-card");
    if (gauge && !gauge.querySelector(".pt-gauge-stars")) {
      const deal = computeDealScore(product);
      const wrap = document.createElement("div");
      wrap.className = "pt-gauge-stars";
      wrap.innerHTML =
        `${renderStarsSvg(deal.stars, `pt-tone-${deal.tone}`)}` +
        `<span class="pt-stars-value">${deal.stars.toFixed(1)} / 5 stars</span>`;
      gauge.appendChild(wrap);
    }

    // 3. Add direct clickable retailer links inside "Prices on Other Shopping Sites"
    const sortedSites = (product.otherSites || [])
      .map((s) => ({ ...s, total: (s.price || 0) + (s.extraTotal || 0) }))
      .sort((a, b) => a.total - b.total);
    const rows = reportContent.querySelectorAll(".sites-table tbody .site-row");
    rows.forEach((row, idx) => {
      const site = sortedSites[idx];
      if (!site) return;
      const cell = row.querySelector(".site-name-cell");
      const href = safeHref(site.url);
      if (cell && href && !cell.querySelector(".pt-store-link")) {
        const a = document.createElement("a");
        a.className = "pt-store-link";
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = `Visit ${site.store} ↗`;
        cell.appendChild(a);
      }
    });

    // 4. Insert Google Reviews & Cross-Site Ratings card right after Other Shopping Sites
    if (!reportContent.querySelector("#ptReviewsSection")) {
      const fullCards = reportContent.querySelectorAll(".report-card-full");
      const targetAnchor = fullCards[1] || fullCards[0]; // Other shopping sites card
      const temp = document.createElement("div");
      temp.innerHTML = buildReviewsCardHtml(product);
      const revCard = temp.firstElementChild;
      if (targetAnchor && targetAnchor.parentNode) {
        targetAnchor.parentNode.insertBefore(revCard, targetAnchor.nextSibling);
      } else {
        reportContent.appendChild(revCard);
      }

      // Animate distribution bars smoothly
      requestAnimationFrame(() => {
        revCard.querySelectorAll(".pt-dist-fill").forEach((bar) => {
          bar.style.width = bar.getAttribute("data-pt-width") || "0%";
        });
      });
    }

    // 5. If live report, append Live Source Diagnostics panel
    if (product.isLive && product.liveMeta && !reportContent.querySelector("#ptLiveMetaCard")) {
      const lm = product.liveMeta;
      const panel = document.createElement("article");
      panel.id = "ptLiveMetaCard";
      panel.className = "card pt-reviews-card";
      panel.innerHTML = `
        <div class="card-header">
          <div>
            <h2 class="card-title">Live Extraction Details</h2>
            <p class="card-subtitle">Retailer detection, product ID &amp; public-permission check</p>
          </div>
          <span class="status-pill pill-green">${escapeHtml(lm.retailer.name)}</span>
        </div>
        <div class="pt-kv-grid">
          <div class="pt-kv"><div class="pt-kv-label">Retailer Detected</div><div class="pt-kv-val">${escapeHtml(lm.retailer.name)} (${escapeHtml(lm.retailer.domain)})</div></div>
          <div class="pt-kv"><div class="pt-kv-label">${escapeHtml(lm.retailer.identifier.type)}</div><div class="pt-kv-val">${escapeHtml(lm.retailer.identifier.value)}</div></div>
          <div class="pt-kv"><div class="pt-kv-label">robots.txt Check</div><div class="pt-kv-val">${lm.robots && lm.robots.allowed ? "Permitted" : "Restricted"}</div></div>
          <div class="pt-kv"><div class="pt-kv-label">Checked At</div><div class="pt-kv-val">${escapeHtml(new Date(lm.checkedAt).toLocaleString("en-IN"))}</div></div>
        </div>
        <div class="pt-direct-links">
          ${(lm.directLinks || [])
            .map((l) => {
              const h = safeHref(l.url);
              return h ? `<a class="pt-direct-link-chip" target="_blank" rel="noopener noreferrer" href="${escapeHtml(h)}">${escapeHtml(l.store)} ↗</a>` : "";
            })
            .join("")}
        </div>
        ${lm.warnings && lm.warnings.length ? `<ul class="pt-warnings-list">${lm.warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>` : ""}
      `;
      const footer = reportContent.querySelector(".report-footer-actions");
      if (footer && footer.parentNode) footer.parentNode.insertBefore(panel, footer);
    }

    // 6. Smooth scroll-reveal on report cards & draw animation on chart
    reportContent.querySelectorAll(".card").forEach((c, i) => observeReveal(c, i * 60));
    animateChartPath();

    // Observe chart SVG changes when user clicks 30D / 90D / 180D / Show original
    const chartSvg = document.getElementById("priceChartSvg");
    if (chartSvg && !chartSvg.getAttribute("data-pt-obs")) {
      chartSvg.setAttribute("data-pt-obs", "1");
      const chartObs = new MutationObserver(() => {
        chartObs.disconnect();
        animateChartPath();
        chartObs.observe(chartSvg, { childList: true });
      });
      chartObs.observe(chartSvg, { childList: true });
    }

    reportContent.setAttribute("data-pt-report-done", "1");
    lastLiveMetaShownFor = product.id;
  }

  /* ========================================================================
     6. Live Backend Integration (POST /api/analyze)
     ======================================================================== */

  function matchesExistingDemo(rawInput) {
    let candidate = rawInput.trim();
    if (!candidate) return true;
    if (!/^https?:\/\//i.test(candidate)) {
      if (candidate.includes(".") && !candidate.includes(" ")) candidate = "https://" + candidate;
      else return true; // let app.js display its validation error
    }
    try {
      const u = new URL(candidate);
      const host = u.hostname.toLowerCase().replace(/^www\./, "");
      const p = u.pathname.toLowerCase().replace(/\/+$/, "");
      return DEMO.products.some(
        (prod) =>
          host === prod.storeDomain.toLowerCase() &&
          (prod.matchPaths || []).some((mp) => p === mp.toLowerCase().replace(/\/+$/, ""))
      );
    } catch (_) {
      return true; // let app.js display validation error
    }
  }

  function showLiveOverlay(targetUrl) {
    removeLiveOverlay();
    const overlay = document.createElement("div");
    overlay.id = "ptLiveOverlay";
    overlay.className = "pt-live-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = `
      <div class="pt-live-modal">
        <h3>Checking live product link…</h3>
        <div class="pt-live-modal-sub">${escapeHtml(targetUrl)}</div>
        <div class="pt-shimmer-bar" aria-hidden="true"></div>
        <ul class="pt-pipeline-list" id="ptPipeList">
          <li class="pt-pipe-item is-done"><span class="pt-pipe-dot">✓</span><span>Receiving &amp; validating URL</span></li>
          <li class="pt-pipe-item is-active"><span class="pt-pipe-dot"></span><span>Identifying retailer &amp; extracting product ID</span></li>
          <li class="pt-pipe-item"><span class="pt-pipe-dot"></span><span>Checking robots.txt &amp; public permissions</span></li>
          <li class="pt-pipe-item"><span class="pt-pipe-dot"></span><span>Matching across retailers &amp; authorised reviews</span></li>
        </ul>
      </div>
    `;
    document.body.appendChild(overlay);
    return overlay;
  }

  function removeLiveOverlay() {
    const existing = document.getElementById("ptLiveOverlay");
    if (existing) existing.remove();
  }

  async function callAnalyzeApi(targetUrl) {
    const endpoints =
      window.location.protocol === "http:" || window.location.protocol === "https:"
        ? ["/api/analyze", "http://localhost:8787/api/analyze"]
        : ["http://localhost:8787/api/analyze"];

    let lastErr = null;
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: targetUrl })
        });
        if (res.ok || res.status === 400) {
          return await res.json();
        }
      } catch (err) {
        lastErr = err;
      }
    }
    return {
      status: "offline",
      message: lastErr ? "Local live backend is not running." : "Backend unavailable."
    };
  }

  function renderPartialInUnknownView(rawUrl, data) {
    activePartialResult = data;
    // Let app.js show unknownView cleanly first
    const unknownCard = document.querySelector("#unknownView .unknown-card");
    if (!unknownCard) return;

    const oldPanel = document.getElementById("ptPartialPanel");
    if (oldPanel) oldPanel.remove();

    const panel = document.createElement("div");
    panel.id = "ptPartialPanel";
    panel.className = "pt-live-panel";

    if (data.status === "partial" && data.retailer) {
      const pipeHtml = (data.pipeline || [])
        .map(
          (st) =>
            `<li class="pt-pipe-item ${st.ok ? "is-done" : "is-warn"}"><span class="pt-pipe-dot">${st.ok ? "✓" : "!"}</span><span><strong>${escapeHtml(st.step)}:</strong> ${escapeHtml(st.detail || "")}</span></li>`
        )
        .join("");
      const linksHtml = (data.directLinks || [])
        .map((l) => {
          const h = safeHref(l.url);
          return h ? `<a class="pt-direct-link-chip" target="_blank" rel="noopener noreferrer" href="${escapeHtml(h)}">${escapeHtml(l.store)} ↗</a>` : "";
        })
        .join("");
      panel.innerHTML = `
        <h3>Live Backend Lookup Summary</h3>
        <div class="pt-kv-grid">
          <div class="pt-kv"><div class="pt-kv-label">Retailer Identified</div><div class="pt-kv-val">${escapeHtml(data.retailer.name)}</div></div>
          <div class="pt-kv"><div class="pt-kv-label">${escapeHtml(data.retailer.identifier.type)}</div><div class="pt-kv-val">${escapeHtml(data.retailer.identifier.value)}</div></div>
          <div class="pt-kv"><div class="pt-kv-label">Inferred Product</div><div class="pt-kv-val">${escapeHtml(data.inferredTitle || "See retailer link")}</div></div>
          <div class="pt-kv"><div class="pt-kv-label">robots.txt Permission</div><div class="pt-kv-val">${data.robots && data.robots.allowed ? "Permitted" : "Restricted"}</div></div>
        </div>
        <ul class="pt-pipeline-list">${pipeHtml}</ul>
        ${data.warnings && data.warnings.length ? `<ul class="pt-warnings-list">${data.warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>` : ""}
        <h3 style="margin-top:16px;">Compare Directly Across Retailers &amp; Google Reviews</h3>
        <div class="pt-direct-links">${linksHtml}</div>
        <p class="pt-backend-hint">
          For automatic live prices &amp; Google review scores, add an authorised API key (e.g. <code>SERPAPI_KEY</code> or <code>KEEPA_API_KEY</code>) before starting the server. See <code>LIVE-SETUP.md</code>.
        </p>
      `;
    } else {
      let hostLabel = rawUrl;
      let guess = rawUrl;
      try {
        const u = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : "https://" + rawUrl);
        hostLabel = u.hostname.replace(/^www\./, "");
        guess = u.pathname.replace(/[-_/]+/g, " ").trim().slice(0, 60) || hostLabel;
      } catch (_) {}
      const q = encodeURIComponent(guess);
      panel.innerHTML = `
        <h3>Live Backend Offline (Demo Mode Active)</h3>
        <p class="pt-backend-hint" style="margin-top:0;">
          We did not invent prices for <strong>${escapeHtml(hostLabel)}</strong>. Double-click <code>Start-PriceTruth.bat</code> (or run <code>npm start</code>) to start the authorised live backend on <code>http://localhost:8787</code>.
        </p>
        <div class="pt-direct-links">
          <a class="pt-direct-link-chip" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?tbm=shop&q=${q}">Google Shopping ↗</a>
          <a class="pt-direct-link-chip" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent(guess + " reviews")}">Google Reviews ↗</a>
          <a class="pt-direct-link-chip" target="_blank" rel="noopener noreferrer" href="https://www.amazon.in/s?k=${q}">Amazon.in ↗</a>
          <a class="pt-direct-link-chip" target="_blank" rel="noopener noreferrer" href="https://www.flipkart.com/search?q=${q}">Flipkart ↗</a>
        </div>
      `;
    }

    const actions = unknownCard.querySelector(".unknown-actions");
    if (actions && actions.parentNode) {
      actions.parentNode.insertBefore(panel, actions);
    } else {
      unknownCard.appendChild(panel);
    }
  }

  function renderLiveProductViaApp(product, formEl, inputEl) {
    activeLiveProduct = product;
    // Temporarily add to DEMO.products (same array ref as app.js PRODUCTS)
    DEMO.products.push(product);
    try {
      bypassLiveIntercept = true;
      inputEl.value = product.sampleUrl;
      const reportContent = document.getElementById("reportContent");
      if (reportContent) reportContent.removeAttribute("data-pt-report-done");
      formEl.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    } finally {
      bypassLiveIntercept = false;
      const idx = DEMO.products.indexOf(product);
      if (idx !== -1) DEMO.products.splice(idx, 1);
    }
    setTimeout(enhanceReportContent, 0);
  }

  function wireLiveFormIntercept(formId, inputId) {
    const form = document.getElementById(formId);
    const input = document.getElementById(inputId);
    if (!form || !input) return;

    form.addEventListener(
      "submit",
      async (e) => {
        if (bypassLiveIntercept) return;
        const raw = input.value.trim();
        if (matchesExistingDemo(raw)) {
          activeLiveProduct = null;
          const oldPanel = document.getElementById("ptPartialPanel");
          if (oldPanel) oldPanel.remove();
          const rc = document.getElementById("reportContent");
          if (rc) rc.removeAttribute("data-pt-report-done");
          return; // Let app.js render demo report natively
        }

        e.preventDefault();
        e.stopImmediatePropagation();

        showLiveOverlay(raw);
        const result = await callAnalyzeApi(raw);
        removeLiveOverlay();

        if (result && result.status === "ok" && result.product) {
          renderLiveProductViaApp(result.product, form, input);
        } else {
          // Trigger app.js unknownView, then inject real diagnostics panel
          bypassLiveIntercept = true;
          try {
            form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
          } finally {
            bypassLiveIntercept = false;
          }
          renderPartialInUnknownView(raw, result || { status: "offline" });
        }
      },
      true
    );
  }

  /* ========================================================================
     7. Boot & Observers
     ======================================================================== */

  function boot() {
    initScrollAndMotion();
    mountThemeSwitcher();

    // Update product counts to reflect all 100 demo products
    document.querySelectorAll("[data-product-count]").forEach((el) => {
      el.textContent = String(DEMO.products.length);
    });

    // Enhance home sample grid initially and on every filter/search re-render
    enhanceSampleCards();
    const samplesGrid = document.getElementById("samplesGrid");
    if (samplesGrid) {
      const gridObs = new MutationObserver(() => enhanceSampleCards());
      gridObs.observe(samplesGrid, { childList: true });
    }

    // Enhance report view whenever app.js injects new report HTML
    const reportContent = document.getElementById("reportContent");
    if (reportContent) {
      const repObs = new MutationObserver(() => {
        if (reportContent.getAttribute("data-pt-report-done") === "1") {
          const titleEl = reportContent.querySelector(".product-title");
          const curTitle = titleEl ? titleEl.textContent : "";
          if (lastLiveMetaShownFor && !curTitle) return;
          return;
        }
        enhanceReportContent();
      });
      repObs.observe(reportContent, { childList: true });

      // Clear done flag when user clicks back home or switches product
      document.addEventListener("click", (e) => {
        if (
          e.target.closest(".sample-card") ||
          e.target.closest(".quick-chip") ||
          e.target.closest("#backHomeBtn") ||
          e.target.closest("#brandHomeLink")
        ) {
          if (e.target.closest("#backHomeBtn") || e.target.closest("#brandHomeLink")) {
            activeLiveProduct = null;
          }
          reportContent.removeAttribute("data-pt-report-done");
          setTimeout(enhanceReportContent, 20);
        }
      });
    }

    enhanceReportContent();
    wireLiveFormIntercept("searchForm", "urlInput");
    wireLiveFormIntercept("miniSearchForm", "miniUrlInput");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
