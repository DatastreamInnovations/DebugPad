import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { TotpTool } from "@/features/totp-tool/TotpTool";
import { TotpContent, faq } from "./content";

const tool = getToolBySlug("totp")!;

export const metadata = buildToolMetadata(tool);

export default function TotpPage() {
  return (
    <ToolShell
      slug={tool.slug}
      name={tool.name}
      h1={tool.h1}
      description={tool.description}
      content={<TotpContent />}
      faq={faq}
      relatedTools={getRelatedTools("totp")}
      guideHref="/tools/totp/how-it-works"
      guideLabel="Learn how TOTP codes are computed"
    >
      <TotpTool />
    </ToolShell>
  );
}
