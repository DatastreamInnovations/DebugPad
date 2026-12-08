"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { DataMode, FormatResult, QueryResult } from "./types";
import { validateJson, formatJson, minifyJson, executeJsonPath } from "./json-utils";
import { validateXml, formatXml, minifyXml, executeXPath } from "./xml-utils";
import { jsonErrorOffset } from "@/features/json-tool/lib";
import {
  CopyButton,
  SegmentedControl,
  ToolBtn,
  ToolStatus,
  ToolTextarea,
  ToolWorkspace,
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

/** How long the input must rest before it is checked automatically. */
const AUTO_RUN_DELAY_MS = 500;

/** What the output pane shows. Validate checks without changing it. */
type OutputKind = "format" | "minify";
type Action = OutputKind | "validate";

type Status =
  | { kind: "idle" }
  | { kind: "empty" }
  | { kind: "ok"; text: string }
  | { kind: "error"; text: string };

const RUNNERS: Record<DataMode, Record<Action, (input: string) => FormatResult>> = {
  json: { format: formatJson, minify: minifyJson, validate: validateJson },
  xml: { format: formatXml, minify: minifyXml, validate: validateXml },
};

interface DataInspectorToolProps {
  /** Modes on offer. With a single mode the mode switch is not rendered. */
  modes?: readonly DataMode[];
  /** Show the JSONPath / XPath query row. */
  query?: boolean;
  /**
   * Prefix of element ids and analytics events. The JSON Formatter page and
   * the Inspector page render this same component; each keeps the ids and
   * event names it had as a separate tool.
   */
  variant?: "inspector" | "json";
}

export function DataInspectorTool({
  modes = ["json", "xml"],
  query: queryEnabled = true,
  variant = "inspector",
}: DataInspectorToolProps) {
  const [mode, setMode] = useState<DataMode>(modes[0]);
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [output, setOutput] = useState("");
  const [outputKind, setOutputKind] = useState<OutputKind>("format");
  // True while the output belongs to an earlier, valid version of the input.
  const [stale, setStale] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  // Bumped on every explicit action so a repeated, identical result is announced again.
  const [runCount, setRunCount] = useState(0);
  const [queryRunCount, setQueryRunCount] = useState(0);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  // Set by onPaste; the change event that follows is then checked at once.
  const pasted = useRef(false);

  const modeLabel = mode === "json" ? "JSON" : "XML";
  const idPrefix = variant === "json" ? "json" : "di";
  const statusId = `${variant}-status`;
  const queryStatusId = `${variant}-query-status`;

  /** The Inspector's events carry the mode; the JSON Formatter's never did. */
  function track(event: string, data: Record<string, string | number | boolean> = {}) {
    analytics.track(
      `${variant}_${event}`,
      variant === "inspector" && event !== "copy" && event !== "query_run"
        ? { mode, ...data }
        : data,
    );
  }

  /**
   * Check `text` and update status and output.
   * A failed check keeps the last valid output on screen, marked stale, so
   * the user does not lose their reference while fixing the input.
   */
  function evaluate(text: string, action: Action, currentMode: DataMode): FormatResult | null {
    if (!text.trim()) {
      setOutput("");
      setStale(false);
      setStatus({ kind: "idle" });
      return null;
    }
    const kind = action === "validate" ? outputKind : action;
    const result = RUNNERS[currentMode][kind](text);
    const label = currentMode === "json" ? "JSON" : "XML";
    if (result.ok) {
      setOutput(result.data);
      setOutputKind(kind);
      setStale(false);
      setStatus({
        kind: "ok",
        text:
          action === "validate"
            ? `Valid ${label}`
            : `Valid ${label} \u2014 ${kind === "format" ? "formatted" : "minified"}`,
      });
    } else {
      setStale(output.length > 0);
      setStatus({ kind: "error", text: result.error });
    }
    return result;
  }

  // Automatic check once typing pauses. Not tracked: analytics events keep
  // meaning "the user pressed a button".
  const autoRun = useEffectEvent(() => {
    evaluate(input, outputKind, mode);
  });
  useEffect(() => {
    const timer = setTimeout(autoRun, AUTO_RUN_DELAY_MS);
    return () => clearTimeout(timer);
  }, [input]);

  function handleInputChange(value: string) {
    setInput(value);
    if (pasted.current) {
      pasted.current = false;
      evaluate(value, outputKind, mode);
    }
  }

  /** A button press or shortcut: always answers, even for empty input. */
  function runAction(action: Action) {
    setRunCount((n) => n + 1);
    if (!input.trim()) {
      setStatus({ kind: "empty" });
      inputRef.current?.focus();
      return;
    }
    const result = evaluate(input, action, mode);
    if (result) track(action, { success: result.ok });
    setQueryResult(null);
  }

  function handleModeSwitch(newMode: DataMode) {
    // Re-selecting the active mode must not discard the user's input.
    if (newMode === mode) return;
    track("mode_switch", { mode: newMode });
    setMode(newMode);
    setInput("");
    setQuery("");
    setOutput("");
    setStale(false);
    setQueryResult(null);
    setStatus({ kind: "idle" });
  }

  function handleRunQuery() {
    const result =
      mode === "json"
        ? executeJsonPath(input, query)
        : executeXPath(input, query);
    track("query_run", {
      query_type: mode === "json" ? "jsonpath" : "xpath",
      success: result.ok,
      ...(result.ok ? { match_count: result.count } : {}),
    });
    setQueryResult(result);
    setQueryRunCount((n) => n + 1);
  }

  function handleSample() {
    track("sample");
    const sample = mode === "json" ? SAMPLE_JSON : SAMPLE_XML;
    setInput(sample);
    setQuery(mode === "json" ? SAMPLE_JSONPATH : SAMPLE_XPATH);
    setQueryResult(null);
    evaluate(sample, outputKind, mode);
  }

  function handleClear() {
    setInput("");
    setQuery("");
    setOutput("");
    setStale(false);
    setQueryResult(null);
    setStatus({ kind: "idle" });
  }

  const hasInput = input.trim().length > 0;
  const hasQuery = query.trim().length > 0;
  const hasOutput = output.length > 0;
  const hasError = status.kind === "error";
  const queryFailed = queryResult !== null && !queryResult.ok;
  const errorOffset =
    status.kind === "error" && mode === "json"
      ? jsonErrorOffset(input, status.text)
      : null;

  function goToError() {
    const field = inputRef.current;
    if (!field || errorOffset === null) return;
    field.focus();
    field.setSelectionRange(errorOffset, Math.min(errorOffset + 1, input.length));
  }

  return (
    <div className="space-y-6">
      {modes.length > 1 && (
        <SegmentedControl
          legend="Mode"
          value={mode}
          onChange={handleModeSwitch}
          options={MODE_OPTIONS.filter((option) => modes.includes(option.value))}
        />
      )}

      <ToolWorkspace
        status={
          <ToolStatus
            id={statusId}
            variant={status.kind === "ok" ? "success" : status.kind === "error" ? "error" : "info"}
            announceKey={runCount}
          >
            <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <span>
                {status.kind === "idle" &&
                  `Paste ${modeLabel} below. It is checked as you type.`}
                {status.kind === "empty" && `Paste ${modeLabel} first, or load the sample.`}
                {(status.kind === "ok" || status.kind === "error") && status.text}
              </span>
              {errorOffset !== null && (
                <button
                  type="button"
                  onClick={goToError}
                  className="shrink-0 rounded font-medium underline"
                >
                  Go to error
                </button>
              )}
            </span>
          </ToolStatus>
        }
        toolbar={
          <>
            <ToolBtn variant="primary" onClick={() => runAction("format")}>
              Format
            </ToolBtn>
            <ToolBtn onClick={() => runAction("minify")}>Minify</ToolBtn>
            <ToolBtn onClick={() => runAction("validate")}>Validate</ToolBtn>
            <ToolBtn onClick={handleSample}>Sample</ToolBtn>
          </>
        }
        input={
          <ToolTextarea
            ref={inputRef}
            id={`${idPrefix}-input`}
            label={`${modeLabel} Input`}
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            onPaste={() => {
              pasted.current = true;
            }}
            onKeyDown={(e) => {
              // Ctrl+Enter (Cmd+Enter on macOS) formats without leaving the field.
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                runAction("format");
              }
            }}
            placeholder={`Paste ${modeLabel} here\u2026`}
            rows={14}
            invalid={hasError}
            describedBy={statusId}
            actions={
              <>
                <CopyButton
                  label="Copy input"
                  getText={() => input}
                  onClick={() => track("copy", { section: "input" })}
                  disabled={!hasInput}
                />
                <ToolBtn onClick={handleClear} disabled={!hasInput && !hasOutput}>
                  Clear
                </ToolBtn>
              </>
            }
          />
        }
        output={
          <ToolTextarea
            id={`${idPrefix}-output`}
            // The label says so in words when the output no longer matches the input.
            label={stale ? "Output (last valid result)" : "Output"}
            value={output}
            readOnly
            rows={14}
            placeholder="The result appears here."
            actions={
              <CopyButton
                label="Copy output"
                getText={() => output}
                onClick={() => track("copy", { section: "output" })}
                // A stale result must not be copied by mistake.
                disabled={!hasOutput || stale}
              />
            }
          />
        }
      />

      {queryEnabled && (
        <>
          {/* Query input */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor={`${idPrefix}-query`} className={TOOL_LABEL_CLASS}>
                {mode === "json" ? "JSONPath" : "XPath"} Expression
              </label>
              <ToolBtn onClick={handleRunQuery} disabled={!hasInput || !hasQuery}>
                Run Query
              </ToolBtn>
            </div>
            <input
              id={`${idPrefix}-query`}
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
              aria-describedby={queryStatusId}
              className={TOOL_INPUT_CLASS}
            />
          </div>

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
                    onClick={() => track("copy", { section: "query" })}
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
              id={queryStatusId}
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
        </>
      )}

      <details className="text-sm text-gray-600 dark:text-gray-400">
        <summary className="cursor-pointer font-medium text-gray-700 dark:text-gray-300">
          Keyboard
        </summary>
        <dl className="mt-2 space-y-1">
          <div className="flex gap-2">
            <dt>
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd> (<kbd>⌘</kbd> + <kbd>Enter</kbd> on macOS) in the
              input
            </dt>
            <dd>— format</dd>
          </div>
          {queryEnabled && (
            <div className="flex gap-2">
              <dt>
                <kbd>Enter</kbd> in the expression field
              </dt>
              <dd>— run the query</dd>
            </div>
          )}
        </dl>
      </details>
    </div>
  );
}
