import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { DataInspectorTool } from "@/features/data-inspector-tool/DataInspectorTool";
import { DataInspectorContent, faq } from "./content";

const tool = getToolBySlug("data-inspector")!;

export const metadata = buildToolMetadata(tool);

export default function DataInspectorPage() {
  return (
    <ToolShell
      slug={tool.slug}
      name={tool.name}
      h1={tool.h1}
      description={tool.description}
      content={<DataInspectorContent />}
      faq={faq}
      relatedTools={getRelatedTools("data-inspector")}
      guideHref="/tools/data-inspector/how-it-works"
      guideLabel="Learn how JSON and XML inspection works"
    >
      <DataInspectorTool />
    </ToolShell>
  );
}
