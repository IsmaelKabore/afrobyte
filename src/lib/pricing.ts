/**
 * Prix affiché client — même calcul que l'appli
 * (`PricingService.customerDisplayPriceAt`, Flutter) et que le serveur
 * (`functions/orderPricing.js`). Firestore stocke le prix resto (base) ; le
 * client voit base + marge AfroBite, arrondi à la centaine supérieure.
 *
 * La marge se règle depuis le dashboard (`public_config/pricing`, lecture
 * publique) : 5 % par défaut, passage programmé à sa date.
 */
export const DEFAULT_COMMISSION_RATE = 0.05;
export const MAX_COMMISSION_RATE = 0.3;
export const ROUNDING_UNIT = 100;

const PROJECT =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "foodsocialnetwork-74a07";
const API_KEY =
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
  "AIzaSyCl7fBX2VrdNtNk_lS_eatnbdad9_BZDIs";

/** Taux valide (0 ≤ taux ≤ 30 %), arrondi à 4 décimales, ou null. */
export function normalizeRate(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > MAX_COMMISSION_RATE) return null;
  return Math.round(n * 10000) / 10000;
}

type FsValue = Record<string, unknown>;

function num(field: FsValue | undefined): number | null {
  if (!field) return null;
  if ("integerValue" in field) return Number(field.integerValue);
  if ("doubleValue" in field) return Number(field.doubleValue);
  return null;
}

/** Marge en vigueur d'après les champs REST de `public_config/pricing`. */
export function rateFromPricingFields(
  fields: Record<string, FsValue> | null | undefined,
  nowMs = Date.now(),
): number {
  const base = normalizeRate(num(fields?.commissionRate)) ?? DEFAULT_COMMISSION_RATE;
  const scheduled = (fields?.scheduled?.mapValue as { fields?: Record<string, FsValue> } | undefined)?.fields;
  const next = normalizeRate(num(scheduled?.rate));
  const atRaw = scheduled?.at?.timestampValue;
  const at = typeof atRaw === "string" ? Date.parse(atRaw) : NaN;
  if (next != null && Number.isFinite(at) && nowMs >= at) return next;
  return base;
}

/** Marge en vigueur (relue au plus toutes les minutes) ; 5 % si illisible. */
export async function fetchCommissionRate(): Promise<number> {
  const url =
    `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/` +
    `public_config/pricing?key=${API_KEY}`;
  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return DEFAULT_COMMISSION_RATE;
    const doc = (await res.json()) as { fields?: Record<string, FsValue> };
    return rateFromPricingFields(doc.fields);
  } catch {
    return DEFAULT_COMMISSION_RATE;
  }
}

/** Prix client : calcul entier (3 000 F à 10 % = 3 300 F, sans erreur de virgule). */
export function customerDisplayPrice(
  basePrice: number | null | undefined,
  rate: number = DEFAULT_COMMISSION_RATE,
): number {
  if (basePrice == null || Number.isNaN(basePrice) || basePrice <= 0) return 0;
  const bp = Math.round(rate * 10000);
  const hundreds = (basePrice * (10000 + bp)) / (10000 * ROUNDING_UNIT);
  return Math.ceil(hundreds - 1e-9) * ROUNDING_UNIT;
}

export function customerPriceLabel(
  basePrice: number | null | undefined,
  rate: number = DEFAULT_COMMISSION_RATE,
): string | null {
  const n = customerDisplayPrice(basePrice, rate);
  if (n <= 0) return null;
  const formatted = n.toLocaleString("fr-FR").replace(/ /g, " ");
  return `${formatted} FCFA`;
}

export function customerPriceShort(
  basePrice: number | null | undefined,
  rate: number = DEFAULT_COMMISSION_RATE,
): string | null {
  const n = customerDisplayPrice(basePrice, rate);
  if (n <= 0) return null;
  const formatted = n.toLocaleString("fr-FR").replace(/ /g, " ");
  return `${formatted} F`;
}
