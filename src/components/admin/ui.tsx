"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Suppression en deux temps (sans boîte de dialogue du navigateur). */
export function ConfirmButton({
  children,
  onConfirm,
  className = "",
  confirmLabel = "Confirmer ?",
}: {
  children: ReactNode;
  onConfirm: () => void;
  className?: string;
  confirmLabel?: string;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 3500);
    return () => window.clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      onClick={() => {
        if (!armed) return setArmed(true);
        setArmed(false);
        onConfirm();
      }}
      className={`min-h-10 rounded-full px-3.5 text-sm font-bold transition ${
        armed ? "bg-rose-600 text-white" : "bg-white/6 text-rose-200 hover:bg-rose-500/20"
      } ${className}`}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted/80">{hint}</span>}
    </label>
  );
}
