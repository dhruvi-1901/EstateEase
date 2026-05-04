let allRentals = [];

async function loadRentals() {
  try {
    const res  = await fetch(`${API}/properties?status=approved&category=rental`);
    allRentals = await res.json();
    populateRentalCities(allRentals);
    renderRentals(allRentals);
  } catch (err) { console.error(err); }
}

function populateRentalCities(list) {
  const sel = document.getElementById("cityFilter");
  if (!sel) return;
  const cities = [...new Set(list.map(p => p.location).filter(Boolean))].sort();
  cities.forEach(c => { const o = document.createElement("option"); o.value = c; o.textContent = c; sel.appendChild(o); });
}

function renderRentals(list) {
  const grid = document.getElementById("rentalPageGrid");
  if (!grid) return;
  grid.innerHTML = "";
  if (!list.length) { grid.innerHTML = `<p style="color:#6b8f8b;padding:20px;grid-column:1/-1">No rentals found.</p>`; return; }
  list.forEach(p => {
    const img = p.image ? `${API}${p.image}` : "assets/images/rental-3.jpg";
    const price = p.displayRent || "₹" + Number(p.price).toLocaleString("en-IN") + "/mo";
    const card = document.createElement("div");
    card.className = "property-card";
    card.innerHTML = `
      <img src="${img}" alt="${p.title}" onerror="this.src='assets/images/rental-3.jpg'">
      <div class="property-info">
        <h3>${p.title}</h3>
        <p>${p.location} • ${price}</p>
        <p class="landlord">👤 ${p.landlordName || '—'}</p>
        <button onclick="viewDetails('${p._id}')">View Details</button>
      </div>`;
    grid.appendChild(card);
  });
}

function applyRentalFilter() {
  const city = document.getElementById("cityFilter").value;
  const rent = document.getElementById("rentFilter").value;
  let f = [...allRentals];
  if (city) f = f.filter(p => p.location === city);
  if (rent === "low")  f = f.filter(p => p.price < 20000);
  if (rent === "mid")  f = f.filter(p => p.price >= 20000 && p.price <= 35000);
  if (rent === "high") f = f.filter(p => p.price > 35000);
  renderRentals(f);
}

document.addEventListener("DOMContentLoaded", loadRentals);