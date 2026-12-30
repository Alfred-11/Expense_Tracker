// Expense Tracker - Separate Category Spending Breakdown Page

const {
  API_BASE_URL,
  formatCompactInr,
  getCategoryStyle,
} = window.ExpenseTrackerShared;

const { getCategoryIconSvg } = window.ExpenseCategoryIcons;

// Elements
const navUsername = document.getElementById("navUsername");
const navGmail = document.getElementById("navGmail");
const userAvatar = document.getElementById("userAvatar");
const logoutBtn = document.getElementById("logoutBtn");

const scopeButtons = Array.from(document.querySelectorAll(".scope-btn"));
const scopeTotalLabel = document.getElementById("scopeTotalLabel");
const categoryBreakdownList = document.getElementById("categoryBreakdownList");
const toastEl = document.getElementById("toast");

let allExpenses = [];
let breakdownScope = "ALL";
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

function computeCategoryBreakdown(expenses, scope) {
  const now = new Date();
  const totals = new Map();
  let grandTotal = 0;

  for (const exp of expenses) {
    const amt = Number(exp.amount) || 0;
    if (amt <= 0) continue;

    if (scope === "MONTH") {
      const dt = new Date(exp.expenseDate);
      if (
        Number.isNaN(dt.getTime()) ||
        dt.getFullYear() !== now.getFullYear() ||
        dt.getMonth() !== now.getMonth()
      ) {
        continue;
      }
    }

    grandTotal += amt;
    totals.set(exp.category, (totals.get(exp.category) || 0) + amt);
  }

  const items = Array.from(totals.entries())
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount * 100) / 100,
      share: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    items,
    grandTotal: Math.round(grandTotal * 100) / 100,
  };
}

function renderBreakdown() {
  const { items, grandTotal } = computeCategoryBreakdown(allExpenses, breakdownScope);

  if (items.length === 0) {
    scopeTotalLabel.textContent = "";
    categoryBreakdownList.replaceChildren();

    const empty = document.createElement("div");
    empty.className = "state-card";

    const h3 = document.createElement("h3");
    h3.textContent =
      breakdownScope === "MONTH" ? "No expenses this month" : "No expenses yet";

    const p = document.createElement("p");
    p.textContent =
      breakdownScope === "MONTH"
        ? "Switch to All Time or add a new expense to see your category spending."
        : "Add your first expense to see your visual category breakdown here.";

    const cta = document.createElement("a");
    cta.href = "../home/home.html";
    cta.className = "empty-cta";
    cta.textContent = "Add Expense";

    empty.append(h3, p, cta);
    categoryBreakdownList.appendChild(empty);
    return;
  }

  scopeTotalLabel.textContent = `Total ${formatCompactInr(grandTotal)}`;
  categoryBreakdownList.replaceChildren();

  for (const item of items) {
    const style = getCategoryStyle(item.category);
    const barColor = style.bar || "#0f766e";

    const row = document.createElement("a");
    row.className = "breakdown-row";
    row.href = `../dashboard/dashboard.html?category=${encodeURIComponent(item.category)}`;
    row.title = `View ${item.category} expenses`;

    const iconBox = document.createElement("span");
    iconBox.className = "breakdown-icon-box";
    iconBox.setAttribute("aria-hidden", "true");
    iconBox.innerHTML = getCategoryIconSvg(item.category, barColor);

    const content = document.createElement("div");
    content.className = "breakdown-content";

    const top = document.createElement("div");
    top.className = "breakdown-top";

    const name = document.createElement("span");
    name.className = "breakdown-name";
    name.textContent = item.category;

    const amount = document.createElement("span");
    amount.className = "breakdown-amount";
    amount.textContent = formatCompactInr(item.amount);

    top.append(name, amount);

    const barRow = document.createElement("div");
    barRow.className = "breakdown-bar-row";
    barRow.setAttribute("role", "progressbar");
    barRow.setAttribute("aria-label", `${item.category} share of spending`);
    barRow.setAttribute("aria-valuemin", "0");
    barRow.setAttribute("aria-valuemax", "100");
    barRow.setAttribute("aria-valuenow", String(Math.round(item.share)));

    const barFill = document.createElement("span");
    barFill.className = "breakdown-bar-fill";
    barFill.style.backgroundColor = barColor;
    const widthPercent = Math.min(100, Math.max(0.6, item.share));
    barFill.style.width = `${widthPercent.toFixed(2)}%`;

    barRow.appendChild(barFill);
    content.append(top, barRow);
    row.append(iconBox, content);

    categoryBreakdownList.appendChild(row);
  }
}

for (const btn of scopeButtons) {
  btn.addEventListener("click", () => {
    const nextScope = btn.dataset.scope || "ALL";
    if (nextScope === breakdownScope) return;
    breakdownScope = nextScope;
    for (const other of scopeButtons) {
      const active = other.dataset.scope === breakdownScope;
      other.classList.toggle("is-active", active);
      other.setAttribute("aria-pressed", String(active));
    }
    renderBreakdown();
  });
}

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

async function initSpendingPage() {
  try {
    const meRes = await fetch(`${API_BASE_URL}/api/me`, {
      credentials: "include",
    });
    if (!meRes.ok) {
      window.location.href = "../login/login.html";
      return;
    }
    const meData = await meRes.json();
    const user = meData.user;

    navUsername.textContent = user.username;
    navGmail.textContent = user.gmail;
    userAvatar.textContent = user.username.charAt(0).toUpperCase();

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
      renderBreakdown();
    } else {
      showToast("error", expData.message || "Could not load your expenses.");
    }
  } catch (error) {
    console.error("[Spending] Initialization error:", error);
    const isNetworkError = error instanceof TypeError && /fetch/i.test(error.message);
    showToast(
      "error",
      isNetworkError
        ? "Could not connect to the server. Make sure npm start is running."
        : "Something went wrong while loading the page. Please refresh the page."
    );
  }
}

initSpendingPage();
