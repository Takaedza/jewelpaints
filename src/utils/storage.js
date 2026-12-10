// Thin wrappers around localStorage.
export function getUsers() { return JSON.parse(localStorage.getItem('jp_users') || '[]'); }
export function saveUsers(users) { localStorage.setItem('jp_users', JSON.stringify(users)); }

export function getSession() { return localStorage.getItem('jp_session'); }
export function setSession(email) { localStorage.setItem('jp_session', email); }
export function clearSession() { localStorage.removeItem('jp_session'); }

export function getStored(key) { return JSON.parse(localStorage.getItem('jp_' + key) || '[]'); }
export function saveStored(key, a) { localStorage.setItem('jp_' + key, JSON.stringify(a)); }