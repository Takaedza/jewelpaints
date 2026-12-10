const productImages = import.meta.glob(
  "../images/{interior,exterior,primers}/*.{webp,png,jpg,jpeg}",
  { eager: true, import: "default" },
);

function createProduct(imagePath, image) {
  const [, category, filename] = imagePath.match(/\/images\/([^/]+)\/([^/]+)$/);
  const name = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

  return {
    id: `${category}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name,
    category,
    finish: category === "primers" ? "primer" : "matte",
    finishLabel: "Finish to be confirmed",
    image,
    coverage: 10,
    coverageLabel: "10 m²/L (placeholder)",
    packSize: ["1 L", "5 L", "20 L"],
    quality: "Quality details to be confirmed",
    pricePerLiter: 0,
    priceLabel: "Price to be confirmed",
  };
}

export const PRODUCTS = Object.entries(productImages)
  .map(([imagePath, image]) => createProduct(imagePath, image))
  .sort(
    (a, b) =>
      a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
  );
