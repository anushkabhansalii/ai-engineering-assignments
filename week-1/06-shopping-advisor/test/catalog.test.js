import { test } from "node:test";
import assert from "node:assert/strict";
import { searchProduct, filterProducts, checkStock, calculateBundle, parseRamGB } from "../src/catalogService.js";
import { searchProductTool, filterProductsTool, checkStockTool, calculateBundleTool } from "../src/tools.js";

const names = (r) => r.products.map((p) => p.name);

test("MacBook Air price is INR 90,000", () => {
  assert.equal(searchProduct("MacBook Air").matches[0].priceINR, 90000);
  assert.equal(searchProduct("  macbook   AIR ").matches[0].priceINR, 90000);
  assert.equal(searchProduct("macbook").matches[0].name, "MacBook Air");
});

test("laptops <= 60000 are Lenovo, ASUS and Dell, with Dell out of stock (inclusive max)", () => {
  const r = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.deepEqual(names(r), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(r.products.find((p) => p.name === "Dell Inspiron").inStock, false);
  assert.deepEqual(names(filterProducts({ category: "laptop", maxPrice: 59999 })), ["Lenovo IdeaPad", "ASUS Vivobook"]);
});

test("16GB within 60000: ASUS (in stock) and Dell (out of stock); only ASUS is purchasable", () => {
  const r = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
  assert.deepEqual(names(r), ["ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(r.products.filter((p) => p.inStock).map((p) => p.name), ["ASUS Vivobook"]);
});

test("RAM parsing and accessories without RAM", () => {
  assert.equal(parseRamGB("16GB"), 16);
  assert.equal(parseRamGB("8 gb"), 8);
  assert.equal(parseRamGB(undefined), null);
  assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
  assert.equal(filterProducts({ category: "Accessories" }).count, 2);
  assert.equal(filterProducts({ category: "laptop", minRamGB: 32 }).count, 0);
  assert.equal(filterProducts({ category: "phones" }).count, 0);
});

test("stock checks", () => {
  assert.equal(checkStock("Dell Inspiron").results[0].status, "Out of stock");
  assert.equal(checkStock("asus vivobook").results[0].available, true);
  assert.equal(checkStock("iPhone").found, false);
  assert.equal(searchProduct("iPhone").found, false);
});

test("bonus bundle: ASUS + mouse + keyboard = 60,000 and fits a 60,000 budget", () => {
  const r = calculateBundle({ items: [{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }, { productName: "Mechanical Keyboard", quantity: 1 }], budget: 60000 });
  assert.equal(r.totalINR, 60000);
  assert.equal(r.withinBudget, true);
  const over = calculateBundle({ items: [{ productName: "Lenovo IdeaPad", quantity: 1 }, { productName: "Dell Inspiron", quantity: 1 }], budget: 100000 });
  assert.equal(over.allItemsPurchasable, false);
  assert.equal(over.withinBudget, false);
  assert.equal(calculateBundle({ items: [{ productName: "Unicorn", quantity: 1 }] }).problems.length, 1);
});

test("tool.invoke validates input with Zod", async () => {
  assert.equal(JSON.parse(await searchProductTool.invoke({ productName: "MacBook Air" })).matches[0].priceINR, 90000);
  assert.equal(JSON.parse(await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 })).count, 2);
  assert.equal(JSON.parse(await checkStockTool.invoke({ productName: "Dell Inspiron" })).results[0].available, false);
  assert.equal(JSON.parse(await calculateBundleTool.invoke({ items: [{ productName: "Logitech Mouse", quantity: 2 }] })).totalINR, 3000);
  await assert.rejects(() => filterProductsTool.invoke({ category: "laptop", maxPrice: -1 }));
  await assert.rejects(() => filterProductsTool.invoke({ category: "laptop", minRamGB: 0 }));
  await assert.rejects(() => filterProductsTool.invoke({ maxPrice: 100 }));
  await assert.rejects(() => searchProductTool.invoke({ productName: "" }));
  await assert.rejects(() => calculateBundleTool.invoke({ items: [] }));
  await assert.rejects(() => calculateBundleTool.invoke({ items: [{ productName: "Mouse", quantity: 0 }] }));
});
