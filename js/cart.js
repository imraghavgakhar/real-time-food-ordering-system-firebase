// ===============================
// 🔥 FIREBASE
// ===============================
import { db } from "./firebase.js";
import {
  collection,
  setDoc,
  doc,
  serverTimestamp,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ===============================
// 🛒 CART STATE
// ===============================
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let SHOP_OPEN = false;

// ===============================
// 🏪 SHOP STATUS (REAL-TIME)
// ===============================
const shopRef = doc(db, "settings", "shop");

onSnapshot(shopRef, (snap) => {
  if (!snap.exists()) return;

  SHOP_OPEN = snap.data().isOpen;
  updateOrderButtonState();
});

// ===============================
// 🧩 DOM
// ===============================
const cartItemsDiv = document.getElementById("cartItems");
const grandTotalEl = document.getElementById("grandTotal");
const clearCartBtn = document.getElementById("clearCartBtn");
const placeOrderBtn = document.getElementById("placeOrderBtn");
const employeeInput = document.getElementById("employeeId");

// ===============================
// 🧮 TOTAL
// ===============================
function getTotal() {
  return cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
}

// ===============================
// 💾 SAVE CART
// ===============================
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// ===============================
// 🟢 ENABLE / DISABLE ORDER BTN
// ===============================
function updateOrderButtonState() {
  if (!placeOrderBtn) return;

  if (!SHOP_OPEN) {
    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = "Shop Closed";
    placeOrderBtn.style.opacity = "0.6";
  } else {
    placeOrderBtn.disabled = false;
    placeOrderBtn.textContent = "Send Order via WhatsApp";
    placeOrderBtn.style.opacity = "1";
  }
}

// ===============================
// 🧾 RENDER CART
// ===============================
function renderCart() {

  if (!cartItemsDiv || !grandTotalEl) return;

  cartItemsDiv.innerHTML = "";

  if (cart.length === 0) {
    cartItemsDiv.innerHTML =
      `<p style="opacity:.6;text-align:center;">Your cart is empty</p>`;
    grandTotalEl.textContent = "₹0";
    return;
  }

  cart.forEach((item, index) => {

    const row = document.createElement("div");
    row.className = "cart-row";

    row.innerHTML = `
      <div style="margin-bottom:8px;">
        <strong>${item.name}</strong>
      </div>

      <div style="display:flex;align-items:center;gap:10px;">
        <button class="qty-btn" data-index="${index}" data-action="minus">−</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" data-index="${index}" data-action="plus">+</button>
        <span style="margin-left:auto;font-weight:600;">
          ₹${item.price * item.quantity}
        </span>
      </div>
      <hr style="margin:15px 0;">
    `;

    cartItemsDiv.appendChild(row);
  });

  grandTotalEl.textContent = "₹" + getTotal();
}

// ===============================
// ➕➖ QUANTITY HANDLER
// ===============================
if (cartItemsDiv) {
  cartItemsDiv.addEventListener("click", (e) => {

    if (!e.target.classList.contains("qty-btn")) return;

    const index = parseInt(e.target.dataset.index);
    const action = e.target.dataset.action;

    if (isNaN(index) || !cart[index]) return;

    if (action === "plus") {
      cart[index].quantity += 1;
    }

    if (action === "minus") {
      cart[index].quantity -= 1;

      if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
      }
    }

    saveCart();
    renderCart();
  });
}

// ===============================
// 🗑 CLEAR CART
// ===============================
if (clearCartBtn) {
  clearCartBtn.addEventListener("click", () => {

    if (!cart.length) return;

    if (!confirm("Clear entire cart?")) return;

    cart = [];
    localStorage.removeItem("cart");
    renderCart();
  });
}

// ===============================
// 📦 PLACE ORDER
// ===============================
if (placeOrderBtn) {
  placeOrderBtn.addEventListener("click", async () => {
    try {

      if (!SHOP_OPEN) {
        alert("Shop is CLOSED. Orders not accepted.");
        return;
      }

      if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
      }

      const empId = employeeInput.value.trim().toUpperCase();

      if (!empId) {
        alert("Please enter Employee ID.");
        employeeInput.focus();
        return;
      }

      placeOrderBtn.disabled = true;
      placeOrderBtn.textContent = "Processing...";

      const orderId = "FD-" + Date.now();
      const total = getTotal();

      // 🔥 Save without ETA
      await setDoc(doc(collection(db, "orders"), orderId), {
        orderId,
        employeeId: empId,
        items: cart,
        total,
        status: "PLACED",
        createdAt: serverTimestamp(),
        preparingAt: null,
        readyAt: null,
        completedAt: null
      });

      // 📱 WhatsApp message (NO ETA)
      let message = `🧾 *Food District Order*\n\n`;
      message += `🆔 *Order ID:* ${orderId}\n\n`;

      cart.forEach(item => {
        message += `• ${item.name} × ${item.quantity} = ₹${item.price * item.quantity}\n`;
      });

      message += `\n💰 *Total:* ₹${total}`;
      message += `\n👤 *Employee ID:* ${empId}`;
      message += `\n\nThank you for your order ❤️`;

      const whatsappURL =
        `https://wa.me/YOUR_UPDATED_CHEF_NUMBER?text=${encodeURIComponent(message)}`;

      window.open(whatsappURL, "_blank");

      localStorage.removeItem("cart");
      cart = [];

      setTimeout(() => {
        window.location.href =
          `success.html?orderId=${orderId}`;
      }, 500);

    } catch (err) {
      console.error(err);
      alert("Something went wrong.");
      placeOrderBtn.disabled = false;
      placeOrderBtn.textContent = "Send Order via WhatsApp";
    }
  });
}


// ===============================
// 🚀 INIT
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  renderCart();
  updateOrderButtonState();
});
