// Store business rules in plain JavaScript. The model recommends and explains; it never filters or adds up prices.

export const products = Object.freeze([
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
].map((p) => Object.freeze(p)));

const inr = new Intl.NumberFormat("en-IN");
export const formatINR = (amount) => `INR ${inr.format(amount)}`;

const tokens = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);

/** "16GB" / "16 gb" → 16. Products without a RAM field (accessories) → null. */
export function parseRamGB(ram) {
  const match = /^\s*(\d+)\s*GB\s*$/i.exec(String(ram ?? ""));
  return match ? Number(match[1]) : null;
}

/** What tools return for a product: store facts only, with availability spelled out. */
export function describe(p) {
  return {
    name: p.name,
    category: p.category,
    price: p.price,
    priceFormatted: formatINR(p.price),
    ramGB: parseRamGB(p.ram),
    stock: p.stock,
    available: p.stock > 0,
    availability: p.stock > 0 ? `in stock (${p.stock} units)` : "out of stock",
  };
}

/**
 * Finds one product by name. Exact names win; otherwise a product matches when all of the query's words are in
 * its name ("macbook") or all of its name's words are in the query ("the dell inspiron laptop").
 */
export function findProduct(productName, catalog = products) {
  const query = tokens(productName);
  const exact = catalog.filter((p) => tokens(p.name).join(" ") === query.join(" "));
  const candidates = exact.length
    ? exact
    : catalog.filter((p) => {
        const name = tokens(p.name);
        return query.length > 0 && (query.every((w) => name.includes(w)) || name.every((w) => query.includes(w)));
      });

  if (candidates.length === 1) return { found: true, product: describe(candidates[0]) };
  if (candidates.length > 1) {
    return { found: false, ambiguous: true, message: "Several products match; ask which one.", candidates: candidates.map((p) => p.name) };
  }
  return { found: false, message: `No product named "${productName}" in the store catalogue.`, storeProducts: catalog.map((p) => p.name) };
}

const categoryVariants = (c) => [c, c.replace(/s$/, ""), c.replace(/ies$/, "y"), c.replace(/y$/, "ies"), `${c}s`];

/** Category filter with an inclusive max price and optional minimum RAM. Out-of-stock items stay in, flagged. */
export function filterProducts({ category, maxPrice, minRamGB }, catalog = products) {
  const wanted = categoryVariants(tokens(category).join(" "));
  const known = [...new Set(catalog.map((p) => p.category))];
  const resolved = known.find((c) => wanted.includes(c));
  if (!resolved) return { found: false, message: `No category "${category}" in the store.`, knownCategories: known };

  const matches = catalog
    .filter((p) => p.category === resolved)
    .filter((p) => maxPrice === undefined || p.price <= maxPrice)
    // Items without a RAM spec (accessories) cannot satisfy a RAM requirement.
    .filter((p) => minRamGB === undefined || (parseRamGB(p.ram) ?? -1) >= minRamGB)
    .sort((a, b) => a.price - b.price)
    .map(describe);

  return {
    found: true,
    category: resolved,
    filters: { maxPriceInclusive: maxPrice ?? null, minRamGB: minRamGB ?? null },
    matchCount: matches.length,
    availableCount: matches.filter((p) => p.available).length,
    products: matches,
  };
}

export function checkStock(productName, catalog = products) {
  const result = findProduct(productName, catalog);
  if (!result.found) return result;
  const { name, stock, available, availability } = result.product;
  return { found: true, name, stock, available, availability };
}

/** Bonus: total price of a selection, stock sufficiency per line, and the budget check, all computed here. */
export function calculateBundle({ items, budget }, catalog = products) {
  const lines = [];
  const unresolved = [];
  for (const { productName, quantity = 1 } of items) {
    const result = findProduct(productName, catalog);
    if (!result.found) {
      unresolved.push({ productName, reason: result.ambiguous ? "ambiguous" : "not found", candidates: result.candidates });
      continue;
    }
    const p = result.product;
    lines.push({
      name: p.name,
      quantity,
      unitPrice: p.price,
      lineTotal: p.price * quantity,
      stock: p.stock,
      enoughStock: p.stock >= quantity,
    });
  }
  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const bundle = {
    complete: unresolved.length === 0,
    lines,
    unresolved,
    total,
    totalFormatted: formatINR(total),
    allInStock: lines.every((l) => l.enoughStock),
  };
  if (budget !== undefined) {
    bundle.budget = budget;
    bundle.withinBudget = total <= budget;
    bundle.remainingBudget = budget - total;
    bundle.overBudgetBy = Math.max(0, total - budget);
  }
  return bundle;
}
