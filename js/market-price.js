const user = JSON.parse(localStorage.getItem("user"));
if (!user) window.location.href = "../login.html";

// set back link based on role
const backLink = document.getElementById("back-link");
if (backLink) {
  backLink.href = user.role === "landlord"
    ? "landlord-dashboard.html"
    : "../buyer-dashboard.html";
}

// ===== MARKET PRICE DATA (Option 1 — Static) =====
const marketPrices = [
  { city:"Mumbai",    state:"Maharashtra", house:32000, plot:18000, rental:95,  trend:"up"   },
  { city:"Delhi",     state:"Delhi",       house:18000, plot:12000, rental:58,  trend:"up"   },
  { city:"Bangalore", state:"Karnataka",   house:14000, plot:9000,  rental:48,  trend:"up"   },
  { city:"Hyderabad", state:"Telangana",   house:10500, plot:6500,  rental:34,  trend:"up"   },
  { city:"Pune",      state:"Maharashtra", house:11000, plot:7200,  rental:38,  trend:"flat" },
  { city:"Ahmedabad", state:"Gujarat",     house:8200,  plot:5200,  rental:28,  trend:"up"   },
  { city:"Surat",     state:"Gujarat",     house:7500,  plot:4800,  rental:24,  trend:"flat" },
  { city:"Chennai",   state:"Tamil Nadu",  house:12000, plot:8000,  rental:40,  trend:"up"   },
  { city:"Kolkata",   state:"West Bengal", house:9000,  plot:5500,  rental:30,  trend:"flat" },
  { city:"Rajkot",    state:"Gujarat",     house:5500,  plot:3500,  rental:18,  trend:"down" },
];

let filteredData   = [...marketPrices];
let typeFilter     = "all";
let citySearch     = "";
let cityFilterVal  = "all";

// populate city dropdown
const citySelect = document.getElementById("city-filter");
if (citySelect) {
  marketPrices.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.city; opt.textContent = p.city;
    citySelect.appendChild(opt);
  });
}

function applyFilters() {
  filteredData = marketPrices.filter(p => {
    const matchCity   = cityFilterVal === "all" || p.city === cityFilterVal;
    const matchSearch = !citySearch || p.city.toLowerCase().includes(citySearch.toLowerCase());
    return matchCity && matchSearch;
  });
  renderTable();
  renderBarChart();
}

function filterCity(val)   { cityFilterVal = val; applyFilters(); }
function filterType(val)   { typeFilter    = val; renderTable(); }
function searchCity(val)   { citySearch    = val; applyFilters(); }

const trendIcon = { up: "↑", down: "↓", flat: "→" };
const trendClass= { up: "price-up", down: "price-down", flat: "price-flat" };

function fmt(n) { return "₹" + n.toLocaleString("en-IN"); }

function renderTable() {
  const tbody = document.getElementById("price-tbody");
  if (!tbody) return;

  tbody.innerHTML = filteredData.map(p => {
    const showHouse  = typeFilter === "all" || typeFilter === "house";
    const showPlot   = typeFilter === "all" || typeFilter === "plot";
    const showRental = typeFilter === "all" || typeFilter === "rental";
    return `
      <tr>
        <td><strong>${p.city}</strong></td>
        <td style="color:#6b8f8b">${p.state}</td>
        <td>${showHouse  ? `<strong>${fmt(p.house)}</strong>`  : "—"}</td>
        <td>${showPlot   ? `<strong>${fmt(p.plot)}</strong>`   : "—"}</td>
        <td>${showRental ? `<strong>${fmt(p.rental)}</strong>` : "—"}</td>
        <td><span class="${trendClass[p.trend]}">${trendIcon[p.trend]} ${p.trend}</span></td>
      </tr>`;
  }).join("");
}

function renderBarChart() {
  const el = document.getElementById("bar-chart");
  if (!el) return;
  const max = Math.max(...filteredData.map(p => p.house));
  el.innerHTML = `<div class="bar-chart-wrap">` +
    filteredData.map(p => `
      <div class="bar-row">
        <div class="bar-label">${p.city}</div>
        <div class="bar-bg">
          <div class="bar-fill" style="width:${Math.round(p.house/max*100)}%"></div>
        </div>
        <div class="bar-val">${fmt(p.house)}</div>
      </div>`).join("") + `</div>`;
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = user.role === "landlord" ? "landlord-dashboard.html" : "../buyer-dashboard.html";
}

document.addEventListener("DOMContentLoaded", () => {
  renderTable();
  renderBarChart();
});