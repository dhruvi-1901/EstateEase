/* =============================================
   PROFILE — profile.js
   ============================================= */

const avatarList = [
  "a-1.png","a-2.png","a-3.png","a-4.png","a-5.png",
  "a-6.png","a-7.webp","a-8.png","a-9.png","a-10.jpg","a-11.jpg"
];

let selectedAvatar = "";

function getProfileKey()  { return "profile_"  + (buyerUser?.email || "guest"); }
function getAvatarKey()   { return "avatar_"   + (buyerUser?.email || "guest"); }

function loadProfile() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) { window.location.href = "login.html"; return; }

  document.getElementById("profileName").textContent  = user.name  || "—";
  document.getElementById("profileEmail").textContent = user.email || "—";

  // avatar
  const avatar = localStorage.getItem(getAvatarKey()) || "a-1.png";
  selectedAvatar = avatar;
  const profileImg = document.getElementById("profileAvatar");
  const navImg     = document.getElementById("navAvatar");
  if (profileImg) profileImg.src = "assets/avatars/" + avatar;
  if (navImg)     navImg.src     = "assets/avatars/" + avatar;

  // wishlist count — per user
  document.getElementById("wishlistCount").textContent = getWishlist().length;

  // profile data
  const profileData = JSON.parse(localStorage.getItem(getProfileKey())) || {};
  if (document.getElementById("inputMobile"))    document.getElementById("inputMobile").value    = profileData.mobile || user.phone || "";
  if (document.getElementById("inputCity"))      document.getElementById("inputCity").value      = profileData.city   || user.address || "";
  if (document.getElementById("inputAadhaar"))   document.getElementById("inputAadhaar").value   = profileData.aadhaar || "";
  if (document.getElementById("inputPan"))       document.getElementById("inputPan").value       = profileData.pan    || "";
  if (document.getElementById("prefBudgetMin"))  document.getElementById("prefBudgetMin").value  = profileData.budgetMin || "";
  if (document.getElementById("prefBudgetMax"))  document.getElementById("prefBudgetMax").value  = profileData.budgetMax || "";
  if (document.getElementById("prefCities"))     document.getElementById("prefCities").value     = profileData.prefCities || "";

  // KYC status
  const kycEl = document.getElementById("kycStatus");
  if (kycEl) kycEl.textContent = profileData.aadhaar ? "✓ KYC details saved" : "";

  // visit stats
  loadVisitStats(user.email);
}

function saveProfileInfo() {
  const data = JSON.parse(localStorage.getItem(getProfileKey())) || {};
  data.mobile = document.getElementById("inputMobile").value.trim();
  data.city   = document.getElementById("inputCity").value.trim();
  data.type   = document.getElementById("inputType")?.value;
  localStorage.setItem(getProfileKey(), JSON.stringify(data));
  showToast("Profile updated successfully", "success");
}

function saveKyc() {
  const aadhaar = document.getElementById("inputAadhaar").value.trim();
  const pan     = document.getElementById("inputPan").value.trim().toUpperCase();
  if (!aadhaar || aadhaar.length !== 12) { showToast("Enter valid 12-digit Aadhaar", "danger"); return; }
  if (!pan || pan.length !== 10)          { showToast("Enter valid 10-char PAN", "danger"); return; }

  const data    = JSON.parse(localStorage.getItem(getProfileKey())) || {};
  data.aadhaar  = aadhaar;
  data.pan      = pan;
  localStorage.setItem(getProfileKey(), JSON.stringify(data));

  const kycEl = document.getElementById("kycStatus");
  if (kycEl) kycEl.textContent = "✓ KYC details saved";
  showToast("KYC saved successfully", "success");
}

function savePreferences() {
  const data = JSON.parse(localStorage.getItem(getProfileKey())) || {};
  data.budgetMin  = document.getElementById("prefBudgetMin").value;
  data.budgetMax  = document.getElementById("prefBudgetMax").value;
  data.prefCities = document.getElementById("prefCities").value.trim();
  localStorage.setItem(getProfileKey(), JSON.stringify(data));
  showToast("Preferences saved", "success");
}

function loadVisitStats(email) {
  const visits = JSON.parse(localStorage.getItem("visits")) || [];
  let upcoming = 0, completed = 0, cancelled = 0;
  visits.forEach(v => {
    if (v.user && v.user.toLowerCase() === email.toLowerCase()) {
      if (v.status === "upcoming")  upcoming++;
      if (v.status === "completed") completed++;
      if (v.status === "cancelled") cancelled++;
    }
  });
  document.getElementById("upcomingVisits").textContent  = upcoming;
  document.getElementById("completedVisits").textContent = completed;
  document.getElementById("cancelledVisits").textContent = cancelled;
}

// ===== AVATAR =====
function openAvatarPopup() {
  document.getElementById("avatarPopup").classList.add("open");
  loadAvatarGrid();
}

function closeAvatarPopup() {
  document.getElementById("avatarPopup").classList.remove("open");
}

function loadAvatarGrid() {
  const grid = document.getElementById("avatarGrid");
  grid.innerHTML = "";
  avatarList.forEach(file => {
    const img = document.createElement("img");
    img.src = "assets/avatars/" + file;
    if (file === selectedAvatar) img.classList.add("selected");
    img.onclick = () => {
      selectedAvatar = file;
      document.querySelectorAll("#avatarGrid img").forEach(i => i.classList.remove("selected"));
      img.classList.add("selected");
    };
    grid.appendChild(img);
  });
}

function saveAvatar() {
  localStorage.setItem(getAvatarKey(), selectedAvatar);
  const profileImg = document.getElementById("profileAvatar");
  const navImg     = document.getElementById("navAvatar");
  if (profileImg) profileImg.src = "assets/avatars/" + selectedAvatar;
  if (navImg)     navImg.src     = "assets/avatars/" + selectedAvatar;
  closeAvatarPopup();
  showToast("Avatar updated!", "success");
}

document.addEventListener("DOMContentLoaded", loadProfile);