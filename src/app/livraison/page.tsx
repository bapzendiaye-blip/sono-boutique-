import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/ui/Effects";
import { ClockIcon, TruckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { getSettings } from "@/lib/data";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Livraison" };

export default async function DeliveryPage() {
  const settings = await getSettings();
  const highlights = [
    { icon: TruckIcon, value: "Gratuite", label: "Aucun frais de livraison ajouté à votre commande." },
    { icon: ClockIcon, value: "48 h", label: "Votre commande est livrée sous 48 heures." },
    { icon: WhatsAppIcon, value: "WhatsApp", label: "Nous confirmons ensemble le lieu et l'heure de remise." },
  ];
  const steps = [
    ["Composez votre panier", "Ajoutez vos articles et ajustez les quantités."],
    ["Indiquez vos informations", "Nom, téléphone et adresse de livraison."],
    ["Envoyez le message WhatsApp", "Il contient déjà le détail et le total de votre commande."],
    ["Confirmation et livraison", "Le vendeur finalise avec vous, puis livre votre colis."],
  ];

  return (
    <div className="shell pt-26 md:pt-32">
      <p className="eyebrow">Informations</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">{settings.deliveryTitle}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{settings.deliveryDetails}</p>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {highlights.map(({ icon: Icon, value, label }, i) => (
          <Reveal key={value} delay={i * 90}>
            <div className="glass group h-full rounded-[2rem] p-7 transition duration-300 hover:-translate-y-1.5 hover:border-aqua/40 hover:brightness-125">
              <span className="grid size-14 place-items-center rounded-2xl bg-aqua/12 text-aqua transition group-hover:scale-110">
                <Icon width={28} height={28} />
              </span>
              <p className="mt-5 font-display text-3xl font-extrabold">{value}</p>
              <p className="mt-2 text-muted">{label}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <h2 className="mt-16 text-3xl font-bold">Comment se passe une commande</h2>
      <ol className="mt-6 space-y-3">
        {steps.map(([title, text], i) => (
          <li key={title} className="flex gap-4 rounded-3xl border border-white/8 bg-white/[0.03] p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold font-display font-extrabold text-ink">{i + 1}</span>
            <div>
              <p className="font-bold">{title}</p>
              <p className="text-sm text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/boutique" className="btn btn-gold">Voir la boutique</Link>
        <a href={whatsappUrl(settings.whatsapp, "Bonjour, j'ai une question sur la livraison.")} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
          <WhatsAppIcon /> Question sur la livraison
        </a>
      </div>
    </div>
  );
}
