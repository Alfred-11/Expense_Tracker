const { ObjectId } = require("mongodb");
const { getExpensesCollection } = require("../config/db");

function toObjectId(id) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

async function findExpensesByUserId(userId) {
  const userObjectId = toObjectId(userId);
  if (!userObjectId) return null;

  const expensesCollection = getExpensesCollection();
  return expensesCollection
    .find({ userId: userObjectId })
    .sort({ expenseDate: -1, createdAt: -1 })
    .toArray();
}

async function createExpense({ userId, amount, category, note, expenseDate }) {
  const userObjectId = toObjectId(userId);
  if (!userObjectId) return null;

  const doc = {
    userId: userObjectId,
    amount,
    category,
    note,
    expenseDate,
    createdAt: new Date(),
  };

  const expensesCollection = getExpensesCollection();
  const result = await expensesCollection.insertOne(doc);
  return { _id: result.insertedId, ...doc };
}

async function deleteExpenseByIdAndUserId(expenseId, userId) {
  const expenseObjectId = toObjectId(expenseId);
  const userObjectId = toObjectId(userId);
  if (!expenseObjectId || !userObjectId) return { invalid: true, deletedCount: 0 };

  const expensesCollection = getExpensesCollection();
  const result = await expensesCollection.deleteOne({
    _id: expenseObjectId,
    userId: userObjectId,
  });
  return { invalid: false, deletedCount: result.deletedCount };
}

module.exports = {
  toObjectId,
  findExpensesByUserId,
  createExpense,
  deleteExpenseByIdAndUserId,
};
