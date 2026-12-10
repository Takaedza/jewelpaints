// Password hashing (SHA-256 via Web Crypto, with a fallback for file://).
export async function hashPassword(password) {
    if (crypto.subtle) {
        const msg = new TextEncoder().encode(password);
        const buf = await crypto.subtle.digest('SHA-256', msg);
        return Array.from(new Uint8Array(buf))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        hash = ((hash << 5) - hash) + password.charCodeAt(i);
        hash = hash & hash;
    }
    return hash.toString(16);
}