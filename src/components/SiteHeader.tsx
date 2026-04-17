import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold text-gray-900">
          DebugTools
        </Link>
        <nav aria-label="Main" className="flex items-center gap-6 text-sm text-gray-600">
          <Link href="/tools" className="hover:text-gray-900">
            Tools
          </Link>
          <Link href="/how-it-works" className="hover:text-gray-900">
            How it works
          </Link>
          <Link href="/about" className="hover:text-gray-900">
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}
