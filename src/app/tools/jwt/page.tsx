import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { tools } from "@/lib/tools/registry";
import { JwtTool } from "@/features/jwt-tool/JwtTool";

const tool = tools.find((t) => t.slug === "jwt")!;

export const metadata = buildToolMetadata(tool);

export default function JwtPage() {
  return (
    <ToolShell name={tool.name} description={tool.description}>
      <JwtTool />
    </ToolShell>
  );
}
