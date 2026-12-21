import Link from "next/link";
import type { ReactNode } from "react";

export function ButtonLink({ href, children, variant = "primary", className = "", native = false }: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "outline" | "gold" | "light";
  className?: string;
  native?: boolean;
}) {
  const classes = `button button--${variant} ${className}`;
  // Native fragment navigation also scrolls when the current hash is selected again.
  return native
    ? <a href={href} className={classes}>{children}</a>
    : <Link href={href} className={classes}>{children}</Link>;
}
