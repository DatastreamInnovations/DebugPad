import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { tools } from "@/lib/tools/registry";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "All Tools",
  description: "Browse all available developer tools.",
});

export default function ToolsPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-gray-900">All Tools</h1>
      <p className="mt-2 text-gray-600">
        Browse all available developer tools.
      </p>

      {tools.length > 0 ? (
        <ul className="mt-8 divide-y divide-gray-200">
          {tools.map((tool) => (
            <li key={tool.slug}>
              <Link
                href={`/tools/${tool.slug}`}
                className="flex items-center justify-between py-4 hover:bg-gray-50"
              >
                <div>
                  <h2 className="font-medium text-gray-900">{tool.name}</h2>
                  <p className="text-sm text-gray-500">{tool.description}</p>
                </div>
                <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  {tool.category}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-sm text-gray-500">
          No tools available yet. Check back soon.
        </p>
      )}
    </PageContainer>
  );
}
