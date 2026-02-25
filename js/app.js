// ===============================
// 🔥 FIREBASE
// ===============================
import { db } from "./firebase.js";
import { doc, onSnapshot } from
  "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ===============================
// 🏪 SHOP STATUS
// ===============================
let SHOP_OPEN = false;

onSnapshot(doc(db, "settings", "shop"), (snap) => {
  if (!snap.exists()) return;

  SHOP_OPEN = snap.data().isOpen;

  const statusEl = document.getElementById("shopStatusText");
  if (statusEl) {
    statusEl.innerText = SHOP_OPEN ? "OPEN" : "CLOSED";
  }

  document.querySelectorAll(".qty-btn").forEach(btn => {
    btn.disabled = !SHOP_OPEN;
  });
});

// ===============================
// 🛒 CART STATE
// ===============================
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ===============================
// 🔔 TOAST
// ===============================
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.innerText = message;
  toast.classList.add("show");

  setTimeout(() => toast.classList.remove("show"), 2000);
}

// ===============================
// 🔢 CART HELPERS
// ===============================
function getCartQty(id) {
  const item = cart.find(i => i.id === id);
  return item ? item.quantity : 0;
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const total = cart.reduce((sum, i) => sum + i.quantity, 0);
  const el = document.getElementById("cartCount");
  if (el) el.innerText = total;
}

// ===============================
// ➕ ADD / ➖ REMOVE
// ===============================
function addToCart(id, name, price) {

  if (!SHOP_OPEN) {
    showToast("Shop is closed");
    return;
  }

  const existing = cart.find(i => i.id === id);

  if (existing) existing.quantity += 1;
  else cart.push({ id, name, price, quantity: 1 });

  saveCart();
  showToast(`${name} added`);
  refreshQuantities();
}

function decreaseFromCart(id) {
  const index = cart.findIndex(i => i.id === id);
  if (index === -1) return;

  cart[index].quantity -= 1;
  if (cart[index].quantity <= 0) cart.splice(index, 1);

  saveCart();
  refreshQuantities();
}

// ===============================
// 🟢 VEG SYMBOL
// ===============================
function getFoodSymbol(type = "veg") {
  return `
    <span class="food-symbol ${type}">
      <span class="dot"></span>
    </span>
  `;
}

// ===============================
// 🔢 QTY CONTROLS
// ===============================
function createQtyControls(id, name, price) {

  const wrapper = document.createElement("div");
  wrapper.className = "qty-controls";
  wrapper.setAttribute("data-id", id);

  const qty = getCartQty(id);

  wrapper.innerHTML = `
    <button class="qty-btn minus">−</button>
    <span class="qty-value">${qty}</span>
    <button class="qty-btn plus">+</button>
  `;

  wrapper.querySelector(".plus").addEventListener("click", () =>
    addToCart(id, name, price)
  );

  wrapper.querySelector(".minus").addEventListener("click", () =>
    decreaseFromCart(id)
  );

  return wrapper;
}

function refreshQuantities() {
  document.querySelectorAll(".qty-controls").forEach(control => {
    const id = control.getAttribute("data-id");
    control.querySelector(".qty-value").innerText = getCartQty(id);
  });
}

// ===============================
// ⭐ KICKSHAWS SPECIAL
// ===============================
function renderKickshawsSpecial(menuDiv) {

  const section = document.createElement("section");
  section.className = "kickshaws-special";
  section.innerHTML = `<h2>⭐ Kickshaws Special</h2>`;

  // Ribbon
  const ribbon = document.createElement("div");
  ribbon.className = "special-ribbon";
  ribbon.innerText = "SPECIAL";
  section.appendChild(ribbon);

  const items = [
    { id:"fruit_cream", name:"Fruit Cream", price:35, desc:"Fresh seasonal fruits with sweet cream" },
    { id:"veg_coleslaw", name:"Veg Sandwich (Coleslaw)", price:35, desc:"4 pieces" },
    { id:"veg_grill", name:"Veg Sandwich (Grilled)", price:40, desc:"4 pieces" },
    { id:"veg_spud", name:"Spud Sandwich (Grilled)", price:40, desc:"4 pieces" }
  ];

  items.forEach(item => {

    const card = document.createElement("div");
    card.className = "item";

    card.innerHTML = `
      ${getFoodSymbol("veg")}
      <h3>${item.name}</h3>
      <p>${item.desc}</p>
      <p>₹${item.price}</p>
    `;

    card.appendChild(createQtyControls(item.id, item.name, item.price));

    section.appendChild(card);
  });

  menuDiv.appendChild(section);
}

// ===============================
// 📦 LOAD MENU
// ===============================
fetch("data/menu.json")
  .then(res => res.json())
  .then(data => renderMenu(data.categories));

function renderMenu(categories) {

  const menuDiv = document.getElementById("menu");
  if (!menuDiv) return;

  renderKickshawsSpecial(menuDiv);

  categories.forEach(category => {

    const section = document.createElement("section");
    section.innerHTML = `<h2>${category.name}</h2>`;

    category.items.forEach(item => {

      const card = document.createElement("div");
      card.className = "item";

      card.innerHTML = `
        ${getFoodSymbol(item.type)}
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <p>₹${item.price}</p>
      `;

      card.appendChild(createQtyControls(item.id, item.name, item.price));

      section.appendChild(card);
    });

    menuDiv.appendChild(section);
  });
}

// ===============================
// 🚀 INIT
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
});
