const API  = "http://localhost:5500";
const user = JSON.parse(localStorage.getItem("user"));
if (!user || user.role !== "landlord") window.location.href = "../login.html";

function toggleRentField() {
  const cat       = document.getElementById("prop-category").value;
  const rentGroup = document.getElementById("rent-group");
  const bhkGroup  = document.getElementById("bhk-group");
  rentGroup.style.display = cat === "rental" ? "block" : "none";
  bhkGroup.style.display  = cat === "plot"   ? "none"  : "block";
}

async function submitProperty() {
  const title    = document.getElementById("prop-title").value.trim();
  const category = document.getElementById("prop-category").value;
  const location = document.getElementById("prop-location").value.trim();
  const address  = document.getElementById("prop-address").value.trim();
  const price    = document.getElementById("prop-price").value;
  const bhk      = document.getElementById("prop-bhk").value;
  const area     = document.getElementById("prop-area").value;
  const desc     = document.getElementById("prop-desc").value.trim();
  const rent     = document.getElementById("prop-rent")?.value;
  console.log("USER:", user);

  if (!title || !category || !location || !price) {
    showErr("Title, category, location and price are required");
    return;
  }

  const formData = new FormData();
  formData.append("title",       title);
  formData.append("category",    category);
  formData.append("location",    location);
  formData.append("address",     address || location);
  formData.append("price",       price);
  formData.append("owner_id",    user._id);
  formData.append("landlordName",user.name);
  formData.append("status",      "pending");
  if (bhk)  formData.append("bhk",         bhk);
  if (area) formData.append("area",         area);
  if (desc) formData.append("description",  desc);
  if (rent) formData.append("displayRent",  `₹${Number(rent).toLocaleString("en-IN")} / month`);

  // display price
  const priceNum = Number(price);
  let displayPrice = "₹" + priceNum.toLocaleString("en-IN");
  if (priceNum >= 10000000)      displayPrice = `₹${(priceNum/10000000).toFixed(1)} Cr`;
  else if (priceNum >= 100000)   displayPrice = `₹${(priceNum/100000).toFixed(0)} L`;
  formData.append("displayPrice", displayPrice);

  // images
  const imgs = document.getElementById("prop-images")?.files;
  if (imgs) {
    for (let i = 0; i < Math.min(imgs.length, 5); i++) {
      formData.append("images", imgs[i]);
    }
  }

  try {
    const res  = await fetch(`${API}/properties`, { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) {
      showToast("Property submitted for admin review!", "success");
      setTimeout(() => window.location.href = "landlord-properties.html", 1500);
    } else {
      showErr(data.message || "Submission failed");
    }
  } catch (err) {
    showErr("Server error. Try again.");
  }
}

function showErr(msg) {
  const el = document.getElementById("form-err");
  if (el) { el.textContent = msg; el.style.display = "block"; }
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