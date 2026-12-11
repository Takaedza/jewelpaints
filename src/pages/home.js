import "../shell.js";
import { PRODUCTS } from "../data/product.js";

const grid = document.getElementById("productGrid");
if (grid) {
  const seenNames = new Set();
  const homeProducts = PRODUCTS.filter((product) => {
    const name = product.name.trim().toLowerCase();
    if (seenNames.has(name)) return false;
    seenNames.add(name);
    return true;
  });

  grid.innerHTML = homeProducts
    .map(
      (p) => `
    <div class="product-card">
      <div class="product-card-inner">
        <div class="product-image-frame">
          <img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy">
        </div>
        <h4>${p.name}</h4>
        <p>${p.category} · ${p.finishLabel}</p>
        <p>Coverage: ${p.coverageLabel}</p>
        <p>Pack sizes: ${p.packSize.join(", ")}</p>
        <p>Quality: ${p.quality}</p>
        <p><strong>${p.priceLabel}</strong></p>
      </div>
    </div>
  `,
    )
    .join("");
}
