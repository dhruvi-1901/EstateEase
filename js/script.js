/* =============================================
   BUYER DASHBOARD — script.js
   Fetches approved properties from API
   ============================================= */

// ===== RENDER PROPERTY CARD =====
function renderProperties(list, containerId) {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  grid.innerHTML = "";

  if (!list.length) {
    grid.innerHTML = `<p style="color:#6b8f8b;font-size:13px;padding:10px;grid-column:1/-1">No properties available yet.</p>`;
    return;
  }

  list.forEach(p => {
    const card  = document.createElement("div");
    card.className = "property-card";
    const img   = p.image ? `${API}${p.image}` : "assets/images/property-1.jpg";
    const price = p.displayPrice || p.displayRent || "₹" + Number(p.price).toLocaleString("en-IN");
    const wishlisted = isWishlisted(p._id);

    card.innerHTML = `
      <img src="${img}" alt="${p.title}" onerror="this.src='assets/images/property-1.jpg'">
      <div class="property-info">
        <div class="title-row">
          <h3>${p.title}</h3>
          <span class="favorite-star ${wishlisted ? 'active' : ''}"
            data-wishlist-id="${p._id}"
            onclick="toggleWishlist('${p._id}')">
            ${wishlisted ? '★' : '☆'}
          </span>
        </div>
        <p>${p.location || p.address} • ${price}</p>
        <p class="landlord">👤 ${p.landlordName || '—'}</p>
        <button onclick="viewDetails('${p._id}')">View Details</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// ===== LOAD DASHBOARD =====
async function loadDashboard() {
  try {
    const res  = await fetch(`${API}/properties?status=approved`);
    const data = await res.json();

    renderProperties(data.filter(p => p.category === "house").slice(0,3),  "houseGrid");
    renderProperties(data.filter(p => p.category === "plot").slice(0,3),   "plotGrid");
    renderProperties(data.filter(p => p.category === "rental").slice(0,3), "rentGrid");
  } catch (err) {
    console.error("Failed to load dashboard:", err);
  }
}

document.addEventListener("DOMContentLoaded", loadDashboard);