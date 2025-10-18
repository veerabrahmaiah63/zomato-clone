// home.js
(function () {
  const container = document.getElementById("itemsContainer");
  const cartCountEl = document.getElementById("cartCount");

  function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("zc_cart") || "[]");
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    if (cartCountEl) cartCountEl.textContent = totalQty;
  }

  function renderItems(filterCategory) {
    if (!container) return;
    container.innerHTML = "";
    const items = typeof FOOD_ITEMS !== "undefined" ? FOOD_ITEMS : [];
    const filtered = filterCategory
      ? items.filter((i) => i.category === filterCategory)
      : items;
    filtered.forEach((item) => {
      const col = document.createElement("div");
      col.className = "col-md-4";
      col.innerHTML = `
        <div class="card h-100 item-card">
          <img src="${
            item.img
          }" class="card-img-top food-img" alt="${escapeHtml(
        item.title
      )}" onerror="this.src='https://via.placeholder.com/400x250'">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${escapeHtml(item.title)}</h5>
            <p class="mb-1 price">₹${item.price}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <button class="btn btn-sm btn-outline-primary" onclick="addToCart('${
                item.id
              }')">Add to cart</button>
              <small class="text-muted">${item.category.toUpperCase()}</small>
            </div>
          </div>
        </div>
      `;
      container.appendChild(col);
    });
  }

  // small helper to escape
  function escapeHtml(s) {
    return (s + "").replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );
  }

  // determine category by page url
  const path = location.pathname.split("/").pop();
  let category = null;
  if (path.includes("veg")) category = "veg";
  if (path.includes("nonveg")) category = "nonveg";
  if (path.includes("bakery")) category = "bakery";

  renderItems(category);
  updateCartCount();

  // expose updateCartCount to other scripts
  window.zc_updateCartCount = updateCartCount;
})();
