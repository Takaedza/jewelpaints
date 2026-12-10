import { state } from '../state/store.js';
import {
    getUsers, saveUsers, setSession, clearSession
} from '../utils/storage.js';
import { hashPassword } from '../utils/hash.js';
import { showView } from './navigation.js';

let isLoginMode = true;

export function updateAuthUI() {
    const authLink = document.getElementById('authLink');
    const dashLink = document.getElementById('dashLink');
    if (state.user) {
        authLink.textContent = 'Logout';
        authLink.onclick = (e) => { e.preventDefault(); logout(); };
        dashLink.style.display = 'inline';
    } else {
        authLink.textContent = 'Login / Sign Up';
        authLink.onclick = (e) => { e.preventDefault(); showView('login'); };
        dashLink.style.display = 'none';
    }
}

export function logout() {
    clearSession();
    state.user = null;
    updateAuthUI();
    showView('home');
}

export function initAuth() {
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

    document.getElementById('authForm').addEventListener('submit', async e => {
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
            state.user = user;
            setSession(user.email);
            updateAuthUI();
            showView('home');
        } else {
            if (users.find(u => u.email === email)) return alert('Email already registered.');
            if (!name) return alert('Name required.');
            const user = { email, name, passwordHash: await hashPassword(password) };
            users.push(user);
            saveUsers(users);
            state.user = user;
            setSession(user.email);
            updateAuthUI();
            showView('home');
        }
    });
}