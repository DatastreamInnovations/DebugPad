import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { PasteBox } from "@/components/PasteBox";
import { getFeaturedTools } from "@/lib/tools/registry";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/", {
  title: { absolute: "DebugPad — Free Browser-Based Developer Tools" },
  description:
    "Free developer tools that run in your browser: JWT decoder, Base64 encoder with gzip, TOTP generator, JSON formatter, and a JSONPath and XPath tester.",
});

export default function HomePage() {
  const featured = getFeaturedTools();

  return (
    <PageContainer>
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Free browser-based developer tools
        </h1>
        <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">
          Free, fast, client-side developer tools. No ads, no cookies; your
          input stays in your browser.
        </p>
        <p className="mt-3 max-w-3xl text-gray-600 dark:text-gray-400">
          DebugPad is a small set of utilities for everyday debugging:
          decode a JWT, encode or decode Base64 with optional gzip, generate
          TOTP codes from a secret, format and validate JSON, and test
          JSONPath or XPath queries. Each tool has a guide that explains how
          it works.
        </p>
      </div>

      <PasteBox />

      {featured.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((tool) => (
            // The title link covers the whole card (after:inset-0). The guide
            // link sits above it (relative z-10), so both stay clickable
            // without nesting one link inside another.
            <div
              key={tool.slug}
              className="relative flex flex-col rounded-lg border border-gray-200 bg-white p-5 transition-colors hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600 dark:hover:bg-gray-800"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-gray-600 dark:text-gray-400">
                {tool.category}
              </p>
              <h2 className="mt-1 font-semibold text-gray-900 dark:text-gray-100">
                <Link
                  href={`/tools/${tool.slug}`}
                  className="rounded-lg after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-blue-600 dark:focus-visible:after:outline-blue-400"
                >
                  {tool.name}
                </Link>
              </h2>
              <p className="mt-1 flex-1 text-sm text-gray-600 dark:text-gray-400">
                {tool.description}
              </p>
              <p className="mt-3 text-sm">
                <Link
                  href={`/tools/${tool.slug}/how-it-works`}
                  aria-label={`${tool.name}: how it works`}
                  className="relative z-10 text-blue-600 underline hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  How it works
                </Link>
              </p>
            </div>
          ))}
          <div className="relative flex flex-col rounded-lg border border-dashed border-gray-300 p-5 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-900">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              <Link
                href="/tools"
                className="rounded-lg after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-blue-600 dark:focus-visible:after:outline-blue-400"
              >
                All tools
              </Link>
            </h2>
            <p className="mt-1 flex-1 text-sm text-gray-600 dark:text-gray-400">
              Search the full list by name, description or tag.
            </p>
            <p className="mt-3 text-sm">
              <Link
                href="/how-it-works"
                className="relative z-10 text-blue-600 underline hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
              >
                How DebugPad works
              </Link>
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Tools are coming soon. Check back shortly.
        </p>
      )}
    </PageContainer>
  );
}
