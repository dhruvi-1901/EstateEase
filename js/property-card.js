function createPropertyCard(property){

  const card = document.createElement("div");
  card.className = "property-card";

  const price =
  property.category === "rental"
  ? property.displayRent
  : property.displayPrice;

  card.innerHTML = `
    <img src="${property.image}" alt="${property.title}">
    
    <div class="property-info">
      <h3>${property.title}</h3>
      <p>${property.location} • ${price}</p>

      <button class="view-btn">View Details</button>
    </div>
  `;

  card.querySelector(".view-btn").onclick = () => {
    viewDetails(property.id);
  };

  return card;
}