/**
 * Portico public-site measurement.
 * Consent-gated Google Tag Manager (GTM-MBM6CBSD → GA4 G-Q8N6N7TFWD).
 * Custom events match the Portico website measurement plan.
 */
(function () {
  var GTM_ID = "GTM-MBM6CBSD";
  var GA_ID = "G-Q8N6N7TFWD";
  var CONSENT_KEY = "portico-analytics-consent";
  var LINKER_DOMAINS = [
    "porticonow.com",
    "www.porticonow.com",
    "ourportico.com",
    "www.ourportico.com",
    "porticoworks.dev",
    "www.porticoworks.dev",
    "web.porticoworks.dev",
    "pmenetwork.com",
    "www.pmenetwork.com",
  ];
  var PUBLIC_HOST = /(^|\.)(porticonow\.com|ourportico\.com|porticoworks\.dev|pmenetwork\.com)$/i;
  var ENGAGE_MIN_MS = 3000;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  function qs(name) {
    try {
      return new URLSearchParams(location.search).get(name);
    } catch (e) {
      return null;
    }
  }

  function debug() {
    return qs("analytics_debug") === "1";
  }

  function isPublicHost() {
    var host = (location.hostname || "").toLowerCase();
    if (host === "localhost" || host === "127.0.0.1") return debug();
    return PUBLIC_HOST.test(host);
  }

  function gpcOn() {
    return navigator.globalPrivacyControl === true;
  }

  function readConsent() {
    try {
      return localStorage.getItem(CONSENT_KEY);
    } catch (e) {
      return null;
    }
  }

  function writeConsent(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch (e) {}
  }

  function analyticsAllowed() {
    if (gpcOn()) return false;
    if (window.__porticoAnalyticsHalted) return false;
    return readConsent() === "granted";
  }

  function privacyHref() {
    var host = (location.hostname || "").toLowerCase();
    if (host === "porticoworks.dev" || host === "www.porticoworks.dev") return "/privacy";
    return "https://porticoworks.dev/privacy";
  }

  function sanitizeTrackedUrl(href) {
    var raw = String(href || "").trim();
    if (!raw) return "";
    if (/^mailto:/i.test(raw)) return "mailto:";
    if (/^tel:/i.test(raw)) return "tel:";
    try {
      var url = new URL(raw, location.href);
      if (url.protocol === "mailto:") return "mailto:";
      if (url.protocol === "tel:") return "tel:";
      if (url.protocol === "http:" || url.protocol === "https:") {
        return (url.origin + url.pathname).slice(0, 200);
      }
      return (url.pathname || "").split("?")[0].split("#")[0].slice(0, 200);
    } catch (e) {
      return raw.split("?")[0].split("#")[0].replace(/^mailto:.*/i, "mailto:").slice(0, 200);
    }
  }

  function sanitizePagePath(path) {
    return String(path || "/")
      .split("?")[0]
      .split("#")[0]
      .slice(0, 200);
  }

  function redactPii(value) {
    if (typeof value !== "string") return value;
    return value.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]");
  }

  function injectStyles() {
    if (document.getElementById("portico-measure-css")) return;
    var css = document.createElement("style");
    css.id = "portico-measure-css";
    css.textContent =
      ".portico-consent{position:fixed;z-index:80;left:16px;right:16px;bottom:16px;max-width:42rem;margin:0 auto;padding:1rem 1.1rem;border:1px solid rgba(232,240,242,.18);border-radius:14px;background:#0c0c0c;color:#e8f0f2;box-shadow:0 16px 40px rgba(0,0,0,.45);font:500 0.92rem/1.45 Sora,system-ui,sans-serif}" +
      ".portico-consent p{margin:0 0 .85rem}" +
      ".portico-consent a{color:#00e854}" +
      ".portico-consent-actions{display:flex;flex-wrap:wrap;gap:.55rem}" +
      ".portico-consent button{appearance:none;border-radius:999px;padding:.45rem .9rem;font:600 .82rem/1.2 Sora,system-ui,sans-serif;cursor:pointer}" +
      ".portico-consent-allow{border:0;background:#00e854;color:#04140a}" +
      ".portico-consent-deny,.portico-consent-settings{border:1px solid rgba(232,240,242,.22);background:transparent;color:#e8f0f2}" +
      ".portico-consent button:disabled{opacity:.55;cursor:not-allowed}" +
      ".portico-cookie-settings{appearance:none;border:0;background:none;padding:0;color:inherit;font:inherit;cursor:pointer;text-decoration:underline;text-underline-offset:3px}" +
      "@media (max-width:640px){.portico-consent{left:10px;right:10px;bottom:10px}.portico-consent-actions{flex-direction:column}.portico-consent button{width:100%}}";
    document.head.appendChild(css);
  }

  function denyConsentSignals() {
    gtag("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }

  function sanitizedPageLocation() {
    return location.origin + sanitizePagePath(location.pathname);
  }

  function grantConsentSignals() {
    gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }

  function applyPrivacyPageContext() {
    gtag("set", { linker: { domains: LINKER_DOMAINS, accept_incoming: true } });
    gtag("set", { allow_google_signals: false, allow_ad_personalization_signals: false });
    gtag("set", {
      page_location: sanitizedPageLocation(),
      page_path: sanitizePagePath(location.pathname),
      page_referrer: document.referrer ? sanitizeTrackedUrl(document.referrer) : "",
    });
    if (debug()) gtag("set", { debug_mode: true });
  }

  function configureGoogleTag() {
    if (window.__porticoGaConfigured) return;
    window.__porticoGaConfigured = true;
    applyPrivacyPageContext();
    gtag("js", new Date());
    var config = {
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      linker: { domains: LINKER_DOMAINS, accept_incoming: true },
      page_location: sanitizedPageLocation(),
      page_path: sanitizePagePath(location.pathname),
      page_referrer: document.referrer ? sanitizeTrackedUrl(document.referrer) : "",
    };
    if (debug()) config.debug_mode = true;
    gtag("config", GA_ID, config);
  }

  function gtmReady() {
    return !!(
      window.google_tag_manager &&
      (window.google_tag_manager[GTM_ID] || window.google_tag_manager[GA_ID])
    );
  }

  function whenGtmReady(cb) {
    if (gtmReady()) {
      cb();
      return;
    }
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (gtmReady() || tries >= 50) {
        clearInterval(timer);
        cb();
      }
    }, 100);
  }

  function haltMeasurement() {
    window.__porticoAnalyticsHalted = true;
    window["ga-disable-" + GA_ID] = true;
    denyConsentSignals();
  }

  function resumeMeasurement() {
    window.__porticoAnalyticsHalted = false;
    window["ga-disable-" + GA_ID] = false;
  }

  function loadGtm() {
    if (!analyticsAllowed()) return;
    if (!isPublicHost() && !debug()) return;
    resumeMeasurement();
    grantConsentSignals();
    configureGoogleTag();
    if (window.__porticoGtmLoaded) return;
    window.__porticoGtmLoaded = true;
    window.dataLayer.push({
      "gtm.start": new Date().getTime(),
      event: "gtm.js",
    });
    var first = document.getElementsByTagName("script")[0];
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    if (first && first.parentNode) first.parentNode.insertBefore(s, first);
    else document.head.appendChild(s);
    if (debug()) console.info("[portico-measure] loaded", GTM_ID, GA_ID);
  }

  function track(name, params) {
    if (!analyticsAllowed()) return;
    var payload = {};
    Object.keys(params || {}).forEach(function (key) {
      var value = params[key];
      if (key === "link_url" || /url$/i.test(key)) payload[key] = sanitizeTrackedUrl(value);
      else payload[key] = redactPii(value);
    });
    payload.site_host = location.hostname;
    payload.page_path = sanitizePagePath(location.pathname);
    gtag("event", name, payload);
    if (debug()) console.info("[portico-measure]", name, payload);
  }

  function slug(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80);
  }

  function sectionId(el, index) {
    if (el.id) return el.id;
    var labelled = el.getAttribute("aria-labelledby");
    if (labelled) return labelled;
    var heading = el.querySelector("h1,h2,h3");
    if (heading && heading.textContent) return slug(heading.textContent) || "section-" + index;
    return "section-" + index;
  }

  function sectionName(el) {
    var heading = el.querySelector("h1,h2,h3");
    return heading && heading.textContent
      ? heading.textContent.replace(/\s+/g, " ").trim().slice(0, 120)
      : sectionId(el, 0);
  }

  function collectSections() {
    var nodes = document.querySelectorAll(
      "main section, body > section, .journey-steps > .step, article.story-card, article.product-card"
    );
    var out = [];
    nodes.forEach(function (el, i) {
      if (el.closest(".portico-consent")) return;
      out.push(el);
      el.setAttribute("data-analytics-section", sectionId(el, i + 1));
    });
    return out;
  }

  function wireSections() {
    var seen = {};
    var visibleSince = {};
    var accrued = {};

    function flush(id, now) {
      if (!visibleSince[id]) return;
      accrued[id] = (accrued[id] || 0) + (now - visibleSince[id]);
      visibleSince[id] = 0;
    }

    function reportEngagement(id, name) {
      var ms = accrued[id] || 0;
      if (ms < ENGAGE_MIN_MS) return;
      track("section_engagement", {
        section_id: id,
        section_name: name,
        section_duration_ms: Math.round(ms),
      });
      accrued[id] = 0;
    }

    var sections = collectSections();
    if (!sections.length || !("IntersectionObserver" in window)) return;

    var names = {};
    function visibleHeight(el) {
      var rect = el.getBoundingClientRect();
      var top = Math.max(rect.top, 0);
      var bottom = Math.min(rect.bottom, window.innerHeight || 0);
      return Math.max(0, bottom - top);
    }

    function sectionIsActive(el) {
      var rect = el.getBoundingClientRect();
      var visible = visibleHeight(el);
      var needed = Math.min(rect.height * 0.4, (window.innerHeight || 0) * 0.35);
      return visible >= Math.max(needed, 80);
    }

    function syncSection(el, now) {
      var id = el.getAttribute("data-analytics-section");
      names[id] = names[id] || sectionName(el);
      if (sectionIsActive(el)) {
        if (!seen[id]) {
          seen[id] = true;
          track("section_view", { section_id: id, section_name: names[id] });
        }
        if (!visibleSince[id]) visibleSince[id] = now;
      } else if (visibleSince[id]) {
        flush(id, now);
        reportEngagement(id, names[id]);
      }
    }

    function syncAll() {
      var now = Date.now();
      sections.forEach(function (el) {
        syncSection(el, now);
      });
    }

    var observer = new IntersectionObserver(
      function () {
        syncAll();
      },
      { threshold: [0, 0.05, 0.1, 0.15, 0.25, 0.35, 0.5, 0.75, 1] }
    );

    sections.forEach(function (el) {
      observer.observe(el);
    });

    syncAll();
    window.addEventListener("load", syncAll);
    window.addEventListener("resize", syncAll);
    window.addEventListener("scroll", syncAll, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncAll);
    }

    function flushAll() {
      var now = Date.now();
      Object.keys(visibleSince).forEach(function (id) {
        flush(id, now);
        reportEngagement(id, names[id] || id);
      });
    }
    window.addEventListener("pagehide", flushAll);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") flushAll();
    });
  }

  function diagramRoot(node) {
    if (!node || !node.closest) return null;
    return node.closest(
      "[data-agents-diagram], figure[class*='diagram'], figure.two-zones, figure.home-flow, figure.shot, .hero-art, .arch-art figure"
    );
  }

  function diagramId(root) {
    return (
      root.getAttribute("data-analytics-diagram") ||
      root.getAttribute("data-agents-diagram") ||
      root.id ||
      (root.className && String(root.className).split(/\s+/)[0]) ||
      "diagram"
    );
  }

  function closestAnchor(node) {
    while (node && node.nodeName !== "A") node = node.parentNode;
    return node && node.href ? node : null;
  }

  function hrefPath(anchor) {
    try {
      return new URL(anchor.href, location.href);
    } catch (e) {
      return null;
    }
  }

  function isNavClick(anchor) {
    return !!(anchor.closest("header, nav, footer, .site-header, .site-footer"));
  }

  function isStartHref(url) {
    if (!url) return false;
    var path = url.pathname.replace(/\/+$/, "") || "/";
    return path === "/start" || /\/start$/.test(path) || path === "/get-started" || /\/get-started$/.test(path);
  }

  function isBetaHref(url, anchor) {
    if (anchor && /beta@porticoworks\.dev/i.test(anchor.getAttribute("href") || "")) return true;
    if (!url) return false;
    var path = url.pathname.replace(/\/+$/, "") || "/";
    return path === "/beta" || /\/beta$/.test(path);
  }

  function wireClicks() {
    document.addEventListener(
      "click",
      function (event) {
        var diagram = diagramRoot(event.target);
        if (diagram) {
          var actionEl = event.target.closest && event.target.closest("[data-action], button, a");
          track("diagram_interaction", {
            diagram_id: diagramId(diagram),
            interaction: actionEl
              ? actionEl.getAttribute("data-action") || slug(actionEl.textContent) || "control"
              : "explore",
          });
        }

        var anchor = closestAnchor(event.target);
        if (!anchor) return;
        var url = hrefPath(anchor);
        var href = anchor.getAttribute("href") || "";

        if (isNavClick(anchor)) {
          track("navigation_click", {
            link_text: (anchor.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80),
            link_url: href,
            outbound: url ? url.origin !== location.origin : false,
          });
        }

        if (/^mailto:/i.test(href)) {
          if (/beta@porticoworks\.dev/i.test(href) || anchor.classList.contains("beta-signup-cta")) {
            track("beta_email_click", { method: "mailto" });
          } else {
            track("contact_click", { method: "mailto", link_url: href });
          }
          return;
        }

        if (isStartHref(url)) {
          track("quickstart_view", { action_type: "click", link_url: href });
        }
        if (isBetaHref(url, anchor) && !/^mailto:/i.test(href)) {
          track("beta_signup_start", { action_type: "click", link_url: href });
        }
      },
      true
    );
  }

  function wirePageEvents() {
    var path = (location.pathname || "/").replace(/\/+$/, "") || "/";
    if (path === "/start" || /\/start$/.test(path) || path === "/get-started" || /\/get-started$/.test(path)) {
      track("quickstart_view", { action_type: "page" });
    }
    if (path === "/beta" || /\/beta$/.test(path)) {
      track("beta_signup_start", { action_type: "page" });
    }
  }

  function hideBanner() {
    var el = document.getElementById("portico-consent");
    if (el) el.remove();
  }

  function denyAnalytics() {
    writeConsent("denied");
    haltMeasurement();
    hideBanner();
  }

  function allowAnalytics() {
    if (gpcOn()) {
      denyAnalytics();
      return;
    }
    writeConsent("granted");
    resumeMeasurement();
    hideBanner();
    startMeasurement();
  }

  function showBanner() {
    injectStyles();
    hideBanner();
    var bar = document.createElement("div");
    bar.id = "portico-consent";
    bar.className = "portico-consent";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-labelledby", "portico-consent-title");
    bar.setAttribute("aria-live", "polite");
    var gpcNote = gpcOn()
      ? " Global Privacy Control is on, so analytics stay off."
      : "";
    bar.innerHTML =
      '<p id="portico-consent-title">We use optional analytics cookies to see which pages and sections help people understand Portico. Ads stay off. You can change this later in Cookie settings.' +
      gpcNote +
      ' <a href="' +
      privacyHref() +
      '">Privacy</a></p>' +
      '<div class="portico-consent-actions">' +
      '<button type="button" class="portico-consent-allow">Allow analytics</button>' +
      '<button type="button" class="portico-consent-deny">Essential only</button>' +
      "</div>";
    var allowBtn = bar.querySelector(".portico-consent-allow");
    if (gpcOn()) allowBtn.disabled = true;
    allowBtn.addEventListener("click", allowAnalytics);
    bar.querySelector(".portico-consent-deny").addEventListener("click", denyAnalytics);
    document.body.appendChild(bar);
  }

  function wireCookieSettings() {
    injectStyles();
    document.querySelectorAll("[data-cookie-settings]").forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        showBanner();
      });
    });
    if (document.querySelector("[data-cookie-settings]")) return;
    var footer = document.querySelector("footer, .site-footer");
    if (!footer) return;
    var p = document.createElement("p");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "portico-cookie-settings";
    btn.setAttribute("data-cookie-settings", "");
    btn.textContent = "Cookie settings";
    btn.addEventListener("click", function () {
      showBanner();
    });
    p.appendChild(btn);
    footer.appendChild(p);
  }

  var started = false;
  function startMeasurement() {
    if (!analyticsAllowed()) return;
    loadGtm();
    if (started) return;
    started = true;
    whenGtmReady(function () {
      if (!analyticsAllowed()) return;
      applyPrivacyPageContext();
      wireSections();
      wireClicks();
      wirePageEvents();
    });
  }

  function boot() {
    wireCookieSettings();
    if (gpcOn()) {
      writeConsent("denied");
      haltMeasurement();
      return;
    }
    if (analyticsAllowed()) {
      startMeasurement();
      return;
    }
    if (!readConsent()) showBanner();
  }

  window.PorticoMeasure = {
    track: track,
    showBanner: showBanner,
    consent: readConsent,
    allowed: analyticsAllowed,
    sanitizeUrl: sanitizeTrackedUrl,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
