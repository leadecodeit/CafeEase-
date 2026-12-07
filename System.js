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
  document.getElementById("register").style.display = "block";
}

function registerUser() {
  let username = document.getElementById("newUsername").value;
  let password = document.getElementById("newPassword").value;

  if (!username || !password) {
    alert("Please complete all fields!");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];

  if (users.some(u => u.username === username)) {
    alert("Username already exists!");
    return;
  }

  users.push({ username, password });
  localStorage.setItem("users", JSON.stringify(users));

  alert("Registration successful!");
  showUserLogin();
}

function userLogin() {
  let username = document.getElementById("username").value;
  let password = document.getElementById("password").value;

  let users = JSON.parse(localStorage.getItem("users")) || [];

  let account = users.find(u =>
    u.username === username && u.password === password
  );

  if (account) {
    document.getElementById("loginPage").style.display = "none";
    document.body.classList.add("logged-in");
    alert("Welcome, " + username + "!");
    showSection("home");
  } else {
    document.getElementById("loginMessage").innerText =
      "Invalid username or password!";
  }
}

function adminLogin() {
  let username = document.getElementById("adminUser").value;
  let password = document.getElementById("adminPass").value;

  if (username === "admin" && password === "admin123") {
    document.getElementById("loginPage").style.display = "none";
    document.body.classList.add("logged-in");
    alert("Welcome Admin!");
    showSection("home");
  } else {
    document.getElementById("adminMessage").innerText =
      "Invalid Admin Account!";
  }
}



let coffees = [
  {id:1, name:"Americano", price:120, img:"https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=200"},
  {id:2, name:"Latte", price:150, img:"https://images.unsplash.com/photo-1541167760496-1628856ab772?w=200"},
  {id:3, name:"Cappuccino", price:160, img:"https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=200"},
  {id:4, name:"Mocha", price:170, img:"https://sl.bing.net/ke7TwxdXxOS"},
];
let cart = [];
let orders = JSON.parse(localStorage.getItem("cafeease_orders")) || [];

function showSection(id){
  document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if(id==='records') renderRecords();
  if(id==='home') document.getElementById('totalOrdersCount').innerText = orders.length;
}
function loadMenu(){
  let grid=document.getElementById('menuGrid');
  grid.innerHTML = coffees.map(c=>`
    <div class="card" onclick="addToCart(${c.id})">
      <img src="${c.img}">
      <h3>${c.name}</h3><p>P${c.price}</p>
      <small>Click to add</small>
    </div>`).join('');
}
function addToCart(id){
  let coffee=coffees.find(c=>c.id===id);
  let item=cart.find(c=>c.id===id);
  if(item) item.qty++;
  else cart.push({...coffee, qty:1});
  renderCart();
}
function renderCart(){
  let list=document.getElementById('cartList');
  if(cart.length===0){ list.innerHTML='<li style="color:gray;">No items yet</li>'; }
  else{
    list.innerHTML=cart.map(c=>`<li>${c.name} x${c.qty} <span style="float:right;">P${c.price*c.qty}</span>
      <button onclick="updateQty(${c.id},-1)">-</button>
      <button onclick="updateQty(${c.id},1)">+</button></li>`).join('');
  }
  let total=cart.reduce((s,c)=>s+(c.price*c.qty),0);
  document.getElementById('formTotal').innerText='Total: P'+total;
}
function updateQty(id,change){
  let item=cart.find(c=>c.id===id);
  if(!item) return;
  item.qty+=change;
  if(item.qty<=0) cart=cart.filter(c=>c.id!==id);
  renderCart();
}
function clearCart(){ cart=[]; renderCart(); }

function placeOrder(e){
  e.preventDefault();
  // VALIDATION + BUSINESS RULES
  if(cart.length===0){ alert("Error: Empty order not allowed!"); return; }
  let name=document.getElementById('custName').value.trim();
  if(name.length<3){ document.getElementById('nameError').innerText="Name must be at least 3 letters"; return; }
  document.getElementById('nameError').innerText="";

  let total=cart.reduce((s,c)=>s+(c.price*c.qty),0);
  if(total<=0){ alert("Invalid total!"); return; }

  let ref="CF-"+Date.now().toString().slice(-6);
  let order={ref, customer:name, items:[...cart], total, payment:document.getElementById('payment').value, status:"Pending", date:new Date().toLocaleString()};
  orders.push(order);
  localStorage.setItem("cafeease_orders", JSON.stringify(orders));

  // Confirmation
  document.getElementById('confirmDetails').innerHTML=`
    <p><b>Ref:</b> ${ref}</p>
    <p><b>Customer:</b> ${name}</p>
    <p><b>Items:</b> ${cart.map(c=>c.name+' x'+c.qty).join(', ')}</p>
    <p><b>Total:</b> P${total}</p>
    <p><b>Status:</b> Pending</p>
    <p style="color:gray;">(Simulated payment - no real transaction)</p>`;
  clearCart();
  document.getElementById('orderForm').reset();
  showSection('confirmation');
}

function renderRecords(){
  let list=document.getElementById('recordsList');
  let data=orders;
  // Search handled separately
  if(data.length===0){ list.innerHTML="<p>No records found.</p>"; return; }
  list.innerHTML=data.map(o=>`
    <div class="record">
      <div>
        <b>${o.ref}</b> - ${o.customer}<br>
        ${o.items.map(i=>i.name+' x'+i.qty).join(', ')}<br>
        P${o.total} | ${o.payment} | ${o.status}<br><small>${o.date}</small>
      </div>
      <div>
        <button onclick="updateStatus('${o.ref}')">Update Status</button>
        <button onclick="deleteRecord('${o.ref}')">Cancel/Delete</button>
      </div>
    </div>`).join('');
}
function searchRecords(){
  let q=document.getElementById('searchBox').value.toLowerCase();
  let f=document.getElementById('filterStatus').value;
  let filtered=orders.filter(o=>{
    let matchSearch=o.customer.toLowerCase().includes(q) || o.ref.toLowerCase().includes(q);
    let matchStatus=f?o.status===f:true;
    return matchSearch && matchStatus;
  });
  let list=document.getElementById('recordsList');
  if(filtered.length===0){ list.innerHTML="<p>No matching results.</p>"; return; }
  list.innerHTML=filtered.map(o=>`
    <div class="record">
      <div><b>${o.ref}</b> - ${o.customer}<br>P${o.total} | ${o.status}</div>
      <div>
        <button onclick="updateStatus('${o.ref}')">Update Status</button>
        <button onclick="deleteRecord('${o.ref}')">Cancel/Delete</button>
      </div>
    </div>`).join('');
}
function updateStatus(ref){
  let order=orders.find(o=>o.ref===ref);
  if(!order) return;
  let newStatus=order.status==="Pending"?"Completed":"Pending";
  order.status=newStatus;
  localStorage.setItem("cafeease_orders", JSON.stringify(orders));
  renderRecords();
  alert("Status updated to "+newStatus);
}
function deleteRecord(ref){
  if(!confirm("Are you sure to cancel/delete this record?")) return;
  orders=orders.filter(o=>o.ref!==ref);
  localStorage.setItem("cafeease_orders", JSON.stringify(orders));
  renderRecords();
  alert("Record deleted.");
}
loadMenu();
showSection('home');
document.getElementById('totalOrdersCount').innerText = orders.length;



https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6a?w=200