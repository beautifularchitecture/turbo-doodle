import type { ReactNode } from "react";

/** The red velvet band behind the menu and the heading of a page. */
export function PageTop({ children }: { children: ReactNode }) {
  return <div className="page-top">{children}</div>;
}
