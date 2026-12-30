// Shared frontend configuration & utilities for Expense Tracker

(() => {
  const DEFAULT_CATEGORIES = [
    "Transfers",
    "Groceries & Essentials",
    "Health & Wellness",
    "Entertainment",
    "Food & Dining",
    "Shopping & Lifestyle",
    "Fuel",
    "Bills & Utilities",
    "Transport",
    "Miscellaneous",
  ];

  const CATEGORY_COLORS = {
    Transfers: { bg: "#dbeafe", fg: "#1d4ed8", bar: "#8edb63" },
    "Groceries & Essentials": { bg: "#dcfce7", fg: "#15803d", bar: "#05b870" },
    "Health & Wellness": { bg: "#ffe4e6", fg: "#be123c", bar: "#eb008b" },
    Entertainment: { bg: "#f3e8ff", fg: "#7e22ce", bar: "#8ecc5b" },
    "Food & Dining": { bg: "#ffedd5", fg: "#c2410c", bar: "#5d5ce6" },
    "Shopping & Lifestyle": { bg: "#fce7f3", fg: "#be185d", bar: "#f59e0b" },
    Fuel: { bg: "#fef3c7", fg: "#b45309", bar: "#483ce6" },
    "Bills & Utilities": { bg: "#e0e7ff", fg: "#4338ca", bar: "#2e85c8" },
    Transport: { bg: "#cffafe", fg: "#0e7490", bar: "#0ea5e9" },
    Miscellaneous: { bg: "#e2e8f0", fg: "#334155", bar: "#64748b" },
  };

  const FALLBACK_BAR_COLORS = [
    "#8edb63",
    "#05b870",
    "#eb008b",
    "#5d5ce6",
    "#f59e0b",
    "#483ce6",
    "#2e85c8",
    "#0ea5e9",
  ];

  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const compactInrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  function formatCompactInr(amount) {
    const num = Number(amount) || 0;
    const rounded = Math.round(num * 100) / 100;
    return compactInrFormatter.format(rounded);
  }

  function getLocalDateTimeValue(date = new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
    return (
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
      `T${pad(date.getHours())}:${pad(date.getMinutes())}`
    );
  }

  function formatDisplayDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Unknown date";
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  function normalizeCategoryKey(category) {
    const raw = (category || "").trim().toLowerCase();
    if (raw === "grocery & essential" || raw === "groceries & essential") {
      return "groceries & essentials";
    }
    return raw;
  }

  function getCategoryStyle(category) {
    const key = normalizeCategoryKey(category);
    const matched = Object.entries(CATEGORY_COLORS).find(
      ([name]) => name.toLowerCase() === key
    );
    if (matched) return matched[1];

    // Deterministic bar color for custom categories
    let hash = 0;
    for (let i = 0; i < key.length; i += 1) {
      hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }
    return {
      bg: "rgba(15, 118, 110, 0.14)",
      fg: "#0f766e",
      bar: FALLBACK_BAR_COLORS[hash % FALLBACK_BAR_COLORS.length],
    };
  }

  function getCategoryInitial(category) {
    return (category || "?").trim().charAt(0).toUpperCase();
  }

  window.ExpenseTrackerShared = {
    API_BASE_URL: window.location.protocol === "file:" ? "http://localhost:3000" : "",
    DEFAULT_CATEGORIES,
    CATEGORY_COLORS,
    inrFormatter,
    compactInrFormatter,
    formatCompactInr,
    getLocalDateTimeValue,
    formatDisplayDate,
    normalizeCategoryKey,
    getCategoryStyle,
    getCategoryInitial,
  };
})();
