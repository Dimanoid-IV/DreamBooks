import Stripe from "stripe";

let client: Stripe | null = null;

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("stripe_not_configured");
  client ??= new Stripe(key, {
    apiVersion: "2026-07-29.dahlia",
    typescript: true,
  });
  return client;
}

export const stripePrices = {
  pdf: process.env.STRIPE_PRICE_PDF || "price_1U3MquB5cDNJjVyP54pKSJ8E",
  print: process.env.STRIPE_PRICE_PRINT || "price_1U3Mr4B5cDNJjVyPXIDfhd2U",
  shipping: process.env.STRIPE_PRICE_UNISEND || "price_1U3Mr3B5cDNJjVyPGxoLMPKL",
} as const;
