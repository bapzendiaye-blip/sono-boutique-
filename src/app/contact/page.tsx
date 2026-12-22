import type { Metadata } from "next";

import { ContactForm } from "@/components/contact/ContactForm";
import { ArrowRightIcon, MailIcon, PhoneIcon, TruckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { getSettings } from "@/lib/data";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const settings = await getSettings();
  const channels = [
    { icon: WhatsAppIcon, label: "WhatsApp", value: settings.phone, href: whatsappUrl(settings.whatsapp), tone: "bg-wa/15 text-wa" },
    { icon: PhoneIcon, label: "Téléphone", value: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, "")}`, tone: "bg-gold/15 text-gold" },
    { icon: MailIcon, label: "E-mail", value: settings.email, href: `mailto:${settings.email}`, tone: "bg-iris/20 text-iris" },
  ];

  return (
    <div className="shell pt-26 md:pt-32">
      <p className="eyebrow">Contact</p>
      <h1 className="mt-2 text-4xl font-extrabold md:text-6xl">Parlons-nous</h1>
      <p className="mt-3 max-w-xl text-muted">Une question sur un article, une commande ou la livraison ? Choisissez le moyen qui vous convient.</p>

      <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-3">
          {channels.map(({ icon: Icon, label, value, href, tone }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("https") ? "_blank" : undefined}
              rel="noopener noreferrer"
              data-ripple
              className="glass group relative flex items-center gap-4 overflow-hidden rounded-3xl p-4 transition duration-300 hover:scale-[1.02] hover:brightness-125"
            >
              <span className={`grid size-14 shrink-0 place-items-center rounded-2xl transition group-hover:scale-110 ${tone}`}>
                <Icon width={26} height={26} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold uppercase tracking-widest text-muted">{label}</span>
                <span className="block break-all font-bold">{value}</span>
              </span>
              <ArrowRightIcon className="shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-gold" />
            </a>
          ))}
          <div className="flex gap-4 rounded-3xl border border-aqua/20 bg-aqua/8 p-5">
            <TruckIcon className="shrink-0 text-aqua" />
            <div>
              <p className="font-bold">{settings.deliveryTitle}</p>
              <p className="mt-1 text-sm text-muted">{settings.deliveryDetails}</p>
            </div>
          </div>
        </div>
        <ContactForm whatsapp={settings.whatsapp} />
      </div>
    </div>
  );
}
