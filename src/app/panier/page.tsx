import type { Metadata } from "next";

import { CartView } from "@/components/cart/CartView";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Mon panier" };

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <div className="shell pt-26 md:pt-32">
      <p className="eyebrow">Commande</p>
      <h1 className="mb-8 mt-2 text-4xl font-extrabold md:text-6xl">Mon panier</h1>
      <CartView settings={settings} />
    </div>
  );
}
