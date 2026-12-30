// Expense Tracker - Full-Page Add Expense (Home Page)

const {
  DEFAULT_CATEGORIES,
  API_BASE_URL,
  inrFormatter,
  getLocalDateTimeValue,
} = window.ExpenseTrackerShared;

const ADD_CUSTOM_VALUE = "__ADD_CUSTOM__";

// Elements
const navUsername = document.getElementById("navUsername");
const navGmail = document.getElementById("navGmail");
const userAvatar = document.getElementById("userAvatar");
const welcomeHeading = document.getElementById("welcomeHeading");
const todayBadge = document.getElementById("todayBadge");
const logoutBtn = document.getElementById("logoutBtn");

const expenseForm = document.getElementById("expenseForm");
const amountInput = document.getElementById("amount");
const categorySelect = document.getElementById("category");
const customCategoryGroup = document.getElementById("customCategoryGroup");
const customCategoryBox = document.getElementById("customCategoryBox");
const customCategoryInput = document.getElementById("customCategoryInput");
const addCustomCategoryBtn = document.getElementById("addCustomCategoryBtn");
const cancelCustomCategoryBtn = document.getElementById("cancelCustomCategoryBtn");
const expenseDateInput = document.getElementById("expenseDate");
const setNowBtn = document.getElementById("setNowBtn");
const noteInput = document.getElementById("note");
const addExpenseBtn = document.getElementById("addExpenseBtn");
const formAlert = document.getElementById("formAlert");

const amountError = document.getElementById("amountError");
const categoryError = document.getElementById("categoryError");
const customCategoryError = document.getElementById("customCategoryError");
const dateError = document.getElementById("dateError");
const toastEl = document.getElementById("toast");

let currentUser = null;
let customCategories = [];
let lastValidCategory = "";
let toastTimer = null;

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

function saveLocalCustomCategories() {
  const key = getStorageKey();
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(customCategories));
  } catch {
    // Ignore storage quota issues
  }
}

function mergeCustomCategories(fromServer = []) {
  const defaultSet = new Set(DEFAULT_CATEGORIES.map((c) => c.toLowerCase()));
  const seen = new Set();
  const merged = [];

  for (const cat of [...loadLocalCustomCategories(), ...customCategories, ...fromServer]) {
    if (typeof cat !== "string") continue;
    const trimmed = cat.trim();
    const lower = trimmed.toLowerCase();
    if (!trimmed || defaultSet.has(lower) || seen.has(lower)) continue;
    seen.add(lower);
    merged.push(trimmed);
  }

  customCategories = merged;
  saveLocalCustomCategories();
  renderCategoryOptions();
}

function renderCategoryOptions() {
  const previousValue = categorySelect.value;

  customCategoryGroup.replaceChildren();
  if (customCategories.length > 0) {
    for (const cat of customCategories) {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      customCategoryGroup.appendChild(opt);
    }
    customCategoryGroup.hidden = false;
  } else {
    customCategoryGroup.hidden = true;
  }

  if (previousValue && previousValue !== ADD_CUSTOM_VALUE) {
    categorySelect.value = previousValue;
  }
}

function showToast(type, message) {
  toastEl.className = `toast ${type}`;
  toastEl.textContent = message;
  toastEl.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3600);
}

function showFormAlert(type, message) {
  formAlert.className = `inline-alert ${type}`;
  formAlert.textContent = message;
  formAlert.hidden = false;
}

function hideFormAlert() {
  formAlert.hidden = true;
  formAlert.textContent = "";
}

function setFieldError(el, errorEl, message) {
  if (message) {
    if (el) {
      el.classList.add("is-invalid");
      el.setAttribute("aria-invalid", "true");
    }
    errorEl.textContent = message;
    return false;
  }
  if (el) {
    el.classList.remove("is-invalid");
    el.removeAttribute("aria-invalid");
  }
  errorEl.textContent = "";
  return true;
}

// Custom category controls
categorySelect.addEventListener("change", () => {
  if (categorySelect.value === ADD_CUSTOM_VALUE) {
    customCategoryBox.hidden = false;
    customCategoryInput.value = "";
    setFieldError(customCategoryInput, customCategoryError, "");
    setFieldError(categorySelect, categoryError, "");
    customCategoryInput.focus();
  } else {
    lastValidCategory = categorySelect.value;
    customCategoryBox.hidden = true;
    setFieldError(categorySelect, categoryError, "");
  }
});

function closeCustomCategoryBox() {
  customCategoryBox.hidden = true;
  customCategoryInput.value = "";
  setFieldError(customCategoryInput, customCategoryError, "");
  categorySelect.value = lastValidCategory || "";
}

function addCustomCategory() {
  const value = customCategoryInput.value.trim();
  if (!value) {
    setFieldError(customCategoryInput, customCategoryError, "Enter a category name.");
    return;
  }
  if (value.length > 60) {
    setFieldError(
      customCategoryInput,
      customCategoryError,
      "Category must be 60 characters or fewer."
    );
    return;
  }

  const allExisting = [...DEFAULT_CATEGORIES, ...customCategories];
  const existingMatch = allExisting.find(
    (cat) => cat.toLowerCase() === value.toLowerCase()
  );

  if (existingMatch) {
    categorySelect.value = existingMatch;
    lastValidCategory = existingMatch;
    customCategoryBox.hidden = true;
    customCategoryInput.value = "";
    setFieldError(customCategoryInput, customCategoryError, "");
    showToast("success", `"${existingMatch}" is already available and selected.`);
    return;
  }

  customCategories.push(value);
  saveLocalCustomCategories();
  renderCategoryOptions();
  categorySelect.value = value;
  lastValidCategory = value;
  customCategoryBox.hidden = true;
  customCategoryInput.value = "";
  setFieldError(customCategoryInput, customCategoryError, "");
  setFieldError(categorySelect, categoryError, "");
  showToast("success", `Custom category "${value}" added!`);
}

addCustomCategoryBtn.addEventListener("click", addCustomCategory);
cancelCustomCategoryBtn.addEventListener("click", closeCustomCategoryBox);
customCategoryInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addCustomCategory();
  } else if (event.key === "Escape") {
    closeCustomCategoryBox();
  }
});

// Reset date & time to now
setNowBtn.addEventListener("click", () => {
  expenseDateInput.value = getLocalDateTimeValue();
  setFieldError(expenseDateInput, dateError, "");
});

// Clear inline validation errors on input
amountInput.addEventListener("input", () => {
  if (amountInput.classList.contains("is-invalid")) {
    const val = Number(amountInput.value);
    if (Number.isFinite(val) && val > 0) setFieldError(amountInput, amountError, "");
  }
});
expenseDateInput.addEventListener("input", () => {
  if (expenseDateInput.classList.contains("is-invalid")) {
    setFieldError(expenseDateInput, dateError, "");
  }
});

// Submit expense to MongoDB
expenseForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideFormAlert();

  const rawAmount = amountInput.value.trim();
  const parsedAmount = Number(rawAmount);
  let valid = true;

  if (!rawAmount || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    valid = setFieldError(
      amountInput,
      amountError,
      "Please enter a valid amount greater than 0."
    );
  } else {
    setFieldError(amountInput, amountError, "");
  }

  const selectedCategory = categorySelect.value;
  if (!selectedCategory || selectedCategory === ADD_CUSTOM_VALUE) {
    valid =
      setFieldError(
        categorySelect,
        categoryError,
        selectedCategory === ADD_CUSTOM_VALUE
          ? "Click Add to save your custom category first."
          : "Please select a category."
      ) && valid;
  } else {
    setFieldError(categorySelect, categoryError, "");
  }

  let expenseDateIso = undefined;
  const rawDate = expenseDateInput.value.trim();
  if (rawDate) {
    const parsedDate = new Date(rawDate);
    if (Number.isNaN(parsedDate.getTime())) {
      valid =
        setFieldError(expenseDateInput, dateError, "Please pick a valid date & time.") && valid;
    } else {
      setFieldError(expenseDateInput, dateError, "");
      expenseDateIso = parsedDate.toISOString();
    }
  } else {
    setFieldError(expenseDateInput, dateError, "");
  }

  if (!valid) {
    showFormAlert("error", "Please fix the highlighted fields before adding the expense.");
    return;
  }

  const payload = {
    amount: parsedAmount,
    category: selectedCategory,
    note: noteInput.value.trim(),
    ...(expenseDateIso ? { expenseDate: expenseDateIso } : {}),
  };

  addExpenseBtn.disabled = true;
  addExpenseBtn.querySelector("span").textContent = "Saving...";

  try {
    const response = await fetch(`${API_BASE_URL}/api/expenses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    if (response.status === 401) {
      window.location.href = "../login/login.html";
      return;
    }

    const data = await response.json();
    if (!response.ok || !data.success) {
      showFormAlert("error", data.message || "Could not save expense.");
      return;
    }

    mergeCustomCategories([data.expense.category]);

    amountInput.value = "";
    noteInput.value = "";
    expenseDateInput.value = getLocalDateTimeValue();
    showFormAlert(
      "success",
      `Saved ${inrFormatter.format(data.expense.amount)} under ${data.expense.category}. View it on your Expense Dashboard.`
    );
    showToast("success", "Expense added successfully!");
    amountInput.focus();
  } catch {
    showFormAlert(
      "error",
      "Could not reach the server. Make sure the backend is running (npm start)."
    );
  } finally {
    addExpenseBtn.disabled = false;
    addExpenseBtn.querySelector("span").textContent = "Add Expense";
  }
});

// Logout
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

// Bootstrap authenticated Home Page
async function initHome() {
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  todayBadge.textContent = todayLabel;
  expenseDateInput.value = getLocalDateTimeValue();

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
    welcomeHeading.textContent = `Add Expense`;

    mergeCustomCategories([]);

    // Sync any custom categories already saved in MongoDB
    const expRes = await fetch(`${API_BASE_URL}/api/expenses`, {
      credentials: "include",
    });
    if (expRes.ok) {
      const expData = await expRes.json();
      if (expData.success && Array.isArray(expData.customCategories)) {
        mergeCustomCategories(expData.customCategories);
      }
    }
  } catch (error) {
    console.error("[Home] Initialization error:", error);
    const isNetworkError = error instanceof TypeError && /fetch/i.test(error.message);
    showToast(
      "error",
      isNetworkError
        ? "Could not connect to the server. Make sure npm start is running."
        : "Something went wrong while loading the page. Please refresh the page."
    );
  }
}

initHome();
