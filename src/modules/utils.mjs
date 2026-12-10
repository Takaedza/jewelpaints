// wrapper for querySelector...returns matching element
export function qs(selector, parent = document) {
    return parent.querySelector(selector);
}
// or a more concise version if you are into that sort of thing:
// export const qs = (selector, parent = document) => parent.querySelector(selector);

// retrieve data from localstorage
export function getLocalStorage(key) {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
}
// save data to local storage
export function setLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}
// set a listener for both touchend and click
export function setClick(selector, callback) {
    qs(selector).addEventListener("touchend", (event) => {
        event.preventDefault();
        callback();
    });
    qs(selector).addEventListener("click", callback);
}

export function renderListWithTemplate(
    templateFn,
    parentElement,
    list,
    position = "afterbegin",
    clear = false
) {
    const htmlStrings = list.map(templateFn);

    if (clear) {
        parentElement.innerHTML = "";
    }
    parentElement.insertAdjacentHTML(position, htmlStrings.join(""));
    // parentElement.innerHTML = htmlStrings.join("");
}

export function getParam(param) {
    const queryString = window.location.search;
    const urlParam = new URLSearchParams(queryString);
    return urlParam.get(param);
}

export function countItems() {
    const number = document.getElementById("amount");
    // Jewel Paints equivalent of the "cart" — count of saved quotes.
    const savedQuotes = getLocalStorage("jp_quotes") || [];

    if (number) {
        number.textContent = savedQuotes.length;
    }
}

export function renderWithTemplate(template, parentElement, data, callback) {
    parentElement.innerHTML = template;
    if (callback) {
        callback(data);
    }
}

async function loadTemplate(path) {
    const response = await fetch(path);
    const templateText = await response.text();
    return templateText;
}

export async function loadHeaderFooter() {
    const headerPath = await loadTemplate("/partials/header.html");
    const footerPath = await loadTemplate("/partials/footer.html");

    const headerElement = document.getElementById("main-header");
    const footerElement = document.getElementById("main-footer");

    renderWithTemplate(headerPath, headerElement);
    renderWithTemplate(footerPath, footerElement);

    // Jewel Paints: reflect quote count + session state once templates exist.
    countItems();
    updateHeaderAuth();
}

export function alertMessage(message, scroll = true) {
    const alert = document.createElement("div");
    alert.classList = "alert";

    const text = document.createElement("p");
    text.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "X";
    closeBtn.setAttribute("aria-label", "Dismiss message");

    closeBtn.addEventListener("click", () => alert.remove());

    alert.append(text, closeBtn);

    const main = document.querySelector("main");
    main.prepend(alert); // Add at the beginning of main element
    if (scroll) {
        window.scrollTo(0, 0);
    }
}

export function removeAllAlerts() {
    document.querySelectorAll(".alert").forEach((alert) => alert.remove());
}

// ---------------------------------------------------------------------------
// Jewel Paints–specific helper: toggle Login / Logout + Dashboard visibility.
// Not present in SleepOutside because that app has no auth.
// ---------------------------------------------------------------------------
function updateHeaderAuth() {
    const authLink = qs("#authLink");
    const dashLink = qs("#dashLink");
    if (!authLink) return;

    const sessionEmail = localStorage.getItem("jp_session");

    if (sessionEmail) {
        authLink.textContent = "Logout";
        authLink.href = "#";
        authLink.onclick = (event) => {
            event.preventDefault();
            localStorage.removeItem("jp_session");
            window.location.href = "/index.html";
        };
        if (dashLink) dashLink.style.display = "inline";
    } else {
        authLink.textContent = "Login / Sign Up";
        authLink.href = "/login.html";
        authLink.onclick = null;
        if (dashLink) dashLink.style.display = "none";
    }
}