import Link from "next/link";

export function Logo({ name, logoUrl, className = "" }: { name: string; logoUrl?: string; className?: string }) {
  const [main, ...rest] = name.split(".");
  return (
    <Link href="/" className={`group flex items-center gap-2.5 ${className}`} aria-label={`${name}, accueil`}>
      {logoUrl ? (
        // Logo importé depuis l'admin : affiché sans déformation.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={name} className="h-9 w-auto max-w-36 object-contain" />
      ) : (
        <>
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#ffe3ab] via-gold to-[#c9892f] font-display text-lg font-extrabold text-ink shadow-[0_0_24px_-6px_rgba(242,197,114,0.8)] transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
            {name.charAt(0)}
          </span>
          <span className="font-display text-[1.15rem] font-bold tracking-tight">
            {main}
            {rest.length > 0 && <span className="text-gold">.{rest.join(".")}</span>}
          </span>
        </>
      )}
    </Link>
  );
}
