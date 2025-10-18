// cart.js
(function () {
  // Utility
  function saveCart(cart) {
    localStorage.setItem("zc_cart", JSON.stringify(cart));
    window.zc_updateCartCount && window.zc_updateCartCount();
  }
  function loadCart() {
    return JSON.parse(localStorage.getItem("zc_cart") || "[]");
  }

  // Add to cart (global function used by home.js)
  window.addToCart = function (itemId) {
    const item = getItemById(itemId);
    if (!item) return alert("Item not found");
    const cart = loadCart();
    const exists = cart.find((x) => x.id === itemId);
    if (exists) {
      exists.qty += 1;
    } else {
      cart.push({ id: item.id, title: item.title, price: item.price, qty: 1 });
    }
    saveCart(cart);
    alert("Added to cart");
    window.zc_updateCartCount && window.zc_updateCartCount();
  };

  // Render cart on cart.html
  const cartWrapper = document.getElementById("cartWrapper");
  function renderCart() {
    if (!cartWrapper) return;
    const cart = loadCart();
    if (cart.length === 0) {
      cartWrapper.innerHTML =
        '<p>Your cart is empty. <a href="home.html">Shop now</a></p>';
      document.getElementById("totalAmount").textContent = "0";
      return;
    }

    let html =
      '<div class="table-responsive"><table class="table table-borderless"><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th></th></tr></thead><tbody>';
    cart.forEach((ci) => {
      html += `<tr>
        <td>${escapeHtml(ci.title)}</td>
        <td><input type="number" min="1" value="${
          ci.qty
        }" style="width:70px" onchange="updateQty('${ci.id}',this.value)"></td>
        <td>₹${ci.price * ci.qty}</td>
        <td><button class="btn btn-sm btn-outline-danger" onclick="removeFromCart('${
          ci.id
        }')">Remove</button></td>
      </tr>`;
    });
    html += "</tbody></table></div>";
    cartWrapper.innerHTML = html;
    document.getElementById("totalAmount").textContent = getTotal();
  }

  window.updateQty = function (id, q) {
    const cart = loadCart();
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    const qty = parseInt(q) || 1;
    item.qty = qty;
    saveCart(cart);
    renderCart();
  };

  window.removeFromCart = function (id) {
    let cart = loadCart();
    cart = cart.filter((i) => i.id !== id);
    saveCart(cart);
    renderCart();
  };

  function getTotal() {
    const cart = loadCart();
    return cart.reduce((s, i) => s + i.price * i.qty, 0);
  }

  function escapeHtml(s) {
    return (s + "").replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );
  }

  // Checkout form handling (cart.html)
  const checkoutForm = document.getElementById("checkoutForm");
  if (checkoutForm) {
    const paymentMethod = document.getElementById("paymentMethod");
    const cardFields = document.getElementById("cardFields");
    const upiFields = document.getElementById("upiFields");

    paymentMethod.addEventListener("change", () => {
      const v = paymentMethod.value;
      cardFields.style.display = v === "card" ? "block" : "none";
      upiFields.style.display = v === "upi" ? "block" : "none";
    });

    checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const address = document.getElementById("deliveryAddress").value.trim();
      if (!address) return alert("Enter delivery address");
      const method = paymentMethod.value;
      const total = getTotal();
      if (total <= 0) return alert("Cart empty");

      // Validation & simulation
      if (method === "card") {
        const cardNumber = (
          document.getElementById("cardNumber").value || ""
        ).replace(/\s+/g, "");
        const expiry = document.getElementById("cardExpiry").value || "";
        const cvv = document.getElementById("cardCvv").value || "";
        if (!/^\d{16}$/.test(cardNumber))
          return alert("Enter valid 16-digit card");
        if (!/^\d{3,4}$/.test(cvv)) return alert("Enter valid CVV");
        // simulate auto-debit success/failure (simple random chance)
        const ok = Math.random() > 0.07; // 93% success
        if (!ok)
          return alert(
            "Card transaction failed. Try another card or payment method."
          );
        proceedPlaceOrder({
          method: "Card",
          paid: true,
          paymentRef: "CARD" + Date.now(),
        });
      } else if (method === "upi") {
        const upiId = (document.getElementById("upiId").value || "").trim();
        if (!upiId || !upiId.includes("@")) return alert("Enter valid UPI ID");
        const ok = Math.random() > 0.05; // 95% success
        if (!ok) return alert("UPI payment failed. Retry.");
        proceedPlaceOrder({
          method: "UPI",
          paid: true,
          paymentRef: "UPI" + Date.now(),
          upiId,
        });
      } else {
        // COD
        proceedPlaceOrder({
          method: "Cash on Delivery",
          paid: false,
          paymentRef: null,
        });
      }
    });
  }

  function proceedPlaceOrder(paymentInfo) {
    const cart = loadCart();
    const total = getTotal();
    const address = document.getElementById("deliveryAddress").value.trim();
    const orderId = "ORD" + Date.now();
    const order = {
      id: orderId,
      items: cart,
      total,
      address,
      payment: paymentInfo,
      statusHistory: [
        {
          status: paymentInfo.paid
            ? "Payment Confirmed"
            : "Payment Pending (COD)",
          at: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
    };
    // save orders list
    const orders = JSON.parse(localStorage.getItem("zc_orders") || "[]");
    orders.unshift(order);
    localStorage.setItem("zc_orders", JSON.stringify(orders));

    // Clear cart
    localStorage.removeItem("zc_cart");
    window.zc_updateCartCount && window.zc_updateCartCount();
    // Show receipt modal
    showReceipt(order);
  }

  // Receipt modal rendering
  function showReceipt(order) {
    const modalEl = document.getElementById("receiptModal");
    const body = document.getElementById("receiptBody");
    const trackLink = document.getElementById("trackLink");
    if (!modalEl || !body) return;
    let html = `<div class="receipt">
Order ID: ${order.id}
Date: ${new Date(order.createdAt).toLocaleString()}

Delivery Address:
${order.address}

Items:
`;
    order.items.forEach((i) => {
      html += ` - ${i.title} x${i.qty}  ₹${i.price * i.qty}\n`;
    });
    html += `

Subtotal: ₹${order.total}
Payment: ${order.payment.method} ${order.payment.paid ? "(Paid)" : "(Not paid)"}
Payment Ref: ${order.payment.paymentRef || "N/A"}
Status: ${order.statusHistory[order.statusHistory.length - 1].status}

Thanks for ordering!
`;
    body.innerHTML = `<pre>${escapeHtml(html)}</pre>`;
    trackLink.href = "track.html";
    // show bootstrap modal programmatically
    const bsModal = new bootstrap.Modal(modalEl, { backdrop: "static" });
    bsModal.show();
  }

  window.closeReceipt = function () {
    const modalEl = document.getElementById("receiptModal");
    if (!modalEl) return;
    bootstrap.Modal.getInstance(modalEl).hide();
    // after closing receipt, go to track
    window.location = "track.html";
  };

  window.printReceipt = function () {
    const body = document.getElementById("receiptBody");
    const printWindow = window.open("", "_blank", "width=600,height=800");
    printWindow.document.write(`<pre>${body.innerHTML}</pre>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // Track page rendering
  function renderOrdersList() {
    const container = document.getElementById("ordersList");
    if (!container) return;
    const orders = JSON.parse(localStorage.getItem("zc_orders") || "[]");
    if (!orders.length) {
      container.innerHTML =
        '<div class="col-12"><p>No orders yet. Place an order to track it.</p></div>';
      return;
    }
    container.innerHTML = "";
    orders.forEach((order) => {
      const col = document.createElement("div");
      col.className = "col-md-6";
      let status = order.statusHistory[order.statusHistory.length - 1].status;
      let itemsShort = order.items
        .map((i) => `${i.title} x${i.qty}`)
        .join(", ");
      col.innerHTML = `
        <div class="card p-3">
          <div class="d-flex justify-content-between">
            <div>
              <h5 class="mb-1">Order ${order.id}</h5>
              <div class="text-muted small">${new Date(
                order.createdAt
              ).toLocaleString()}</div>
              <div class="mt-2"><strong>Items:</strong> ${escapeHtml(
                itemsShort
              )}</div>
              <div class="mt-2"><strong>Total:</strong> ₹${order.total}</div>
              <div class="mt-2"><strong>Payment:</strong> ${escapeHtml(
                order.payment.method
              )} ${order.payment.paid ? "(Paid)" : "(Pending)"}</div>
            </div>
            <div class="text-end">
              <div class="badge bg-info text-dark">${escapeHtml(status)}</div>
              <div class="mt-2"><button class="btn btn-sm btn-outline-success" onclick="advanceOrder('${
                order.id
              }')">Advance Status</button></div>
            </div>
          </div>
          <hr>
          <div><strong>History:</strong></div>
          <ol id="hist-${order.id}" class="mt-2 small"></ol>
        </div>
      `;
      container.appendChild(col);
      const hist = document.getElementById("hist-" + order.id);
      order.statusHistory.forEach((h) => {
        const li = document.createElement("li");
        li.textContent = `${h.status} — ${new Date(h.at).toLocaleString()}`;
        hist.appendChild(li);
      });
    });
  }

  // Advance order status (for demo)
  window.advanceOrder = function (ordId) {
    let orders = JSON.parse(localStorage.getItem("zc_orders") || "[]");
    const idx = orders.findIndex((o) => o.id === ordId);
    if (idx === -1) return alert("Order not found");
    const order = orders[idx];
    const current = order.statusHistory[order.statusHistory.length - 1].status;
    const seq = [
      "Payment Confirmed",
      "Payment Pending (COD)",
      "Preparing",
      "Out for Delivery",
      "Near You",
      "Delivered",
    ];
    // choose next: if current is Payment Pending (COD) -> Preparing; if Payment Confirmed -> Preparing
    let next = null;
    if (current.includes("Payment")) next = "Preparing";
    else {
      const i = seq.indexOf(current);
      next = i >= 0 && i < seq.length - 1 ? seq[i + 1] : "Delivered";
    }
    order.statusHistory.push({ status: next, at: new Date().toISOString() });
    orders[idx] = order;
    localStorage.setItem("zc_orders", JSON.stringify(orders));
    renderOrdersList();
  };

  // initial render
  renderCart();
  renderOrdersList();

  // expose updateCartCount
  window.zc_updateCartCount = function () {
    const el = document.getElementById("cartCount");
    if (!el) return;
    const cart = loadCart();
    el.textContent = cart.reduce((s, i) => s + i.qty, 0);
  };
})();
