/* =============================================
   LISTING PAGE — listing.js
   ============================================= */

let allListings = [];

async function loadListings() {
  try {
    const res  = await fetch(`${API}/properties?status=approved`);
    allListings = await res.json();
    populateCityFilter(allListings);
    renderListings(allListings);
  } catch (err) {
    console.error("Failed to load listings:", err);
  }
}

function populateCityFilter(list) {
  const sel = document.getElementById("cityFilter");
  if (!sel) return;
  const cities = [...new Set(list.map(p => p.location || p.address).filter(Boolean))].sort();
  cities.forEach(city => {
    const opt = document.createElement("option");
    opt.value = city; opt.textContent = city;
    sel.appendChild(opt);
  });
}

function renderListings(list) {
  const grid = document.getElementById("listingGrid");
  if (!grid) return;
  grid.innerHTML = "";

  if (!list.length) {
    grid.innerHTML = `<div style="padding:40px;color:#6b8f8b;text-align:center;grid-column:1/-1">No listings found.</div>`;
    return;
  }

  list.forEach(p => {
    const img   = p.image ? `${API}${p.image}` : "assets/images/property-1.jpg";
    const price = p.displayPrice || p.displayRent || "₹" + Number(p.price).toLocaleString("en-IN");
    const wishlisted = isWishlisted(p._id);

    const card = document.createElement("div");
    card.className = "property-card";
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

function applyListingFilter() {
  const city     = document.getElementById("cityFilter").value;
  const category = document.getElementById("categoryFilter").value;
  let filtered   = [...allListings];
  if (city)     filtered = filtered.filter(p => (p.location || p.address) === city);
  if (category) filtered = filtered.filter(p => p.category === category);
  renderListings(filtered);
}

document.addEventListener("DOMContentLoaded", loadListings);