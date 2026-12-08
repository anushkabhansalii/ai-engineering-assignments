import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { searchProduct, filterProducts, checkStock, calculateBundle } from "./catalogService.js";
import { CATEGORIES } from "./catalog.js";

const log = (name, input, output) => console.log(`[tool] ${name}(${JSON.stringify(input)}) -> ${JSON.stringify(output).slice(0, 300)}`);

export const searchProductTool = tool(
  async ({ productName }) => {
    const out = searchProduct(productName);
    log("search_product", { productName }, out);
    return JSON.stringify(out);
  },
  {
    name: "search_product",
    description: "Look up a specific product in OUR store by name. Returns store price (INR), RAM, category and stock. Use for questions about a named product.",
    schema: z.object({ productName: z.string().trim().min(1).max(100).describe("Product name, for example 'MacBook Air'") }),
  },
);

export const filterProductsTool = tool(
  async (input) => {
    const out = filterProducts(input);
    log("filter_products", input, out);
    return JSON.stringify(out);
  },
  {
    name: "filter_products",
    description:
      `List OUR store products in a category, optionally under a maximum price (inclusive) and with a minimum RAM. Categories: ${CATEGORIES.join(", ")}. ` +
      "Results include stock; products with inStock=false cannot be bought right now.",
    schema: z.object({
      category: z.string().trim().min(1).max(50).describe(`One of: ${CATEGORIES.join(", ")}`),
      maxPrice: z.number().finite().nonnegative().optional().describe("Maximum price in INR, inclusive"),
      minRamGB: z.number().finite().positive().max(256).optional().describe("Minimum RAM in GB, for example 16"),
    }),
  },
);

export const checkStockTool = tool(
  async ({ productName }) => {
    const out = checkStock(productName);
    log("check_stock", { productName }, out);
    return JSON.stringify(out);
  },
  {
    name: "check_stock",
    description: "Check whether a product is available to buy in OUR store right now.",
    schema: z.object({ productName: z.string().trim().min(1).max(100).describe("Product name") }),
  },
);

export const calculateBundleTool = tool(
  async (input) => {
    const out = calculateBundle(input);
    log("calculate_bundle_price", input, out);
    return JSON.stringify(out);
  },
  {
    name: "calculate_bundle_price",
    description: "Calculate the exact combined store price of several products (with quantities) and check it against an optional budget. Use this instead of adding prices yourself.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().trim().min(1).max(100),
            quantity: z.number().int().positive().max(100).default(1),
          }),
        )
        .min(1)
        .max(20),
      budget: z.number().finite().nonnegative().optional().describe("Budget in INR"),
    }),
  },
);

export const customTools = [searchProductTool, filterProductsTool, checkStockTool, calculateBundleTool];
