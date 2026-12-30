const expenseModel = require("../models/expenseModel");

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

const MAX_AMOUNT = 100000000;
const MAX_CATEGORY_LENGTH = 60;
const MAX_NOTE_LENGTH = 120;

function serializeExpense(doc) {
  return {
    id: String(doc._id),
    amount: doc.amount,
    category: doc.category,
    note: doc.note || "",
    expenseDate: doc.expenseDate instanceof Date ? doc.expenseDate.toISOString() : doc.expenseDate,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
  };
}

function computeSummary(expenses) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  let totalSpent = 0;
  let monthSpent = 0;
  const categoryTotals = new Map();

  for (const exp of expenses) {
    const amount = Number(exp.amount) || 0;
    totalSpent += amount;

    const dt = new Date(exp.expenseDate);
    if (
      !Number.isNaN(dt.getTime()) &&
      dt.getFullYear() === currentYear &&
      dt.getMonth() === currentMonth
    ) {
      monthSpent += amount;
    }

    categoryTotals.set(exp.category, (categoryTotals.get(exp.category) || 0) + amount);
  }

  let topCategory = null;
  let topAmount = 0;
  for (const [cat, amt] of categoryTotals.entries()) {
    if (amt > topAmount) {
      topCategory = cat;
      topAmount = amt;
    }
  }

  return {
    totalSpent: Math.round(totalSpent * 100) / 100,
    monthSpent: Math.round(monthSpent * 100) / 100,
    count: expenses.length,
    topCategory,
    topCategoryAmount: Math.round(topAmount * 100) / 100,
  };
}

async function getExpenses(req, res) {
  try {
    const docs = await expenseModel.findExpensesByUserId(req.user.id);
    if (docs === null) {
      return res.status(401).json({ success: false, message: "Invalid session user." });
    }

    const expenses = docs.map(serializeExpense);
    const defaultSet = new Set(DEFAULT_CATEGORIES.map((c) => c.toLowerCase()));
    const customCategories = [];
    const seenCustom = new Set();

    for (const exp of expenses) {
      const lower = exp.category.toLowerCase();
      if (!defaultSet.has(lower) && !seenCustom.has(lower)) {
        seenCustom.add(lower);
        customCategories.push(exp.category);
      }
    }

    return res.status(200).json({
      success: true,
      expenses,
      summary: computeSummary(expenses),
      customCategories,
    });
  } catch (error) {
    console.error("[Expenses] Fetch error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load expenses. Please try again later.",
    });
  }
}

async function addExpense(req, res) {
  try {
    const rawAmount = req.body?.amount;
    const parsedAmount = Number(rawAmount);
    if (
      rawAmount === undefined ||
      rawAmount === null ||
      rawAmount === "" ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid expense amount greater than 0.",
      });
    }
    if (parsedAmount > MAX_AMOUNT) {
      return res.status(400).json({
        success: false,
        message: "Amount exceeds the maximum allowed value.",
      });
    }
    const amount = Math.round(parsedAmount * 100) / 100;

    const category =
      typeof req.body?.category === "string" ? req.body.category.trim() : "";
    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Please select or add a category.",
      });
    }
    if (category.length > MAX_CATEGORY_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Category name must be ${MAX_CATEGORY_LENGTH} characters or fewer.`,
      });
    }

    const note = typeof req.body?.note === "string" ? req.body.note.trim() : "";
    if (note.length > MAX_NOTE_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Note must be ${MAX_NOTE_LENGTH} characters or fewer.`,
      });
    }

    let expenseDate = new Date();
    const rawDate = req.body?.expenseDate;
    if (typeof rawDate === "string" && rawDate.trim() !== "") {
      const parsedDate = new Date(rawDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid date and time.",
        });
      }
      expenseDate = parsedDate;
    }

    const createdDoc = await expenseModel.createExpense({
      userId: req.user.id,
      amount,
      category,
      note,
      expenseDate,
    });
    if (!createdDoc) {
      return res.status(401).json({ success: false, message: "Invalid session user." });
    }

    return res.status(201).json({
      success: true,
      message: "Expense added successfully!",
      expense: serializeExpense(createdDoc),
    });
  } catch (error) {
    console.error("[Expenses] Create error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to save expense. Please try again later.",
    });
  }
}

async function deleteExpense(req, res) {
  try {
    const result = await expenseModel.deleteExpenseByIdAndUserId(
      req.params.id,
      req.user.id
    );

    if (result.invalid) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID.",
      });
    }

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Expense deleted.",
    });
  } catch (error) {
    console.error("[Expenses] Delete error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete expense. Please try again later.",
    });
  }
}

module.exports = {
  getExpenses,
  addExpense,
  deleteExpense,
};
