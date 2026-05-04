/* =============================================
   BUYER COMMON — runs on every buyer page
   - auth guard
   - navbar avatar
   - wishlist per user
   - logout
   - filter dropdown
   - onboarding check
   ============================================= */

const API = "http://localhost:5500";

// ===== AUTH GUARD =====
const buyerUser = JSON.parse(localStorage.getItem("user"));
if (!buyerUser || buyerUser.role !== "buyer") {
  window.location.href = "login.html";
}

// ===== WISHLIST — per user (keyed by user id) =====
function getWishlistKey() {
  return "wishlist_" + (buyerUser?._id || "guest");
}

function getWishlist() {
  return JSON.parse(localStorage.getItem(getWishlistKey())) || [];
}

function saveWishlist(list) {
  localStorage.setItem(getWishlistKey(), JSON.stringify(list));
}

function isWishlisted(id) {
  return getWishlist().includes(id);
}

function toggleWishlist(id) {
  let list = getWishlist();
  if (list.includes(id)) {
    list = list.filter(x => x !== id);
    showToast("Removed from wishlist", "info");
  } else {
    list.push(id);
    showToast("Added to wishlist ❤", "success");
  }
  saveWishlist(list);
  // re-render if renderWishlist exists on page
  if (typeof renderWishlist === "function") renderWishlist();
  // update star if on listing/details page
  updateWishlistStars();
}

function updateWishlistStars() {
  document.querySelectorAll("[data-wishlist-id]").forEach(el => {
    const id = el.getAttribute("data-wishlist-id");
    if (isWishlisted(id)) {
      el.classList.add("active");
      el.textContent = "★";
    } else {
      el.classList.remove("active");
      el.textContent = "☆";
    }
  });
}

// ===== VIEW DETAILS =====
function viewDetails(id) {
  localStorage.setItem("selectedPropertyId", id);
  window.location.href = "property-details.html";
}

// ===== NAVBAR AVATAR =====
function loadNavbarAvatar() {
  const avatarKey = "avatar_" + (buyerUser?.email || "guest");
  const avatar    = localStorage.getItem(avatarKey) || "a-1.png";
  const nav       = document.getElementById("navAvatar");
  if (nav) nav.src = "assets/avatars/" + avatar;
}

// ===== LOGOUT =====
function buyerLogout() {
  localStorage.removeItem("user");
  localStorage.removeItem("userRole");
  window.location.href = "login.html";
}

// ===== FILTER DROPDOWN =====
document.addEventListener("DOMContentLoaded", () => {
  loadNavbarAvatar();
  checkOnboarding();

  const filterBtn      = document.getElementById("filterBtn");
  const filterDropdown = document.getElementById("filterDropdown");
  if (filterBtn && filterDropdown) {
    filterBtn.addEventListener("click", e => {
      e.stopPropagation();
      filterDropdown.style.display =
        filterDropdown.style.display === "block" ? "none" : "block";
    });
    document.addEventListener("click", () => {
      filterDropdown.style.display = "none";
    });
  }
});

// ===== TOAST =====
function showToast(msg, type = "info") {
  const c = document.getElementById("toast-container");
  if (!c) return;
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => {
    t.style.opacity = "0"; t.style.transition = ".3s";
    setTimeout(() => t.remove(), 300);
  }, 2800);
}

// ===== ONBOARDING =====
// shows after first login if user hasn't filled details
function checkOnboarding() {
  const onboardingKey = "onboarded_" + (buyerUser?._id || "guest");
  const done = localStorage.getItem(onboardingKey);
  if (done) return;

  // only show on dashboard page
  if (!window.location.pathname.includes("buyer-dashboard")) return;

  // show onboarding modal
  const overlay = document.getElementById("onboarding-overlay");
  if (overlay) overlay.classList.add("open");
}

function completeOnboarding() {
  const onboardingKey = "onboarded_" + (buyerUser?._id || "guest");

  const aadhaar = document.getElementById("ob-aadhaar")?.value.trim();
  const pan     = document.getElementById("ob-pan")?.value.trim().toUpperCase();
  const city    = document.getElementById("ob-city")?.value.trim();
  const type    = document.getElementById("ob-type")?.value;
  const budgetMin = document.getElementById("ob-budget-min")?.value;
  const budgetMax = document.getElementById("ob-budget-max")?.value;

  if (!aadhaar || !pan) {
    showToast("Aadhaar and PAN are required", "danger");
    return;
  }

  // save to localStorage keyed by user
  const profileKey = "profile_" + (buyerUser?.email || "guest");
  const existing   = JSON.parse(localStorage.getItem(profileKey)) || {};
  localStorage.setItem(profileKey, JSON.stringify({
    ...existing,
    aadhaar, pan, city, type, budgetMin, budgetMax
  }));

  localStorage.setItem(onboardingKey, "true");

  const overlay = document.getElementById("onboarding-overlay");
  if (overlay) overlay.classList.remove("open");

  showToast("Profile set up successfully!", "success");
}

function skipOnboarding() {
  const overlay = document.getElementById("onboarding-overlay");
  if (overlay) overlay.classList.remove("open");
}