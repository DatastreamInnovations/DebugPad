import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { tools } from "@/lib/tools/registry";
import { DataInspectorTool } from "@/features/data-inspector-tool/DataInspectorTool";

const tool = tools.find((t) => t.slug === "data-inspector")!;

export const metadata = buildToolMetadata(tool);

export default function DataInspectorPage() {
  return (
    <ToolShell name={tool.name} description={tool.description}>
      <DataInspectorTool />
    </ToolShell>
  );
}
