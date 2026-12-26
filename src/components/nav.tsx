"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [["/", "Tonight"], ["/history", "Our bottles"], ["/taste", "Our tastes"]] as const;

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Main">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
      ))}
    </nav>
  );
}
