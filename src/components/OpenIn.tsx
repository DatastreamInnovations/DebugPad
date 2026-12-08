"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ToolBtn } from "@/components/tool-ui";
import type { Detection } from "@/lib/detect";
import { writeHandoff } from "@/lib/handoff";
import { getToolsAccepting, type ContentKind, type ToolMeta } from "@/lib/tools/registry";

/** Tools that can open this kind of content, leaving out the current one. */
export function getOpenTargets(kind: ContentKind, exclude?: string): ToolMeta[] {
  return getToolsAccepting(kind).filter((tool) => tool.slug !== exclude);
}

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
  // The text that could not be handed over. Compared with the current text,
  // so the message goes away as soon as the user pastes something else.
  const [failedText, setFailedText] = useState<string | null>(null);
  const failed = failedText !== null && failedText === text;
  const targets = getOpenTargets(detection.kind, exclude);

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
              setFailedText(text);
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
