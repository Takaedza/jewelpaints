import { PRODUCTS } from '../data/product.js';
import { state } from '../state/store.js';
import { fetchWeatherAdvisory } from './api.js';

export function recalcQuote() {
    let gross = 0;
    state.quoteData.rooms.forEach(r => {
        const length = r.length || 0, width = r.width || 0;
        const height = r.height || 0, count = r.count || 1;
        gross += 2 * (length + width) * height * count;
    });

    const openingsTotal = state.quoteData.openings.reduce((s, o) => s + (o.area || 0), 0);
    const paintable = Math.max(0, gross - openingsTotal);
    const coats = parseInt(document.getElementById('qCoats').value) || 2;
    const product = PRODUCTS.find(p => p.id === state.quoteData.productId);
    const calcBox = document.getElementById('calcResult');

    if (!product) {
        calcBox.innerHTML = '<p>Select a product.</p>';
        return;
    }

    const liters = paintable * coats / product.coverage;
    const price = liters * product.pricePerLiter;

    Object.assign(state.quoteData, { gross, openingsTotal, paintable, coats, liters, price });

    calcBox.innerHTML = `
    <p><strong>Gross wall area:</strong> ${gross.toFixed(2)} m²</p>
    <p><strong>Openings deducted:</strong> ${openingsTotal.toFixed(2)} m²</p>
    <p><strong>Paintable area:</strong> ${paintable.toFixed(2)} m²</p>
    <p><strong>Coats:</strong> ${coats}</p>
    <p><strong>Paint required:</strong> ${liters.toFixed(1)} L</p>
    <p><strong>Estimated cost:</strong> $${price.toFixed(2)}</p>
  `;

    if (state.quoteData.category === 'exterior') {
        fetchWeatherAdvisory();
    } else {
        document.getElementById('weatherAdvisory').innerHTML = '';
    }
}