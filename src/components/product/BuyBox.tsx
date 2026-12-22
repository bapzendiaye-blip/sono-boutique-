"use client";

import { useEffect, useRef, useState } from "react";

import { flyToCart, useCart } from "@/components/cart/CartProvider";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { BagIcon, TruckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Sheet } from "@/components/ui/Sheet";
import { discountPercent, formatPrice, hasPromo, mainImage, unitPrice, type Product, type ShopSettings } from "@/lib/shop";

export function BuyBox({ product, settings }: { product: Product; settings: ShopSettings }) {
  const { add } = useCart();
  const [variant, setVariant] = useState(product.variants.length === 1 ? product.variants[0] : "");
  const [qty, setQty] = useState(1);
  const [missing, setMissing] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);
  const actions = useRef<HTMLDivElement>(null);
  const options = useRef<HTMLFieldSetElement>(null);
  const price = unitPrice(product);

  useEffect(() => {
    const node = actions.current;
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      setStickyVisible(rect.bottom < 80 || rect.top > window.innerHeight - 70);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const variantChosen = () => {
    if (!product.variants.length || variant) return true;
    setMissing(true);
    options.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  };

  const addToCart = () => {
    if (!variantChosen()) return;
    add(product, variant, qty);
    flyToCart(document.querySelector("[data-gallery]"), mainImage(product));
  };

  const order = () => variantChosen() && setOrdering(true);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="font-display text-4xl font-bold text-gold">{formatPrice(price)}</p>
        {hasPromo(product) && (
          <>
            <p className="text-lg text-muted line-through">{formatPrice(product.price)}</p>
            <span className="rounded-full bg-rose-600 px-2.5 py-1 text-xs font-extrabold">-{discountPercent(product)}%</span>
          </>
        )}
      </div>
      <p className={`mt-3 flex items-center gap-2 text-sm font-bold ${product.available ? "text-aqua" : "text-rose-300"}`}>
        <span className={`size-2 rounded-full ${product.available ? "bg-aqua shadow-[0_0_10px_2px_rgba(94,230,208,0.7)]" : "bg-rose-400"}`} />
        {product.available ? "Disponible" : "Épuisé pour le moment"}
      </p>

      {product.variants.length > 0 && (
        <fieldset ref={options} className="mt-6">
          <legend className="mb-2.5 text-sm font-bold">
            {product.variantLabel} {variant && <span className="text-muted">: {variant}</span>}
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v}
                type="button"
                data-ripple
                aria-pressed={variant === v}
                onClick={() => {
                  setVariant(v);
                  setMissing(false);
                }}
                className={`relative min-h-11 min-w-12 overflow-hidden rounded-full border px-4 text-sm font-bold transition hover:scale-105 ${
                  variant === v ? "border-gold bg-gold text-ink" : "border-white/15 bg-white/5 hover:border-gold/60"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          {missing && <p className="mt-2 text-sm text-rose-300" role="alert">Choisissez d&apos;abord : {product.variantLabel.toLowerCase()}.</p>}
        </fieldset>
      )}

      <div ref={actions} className="mt-6 space-y-3">
        {product.available ? (
          <>
            <div className="flex gap-3">
              <QuantityStepper value={qty} onChange={setQty} />
              <button type="button" onClick={addToCart} className="btn btn-gold flex-1">
                <BagIcon /> Ajouter au panier
              </button>
            </div>
            <button type="button" onClick={order} className="btn btn-wa w-full">
              <WhatsAppIcon /> Commander via WhatsApp
            </button>
          </>
        ) : (
          <a
            href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Bonjour, le produit « ${product.name} » sera-t-il bientôt disponible ?`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-wa w-full"
          >
            <WhatsAppIcon /> Me renseigner sur WhatsApp
          </a>
        )}
      </div>

      <div className="glass mt-6 flex gap-3 rounded-3xl p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-aqua/15 text-aqua">
          <TruckIcon />
        </span>
        <div>
          <p className="font-bold">{settings.deliveryTitle}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-muted">{settings.deliveryDetails}</p>
        </div>
      </div>

      {product.available && (
        <div
          className={`fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-white/10 bg-night/95 px-3 py-2.5 backdrop-blur-xl transition duration-300 lg:hidden ${
            stickyVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
          }`}
          aria-hidden={!stickyVisible}
        >
          <div className="mx-auto flex max-w-md items-center gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-muted">{product.name}</p>
              <p className="font-extrabold text-gold">{formatPrice(price * qty)}</p>
            </div>
            <button type="button" onClick={order} className="btn btn-wa !min-h-11 !px-3.5" aria-label="Commander via WhatsApp" tabIndex={stickyVisible ? 0 : -1}>
              <WhatsAppIcon />
            </button>
            <button type="button" onClick={addToCart} className="btn btn-gold !min-h-11 !px-4" tabIndex={stickyVisible ? 0 : -1}>
              Ajouter
            </button>
          </div>
        </div>
      )}

      <Sheet open={ordering} onClose={() => setOrdering(false)} title="Commander">
        <p className="mb-4 rounded-2xl bg-white/5 p-3 text-sm">
          <span className="font-bold">{product.name}</span>
          {variant && ` (${variant})`} × {qty}
        </p>
        <CheckoutForm lines={[{ productId: product.id, name: product.name, variant, price, qty }]} settings={settings} />
      </Sheet>
    </div>
  );
}
