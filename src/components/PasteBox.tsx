"use client";

import { useState } from "react";
import { OpenIn } from "@/components/OpenIn";
import { ToolStatus, ToolTextarea } from "@/components/tool-ui";
import { detectContent } from "@/lib/detect";

const STATUS_ID = "paste-status";

/**
 * "Paste anything": recognises a JWT, otpauth URI, JSON, XML or Base64 and
 * offers the matching tool. The text is examined in the browser and only
 * handed to a tool when the user chooses one.
 */
export function PasteBox() {
  const [text, setText] = useState("");
  const detections = detectContent(text);
  const [best, ...others] = detections;
  const confident = best?.certain ?? false;

  return (
    <section aria-labelledby="paste-heading" className="mb-10">
      <h2 id="paste-heading" className="sr-only">
        Start with your data
      </h2>
      <ToolTextarea
        id="paste-input"
        label="Paste a JWT, JSON, XML, Base64 or an otpauth:// URI"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste here and pick a tool\u2026"
        rows={4}
        describedBy={STATUS_ID}
      />
      <div className="mt-3 space-y-3">
        <ToolStatus id={STATUS_ID} variant="info">
          {best &&
            (confident
              ? `Detected: ${best.label}.`
              : best.kind === "text"
                ? "Not recognised as a token or document. It can be encoded as text."
                : `This could be ${best.label}, or plain text. Choose how to open it.`)}
        </ToolStatus>
        {best && (
          <div className="flex flex-wrap items-center gap-2">
            <OpenIn text={text} detection={best} primary />
            {/* Offer the other readings whenever the first is only a guess. */}
            {!confident &&
              others.map((detection) => (
                <OpenIn key={detection.kind} text={text} detection={detection} />
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
