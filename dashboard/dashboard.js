// Expense Tracker - Expense Dashboard Logic (MongoDB Summary & Recent Expenses)

const {
  DEFAULT_CATEGORIES,
  API_BASE_URL,
  inrFormatter,
  formatDisplayDate,
  getCategoryStyle,
  getCategoryInitial,
} = window.ExpenseTrackerShared;

// Elements
const navUsername = document.getElementById("navUsername");
const navGmail = document.getElementById("navGmail");
const userAvatar = document.getElementById("userAvatar");
const currentMonthBadge = document.getElementById("currentMonthBadge");
const monthLabelSub = document.getElementById("monthLabelSub");
const logoutBtn = document.getElementById("logoutBtn");

const totalSpentValue = document.getElementById("totalSpentValue");
const totalCountSub = document.getElementById("totalCountSub");
const monthSpentValue = document.getElementById("monthSpentValue");
const topCategoryValue = document.getElementById("topCategoryValue");
const topCategorySub = document.getElementById("topCategorySub");

const filterCategory = document.getElementById("filterCategory");
const expenseList = document.getElementById("expenseList");
const listSubtitle = document.getElementById("listSubtitle");
const toastEl = document.getElementById("toast");

let currentUser = null;
let allExpenses = [];
let customCategories = [];
let toastTimer = null;

function showToast(type, message) {
  toastEl.className = `toast ${type}`;
  toastEl.textContent = message;
  toastEl.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3600);
}

function getStorageKey() {
  return currentUser ? `expense_tracker_custom_cats_${currentUser.id}` : null;
}

function loadLocalCustomCategories() {
  const key = getStorageKey();
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === "string" && item.trim())
      : [];
  } catch {
    return [];
  }
}

function renderFilterOptions(serverCustomCats = []) {
  const previousFilter = filterCategory.value || "ALL";
  const defaultSet = new Set(DEFAULT_CATEGORIES.map((c) => c.toLowerCase()));
  const seen = new Set();
  const merged = [];

  for (const cat of [...loadLocalCustomCategories(), ...customCategories, ...serverCustomCats]) {
    if (typeof cat !== "string") continue;
    const trimmed = cat.trim();
    const lower = trimmed.toLowerCase();
    if (!trimmed || defaultSet.has(lower) || seen.has(lower)) continue;
    seen.add(lower);
    merged.push(trimmed);
  }
  customCategories = merged;

  filterCategory.replaceChildren();
  const allOpt = document.createElement("option");
  allOpt.value = "ALL";
  allOpt.textContent = "All Categories";
  filterCategory.appendChild(allOpt);

  for (const cat of [...DEFAULT_CATEGORIES, ...customCategories]) {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    filterCategory.appendChild(opt);
  }

  const stillExists = Array.from(filterCategory.options).some(
    (opt) => opt.value === previousFilter
  );
  filterCategory.value = stillExists ? previousFilter : "ALL";
}

function renderSummary(summary) {
  const safeSummary = summary || {
    totalSpent: 0,
    monthSpent: 0,
    count: 0,
    topCategory: null,
    topCategoryAmount: 0,
  };

  totalSpentValue.textContent = inrFormatter.format(safeSummary.totalSpent);
  totalCountSub.textContent =
    safeSummary.count === 1
      ? "1 expense recorded"
      : `${safeSummary.count} expenses recorded`;

  monthSpentValue.textContent = inrFormatter.format(safeSummary.monthSpent);

  if (safeSummary.topCategory) {
    topCategoryValue.textContent = safeSummary.topCategory;
    topCategorySub.textContent = `${inrFormatter.format(safeSummary.topCategoryAmount)} total`;
  } else {
    topCategoryValue.textContent = "—";
    topCategorySub.textContent = "Add an expense to see insights";
  }
}

function computeLocalSummary(expenses) {
  const now = new Date();
  let totalSpent = 0;
  let monthSpent = 0;
  const totals = new Map();

  for (const exp of expenses) {
    const amt = Number(exp.amount) || 0;
    totalSpent += amt;
    const dt = new Date(exp.expenseDate);
    if (
      !Number.isNaN(dt.getTime()) &&
      dt.getFullYear() === now.getFullYear() &&
      dt.getMonth() === now.getMonth()
    ) {
      monthSpent += amt;
    }
    totals.set(exp.category, (totals.get(exp.category) || 0) + amt);
  }

  let topCategory = null;
  let topCategoryAmount = 0;
  for (const [cat, amt] of totals.entries()) {
    if (amt > topCategoryAmount) {
      topCategory = cat;
      topCategoryAmount = amt;
    }
  }

  return {
    totalSpent: Math.round(totalSpent * 100) / 100,
    monthSpent: Math.round(monthSpent * 100) / 100,
    count: expenses.length,
    topCategory,
    topCategoryAmount: Math.round(topCategoryAmount * 100) / 100,
  };
}

function createEmptyState(title, description, showCta = false) {
  const wrapper = document.createElement("div");
  wrapper.className = "empty-state";

  const icon = document.createElement("div");
  icon.className = "empty-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />' +
    '<polyline points="14 2 14 8 20 8" />' +
    '<line x1="8" y1="13" x2="16" y2="13" />' +
    '<line x1="8" y1="17" x2="13" y2="17" />' +
    "</svg>";

  const h3 = document.createElement("h3");
  h3.textContent = title;
  const p = document.createElement("p");
  p.textContent = description;

  wrapper.append(icon, h3, p);

  if (showCta) {
    const cta = document.createElement("a");
    cta.href = "../home/home.html";
    cta.className = "empty-cta";
    cta.textContent = "Add First Expense";
    wrapper.appendChild(cta);
  }

  return wrapper;
}

function renderExpenses() {
  const selectedFilter = filterCategory.value || "ALL";
  const filtered =
    selectedFilter === "ALL"
      ? allExpenses
      : allExpenses.filter((exp) => exp.category === selectedFilter);

  listSubtitle.textContent =
    selectedFilter === "ALL"
      ? `Showing ${filtered.length} ${filtered.length === 1 ? "expense" : "expenses"} from MongoDB.`
      : `Showing ${filtered.length} ${filtered.length === 1 ? "expense" : "expenses"} in ${selectedFilter}.`;

  expenseList.replaceChildren();

  if (allExpenses.length === 0) {
    expenseList.appendChild(
      createEmptyState(
        "No expenses yet",
        "Add your first expense to start building your history.",
        true
      )
    );
    return;
  }

  if (filtered.length === 0) {
    expenseList.appendChild(
      createEmptyState(
        "No matching expenses",
        `You don't have any expenses under "${selectedFilter}" yet.`
      )
    );
    return;
  }

  for (const exp of filtered) {
    const item = document.createElement("article");
    item.className = "expense-item";

    const left = document.createElement("div");
    left.className = "expense-left";

    const badge = document.createElement("span");
    badge.className = "cat-badge";
    const style = getCategoryStyle(exp.category);
    badge.style.backgroundColor = style.bg;
    badge.style.color = style.fg;
    badge.textContent = getCategoryInitial(exp.category);
    badge.setAttribute("aria-hidden", "true");

    const info = document.createElement("div");
    info.className = "expense-info";

    const catTitle = document.createElement("div");
    catTitle.className = "expense-category";
    catTitle.textContent = exp.category;

    const meta = document.createElement("div");
    meta.className = "expense-meta";
    const dateStr = formatDisplayDate(exp.expenseDate);
    meta.textContent = exp.note ? `${dateStr} • ${exp.note}` : dateStr;

    info.append(catTitle, meta);
    left.append(badge, info);

    const right = document.createElement("div");
    right.className = "expense-right";

    const amt = document.createElement("span");
    amt.className = "expense-amount";
    amt.textContent = inrFormatter.format(exp.amount);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.setAttribute("aria-label", `Delete ${exp.category} expense`);
    delBtn.title = "Delete expense";
    delBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      '<polyline points="3 6 5 6 21 6" />' +
      '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />' +
      '<path d="M10 11v6" />' +
      '<path d="M14 11v6" />' +
      '<path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />' +
      "</svg>";
    delBtn.addEventListener("click", () => handleDeleteExpense(exp.id));

    right.append(amt, delBtn);
    item.append(left, right);
    expenseList.appendChild(item);
  }
}

async function handleDeleteExpense(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/expenses/${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (response.status === 401) {
      window.location.href = "../login/login.html";
      return;
    }

    const data = await response.json();
    if (!response.ok || !data.success) {
      showToast("error", data.message || "Could not delete expense.");
      return;
    }

    allExpenses = allExpenses.filter((item) => item.id !== id);
    renderSummary(computeLocalSummary(allExpenses));
    renderExpenses();
    showToast("success", "Expense deleted.");
  } catch {
    showToast("error", "Could not reach the server to delete this expense.");
  }
}

filterCategory.addEventListener("change", renderExpenses);

logoutBtn.addEventListener("click", async () => {
  try {
    await fetch(`${API_BASE_URL}/api/logout`, {
      method: "POST",
      credentials: "include",
    });
  } finally {
    window.location.href = "../login/login.html";
  }
});

async function initDashboard() {
  const monthLabel = new Date().toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
  currentMonthBadge.textContent = monthLabel;
  monthLabelSub.textContent = monthLabel;

  try {
    const meRes = await fetch(`${API_BASE_URL}/api/me`, {
      credentials: "include",
    });
    if (!meRes.ok) {
      window.location.href = "../login/login.html";
      return;
    }
    const meData = await meRes.json();
    currentUser = meData.user;

    navUsername.textContent = currentUser.username;
    navGmail.textContent = currentUser.gmail;
    userAvatar.textContent = currentUser.username.charAt(0).toUpperCase();

    const expRes = await fetch(`${API_BASE_URL}/api/expenses`, {
      credentials: "include",
    });
    if (expRes.status === 401) {
      window.location.href = "../login/login.html";
      return;
    }
    const expData = await expRes.json();
    if (expRes.ok && expData.success) {
      allExpenses = expData.expenses || [];
      renderFilterOptions(expData.customCategories || []);
      const requestedCategory = new URLSearchParams(window.location.search).get("category");
      if (
        requestedCategory &&
        Array.from(filterCategory.options).some((opt) => opt.value === requestedCategory)
      ) {
        filterCategory.value = requestedCategory;
      }
      renderSummary(expData.summary);
      renderExpenses();
    } else {
      showToast("error", expData.message || "Could not load your expenses.");
    }
  } catch (error) {
    console.error("[Dashboard] Initialization error:", error);
    const isNetworkError = error instanceof TypeError && /fetch/i.test(error.message);
    showToast(
      "error",
      isNetworkError
        ? "Could not connect to the server. Make sure npm start is running."
        : "Something went wrong while loading the dashboard. Please refresh the page."
    );
  }
}

initDashboard();
