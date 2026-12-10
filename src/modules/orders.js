import { state } from '../state/store.js';
import { getStored, saveStored } from '../utils/storage.js';

export function proceedPayment() {
    if (!state.user) {
        alert('Please login to place an order.');
        window.location.href = '/login/?next=/quote/';
        return;
    }
    if (!state.calculatedQuote) {
        alert('Generate a quote before proceeding.');
        return;
    }
    const order = {
        id: 'ORD' + Date.now(),
        userEmail: state.user.email,
        quote: state.calculatedQuote,
        status: 'Processing',
        createdAt: new Date().toISOString()
    };
    const orders = getStored('orders');
    orders.push(order);
    saveStored('orders', orders);
    window.location.href = '/tracking/?orderId=' + encodeURIComponent(order.id);
}

export function renderTracking(order) {
    const info = document.getElementById('trackingInfo');
    if (info) {
        info.innerHTML = `<p><strong>Order:</strong> ${order.id}</p><p><strong>Status:</strong> ${order.status}</p>`;
    }
    const statuses = ['Processing', 'Confirmed', 'Packed', 'Out for delivery', 'Delivered'];
    const timeline = document.getElementById('timeline');
    if (timeline) {
        const active = statuses.indexOf(order.status);
        timeline.innerHTML = statuses.map((status, index) =>
            `<div class="timeline-step ${index <= active ? 'done' : ''}">
                <div class="dot"></div>
                <div class="label">${status}</div>
            </div>`).join('');
    }
}

export function advanceStatus() {
    if (!state.currentOrder) return;
    const statuses = ['Processing', 'Confirmed', 'Packed', 'Out for delivery', 'Delivered'];
    const index = statuses.indexOf(state.currentOrder.status);
    if (index >= statuses.length - 1) return;
    state.currentOrder.status = statuses[index + 1];
    const orders = getStored('orders');
    const stored = orders.find(order => order.id === state.currentOrder.id);
    if (stored) stored.status = state.currentOrder.status;
    saveStored('orders', orders);
    renderTracking(state.currentOrder);
}
