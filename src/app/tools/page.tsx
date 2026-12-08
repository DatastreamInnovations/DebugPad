import { PageContainer } from "@/components/PageContainer";
import { tools, getCategories } from "@/lib/tools/registry";
import { buildMetadata } from "@/lib/seo";
import { ToolsDirectory } from "./ToolsDirectory";

export const metadata = buildMetadata("/tools", {
  title: "All Tools",
  description:
    "Browse all browser-based developer tools. Search by name, filter by category.",
});

export default function ToolsPage() {
  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">All Tools</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Browser-based developer tools. Search by name, description, or tag.
        </p>
      </div>

      <ToolsDirectory tools={tools} categories={getCategories()} />
    </PageContainer>
  );
}
