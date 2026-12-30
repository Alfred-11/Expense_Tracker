const express = require("express");
const expenseController = require("../controllers/expenseController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/expenses", expenseController.getExpenses);
router.post("/expenses", expenseController.addExpense);
router.delete("/expenses/:id", expenseController.deleteExpense);

module.exports = router;
