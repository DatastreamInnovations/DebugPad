import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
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

      {featured.length > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="rounded-lg border border-gray-200 bg-white p-5 transition-colors hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600 dark:hover:bg-gray-800"
              >
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-600">
                  {tool.category}
                </p>
                <h2 className="mt-1 font-semibold text-gray-900 dark:text-gray-100">
                  {tool.name}
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {tool.description}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/tools"
              className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
            >
              Browse all tools &rarr;
            </Link>
          </div>

          <section className="mt-10">
            <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">Guides</h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {featured.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/tools/${tool.slug}/how-it-works`}
                    className="text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    {tool.name}: how it works
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/how-it-works"
                  className="text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  How DebugPad works
                </Link>
              </li>
            </ul>
          </section>
        </>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Tools are coming soon. Check back shortly.
        </p>
      )}
    </PageContainer>
  );
}
