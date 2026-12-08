"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getLiveTools } from "@/lib/tools/registry";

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
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="font-mono text-lg font-semibold text-ink">
          debugpad
          {/* Decorative caret; does not blink. */}
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-signal"
          />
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
      {/* One-click switch between tools from any page. Plain links: no
          script, no focus trap. Scrolls sideways on narrow screens. */}
      <nav
        aria-label="Tool switcher"
        className="border-t border-line"
      >
        <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 py-1 text-sm text-muted">
          {getLiveTools().map((tool) => {
            const href = `/tools/${tool.slug}`;
            return (
              <li key={tool.slug}>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className="block whitespace-nowrap rounded-md px-2 py-1.5 font-mono -outline-offset-2 hover:bg-sunken hover:text-ink aria-[current=page]:bg-sunken aria-[current=page]:font-medium aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-2px_0_var(--signal)]"
                >
                  {tool.shortName}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
