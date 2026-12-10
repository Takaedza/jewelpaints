import { state } from '../state/store.js';
import { getStored, saveStored } from '../utils/storage.js';

export function proceedPayment() {
    if (!state.calculatedQuote) return;
    if (!confirm('Simulated Payment Approval: Click OK to approve payment of $' + state.calculatedQuote.price.toFixed(2))) return;

    const order = {
        id: 'ORD' + Date.now(),
        quoteId: state.calculatedQuote.id,
        userEmail: state.user ? state.user.email : null,
        customerName: state.calculatedQuote.customerName,
        productId: state.calculatedQuote.productId,
        productName: state.calculatedQuote.productName,
        liters: state.calculatedQuote.liters,
        price: state.calculatedQuote.price,
        status: 'Confirmed',
        trackingNumber: 'JP' + Math.floor(Math.random() * 1000000),
        createdAt: new Date().toISOString(),
        timeline: [{ status: 'Confirmed', timestamp: new Date().toISOString() }]
    };

    const orders = getStored('orders');
    orders.push(order);
    saveStored('orders', orders);

    const queue = getStored('salesQueue');
    queue.push({
        orderId: order.id,
        customerName: order.customerName,
        productName: order.productName,
        price: order.price,
        status: 'New',
        timestamp: new Date().toISOString()
    });
    saveStored('salesQueue', queue);

    // Full-page navigation to the tracking page.
    window.location.href = './tracking.html?orderId=' + order.id;
}

export function renderTracking(order) {
    const info = document.getElementById('trackingInfo');
    info.innerHTML = `
    <p><strong>Order ID:</strong> ${order.id}</p>
    <p><strong>Customer:</strong> ${order.customerName}</p>
    <p><strong>Product:</strong> ${order.productName}</p>
    <p><strong>Tracking Number:</strong> ${order.trackingNumber}</p>
    <p><strong>Status:</strong> <span class="badge">${order.status}</span></p>
  `;

    const statuses = ['Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
    const currentIndex = statuses.indexOf(order.status);
    document.getElementById('timeline').innerHTML = statuses.map((s, i) => {
        const done = i <= currentIndex;
        return `<div class="timeline-step ${done ? 'done' : ''}">
      <div class="dot"></div>
      <div class="label">${s}</div>
    </div>`;
    }).join('');
}

export function advanceStatus() {
    if (!state.currentOrder) return;
    const statuses = ['Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
    const currentIndex = statuses.indexOf(state.currentOrder.status);
    if (currentIndex >= statuses.length - 1) { alert('Order already delivered.'); return; }

    state.currentOrder.status = statuses[currentIndex + 1];
    state.currentOrder.timeline.push({ status: state.currentOrder.status, timestamp: new Date().toISOString() });

    const orders = getStored('orders');
    const idx = orders.findIndex(o => o.id === state.currentOrder.id);
    if (idx > -1) orders[idx] = state.currentOrder;
    saveStored('orders', orders);

    renderTracking(state.currentOrder);
}