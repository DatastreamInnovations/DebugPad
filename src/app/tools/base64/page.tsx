import { ToolShell } from "@/components/ToolShell";
import { buildToolMetadata } from "@/lib/seo";
import { tools } from "@/lib/tools/registry";
import { Base64Tool } from "./Base64Tool";

const tool = tools.find((t) => t.slug === "base64")!;

export const metadata = buildToolMetadata(tool);

export default function Base64Page() {
  return (
    <ToolShell name={tool.name} description={tool.description}>
      <Base64Tool />
    </ToolShell>
  );
}
