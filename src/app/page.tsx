import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { getFeaturedTools } from "@/lib/tools/registry";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Free Client-Side Developer Tools",
  description:
    "Free, fast, client-side developer tools. No tracking, no data sent to servers.",
});

export default function HomePage() {
  const featured = getFeaturedTools();

  return (
    <PageContainer>
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">DebugTools</h1>
        <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">
          Free, fast, client-side developer tools. No tracking, no data sent to
          servers.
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
        </>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Tools are coming soon. Check back shortly.
        </p>
      )}
    </PageContainer>
  );
}
