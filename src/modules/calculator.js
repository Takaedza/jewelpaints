import { state } from '../state/store.js';
import { PRODUCTS } from '../data/product.js';

export function recalcQuote() {
    const coats = parseInt(document.getElementById('qCoats')?.value || state.quoteData.coats, 10) || 1;
    state.quoteData.coats = coats;

    const gross = state.quoteData.rooms.reduce((total, room) => {
        const count = parseFloat(room.count) || 1;
        const length = parseFloat(room.length) || 0;
        const width = parseFloat(room.width) || 0;
        const height = parseFloat(room.height) || 0;
        return total + (length * height * 2 + width * height * 2) * count;
    }, 0);
    const openingsTotal = state.quoteData.openings.reduce((total, opening) =>
        total + (parseFloat(opening.area) || 0), 0);
    const paintable = Math.max(0, gross - openingsTotal);
    const product = PRODUCTS.find(item => item.id === state.quoteData.productId);

    state.quoteData.gross = gross;
    state.quoteData.openingsTotal = openingsTotal;
    state.quoteData.paintable = paintable;
    state.quoteData.liters = product ? paintable * coats / product.coverage : 0;
    state.quoteData.price = state.quoteData.liters * (product?.pricePerLiter || 0);

    const result = document.getElementById('calcResult');
    if (result) {
        result.innerHTML = product
            ? `<strong>${paintable.toFixed(2)} m²</strong> paintable · <strong>${state.quoteData.liters.toFixed(1)} L</strong> needed · <strong>$${state.quoteData.price.toFixed(2)}</strong> estimated`
            : 'Select a paint product.';
    }
}
