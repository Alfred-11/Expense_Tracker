const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", "..", ".env") });

const {
  DB_NAME,
  USERS_COLLECTION,
  EXPENSES_COLLECTION,
  connectToDatabase,
  getUsersCollection,
  closeDatabaseConnection,
} = require("../config/db");

const SENSITIVE_KEY_PATTERN = /(password|passwd|pwd|secret|token|hash|salt)/i;

function sanitizeDocument(doc) {
  const safeDoc = {};
  for (const [key, value] of Object.entries(doc)) {
    if (!SENSITIVE_KEY_PATTERN.test(key)) {
      safeDoc[key] = value;
    }
  }
  return safeDoc;
}

async function verifyConnection() {
  try {
    const { client, db } = await connectToDatabase();

    const { databases } = await client.db().admin().listDatabases();
    const dbNames = databases.map((entry) => entry.name);
    const exactDbExists = dbNames.includes(DB_NAME);

    console.log(`[Verify] Exact database "${DB_NAME}" exists: ${exactDbExists}`);
    if (!exactDbExists) {
      const similarDb = dbNames.filter((name) => name.toLowerCase() === DB_NAME.toLowerCase());
      if (similarDb.length > 0) {
        console.warn(`[Verify] Warning: Found database(s) with different casing: ${similarDb.join(", ")}.`);
      } else {
        console.warn(`[Verify] Database "${DB_NAME}" was not found. No database was created.`);
      }
      return;
    }

    const collections = await db.listCollections({}, { nameOnly: true }).toArray();
    const collectionNames = collections.map((col) => col.name);

    console.log(`[Verify] Exact collection "${USERS_COLLECTION}" exists: ${collectionNames.includes(USERS_COLLECTION)}`);
    console.log(`[Verify] Exact collection "${EXPENSES_COLLECTION}" exists: ${collectionNames.includes(EXPENSES_COLLECTION)}`);

    if (!collectionNames.includes(USERS_COLLECTION)) {
      console.warn(`[Verify] Collection "${USERS_COLLECTION}" was not found in "${DB_NAME}".`);
      return;
    }

    const usersCollection = getUsersCollection();
    const totalUsers = await usersCollection.countDocuments();
    const sampleUser = await usersCollection.findOne({}, { projection: { password: 0 } });

    console.log(`[Verify] Total documents in "${DB_NAME}.${USERS_COLLECTION}": ${totalUsers}`);
    if (!sampleUser) {
      console.log("[Verify] Connection verified, but the Users collection is currently empty.");
    } else {
      console.log("[Verify] Sample user (sensitive fields excluded):");
      console.log(sanitizeDocument(sampleUser));
    }
  } catch (error) {
    console.error("[Verify] Verification failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDatabaseConnection();
  }
}

verifyConnection();
