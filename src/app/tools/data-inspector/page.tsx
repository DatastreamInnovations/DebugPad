import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { DataInspectorTool } from "@/features/data-inspector-tool/DataInspectorTool";

const tool = getToolBySlug("data-inspector")!;

export const metadata = buildToolMetadata(tool);

export default function DataInspectorPage() {
  return (
    <ToolShell
      name={tool.name}
      description={tool.description}
      relatedTools={getRelatedTools("data-inspector")}
      guideHref="/tools/data-inspector/how-it-works"
      guideLabel="Learn how JSON and XML inspection works"
    >
      <DataInspectorTool />
    </ToolShell>
  );
}
