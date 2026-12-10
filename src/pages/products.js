import "../shell.js";
import { getStored, saveStored } from "../utils/storage.js";

const form = document.getElementById("productForm");
const productsList = document.getElementById("savedProducts");
const status = document.getElementById("productStatus");
const storageKey = "customProducts";

function getProducts() {
  return getStored(storageKey);
}

function showStatus(message) {
  status.textContent = message;
}

function renderProducts() {
  const products = getProducts();
  productsList.replaceChildren();

  if (products.length === 0) {
    productsList.textContent = "No products saved yet.";
    return;
  }

  products.forEach((product) => {
    const item = document.createElement("article");
    item.className = "small-card";

    const heading = document.createElement("h3");
    heading.textContent = product.name;
    item.append(heading);

    const details = document.createElement("p");
    details.textContent = `${product.category} · ${product.finishLabel} · ${product.coverageLabel} · ${product.priceLabel}`;
    item.append(details);

    const removeButton = document.createElement("button");
    removeButton.className = "btn small danger";
    removeButton.type = "button";
    removeButton.dataset.productId = product.id;
    removeButton.textContent = "Remove";
    item.append(removeButton);

    productsList.append(item);
  });
}

function downloadProducts() {
  let url;
  try {
    const json = JSON.stringify({ products: getProducts() }, null, 2);
    const file = new Blob([json], { type: "application/json" });
    url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "jewel-paints-products.json";
    link.click();
    showStatus("JSON download started.");
  } catch (error) {
    showStatus(`Could not download product data: ${error.message}`);
  } finally {
    if (url) window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const formData = new FormData(form);
  const name = formData.get("name").trim();
  const category = formData.get("category");
  const finish = formData.get("finish");
  const coverage = Number(formData.get("coverage"));
  const pricePerLiter = Number(formData.get("pricePerLiter"));
  const packSize = formData
    .get("packSizes")
    .split(",")
    .map((size) => size.trim())
    .filter(Boolean);

  if (
    !name ||
    !Number.isFinite(coverage) ||
    coverage <= 0 ||
    !Number.isFinite(pricePerLiter) ||
    pricePerLiter < 0
  ) {
    showStatus("Enter a product name, positive coverage, and a valid price.");
    return;
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const product = {
    id: `${category}-${slug}-${Date.now()}`,
    name,
    category,
    finish,
    finishLabel: finish.charAt(0).toUpperCase() + finish.slice(1),
    image: null,
    coverage,
    coverageLabel: `${coverage} m²/L`,
    packSize,
    quality: formData.get("quality").trim(),
    pricePerLiter,
    priceLabel: `$${pricePerLiter.toFixed(2)} per litre`,
  };

  try {
    saveStored(storageKey, [...getProducts(), product]);
    form.reset();
    renderProducts();
    showStatus(`${name} saved in this browser.`);
  } catch (error) {
    showStatus(`Could not save product data: ${error.message}`);
  }
});

document
  .getElementById("downloadProducts")
  .addEventListener("click", downloadProducts);

productsList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-product-id]");
  if (!button) return;

  try {
    saveStored(
      storageKey,
      getProducts().filter(
        (product) => product.id !== button.dataset.productId,
      ),
    );
    renderProducts();
    showStatus("Product removed.");
  } catch (error) {
    showStatus(`Could not remove product: ${error.message}`);
  }
});

renderProducts();
