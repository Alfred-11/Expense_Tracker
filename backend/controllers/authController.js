const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");
const {
  setSessionCookie,
  clearSessionCookie,
} = require("../middleware/auth");

const SALT_ROUNDS = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$/;

function safePlainTextEquals(provided, stored) {
  if (typeof provided !== "string" || typeof stored !== "string") {
    return false;
  }
  const providedBuf = Buffer.from(provided, "utf8");
  const storedBuf = Buffer.from(stored, "utf8");
  if (providedBuf.length !== storedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, storedBuf);
}

async function verifyPassword(provided, stored) {
  if (typeof provided !== "string" || typeof stored !== "string") {
    return false;
  }
  if (BCRYPT_HASH_PATTERN.test(stored)) {
    return bcrypt.compare(provided, stored);
  }
  return safePlainTextEquals(provided, stored);
}

async function register(req, res) {
  try {
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const gmailRaw = typeof req.body?.gmail === "string" ? req.body.gmail.trim() : "";
    const gmail = gmailRaw.toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const confirmPassword =
      typeof req.body?.confirmPassword === "string" ? req.body.confirmPassword : undefined;

    if (!username || !gmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Username, Gmail, and password are all required.",
      });
    }

    if (username.length < 3 || username.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Username must be between 3 and 50 characters.",
      });
    }

    if (!EMAIL_PATTERN.test(gmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Gmail address.",
      });
    }

    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 6 and 128 characters.",
      });
    }

    if (confirmPassword !== undefined && confirmPassword !== password) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    const existingUser = await userModel.findByUsernameOrGmail(username, gmail);
    if (existingUser) {
      const gmailTaken =
        typeof existingUser.gmail === "string" &&
        existingUser.gmail.toLowerCase() === gmail;

      return res.status(409).json({
        success: false,
        message: gmailTaken
          ? "An account with this Gmail is already registered."
          : "This username is already taken. Please choose another.",
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const createdUser = await userModel.createUser({ username, gmail, passwordHash });

    return res.status(201).json({
      success: true,
      message: "Account created successfully! Redirecting to login...",
      user: createdUser,
    });
  } catch (error) {
    console.error("[Auth] Registration error:", error.message);
    return res.status(500).json({
      success: false,
      message: "An unexpected server error occurred. Please try again later.",
    });
  }
}

async function login(req, res) {
  try {
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const gmail = typeof req.body?.gmail === "string" ? req.body.gmail.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!username || !gmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Username, Gmail, and password are all required.",
      });
    }

    const user = await userModel.findByUsernameAndGmail(username, gmail);
    const isMatch = user ? await verifyPassword(password, user.password) : false;

    if (!user || !isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username, Gmail, or password.",
      });
    }

    const safeUser = {
      id: user._id,
      username: user.username,
      gmail: user.gmail,
    };

    setSessionCookie(res, safeUser);

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${user.username}!`,
      user: safeUser,
    });
  } catch (error) {
    console.error("[Auth] Login error:", error.message);
    return res.status(500).json({
      success: false,
      message: "An unexpected server error occurred. Please try again later.",
    });
  }
}

function logout(_req, res) {
  clearSessionCookie(res);
  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
}

function me(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}

module.exports = {
  register,
  login,
  logout,
  me,
};
