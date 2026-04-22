import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-4 py-8 text-sm text-gray-500 dark:text-gray-400 sm:flex-row sm:justify-between">
        <p>&copy; {new Date().getFullYear()} DebugTools</p>
        <nav aria-label="Footer" className="flex gap-6">
          <Link href="/privacy" className="hover:text-gray-700 dark:hover:text-gray-300">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-gray-700 dark:hover:text-gray-300">
            Terms
          </Link>
          <Link href="/contact" className="hover:text-gray-700 dark:hover:text-gray-300">
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}
