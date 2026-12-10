import { PRODUCTS } from '../data/product.js';
import { state } from '../state/store.js';
import { getStored, saveStored } from '../utils/storage.js';
import { recalcQuote } from './calculator.js';

export function showQuoteStep(step) {
    for (let i = 1; i <= 4; i++) {
        const el = document.getElementById('quoteStep' + i);
        if (el) el.style.display = (i === step) ? 'block' : 'none';
        const stepEl = document.querySelector(`.stepper .step[data-step="${i}"]`);
        if (stepEl) stepEl.classList.toggle('active', i === step);
    }
}

export function renderRooms() {
    const container = document.getElementById('roomGroups');
    container.innerHTML = state.quoteData.rooms.map((room, i) => `
    <div class="room-group">
      <h4>Room Type ${i + 1}</h4>
      <label>Number of rooms with same size</label>
      <input type="number" min="1" value="${room.count || 1}" data-room="${i}" data-field="count">
      <label>Length (m)</label>
      <input type="number" step="0.1" value="${room.length || ''}" data-room="${i}" data-field="length">
      <label>Width (m)</label>
      <input type="number" step="0.1" value="${room.width || ''}" data-room="${i}" data-field="width">
      <label>Height (m)</label>
      <input type="number" step="0.1" value="${room.height || ''}" data-room="${i}" data-field="height">
      ${i > 0 ? `<button type="button" class="btn small danger" data-remove-room="${i}">Remove</button>` : ''}
    </div>
  `).join('');

    container.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', e => {
            const i = parseInt(e.target.dataset.room);
            const field = e.target.dataset.field;
            state.quoteData.rooms[i][field] = parseFloat(e.target.value) || 0;
            recalcQuote();
        });
    });
    container.querySelectorAll('[data-remove-room]').forEach(btn => {
        btn.addEventListener('click', e => {
            state.quoteData.rooms.splice(parseInt(e.target.dataset.removeRoom), 1);
            renderRooms();
            recalcQuote();
        });
    });
}

export function renderOpenings() {
    const container = document.getElementById('openingsList');
    container.innerHTML = state.quoteData.openings.map((op, i) => `
    <div class="opening-row">
      <select data-opening="${i}" data-field="type">
        <option value="door"   ${op.type === 'door' ? 'selected' : ''}>Door</option>
        <option value="window" ${op.type === 'window' ? 'selected' : ''}>Window</option>
        <option value="other"  ${op.type === 'other' ? 'selected' : ''}>Other</option>
      </select>
      <input type="number" step="0.1" placeholder="Area (m²)" value="${op.area || ''}" data-opening="${i}" data-field="area">
      ${i > 0 ? `<button type="button" class="btn small danger" data-remove-opening="${i}">×</button>` : ''}
    </div>
  `).join('');

    container.querySelectorAll('input, select').forEach(el => {
        el.addEventListener('input', e => {
            const i = parseInt(e.target.dataset.opening);
            const field = e.target.dataset.field;
            state.quoteData.openings[i][field] = field === 'area'
                ? (parseFloat(e.target.value) || 0)
                : e.target.value;
            recalcQuote();
        });
    });
    container.querySelectorAll('[data-remove-opening]').forEach(btn => {
        btn.addEventListener('click', e => {
            state.quoteData.openings.splice(parseInt(e.target.dataset.removeOpening), 1);
            renderOpenings();
            recalcQuote();
        });
    });
}

export function populateProductSelect() {
    const category = document.getElementById('qCategory').value;
    const finish = document.getElementById('qFinish').value;
    const products = PRODUCTS.filter(p => p.category === category && p.finish === finish);
    const select = document.getElementById('qProduct');
    select.innerHTML = products.map(p =>
        `<option value="${p.id}">${p.name} (${p.coverage} m²/L, $${p.pricePerLiter}/L)</option>`
    ).join('');
    state.quoteData.productId = products.length ? products[0].id : null;
    state.quoteData.category = category;
    state.quoteData.finish = finish;
    recalcQuote();
}

export function renderQuoteSummary(quote) {
    const summary = document.getElementById('quoteSummary');
    summary.innerHTML = `
    <div class="card small-card">
      <h3>Quote ${quote.id}</h3>
      <p><strong>Customer:</strong> ${quote.customerName}</p>
      <p><strong>Product:</strong> ${quote.productName}</p>
      <p><strong>Paintable Area:</strong> ${quote.paintable.toFixed(2)} m²</p>
      <p><strong>Coats:</strong> ${quote.coats}</p>
      <p><strong>Paint Required:</strong> ${quote.liters.toFixed(1)} L</p>
      <p><strong>Estimated Price:</strong> $${quote.price.toFixed(2)}</p>
      <label>Switch Product Line:</label>
      <select id="switchProductSelect"></select>
    </div>
  `;

    const alternatives = PRODUCTS.filter(p => p.category === quote.category && p.finish === quote.finish);
    const select = document.getElementById('switchProductSelect');
    select.innerHTML = alternatives.map(p =>
        `<option value="${p.id}" ${p.id === quote.productId ? 'selected' : ''}>${p.name} - $${p.pricePerLiter}/L</option>`
    ).join('');

    select.addEventListener('change', e => {
        const newProduct = PRODUCTS.find(p => p.id === e.target.value);
        quote.productId = newProduct.id;
        quote.productName = newProduct.name;
        quote.pricePerLiter = newProduct.pricePerLiter;
        quote.price = quote.liters * newProduct.pricePerLiter;
        renderQuoteSummary(quote);
    });
}

export function generateQuote() {
    if (!state.user && !confirm('You are not logged in. Login to save your quote and track orders. Continue as guest?')) {
        window.location.href = './login.html?next=quote.html';
        return;
    }
    const product = PRODUCTS.find(p => p.id === state.quoteData.productId);
    if (!product) { alert('Please select a product.'); return; }

    const quote = {
        id: 'Q' + Date.now(),
        userEmail: state.user ? state.user.email : null,
        customerName: document.getElementById('qCustomerName').value || 'Guest',
        rooms: JSON.parse(JSON.stringify(state.quoteData.rooms)),
        openings: JSON.parse(JSON.stringify(state.quoteData.openings)),
        category: state.quoteData.category,
        finish: state.quoteData.finish,
        productId: product.id,
        productName: product.name,
        coverage: product.coverage,
        pricePerLiter: product.pricePerLiter,
        coats: state.quoteData.coats,
        gross: state.quoteData.gross,
        openingsTotal: state.quoteData.openingsTotal,
        paintable: state.quoteData.paintable,
        liters: state.quoteData.liters,
        price: state.quoteData.price,
        createdAt: new Date().toISOString()
    };

    state.calculatedQuote = quote;
    renderQuoteSummary(quote);
    showQuoteStep(4);

    if (state.user) {
        const quotes = getStored('quotes');
        quotes.push(quote);
        saveStored('quotes', quotes);
    }
}

export function saveProject() {
    if (!state.user) {
        alert('Please login to save projects.');
        window.location.href = './login.html?next=quote.html';
        return;
    }
    const name = document.getElementById('qCustomerName').value.trim()
        || 'Project ' + new Date().toLocaleDateString();

    const projects = getStored('projects');
    projects.push({
        id: 'PRJ' + Date.now(),
        userEmail: state.user.email,
        name,
        rooms: JSON.parse(JSON.stringify(state.quoteData.rooms)),
        openings: JSON.parse(JSON.stringify(state.quoteData.openings)),
        createdAt: new Date().toISOString()
    });
    saveStored('projects', projects);
    alert('Project saved!');
}

// Called from dashboard: stash project in sessionStorage, then navigate.
export function loadProject(id) {
    const project = getStored('projects').find(p => p.id === id);
    if (!project) return;
    sessionStorage.setItem('jp_load_project', JSON.stringify(project));
    window.location.href = './quote.html';
}

// Called from dashboard: stash quote in sessionStorage, then navigate.
export function viewQuote(id) {
    const quote = getStored('quotes').find(q => q.id === id);
    if (!quote) return;
    sessionStorage.setItem('jp_view_quote', JSON.stringify(quote));
    window.location.href = './quote.html?step=4';
}