const path = require("path");
const ROOT_DIR = path.join(__dirname, "..");

require("dotenv").config({ path: path.join(ROOT_DIR, ".env") });

const express = require("express");
const cors = require("cors");

const {
  DB_NAME,
  USERS_COLLECTION,
  EXPENSES_COLLECTION,
  connectToDatabase,
  checkDatabaseHealth,
  closeDatabaseConnection,
} = require("./config/db");
const { getSessionUser } = require("./middleware/auth");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Shared public frontend assets (CSS, JS, SVGs)
app.use("/shared", express.static(path.join(ROOT_DIR, "shared")));

// Helper to protect page routes
function requirePageAuth(filePath) {
  return (req, res) => {
    if (!getSessionUser(req)) {
      return res.redirect("/login/login.html");
    }
    return res.sendFile(filePath);
  };
}

// Root & convenience redirects so relative module paths always resolve cleanly
app.get("/", (req, res) => {
  return res.redirect(getSessionUser(req) ? "/home/home.html" : "/login/login.html");
});
app.get(["/login", "/login.html"], (_req, res) => res.redirect("/login/login.html"));
app.get(["/register", "/register.html"], (_req, res) => res.redirect("/register/register.html"));
app.get(["/home", "/home.html"], (_req, res) => res.redirect("/home/home.html"));
app.get(["/dashboard", "/dashboard.html"], (_req, res) => res.redirect("/dashboard/dashboard.html"));
app.get(["/spending", "/spending.html"], (_req, res) => res.redirect("/spending/spending.html"));

// Feature modules: Login & Register (public)
app.get("/login/login.html", (_req, res) => res.sendFile(path.join(ROOT_DIR, "login", "login.html")));
app.get("/login/login.css", (_req, res) => res.sendFile(path.join(ROOT_DIR, "login", "login.css")));
app.get("/login/login.js", (_req, res) => res.sendFile(path.join(ROOT_DIR, "login", "login.js")));

app.get("/register/register.html", (_req, res) => res.sendFile(path.join(ROOT_DIR, "register", "register.html")));
app.get("/register/register.css", (_req, res) => res.sendFile(path.join(ROOT_DIR, "register", "register.css")));
app.get("/register/register.js", (_req, res) => res.sendFile(path.join(ROOT_DIR, "register", "register.js")));

// Feature modules: Home & Dashboard (protected)
app.get("/home/home.html", requirePageAuth(path.join(ROOT_DIR, "home", "home.html")));
app.get("/home/home.css", (_req, res) => res.sendFile(path.join(ROOT_DIR, "home", "home.css")));
app.get("/home/home.js", (_req, res) => res.sendFile(path.join(ROOT_DIR, "home", "home.js")));

app.get("/dashboard/dashboard.html", requirePageAuth(path.join(ROOT_DIR, "dashboard", "dashboard.html")));
app.get("/dashboard/dashboard.css", (_req, res) => res.sendFile(path.join(ROOT_DIR, "dashboard", "dashboard.css")));
app.get("/dashboard/dashboard.js", (_req, res) => res.sendFile(path.join(ROOT_DIR, "dashboard", "dashboard.js")));

app.get("/spending/spending.html", requirePageAuth(path.join(ROOT_DIR, "spending", "spending.html")));
app.get("/spending/spending.css", (_req, res) => res.sendFile(path.join(ROOT_DIR, "spending", "spending.css")));
app.get("/spending/spending.js", (_req, res) => res.sendFile(path.join(ROOT_DIR, "spending", "spending.js")));

// Health endpoint
app.get("/api/health", async (_req, res) => {
  const connected = await checkDatabaseHealth();
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    database: DB_NAME,
    collections: {
      users: USERS_COLLECTION,
      expenses: EXPENSES_COLLECTION,
    },
    connected,
  });
});

// API routes
app.use("/api", authRoutes);
app.use("/api", expenseRoutes);

// 404 handler for unknown API routes
app.use("/api", (_req, res) => {
  res.status(404).json({ success: false, message: "API route not found." });
});

let server;

async function startServer() {
  try {
    await connectToDatabase();
    server = app.listen(PORT, () => {
      console.log(`[Server] Expense Tracker running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("[Server] Failed to start due to database error:", error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await closeDatabaseConnection();
      process.exit(0);
    });
  } else {
    await closeDatabaseConnection();
    process.exit(0);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
