function viewDetails(id) {
  // store the id — could be MongoDB _id string or legacy numeric id
  localStorage.setItem("selectedPropertyId", String(id));

  // also store in old key for backward compat with local array
  localStorage.setItem("selectedProperty", String(id));

  window.location.href = "property-details.html";
}