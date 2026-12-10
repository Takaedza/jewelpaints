import logoUrl from "./images/Jewellogo.svg";
import motoUrl from "./images/moto.webp";
import { state } from "./state/store.js";
import { getSession, getUsers } from "./utils/storage.js";
import { updateHeaderAuth } from "./pages/auth.js";

const sessionEmail = getSession();
if (sessionEmail) {
  const user = getUsers().find((candidate) => candidate.email === sessionEmail);
  if (user) state.user = user;
}

const header = document.getElementById("main-header");
if (header) {
  header.innerHTML = `
        <div class="container">
            <a class="logo" href="/">
                <img class="logo-img" src="${logoUrl}" alt="Jewel Paints" />
                <span>Jewel <span>Paints</span></span>
            </a>
            <nav>
                <a href="/" id="homeLink">Home</a>
                <a href="/quote/" id="quoteLink">Quote</a>
                <a href="/dashboard/" id="dashLink">Dashboard</a>
                <a href="/products/" id="productsLink">Product Data</a>
                <a href="/login/" id="authLink">Login / Sign Up</a>
            </nav>
        </div>`;
}

const footer = document.getElementById("main-footer");
if (footer) {
  footer.innerHTML = `
        <div class="container">
            <img class="footer-moto" src="${motoUrl}" alt="Jewel Paints motto" />
            <p>&copy; ${new Date().getFullYear()} Jewel Paints</p>
        </div>`;
}

updateHeaderAuth();

const currentPath = window.location.pathname.replace(/\/$/, "") || "/";
document.querySelectorAll("#main-header nav a").forEach((link) => {
  const linkPath = new URL(link.href).pathname.replace(/\/$/, "") || "/";
  if (linkPath === currentPath) link.classList.add("active");
});
