const API  = "http://localhost:5500";
const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.role !== "landlord") window.location.href = "../login.html";

async function loadProfile() {
  try {
    const res  = await fetch(`${API}/users/profile`, {
      headers: { "user-id": user._id }
    });
    const data = await res.json();

    const initials = data.name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase();
    document.getElementById("profile-initials").textContent = initials;
    document.getElementById("profile-name").textContent     = data.name;

    const statusEl = document.getElementById("profile-status");
    if (statusEl) {
      statusEl.textContent  = data.isApproved ? "Approved" : "Pending";
      statusEl.className    = `tag ${data.isApproved ? "tag-approved" : "tag-pending"}`;
    }

    document.getElementById("edit-name").value       = data.name    || "";
    document.getElementById("edit-phone").value      = data.phone   || "";
    document.getElementById("edit-email").value      = data.email   || "";
    document.getElementById("edit-address").value    = data.address || "";
    document.getElementById("edit-rera").value       = data.reraNumber   || "";
    document.getElementById("edit-rera-state").value = data.reraState    || "";
    document.getElementById("edit-pan").value        = data.panNumber    || "";
    document.getElementById("edit-aadhaar").value    = data.aadhaarNumber|| "";

  } catch (err) {
    console.error("Profile load error:", err);
  }
}

async function saveProfile() {
  const name    = document.getElementById("edit-name").value.trim();
  const phone   = document.getElementById("edit-phone").value.trim();
  const address = document.getElementById("edit-address").value.trim();

  if (!name) { showErr("Name is required"); return; }

  try {
    const res = await fetch(`${API}/users/profile`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json", "user-id": user._id },
      body:    JSON.stringify({ name, phone, address })
    });
    const data = await res.json();
    if (res.ok) {
      // update localStorage
      const updated = { ...user, name, phone, address };
      localStorage.setItem("user", JSON.stringify(updated));
      showToast("Profile updated successfully", "success");
      loadProfile();
    } else {
      showErr(data.message || "Update failed");
    }
  } catch (err) {
    showErr("Server error. Try again.");
  }
}

function showErr(msg) {
  const el = document.getElementById("profile-err");
  if (el) { el.textContent = msg; el.style.display = "block"; }
}

function showToast(msg, type = "info") {
  const c = document.getElementById("toast-container");
  if (!c) return;
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity="0"; t.style.transition=".3s"; setTimeout(()=>t.remove(),300); }, 2800);
}

function logout() { localStorage.removeItem("user"); window.location.href = "../login.html"; }
document.addEventListener("DOMContentLoaded", loadProfile);