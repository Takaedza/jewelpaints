// Thin wrappers around localStorage.
export function getUsers() {
    try {
        const users = JSON.parse(localStorage.getItem('jp_users') || '[]');
        return Array.isArray(users) ? users : [];
    } catch {
        return [];
    }
}
export function saveUsers(users) { localStorage.setItem('jp_users', JSON.stringify(users)); }

export function getSession() { return localStorage.getItem('jp_session'); }
export function setSession(email) { localStorage.setItem('jp_session', email); }
export function clearSession() { localStorage.removeItem('jp_session'); }

export function getStored(key) {
    try {
        const value = JSON.parse(localStorage.getItem('jp_' + key) || '[]');
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}
export function saveStored(key, a) { localStorage.setItem('jp_' + key, JSON.stringify(a)); }