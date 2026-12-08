import { products, CATEGORIES } from "./catalog.js";

// Deterministic business logic. The model recommends and explains; JavaScript filters and adds.

const normalize = (s) => String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ");

// "16GB" -> 16, "16 gb" -> 16, missing -> null (accessories have no RAM).
export function parseRamGB(ram) {
  const match = String(ram ?? "").match(/(\d+(?:\.\d+)?)\s*gb/i);
  return match ? Number(match[1]) : null;
}

function view(p) {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    priceINR: p.price,
    ...(p.ram ? { ram: p.ram } : {}),
    stock: p.stock,
    inStock: p.stock > 0,
  };
}

function findMatches(productName) {
  const q = normalize(productName);
  if (!q) return [];
  const exact = products.filter((p) => normalize(p.name) === q);
  if (exact.length) return exact;
  // Partial match on whole words, so "macbook" or "asus" still work.
  const words = q.split(" ");
  return products.filter((p) => words.every((w) => normalize(p.name).includes(w)));
}

export function searchProduct(productName) {
  const matches = findMatches(productName);
  if (!matches.length) {
    return { found: false, query: productName, message: "This product is not in our store catalogue.", catalogue: products.map((p) => p.name) };
  }
  return { found: true, matches: matches.map(view) };
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  const cat = normalize(category);
  if (!CATEGORIES.includes(cat)) {
    return { count: 0, products: [], message: `Unknown category "${category}".`, knownCategories: CATEGORIES };
  }
  const result = products.filter((p) => {
    if (p.category !== cat) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false; // inclusive max
    if (minRamGB !== undefined) {
      const ram = parseRamGB(p.ram);
      if (ram === null || ram < minRamGB) return false;
    }
    return true;
  });
  return {
    count: result.length,
    filters: { category: cat, maxPrice: maxPrice ?? null, minRamGB: minRamGB ?? null },
    products: result.map(view),
    note: "Products with inStock=false are listed for information only and cannot be bought right now.",
  };
}

export function checkStock(productName) {
  const matches = findMatches(productName);
  if (!matches.length) return { found: false, query: productName, message: "This product is not in our store catalogue." };
  return {
    found: true,
    results: matches.map((p) => ({ name: p.name, stock: p.stock, available: p.stock > 0, status: p.stock > 0 ? "In stock" : "Out of stock" })),
  };
}

// Bonus: combined price of selected products, checked against an optional budget.
export function calculateBundle({ items, budget }) {
  const lines = [];
  const problems = [];
  for (const { productName, quantity } of items) {
    const matches = findMatches(productName);
    if (matches.length !== 1) {
      problems.push(matches.length ? `"${productName}" matches several products, be more specific.` : `"${productName}" is not in the catalogue.`);
      continue;
    }
    const p = matches[0];
    const enoughStock = p.stock >= quantity;
    if (!enoughStock) problems.push(`${p.name}: only ${p.stock} in stock, ${quantity} requested.`);
    lines.push({ name: p.name, unitPriceINR: p.price, quantity, lineTotalINR: p.price * quantity, enoughStock });
  }
  const totalINR = lines.reduce((t, l) => t + l.lineTotalINR, 0);
  const out = { lines, totalINR, problems, allItemsPurchasable: problems.length === 0 };
  if (budget !== undefined) {
    out.budgetINR = budget;
    out.withinBudget = totalINR <= budget;
    out.remainingINR = budget - totalINR;
  }
  return out;
}
