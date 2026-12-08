import Link from "next/link";
import { getLiveTools } from "@/lib/tools/registry";

const LINK_CLASS = "hover:text-gray-700 dark:hover:text-gray-300";

export function SiteFooter() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted">
        <nav
          aria-label="Tools"
          className="flex flex-wrap justify-center gap-x-6 gap-y-2 sm:justify-start"
        >
          {getLiveTools().map((tool) => (
            <Link key={tool.slug} href={`/tools/${tool.slug}`} className={LINK_CLASS}>
              {tool.name}
            </Link>
          ))}
          <Link href="/how-it-works" className={LINK_CLASS}>
            Guides
          </Link>
        </nav>
        <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} DebugPad</p>
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link href="/about" className={LINK_CLASS}>
              About
            </Link>
            <Link href="/privacy" className={LINK_CLASS}>
              Privacy
            </Link>
            <Link href="/terms" className={LINK_CLASS}>
              Terms
            </Link>
            <Link href="/accessibility" className={LINK_CLASS}>
              Accessibility
            </Link>
            <Link href="/contact" className={LINK_CLASS}>
              Contact
            </Link>
            <Link href="/impressum" className={LINK_CLASS}>
              Impressum
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
