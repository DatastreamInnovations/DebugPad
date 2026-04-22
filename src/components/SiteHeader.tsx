import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

export function SiteHeader() {
  return (
    <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          DebugTools
        </Link>
        <nav aria-label="Main" className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
          <Link href="/tools" className="hover:text-gray-900 dark:hover:text-gray-100">
            Tools
          </Link>
          <Link href="/how-it-works" className="hover:text-gray-900 dark:hover:text-gray-100">
            How it works
          </Link>
          <Link href="/about" className="hover:text-gray-900 dark:hover:text-gray-100">
            About
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
