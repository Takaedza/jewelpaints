import { state } from '../state/store.js';
import { getUsers, saveUsers, setSession, clearSession } from '../utils/storage.js';
import { hashPassword } from '../utils/hash.js';

// Updates the shared header Login/Logout link.
export function updateHeaderAuth() {
    const authLink = document.getElementById('authLink');
    const dashLink = document.getElementById('dashLink');
    if (!authLink) return;

    if (state.user) {
        authLink.textContent = 'Logout';
        authLink.href = '#';
        authLink.onclick = (e) => {
            e.preventDefault();
            clearSession();
            state.user = null;
            window.location.href = '/';
        };
        if (dashLink) dashLink.style.display = 'inline';
    } else {
        authLink.textContent = 'Login / Sign Up';
        authLink.href = '/login/';
        authLink.onclick = null;
        if (dashLink) dashLink.style.display = 'none';
    }
}

// Login / signup page form handler.
export function initAuthPage() {
    const form = document.getElementById('authForm');
    if (!form) return;

    const requestedNext = new URLSearchParams(window.location.search).get('next');
    const next = requestedNext || '/';

    let isLoginMode = true;

    document.getElementById('toggleAuth').addEventListener('click', e => {
        e.preventDefault();
        isLoginMode = !isLoginMode;
        document.getElementById('authTitle').textContent = isLoginMode ? 'Login' : 'Sign Up';
        document.getElementById('nameField').style.display = isLoginMode ? 'none' : 'block';
        document.getElementById('authSubmit').textContent = isLoginMode ? 'Login' : 'Sign Up';
        document.getElementById('toggleAuth').textContent = isLoginMode
            ? 'Need an account? Sign up'
            : 'Already have an account? Login';
    });

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const email = document.getElementById('authEmail').value.trim().toLowerCase();
        const password = document.getElementById('authPassword').value;
        const name = document.getElementById('authName').value.trim();
        if (!email || !password) return alert('Email and password required.');

        const users = getUsers();
        if (isLoginMode) {
            const user = users.find(u => u.email === email);
            if (!user) return alert('User not found.');
            if (user.passwordHash !== await hashPassword(password)) return alert('Incorrect password.');
            setSession(user.email);
        } else {
            if (users.find(u => u.email === email)) return alert('Email already registered.');
            if (!name) return alert('Name required.');
            users.push({ email, name, passwordHash: await hashPassword(password) });
            saveUsers(users);
            setSession(email);
        }
        window.location.href = next;
    });
}