import { renderDashboard } from './dashboard.js';

export function showView(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const el = document.getElementById('view-' + view);
    if (el) el.classList.add('active');
    if (view === 'dashboard') renderDashboard();
    window.scrollTo(0, 0);
}

import { renderRooms, renderOpenings, populateProductSelect } from './quote.js';
import { recalcQuote } from './calculator.js';

export function goToQuote() {
    showView('quote');
    // showQuoteStep is imported lazily below to avoid ordering quirks.
    import('./quote.js').then(m => m.showQuoteStep(1));
    renderRooms();
    renderOpenings();
    populateProductSelect();
    recalcQuote();
}