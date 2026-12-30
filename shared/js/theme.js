// Shared Dark / Light Theme Controller for Expense Tracker

(() => {
  const STORAGE_KEY = "expense_tracker_theme";
  const VALID_THEMES = new Set(["light", "dark"]);

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return VALID_THEMES.has(saved) ? saved : "light";
    } catch {
      return "light";
    }
  }

  function applyTheme(theme) {
    const next = VALID_THEMES.has(theme) ? theme : "light";
    document.documentElement.setAttribute("data-theme", next);

    const isDark = next === "dark";
    const buttons = document.querySelectorAll("[data-theme-toggle]");
    for (const btn of buttons) {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
      btn.setAttribute(
        "title",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );

      const label = btn.querySelector(".theme-toggle-label");
      if (label) {
        label.textContent = isDark ? "Light" : "Dark";
      }
    }

    return next;
  }

  function setTheme(theme) {
    const next = applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
    return next;
  }

  function getTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    return VALID_THEMES.has(current) ? current : getSavedTheme();
  }

  function toggleTheme() {
    return setTheme(getTheme() === "dark" ? "light" : "dark");
  }

  // Apply immediately in <head> to prevent light-to-dark flash on page load
  applyTheme(getSavedTheme());

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(getTheme());
    const buttons = document.querySelectorAll("[data-theme-toggle]");
    for (const btn of buttons) {
      btn.addEventListener("click", () => {
        toggleTheme();
      });
    }
  });

  // Keep theme in sync across open tabs
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      applyTheme(VALID_THEMES.has(event.newValue) ? event.newValue : "light");
    }
  });

  window.ExpenseTrackerTheme = {
    getTheme,
    setTheme,
    toggleTheme,
  };
})();
