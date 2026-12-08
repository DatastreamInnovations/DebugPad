import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { TotpTool } from "@/features/totp-tool/TotpTool";

const tool = getToolBySlug("totp")!;

export const metadata = buildToolMetadata(tool);

export default function TotpPage() {
  return (
    <ToolShell
      name={tool.name}
      description={tool.description}
      relatedTools={getRelatedTools("totp")}
      guideHref="/tools/totp/how-it-works"
      guideLabel="Learn how TOTP codes are computed"
    >
      <TotpTool />
    </ToolShell>
  );
}
