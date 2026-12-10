import '../shell.js';
import { state } from '../state/store.js';
import { renderDashboard, initDashboardEvents } from '../modules/dashboard.js';

if (!state.user) {
    window.location.href = '/login/?next=/dashboard/';
} else {
    renderDashboard();
    initDashboardEvents();
}