import Link from "next/link";

import { ProductCard } from "@/components/product/ProductCard";
import { Reveal } from "@/components/ui/Effects";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { Product } from "@/lib/shop";

export function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel = "Tout voir",
}: {
  eyebrow: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 md:mb-9">
      <div>
        <p className="eyebrow mb-2">{eyebrow}</p>
        <h2 className="text-3xl font-bold leading-tight md:text-5xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="group flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-bold text-muted hover:text-gold">
          {linkLabel}
          <ArrowRightIcon width={17} height={17} className="transition group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

export function ProductSection({
  products,
  layout = "grid",
  ...heading
}: {
  products: Product[];
  layout?: "grid" | "rail";
  eyebrow: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  if (!products.length) return null;
  return (
    <section className="shell mt-20 md:mt-28">
      <SectionHeading {...heading} />
      {layout === "grid" ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-x-5">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 70}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 pt-2 md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
          {products.map((p) => (
            <div key={p.id} className="w-[46vw] max-w-64 shrink-0 snap-start md:w-auto md:max-w-none">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
