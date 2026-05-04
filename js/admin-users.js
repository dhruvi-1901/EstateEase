const API = "http://localhost:5500";

const admin = JSON.parse(localStorage.getItem("user"));
if (!admin || admin.role !== "admin") {
  window.location.href = "admin-login.html";
}

let allUsers  = [];
let userSearch = "";

// ===== LOAD =====
async function loadUsers() {
  try {
    const res = await fetch(`${API}/admin/users?role=buyer`);
    allUsers  = await res.json();
    renderUsers();
  } catch (err) {
    console.error("Load users error:", err);
  }
}

// ===== RENDER =====
function renderUsers() {
  let data = [...allUsers];

  if (userSearch) {
    const q = userSearch.toLowerCase();
    data = data.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  }

  const tbody = document.getElementById("users-tbody");
  if (!tbody) return;

  if (data.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="6" style="text-align:center;
        padding:30px;color:#6b8f8b">No users found</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(u => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div class="avatar-cell" 
            style="background:linear-gradient(135deg,#4fa3a5,#2F6F73)">
            ${initials(u.name)}
          </div>
          <strong>${u.name}</strong>
        </div>
      </td>
      <td style="color:#4a6f6b">${u.email}</td>
      <td style="color:#4a6f6b">${u.phone || "—"}</td>
      <td style="color:#6b8f8b">${u.address || "—"}</td>
      <td style="color:#6b8f8b;font-size:12px">
        ${u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
      </td>
      <td>
        <button class="btn btn-danger btn-sm" 
          onclick="removeUser('${u._id}', '${u.name}')">Remove</button>
      </td>
    </tr>
  `).join("");
}

// ===== REMOVE =====
async function removeUser(id, name) {
  if (!confirm(`Remove user "${name}"? This cannot be undone.`)) return;
  try {
    const res = await fetch(`${API}/admin/users/${id}`, {
      method: "DELETE"
    });
    if (res.ok) {
      showToast(`${name} removed`, "danger");
      loadUsers();
    }
  } catch (err) {
    showToast("Error removing user", "danger");
  }
}

// ===== HELPERS =====
function initials(name) {
  return name.split(" ").map(x => x[0]).join("").slice(0, 2).toUpperCase();
}

function filterUsers(val) {
  userSearch = val;
  renderUsers();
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

document.addEventListener("DOMContentLoaded", loadUsers);