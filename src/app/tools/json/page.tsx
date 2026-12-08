import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { JsonTool } from "@/features/json-tool/JsonTool";
import { JsonContent, faq } from "./content";

const tool = getToolBySlug("json")!;

export const metadata = buildToolMetadata(tool);

export default function JsonPage() {
  return (
    <ToolShell
      slug={tool.slug}
      name={tool.name}
      h1={tool.h1}
      description={tool.description}
      content={<JsonContent />}
      faq={faq}
      relatedTools={getRelatedTools("json")}
      guideHref="/tools/json/how-it-works"
      guideLabel="Learn how JSON formatting works"
    >
      <JsonTool />
    </ToolShell>
  );
}