document.addEventListener("DOMContentLoaded", () => {
  const cartContainer = document.getElementById("cart-items");
  const totalPriceEl = document.getElementById("total-price");
  const checkoutBtn = document.getElementById("checkout-btn");
  const payBtn = document.getElementById("pay-btn");
  const cardForm = document.getElementById("card-form");

  // Get cart from localStorage
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  // Render cart items
  function renderCart() {
    cartContainer.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      cartContainer.innerHTML = `<p class="text-center text-muted">Your cart is empty.</p>`;
      totalPriceEl.textContent = "0";
      return;
    }

    cart.forEach((item, index) => {
      total += item.price;
      const col = document.createElement("div");
      col.classList.add("col-md-4", "mb-3");
      col.innerHTML = `
        <div class="card shadow-sm">
          <img src="${item.image}" class="card-img-top" alt="${item.name}">
          <div class="card-body">
            <h5>${item.name}</h5>
            <p>₹${item.price}</p>
            <button class="btn btn-danger remove-btn" data-index="${index}">Remove</button>
          </div>
        </div>
      `;
      cartContainer.appendChild(col);
    });

    totalPriceEl.textContent = total;

    document.querySelectorAll(".remove-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = e.target.getAttribute("data-index");
        cart.splice(idx, 1);
        localStorage.setItem("cart", JSON.stringify(cart));
        renderCart();
      });
    });
  }

  renderCart();

  // Toggle payment options
  document.querySelectorAll("input[name='payment']").forEach((radio) => {
    radio.addEventListener("change", (e) => {
      cardForm.classList.toggle("d-none", e.target.value !== "online");
    });
  });

  // Open payment modal
  checkoutBtn.addEventListener("click", () => {
    const modal = new bootstrap.Modal(document.getElementById("paymentModal"));
    modal.show();
  });

  // Simulate payment
  payBtn.addEventListener("click", () => {
    alert("Payment Successful! Redirecting to tracking page...");
    localStorage.removeItem("cart");
    window.location.href = "track.html";
  });
});
