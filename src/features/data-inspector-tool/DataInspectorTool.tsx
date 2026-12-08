"use client";

import { useState } from "react";
import type { DataMode, FormatResult, QueryResult } from "./types";
import { validateJson, formatJson, minifyJson, executeJsonPath } from "./json-utils";
import { validateXml, formatXml, minifyXml, executeXPath } from "./xml-utils";
import {
  CopyButton,
  SegmentedControl,
  ToolBtn,
  ToolStatus,
  ToolTextarea,
  TOOL_INPUT_CLASS,
  TOOL_LABEL_CLASS,
} from "@/components/tool-ui";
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

const MODE_OPTIONS = [
  { value: "json", label: "JSON" },
  { value: "xml", label: "XML" },
] as const;

const STATUS_ID = "inspector-status";
const QUERY_STATUS_ID = "inspector-query-status";

export function DataInspectorTool() {
  const [mode, setMode] = useState<DataMode>("json");
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [output, setOutput] = useState("");
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [status, setStatus] = useState<FormatResult | null>(null);
  // Bumped on every action so a repeated, identical result is announced again.
  const [runCount, setRunCount] = useState(0);
  const [queryRunCount, setQueryRunCount] = useState(0);

  function report(result: FormatResult) {
    setStatus(result);
    setRunCount((n) => n + 1);
  }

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
      report({ ok: true, data: `Valid ${mode.toUpperCase()} \u2014 formatted` });
    } else {
      setOutput("");
      report(result);
    }
    setQueryResult(null);
  }

  function handleMinify() {
    const result = mode === "json" ? minifyJson(input) : minifyXml(input);
    analytics.track("inspector_minify", { mode, success: result.ok });
    if (result.ok) {
      setOutput(result.data);
      report({ ok: true, data: `Valid ${mode.toUpperCase()} \u2014 minified` });
    } else {
      setOutput("");
      report(result);
    }
    setQueryResult(null);
  }

  function handleValidate() {
    const result = mode === "json" ? validateJson(input) : validateXml(input);
    analytics.track("inspector_validate", { mode, success: result.ok });
    report(result);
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
    setQueryRunCount((n) => n + 1);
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
  const hasError = status !== null && !status.ok;
  const queryFailed = queryResult !== null && !queryResult.ok;

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <SegmentedControl
        legend="Mode"
        value={mode}
        onChange={handleModeSwitch}
        options={MODE_OPTIONS}
      />

      {/* Input */}
      <ToolTextarea
        id="di-input"
        label={`${mode === "json" ? "JSON" : "XML"} Input`}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={mode === "json" ? "Paste JSON here\u2026" : "Paste XML here\u2026"}
        rows={8}
        invalid={hasError}
        describedBy={STATUS_ID}
        actions={
          <>
            <CopyButton
              label="Copy input"
              getText={() => input}
              onClick={() => analytics.track("inspector_copy", { section: "input" })}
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
        <ToolBtn onClick={handleFormat} disabled={!hasInput}>Format</ToolBtn>
        <ToolBtn onClick={handleMinify} disabled={!hasInput}>Minify</ToolBtn>
        <ToolBtn onClick={handleValidate} disabled={!hasInput}>Validate</ToolBtn>
        <ToolBtn onClick={handleSample}>Sample</ToolBtn>
      </div>

      {/* Query input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="di-query" className={TOOL_LABEL_CLASS}>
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
          autoCapitalize="off"
          autoCorrect="off"
          aria-invalid={queryFailed ? true : undefined}
          aria-describedby={QUERY_STATUS_ID}
          className={TOOL_INPUT_CLASS}
        />
      </div>

      {/* Status message */}
      <ToolStatus
        id={STATUS_ID}
        variant={status?.ok ? "success" : "error"}
        announceKey={runCount}
      >
        {status && (status.ok ? status.data : status.error)}
      </ToolStatus>

      {/* Output */}
      {hasOutput && (
        <ToolTextarea
          id="di-output"
          label="Output"
          value={output}
          readOnly
          rows={8}
          actions={
            <CopyButton
              label="Copy output"
              getText={() => output}
              onClick={() => analytics.track("inspector_copy", { section: "output" })}
            />
          }
        />
      )}

      {/* Query results */}
      <div>
        {queryResult && (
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
              <CopyButton
                label="Copy query results"
                getText={() => queryResult.results.join("\n")}
                onClick={() => analytics.track("inspector_copy", { section: "query" })}
              />
            )}
          </div>
        )}
        {queryResult?.ok && queryResult.results.length > 0 && (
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
        )}
        {/* Mounted even without a result so query errors and "no matches" are announced. */}
        <ToolStatus
          id={QUERY_STATUS_ID}
          variant={queryFailed ? "error" : "info"}
          announceKey={queryRunCount}
        >
          {queryResult &&
            (queryResult.ok
              ? queryResult.results.length === 0 &&
                `No matches found. Check your ${mode === "json" ? "JSONPath" : "XPath"} expression and try again.`
              : queryResult.error)}
        </ToolStatus>
      </div>
    </div>
  );
}
