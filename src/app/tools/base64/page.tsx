import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { Base64Tool } from "./Base64Tool";

const tool = getToolBySlug("base64")!;

export const metadata = buildToolMetadata(tool);

export default function Base64Page() {
  return (
    <ToolShell
      name={tool.name}
      description={tool.description}
      relatedTools={getRelatedTools("base64")}
      guideHref="/tools/base64/how-it-works"
      guideLabel="Learn how Base64 encoding works"
    >
      <Base64Tool />
    </ToolShell>
  );
}
