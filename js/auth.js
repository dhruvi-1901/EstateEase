// ===== CONFIG =====
const API  = "http://localhost:5500";
const role = localStorage.getItem("userRole");

// ===== LOGIN =====
async function login() {
  const email    = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    showErr("Please fill in all fields");
    return;
  }

  try {
    const res  = await fetch(`${API}/users/login`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role === "buyer") {
        window.location.href = "buyer-dashboard.html";

      } else if (data.user.role === "landlord") {
        window.location.href = "landlord/landlord-dashboard.html";

      } else if (data.user.role === "admin") {
        window.location.href = "admin/admin-dashboard.html";
      }

    } else {
      if (res.status === 403) {
        showPending();
      } else {
        showErr(data.message || "Login failed. Check your email and password.");
      }
    }

  } catch (err) {
    showErr("Cannot reach server. Make sure backend is running on port 5500.");
  }
}

// ===== SIGNUP =====
async function signup() {
  const name     = document.getElementById("signupName").value.trim();
  const email    = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;
  const phone    = document.getElementById("signupPhone")?.value.trim()   || "";
  const address  = document.getElementById("signupAddress")?.value.trim() || "";

  if (!name || !email || !password) {
    showErr("Name, email and password are required");
    return;
  }

  if (password.length < 6) {
    showErr("Password must be at least 6 characters");
    return;
  }

  // ===== LANDLORD — FormData for file uploads =====
  if (role === "landlord") {
    const rera      = document.getElementById("signupRera")?.value.trim()               || "";
    const reraState = document.getElementById("signupReraState")?.value                || "";
    const pan       = document.getElementById("signupPan")?.value.trim().toUpperCase() || "";
    const aadhaar   = document.getElementById("signupAadhaar")?.value.trim()            || "";

    if (!rera || !reraState || !pan) {
      showErr("RERA number, RERA state and PAN are required for landlords");
      return;
    }

    const formData = new FormData();
    formData.append("name",          name);
    formData.append("email",         email);
    formData.append("password",      password);
    formData.append("phone",         phone);
    formData.append("address",       address);
    formData.append("role",          role);
    formData.append("reraNumber",    rera);
    formData.append("reraState",     reraState);
    formData.append("panNumber",     pan);
    formData.append("aadhaarNumber", aadhaar);

    const idProof = document.getElementById("docIdProof")?.files[0];
    const addrDoc = document.getElementById("docAddress")?.files[0];
    const reraDoc = document.getElementById("docRera")?.files[0];
    if (idProof) formData.append("documents", idProof);
    if (addrDoc) formData.append("documents", addrDoc);
    if (reraDoc) formData.append("documents", reraDoc);

    try {
      const res  = await fetch(`${API}/users/signup`, {
        method: "POST",
        body:   formData   // NO Content-Type header
      });
      const data = await res.json();

      if (res.ok) {
        showPending();
      } else {
        showErr(data.message || "Signup failed. Try again.");
      }
    } catch (err) {
      showErr("Cannot reach server. Make sure backend is running on port 5500.");
    }

  // ===== BUYER — plain JSON =====
  } else {
    try {
      const res  = await fetch(`${API}/users/signup`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name, email, password, phone, address, role })
      });
      const data = await res.json();

      if (res.ok) {
        alert("Account created successfully! Please sign in.");
        showLogin();
      } else {
        showErr(data.message || "Signup failed. Try again.");
      }
    } catch (err) {
      showErr("Cannot reach server. Make sure backend is running on port 5500.");
    }
  }
}

// ===== ROLE SELECTION (index.html) =====
function selectRole(role) {
  localStorage.setItem("userRole", role);
  window.location.href = "login.html";
}

// ===== FORM TOGGLE FUNCTIONS =====
function showSignup() {
  document.getElementById("loginForm").style.display  = "none";
  document.getElementById("signupForm").style.display = "block";
  document.getElementById("pendingBox").style.display = "none";
  clearErr();
}

function showLogin() {
  document.getElementById("loginForm").style.display  = "block";
  document.getElementById("signupForm").style.display = "none";
  document.getElementById("pendingBox").style.display = "none";
  clearErr();
}

function showPending() {
  document.getElementById("loginForm").style.display  = "none";
  document.getElementById("signupForm").style.display = "none";
  document.getElementById("pendingBox").style.display = "block";
}

function clearErr() {
  const e = document.getElementById("err-msg");
  if (!e) return;
  e.style.display = "none";
  e.textContent   = "";
}

function showErr(msg) {
  const e = document.getElementById("err-msg");
  if (!e) return;
  e.textContent   = msg;
  e.style.display = "block";
}

// ===== NAVBAR AVATAR (buyer dashboard) =====
function loadNavbarAvatar() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return;
  const avatar = localStorage.getItem("avatar_" + user.email) || "a-1.png";
  const nav    = document.getElementById("navAvatar");
  if (nav) nav.src = "assets/avatars/" + avatar;
}

document.addEventListener("DOMContentLoaded", loadNavbarAvatar);