// ===============================
// 🔥 FIREBASE
// ===============================
import { db, auth } from "../js/firebase.js";

import {
  collection,
  onSnapshot,
  updateDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// ===============================
// 🔒 ADMIN EMAILS
// ===============================
const ALLOWED_ADMINS = [
  "admin143@gmail.com",
  "admin23@gmail.com",
  "admin@gmail.com"
];

// ===============================
// 🔒 AUTH GUARD
// ===============================
onAuthStateChanged(auth, (user) => {

  const isDashboard =
    window.location.pathname.includes("dashboard.html");

  if (!user && isDashboard) {
    window.location.href = "login.html";
    return;
  }

  if (user && !ALLOWED_ADMINS.includes(user.email)) {
    alert("Access denied.");
    signOut(auth);
    window.location.href = "login.html";
  }
});

// ===============================
// 🔐 LOGIN FUNCTION
// ===============================
const provider = new GoogleAuthProvider();

export async function adminLogin() {
  try {
    await signInWithPopup(auth, provider);
    window.location.href = "dashboard.html";
  } catch (err) {
    console.error(err);
    alert("Login failed.");
  }
}

// ===============================
// 🔓 LOGOUT
// ===============================
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "login.html";
  });
}

// ===============================
// 🧩 DASHBOARD STATE
// ===============================
const ordersDiv = document.getElementById("orders");
const toggleEl = document.getElementById("shopToggle");
const statusTextEl = document.getElementById("shopStatusText");
const alertBar = document.getElementById("alertBar");
const alertCount = document.getElementById("alertCount");

let CURRENT_FILTER = "ALL";
let ANALYTICS_FILTER = "ALL";
let ALL_ORDERS = [];
let unseenOrders = new Set();

// ===============================
// 🏪 SHOP TOGGLE
// ===============================
const shopRef = doc(db, "settings", "shop");

onSnapshot(shopRef, snap => {
  if (!snap.exists()) return;

  const isOpen = snap.data().isOpen;

  if (toggleEl) toggleEl.checked = isOpen;

  if (statusTextEl) {
    statusTextEl.innerText = isOpen ? "OPEN" : "CLOSED";
    statusTextEl.style.color = isOpen ? "#2ecc71" : "#e74c3c";
  }
});

if (toggleEl) {
  toggleEl.addEventListener("change", async () => {
    await updateDoc(shopRef, { isOpen: toggleEl.checked });
  });
}

// ===============================
// 🔄 LIVE ORDERS
// ===============================
if (ordersDiv) {

  onSnapshot(collection(db, "orders"), snapshot => {

    const newOrders = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    newOrders.forEach(o => {
      if (o.status === "PLACED") {
        unseenOrders.add(o.id);
      }
    });

    ALL_ORDERS = newOrders;

    renderFilteredOrders();
    updateAlertBar();
    renderAnalytics(ALL_ORDERS);
  });
}

// ===============================
// 🔔 ALERT BAR
// ===============================
function updateAlertBar() {
  if (!alertBar) return;

  const count = unseenOrders.size;
  alertBar.style.display = count > 0 ? "block" : "none";

  if (alertCount) alertCount.innerText = count;
}

window.markAllSeen = function () {
  unseenOrders.clear();
  updateAlertBar();
};

// ===============================
// 🔍 ORDER FILTER
// ===============================
window.setFilter = function (type) {
  CURRENT_FILTER = type;
  renderFilteredOrders();
};

function renderFilteredOrders() {

  let orders = [...ALL_ORDERS];

  if (CURRENT_FILTER === "ACTIVE") {
    orders = orders.filter(o =>
      o.status !== "COMPLETED" &&
      o.status !== "CANCELLED_OUT_OF_STOCK"
    );
  }

  if (CURRENT_FILTER === "COMPLETED") {
    orders = orders.filter(o =>
      o.status === "COMPLETED"
    );
  }

  // LIFO sorting
  orders.sort((a, b) =>
    (b.createdAt?.seconds || 0) -
    (a.createdAt?.seconds || 0)
  );

  renderOrders(orders);
}

// ===============================
// 🖥 RENDER ORDERS
// ===============================
function renderOrders(orders) {

  if (!ordersDiv) return;

  ordersDiv.innerHTML = "";

  orders.forEach(order => {

    const div = document.createElement("div");
    div.className = "order";

    const placedTime = order.createdAt?.toDate();
    const formattedTime = placedTime
      ? placedTime.toLocaleString()
      : "Loading...";

    div.innerHTML = `
      <h3>${order.orderId}</h3>
      <p><b>Status:</b> ${order.status}</p>
      <p><b>Employee:</b> ${order.employeeId}</p>
      <p><b>Total:</b> ₹${order.total}</p>
      <p><b>Placed At:</b> ${formattedTime}</p>

      <div class="order-actions">
        <button onclick="updateStatus('${order.id}','PREPARING')">Preparing</button>
        <button onclick="updateStatus('${order.id}','READY')">Ready</button>
        <button onclick="updateStatus('${order.id}','COMPLETED')">Complete</button>
        <button onclick="updateStatus('${order.id}','PLACED')">Revert</button>
        <button onclick="updateStatus('${order.id}','CANCELLED_OUT_OF_STOCK')">Cancel</button>
      </div>
    `;

    ordersDiv.appendChild(div);
  });
}

// ===============================
// 🔁 UPDATE STATUS
// ===============================
window.updateStatus = async (id, status) => {

  const orderRef = doc(db, "orders", id);

  if (status === "PREPARING") {
    await updateDoc(orderRef, {
      status,
      preparingAt: new Date()
    });
  }

  else if (status === "READY") {
    await updateDoc(orderRef, {
      status,
      readyAt: new Date()
    });
  }

  else if (status === "COMPLETED") {
    await updateDoc(orderRef, {
      status,
      completedAt: new Date()
    });
  }

  else {
    await updateDoc(orderRef, { status });
  }
};


// ===============================
// 📊 ANALYTICS FILTER
// ===============================
window.setAnalyticsFilter = function(type) {
  ANALYTICS_FILTER = type;
  renderAnalytics(ALL_ORDERS);
};

// ===============================
// 📊 ANALYTICS ENGINE
// ===============================
function renderAnalytics(orders) {

  const itemTable = document.getElementById("itemAnalytics");
  const empTable = document.getElementById("employeeAnalytics");
  const totalOrdersEl = document.getElementById("totalOrders");
  const totalRevenueEl = document.getElementById("totalRevenue");

  if (!itemTable || !empTable) return;

  const now = new Date();

  let filtered = orders.filter(o =>
    o.status === "COMPLETED"
  );

  filtered = filtered.filter(o => {

    if (!o.createdAt) return false;

    const date = o.createdAt.toDate();

    if (ANALYTICS_FILTER === "TODAY") {
      return date.toDateString() === now.toDateString();
    }

    if (ANALYTICS_FILTER === "WEEK") {
      const weekAgo = new Date();
      weekAgo.setDate(now.getDate() - 7);
      return date >= weekAgo;
    }

    if (ANALYTICS_FILTER === "MONTH") {
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }

    return true;
  });

  let totalRevenue = 0;

  filtered.forEach(o => {
    totalRevenue += o.total;
  });

  if (totalOrdersEl)
    totalOrdersEl.innerText = filtered.length;

  if (totalRevenueEl)
    totalRevenueEl.innerText = totalRevenue;

  const itemMap = {};
  const empMap = {};

  filtered.forEach(o => {

    o.items?.forEach(i => {
      itemMap[i.name] =
        (itemMap[i.name] || 0) + i.quantity;
    });

    if (!empMap[o.employeeId]) {
      empMap[o.employeeId] =
        { count: 0, total: 0 };
    }

    empMap[o.employeeId].count += 1;
    empMap[o.employeeId].total += o.total;
  });

  itemTable.innerHTML = "";
  Object.entries(itemMap).forEach(([name, qty]) => {
    itemTable.innerHTML += `
      <tr>
        <td>${name}</td>
        <td>${qty}</td>
      </tr>`;
  });

  empTable.innerHTML = "";
  Object.entries(empMap).forEach(([emp, data]) => {
    empTable.innerHTML += `
      <tr>
        <td>${emp}</td>
        <td>${data.count}</td>
        <td>₹${data.total}</td>
      </tr>`;
  });
}
