// Expense Tracker - Registration Form Validation & API Integration

const registerForm = document.getElementById("registerForm");
const usernameInput = document.getElementById("username");
const gmailInput = document.getElementById("gmail");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const submitBtn = registerForm.querySelector(".submit-btn");
const statusMessage = document.getElementById("statusMessage");

const usernameError = document.getElementById("usernameError");
const gmailError = document.getElementById("gmailError");
const passwordError = document.getElementById("passwordError");
const confirmPasswordError = document.getElementById("confirmPasswordError");

const strengthMeter = document.getElementById("strengthMeter");
const strengthBar = document.getElementById("strengthBar");
const strengthLabel = document.getElementById("strengthLabel");

const { API_BASE_URL } = window.ExpenseTrackerShared;

// Password visibility toggles (password & confirm password)
document.querySelectorAll(".toggle-password").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetInput = document.getElementById(btn.dataset.target);
    if (!targetInput) return;

    const isHidden = targetInput.type === "password";
    targetInput.type = isHidden ? "text" : "password";
    btn.setAttribute("aria-pressed", String(isHidden));
    btn.setAttribute(
      "aria-label",
      `${isHidden ? "Hide" : "Show"} ${targetInput.id === "confirmPassword" ? "confirm password" : "password"}`
    );

    const eyeIcon = btn.querySelector(".icon-eye");
    const eyeOffIcon = btn.querySelector(".icon-eye-off");
    eyeIcon.hidden = isHidden;
    eyeOffIcon.hidden = !isHidden;
  });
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

function updatePasswordStrength(password) {
  if (!password) {
    strengthMeter.hidden = true;
    strengthBar.className = "strength-bar";
    strengthLabel.className = "strength-label";
    strengthLabel.textContent = "";
    return;
  }

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  strengthMeter.hidden = false;
  let level = "weak";
  let text = "Weak";
  if (score >= 4) {
    level = "strong";
    text = "Strong";
  } else if (score >= 2) {
    level = "medium";
    text = "Medium";
  }

  strengthBar.className = `strength-bar ${level}`;
  strengthLabel.className = `strength-label ${level}`;
  strengthLabel.textContent = text;
}

function validateUsername() {
  const value = usernameInput.value.trim();
  if (!value) {
    return setFieldError(usernameInput, usernameError, "Please choose a username.");
  }
  if (value.length < 3) {
    return setFieldError(usernameInput, usernameError, "Username must be at least 3 characters.");
  }
  if (value.length > 50) {
    return setFieldError(usernameInput, usernameError, "Username must be 50 characters or fewer.");
  }
  return setFieldError(usernameInput, usernameError, "");
}

function validateGmail() {
  const value = gmailInput.value.trim();
  // Change regex to /^[^\s@]+@gmail\.com$/i if you want to restrict strictly to @gmail.com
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
    return setFieldError(passwordInput, passwordError, "Please create a password.");
  }
  if (value.length < 6) {
    return setFieldError(passwordInput, passwordError, "Password must be at least 6 characters.");
  }
  if (value.length > 128) {
    return setFieldError(passwordInput, passwordError, "Password must be 128 characters or fewer.");
  }
  return setFieldError(passwordInput, passwordError, "");
}

function validateConfirmPassword() {
  const value = confirmPasswordInput.value;
  if (!value) {
    return setFieldError(confirmPasswordInput, confirmPasswordError, "Please confirm your password.");
  }
  if (value !== passwordInput.value) {
    return setFieldError(confirmPasswordInput, confirmPasswordError, "Passwords do not match.");
  }
  return setFieldError(confirmPasswordInput, confirmPasswordError, "");
}

usernameInput.addEventListener("input", () => {
  if (usernameInput.classList.contains("is-invalid")) validateUsername();
});
gmailInput.addEventListener("input", () => {
  if (gmailInput.classList.contains("is-invalid")) validateGmail();
});
passwordInput.addEventListener("input", () => {
  updatePasswordStrength(passwordInput.value);
  if (passwordInput.classList.contains("is-invalid")) validatePassword();
  if (confirmPasswordInput.classList.contains("is-invalid")) validateConfirmPassword();
});
confirmPasswordInput.addEventListener("input", () => {
  if (confirmPasswordInput.classList.contains("is-invalid")) validateConfirmPassword();
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const isUsernameValid = validateUsername();
  const isGmailValid = validateGmail();
  const isPasswordValid = validatePassword();
  const isConfirmValid = validateConfirmPassword();

  if (!isUsernameValid || !isGmailValid || !isPasswordValid || !isConfirmValid) {
    showStatus("error", "Please fix the highlighted fields and try again.");
    return;
  }

  const payload = {
    username: usernameInput.value.trim(),
    gmail: gmailInput.value.trim(),
    password: passwordInput.value,
    confirmPassword: confirmPasswordInput.value,
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Creating account...";

  try {
    const response = await fetch(`${API_BASE_URL}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      showStatus("error", data.message || "Could not create account. Please try again.");
      return;
    }

    showStatus(
      "success",
      data.message || "Account created successfully! Redirecting to login..."
    );
    registerForm.reset();
    updatePasswordStrength("");

    const params = new URLSearchParams({
      registered: "1",
      username: payload.username,
    });
    setTimeout(() => {
      window.location.href = `../login/login.html?${params.toString()}`;
    }, 1200);
  } catch {
    showStatus(
      "error",
      "Could not reach the server. Make sure the backend is running (npm start)."
    );
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Create Account";
  }
});
