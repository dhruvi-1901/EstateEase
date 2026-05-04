/* =============================================
   WISHLIST — wishlist.js
   Uses per-user wishlist key from buyer-common.js
   ============================================= */

async function renderWishlist() {
  const grid = document.getElementById("wishlistGrid");
  if (!grid) return;

  const ids = getWishlist();

  if (!ids.length) {
    grid.innerHTML = `
      <div class="empty-wishlist" style="grid-column:1/-1">
        <div class="ew-icon">❤️</div>
        <div class="ew-text">Your wishlist is empty</div>
        <div class="ew-sub">
          <a href="listing.html" style="color:#2F6F73;font-weight:700">Browse listings →</a>
        </div>
      </div>`;
    return;
  }

  // fetch each property from API
  try {
    const res   = await fetch(`${API}/properties?status=approved`);
    const all   = await res.json();
    const saved = all.filter(p => ids.includes(p._id));

    grid.innerHTML = "";

    if (!saved.length) {
      grid.innerHTML = `<div style="padding:30px;color:#6b8f8b;grid-column:1/-1">Properties no longer available.</div>`;
      return;
    }

    saved.forEach(p => {
      const img   = p.image ? `${API}${p.image}` : "assets/images/property-1.jpg";
      const price = p.displayPrice || p.displayRent || "₹" + Number(p.price).toLocaleString("en-IN");
      const card  = document.createElement("div");
      card.className = "property-card";
      card.innerHTML = `
        <img src="${img}" alt="${p.title}" onerror="this.src='assets/images/property-1.jpg'">
        <div class="property-info">
          <div class="title-row">
            <h3>${p.title}</h3>
            <span class="favorite-star active"
              data-wishlist-id="${p._id}"
              onclick="toggleWishlist('${p._id}')">★</span>
          </div>
          <p>${p.location || p.address} • ${price}</p>
          <p class="landlord">👤 ${p.landlordName || '—'}</p>
          <button onclick="viewDetails('${p._id}')">View Details</button>
        </div>`;
      grid.appendChild(card);
    });
  } catch (err) {
    console.error("Wishlist load error:", err);
  }
}

document.addEventListener("DOMContentLoaded", renderWishlist);