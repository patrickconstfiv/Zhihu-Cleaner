(function () {
  const FILTER_DATA = window.ZHIHU_FILTER_DATA;
  const DEFAULT_SETTINGS = {
    hideLowSignal: true,
    hideFlamebait: true,
    hidePolitical: false,
    strength: "medium",
    negativeKeywords: FILTER_DATA.negativeKeywords
  };

  const FEED_AD_SELECTORS = [".Pc-feedAd-new"];
  const SIDEBAR_AD_CONTAINERS = [".Card.css-1wts3mx", ".Pc-card.Card", ".Pc-card"];
  const SIDEBAR_AD_MARKERS = [
    ".Business-Card-PcRightBanner-link",
    ".Business-Card-PcRightBanner-img",
    ".Banner-adTag",
    ".Banner-image",
    ".Pc-card .Banner-link"
  ];
  const FEED_CARD_SELECTORS = [
    ".TopstoryItem",
    ".Card.TopstoryItem",
    "[data-za-detail-view-path-module='FeedItem']",
    ".ContentItem"
  ];
  const PLACEHOLDER_STYLE = {
    boxSizing: "border-box",
    margin: "8px 0",
    padding: "10px 14px",
    borderRadius: "12px",
    border: "1px dashed rgba(148, 163, 184, 0.65)",
    background: "rgba(248, 250, 252, 0.96)",
    color: "#64748b",
    fontSize: "13px",
    lineHeight: "1.4",
    letterSpacing: "0.02em"
  };

  const placeholderMap = new WeakMap();
  let settings = ensureSettings(DEFAULT_SETTINGS);
  let observer = null;
  let scanTimer = null;

  function normalize(text) {
    return String(text || "")
      .replace(/\s+/g, "")
      .replace(/[，。！？、,.!?;:（）()【】\[\]<>《》"'“”‘’·—\-_/\\|]/g, "")
      .trim();
  }

  function cloneKeywordGroups(groups) {
    const source = groups || {};
    return {
      lowSignal: Array.isArray(source.lowSignal) ? source.lowSignal.map((item) => ({ ...item })) : [],
      flamebait: Array.isArray(source.flamebait) ? source.flamebait.map((item) => ({ ...item })) : [],
      political: Array.isArray(source.political) ? source.political.map((item) => ({ ...item })) : []
    };
  }

  function sanitizeKeywordEntry(entry) {
    const text = String(entry?.text || "").trim();
    const weight = ["high", "medium", "low"].includes(entry?.weight) ? entry.weight : "low";
    return text ? { text, weight } : null;
  }

  function sanitizeKeywordGroups(groups) {
    const fallback = cloneKeywordGroups(FILTER_DATA.negativeKeywords);
    if (!groups || typeof groups !== "object") return fallback;

    for (const key of ["lowSignal", "flamebait", "political"]) {
      fallback[key] = Array.isArray(groups[key])
        ? groups[key].map(sanitizeKeywordEntry).filter(Boolean)
        : fallback[key];
    }

    return fallback;
  }

  function ensureSettings(raw) {
    return {
      hideLowSignal: raw?.hideLowSignal !== false,
      hideFlamebait: raw?.hideFlamebait !== false,
      hidePolitical: !!raw?.hidePolitical,
      strength: ["low", "medium", "high"].includes(raw?.strength) ? raw.strength : "medium",
      negativeKeywords: sanitizeKeywordGroups(raw?.negativeKeywords)
    };
  }

  function getWeightValue(level) {
    return FILTER_DATA.scoring.weights[level] || 0;
  }

  function getThreshold(strength) {
    return FILTER_DATA.scoring.thresholds[strength] || FILTER_DATA.scoring.thresholds.medium;
  }

  function isHomepage() {
    return location.origin === "https://www.zhihu.com" && location.pathname === "/";
  }

  function isSidebarNode(node) {
    return !!node.closest("aside, .Sticky, .Question-sideColumn, .Topstory-rightColumn, .GlobalSideBar");
  }

  function isFeedAd(node) {
    return FEED_AD_SELECTORS.some((selector) => node.matches?.(selector) || node.querySelector?.(selector));
  }

  function isSidebarAd(node) {
    return SIDEBAR_AD_MARKERS.some((selector) => node.matches?.(selector) || node.querySelector?.(selector));
  }

  function getSidebarAdContainer(node) {
    return (
      node.closest(".Card.css-1wts3mx") ||
      node.closest(".Pc-card.Card") ||
      node.closest(".Pc-card") ||
      node.closest(".Card") ||
      node.closest(".Business-Card-PcRightBanner-link")
    );
  }

  function getQuestionLink(card) {
    return card.querySelector(".ContentItem-title a, h2 a, h3 a, a[href*='/question/']");
  }

  function extractTitle(card) {
    const metaTitle = card.querySelector("meta[itemprop='name']")?.getAttribute("content");
    if (metaTitle) return normalize(metaTitle);

    const titleNode = getQuestionLink(card);
    const titleText = normalize(titleNode?.innerText || titleNode?.textContent);
    if (titleText) return titleText;

    const dataZop = card.querySelector("[data-zop]")?.getAttribute("data-zop");
    if (dataZop) {
      try {
        const parsed = JSON.parse(dataZop);
        if (parsed?.title) return normalize(parsed.title);
      } catch {
        // ignore malformed JSON payloads
      }
    }

    return "";
  }

  function calculateLengthDelta(text) {
    return text.length - FILTER_DATA.scoring.idealLength;
  }

  function hasQuestionEnding(text) {
    return /[?？]$/.test(String(text || "").trim());
  }

  function applyKeywordScores(score, text, keywordEntries, direction, hits) {
    let nextScore = score;

    for (const entry of keywordEntries) {
      const keyword = normalize(entry.text);
      if (!keyword || !text.includes(keyword)) continue;

      nextScore += direction * getWeightValue(entry.weight);
      if (hits && !hits.includes(entry.text)) hits.push(entry.text);
    }

    return nextScore;
  }

  function getEnabledNegativeGroups() {
    const groups = [];
    if (settings.hideLowSignal) groups.push(["lowSignal", settings.negativeKeywords.lowSignal]);
    if (settings.hideFlamebait) groups.push(["flamebait", settings.negativeKeywords.flamebait]);
    if (settings.hidePolitical) groups.push(["political", settings.negativeKeywords.political]);
    return groups;
  }

  function classifyTitle(title) {
    const enabledGroups = getEnabledNegativeGroups();
    if (enabledGroups.length === 0) {
      return { hidden: false, score: FILTER_DATA.scoring.baseScore, reason: "", matchedGroups: [] };
    }

    let score = FILTER_DATA.scoring.baseScore;
    score += calculateLengthDelta(title);
    if (!hasQuestionEnding(title)) score -= 10;

    const matchedGroups = [];
    const matchedKeywords = [];

    for (const [groupName, keywords] of enabledGroups) {
      const before = score;
      score = applyKeywordScores(score, title, keywords, -1, matchedKeywords);
      if (score !== before) matchedGroups.push(groupName);
    }

    score = applyKeywordScores(score, title, FILTER_DATA.positiveKeywords, 1);

    return {
      hidden: score < getThreshold(settings.strength),
      score,
      reason: matchedGroups[0] || "",
      matchedGroups,
      matchedKeywords
    };
  }

  function createPlaceholder(text) {
    const placeholder = document.createElement("div");
    placeholder.className = "zh-filter-placeholder";
    placeholder.textContent = text;
    Object.assign(placeholder.style, PLACEHOLDER_STYLE);
    return placeholder;
  }

  function getPlaceholder(node, text) {
    let placeholder = placeholderMap.get(node);
    if (!placeholder) {
      placeholder = createPlaceholder(text);
      placeholderMap.set(node, placeholder);
    } else {
      placeholder.textContent = text;
    }
    return placeholder;
  }

  function hideWithPlaceholder(node, text) {
    if (!node) return;
    const placeholder = getPlaceholder(node, text);
    if (node.parentNode && placeholder.parentNode !== node.parentNode) {
      node.parentNode.insertBefore(placeholder, node);
    }
    node.setAttribute("data-zh-filter-hidden", "1");
    node.style.setProperty("display", "none", "important");
  }

  function hideDirectly(node) {
    if (!node) return;
    node.setAttribute("data-zh-filter-hidden", "1");
    node.style.setProperty("display", "none", "important");
  }

  function restoreNode(node) {
    if (!node) return;
    node.style.removeProperty("display");
    node.removeAttribute("data-zh-filter-hidden");
    node.removeAttribute("data-zh-filter-reason");

    const placeholder = placeholderMap.get(node);
    if (placeholder?.parentNode) {
      placeholder.parentNode.removeChild(placeholder);
    }
    placeholderMap.delete(node);
  }

  function restoreAll() {
    document.querySelectorAll("[data-zh-filter-hidden='1']").forEach((node) => restoreNode(node));
  }

  function processAds() {
    document.querySelectorAll(FEED_AD_SELECTORS.join(",")).forEach((ad) => {
      hideWithPlaceholder(ad, "已隐藏");
    });

    document.querySelectorAll(SIDEBAR_AD_CONTAINERS.join(",")).forEach((node) => {
      if (!isSidebarNode(node)) return;
      if (isSidebarAd(node)) hideDirectly(node);
    });

    document.querySelectorAll("aside .Card, aside .Pc-card, .Topstory-rightColumn .Card, .Topstory-rightColumn .Pc-card").forEach((node) => {
      if (!isSidebarAd(node)) return;
      const container = getSidebarAdContainer(node) || node;
      hideDirectly(container);
    });

    document.querySelectorAll(".Card, .Pc-card, a, div, img").forEach((node) => {
      if (!isSidebarNode(node) || !isSidebarAd(node)) return;
      const container = getSidebarAdContainer(node) || node;
      hideDirectly(container);
    });
  }

  function processFeedCard(card) {
    if (!card || isSidebarNode(card) || isFeedAd(card)) return;
    if (card.closest("header, nav, footer, aside")) return;

    const questionLink = getQuestionLink(card);
    if (!questionLink) return;

    const title = extractTitle(card);
    if (!title) return;

    const result = classifyTitle(title);
    if (result.hidden) {
      hideWithPlaceholder(card, "已隐藏");
      card.setAttribute("data-zh-filter-reason", result.reason);
      return;
    }

    restoreNode(card);
  }

  function scan() {
    if (!isHomepage()) {
      restoreAll();
      return;
    }

    processAds();
    document.querySelectorAll(FEED_CARD_SELECTORS.join(",")).forEach((card) => {
      processFeedCard(card);
    });
  }

  function scheduleScan() {
    clearTimeout(scanTimer);
    scanTimer = window.setTimeout(scan, 120);
  }

  function disconnectObserver() {
    if (observer) observer.disconnect();
    observer = null;
  }

  function connectObserver() {
    disconnectObserver();
    observer = new MutationObserver(scheduleScan);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function applySettings(raw) {
    settings = ensureSettings(raw);
    restoreAll();

    if (!isHomepage()) {
      disconnectObserver();
      return;
    }

    connectObserver();
    scan();
  }

  chrome.storage.sync.get(DEFAULT_SETTINGS, (result) => {
    applySettings(result);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "sync") return;

    const next = { ...settings };
    let changed = false;

    for (const [key, value] of Object.entries(changes)) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, key)) {
        next[key] = value.newValue;
        changed = true;
      }
    }

    if (changed) applySettings(next);
  });
})();
