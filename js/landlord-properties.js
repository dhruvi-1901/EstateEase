const API  = "http://localhost:5500";
const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.role !== "landlord") window.location.href = "../login.html";

let allProps    = [];
let propFilter  = { status: "all", category: "all", search: "" };
const icons     = { house: "🏠", plot: "🌍", rental: "🔑" };

async function loadProperties() {
  try {
    const res = await fetch(`${API}/properties/my`, {
      headers: { "user-id": user._id }
    });
    allProps = await res.json();
    renderProperties();
  } catch (err) {
    showErr();
  }
}

function renderProperties() {
  let data = [...allProps];
  if (propFilter.status   !== "all") data = data.filter(p => p.status   === propFilter.status);
  if (propFilter.category !== "all") data = data.filter(p => p.category === propFilter.category);
  if (propFilter.search) {
    const q = propFilter.search.toLowerCase();
    data = data.filter(p => p.title.toLowerCase().includes(q) || (p.location || p.address || "").toLowerCase().includes(q));
  }

  const el = document.getElementById("properties-list");
  if (!el) return;

  if (!data.length) {
    el.innerHTML = `<div class="empty-state">
      <div class="es-icon">🔍</div>
      <div class="es-text">No properties found</div>
      <div class="es-sub"><a href="landlord-add-property.html" style="color:#2F6F73">+ Add a new listing</a></div>
    </div>`;
    return;
  }

  el.innerHTML = data.map(p => `
    <div class="listing-card">
      <div class="prop-thumb">${icons[p.category] || "🏠"}</div>
      <div class="listing-info">
        <h3>${p.title}</h3>
        <p>📍 ${p.location || p.address}</p>
        <p style="font-weight:700;color:#1F4E5A">${p.displayPrice || p.displayRent || "₹" + p.price.toLocaleString("en-IN")}</p>
        <div style="margin-top:5px;display:flex;gap:6px;flex-wrap:wrap">
          <span class="tag tag-${p.category}">${p.category}</span>
          <span class="tag tag-${p.status}">${p.status}</span>
        </div>
        ${p.status === "rejected" ? `<p style="color:#c0392b;font-size:12px;margin-top:4px">⚠ Rejected by admin</p>` : ""}
      </div>
      <div class="listing-actions">
        <span style="font-size:11px;color:#6b8f8b">${new Date(p.listed_date).toLocaleDateString("en-IN")}</span>
        <button class="btn btn-ghost btn-sm" onclick="openEdit('${p._id}')">✏ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteProp('${p._id}')">Delete</button>
      </div>
    </div>`).join("");
}

// ===== EDIT MODAL =====
function openEdit(id) {
  const p = allProps.find(x => x._id === id);
  if (!p) return;
  document.getElementById("modal-title").textContent = "Edit Property";
  document.getElementById("modal-body").innerHTML = `
    <div class="form-group">
      <label class="form-label">Title</label>
      <input class="form-input" type="text" id="edit-title" value="${p.title}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Location</label>
        <input class="form-input" type="text" id="edit-location" value="${p.location || p.address || ""}">
      </div>
      <div class="form-group">
        <label class="form-label">Price (₹)</label>
        <input class="form-input" type="number" id="edit-price" value="${p.price}">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Description</label>
      <textarea class="form-input" id="edit-desc" rows="3" style="resize:vertical">${p.description || ""}</textarea>
    </div>
    <div class="modal-actions">
      <button class="btn btn-primary" onclick="saveEdit('${p._id}')">Save Changes</button>
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
    </div>`;
  document.getElementById("modal-overlay").classList.add("open");
}

async function saveEdit(id) {
  const title    = document.getElementById("edit-title").value.trim();
  const location = document.getElementById("edit-location").value.trim();
  const price    = document.getElementById("edit-price").value;
  const desc     = document.getElementById("edit-desc").value.trim();

  try {
    const res = await fetch(`${API}/properties/${id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json", "user-id": user._id },
      body:    JSON.stringify({ title, location, price: Number(price), description: desc })
    });
    if (res.ok) {
      closeModal();
      showToast("Property updated successfully", "success");
      loadProperties();
    } else {
      showToast("Failed to update", "danger");
    }
  } catch (err) {
    showToast("Server error", "danger");
  }
}

async function deleteProp(id) {
  if (!confirm("Delete this property? This cannot be undone.")) return;
  try {
    const res = await fetch(`${API}/properties/${id}`, {
      method: "DELETE", headers: { "user-id": user._id }
    });
    if (res.ok) {
      allProps = allProps.filter(p => p._id !== id);
      renderProperties();
      showToast("Property deleted", "danger");
    }
  } catch (err) {
    showToast("Server error", "danger");
  }
}

function filterProps(val)     { propFilter.status   = val; renderProperties(); }
function filterCategory(val)  { propFilter.category = val; renderProperties(); }
function filterSearch(val)    { propFilter.search   = val; renderProperties(); }

function closeModal(e) {
  if (!e || e.target === document.getElementById("modal-overlay"))
    document.getElementById("modal-overlay").classList.remove("open");
}

function showErr() {
  const el = document.getElementById("properties-list");
  if (el) el.innerHTML = `<div class="empty-state"><div class="es-icon">⚠️</div><div class="es-text">Failed to load properties</div></div>`;
}

function showToast(msg, type = "info") {
  const c = document.getElementById("toast-container");
  if (!c) return;
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transition = ".3s"; setTimeout(() => t.remove(), 300); }, 2800);
}

function logout() { localStorage.removeItem("user"); window.location.href = "../login.html"; }
document.addEventListener("DOMContentLoaded", loadProperties);