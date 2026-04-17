import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { JwtTool } from "@/features/jwt-tool/JwtTool";

const tool = getToolBySlug("jwt")!;

export const metadata = buildToolMetadata(tool);

export default function JwtPage() {
  return (
    <ToolShell
      name={tool.name}
      description={tool.description}
      relatedTools={getRelatedTools("jwt")}
    >
      <JwtTool />
    </ToolShell>
  );
}
