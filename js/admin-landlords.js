const API = "http://localhost:5500";

const admin = JSON.parse(localStorage.getItem("user"));
if (!admin || admin.role !== "admin") {
  window.location.href = "admin-login.html";
}

let allLandlords = [];
let statusFilter = "all";
let searchQuery  = "";

// ===== LOAD =====
async function loadLandlords() {
  try {
    const res   = await fetch(`${API}/admin/landlords`);
    allLandlords = await res.json();
    renderLandlords();
  } catch (err) {
    console.error("Load landlords error:", err);
  }
}

// ===== RENDER =====
function renderLandlords() {
  let data = [...allLandlords];

  // filter by status
  if (statusFilter === "pending") {
    data = data.filter(l => !l.isApproved);
  } else if (statusFilter === "approved") {
    data = data.filter(l => l.isApproved);
  }

  // filter by search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    data = data.filter(l =>
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q)
    );
  }

  const tbody = document.getElementById("landlords-tbody");
  if (!tbody) return;

  if (data.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="7" style="text-align:center;padding:30px;color:#6b8f8b">
        No landlords found
      </td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(l => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div class="avatar-cell">${initials(l.name)}</div>
          <strong>${l.name}</strong>
        </div>
      </td>
      <td style="color:#4a6f6b">${l.email}</td>
      <td style="color:#4a6f6b">${l.phone || "—"}</td>
      <td style="color:#6b8f8b">${l.city || l.address || "—"}</td>
      <td style="color:#6b8f8b">${l.license_no || "—"}</td>
      <td>
        <span class="tag ${l.isApproved ? "tag-approved" : "tag-pending"}">
          ${l.isApproved ? "approved" : "pending"}
        </span>
      </td>
      <td>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${!l.isApproved ? `
            <button class="btn btn-success btn-sm" 
              onclick="approveLandlord('${l._id}')">✓ Approve</button>
            <button class="btn btn-danger btn-sm"  
              onclick="rejectLandlord('${l._id}')">✕ Reject</button>
          ` : ""}
          <button class="btn btn-ghost btn-sm" 
            onclick="viewProfile('${l._id}')">Profile</button>
        </div>
      </td>
    </tr>
  `).join("");
}

// ===== APPROVE =====
async function approveLandlord(id) {
  try {
    const res = await fetch(`${API}/admin/landlords/${id}/approve`, {
      method: "PATCH"
    });
    if (res.ok) {
      showToast("Landlord approved", "success");
      loadLandlords();
    }
  } catch (err) {
    showToast("Error approving landlord", "danger");
  }
}

// ===== REJECT =====
async function rejectLandlord(id) {
  try {
    const res = await fetch(`${API}/admin/landlords/${id}/reject`, {
      method: "PATCH"
    });
    if (res.ok) {
      showToast("Landlord rejected", "danger");
      loadLandlords();
    }
  } catch (err) {
    showToast("Error rejecting landlord", "danger");
  }
}

// ===== VIEW PROFILE MODAL =====
function viewProfile(id) {
  const l = allLandlords.find(x => x._id === id);
  if (!l) return;

  document.getElementById("modal-title").textContent = "Landlord Profile";
  document.getElementById("modal-body").innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;
      margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid #e4efee">
      <div style="width:52px;height:52px;border-radius:50%;
        background:linear-gradient(135deg,#2F6F73,#4fa3a5);
        display:flex;align-items:center;justify-content:center;
        font-size:18px;font-weight:800;color:#fff">
        ${initials(l.name)}
      </div>
      <div>
        <div style="font-size:16px;font-weight:800;color:#1F4E5A">${l.name}</div>
        <div style="font-size:13px;color:#6b8f8b">${l.email}</div>
        <div style="margin-top:5px">
          <span class="tag ${l.isApproved ? "tag-approved" : "tag-pending"}">
            ${l.isApproved ? "approved" : "pending"}
          </span>
        </div>
      </div>
    </div>
    <div class="detail-grid">
      <div class="detail-item">
        <div class="d-label">Phone</div>
        <div class="d-val">${l.phone || "—"}</div>
      </div>
      <div class="detail-item">
        <div class="d-label">City / Address</div>
        <div class="d-val">${l.city || l.address || "—"}</div>
      </div>
      <div class="detail-item">
        <div class="d-label">License No.</div>
        <div class="d-val">${l.license_no || "—"}</div>
      </div>
      <div class="detail-item">
        <div class="d-label">Joined</div>
        <div class="d-val">${new Date(l.createdAt).toLocaleDateString()}</div>
      </div>
    </div>
    <div class="modal-actions">
      ${!l.isApproved ? `
        <button class="btn btn-success" onclick="approveLandlord('${l._id}');closeModal()">
          ✓ Approve
        </button>
        <button class="btn btn-danger" onclick="rejectLandlord('${l._id}');closeModal()">
          ✕ Reject
        </button>
      ` : ""}
      <button class="btn btn-ghost" onclick="closeModal()">Close</button>
    </div>
  `;
  openModal();
}

// ===== FILTERS =====
function filterByStatus(val) {
  statusFilter = val;
  renderLandlords();
}

function filterBySearch(val) {
  searchQuery = val;
  renderLandlords();
}

// ===== HELPERS =====
function initials(name) {
  return name.split(" ").map(x => x[0]).join("").slice(0, 2).toUpperCase();
}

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

// ===== INIT =====
document.addEventListener("DOMContentLoaded", loadLandlords);