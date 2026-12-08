"use client";

import { useState } from "react";
import {
  parseJwt,
  formatTimestamp,
  isExpired,
  generateSampleToken,
  reindentJson,
  type ParseResult,
} from "./lib";
import type { JwtPayload } from "./types";
import { ToolBtn, ToolNotice } from "@/components/tool-ui";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { analytics } from "@/lib/analytics";

const KNOWN_CLAIMS: Record<string, string> = {
  iss: "Issuer",
  sub: "Subject",
  aud: "Audience",
  exp: "Expiration Time",
  nbf: "Not Before",
  iat: "Issued At",
  jti: "JWT ID",
};

const TIMESTAMP_CLAIMS = new Set(["exp", "nbf", "iat"]);

export function JwtTool() {
  const [input, setInput] = useState("");
  const [copiedKey, copy] = useCopyToClipboard();

  const result: ParseResult | null = input.trim()
    ? parseJwt(input)
    : null;

  const expired =
    result?.ok ? isExpired(result.data.payload.exp) : null;

  // Indent the decoded text itself. Parsing and re-serialising would alter
  // integers above 2^53, so display and Copy both use these strings.
  const headerText = result?.ok ? reindentJson(result.data.rawHeader) : "";
  const payloadText = result?.ok ? reindentJson(result.data.rawPayload) : "";

  return (
    <div className="space-y-6">
      {/* Warning */}
      <ToolNotice variant="warning">
        Decoding a JWT is <strong>not</strong> the same as verifying it.
        This tool only decodes the token — it does not validate the signature.
      </ToolNotice>

      {/* Token input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="jwt-input"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            JWT Token
          </label>
          <div className="flex gap-2">
            <ToolBtn
              onClick={() => { analytics.track("jwt_copy", { section: "input" }); copy(input, "token"); }}
              disabled={!input}
            >
              {copiedKey === "token" ? "Copied!" : "Copy"}
            </ToolBtn>
            <ToolBtn onClick={() => setInput("")} disabled={!input}>
              Clear
            </ToolBtn>
          </div>
        </div>
        <textarea
          id="jwt-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a JWT token here…"
          rows={4}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="w-full resize-y rounded-md border border-gray-500 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-500 focus:border-blue-500 dark:border-gray-500 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:border-blue-400"
        />
        <div className="mt-2 flex gap-2">
          <ToolBtn onClick={() => { analytics.track("jwt_sample"); setInput(generateSampleToken()); }}>
            Sample
          </ToolBtn>
        </div>
      </div>

      {/* Error */}
      {result && !result.ok && (
        <ToolNotice variant="error">{result.error}</ToolNotice>
      )}

      {/* Decoded panels */}
      {result?.ok && (
        <div className="space-y-6">
          {/* Expiration status */}
          {expired !== null && (
            <ToolNotice variant={expired ? "error" : "success"}>
              {expired ? "\u26A0 This token is expired" : "\u2713 This token has not expired"}
              {typeof result.data.payload.exp === "number" && (
                <span className="ml-1 text-xs opacity-75">
                  (exp: {formatTimestamp(result.data.payload.exp)})
                </span>
              )}
            </ToolNotice>
          )}

          {/* Header */}
          <DecodedPanel
            title="Header"
            json={headerText}
            onCopy={() => {
              analytics.track("jwt_copy", { section: "header" });
              copy(headerText, "header");
            }}
            copyLabel={copiedKey === "header" ? "Copied!" : "Copy"}
          />

          {/* Payload */}
          <DecodedPanel
            title="Payload"
            json={payloadText}
            onCopy={() => {
              analytics.track("jwt_copy", { section: "payload" });
              copy(payloadText, "payload");
            }}
            copyLabel={copiedKey === "payload" ? "Copied!" : "Copy"}
          >
            <ClaimsTable payload={result.data.payload} />
          </DecodedPanel>

          {/* Signature */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">Signature</h2>
            </div>
            <pre
              tabIndex={0}
              role="group"
              aria-label="Signature"
              className="overflow-x-auto rounded-md border border-gray-500 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100"
            >
              {result.data.signature}
            </pre>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              Signature verification is not implemented.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Private sub-components                                            */
/* ------------------------------------------------------------------ */

function DecodedPanel({
  title,
  json,
  onCopy,
  copyLabel,
  children,
}: {
  title: string;
  json: string;
  onCopy: () => void;
  copyLabel: string;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">{title}</h2>
        <ToolBtn onClick={onCopy}>{copyLabel}</ToolBtn>
      </div>
      <pre
        tabIndex={0}
        role="group"
        aria-label={`${title} JSON`}
        className="overflow-x-auto rounded-md border border-gray-500 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100"
      >
        {json}
      </pre>
      {children}
    </div>
  );
}

function ClaimsTable({ payload }: { payload: JwtPayload }) {
  const knownEntries = Object.entries(KNOWN_CLAIMS).filter(
    ([key]) => payload[key] !== undefined,
  );

  if (knownEntries.length === 0) return null;

  return (
    <table className="mt-3 w-full text-left text-sm">
      <thead>
        <tr className="border-b border-gray-200 text-xs font-medium uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400">
          <th className="pb-1.5 pr-4">Claim</th>
          <th className="pb-1.5 pr-4">Name</th>
          <th className="pb-1.5">Value</th>
        </tr>
      </thead>
      <tbody>
        {knownEntries.map(([key, label]) => {
          const value = payload[key];
          return (
            <tr key={key} className="border-b border-gray-100 dark:border-gray-800">
              <td className="py-1.5 pr-4 font-mono text-xs text-gray-600 dark:text-gray-400">
                {key}
              </td>
              <td className="py-1.5 pr-4 text-gray-500 dark:text-gray-400">{label}</td>
              <td className="py-1.5 font-mono text-xs text-gray-900 dark:text-gray-100">
                {TIMESTAMP_CLAIMS.has(key) && typeof value === "number" ? (
                  <span>
                    {value}{" "}
                    <span className="text-gray-600 dark:text-gray-400">
                      ({formatTimestamp(value)})
                    </span>
                  </span>
                ) : (
                  String(
                    Array.isArray(value) ? value.join(", ") : value,
                  )
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
