import { state } from '../state/store.js';
import { getStored } from '../utils/storage.js';
import { loadProject, viewQuote } from './quote.js';

export function renderDashboard() {
    if (!state.user) return;
    const email = state.user.email;

    const projects = getStored('projects').filter(p => p.userEmail === email);
    const quotes = getStored('quotes').filter(q => q.userEmail === email);
    const orders = getStored('orders').filter(o => o.userEmail === email);

    document.getElementById('savedProjects').innerHTML = projects.length
        ? projects.map(p => `
        <div class="card small-card">
          <p><strong>${p.name}</strong> (${p.rooms.length} room types)</p>
          <button class="btn small" data-action="load-project" data-id="${p.id}">Load</button>
        </div>`).join('')
        : '<p>No saved projects.</p>';

    document.getElementById('pastQuotes').innerHTML = quotes.length
        ? quotes.map(q => `
        <div class="card small-card">
          <p><strong>${q.id}</strong> - ${q.productName} - $${q.price.toFixed(2)}</p>
          <button class="btn small" data-action="view-quote" data-id="${q.id}">View</button>
        </div>`).join('')
        : '<p>No quotes yet.</p>';

    document.getElementById('orderHistory').innerHTML = orders.length
        ? orders.map(o => `
        <div class="card small-card">
          <p><strong>${o.id}</strong> - ${o.status}</p>
          <button class="btn small" data-action="track-order" data-id="${o.id}">Track</button>
        </div>`).join('')
        : '<p>No orders yet.</p>';
}

export function initDashboardEvents() {
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const { action, id } = btn.dataset;
        if (action === 'load-project') loadProject(id);
        else if (action === 'view-quote') viewQuote(id);
        else if (action === 'track-order') {
            window.location.href = './tracking.html?orderId=' + id;
        }
    });
}