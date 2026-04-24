"use client";

import { useState } from "react";
import {
  base64EncodeUtf8,
  base64DecodeUtf8,
  gzipThenBase64EncodeUtf8,
  base64DecodeThenGunzipUtf8,
  type Result,
} from "./lib";
import { ToolBtn, ToolToggle, ToolNotice } from "@/components/tool-ui";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { analytics } from "@/lib/analytics";

type Mode = "base64" | "base64-gzip";
type Direction = "encode" | "decode";

const SAMPLE_TEXT = "Hello, World! \u{1F30D} \u{2014} DebugTools";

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
  const [copiedKey, copy] = useCopyToClipboard();

  const result = compute(input, mode, direction);
  const output = result.ok ? result.data : "";
  const error = result.ok ? null : result.error;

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
        <fieldset>
          <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Mode
          </legend>
          <div
            className="inline-flex overflow-hidden rounded-md border border-gray-300 dark:border-gray-600"
            role="group"
          >
            <ToolToggle
              active={mode === "base64"}
              onClick={() => { analytics.track("base64_mode_switch", { mode: "base64" }); setMode("base64"); }}
            >
              Base64
            </ToolToggle>
            <ToolToggle
              active={mode === "base64-gzip"}
              onClick={() => { analytics.track("base64_mode_switch", { mode: "base64-gzip" }); setMode("base64-gzip"); }}
              divider
            >
              Base64 + Gzip
            </ToolToggle>
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Direction
          </legend>
          <div
            className="inline-flex overflow-hidden rounded-md border border-gray-300 dark:border-gray-600"
            role="group"
          >
            <ToolToggle
              active={direction === "encode"}
              onClick={() => { analytics.track("base64_direction", { direction: "encode" }); setDirection("encode"); }}
            >
              Encode
            </ToolToggle>
            <ToolToggle
              active={direction === "decode"}
              onClick={() => { analytics.track("base64_direction", { direction: "decode" }); setDirection("decode"); }}
              divider
            >
              Decode
            </ToolToggle>
          </div>
        </fieldset>
      </div>

      {/* Input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="b64-input"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Input
          </label>
          <div className="flex gap-2">
            <ToolBtn
              onClick={() => { analytics.track("base64_copy", { section: "input" }); copy(input, "input"); }}
              disabled={!input}
            >
              {copiedKey === "input" ? "Copied!" : "Copy"}
            </ToolBtn>
            <ToolBtn onClick={() => setInput("")} disabled={!input}>
              Clear
            </ToolBtn>
          </div>
        </div>
        <textarea
          id="b64-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            direction === "encode"
              ? "Enter text to encode\u2026"
              : "Paste encoded text to decode\u2026"
          }
          rows={6}
          spellCheck={false}
          className="w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-600 dark:focus:border-blue-400 dark:focus:ring-blue-400"
        />
      </div>

      {/* Middle actions */}
      <div className="flex gap-2">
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
      </div>

      {/* Output */}
      {output && (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="b64-output"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Output
            </label>
            <ToolBtn
              onClick={() => { analytics.track("base64_copy", { section: "output" }); copy(output, "output"); }}
              disabled={!output}
            >
              {copiedKey === "output" ? "Copied!" : "Copy"}
            </ToolBtn>
          </div>
          <textarea
            id="b64-output"
            value={output}
            readOnly
            aria-readonly="true"
            rows={6}
            className="w-full resize-y rounded-md border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>
      )}

      {/* Error */}
      {error && <ToolNotice variant="error">{error}</ToolNotice>}
    </div>
  );
}
