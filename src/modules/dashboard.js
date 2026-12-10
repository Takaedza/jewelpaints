import { state } from "../state/store.js";
import { getStored } from "../utils/storage.js";

export function initDashboardEvents() {}

export function renderDashboard() {
  if (!state.user) return;
  const email = state.user.email;
  const projects = getStored("projects").filter(
    (item) => item.userEmail === email,
  );
  const quotes = getStored("quotes").filter((item) => item.userEmail === email);
  const orders = getStored("orders").filter((item) => item.userEmail === email);

  document.getElementById("savedProjects").innerHTML = projects.length
    ? projects
        .map(
          (project) =>
            `<div class="card small-card"><p><strong>${project.name}</strong></p><button class="btn small" data-load-project="${project.id}">Load</button></div>`,
        )
        .join("")
    : "<p>No saved projects.</p>";
  document.getElementById("pastQuotes").innerHTML = quotes.length
    ? quotes
        .map(
          (quote) =>
            `<div class="card small-card"><p><strong>${quote.id}</strong> - ${quote.productName} - $${quote.price.toFixed(2)}</p></div>`,
        )
        .join("")
    : "<p>No quotes yet.</p>";
  document.getElementById("orderHistory").innerHTML = orders.length
    ? orders
        .map(
          (order) =>
            `<div class="card small-card"><p><strong>${order.id}</strong> - ${order.status}</p><a class="btn small" href="/tracking/?orderId=${encodeURIComponent(order.id)}">Track</a></div>`,
        )
        .join("")
    : "<p>No orders yet.</p>";

  document.querySelectorAll("[data-load-project]").forEach((button) => {
    button.addEventListener("click", () => {
      const project = projects.find(
        (item) => item.id === button.dataset.loadProject,
      );
      if (!project) return;
      sessionStorage.setItem("jp_load_project", JSON.stringify(project));
      window.location.href = "/quote/";
    });
  });
}
