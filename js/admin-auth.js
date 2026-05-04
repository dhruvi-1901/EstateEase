// ===== ADMIN CREDENTIALS =====
const ADMIN_EMAIL    = "admin@estateease";
const ADMIN_PASSWORD = "admin123";

function adminLogin() {
  const email    = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    showError("Please fill in all fields");
    return;
  }

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    localStorage.setItem("user", JSON.stringify({
      name:  "Admin",
      email: ADMIN_EMAIL,
      role:  "admin"
    }));
    window.location.href = "admin-dashboard.html";
  } else {
    showError("Invalid email or password");
  }
}

function showError(msg) {
  const el = document.getElementById("login-err");
  if (el) { el.textContent = msg; el.style.display = "block"; }
}

document.addEventListener("keydown", e => {
  if (e.key === "Enter") adminLogin();
});