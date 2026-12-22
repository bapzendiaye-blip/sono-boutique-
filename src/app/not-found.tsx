import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell flex min-h-[70vh] flex-col items-center justify-center pt-24 text-center">
      <p className="font-display text-8xl font-extrabold text-gold">404</p>
      <h1 className="mt-4 text-3xl font-bold">Cette page n&apos;existe pas</h1>
      <p className="mt-2 text-muted">L&apos;article a peut-être été retiré de la boutique.</p>
      <Link href="/boutique" className="btn btn-gold mt-7">Retour à la boutique</Link>
    </div>
  );
}
