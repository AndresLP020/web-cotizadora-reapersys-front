import { cacheLife } from "next/cache";
import { formatMoney } from "@/lib/format";
import { getPackages } from "@/services/catalog";
import type { PackageCategory } from "@/types/catalog";

type PricedCategory = Extract<PackageCategory, "web" | "ecommerce" | "pos">;
export type ServicePrices = Record<PricedCategory, string>;

/** Respaldo si la API de paquetes no responde (p. ej. al compilar). */
const FALLBACK: ServicePrices = { web: "$3,499", ecommerce: "$14,999", pos: "$18,000" };

/**
 * «Desde» de cada línea: el menor precio aprobado de sus paquetes en la API.
 * Cacheado para que la página siga prerenderizada; se actualiza sola cada pocos minutos.
 */
export async function getServicePrices(): Promise<ServicePrices> {
  "use cache";
  cacheLife("minutes");
  const result = await getPackages();
  if (result.status !== "ok") return FALLBACK;

  const lowest = (category: PricedCategory) => {
    const amounts = result.items
      .filter((p) => p.category === category && !p.pricing.pendingPricing && p.pricing.amountCents !== null)
      .map((p) => p.pricing.amountCents as number);
    return amounts.length ? formatMoney(Math.min(...amounts)) : FALLBACK[category];
  };
  return { web: lowest("web"), ecommerce: lowest("ecommerce"), pos: lowest("pos") };
}
