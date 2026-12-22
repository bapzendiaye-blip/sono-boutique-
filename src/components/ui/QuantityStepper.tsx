"use client";

import { MinusIcon, PlusIcon } from "@/components/ui/icons";

export function QuantityStepper({
  value,
  onChange,
  small = false,
}: {
  value: number;
  onChange: (value: number) => void;
  small?: boolean;
}) {
  const size = small ? "size-9" : "size-11";
  return (
    <div className="inline-flex items-center rounded-full border border-white/12 bg-white/5 p-0.5">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        className={`${size} grid place-items-center rounded-full transition hover:bg-white/10 active:scale-90 disabled:opacity-30`}
        aria-label="Diminuer la quantité"
      >
        <MinusIcon width={16} height={16} />
      </button>
      <span className="w-8 text-center text-sm font-bold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(99, value + 1))}
        className={`${size} grid place-items-center rounded-full transition hover:bg-white/10 active:scale-90`}
        aria-label="Augmenter la quantité"
      >
        <PlusIcon width={16} height={16} />
      </button>
    </div>
  );
}
