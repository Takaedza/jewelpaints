// Paint quantity calculator. Pure-ish: reads from state/DOM and
// writes results back into state + the on-page calc box.

function recalcQuote() {
    let gross = 0;
    state.quoteData.rooms.forEach(r => {
        const length = r.length || 0;
        const width = r.width || 0;
        const height = r.height || 0;
        const count = r.count || 1;
        const wallArea = 2 * (length + width) * height;
        gross += wallArea * count;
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

    Object.assign(state.quoteData, {
        gross, openingsTotal, paintable, coats, liters, price
    });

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