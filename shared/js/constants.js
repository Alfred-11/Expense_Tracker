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
    Transfers: { bg: "#dbeafe", fg: "#1d4ed8" },
    "Groceries & Essentials": { bg: "#dcfce7", fg: "#15803d" },
    "Health & Wellness": { bg: "#ffe4e6", fg: "#be123c" },
    Entertainment: { bg: "#f3e8ff", fg: "#7e22ce" },
    "Food & Dining": { bg: "#ffedd5", fg: "#c2410c" },
    "Shopping & Lifestyle": { bg: "#fce7f3", fg: "#be185d" },
    Fuel: { bg: "#fef3c7", fg: "#b45309" },
    "Bills & Utilities": { bg: "#e0e7ff", fg: "#4338ca" },
    Transport: { bg: "#cffafe", fg: "#0e7490" },
    Miscellaneous: { bg: "#e2e8f0", fg: "#334155" },
  };

  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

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

  function getCategoryStyle(category) {
    return (
      CATEGORY_COLORS[category] || {
        bg: "rgba(15, 118, 110, 0.14)",
        fg: "#0f766e",
      }
    );
  }

  function getCategoryInitial(category) {
    return (category || "?").trim().charAt(0).toUpperCase();
  }

  window.ExpenseTrackerShared = {
    API_BASE_URL: window.location.protocol === "file:" ? "http://localhost:3000" : "",
    DEFAULT_CATEGORIES,
    CATEGORY_COLORS,
    inrFormatter,
    getLocalDateTimeValue,
    formatDisplayDate,
    getCategoryStyle,
    getCategoryInitial,
  };
})();
