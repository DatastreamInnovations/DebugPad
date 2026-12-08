"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV_LINKS = [
  { href: "/tools", label: "Tools" },
  { href: "/how-it-works", label: "Guides" },
  { href: "/about", label: "About" },
];

const NAV_LINK_CLASS =
  "whitespace-nowrap hover:text-gray-900 aria-[current=page]:font-medium aria-[current=page]:text-gray-900 dark:hover:text-gray-100 dark:aria-[current=page]:text-gray-100";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          DebugPad
        </Link>
        <nav
          aria-label="Main"
          className="flex items-center gap-3 text-sm text-gray-600 sm:gap-6 dark:text-gray-400"
        >
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={NAV_LINK_CLASS}
            >
              {label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
