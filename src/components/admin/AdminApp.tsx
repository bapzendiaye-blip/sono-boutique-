"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { adminFetch, SessionError, TOKEN_KEY } from "@/components/admin/api";
import { CategoriesPanel, MessagesPanel, OrdersPanel, SettingsPanel, type MessageRow, type OrderRow } from "@/components/admin/Panels";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { ConfirmButton } from "@/components/admin/ui";
import { PlusIcon, SearchIcon } from "@/components/ui/icons";
import {
  formatPrice,
  isCompleteSenegalNumber,
  mainImage,
  normalizeText,
  unitPrice,
  type Category,
  type Product,
  type ShopSettings,
} from "@/lib/shop";

type Data = { products: Product[]; categories: Category[]; settings: ShopSettings; orders: OrderRow[]; messages: MessageRow[] };
type Tab = "products" | "categories" | "settings" | "orders" | "messages";

export function AdminApp({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<Tab>("products");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [password, setPassword] = useState("");
  const [filter, setFilter] = useState("");

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setSignedIn(false);
    setData(null);
  }, []);

  const handleError = useCallback(
    (error: unknown) => {
      if (error instanceof SessionError) logout();
      setNotice({ text: error instanceof Error ? error.message : "Une erreur est survenue.", error: true });
    },
    [logout],
  );

  const load = useCallback(async () => {
    try {
      setData(await adminFetch<Data>("/api/admin/data"));
    } catch (error) {
      handleError(error);
    }
  }, [handleError]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- session lue dans le navigateur
    setSignedIn(Boolean(localStorage.getItem(TOKEN_KEY)));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement des données
    if (signedIn) void load();
  }, [signedIn, load]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const run = async (action: () => Promise<unknown>, success?: string) => {
    try {
      await action();
      if (success) setNotice({ text: success });
      await load();
      router.refresh();
    } catch (error) {
      handleError(error);
    }
  };

  const login = async (event: FormEvent) => {
    event.preventDefault();
    try {
      localStorage.removeItem(TOKEN_KEY);
      const { token } = await adminFetch<{ token: string }>("/api/admin/login", { method: "POST", json: { password } });
      localStorage.setItem(TOKEN_KEY, token);
      setPassword("");
      setNotice(null);
      setSignedIn(true);
    } catch (error) {
      handleError(error);
    }
  };

  const toast = notice && (
    <p
      role="status"
      className={`animate-fade-up fixed bottom-5 left-1/2 z-50 w-max max-w-[92vw] -translate-x-1/2 rounded-full px-5 py-3 text-sm font-bold shadow-xl ${
        notice.error ? "bg-rose-600 text-white" : "bg-aqua text-ink"
      }`}
    >
      {notice.text}
    </p>
  );

  if (!signedIn) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <form onSubmit={login} className="glass animate-fade-up w-full max-w-sm space-y-4 rounded-[2rem] p-7">
          <p className="eyebrow">Espace vendeur</p>
          <h1 className="text-3xl font-bold">Connexion</h1>
          {configured ? (
            <>
              <input type="password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe" autoComplete="current-password" required aria-label="Mot de passe" />
              <button type="submit" className="btn btn-gold w-full" disabled={signedIn === null}>Se connecter</button>
            </>
          ) : (
            <p className="rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-200">
              Pour activer cet espace, ajoutez la variable d&apos;environnement <strong>ADMIN_PASSWORD</strong> (8 caractères minimum) puis redémarrez le site.
            </p>
          )}
          <Link href="/" className="block text-center text-sm text-muted hover:text-cream">← Retour à la boutique</Link>
        </form>
        {toast}
      </main>
    );
  }

  if (!data) {
    return (
      <main className="grid min-h-screen place-items-center text-muted">
        Chargement…
        {toast}
      </main>
    );
  }

  const demoCount = data.products.filter((p) => p.isDemo).length;
  const query = normalizeText(filter);
  const list = data.products.filter((p) => normalizeText(`${p.name} ${p.category?.name ?? ""}`).includes(query));
  const tabs: [Tab, string, number?][] = [
    ["products", "Produits", data.products.length],
    ["categories", "Catégories", data.categories.length],
    ["orders", "Commandes", data.orders.length],
    ["messages", "Messages", data.messages.length],
    ["settings", "Réglages"],
  ];

  return (
    <main className="shell min-h-screen pb-24 pt-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">{data.settings.brandName}</p>
          <h1 className="text-3xl font-extrabold">Espace vendeur</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/" className="btn btn-glass !min-h-11">Voir le site</Link>
          <button type="button" onClick={logout} className="btn btn-glass !min-h-11">Déconnexion</button>
        </div>
      </header>

      {!isCompleteSenegalNumber(data.settings.whatsapp) && (
        <button type="button" onClick={() => setTab("settings")} className="mt-5 w-full rounded-3xl border border-rose-400/40 bg-rose-500/10 p-4 text-left text-sm text-rose-100">
          <strong>Vérifiez votre numéro WhatsApp ({data.settings.whatsapp}).</strong> Il semble incomplet : tant qu&apos;il n&apos;est pas corrigé, les commandes ne vous parviendront pas. Cliquez pour le modifier.
        </button>
      )}

      <nav className="scrollbar-none mt-6 flex gap-2 overflow-x-auto pb-1" aria-label="Sections">
        {tabs.map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setEditing(null);
            }}
            className={`min-h-11 shrink-0 rounded-full px-5 text-sm font-bold transition ${tab === id ? "bg-gold text-ink" : "bg-white/6 hover:bg-white/12"}`}
          >
            {label}
            {count !== undefined && <span className="ml-1.5 opacity-60">{count}</span>}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "products" &&
          (editing ? (
            <ProductEditor
              key={editing === "new" ? "new" : editing.id}
              product={editing === "new" ? null : editing}
              categories={data.categories}
              onCancel={() => setEditing(null)}
              onError={handleError}
              onDone={() => {
                setEditing(null);
                void run(async () => undefined, "Produit enregistré.");
              }}
            />
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-gold" onClick={() => setEditing("new")}>
                  <PlusIcon width={17} height={17} /> Nouveau produit
                </button>
                <label className="relative min-w-52 flex-1">
                  <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                  <input className="field !rounded-full !pl-12" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrer…" aria-label="Filtrer les produits" />
                </label>
                {demoCount > 0 && (
                  <ConfirmButton
                    confirmLabel={`Supprimer ${demoCount} article(s) d'exemple ?`}
                    onConfirm={() => void run(() => adminFetch("/api/admin/demo", { method: "DELETE" }), "Articles d'exemple supprimés.")}
                  >
                    Supprimer les exemples
                  </ConfirmButton>
                )}
              </div>
              {list.map((p) => {
                const image = mainImage(p);
                return (
                  <article key={p.id} className="flex flex-wrap items-center gap-3 rounded-3xl border border-white/8 bg-white/[0.03] p-3">
                    <span className="aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-xl bg-tile">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {image && <img src={image} alt="" className="h-full w-full object-contain" loading="lazy" />}
                    </span>
                    <div className="min-w-32 flex-1">
                      <p className="font-bold">{p.name} {p.isDemo && <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[0.65rem] text-gold">Démo</span>}</p>
                      <p className="text-xs text-muted">{p.category?.name ?? "Sans catégorie"} · {formatPrice(unitPrice(p))}</p>
                    </div>
                    <button
                      type="button"
                      aria-pressed={p.available}
                      onClick={() => void run(() => adminFetch(`/api/admin/products/${p.id}`, { method: "PATCH", json: { available: !p.available } }))}
                      className={`min-h-10 rounded-full px-3.5 text-sm font-bold ${p.available ? "bg-aqua/15 text-aqua" : "bg-rose-500/15 text-rose-200"}`}
                    >
                      {p.available ? "En stock" : "Épuisé"}
                    </button>
                    <button type="button" onClick={() => setEditing(p)} className="min-h-10 rounded-full bg-white/8 px-3.5 text-sm font-bold hover:bg-white/15">
                      Modifier
                    </button>
                    <ConfirmButton onConfirm={() => void run(() => adminFetch(`/api/admin/products/${p.id}`, { method: "DELETE" }), "Produit supprimé.")}>
                      Supprimer
                    </ConfirmButton>
                  </article>
                );
              })}
              {!list.length && <p className="py-8 text-center text-muted">Aucun produit. Ajoutez votre premier article.</p>}
            </div>
          ))}
        {tab === "categories" && <CategoriesPanel categories={data.categories} run={run} />}
        {tab === "settings" && <SettingsPanel settings={data.settings} run={run} />}
        {tab === "orders" && <OrdersPanel orders={data.orders} run={run} />}
        {tab === "messages" && <MessagesPanel messages={data.messages} run={run} />}
      </div>
      {toast}
    </main>
  );
}
