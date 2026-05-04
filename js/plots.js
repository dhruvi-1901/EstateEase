let allPlots = [];

async function loadPlots() {
  try {
    const res = await fetch(`${API}/properties?status=approved&category=plot`);
    allPlots  = await res.json();
    populatePlotCities(allPlots);
    renderPlots(allPlots);
  } catch (err) { console.error(err); }
}

function populatePlotCities(list) {
  const sel = document.getElementById("cityFilter");
  if (!sel) return;
  const cities = [...new Set(list.map(p => p.location).filter(Boolean))].sort();
  cities.forEach(c => { const o = document.createElement("option"); o.value = c; o.textContent = c; sel.appendChild(o); });
}

function renderPlots(list) {
  const grid = document.getElementById("plotPageGrid");
  if (!grid) return;
  grid.innerHTML = "";
  if (!list.length) { grid.innerHTML = `<p style="color:#6b8f8b;padding:20px;grid-column:1/-1">No plots found.</p>`; return; }
  list.forEach(p => {
    const img = p.image ? `${API}${p.image}` : "assets/images/plot-1.jpg";
    const price = p.displayPrice || "₹" + Number(p.price).toLocaleString("en-IN");
    const card = document.createElement("div");
    card.className = "property-card";
    card.innerHTML = `
      <img src="${img}" alt="${p.title}" onerror="this.src='assets/images/plot-1.jpg'">
      <div class="property-info">
        <h3>${p.title}</h3>
        <p>${p.location} • ${price}</p>
        <p class="landlord">👤 ${p.landlordName || '—'}</p>
        <button onclick="viewDetails('${p._id}')">View Details</button>
      </div>`;
    grid.appendChild(card);
  });
}

function applyPlotFilter() {
  const city = document.getElementById("cityFilter").value;
  const cost = document.getElementById("costFilter").value;
  let f = [...allPlots];
  if (city) f = f.filter(p => p.location === city);
  if (cost === "low")  f = f.filter(p => p.price < 5000000);
  if (cost === "mid")  f = f.filter(p => p.price >= 5000000 && p.price <= 8000000);
  if (cost === "high") f = f.filter(p => p.price > 8000000);
  renderPlots(f);
}

document.addEventListener("DOMContentLoaded", loadPlots);