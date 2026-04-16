"use client";

import { useState } from "react";
import {
  base64EncodeUtf8,
  base64DecodeUtf8,
  gzipThenBase64EncodeUtf8,
  base64DecodeThenGunzipUtf8,
  type Result,
} from "./lib";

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
  const [copied, setCopied] = useState<"input" | "output" | null>(null);

  const result = compute(input, mode, direction);
  const output = result.ok ? result.data : "";
  const error = result.ok ? null : result.error;

  async function handleCopy(text: string, source: "input" | "output") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(source);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard API unavailable
    }
  }

  function handleSwap() {
    if (!result.ok || !result.data) return;
    setInput(result.data);
    setDirection((d) => (d === "encode" ? "decode" : "encode"));
  }

  function handleClear() {
    setInput("");
  }

  function handleSample() {
    setInput(getSample(mode, direction));
  }

  return (
    <div className="space-y-6">
      {/* Mode + Direction */}
      <div className="flex flex-wrap gap-4">
        <fieldset>
          <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-500">
            Mode
          </legend>
          <div
            className="inline-flex overflow-hidden rounded-md border border-gray-300"
            role="group"
          >
            <Toggle
              active={mode === "base64"}
              onClick={() => setMode("base64")}
            >
              Base64
            </Toggle>
            <Toggle
              active={mode === "base64-gzip"}
              onClick={() => setMode("base64-gzip")}
              divider
            >
              Base64 + Gzip
            </Toggle>
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-500">
            Direction
          </legend>
          <div
            className="inline-flex overflow-hidden rounded-md border border-gray-300"
            role="group"
          >
            <Toggle
              active={direction === "encode"}
              onClick={() => setDirection("encode")}
            >
              Encode
            </Toggle>
            <Toggle
              active={direction === "decode"}
              onClick={() => setDirection("decode")}
              divider
            >
              Decode
            </Toggle>
          </div>
        </fieldset>
      </div>

      {/* Input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="b64-input"
            className="text-sm font-medium text-gray-700"
          >
            Input
          </label>
          <div className="flex gap-2">
            <Btn
              onClick={() => handleCopy(input, "input")}
              disabled={!input}
            >
              {copied === "input" ? "Copied!" : "Copy"}
            </Btn>
            <Btn onClick={handleClear} disabled={!input}>
              Clear
            </Btn>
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
          className="w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Middle actions */}
      <div className="flex gap-2">
        <Btn onClick={handleSample}>Sample</Btn>
        <Btn
          onClick={handleSwap}
          disabled={!result.ok || !result.data}
          aria-label="Swap input and output"
        >
          Swap \u2195
        </Btn>
      </div>

      {/* Output */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="b64-output"
            className="text-sm font-medium text-gray-700"
          >
            Output
          </label>
          <Btn
            onClick={() => handleCopy(output, "output")}
            disabled={!output}
          >
            {copied === "output" ? "Copied!" : "Copy"}
          </Btn>
        </div>
        <textarea
          id="b64-output"
          value={output}
          readOnly
          aria-readonly="true"
          rows={6}
          className="w-full resize-y rounded-md border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Error */}
      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Privacy note */}
      <p className="text-xs text-gray-400">
        All processing happens locally in your browser. No data is sent to any
        server.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Private sub-components                                            */
/* ------------------------------------------------------------------ */

function Toggle({
  active,
  onClick,
  divider,
  children,
}: {
  active: boolean;
  onClick: () => void;
  divider?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-gray-900 text-white"
          : "bg-white text-gray-700 hover:bg-gray-50",
        divider ? "border-l border-gray-300" : "",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function Btn(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
    />
  );
}
