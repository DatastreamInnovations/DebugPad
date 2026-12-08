"use client";

import { OpenIn } from "@/components/OpenIn";
import { ToolNotice } from "@/components/tool-ui";
import { detectContent } from "@/lib/detect";

/**
 * When a tool's output is itself something another tool can open (decoded
 * Base64 that turns out to be JSON, say), offer the next step. Shown only
 * for a confident detection; plain text is not worth a suggestion.
 */
export function NextHop({ text, exclude }: { text: string; exclude: string }) {
  const detection = detectContent(text)[0];
  if (!detection || !detection.certain || detection.kind === "text") return null;

  return (
    <ToolNotice variant="info">
      <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span>The output looks like {detection.label}.</span>
        <OpenIn text={text} detection={detection} exclude={exclude} />
      </span>
    </ToolNotice>
  );
}
