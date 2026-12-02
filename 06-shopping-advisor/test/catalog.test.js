import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateBundle, checkStock, filterProducts, findProduct, parseRamGB, products } from "../src/catalog.js";
import { calculateBundleTool, filterProductsTool, searchProduct } from "../src/tools.js";

const names = (r) => r.products.map((p) => p.name);

test("product lookup: exact, partial, phrase, unknown, ambiguous", () => {
  assert.equal(findProduct("MacBook Air").product.price, 90000);
  assert.equal(findProduct("macbook").product.name, "MacBook Air");
  assert.equal(findProduct("the Dell Inspiron laptop").product.name, "Dell Inspiron");
  const unknown = findProduct("iPhone 15");
  assert.equal(unknown.found, false);
  assert.equal(unknown.storeProducts.length, 6);
  const twoAsus = [{ name: "ASUS Vivobook", category: "laptop", price: 1, stock: 1 }, { name: "ASUS ROG", category: "laptop", price: 2, stock: 1 }];
  assert.deepEqual(findProduct("asus", twoAsus).candidates, ["ASUS Vivobook", "ASUS ROG"]);
});

test("laptops up to INR 60,000: Lenovo, ASUS and Dell, with Dell flagged out of stock (inclusive max price)", () => {
  const r = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.deepEqual(names(r), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(r.products.find((p) => p.name === "Dell Inspiron").available, false);
  assert.equal(r.availableCount, 2);
});

test("16 GB within INR 60,000: ASUS and Dell match, only ASUS is available", () => {
  const r = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
  assert.deepEqual(names(r), ["ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(r.products.filter((p) => p.available).map((p) => p.name), ["ASUS Vivobook"]);
});

test("price exactly equal to the budget is included; one rupee less is not", () => {
  assert.ok(names(filterProducts({ category: "laptop", maxPrice: 45000 })).includes("Lenovo IdeaPad"));
  assert.deepEqual(names(filterProducts({ category: "laptop", maxPrice: 44999 })), []);
});

test("RAM rules: unmet requirement and accessories without RAM", () => {
  assert.equal(filterProducts({ category: "laptop", minRamGB: 32 }).matchCount, 0);
  assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).matchCount, 0);
  assert.equal(filterProducts({ category: "accessories" }).matchCount, 2);
  assert.equal(parseRamGB("16GB"), 16);
  assert.equal(parseRamGB(" 8 gb "), 8);
  assert.equal(parseRamGB(undefined), null);
  assert.equal(parseRamGB("16"), null);
});

test("category names tolerate plural/singular; unknown category is reported", () => {
  assert.equal(filterProducts({ category: "Laptops" }).category, "laptop");
  assert.equal(filterProducts({ category: "accessory" }).category, "accessories");
  assert.deepEqual(filterProducts({ category: "phones" }).knownCategories, ["laptop", "accessories"]);
});

test("stock check", () => {
  assert.deepEqual(checkStock("Dell Inspiron"), { found: true, name: "Dell Inspiron", stock: 0, available: false, availability: "out of stock" });
  assert.equal(checkStock("ASUS Vivobook").availability, "in stock (5 units)");
});

test("bundle: ASUS + mouse + keyboard is exactly INR 60,000 and fits a 60,000 budget", () => {
  const b = calculateBundle({ items: [{ productName: "ASUS Vivobook" }, { productName: "Logitech Mouse" }, { productName: "Mechanical Keyboard" }], budget: 60000 });
  assert.equal(b.total, 60000);
  assert.equal(b.withinBudget, true);
  assert.equal(b.overBudgetBy, 0);
  assert.equal(b.complete, true);
});

test("bundle: quantities, insufficient stock, unknown items, over budget", () => {
  const b = calculateBundle({
    items: [{ productName: "Logitech Mouse", quantity: 2 }, { productName: "ASUS Vivobook", quantity: 6 }, { productName: "Dell Inspiron" }, { productName: "iPad" }],
    budget: 100000,
  });
  assert.equal(b.lines[0].lineTotal, 3000);
  assert.equal(b.lines[1].enoughStock, false);
  assert.equal(b.allInStock, false);
  assert.equal(b.complete, false);
  assert.equal(b.unresolved[0].productName, "iPad");
  assert.equal(b.total, 3000 + 330000 + 60000);
  assert.equal(b.overBudgetBy, 293000);
});

test("starter catalogue is never mutated", () => {
  assert.ok(Object.isFrozen(products) && Object.isFrozen(products[0]));
});

test("tool schemas reject bad arguments", async () => {
  await assert.rejects(filterProductsTool.invoke({ category: "laptop", maxPrice: -1 }));
  await assert.rejects(filterProductsTool.invoke({ category: "laptop", minRamGB: 0 }));
  await assert.rejects(filterProductsTool.invoke({ category: "laptop", minRamGB: 8.5 }));
  await assert.rejects(filterProductsTool.invoke({ maxPrice: 5 }));
  await assert.rejects(searchProduct.invoke({ productName: "" }));
  await assert.rejects(calculateBundleTool.invoke({ items: [] }));
  await assert.rejects(calculateBundleTool.invoke({ items: [{ productName: "Logitech Mouse", quantity: 0 }] }));
  const ok = JSON.parse(await calculateBundleTool.invoke({ items: [{ productName: "Logitech Mouse" }] }));
  assert.equal(ok.lines[0].quantity, 1, "quantity defaults to 1");
});
