const API  = "http://localhost:5500";
const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.role !== "landlord") window.location.href = "../login.html";

async function loadDashboard() {
  const msg = document.getElementById("welcome-msg");
  if (msg) msg.textContent = `Welcome back, ${user.name}!`;

  try {
    const [propsRes, reqsRes] = await Promise.all([
      fetch(`${API}/properties/my`, { headers: { "user-id": user._id } }),
      fetch(`${API}/requests/landlord/${user._id}`)
    ]);
    const props = await propsRes.json();
    const reqs  = await reqsRes.json();

    // stats
    document.getElementById("stat-total").textContent    = props.length;
    document.getElementById("stat-approved").textContent = props.filter(p => p.status === "approved").length;
    document.getElementById("stat-pending").textContent  = props.filter(p => p.status === "pending").length;
    document.getElementById("stat-requests").textContent = reqs.length;

    // unread dot
    const unread = reqs.filter(r => !r.isRead).length;
    const dot    = document.getElementById("req-dot");
    if (dot) dot.style.display = unread > 0 ? "inline-block" : "none";

    // recent properties (last 3)
    renderRecentProps(props.slice(-3).reverse());

    // recent requests (last 5)
    renderRecentReqs(reqs.slice(0, 5));

  } catch (err) {
    console.error("Dashboard load error:", err);
  }
}

const icons = { house: "🏠", plot: "🌍", rental: "🔑" };

function renderRecentProps(props) {
  const el = document.getElementById("recent-properties");
  if (!el) return;
  if (!props.length) {
    el.innerHTML = `<div class="empty-state">
      <div class="es-icon">🏠</div>
      <div class="es-text">No properties yet</div>
      <div class="es-sub"><a href="landlord-add-property.html" style="color:#2F6F73">Add your first listing →</a></div>
    </div>`;
    return;
  }
  el.innerHTML = props.map(p => `
    <div class="listing-card">
      <div class="prop-thumb">${icons[p.category] || "🏠"}</div>
      <div class="listing-info">
        <h3>${p.title}</h3>
        <p>📍 ${p.location || p.address}</p>
        <p>${p.displayPrice || p.displayRent || "₹" + p.price}</p>
        <div style="margin-top:5px;display:flex;gap:6px">
          <span class="tag tag-${p.category}">${p.category}</span>
          <span class="tag tag-${p.status}">${p.status}</span>
        </div>
      </div>
      <div class="listing-actions">
        <a class="btn btn-ghost btn-sm" href="landlord-properties.html">Manage</a>
      </div>
    </div>`).join("");
}

function renderRecentReqs(reqs) {
  const tbody = document.getElementById("recent-requests");
  if (!tbody) return;
  if (!reqs.length) {
    tbody.innerHTML = `<tr><td colspan="6">
      <div class="empty-state">
        <div class="es-icon">📩</div>
        <div class="es-text">No contact requests yet</div>
      </div></td></tr>`;
    return;
  }
  tbody.innerHTML = reqs.map(r => `
    <tr style="${!r.isRead ? 'font-weight:600' : ''}">
      <td>${r.buyerName}</td>
      <td style="color:#4a6f6b">${r.buyerEmail}</td>
      <td style="color:#4a6f6b">${r.buyerPhone || "—"}</td>
      <td>${r.propertyTitle}</td>
      <td style="color:#6b8f8b;max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.message || "—"}</td>
      <td style="color:#6b8f8b;font-size:12px">${new Date(r.createdAt).toLocaleDateString("en-IN")}</td>
    </tr>`).join("");
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "../login.html";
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

document.addEventListener("DOMContentLoaded", loadDashboard);