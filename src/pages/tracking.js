import '../shell.js';
import { state } from '../state/store.js';
import { getStored } from '../utils/storage.js';
import { renderTracking, advanceStatus } from '../modules/orders.js';

const orderId = new URLSearchParams(window.location.search).get('orderId');
const info = document.getElementById('trackingInfo');

if (!orderId) {
    info.innerHTML = '<p>No order ID provided. Place an order first or open this page from the dashboard.</p>';
} else {
    const order = getStored('orders').find(o => o.id === orderId);
    if (!order) {
        info.innerHTML = `<p>Order <strong>${orderId}</strong> could not be found.</p>`;
    } else {
        state.currentOrder = order;
        renderTracking(order);
        document.getElementById('advanceStatusBtn').addEventListener('click', advanceStatus);
    }
}