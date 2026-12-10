import '../shell.js';
import { PRODUCTS } from '../data/product.js';

const grid = document.getElementById('productGrid');
if (grid) {
    grid.innerHTML = PRODUCTS.slice(0, 6).map(p => `
    <div class="product-card">
      <div class="swatch" style="background:${p.color}"></div>
      <h4>${p.name}</h4>
      <p>${p.category} · ${p.finish}</p>
      <p><strong>$${p.pricePerLiter.toFixed(2)}/L</strong></p>
    </div>
  `).join('');
}