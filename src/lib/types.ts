// Types partagés client pour les produits
export interface ComplianceBadge {
  code: string;
  label: string;
  detail: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductColor {
  name: string;
  filter: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  priceEur: number;
  compareAtEur: number | null;
  image: string;
  accentColor: string;
  motorPowerW: number;
  maxSpeedKmh: number;
  rangeKm: number;
  batterySpec: string;
  weightKg: number;
  stock: number;
  compliance: ComplianceBadge[];
  specs: ProductSpec[];
  colors: ProductColor[];
  isHero: boolean;
}

export function parseProduct(raw: Record<string, unknown>): Product {
  return {
    ...(raw as unknown as Product),
    compliance: safeParse<ComplianceBadge>(raw.compliance),
    specs: safeParse<ProductSpec>(raw.specs),
    colors: safeParse<ProductColor>(raw.colors),
  };
}

function safeParse<T>(value: unknown): T[] {
  try {
    if (typeof value === "string") return JSON.parse(value) as T[];
    if (Array.isArray(value)) return value as T[];
    return [];
  } catch {
    return [];
  }
}
