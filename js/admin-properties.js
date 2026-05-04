const API = "http://localhost:5500";

const admin = JSON.parse(localStorage.getItem("user"));
if (!admin || admin.role !== "admin") {
  window.location.href = "admin-login.html";
}

let allProperties = [];
let propFilter = { status: "all", category: "all", search: "" };

// ===== LOAD =====
async function loadProperties() {
  try {
    const res    = await fetch(`${API}/properties`);
    allProperties = await res.json();
    renderProperties();
  } catch (err) {
    console.error("Load properties error:", err);
  }
}

// ===== RENDER =====
function renderProperties() {
  let data = [...allProperties];

  if (propFilter.status !== "all") {
    data = data.filter(p => p.status === propFilter.status);
  }
  if (propFilter.category !== "all") {
    data = data.filter(p => p.category === propFilter.category);
  }
  if (propFilter.search) {
    const q = propFilter.search.toLowerCase();
    data = data.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.location || p.address || "").toLowerCase().includes(q)
    );
  }

  const container = document.getElementById("properties-list");
  if (!container) return;

  if (data.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:40px;color:#6b8f8b">
        No properties found
      </div>`;
    return;
  }

  const categoryIcon = { house: "🏠", plot: "🌍", rental: "🔑" };

  container.innerHTML = data.map(p => `
    <div class="listing-card">
      <div class="prop-thumb">${categoryIcon[p.category] || "🏠"}</div>
      <div class="listing-info">
        <h3>${p.title}</h3>
        <p>📍 ${p.location || p.address}</p>
        <p class="landlord">👤 ${p.landlordName || "—"} &nbsp;·&nbsp; 
          ${p.displayPrice || p.displayRent || "₹" + p.price}
        </p>
        <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">
          <span class="tag tag-${p.category}">${p.category}</span>
          <span class="tag tag-${p.status}">${p.status}</span>
        </div>
      </div>
      <div class="listing-actions">
        <span style="font-size:12px;color:#6b8f8b">
          ${new Date(p.listed_date).toLocaleDateString()}
        </span>
        <button class="btn btn-ghost btn-sm" 
          onclick="viewProperty('${p._id}')">Details</button>
        ${p.status === "pending" ? `
          <button class="btn btn-success btn-sm" 
            onclick="approveProperty('${p._id}')">✓ Approve</button>
          <button class="btn btn-danger btn-sm"  
            onclick="rejectProperty('${p._id}')">✕ Reject</button>
        ` : ""}
        <button class="btn btn-danger btn-sm" 
          onclick="deleteProperty('${p._id}')">Delete</button>
      </div>
    </div>
  `).join("");
}

// ===== APPROVE =====
async function approveProperty(id) {
  try {
    const res = await fetch(`${API}/properties/${id}/approve`, {
      method: "PATCH"
    });
    if (res.ok) {
      showToast("Property approved", "success");
      loadProperties();
    }
  } catch (err) {
    showToast("Error approving property", "danger");
  }
}

// ===== REJECT =====
async function rejectProperty(id) {
  try {
    const res = await fetch(`${API}/properties/${id}/reject`, {
      method: "PATCH"
    });
    if (res.ok) {
      showToast("Property rejected", "danger");
      loadProperties();
    }
  } catch (err) {
    showToast("Error rejecting", "danger");
  }
}

// ===== DELETE =====
async function deleteProperty(id) {
  if (!confirm("Delete this property? This cannot be undone.")) return;
  try {
    const res = await fetch(`${API}/properties/${id}`, {
      method: "DELETE"
    });
    if (res.ok) {
      showToast("Property deleted", "danger");
      loadProperties();
    }
  } catch (err) {
    showToast("Error deleting", "danger");
  }
}

// ===== VIEW DETAILS MODAL =====
function viewProperty(id) {
  const p = allProperties.find(x => x._id === id);
  if (!p) return;

  document.getElementById("modal-title").textContent = "Property Details";
  document.getElementById("modal-body").innerHTML = `
    <div style="background:#CFE7E5;border-radius:12px;padding:18px;
      margin-bottom:16px;display:flex;
      justify-content:space-between;align-items:flex-start">
      <div>
        <div style="font-size:28px;margin-bottom:6px">
          ${{ house:"🏠", plot:"🌍", rental:"🔑" }[p.category] || "🏠"}
        </div>
        <div style="font-size:16px;font-weight:800;color:#1F4E5A">${p.title}</div>
        <div style="font-size:13px;color:#4a6f6b;margin-top:2px">
          📍 ${p.location || p.address}
        </div>
        <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
          <span class="tag tag-${p.category}">${p.category}</span>
          <span class="tag tag-${p.status}">${p.status}</span>
        </div>
      </div>
      <div style="text-align:right;font-size:18px;font-weight:800;color:#2F6F73">
        ${p.displayPrice || p.displayRent || "₹" + p.price}
      </div>
    </div>
    <div class="detail-grid">
      <div class="detail-item">
        <div class="d-label">Landlord</div>
        <div class="d-val">${p.landlordName || "—"}</div>
      </div>
      <div class="detail-item">
        <div class="d-label">Category</div>
        <div class="d-val">${p.category}</div>
      </div>
      <div class="detail-item">
        <div class="d-label">Listed Date</div>
        <div class="d-val">${new Date(p.listed_date).toLocaleDateString()}</div>
      </div>
      ${p.bhk ? `
        <div class="detail-item">
          <div class="d-label">BHK</div>
          <div class="d-val">${p.bhk}</div>
        </div>` : ""}
    </div>
    <div class="modal-actions">
      ${p.status === "pending" ? `
        <button class="btn btn-success" 
          onclick="approveProperty('${p._id}');closeModal()">✓ Approve</button>
        <button class="btn btn-danger"  
          onclick="rejectProperty('${p._id}');closeModal()">✕ Reject</button>
      ` : ""}
      <button class="btn btn-danger" 
        onclick="deleteProperty('${p._id}');closeModal()">Delete</button>
      <button class="btn btn-ghost" onclick="closeModal()">Close</button>
    </div>
  `;
  openModal();
}

// ===== FILTERS =====
function filterProps(val, key) {
  propFilter[key] = val;
  renderProperties();
}

// ===== HELPERS =====
function openModal()  { 
  document.getElementById("modal-overlay").classList.add("open"); 
}
function closeModal() { 
  document.getElementById("modal-overlay").classList.remove("open"); 
}

function showToast(msg, type = "info") {
  const c = document.getElementById("toast-container");
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "admin-login.html";
}

document.addEventListener("DOMContentLoaded", loadProperties);