import type { ReactNode } from "react";

/** Transition douce à chaque changement de page. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-fade-in">{children}</div>;
}
