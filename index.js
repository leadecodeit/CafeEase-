

// PALITAN MO ANG ADMIN ACCOUNT DITO
const ADMIN_USERNAME = "cafeeaseadmin";
const ADMIN_PASSWORD = "coffee2026";

let currentRole = null;
let currentUser = null;

// =====================================
// LOGIN PAGE NAVIGATION
// =====================================

function showUserLogin() {
  document.getElementById("userLogin").style.display = "block";
  document.getElementById("adminLogin").style.display = "none";
  document.getElementById("register").style.display = "none";
}

function showAdminLogin() {
  document.getElementById("userLogin").style.display = "none";
  document.getElementById("adminLogin").style.display = "block";
  document.getElementById("register").style.display = "none";
}

function showRegister() {
  document.getElementById("userLogin").style.display = "none";
  document.getElementById("adminLogin").style.display = "none";
  document.getElementById("register").style.display = "block";
}

// =====================================
// USER REGISTRATION USING GMAIL
// =====================================

function registerUser() {
  const name = document.getElementById("newName").value.trim();
  const email = document.getElementById("newEmail").value.trim().toLowerCase();
  const password = document.getElementById("newPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  const message = document.getElementById("registerMessage");

  message.style.color = "red";
  message.innerText = "";

  if (!name || !email || !password || !confirmPassword) {
    message.innerText = "Please complete all fields!";
    return;
  }

  // Check Gmail format
  if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email)) {
    message.innerText = "Please enter a valid Gmail address!";
    return;
  }

  if (password.length < 6) {
    message.innerText = "Password must be at least 6 characters!";
    return;
  }

  if (password !== confirmPassword) {
    message.innerText = "Passwords do not match!";
    return;
  }

  let users = JSON.parse(localStorage.getItem("cafeease_users")) || [];

  if (users.some(user => user.email === email)) {
    message.innerText = "Gmail is already registered!";
    return;
  }

  users.push({
    name: name,
    email: email,
    password: password
  });

  localStorage.setItem("cafeease_users", JSON.stringify(users));

  message.style.color = "green";
  message.innerText = "Registration successful! Please login.";

  document.getElementById("newName").value = "";
  document.getElementById("newEmail").value = "";
  document.getElementById("newPassword").value = "";
  document.getElementById("confirmPassword").value = "";

  setTimeout(() => {
    document.getElementById("username").value = email;
    showUserLogin();
  }, 1000);
}

// =====================================
// USER LOGIN USING GMAIL
// =====================================

function userLogin() {
  const email = document.getElementById("username").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const message = document.getElementById("loginMessage");

  let users = JSON.parse(localStorage.getItem("cafeease_users")) || [];

  let account = users.find(user =>
    user.email === email && user.password === password
  );

  if (!account) {
    message.style.color = "red";
    message.innerText = "Incorrect Gmail or password!";
    return;
  }

  currentRole = "user";
  currentUser = account;

  openSystem();

  alert("Welcome to CafeEase, " + account.name + "!");
}

// =====================================
// ADMIN LOGIN
// =====================================

function adminLogin() {
  const username = document.getElementById("adminUser").value.trim();
  const password = document.getElementById("adminPass").value;
  const message = document.getElementById("adminMessage");

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    currentRole = "admin";
    currentUser = { name: "Admin" };

    openSystem();

    alert("Welcome Admin!");
  } else {
    message.style.color = "red";
    message.innerText = "Incorrect Admin username or password!";
  }
}

// =====================================
// OPEN SYSTEM AFTER LOGIN
// =====================================

function openSystem() {
  document.getElementById("loginPage").style.display = "none";
  document.body.classList.add("logged-in");

  document.getElementById("logoutButton").style.display = "inline-block";

  updateNavigation();
  showSection("home");
}

// =====================================
// NAVIGATION ACCESS
// =====================================

function updateNavigation() {
  document.getElementById("homeNav").style.display = "inline-block";
  document.getElementById("aboutNav").style.display = "inline-block";

  if (currentRole === "user") {
    document.getElementById("menuNav").style.display = "inline-block";
    document.getElementById("recordsNav").style.display = "none";
    document.getElementById("startOrderButton").style.display = "inline-block";
  }

  if (currentRole === "admin") {
    document.getElementById("menuNav").style.display = "none";
    document.getElementById("recordsNav").style.display = "inline-block";
    document.getElementById("startOrderButton").style.display = "none";
  }
}

// =====================================
// LOGOUT
// =====================================

function logout() {
  if (!confirm("Are you sure you want to logout?")) return;

  currentRole = null;
  currentUser = null;
  cart = [];

  document.getElementById("loginPage").style.display = "block";
  document.body.classList.remove("logged-in");

  document.getElementById("logoutButton").style.display = "none";

  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  document.getElementById("adminUser").value = "";
  document.getElementById("adminPass").value = "";

  document.getElementById("loginMessage").innerText = "";
  document.getElementById("adminMessage").innerText = "";

  document.querySelectorAll(".section").forEach(section => {
    section.classList.remove("active");
  });

  showUserLogin();
  renderCart();

  alert("You have successfully logged out!");
}

// =====================================
// COFFEE MENU
// =====================================

let coffees = [
  {
    id: 1,
    name: "Americano",
    price: 120,
    img: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=200"
  },
  {
    id: 2,
    name: "Latte",
    price: 150,
    img: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=200"
  },
  {
    id: 3,
    name: "Cappuccino",
    price: 160,
    img: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=200"
  },
  {
    id: 4,
    name: "Mocha",
    price: 170,
    img: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6a?w=200"
  }
];

let cart = [];
let orders = JSON.parse(localStorage.getItem("cafeease_orders")) || [];

// =====================================
// SHOW SECTIONS
// =====================================

function showSection(id) {
  if (!currentRole) {
    alert("Please login first!");
    return;
  }

  if (currentRole === "user" && id === "records") {
    alert("Only Admin can access Records!");
    return;
  }

  if (currentRole === "admin" &&
      ["menu", "confirmation"].includes(id)) {
    alert("This section is for customers only!");
    return;
  }

  document.querySelectorAll(".section").forEach(section => {
    section.classList.remove("active");
  });

  const section = document.getElementById(id);

  if (!section) return;

  section.classList.add("active");

  if (id === "records") renderRecords();

  if (id === "home") {
    document.getElementById("totalOrdersCount").innerText = orders.length;
  }
}

// =====================================
// LOAD MENU
// =====================================

function loadMenu() {
  const grid = document.getElementById("menuGrid");

  grid.innerHTML = coffees.map(coffee => `
    <div class="card" onclick="addToCart(${coffee.id})">
      <img src="${coffee.img}" alt="${coffee.name}">
      <h3>${coffee.name}</h3>
      <p>₱${coffee.price}</p>
      <small>Click to add</small>
    </div>
  `).join("");
}

// =====================================
// ADD TO CART
// =====================================

function addToCart(id) {
  if (currentRole !== "user") {
    alert("Please login as a customer!");
    return;
  }

  const coffee = coffees.find(item => item.id === id);
  const item = cart.find(item => item.id === id);

  if (item) {
    item.qty++;
  } else {
    cart.push({ ...coffee, qty: 1 });
  }

  renderCart();
}

// =====================================
// RENDER CART
// =====================================

function renderCart() {
  const list = document.getElementById("cartList");

  if (cart.length === 0) {
    list.innerHTML = '<li style="color:gray;">No items yet</li>';
  } else {
    list.innerHTML = cart.map(item => `
      <li>
        ${item.name} x${item.qty}
        <span style="float:right;">₱${item.price * item.qty}</span>
        <button type="button" onclick="updateQty(${item.id},-1)">-</button>
        <button type="button" onclick="updateQty(${item.id},1)">+</button>
      </li>
    `).join("");
  }

  const total = cart.reduce((sum, item) =>
    sum + item.price * item.qty, 0
  );

  document.getElementById("formTotal").innerText = "Total: ₱" + total;
}

// =====================================
// UPDATE QUANTITY
// =====================================

function updateQty(id, change) {
  if (currentRole !== "user") return;

  const item = cart.find(item => item.id === id);
  if (!item) return;

  item.qty += change;

  if (item.qty <= 0) {
    cart = cart.filter(item => item.id !== id);
  }

  renderCart();
}

function clearCart() {
  if (currentRole !== "user") return;

  cart = [];
  renderCart();
}

// =====================================
// PLACE ORDER
// =====================================

function placeOrder(e) {
  e.preventDefault();

  if (currentRole !== "user") {
    alert("Please login as a customer!");
    return;
  }

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const name = document.getElementById("custName").value.trim();

  if (name.length < 3) {
    document.getElementById("nameError").innerText =
      "Name must be at least 3 letters.";
    return;
  }

  document.getElementById("nameError").innerText = "";

  const total = cart.reduce((sum, item) =>
    sum + item.price * item.qty, 0
  );

  const ref = "CF-" + Date.now().toString().slice(-6);

  const order = {
    ref,
    customer: name,
    email: currentUser.email,
    items: [...cart],
    total,
    payment: document.getElementById("payment").value,
    status: "Pending",
    date: new Date().toLocaleString()
  };

  orders.push(order);

  localStorage.setItem("cafeease_orders", JSON.stringify(orders));

  document.getElementById("confirmDetails").innerHTML = `
    <p><b>Reference:</b> ${ref}</p>
    <p><b>Customer:</b> ${name}</p>
    <p><b>Gmail:</b> ${currentUser.email}</p>
    <p><b>Items:</b> ${cart.map(item =>
      item.name + " x" + item.qty).join(", ")}</p>
    <p><b>Total:</b> ₱${total}</p>
    <p><b>Payment:</b> ${order.payment}</p>
    <p><b>Status:</b> Pending</p>
    <p style="color:gray;">Simulated payment only.</p>
  `;

  cart = [];
  renderCart();
  document.getElementById("orderForm").reset();

  showSection("confirmation");
}

// =====================================
// ADMIN RECORDS
// =====================================

function renderRecords() {
  if (currentRole !== "admin") return;

  const list = document.getElementById("recordsList");

  if (orders.length === 0) {
    list.innerHTML = "<p>No records found.</p>";
    return;
  }

  list.innerHTML = orders.map(order => `
    <div class="record">
      <div>
        <b>${order.ref}</b> - ${order.customer}<br>
        ${order.email || ""}<br>
        ${order.items.map(item =>
          item.name + " x" + item.qty).join(", ")}<br>
        ₱${order.total} | ${order.payment} | ${order.status}<br>
        <small>${order.date}</small>
      </div>
      <div>
        <button onclick="updateStatus('${order.ref}')">
          Update Status
        </button>
        <button onclick="deleteRecord('${order.ref}')">
          Delete
        </button>
      </div>
    </div>
  `).join("");
}

// =====================================
// SEARCH RECORDS
// =====================================

function searchRecords() {
  if (currentRole !== "admin") return;

  const q = document.getElementById("searchBox").value.toLowerCase();
  const filter = document.getElementById("filterStatus").value;

  const filtered = orders.filter(order => {
    const matchSearch =
      order.customer.toLowerCase().includes(q) ||
      order.ref.toLowerCase().includes(q) ||
      (order.email || "").toLowerCase().includes(q);

    const matchStatus = filter ? order.status === filter : true;

    return matchSearch && matchStatus;
  });

  const list = document.getElementById("recordsList");

  if (filtered.length === 0) {
    list.innerHTML = "<p>No matching records found.</p>";
    return;
  }

  list.innerHTML = filtered.map(order => `
    <div class="record">
      <div>
        <b>${order.ref}</b> - ${order.customer}<br>
        ${order.email || ""}<br>
        ₱${order.total} | ${order.status}
      </div>
      <div>
        <button onclick="updateStatus('${order.ref}')">Update Status</button>
        <button onclick="deleteRecord('${order.ref}')">Delete</button>
      </div>
    </div>
  `).join("");
}

// =====================================
// UPDATE STATUS
// =====================================

function updateStatus(ref) {
  if (currentRole !== "admin") return;

  const order = orders.find(item => item.ref === ref);
  if (!order) return;

  order.status = order.status === "Pending" ? "Completed" : "Pending";

  localStorage.setItem("cafeease_orders", JSON.stringify(orders));

  renderRecords();
  alert("Status updated to " + order.status);
}

// =====================================
// DELETE RECORD
// =====================================

function deleteRecord(ref) {
  if (currentRole !== "admin") return;

  if (!confirm("Are you sure you want to delete this record?")) return;

  orders = orders.filter(order => order.ref !== ref);

  localStorage.setItem("cafeease_orders", JSON.stringify(orders));

  renderRecords();
  alert("Record deleted!");
}

// =====================================
// INITIALIZE
// =====================================

document.addEventListener("DOMContentLoaded", function() {
  loadMenu();
  renderCart();

  document.getElementById("loginPage").style.display = "block";

  document.querySelectorAll(".section").forEach(section => {
    section.classList.remove("active");
  });

  showUserLogin();

  document.getElementById("totalOrdersCount").innerText = orders.length;
});
