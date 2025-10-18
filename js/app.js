// app.js - include navbar, login redirect, cart button hook

// include navbar fragment
async function includeNavbar() {
  const el = document.getElementById("navbar-include");
  if (!el) return;
  const resp = await fetch("navbar.html");
  el.innerHTML = await resp.text();
  document
    .getElementById("cartBtn")
    .addEventListener("click", () => (location.href = "cart.html"));
  // user email
  const user = localStorage.getItem("userEmail");
  const ue = document.getElementById("userEmail");
  if (ue) ue.textContent = user ? user : "Guest";
  updateCartCount();
}
includeNavbar();

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const cnt = cart.reduce((s, i) => s + i.qty, 0);
  const el = document.getElementById("cartCount");
  if (el) el.textContent = cnt;
}

// login form
if (document.getElementById("loginForm")) {
  document.getElementById("loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    localStorage.setItem("userEmail", document.getElementById("email").value);
    location.href = "home.html";
  });
  document.getElementById("guestBtn").addEventListener("click", () => {
    localStorage.setItem("userEmail", "Guest");
    location.href = "home.html";
  });
}
