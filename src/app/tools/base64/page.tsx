import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { Base64Tool } from "./Base64Tool";
import { Base64Content, faq } from "./content";

const tool = getToolBySlug("base64")!;

export const metadata = buildToolMetadata(tool);

export default function Base64Page() {
  return (
    <ToolShell
      slug={tool.slug}
      name={tool.name}
      h1={tool.h1}
      description={tool.description}
      content={<Base64Content />}
      faq={faq}
      relatedTools={getRelatedTools("base64")}
      guideHref="/tools/base64/how-it-works"
      guideLabel="Learn how Base64 encoding works"
    >
      <Base64Tool />
    </ToolShell>
  );
}
