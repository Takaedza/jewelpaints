// Account dashboard: saved projects, past quotes, order history.

function renderDashboard() {
  if (!state.user) {
    showView("login");
    return;
  }
  const email = state.user.email;

  const projects = getStored("projects").filter((p) => p.userEmail === email);
  const quotes = getStored("quotes").filter((q) => q.userEmail === email);
  const orders = getStored("orders").filter((o) => o.userEmail === email);

  document.getElementById("savedProjects").innerHTML = projects.length
    ? projects
        .map(
          (p) => `
        <div class="card small-card">
          <p><strong>${p.name}</strong> (${p.rooms.length} room types)</p>
          <button class="btn small" onclick="loadProject('${p.id}')">Load</button>
        </div>`,
        )
        .join("")
    : "<p>No saved projects.</p>";

  document.getElementById("pastQuotes").innerHTML = quotes.length
    ? quotes
        .map(
          (q) => `
        <div class="card small-card">
          <p><strong>${q.id}</strong> - ${q.productName} - $${q.price.toFixed(2)}</p>
          <button class="btn small" onclick="viewQuote('${q.id}')">View</button>
        </div>`,
        )
        .join("")
    : "<p>No quotes yet.</p>";

  document.getElementById("orderHistory").innerHTML = orders.length
    ? orders
        .map(
          (o) => `
        <div class="card small-card">
          <p><strong>${o.id}</strong> - ${o.status}</p>
          <button class="btn small" onclick="showTracking('${o.id}')">Track</button>
        </div>`,
        )
        .join("")
    : "<p>No orders yet.</p>";
}
