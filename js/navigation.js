// View switching and quote-wizard entry point.

function showView(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const el = document.getElementById('view-' + view);
    if (el) el.classList.add('active');
    if (view === 'dashboard') renderDashboard();
    window.scrollTo(0, 0);
}

function goToQuote() {
    showView('quote');
    showQuoteStep(1);
    renderRooms();
    renderOpenings();
    populateProductSelect();
    recalcQuote();
}