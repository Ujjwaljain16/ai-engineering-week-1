import { tool } from "langchain";
import * as z from "zod";
import { calculateBundle, checkStock, filterProducts, findProduct } from "./catalog.js";

const json = (value) => JSON.stringify(value);
const productName = z.string().trim().min(1).max(100);

export const searchProduct = tool(async ({ productName: name }) => json(findProduct(name)), {
  name: "search_product",
  description:
    "Looks up one product in OUR store catalogue by name and returns its store price (INR), RAM, stock and availability. " +
    "Use it for questions about a specific product we sell. It knows nothing about other retailers.",
  schema: z.object({ productName: productName.describe('Product name, for example "MacBook Air" or "ASUS Vivobook".') }),
});

export const filterProductsTool = tool(async (args) => json(filterProducts(args)), {
  name: "filter_products",
  description:
    "Lists OUR store products in a category, optionally within a maximum price (inclusive) and with at least some RAM. " +
    "Results include out-of-stock items, flagged available=false.",
  schema: z.object({
    category: z.string().trim().min(1).max(50).describe('Store category: "laptop" or "accessories".'),
    maxPrice: z.number().nonnegative().max(10_000_000).optional().describe("Maximum price in INR, inclusive."),
    minRamGB: z.number().int().positive().max(1024).optional().describe("Minimum RAM in GB, for example 16."),
  }),
});

export const checkStockTool = tool(async ({ productName: name }) => json(checkStock(name)), {
  name: "check_stock",
  description: "Checks whether one product is in stock in OUR store right now and how many units are left.",
  schema: z.object({ productName: productName.describe("Product name to check.") }),
});

export const calculateBundleTool = tool(async (args) => json(calculateBundle(args)), {
  name: "calculate_bundle",
  description:
    "Adds up the store price of several selected products (with quantities), checks stock for each, and optionally " +
    "compares the total with a budget. Use it instead of adding prices yourself.",
  schema: z.object({
    items: z
      .array(z.object({
        productName: productName.describe("Product name."),
        // .optional() rather than .default(1): a Zod default would be declared to Gemini as a required field.
        quantity: z.number().int().min(1).max(20).optional().describe("How many units; defaults to 1."),
      }))
      .min(1)
      .max(10),
    budget: z.number().nonnegative().max(10_000_000).optional().describe("Optional budget in INR to compare against."),
  }),
});

export const storeTools = [searchProduct, filterProductsTool, checkStockTool, calculateBundleTool];
