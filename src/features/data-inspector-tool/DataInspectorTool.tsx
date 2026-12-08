"use client";

import { useState } from "react";
import type { DataMode, FormatResult, QueryResult } from "./types";
import { validateJson, formatJson, minifyJson, executeJsonPath } from "./json-utils";
import { validateXml, formatXml, minifyXml, executeXPath } from "./xml-utils";
import { ToolBtn, ToolToggle, ToolNotice } from "@/components/tool-ui";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { analytics } from "@/lib/analytics";

const SAMPLE_JSON = `{
  "store": {
    "name": "DebugPad Books",
    "books": [
      { "title": "The Art of Debugging", "author": "Alice", "year": 2020, "price": 29.99 },
      { "title": "Clean Code", "author": "Bob", "year": 2008, "price": 34.99 },
      { "title": "Design Patterns", "author": "Charlie", "year": 1994, "price": 49.99 }
    ],
    "open": true
  }
}`;

const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<store>
  <name>DebugPad Books</name>
  <books>
    <book id="1" year="2020">
      <title>The Art of Debugging</title>
      <author>Alice</author>
      <price>29.99</price>
    </book>
    <book id="2" year="2008">
      <title>Clean Code</title>
      <author>Bob</author>
      <price>34.99</price>
    </book>
    <book id="3" year="1994">
      <title>Design Patterns</title>
      <author>Charlie</author>
      <price>49.99</price>
    </book>
  </books>
</store>`;

const SAMPLE_JSONPATH = "$.store.books[*].title";
const SAMPLE_XPATH = "//book/title/text()";

export function DataInspectorTool() {
  const [mode, setMode] = useState<DataMode>("json");
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [output, setOutput] = useState("");
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [status, setStatus] = useState<FormatResult | null>(null);
  const [copiedKey, copy] = useCopyToClipboard();

  function handleModeSwitch(newMode: DataMode) {
    // Re-selecting the active mode must not discard the user's input.
    if (newMode === mode) return;
    analytics.track("inspector_mode_switch", { mode: newMode });
    setMode(newMode);
    setInput("");
    setQuery("");
    setOutput("");
    setQueryResult(null);
    setStatus(null);
  }

  function handleFormat() {
    const result = mode === "json" ? formatJson(input) : formatXml(input);
    analytics.track("inspector_format", { mode, success: result.ok });
    if (result.ok) {
      setOutput(result.data);
      setStatus({ ok: true, data: `Valid ${mode.toUpperCase()} \u2014 formatted` });
    } else {
      setOutput("");
      setStatus(result);
    }
    setQueryResult(null);
  }

  function handleMinify() {
    const result = mode === "json" ? minifyJson(input) : minifyXml(input);
    analytics.track("inspector_minify", { mode, success: result.ok });
    if (result.ok) {
      setOutput(result.data);
      setStatus({ ok: true, data: `Valid ${mode.toUpperCase()} \u2014 minified` });
    } else {
      setOutput("");
      setStatus(result);
    }
    setQueryResult(null);
  }

  function handleValidate() {
    const result = mode === "json" ? validateJson(input) : validateXml(input);
    analytics.track("inspector_validate", { mode, success: result.ok });
    setStatus(result);
    setOutput("");
    setQueryResult(null);
  }

  function handleRunQuery() {
    const result =
      mode === "json"
        ? executeJsonPath(input, query)
        : executeXPath(input, query);
    analytics.track("inspector_query_run", {
      query_type: mode === "json" ? "jsonpath" : "xpath",
      success: result.ok,
      ...(result.ok ? { match_count: result.count } : {}),
    });
    setQueryResult(result);
    setOutput("");
    setStatus(null);
  }

  function handleSample() {
    analytics.track("inspector_sample", { mode });
    setInput(mode === "json" ? SAMPLE_JSON : SAMPLE_XML);
    setQuery(mode === "json" ? SAMPLE_JSONPATH : SAMPLE_XPATH);
    setOutput("");
    setQueryResult(null);
    setStatus(null);
  }

  function handleClear() {
    setInput("");
    setQuery("");
    setOutput("");
    setQueryResult(null);
    setStatus(null);
  }

  const hasInput = input.trim().length > 0;
  const hasQuery = query.trim().length > 0;
  const hasOutput = output.length > 0;

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <fieldset>
        <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Mode
        </legend>
        <div
          className="inline-flex overflow-hidden rounded-md border border-gray-300 dark:border-gray-600"
          role="group"
        >
          <ToolToggle active={mode === "json"} onClick={() => handleModeSwitch("json")}>
            JSON
          </ToolToggle>
          <ToolToggle active={mode === "xml"} onClick={() => handleModeSwitch("xml")} divider>
            XML
          </ToolToggle>
        </div>
      </fieldset>

      {/* Input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="di-input" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {mode === "json" ? "JSON" : "XML"} Input
          </label>
          <div className="flex gap-2">
            <ToolBtn onClick={() => { analytics.track("inspector_copy", { section: "input" }); copy(input, "input"); }} disabled={!hasInput}>
              {copiedKey === "input" ? "Copied!" : "Copy"}
            </ToolBtn>
            <ToolBtn onClick={handleClear} disabled={!hasInput && !hasOutput}>
              Clear
            </ToolBtn>
          </div>
        </div>
        <textarea
          id="di-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === "json" ? "Paste JSON here\u2026" : "Paste XML here\u2026"}
          rows={8}
          spellCheck={false}
          className="w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:border-blue-400 dark:focus:ring-blue-400"
        />
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        <ToolBtn onClick={handleFormat} disabled={!hasInput}>Format</ToolBtn>
        <ToolBtn onClick={handleMinify} disabled={!hasInput}>Minify</ToolBtn>
        <ToolBtn onClick={handleValidate} disabled={!hasInput}>Validate</ToolBtn>
        <ToolBtn onClick={handleSample}>Sample</ToolBtn>
      </div>

      {/* Query input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="di-query" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {mode === "json" ? "JSONPath" : "XPath"} Expression
          </label>
          <ToolBtn onClick={handleRunQuery} disabled={!hasInput || !hasQuery}>
            Run Query
          </ToolBtn>
        </div>
        <input
          id="di-query"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            // Enter confirms an IME candidate; do not run the query mid-composition.
            // keyCode 229 covers Safari, which reports isComposing=false on that keydown.
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            if (hasInput && hasQuery) handleRunQuery();
          }}
          placeholder={
            mode === "json"
              ? "e.g. $.store.books[*].title"
              : "e.g. //book/title/text()"
          }
          spellCheck={false}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:border-blue-400 dark:focus:ring-blue-400"
        />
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
            <label htmlFor="di-output" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Output
            </label>
            <ToolBtn onClick={() => { analytics.track("inspector_copy", { section: "output" }); copy(output, "output"); }}>
              {copiedKey === "output" ? "Copied!" : "Copy"}
            </ToolBtn>
          </div>
          <textarea
            id="di-output"
            value={output}
            readOnly
            aria-readonly="true"
            rows={8}
            className="w-full resize-y rounded-md border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>
      )}

      {/* Query results */}
      {queryResult && (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Query Results
              {queryResult.ok && (
                <span className="ml-2 text-xs font-normal text-gray-600 dark:text-gray-400">
                  ({queryResult.count} {queryResult.count === 1 ? "match" : "matches"})
                </span>
              )}
            </h2>
            {queryResult.ok && queryResult.results.length > 0 && (
              <ToolBtn
                onClick={() => {
                  analytics.track("inspector_copy", { section: "query" });
                  copy(queryResult.results.join("\n"), "query");
                }}
              >
                {copiedKey === "query" ? "Copied!" : "Copy"}
              </ToolBtn>
            )}
          </div>
          {queryResult.ok ? (
            queryResult.results.length > 0 ? (
              <ul className="space-y-1">
                {queryResult.results.map((r, i) => (
                  <li
                    key={i}
                    className="overflow-x-auto rounded-md border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  >
                    <pre className="whitespace-pre-wrap">{r}</pre>
                  </li>
                ))}
              </ul>
            ) : (
              <ToolNotice variant="info">
                No matches found. Check your {mode === "json" ? "JSONPath" : "XPath"} expression and try again.
              </ToolNotice>
            )
          ) : (
            <ToolNotice variant="error">{queryResult.error}</ToolNotice>
          )}
        </div>
      )}
    </div>
  );
}
