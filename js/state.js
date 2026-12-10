// Central application state. Shared across all modules.
const state = {
    user: null,
    quoteData: {
        customerName: '',
        rooms: [{ length: '', width: '', height: '', count: 1 }],
        openings: [{ type: 'door', area: '' }],
        category: 'interior',
        finish: 'matte',
        productId: 'prem-int-matte',
        coats: 2,
        gross: 0,
        openingsTotal: 0,
        paintable: 0,
        liters: 0,
        price: 0
    },
    calculatedQuote: null,
    currentOrder: null
};