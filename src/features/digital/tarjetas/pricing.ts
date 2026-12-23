import type { NfcPriceTier, NfcQuantity } from "@/types/digital";
import type { CardLevel } from "./types";

/** Renta mensual por tarjeta según cantidad y nivel del diseño; null = «Por cotizar» (siempre en 50+). */
export function unitPrice(tiers: NfcPriceTier[], quantity: NfcQuantity, nivel: CardLevel): number | null {
  const tier = tiers.find((t) => t.quantity === quantity);
  if (!tier || quantity === 50 || tier.quoteOnly) return null;
  return (nivel === "premium" ? tier.premiumUnitPriceCents : tier.unitPriceCents) ?? null;
}
