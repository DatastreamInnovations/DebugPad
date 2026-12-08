"use client";

import { useEffect, useRef, useState } from "react";
import {
  parseJwt,
  formatDuration,
  formatTimestamp,
  isExpired,
  generateSampleToken,
  type ParseResult,
} from "./lib";
import type { JwtPayload } from "./types";
import { formatLossless } from "@/features/json-tool/engine";
import { CopyButton, ToolBtn, ToolNotice, ToolStatus, ToolTextarea } from "@/components/tool-ui";
import { announce } from "@/components/LiveAnnouncer";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useHandoff } from "@/hooks/useHandoff";
import { useNowSeconds } from "@/hooks/useNowSeconds";
import { analytics } from "@/lib/analytics";

/** Indent decoded JSON; fall back to the raw text if it cannot be laid out. */
function indent(json: string): string {
  const result = formatLossless(json);
  return result.ok ? result.data : json;
}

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

const STATUS_ID = "jwt-status";

export function JwtTool() {
  const [input, setInput] = useState("");
  const debouncedInput = useDebouncedValue(input, 500);

  // A token pasted on the home page arrives here already filled in.
  useHandoff("jwt", (handoff) => setInput(handoff.text));

  const result: ParseResult | null = input.trim()
    ? parseJwt(input)
    : null;

  // The token is parsed on every keystroke. Hold the error back until the
  // input has settled, so it neither flickers nor is announced while typing.
  const settledError =
    result && !result.ok && debouncedInput === input ? result.error : null;

  // Ticks once a second so the expiry notice counts down while the page is open.
  const now = useNowSeconds();
  const exp = result?.ok ? result.data.payload.exp : undefined;
  const expired =
    typeof exp !== "number" ? null : now !== null ? now > exp : isExpired(exp);
  const expiryDistance =
    typeof exp === "number" && now !== null
      ? expired
        ? `expired ${formatDuration(now - exp)} ago`
        : `expires in ${formatDuration(exp - now)}`
      : null;

  // The countdown text changes every second and is deliberately not a live
  // region. Only the moment a token that was valid runs out is announced.
  const lastSeen = useRef<{ input: string; expired: boolean | null }>({ input: "", expired: null });
  useEffect(() => {
    const previous = lastSeen.current;
    if (previous.input === input && previous.expired === false && expired === true) {
      announce("This token has just expired");
    }
    lastSeen.current = { input, expired };
  }, [input, expired]);

  // Indent the decoded text itself. Parsing and re-serialising would alter
  // integers above 2^53, so display and Copy both use these strings.
  const headerText = result?.ok ? indent(result.data.rawHeader) : "";
  const payloadText = result?.ok ? indent(result.data.rawPayload) : "";

  return (
    <div className="space-y-6">
      {/* Warning */}
      <ToolNotice variant="warning">
        Decoding a JWT is <strong>not</strong> the same as verifying it.
        This tool only decodes the token — it does not validate the signature.
      </ToolNotice>

      {/* Token input */}
      <div>
        <ToolTextarea
          id="jwt-input"
          label="JWT Token"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a JWT token here…"
          rows={4}
          invalid={settledError !== null}
          describedBy={STATUS_ID}
          actions={
            <>
              <CopyButton
                label="Copy token"
                getText={() => input}
                onClick={() => analytics.track("jwt_copy", { section: "input" })}
                disabled={!input}
              />
              <ToolBtn onClick={() => setInput("")} disabled={!input}>
                Clear
              </ToolBtn>
            </>
          }
        />
        <div className="mt-2 flex gap-2">
          <ToolBtn onClick={() => { analytics.track("jwt_sample"); setInput(generateSampleToken()); }}>
            Sample
          </ToolBtn>
        </div>
      </div>

      {/* Error */}
      <ToolStatus id={STATUS_ID} variant="error">
        {settledError}
      </ToolStatus>

      {/* Decoded panels */}
      {result?.ok && (
        <div className="space-y-6">
          {/* Expiration status */}
          {expired !== null && (
            <ToolNotice variant={expired ? "warning" : "success"}>
              {expired ? "\u26A0 This token is expired" : "\u2713 This token has not expired"}
              {expiryDistance && <span>: {expiryDistance}</span>}
              {typeof result.data.payload.exp === "number" && (
                <span className="ml-1 text-xs">
                  (exp: {formatTimestamp(result.data.payload.exp)})
                </span>
              )}
            </ToolNotice>
          )}

          {/* Header */}
          <DecodedPanel
            title="Header"
            json={headerText}
            copyButton={
              <CopyButton
                label="Copy header"
                getText={() => headerText}
                onClick={() => analytics.track("jwt_copy", { section: "header" })}
              />
            }
          />

          {/* Payload */}
          <DecodedPanel
            title="Payload"
            json={payloadText}
            copyButton={
              <CopyButton
                label="Copy payload"
                getText={() => payloadText}
                onClick={() => analytics.track("jwt_copy", { section: "payload" })}
              />
            }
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
  copyButton,
  children,
}: {
  title: string;
  json: string;
  copyButton: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">{title}</h2>
        {copyButton}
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
              <td className="py-1.5 font-mono text-xs break-all text-gray-900 dark:text-gray-100">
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
