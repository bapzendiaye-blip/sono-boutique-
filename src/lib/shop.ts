/** Types et utilitaires partagés entre le serveur et le navigateur. */

export type MediaItem = { type: "image" | "video"; url: string; poster?: string };

export type OrderLine = {
  productId: number;
  name: string;
  variant: string;
  price: number;
  qty: number;
};

export type Product = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  description: string;
  price: number;
  promoPrice: number | null;
  available: boolean;
  variantLabel: string;
  variants: string[];
  media: MediaItem[];
  popular: boolean;
  featured: boolean;
  isDemo: boolean;
  createdAt: string;
  category: { id: number; slug: string; name: string } | null;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  sortOrder: number;
  count: number;
  cover: string | null;
};

export type ShopSettings = {
  brandName: string;
  whatsapp: string;
  phone: string;
  email: string;
  announcement: string;
  deliveryTitle: string;
  deliveryDetails: string;
  logoUrl: string;
  videoUrl: string;
  videoPoster: string;
  videoTitle: string;
};

export const DEFAULT_SETTINGS: ShopSettings = {
  brandName: "bachir.dss",
  whatsapp: "22177511149",
  phone: "+221 77 511 149",
  email: "bapzendiaye@gmail.com",
  announcement: "Livraison gratuite sous 48 h · Commande simple via WhatsApp",
  deliveryTitle: "Livraison gratuite sous 48 h",
  deliveryDetails:
    "La livraison est gratuite et s'effectue sous 48 heures. Après réception de votre message WhatsApp, nous confirmons avec vous le lieu et l'heure de remise.",
  logoUrl: "",
  videoUrl: "",
  videoPoster: "",
  videoTitle: "",
};

export const NEW_PRODUCT_DAYS = 14;

/** Format « 20 000 FCFA », identique sur serveur et navigateur. */
export function formatPrice(amount: number) {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}\u00a0FCFA`;
}

export function hasPromo(p: { price: number; promoPrice: number | null }) {
  return p.promoPrice !== null && p.promoPrice > 0 && p.promoPrice < p.price;
}

export function unitPrice(p: { price: number; promoPrice: number | null }) {
  return hasPromo(p) ? (p.promoPrice as number) : p.price;
}

export function discountPercent(p: { price: number; promoPrice: number | null }) {
  return hasPromo(p) ? Math.round((1 - (p.promoPrice as number) / p.price) * 100) : 0;
}

export function isNewProduct(p: { createdAt: string }) {
  return Date.now() - new Date(p.createdAt).getTime() < NEW_PRODUCT_DAYS * 86_400_000;
}

export function mainImage(p: { media: MediaItem[] }) {
  const image = p.media.find((m) => m.type === "image");
  if (image) return image.url;
  return p.media.find((m) => m.type === "video")?.poster ?? null;
}

/** Version légère d'un produit, pour la recherche, le panier et la vitrine 3D. */
export type ProductSummary = {
  id: number;
  slug: string;
  name: string;
  price: number;
  promoPrice: number | null;
  available: boolean;
  image: string | null;
  category: string;
  variantLabel: string;
  variants: string[];
  isDemo: boolean;
};

export function toSummary(p: Product): ProductSummary {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    promoPrice: p.promoPrice,
    available: p.available,
    image: mainImage(p),
    category: p.category?.name ?? "",
    variantLabel: p.variantLabel,
    variants: p.variants,
    isDemo: p.isDemo,
  };
}

export function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function slugify(value: string) {
  return (
    normalizeText(value)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 80) || "article"
  );
}

/** Un numéro sénégalais complet = 221 suivi de 9 chiffres. */
export function isCompleteSenegalNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  return !digits.startsWith("221") || digits.length === 12;
}
