"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ToolBtn } from "@/components/tool-ui";
import type { Detection } from "@/lib/detect";
import { writeHandoff } from "@/lib/handoff";
import { getToolsAccepting } from "@/lib/tools/registry";

/**
 * One button per tool that can open `text` as the detected kind.
 * Navigation happens only on a click, never on detection alone.
 */
export function OpenIn({
  text,
  detection,
  exclude,
  primary = false,
}: {
  text: string;
  detection: Detection;
  /** Slug of the current tool, which is not offered. */
  exclude?: string;
  /** Style the first button as the main action. */
  primary?: boolean;
}) {
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const targets = getToolsAccepting(detection.kind).filter((tool) => tool.slug !== exclude);

  if (targets.length === 0) return null;

  return (
    <>
      {targets.map((tool, index) => (
        <ToolBtn
          key={tool.slug}
          variant={primary && index === 0 ? "primary" : "default"}
          onClick={() => {
            if (writeHandoff({ tool: tool.slug, kind: detection.kind, text })) {
              router.push(`/tools/${tool.slug}`);
            } else {
              setFailed(true);
            }
          }}
        >
          {/* Plain text is not opened but encoded; say so, and keep names distinct. */}
          {detection.kind === "text" ? `Encode with ${tool.name}` : `Open in ${tool.name}`}
        </ToolBtn>
      ))}
      {failed && (
        <span role="alert" className="text-sm">
          This text is too large to hand over. Open the tool and paste it there.
        </span>
      )}
    </>
  );
}
