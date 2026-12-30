// Expense Tracker - Login Form Interactions & Validation

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const gmailInput = document.getElementById("gmail");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("togglePassword");
const statusMessage = document.getElementById("statusMessage");

const usernameError = document.getElementById("usernameError");
const gmailError = document.getElementById("gmailError");
const passwordError = document.getElementById("passwordError");

// Toggle password visibility
togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));

  const eyeIcon = togglePasswordBtn.querySelector(".icon-eye");
  const eyeOffIcon = togglePasswordBtn.querySelector(".icon-eye-off");
  eyeIcon.hidden = isHidden;
  eyeOffIcon.hidden = !isHidden;
});

function setFieldError(input, errorEl, message) {
  if (message) {
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    errorEl.textContent = message;
    return false;
  }
  input.classList.remove("is-invalid");
  input.removeAttribute("aria-invalid");
  errorEl.textContent = "";
  return true;
}

function showStatus(type, message) {
  statusMessage.className = `status-message ${type}`;
  statusMessage.textContent = message;
  statusMessage.hidden = false;
}

function validateUsername() {
  const value = usernameInput.value.trim();
  if (!value) {
    return setFieldError(usernameInput, usernameError, "Please enter your username.");
  }
  if (value.length < 3) {
    return setFieldError(usernameInput, usernameError, "Username must be at least 3 characters.");
  }
  return setFieldError(usernameInput, usernameError, "");
}

function validateGmail() {
  const value = gmailInput.value.trim();
  // Change regex to /^[^\s@]+@gmail\.com$/i if you want to allow only @gmail.com addresses
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!value) {
    return setFieldError(gmailInput, gmailError, "Please enter your Gmail address.");
  }
  if (!emailPattern.test(value)) {
    return setFieldError(gmailInput, gmailError, "Please enter a valid Gmail address.");
  }
  return setFieldError(gmailInput, gmailError, "");
}

function validatePassword() {
  const value = passwordInput.value;
  if (!value) {
    return setFieldError(passwordInput, passwordError, "Please enter your password.");
  }
  if (value.length < 6) {
    return setFieldError(passwordInput, passwordError, "Password must be at least 6 characters.");
  }
  return setFieldError(passwordInput, passwordError, "");
}

usernameInput.addEventListener("input", () => {
  if (usernameInput.classList.contains("is-invalid")) validateUsername();
});
gmailInput.addEventListener("input", () => {
  if (gmailInput.classList.contains("is-invalid")) validateGmail();
});
passwordInput.addEventListener("input", () => {
  if (passwordInput.classList.contains("is-invalid")) validatePassword();
});

const submitBtn = loginForm.querySelector(".submit-btn");
const { API_BASE_URL } = window.ExpenseTrackerShared;

// Show confirmation banner when redirected from registration page
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("registered") === "1") {
  const registeredUsername = urlParams.get("username");
  if (registeredUsername) {
    usernameInput.value = registeredUsername;
  }
  showStatus("success", "Account created successfully! Please log in with your credentials.");
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const isUsernameValid = validateUsername();
  const isGmailValid = validateGmail();
  const isPasswordValid = validatePassword();

  if (!isUsernameValid || !isGmailValid || !isPasswordValid) {
    showStatus("error", "Please fix the highlighted fields and try again.");
    return;
  }

  const payload = {
    username: usernameInput.value.trim(),
    gmail: gmailInput.value.trim(),
    password: passwordInput.value,
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Logging in...";

  try {
    const response = await fetch(`${API_BASE_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      showStatus("error", data.message || "Invalid username, Gmail, or password.");
      return;
    }

    showStatus("success", data.message || `Welcome back, ${payload.username}!`);
    setTimeout(() => {
      window.location.href = "../home/home.html";
    }, 550);
  } catch {
    showStatus(
      "error",
      "Could not reach the server. Make sure the backend is running (npm start)."
    );
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Log In";
  }
});
