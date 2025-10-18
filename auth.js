// auth.js
(function () {
  // Save user on signup
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const phone = document.getElementById("phone").value.trim();
      const pass = document.getElementById("pass").value;
      if (!name || !email || !pass) return alert("Fill all fields");
      let users = JSON.parse(localStorage.getItem("zc_users") || "[]");
      if (users.some((u) => u.email === email))
        return alert("Email already registered");
      users.push({ name, email, phone, pass });
      localStorage.setItem("zc_users", JSON.stringify(users));
      alert("Account created! Please login.");
      window.location = "index.html";
    });
  }

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document
        .getElementById("loginEmail")
        .value.trim()
        .toLowerCase();
      const pass = document.getElementById("loginPass").value;
      let users = JSON.parse(localStorage.getItem("zc_users") || "[]");
      const user = users.find((u) => u.email === email && u.pass === pass);
      if (!user) return alert("Invalid login");
      localStorage.setItem("zc_currentUser", JSON.stringify(user));
      window.location = "home.html";
    });
  }
})();
