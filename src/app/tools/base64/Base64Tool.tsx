"use client";

import { useState } from "react";
import {
  base64EncodeUtf8,
  base64DecodeUtf8,
  gzipThenBase64EncodeUtf8,
  base64DecodeThenGunzipUtf8,
  type Result,
} from "./lib";
import {
  CopyButton,
  SegmentedControl,
  ToolBtn,
  ToolStatus,
  ToolTextarea,
  ToolWorkspace,
} from "@/components/tool-ui";
import { NextHop } from "@/components/NextHop";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useHandoff } from "@/hooks/useHandoff";
import { analytics } from "@/lib/analytics";

type Mode = "base64" | "base64-gzip";
type Direction = "encode" | "decode";

const MODE_OPTIONS = [
  { value: "base64", label: "Base64" },
  { value: "base64-gzip", label: "Base64 + Gzip" },
] as const satisfies readonly { value: Mode; label: string }[];

const DIRECTION_OPTIONS = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
] as const satisfies readonly { value: Direction; label: string }[];

const STATUS_ID = "base64-status";

const SAMPLE_TEXT = "Hello, World! \u{1F30D} \u{2014} DebugPad";

function compute(input: string, mode: Mode, direction: Direction): Result {
  if (!input) return { ok: true, data: "" };
  if (mode === "base64") {
    return direction === "encode"
      ? base64EncodeUtf8(input)
      : base64DecodeUtf8(input);
  }
  return direction === "encode"
    ? gzipThenBase64EncodeUtf8(input)
    : base64DecodeThenGunzipUtf8(input);
}

function getSample(mode: Mode, direction: Direction): string {
  if (direction === "encode") return SAMPLE_TEXT;
  const encoded =
    mode === "base64"
      ? base64EncodeUtf8(SAMPLE_TEXT)
      : gzipThenBase64EncodeUtf8(SAMPLE_TEXT);
  return encoded.ok ? encoded.data : SAMPLE_TEXT;
}

export function Base64Tool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("base64");
  const [direction, setDirection] = useState<Direction>("encode");
  const debouncedInput = useDebouncedValue(input, 500);

  // Text handed over from the home page: encoded data is decoded, and
  // plain text is encoded.
  useHandoff("base64", (handoff) => {
    setInput(handoff.text);
    setMode(handoff.kind === "base64-gzip" ? "base64-gzip" : "base64");
    setDirection(handoff.kind === "text" ? "encode" : "decode");
  });

  const result = compute(input, mode, direction);
  const output = result.ok ? result.data : "";
  const error = result.ok ? null : result.error;
  // Hold the error back until typing pauses, so it is not announced per keystroke.
  const settledError = debouncedInput === input ? error : null;

  function handleSwap() {
    if (!result.ok || !result.data) return;
    analytics.track("base64_swap");
    setInput(result.data);
    setDirection((d) => (d === "encode" ? "decode" : "encode"));
  }

  return (
    <div className="space-y-6">
      {/* Mode + Direction */}
      <div className="flex flex-wrap gap-4">
        <SegmentedControl
          legend="Mode"
          value={mode}
          onChange={(next) => { analytics.track("base64_mode_switch", { mode: next }); setMode(next); }}
          options={MODE_OPTIONS}
        />

        <SegmentedControl
          legend="Direction"
          value={direction}
          onChange={(next) => { analytics.track("base64_direction", { direction: next }); setDirection(next); }}
          options={DIRECTION_OPTIONS}
        />
      </div>

      <ToolWorkspace
        status={
          <ToolStatus id={STATUS_ID} variant={settledError ? "error" : "info"}>
            {settledError ?? "The output updates as you type."}
          </ToolStatus>
        }
        toolbar={
          <>
            <ToolBtn onClick={() => { analytics.track("base64_sample"); setInput(getSample(mode, direction)); }}>
              Sample
            </ToolBtn>
            <ToolBtn
              onClick={handleSwap}
              disabled={!result.ok || !result.data}
              aria-label="Swap input and output"
            >
              Swap &#x2195;
            </ToolBtn>
          </>
        }
        input={
          <ToolTextarea
            id="b64-input"
            label="Input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              direction === "encode"
                ? "Enter text to encode\u2026"
                : "Paste encoded text to decode\u2026"
            }
            rows={10}
            invalid={settledError !== null}
            describedBy={STATUS_ID}
            actions={
              <>
                <CopyButton
                  label="Copy input"
                  getText={() => input}
                  onClick={() => analytics.track("base64_copy", { section: "input" })}
                  disabled={!input}
                />
                <ToolBtn onClick={() => setInput("")} disabled={!input}>
                  Clear
                </ToolBtn>
              </>
            }
          />
        }
        output={
          // Always mounted, so the layout does not jump when a result appears.
          <ToolTextarea
            id="b64-output"
            label="Output"
            value={output}
            readOnly
            rows={10}
            placeholder="The result appears here."
            actions={
              <CopyButton
                label="Copy output"
                getText={() => output}
                onClick={() => analytics.track("base64_copy", { section: "output" })}
                disabled={!output}
              />
            }
          />
        }
      />

      {/* Decoded data is often another format in turn: offer the next step. */}
      {direction === "decode" && output && <NextHop text={output} exclude="base64" />}
    </div>
  );
}
