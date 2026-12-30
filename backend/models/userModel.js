const { getUsersCollection } = require("../config/db");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function exactCaseInsensitiveRegex(value) {
  return new RegExp(`^${escapeRegex(value)}$`, "i");
}

async function findByUsernameOrGmail(username, gmail) {
  const usersCollection = getUsersCollection();
  return usersCollection.findOne(
    {
      $or: [
        { username: exactCaseInsensitiveRegex(username) },
        { gmail: exactCaseInsensitiveRegex(gmail) },
      ],
    },
    { projection: { username: 1, gmail: 1 } }
  );
}

async function findByUsernameAndGmail(username, gmail) {
  const usersCollection = getUsersCollection();
  return usersCollection.findOne(
    {
      username,
      gmail: exactCaseInsensitiveRegex(gmail),
    },
    { projection: { username: 1, gmail: 1, password: 1 } }
  );
}

async function createUser({ username, gmail, passwordHash }) {
  const usersCollection = getUsersCollection();
  const doc = {
    username,
    gmail,
    password: passwordHash,
    createdAt: new Date(),
  };
  const result = await usersCollection.insertOne(doc);
  return { id: result.insertedId, username, gmail };
}

module.exports = {
  findByUsernameOrGmail,
  findByUsernameAndGmail,
  createUser,
};
