const { MongoClient } = require("mongodb");

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.MONGODB_DB_NAME || "Expense_Tracker";
const USERS_COLLECTION = process.env.MONGODB_USERS_COLLECTION || "Users";
const EXPENSES_COLLECTION = process.env.MONGODB_EXPENSES_COLLECTION || "Expenses";

let client = null;
let db = null;
let connectPromise = null;

/**
 * Connects to MongoDB using the URI from environment variables
 * and explicitly selects the Expense_Tracker database.
 * Reuses a single client instance across the application.
 */
async function connectToDatabase() {
  if (db) {
    return { client, db };
  }

  if (connectPromise) {
    return connectPromise;
  }

  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not defined. Please set it in your .env file before starting the app."
    );
  }

  connectPromise = (async () => {
    try {
      const mongoClient = new MongoClient(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });

      await mongoClient.connect();
      const selectedDb = mongoClient.db(DB_NAME);

      // Verify connectivity with a lightweight ping
      await selectedDb.command({ ping: 1 });

      client = mongoClient;
      db = selectedDb;

      console.log(
        `[MongoDB] Connected successfully to database "${DB_NAME}" (collections: "${USERS_COLLECTION}", "${EXPENSES_COLLECTION}").`
      );

      return { client, db };
    } catch (error) {
      client = null;
      db = null;
      console.error("[MongoDB] Connection failed:", error.message);
      throw error;
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
}

/**
 * Returns the connected Expense_Tracker database instance.
 */
function getDb() {
  if (!db) {
    throw new Error("Database not initialized. Call connectToDatabase() first.");
  }
  return db;
}

/**
 * Returns the Users collection (exact capitalization preserved).
 */
function getUsersCollection() {
  return getDb().collection(USERS_COLLECTION);
}

/**
 * Returns the Expenses collection (exact capitalization preserved).
 */
function getExpensesCollection() {
  return getDb().collection(EXPENSES_COLLECTION);
}

/**
 * Checks whether MongoDB is currently connected and responsive.
 */
async function checkDatabaseHealth() {
  if (!db) {
    return false;
  }
  try {
    await db.command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Gracefully closes the MongoDB client connection.
 */
async function closeDatabaseConnection() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log("[MongoDB] Connection closed cleanly.");
  }
}

module.exports = {
  DB_NAME,
  USERS_COLLECTION,
  EXPENSES_COLLECTION,
  connectToDatabase,
  getDb,
  getUsersCollection,
  getExpensesCollection,
  checkDatabaseHealth,
  closeDatabaseConnection,
};
