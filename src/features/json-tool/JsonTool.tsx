"use client";

import { useState } from "react";
import { validateJson, formatJson, minifyJson } from "./lib";
import type { JsonResult } from "./lib";
import { CopyButton, ToolBtn, ToolStatus, ToolTextarea } from "@/components/tool-ui";
import { analytics } from "@/lib/analytics";

const SAMPLE_JSON = `{
  "store": {
    "name": "DebugPad Books",
    "books": [
      { "title": "The Art of Debugging", "author": "Alice", "year": 2020, "price": 29.99 },
      { "title": "Clean Code", "author": "Bob", "year": 2008, "price": 34.99 }
    ],
    "open": true
  }
}`;

const STATUS_ID = "json-status";

export function JsonTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<JsonResult | null>(null);
  // Bumped on every action so a repeated, identical result is announced again.
  const [runCount, setRunCount] = useState(0);

  function report(result: JsonResult) {
    setStatus(result);
    setRunCount((n) => n + 1);
  }

  function handleFormat() {
    const result = formatJson(input);
    analytics.track("json_format", { success: result.ok });
    if (result.ok) {
      setOutput(result.data);
      report({ ok: true, data: "Valid JSON \u2014 formatted" });
    } else {
      setOutput("");
      report(result);
    }
  }

  function handleMinify() {
    const result = minifyJson(input);
    analytics.track("json_minify", { success: result.ok });
    if (result.ok) {
      setOutput(result.data);
      report({ ok: true, data: "Valid JSON \u2014 minified" });
    } else {
      setOutput("");
      report(result);
    }
  }

  function handleValidate() {
    const result = validateJson(input);
    analytics.track("json_validate", { success: result.ok });
    report(result);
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
  const hasError = status !== null && !status.ok;

  return (
    <div className="space-y-6">
      <ToolTextarea
        id="json-input"
        label="JSON Input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste JSON here…"
        rows={10}
        invalid={hasError}
        describedBy={STATUS_ID}
        actions={
          <>
            <CopyButton
              label="Copy input"
              getText={() => input}
              onClick={() => analytics.track("json_copy", { section: "input" })}
              disabled={!hasInput}
            />
            <ToolBtn onClick={handleClear} disabled={!hasInput && !hasOutput}>
              Clear
            </ToolBtn>
          </>
        }
      />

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

      <ToolStatus
        id={STATUS_ID}
        variant={status?.ok ? "success" : "error"}
        announceKey={runCount}
      >
        {status && (status.ok ? status.data : status.error)}
      </ToolStatus>

      {hasOutput && (
        <ToolTextarea
          id="json-output"
          label="Output"
          value={output}
          readOnly
          rows={10}
          actions={
            <CopyButton
              label="Copy output"
              getText={() => output}
              onClick={() => analytics.track("json_copy", { section: "output" })}
            />
          }
        />
      )}
    </div>
  );
}
