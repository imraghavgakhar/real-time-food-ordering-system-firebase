// ===============================
// 🔥 FIREBASE
// ===============================
import { db } from "./firebase.js";
import {
  collection,
  query,
  orderBy,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ===============================
// ⏱️ CONFIG
// ===============================
const PREP_TIME_PER_ITEM = 15;

const ACTIVE_STATUSES = [
  "PLACED",
  "ACCEPTED",
  "PAYMENT_RECEIVED",
  "PREPARING",
  "READY"
];

let unsubscribe = null;

// ===============================
// 🔍 SEARCH ORDER
// ===============================
window.searchOrder = function () {

  const empIdInput = document.getElementById("empIdInput");
  const resultDiv = document.getElementById("result");

  const empId = empIdInput.value.trim().toUpperCase();

  if (!empId) {
    alert("Please enter Employee ID");
    return;
  }

  resultDiv.innerHTML = "Searching...";

  // 🔁 Remove previous listener
  if (unsubscribe) unsubscribe();

  const q = query(
    collection(db, "orders"),
    orderBy("createdAt", "desc")
  );

  unsubscribe = onSnapshot(q, (snapshot) => {

    const allOrders = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    const myOrders = allOrders.filter(
      o => o.employeeId?.toUpperCase() === empId
    );

    if (myOrders.length === 0) {
      resultDiv.innerHTML = "No orders found.";
      return;
    }

    resultDiv.innerHTML = "";

    myOrders.forEach(myOrder => {

      const div = document.createElement("div");
      div.className = "order";

      const myTime = myOrder.createdAt?.toMillis?.() || 0;

      // ✅ FORMAT DATE SAFELY
      let formatted = "N/A";
      if (myOrder.createdAt?.toDate) {
        formatted = myOrder.createdAt
          .toDate()
          .toLocaleString();
      }

      // ❌ CANCELLED
      if (myOrder.status === "CANCELLED_OUT_OF_STOCK") {
        div.innerHTML = `
          <p><b>Placed On:</b> ${formatted}</p>
          <p><b>Order ID:</b> ${myOrder.orderId}</p>
          <p style="color:#e74c3c;font-weight:bold;">
            ❌ Order Cancelled
          </p>
          <p>Reason: Item(s) went out of stock.</p>
        `;
        resultDiv.appendChild(div);
        return;
      }

      // ✅ COMPLETED
      if (myOrder.status === "COMPLETED") {
        div.innerHTML = `
          <p><b>Placed On:</b> ${formatted}</p>
          <p><b>Order ID:</b> ${myOrder.orderId}</p>
          <p style="color:#2ecc71;font-weight:bold;">
            ✅ Order Completed
          </p>
        `;
        resultDiv.appendChild(div);
        return;
      }

      // ===============================
      // 🧮 QUEUE-BASED ETA CALCULATION
      // ===============================

      const ordersAhead = allOrders.filter(o => {
        const orderTime = o.createdAt?.toMillis?.() || 0;

        return (
          ACTIVE_STATUSES.includes(o.status) &&
          orderTime < myTime
        );
      });

      let unitsAhead = 0;

      ordersAhead.forEach(o => {
        o.items?.forEach(i => {
          unitsAhead += i.quantity || 0;
        });
      });

      let myUnits = 0;
      myOrder.items?.forEach(i => {
        myUnits += i.quantity || 0;
      });

      const totalUnitsWaiting = unitsAhead + myUnits;

      let remainingEta =
        Math.ceil((totalUnitsWaiting * PREP_TIME_PER_ITEM) / 5) * 5;

      if (remainingEta < PREP_TIME_PER_ITEM) {
        remainingEta = PREP_TIME_PER_ITEM;
      }

      // ===============================
      // 📦 ACTIVE ORDER UI
      // ===============================

      div.innerHTML = `
        <p><b>Placed On:</b> ${formatted}</p>
        <p><b>Order ID:</b> ${myOrder.orderId}</p>

        <p><b>Status:</b>
          <span class="status">${myOrder.status}</span>
        </p>

        <p><b>Estimated Time Remaining:</b> ~${remainingEta} mins</p>

        <ul>
          ${myOrder.items
            ?.map(i => `<li>${i.name} × ${i.quantity}</li>`)
            .join("")}
        </ul>
      `;

      resultDiv.appendChild(div);

    });

  }, (error) => {
    console.error("Firestore error:", error);
    resultDiv.innerHTML = "Error loading orders.";
  });

};
