"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { mainImage, unitPrice, type Product, type ProductSummary } from "@/lib/shop";

export type CartItem = {
  key: string;
  productId: number;
  slug: string;
  name: string;
  variant: string;
  price: number;
  image: string | null;
  qty: number;
  available: boolean;
};

type Toast = { id: number; name: string; image: string | null };

type CartApi = {
  ready: boolean;
  items: CartItem[];
  count: number;
  total: number;
  add: (product: ProductSummary | Product, variant: string, qty: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  refresh: () => Promise<void>;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toast: Toast | null;
  dismissToast: () => void;
};

const STORAGE_KEY = "bdss-cart-v1";
const CartContext = createContext<CartApi | null>(null);

function readStorage(): CartItem[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((i) => i && typeof i.productId === "number" && i.qty > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    // Le stockage local n'existe que dans le navigateur : lecture après l'affichage initial.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(readStorage());
    setReady(true);
    const sync = (event: StorageEvent) => event.key === STORAGE_KEY && setItems(readStorage());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* stockage indisponible (navigation privée) */
    }
  }, [items, ready]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const add = useCallback((product: ProductSummary | Product, variant: string, qty: number) => {
    if (!product.available) return;
    const image = "media" in product ? mainImage(product) : product.image;
    const key = `${product.id}:${variant}`;
    setItems((current) => {
      const found = current.find((i) => i.key === key);
      if (found) return current.map((i) => (i.key === key ? { ...i, qty: Math.min(99, i.qty + qty) } : i));
      return [
        ...current,
        {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          variant,
          price: unitPrice(product),
          image,
          qty: Math.min(99, qty),
          available: true,
        },
      ];
    });
    setToast({ id: Date.now(), name: product.name, image });
  }, []);

  /** Met à jour prix et disponibilité depuis la boutique. */
  const refresh = useCallback(async () => {
    const response = await fetch("/api/products", { cache: "no-store" });
    if (!response.ok) return;
    const list = (await response.json()) as ProductSummary[];
    const byId = new Map(list.map((p) => [p.id, p]));
    setItems((current) =>
      current.flatMap((item) => {
        const p = byId.get(item.productId);
        if (!p) return [];
        return [{ ...item, name: p.name, slug: p.slug, price: unitPrice(p), image: p.image, available: p.available }];
      }),
    );
  }, []);

  const api = useMemo<CartApi>(() => {
    const orderable = items.filter((i) => i.available);
    return {
      ready,
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: orderable.reduce((sum, i) => sum + i.price * i.qty, 0),
      add,
      setQty: (key, qty) =>
        setItems((c) => c.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(99, qty)) } : i))),
      remove: (key) => setItems((c) => c.filter((i) => i.key !== key)),
      clear: () => setItems([]),
      refresh,
      drawerOpen,
      openDrawer: () => {
        setToast(null);
        setDrawerOpen(true);
      },
      closeDrawer: () => setDrawerOpen(false),
      toast,
      dismissToast: () => setToast(null),
    };
  }, [items, ready, drawerOpen, toast, add, refresh]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart doit être utilisé dans CartProvider");
  return context;
}

/** Petite vignette qui « vole » jusqu'au panier. */
export function flyToCart(from: Element | null, image: string | null) {
  if (!from || !image || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = [...document.querySelectorAll<HTMLElement>("[data-cart-target]")].find(
    (el) => el.getClientRects().length > 0,
  );
  if (!target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const ghost = document.createElement("img");
  ghost.src = `/_next/image?url=${encodeURIComponent(image)}&w=128&q=75`;
  ghost.alt = "";
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${a.left + a.width / 2 - 40}px`,
    top: `${a.top + a.height / 2 - 40}px`,
    width: "80px",
    height: "80px",
    objectFit: "contain",
    background: "#ede9e2",
    borderRadius: "20px",
    boxShadow: "0 20px 40px -10px rgba(0,0,0,.6), 0 0 30px rgba(242,197,114,.55)",
    zIndex: "100",
    pointerEvents: "none",
  });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(.85)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.2 },
    ],
    { duration: 800, easing: "cubic-bezier(.45,.05,.25,1)" },
  ).onfinish = () => {
    ghost.remove();
    target.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.28)" }, { transform: "scale(1)" }],
      { duration: 360, easing: "ease-out" },
    );
  };
}
