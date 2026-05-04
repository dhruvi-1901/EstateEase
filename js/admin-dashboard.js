const API = "http://localhost:5500";

// ===== AUTH GUARD =====
const admin = JSON.parse(localStorage.getItem("user"));
if (!admin || admin.role !== "admin") {
  window.location.href = "admin-login.html";
}

// ===== LOAD STATS =====
async function loadStats() {
  try {
    const res  = await fetch(`${API}/admin/stats`);
    const data = await res.json();

    document.getElementById("stat-properties").textContent = data.totalProperties;
    document.getElementById("stat-landlords").textContent  = data.totalLandlords;
    document.getElementById("stat-users").textContent      = data.totalUsers;
    document.getElementById("stat-pending").textContent    = 
      data.pendingProperties + data.pendingLandlords;
    document.getElementById("stat-houses").textContent     = data.houses;
    document.getElementById("stat-plots").textContent      = data.plots;
    document.getElementById("stat-rentals").textContent    = data.rentals;
  } catch (err) {
    console.error("Stats error:", err);
  }
}

// ===== RECENT PROPERTIES =====
async function loadRecentProperties() {
  try {
    const res   = await fetch(`${API}/properties?status=approved`);
    const props = await res.json();
    const tbody = document.getElementById("recent-props");
    if (!tbody) return;

    tbody.innerHTML = props.slice(0, 5).map(p => `
      <tr>
        <td><strong>${p.title}</strong><br>
          <span style="font-size:11px;color:#6b8f8b">${p.location || p.address}</span>
        </td>
        <td><span class="tag tag-${p.category}">${p.category}</span></td>
        <td style="color:#4a6f6b">${p.landlordName || "—"}</td>
        <td style="color:#6b8f8b;font-size:12px">
          ${new Date(p.listed_date).toLocaleDateString()}
        </td>
      </tr>
    `).join("");
  } catch (err) {
    console.error("Recent props error:", err);
  }
}

// ===== RECENT LANDLORDS =====
async function loadRecentLandlords() {
  try {
    const res       = await fetch(`${API}/admin/landlords`);
    const landlords = await res.json();
    const tbody     = document.getElementById("recent-landlords");
    if (!tbody) return;

    tbody.innerHTML = landlords.slice(0, 5).map(l => `
      <tr>
        <td><strong>${l.name}</strong><br>
          <span style="font-size:11px;color:#6b8f8b">${l.city || l.address || ""}</span>
        </td>
        <td>
          <span class="tag ${l.isApproved ? "tag-approved" : "tag-pending"}">
            ${l.isApproved ? "approved" : "pending"}
          </span>
        </td>
        <td style="color:#6b8f8b;font-size:12px">
          ${new Date(l.createdAt).toLocaleDateString()}
        </td>
      </tr>
    `).join("");
  } catch (err) {
    console.error("Recent landlords error:", err);
  }
}

// ===== LOGOUT =====
function logout() {
  localStorage.removeItem("user");
  window.location.href = "admin-login.html";
}

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  loadStats();
  loadRecentProperties();
  loadRecentLandlords();
});