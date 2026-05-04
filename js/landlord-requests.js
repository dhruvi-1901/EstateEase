const API  = "http://localhost:5500";
const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.role !== "landlord") window.location.href = "../login.html";

let allRequests = [];
let reqFilter   = { status: "all", search: "" };

async function loadRequests() {
  try {
    const res   = await fetch(`${API}/requests/landlord/${user._id}`);
    allRequests = await res.json();
    renderRequests();
  } catch (err) {
    showErr();
  }
}

function renderRequests() {
  let data = [...allRequests];
  if (reqFilter.status === "unread") data = data.filter(r => !r.isRead);
  if (reqFilter.status === "read")   data = data.filter(r =>  r.isRead);
  if (reqFilter.search) {
    const q = reqFilter.search.toLowerCase();
    data = data.filter(r =>
      r.buyerName.toLowerCase().includes(q) ||
      r.propertyTitle.toLowerCase().includes(q)
    );
  }

  const tbody = document.getElementById("requests-tbody");
  if (!tbody) return;

  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="7">
      <div class="empty-state">
        <div class="es-icon">📩</div>
        <div class="es-text">No requests found</div>
      </div></td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(r => `
    <tr style="${!r.isRead ? 'background:#fefffe;' : ''}">
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="avatar-cell">${r.buyerName.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()}</div>
          <strong>${r.buyerName}</strong>
        </div>
      </td>
      <td style="color:#4a6f6b">${r.buyerEmail}</td>
      <td style="color:#4a6f6b">${r.buyerPhone || "—"}</td>
      <td style="font-weight:600">${r.propertyTitle}</td>
      <td style="color:#6b8f8b;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
        ${r.message || "—"}
      </td>
      <td style="color:#6b8f8b;font-size:12px">
        ${new Date(r.createdAt).toLocaleDateString("en-IN")}
      </td>
      <td>
        <span class="tag ${r.isRead ? 'tag-read' : 'tag-unread'}">
          ${r.isRead ? "Read" : "New"}
        </span>
        ${!r.isRead ? `<button class="btn btn-ghost btn-sm" style="margin-top:4px"
          onclick="markRead('${r._id}')">Mark Read</button>` : ""}
      </td>
    </tr>`).join("");
}

async function markRead(id) {
  try {
    const res = await fetch(`${API}/requests/${id}/read`, { method: "PATCH" });
    if (res.ok) {
      const r = allRequests.find(x => x._id === id);
      if (r) r.isRead = true;
      renderRequests();
    }
  } catch (err) {
    showToast("Failed to mark as read", "danger");
  }
}

function filterRequests(val) { reqFilter.status = val; renderRequests(); }
function searchRequests(val) { reqFilter.search = val; renderRequests(); }

function showErr() {
  const tbody = document.getElementById("requests-tbody");
  if (tbody) tbody.innerHTML = `<tr><td colspan="7">
    <div class="empty-state">
      <div class="es-icon">⚠️</div>
      <div class="es-text">Failed to load requests</div>
    </div></td></tr>`;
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
document.addEventListener("DOMContentLoaded", loadRequests);