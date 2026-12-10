// Authentication: hashing, session UI, logout.

let isLoginMode = true;

async function hashPassword(password) {
    if (crypto.subtle) {
        const msgBuffer = new TextEncoder().encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback for file:// where crypto.subtle may be unavailable.
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        hash = ((hash << 5) - hash) + password.charCodeAt(i);
        hash = hash & hash;
    }
    return hash.toString(16);
}

function updateAuthUI() {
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

function logout() {
    clearSession();
    state.user = null;
    updateAuthUI();
    showView('home');
}

// Attach form handlers (called from app.js after DOM is ready).
function initAuth() {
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
            const hash = await hashPassword(password);
            if (user.passwordHash !== hash) return alert('Incorrect password.');
            state.user = user;
            setSession(user.email);
            updateAuthUI();
            showView('home');
        } else {
            if (users.find(u => u.email === email)) return alert('Email already registered.');
            if (!name) return alert('Name required.');
            const hash = await hashPassword(password);
            const user = { email, name, passwordHash: hash };
            users.push(user);
            saveUsers(users);
            state.user = user;
            setSession(user.email);
            updateAuthUI();
            showView('home');
        }
    });
}