import { state } from '../state/store.js';
import { PRODUCTS } from '../data/product.js';
import { getStored, saveStored } from '../utils/storage.js';
import { recalcQuote } from './calculator.js';

export function showQuoteStep(step) {
    for (let index = 1; index <= 4; index++) {
        const panel = document.getElementById('quoteStep' + index);
        if (panel) panel.style.display = index === step ? 'block' : 'none';
        const indicator = document.querySelector(`.stepper .step[data-step="${index}"]`);
        if (indicator) indicator.classList.toggle('active', index === step);
    }
}

export function renderRooms() {
    const container = document.getElementById('roomGroups');
    if (!container) return;
    container.innerHTML = state.quoteData.rooms.map((room, index) => `
        <div class="room-group">
            <h4>Room Type ${index + 1}</h4>
            <label>Number of rooms with same size</label>
            <input type="number" min="1" value="${room.count || 1}" data-room="${index}" data-field="count">
            <label>Length (m)</label>
            <input type="number" step="0.1" value="${room.length || ''}" data-room="${index}" data-field="length">
            <label>Width (m)</label>
            <input type="number" step="0.1" value="${room.width || ''}" data-room="${index}" data-field="width">
            <label>Height (m)</label>
            <input type="number" step="0.1" value="${room.height || ''}" data-room="${index}" data-field="height">
            ${index > 0 ? `<button type="button" class="btn small danger remove-room" data-index="${index}">Remove</button>` : ''}
        </div>`).join('');

    container.querySelectorAll('input').forEach(input => input.addEventListener('input', event => {
        const index = parseInt(event.target.dataset.room);
        const field = event.target.dataset.field;
        state.quoteData.rooms[index][field] = parseFloat(event.target.value) || 0;
        recalcQuote();
    }));
    container.querySelectorAll('.remove-room').forEach(button => button.addEventListener('click', () => {
        state.quoteData.rooms.splice(parseInt(button.dataset.index), 1);
        renderRooms();
        recalcQuote();
    }));
}

export function renderOpenings() {
    const container = document.getElementById('openingsList');
    if (!container) return;
    container.innerHTML = state.quoteData.openings.map((opening, index) => `
        <div class="opening-row">
            <select data-opening="${index}" data-field="type">
                <option value="door" ${opening.type === 'door' ? 'selected' : ''}>Door</option>
                <option value="window" ${opening.type === 'window' ? 'selected' : ''}>Window</option>
                <option value="other" ${opening.type === 'other' ? 'selected' : ''}>Other</option>
            </select>
            <input type="number" step="0.1" placeholder="Area (m²)" value="${opening.area || ''}" data-opening="${index}" data-field="area">
            ${index > 0 ? `<button type="button" class="btn small danger remove-opening" data-index="${index}">×</button>` : ''}
        </div>`).join('');

    container.querySelectorAll('input, select').forEach(element => element.addEventListener('input', event => {
        const index = parseInt(event.target.dataset.opening);
        const field = event.target.dataset.field;
        state.quoteData.openings[index][field] = field === 'area'
            ? (parseFloat(event.target.value) || 0)
            : event.target.value;
        recalcQuote();
    }));
    container.querySelectorAll('.remove-opening').forEach(button => button.addEventListener('click', () => {
        state.quoteData.openings.splice(parseInt(button.dataset.index), 1);
        renderOpenings();
        recalcQuote();
    }));
}

export function populateProductSelect() {
    const categoryElement = document.getElementById('qCategory');
    const finishElement = document.getElementById('qFinish');
    const select = document.getElementById('qProduct');
    if (!categoryElement || !finishElement || !select) return;
    const category = categoryElement.value;
    const finish = finishElement.value;
    const products = PRODUCTS.filter(product => product.category === category && product.finish === finish);
    select.innerHTML = products.map(product =>
        `<option value="${product.id}">${product.name} (${product.coverage} m²/L, $${product.pricePerLiter}/L)</option>`
    ).join('');
    state.quoteData.category = category;
    state.quoteData.finish = finish;
    state.quoteData.productId = products[0]?.id || null;
    recalcQuote();
}

export function renderQuoteSummary(quote) {
    const summary = document.getElementById('quoteSummary');
    if (!summary) return;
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
        </div>`;
    const alternatives = PRODUCTS.filter(product => product.category === quote.category && product.finish === quote.finish);
    const select = document.getElementById('switchProductSelect');
    select.innerHTML = alternatives.map(product =>
        `<option value="${product.id}" ${product.id === quote.productId ? 'selected' : ''}>${product.name} - $${product.pricePerLiter}/L</option>`
    ).join('');
    select.addEventListener('change', event => {
        const product = PRODUCTS.find(item => item.id === event.target.value);
        if (!product) return;
        quote.productId = product.id;
        quote.productName = product.name;
        quote.coverage = product.coverage;
        quote.pricePerLiter = product.pricePerLiter;
        quote.liters = quote.paintable * quote.coats / product.coverage;
        quote.price = quote.liters * product.pricePerLiter;
        renderQuoteSummary(quote);
    });
}

export function generateQuote() {
    if (!state.user && !confirm('You are not logged in. Continue as guest?')) {
        window.location.href = '/login/?next=/quote/';
        return;
    }
    const product = PRODUCTS.find(item => item.id === state.quoteData.productId);
    if (!product) {
        alert('Please select a product.');
        return;
    }
    const quote = {
        id: 'Q' + Date.now(),
        userEmail: state.user?.email || null,
        customerName: document.getElementById('qCustomerName')?.value || 'Guest',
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
        window.location.href = '/login/?next=/quote/';
        return;
    }
    const name = document.getElementById('qCustomerName')?.value.trim()
        || 'Project ' + new Date().toLocaleDateString();
    const project = {
        id: 'PRJ' + Date.now(),
        userEmail: state.user.email,
        name,
        rooms: JSON.parse(JSON.stringify(state.quoteData.rooms)),
        openings: JSON.parse(JSON.stringify(state.quoteData.openings)),
        createdAt: new Date().toISOString()
    };
    const projects = getStored('projects');
    projects.push(project);
    saveStored('projects', projects);
    alert('Project saved!');
}
