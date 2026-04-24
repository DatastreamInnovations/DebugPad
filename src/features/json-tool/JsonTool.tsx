"use client";

import { useState } from "react";
import { validateJson, formatJson, minifyJson } from "./lib";
import type { JsonResult } from "./lib";
import { ToolBtn, ToolNotice } from "@/components/tool-ui";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { analytics } from "@/lib/analytics";

const SAMPLE_JSON = `{
  "store": {
    "name": "DebugTools Books",
    "books": [
      { "title": "The Art of Debugging", "author": "Alice", "year": 2020, "price": 29.99 },
      { "title": "Clean Code", "author": "Bob", "year": 2008, "price": 34.99 }
    ],
    "open": true
  }
}`;

export function JsonTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<JsonResult | null>(null);
  const [copiedKey, copy] = useCopyToClipboard();

  function handleFormat() {
    const result = formatJson(input);
    analytics.track("json_format", { success: result.ok });
    if (result.ok) {
      setOutput(result.data);
      setStatus({ ok: true, data: "Valid JSON \u2014 formatted" });
    } else {
      setOutput("");
      setStatus(result);
    }
  }

  function handleMinify() {
    const result = minifyJson(input);
    analytics.track("json_minify", { success: result.ok });
    if (result.ok) {
      setOutput(result.data);
      setStatus({ ok: true, data: "Valid JSON \u2014 minified" });
    } else {
      setOutput("");
      setStatus(result);
    }
  }

  function handleValidate() {
    const result = validateJson(input);
    analytics.track("json_validate", { success: result.ok });
    setStatus(result);
    setOutput("");
  }

  function handleClear() {
    setInput("");
    setOutput("");
    setStatus(null);
  }

  function handleSample() {
    analytics.track("json_sample");
    setInput(SAMPLE_JSON);
    setOutput("");
    setStatus(null);
  }

  const hasInput = input.trim().length > 0;
  const hasOutput = output.length > 0;

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="json-input"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            JSON Input
          </label>
          <div className="flex gap-2">
            <ToolBtn
              onClick={() => { analytics.track("json_copy", { section: "input" }); copy(input, "input"); }}
              disabled={!hasInput}
            >
              {copiedKey === "input" ? "Copied!" : "Copy"}
            </ToolBtn>
            <ToolBtn onClick={handleClear} disabled={!hasInput && !hasOutput}>
              Clear
            </ToolBtn>
          </div>
        </div>
        <textarea
          id="json-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste JSON here\u2026"
          rows={10}
          spellCheck={false}
          className="w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-600 dark:focus:border-blue-400 dark:focus:ring-blue-400"
        />
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        <ToolBtn onClick={handleFormat} disabled={!hasInput}>
          Format
        </ToolBtn>
        <ToolBtn onClick={handleMinify} disabled={!hasInput}>
          Minify
        </ToolBtn>
        <ToolBtn onClick={handleValidate} disabled={!hasInput}>
          Validate
        </ToolBtn>
        <ToolBtn onClick={handleSample}>Sample</ToolBtn>
      </div>

      {/* Status message */}
      {status && (
        <ToolNotice variant={status.ok ? "success" : "error"}>
          {status.ok ? status.data : status.error}
        </ToolNotice>
      )}

      {/* Output */}
      {hasOutput && (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="json-output"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Output
            </label>
            <ToolBtn onClick={() => { analytics.track("json_copy", { section: "output" }); copy(output, "output"); }}>
              {copiedKey === "output" ? "Copied!" : "Copy"}
            </ToolBtn>
          </div>
          <textarea
            id="json-output"
            value={output}
            readOnly
            aria-readonly="true"
            rows={10}
            className="w-full resize-y rounded-md border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>
      )}
    </div>
  );
}