"use client";

import { getOpenTargets, OpenIn } from "@/components/OpenIn";
import { detectContent } from "@/lib/detect";

/**
 * When a tool's output is itself something another tool can open (decoded
 * Base64 that turns out to be JSON, say), offer the next step.
 *
 * Render it unconditionally and pass an empty `text` when there is nothing
 * to examine: the status region must exist before the offer appears for
 * the offer to be announced. Nothing is shown unless the detection is
 * confident and another tool can take the content.
 */
export function NextHop({ text, exclude }: { text: string; exclude: string }) {
  const detection = text ? detectContent(text)[0] : undefined;
  const offer =
    detection &&
    detection.certain &&
    detection.kind !== "text" &&
    getOpenTargets(detection.kind, exclude).length > 0
      ? detection
      : null;

  return (
    <div role="status" className={offer ? undefined : "sr-only"}>
      {offer && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300">
          <span>The output looks like {offer.label}.</span>
          <OpenIn text={text} detection={offer} exclude={exclude} />
        </div>
      )}
    </div>
  );
}
