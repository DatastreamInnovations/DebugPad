"use client";

import { useState } from "react";
import type { DataMode, FormatResult, QueryResult } from "./types";
import { validateJson, formatJson, minifyJson, executeJsonPath } from "./json-utils";
import { validateXml, formatXml, minifyXml, executeXPath } from "./xml-utils";

const SAMPLE_JSON = `{
  "store": {
    "name": "DebugTools Books",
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
  <name>DebugTools Books</name>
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
  const [copied, setCopied] = useState<string | null>(null);

  function handleModeSwitch(newMode: DataMode) {
    setMode(newMode);
    setInput("");
    setQuery("");
    setOutput("");
    setQueryResult(null);
    setStatus(null);
  }

  function handleFormat() {
    const result = mode === "json" ? formatJson(input) : formatXml(input);
    if (result.ok) {
      setOutput(result.data);
      setStatus({ ok: true, data: `Valid ${mode.toUpperCase()} — formatted` });
    } else {
      setOutput("");
      setStatus(result);
    }
    setQueryResult(null);
  }

  function handleMinify() {
    const result = mode === "json" ? minifyJson(input) : minifyXml(input);
    if (result.ok) {
      setOutput(result.data);
      setStatus({ ok: true, data: `Valid ${mode.toUpperCase()} — minified` });
    } else {
      setOutput("");
      setStatus(result);
    }
    setQueryResult(null);
  }

  function handleValidate() {
    const result = mode === "json" ? validateJson(input) : validateXml(input);
    setStatus(result);
    setOutput("");
    setQueryResult(null);
  }

  function handleRunQuery() {
    const result =
      mode === "json"
        ? executeJsonPath(input, query)
        : executeXPath(input, query);
    setQueryResult(result);
    setOutput("");
    setStatus(null);
  }

  function handleSample() {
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

  async function handleCopy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard API unavailable
    }
  }

  const hasInput = input.trim().length > 0;
  const hasQuery = query.trim().length > 0;
  const hasOutput = output.length > 0;

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <fieldset>
        <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-500">
          Mode
        </legend>
        <div
          className="inline-flex overflow-hidden rounded-md border border-gray-300"
          role="group"
        >
          <Toggle active={mode === "json"} onClick={() => handleModeSwitch("json")}>
            JSON
          </Toggle>
          <Toggle active={mode === "xml"} onClick={() => handleModeSwitch("xml")} divider>
            XML
          </Toggle>
        </div>
      </fieldset>

      {/* Input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="di-input" className="text-sm font-medium text-gray-700">
            {mode === "json" ? "JSON" : "XML"} Input
          </label>
          <div className="flex gap-2">
            <Btn onClick={() => handleCopy(input, "input")} disabled={!hasInput}>
              {copied === "input" ? "Copied!" : "Copy"}
            </Btn>
            <Btn onClick={handleClear} disabled={!hasInput && !hasOutput}>
              Clear
            </Btn>
          </div>
        </div>
        <textarea
          id="di-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === "json" ? "Paste JSON here\u2026" : "Paste XML here\u2026"}
          rows={8}
          spellCheck={false}
          className="w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        <Btn onClick={handleFormat} disabled={!hasInput}>Format</Btn>
        <Btn onClick={handleMinify} disabled={!hasInput}>Minify</Btn>
        <Btn onClick={handleValidate} disabled={!hasInput}>Validate</Btn>
        <Btn onClick={handleSample}>Sample</Btn>
      </div>

      {/* Query input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="di-query" className="text-sm font-medium text-gray-700">
            {mode === "json" ? "JSONPath" : "XPath"} Expression
          </label>
          <Btn onClick={handleRunQuery} disabled={!hasInput || !hasQuery}>
            Run Query
          </Btn>
        </div>
        <input
          id="di-query"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && hasInput && hasQuery) handleRunQuery();
          }}
          placeholder={
            mode === "json"
              ? "e.g. $.store.books[*].title"
              : "e.g. //book/title/text()"
          }
          spellCheck={false}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Status message */}
      {status && (
        <p
          role="alert"
          className={
            status.ok
              ? "rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700"
              : "rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          }
        >
          {status.ok ? status.data : status.error}
        </p>
      )}

      {/* Output */}
      {hasOutput && (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="di-output" className="text-sm font-medium text-gray-700">
              Output
            </label>
            <Btn onClick={() => handleCopy(output, "output")}>
              {copied === "output" ? "Copied!" : "Copy"}
            </Btn>
          </div>
          <textarea
            id="di-output"
            value={output}
            readOnly
            aria-readonly
            rows={8}
            className="w-full resize-y rounded-md border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Query results */}
      {queryResult && (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-700">
              Query Results
              {queryResult.ok && (
                <span className="ml-2 text-xs font-normal text-gray-400">
                  ({queryResult.count} {queryResult.count === 1 ? "match" : "matches"})
                </span>
              )}
            </h3>
            {queryResult.ok && queryResult.results.length > 0 && (
              <Btn
                onClick={() =>
                  handleCopy(queryResult.results.join("\n"), "query")
                }
              >
                {copied === "query" ? "Copied!" : "Copy"}
              </Btn>
            )}
          </div>
          {queryResult.ok ? (
            queryResult.results.length > 0 ? (
              <ul className="space-y-1">
                {queryResult.results.map((r, i) => (
                  <li
                    key={i}
                    className="overflow-x-auto rounded-md border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900"
                  >
                    <pre className="whitespace-pre-wrap">{r}</pre>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No matches found.</p>
            )
          ) : (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {queryResult.error}
            </p>
          )}
        </div>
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
