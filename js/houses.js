let allHouses = [];

async function loadHouses() {
  try {
    const res = await fetch(`${API}/properties?status=approved&category=house`);
    allHouses = await res.json();
    populateHouseCities(allHouses);
    renderHouses(allHouses);
  } catch (err) { console.error(err); }
}

function populateHouseCities(list) {
  const sel = document.getElementById("cityFilter");
  if (!sel) return;
  const cities = [...new Set(list.map(p => p.location).filter(Boolean))].sort();
  cities.forEach(c => { const o = document.createElement("option"); o.value = c; o.textContent = c; sel.appendChild(o); });
}

function renderHouses(list) {
  const grid = document.getElementById("housePageGrid");
  if (!grid) return;
  grid.innerHTML = "";
  if (!list.length) { grid.innerHTML = `<p style="color:#6b8f8b;padding:20px;grid-column:1/-1">No houses found.</p>`; return; }
  list.forEach(p => {
    const img = p.image ? `${API}${p.image}` : "assets/images/property-1.jpg";
    const price = p.displayPrice || "₹" + Number(p.price).toLocaleString("en-IN");
    const card = document.createElement("div");
    card.className = "property-card";
    card.innerHTML = `
      <img src="${img}" alt="${p.title}" onerror="this.src='assets/images/property-1.jpg'">
      <div class="property-info">
        <h3>${p.title}</h3>
        <p>${p.location} • ${p.bhk ? p.bhk + ' BHK • ' : ''}${price}</p>
        <p class="landlord">👤 ${p.landlordName || '—'}</p>
        <button onclick="viewDetails('${p._id}')">View Details</button>
      </div>`;
    grid.appendChild(card);
  });
}

function applyHouseFilter() {
  const city = document.getElementById("cityFilter").value;
  const bhk  = document.getElementById("bhkFilter").value;
  let f = [...allHouses];
  if (city) f = f.filter(p => p.location === city);
  if (bhk)  f = bhk === "4" ? f.filter(p => p.bhk >= 4) : f.filter(p => p.bhk == bhk);
  renderHouses(f);
}

document.addEventListener("DOMContentLoaded", loadHouses);