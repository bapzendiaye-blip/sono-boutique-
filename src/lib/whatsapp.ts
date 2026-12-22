import { formatPrice } from "@/lib/shop";

export type Customer = { name: string; phone: string; address: string; note: string };

export function whatsappUrl(number: string, message?: string) {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

/** WhatsApp affiche mal certaines espaces insécables : on les normalise. */
const plain = (value: string) => value.replace(/[\u00a0\u202f]/g, " ");

export function orderMessage(options: {
  brand: string;
  reference: string;
  customer: Customer;
  lines: { name: string; variant: string; price: number; qty: number }[];
}) {
  const { brand, reference, customer, lines } = options;
  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);

  const items = lines.map((l, i) => {
    const variant = l.variant ? ` (${l.variant})` : "";
    return `${i + 1}. *${l.name}*${variant}\n    ${l.qty} × ${formatPrice(l.price)} = ${formatPrice(l.price * l.qty)}`;
  });

  return plain(
    [
      `Bonjour ${brand} 👋`,
      "Je souhaite passer la commande suivante :",
      "",
      ...items,
      "",
      `Sous-total : ${formatPrice(total)}`,
      "Livraison : gratuite (sous 48 h)",
      `*TOTAL : ${formatPrice(total)}*`,
      "",
      "*Mes informations de livraison*",
      `👤 Nom : ${customer.name.trim()}`,
      `📞 Téléphone : ${customer.phone.trim()}`,
      `📍 Adresse : ${customer.address.trim()}`,
      ...(customer.note.trim() ? [`📝 Note : ${customer.note.trim()}`] : []),
      "",
      `Référence : ${reference}`,
      "Merci !",
    ].join("\n"),
  );
}

export function newReference() {
  const stamp = Date.now().toString(36).slice(-4);
  const random = Math.random().toString(36).slice(2, 5);
  return `BD-${stamp}${random}`.toUpperCase();
}
