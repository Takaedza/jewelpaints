import './css/styles.css';

import { state } from './state/store.js';
import { PRODUCTS } from './data/product.js';
import { getUsers, getSession } from './utils/storage.js';

import { showView, goToQuote } from './modules/navigation.js';
import { updateAuthUI, initAuth } from './modules/auth.js';
import { recalcQuote } from './modules/calculator.js';
import { suggestColors } from './modules/api.js';
import {
    showQuoteStep, renderRooms, renderOpenings, populateProductSelect,
    generateQuote, saveProject
} from './modules/quote.js';
import { proceedPayment, advanceStatus } from './modules/orders.js';
import { initDashboardEvents } from './modules/dashboard.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Restore session
    const sessionEmail = getSession();
    if (sessionEmail) {
        const user = getUsers().find(u => u.email === sessionEmail);
        if (user) state.user = user;
    }
    updateAuthUI();

    // 2. Render home page product cards
    document.getElementById('productGrid').innerHTML = PRODUCTS.slice(0, 6).map(p => `
    <div class="product-card">
      <div class="swatch" style="background:${p.color}"></div>
      <h4>${p.name}</h4>
      <p>${p.category} · ${p.finish}</p>
      <p><strong>$${p.pricePerLiter.toFixed(2)}/L</strong></p>
    </div>
  `).join('');

    // 3. Navigation
    document.querySelectorAll('nav a[data-view]').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const view = link.dataset.view;
            if (view === 'quote') return goToQuote();
            if (view === 'dashboard' && !state.user) return showView('login');
            showView(view);
        });
    });
    document.getElementById('heroQuoteBtn').addEventListener('click', goToQuote);

    // 4. Auth
    initAuth();
    initDashboardEvents();

    // 5. Quote wizard controls
    document.getElementById('addRoomBtn').addEventListener('click', () => {
        state.quoteData.rooms.push({ length: '', width: '', height: '', count: 1 });
        renderRooms();
    });
    document.getElementById('addOpeningBtn').addEventListener('click', () => {
        state.quoteData.openings.push({ type: 'door', area: '' });
        renderOpenings();
    });
    document.getElementById('saveProjectBtn').addEventListener('click', saveProject);

    document.getElementById('toStep2').addEventListener('click', () => {
        const valid = state.quoteData.rooms.some(r => r.length > 0 && r.width > 0 && r.height > 0);
        if (!valid) return alert('Please enter at least one room with dimensions.');
        showQuoteStep(2);
    });
    document.getElementById('backToStep1').addEventListener('click', () => showQuoteStep(1));
    document.getElementById('toStep3').addEventListener('click', () => {
        populateProductSelect();
        showQuoteStep(3);
    });
    document.getElementById('backToStep2').addEventListener('click', () => showQuoteStep(2));
    document.getElementById('backToStep3').addEventListener('click', () => showQuoteStep(3));
    document.getElementById('generateQuoteBtn').addEventListener('click', generateQuote);
    document.getElementById('proceedPaymentBtn').addEventListener('click', proceedPayment);

    // 6. Paint selection inputs
    document.getElementById('qCategory').addEventListener('change', () => {
        state.quoteData.category = document.getElementById('qCategory').value;
        populateProductSelect();
    });
    document.getElementById('qFinish').addEventListener('change', () => {
        state.quoteData.finish = document.getElementById('qFinish').value;
        populateProductSelect();
    });
    document.getElementById('qProduct').addEventListener('change', () => {
        state.quoteData.productId = document.getElementById('qProduct').value;
        recalcQuote();
    });
    document.getElementById('qCoats').addEventListener('input', recalcQuote);
    document.getElementById('suggestColorsBtn').addEventListener('click', suggestColors);

    // 7. Tracking
    document.getElementById('advanceStatusBtn').addEventListener('click', advanceStatus);

    // 8. Initialize quote form defaults
    renderRooms();
    renderOpenings();
    populateProductSelect();
    recalcQuote();
});