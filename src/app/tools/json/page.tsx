import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { JsonTool } from "@/features/json-tool/JsonTool";

const tool = getToolBySlug("json")!;

export const metadata = buildToolMetadata(tool);

export default function JsonPage() {
  return (
    <ToolShell
      name={tool.name}
      description={tool.description}
      relatedTools={getRelatedTools("json")}
      guideHref="/tools/json/how-it-works"
      guideLabel="Learn how JSON formatting works"
    >
      <JsonTool />
    </ToolShell>
  );
}