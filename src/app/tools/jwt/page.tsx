import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { JwtTool } from "@/features/jwt-tool/JwtTool";
import { JwtContent, faq } from "./content";

const tool = getToolBySlug("jwt")!;

export const metadata = buildToolMetadata(tool);

export default function JwtPage() {
  return (
    <ToolShell
      slug={tool.slug}
      name={tool.name}
      h1={tool.h1}
      description={tool.description}
      content={<JwtContent />}
      faq={faq}
      relatedTools={getRelatedTools("jwt")}
      guideHref="/tools/jwt/how-it-works"
      guideLabel="Learn how JWT decoding works"
    >
      <JwtTool />
    </ToolShell>
  );
}
