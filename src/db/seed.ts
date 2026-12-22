import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { categories, products, settings } from "@/db/schema";
import { DEFAULT_SETTINGS, type MediaItem } from "@/lib/shop";

/**
 * Au tout premier lancement (base vide), on crée quelques articles d'exemple
 * clairement marqués « Démo ». Ils sont supprimables en un clic depuis /admin
 * et ne sont jamais recréés ensuite.
 */

const DEMO_CATEGORIES = [
  { slug: "montres", name: "Montres", tagline: "L'heure avec élégance" },
  { slug: "chaussures", name: "Chaussures", tagline: "Confort et allure au quotidien" },
  { slug: "parfums", name: "Parfums", tagline: "Une signature qui reste" },
  { slug: "sacs-maroquinerie", name: "Sacs & maroquinerie", tagline: "L'essentiel, bien rangé" },
  { slug: "accessoires", name: "Accessoires", tagline: "Le détail qui change tout" },
  { slug: "high-tech", name: "High-tech", tagline: "Le son et les objets malins" },
];

const images = (name: string): MediaItem[] => [
  { type: "image", url: `/demo/${name}.jpg` },
  { type: "image", url: `/demo/${name}-detail.jpg` },
];

type DemoProduct = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  variantLabel?: string;
  variants?: string[];
  media: MediaItem[];
  popular?: boolean;
  featured?: boolean;
  daysAgo: number;
};

const DEMO_PRODUCTS: DemoProduct[] = [
  {
    slug: "montre-minuit",
    name: "Montre Minuit",
    category: "montres",
    summary: "Cadran noir, index dorés et bracelet marron aspect cuir.",
    description:
      "Une montre épurée au cadran noir mat, relevé par des index et des aiguilles dorés. Le bracelet marron aspect cuir apporte une touche chaleureuse.\n\nSa ligne sobre accompagne aussi bien une tenue habillée qu'un style décontracté. Une idée cadeau simple et élégante.",
    media: images("montre"),
    popular: true,
    featured: true,
    daysAgo: 2,
  },
  {
    slug: "sneakers-dune",
    name: "Sneakers Dune",
    category: "chaussures",
    summary: "Baskets basses blanc et sable, semelle gomme.",
    description:
      "Des baskets basses aux tons blanc et sable, posées sur une semelle couleur gomme. Leur silhouette rétro se marie avec un jean, un chino ou un ensemble.\n\nChoisissez votre pointure avant de commander ; nous la confirmons avec vous sur WhatsApp.",
    variantLabel: "Pointure",
    variants: ["39", "40", "41", "42", "43", "44"],
    media: images("sneaker"),
    popular: true,
    daysAgo: 1,
  },
  {
    slug: "parfum-ambre",
    name: "Parfum Ambre",
    category: "parfums",
    summary: "Flacon ambré au capuchon doré, esprit chaud et raffiné.",
    description:
      "Un flacon rectangulaire aux reflets ambrés, coiffé d'un capuchon doré. Une présence élégante sur une coiffeuse comme dans un sac.\n\nPour connaître les notes olfactives et la contenance, écrivez-nous sur WhatsApp.",
    media: images("parfum"),
    popular: true,
    featured: true,
    daysAgo: 3,
  },
  {
    slug: "sac-medina",
    name: "Sac Médina",
    category: "sacs-maroquinerie",
    summary: "Sac à main structuré couleur camel avec fermoir doré.",
    description:
      "Un sac à main structuré à rabat, dans une teinte camel facile à associer. La poignée arrondie et le fermoir doré lui donnent une allure soignée.\n\nIdéal pour le bureau, les sorties et les grandes occasions.",
    variantLabel: "Couleur",
    variants: ["Camel"],
    media: images("sac"),
    featured: true,
    daysAgo: 5,
  },
  {
    slug: "lunettes-horizon",
    name: "Lunettes Horizon",
    category: "accessoires",
    summary: "Monture écaille et verres fumés dégradés.",
    description:
      "Des lunettes de soleil à monture effet écaille et verres bruns dégradés. Une forme intemporelle qui convient à de nombreux visages.\n\nUn accessoire lumineux pour les journées ensoleillées.",
    media: images("lunettes"),
    featured: true,
    daysAgo: 21,
  },
  {
    slug: "casque-onde",
    name: "Casque Onde",
    category: "high-tech",
    summary: "Casque circum-auriculaire graphite aux coussinets moelleux.",
    description:
      "Un casque à arceau dans un coloris graphite mat, avec de larges coussinets qui entourent l'oreille.\n\nPour les détails techniques (connexion, autonomie), contactez-nous avant de commander.",
    media: images("casque"),
    popular: true,
    daysAgo: 30,
  },
  {
    slug: "casquette-foret",
    name: "Casquette Forêt",
    category: "accessoires",
    summary: "Casquette unie vert profond, coupe classique.",
    description:
      "Une casquette unie dans un vert profond, à visière incurvée. Simple et facile à porter avec toutes les tenues.",
    media: images("casquette"),
    daysAgo: 40,
  },
  {
    slug: "portefeuille-nuit",
    name: "Portefeuille Nuit",
    category: "sacs-maroquinerie",
    summary: "Portefeuille noir grainé, format fin.",
    description:
      "Un portefeuille noir au toucher grainé et aux surpiqûres nettes. Son format fin se glisse facilement dans une poche.",
    media: images("portefeuille"),
    daysAgo: 45,
  },
];

async function seed() {
  const existing = await db.select().from(settings).where(eq(settings.key, "seeded"));
  if (existing.length > 0) return;

  await db.transaction(async (tx) => {
    // Empêche deux requêtes simultanées de créer les données en double.
    await tx.execute(sql`select pg_advisory_xact_lock(727001)`);
    const flag = await tx.select().from(settings).where(eq(settings.key, "seeded"));
    if (flag.length > 0) return;

    const inserted = await tx
      .insert(categories)
      .values(DEMO_CATEGORIES.map((c, i) => ({ ...c, sortOrder: i, isDemo: true })))
      .onConflictDoNothing()
      .returning();
    const categoryId = new Map(inserted.map((c) => [c.slug, c.id]));

    await tx
      .insert(products)
      .values(
        DEMO_PRODUCTS.map(({ category, daysAgo, ...p }) => ({
          ...p,
          categoryId: categoryId.get(category) ?? null,
          price: 20_000,
          isDemo: true,
          createdAt: new Date(Date.now() - daysAgo * 86_400_000),
        })),
      )
      .onConflictDoNothing();

    await tx
      .insert(settings)
      .values([
        ...Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value })),
        { key: "seeded", value: "1" },
      ])
      .onConflictDoNothing();
  });
}

let pending: Promise<void> | null = null;

export function ensureSeeded() {
  pending ??= seed().catch((error) => {
    pending = null;
    throw error;
  });
  return pending;
}
