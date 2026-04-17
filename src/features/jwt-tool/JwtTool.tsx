"use client";

import { useState } from "react";
import {
  parseJwt,
  formatTimestamp,
  isExpired,
  generateSampleToken,
  type ParseResult,
} from "./lib";
import type { JwtPayload } from "./types";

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
  const [copied, setCopied] = useState<string | null>(null);

  const result: ParseResult | null = input.trim()
    ? parseJwt(input)
    : null;

  async function handleCopy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard API unavailable
    }
  }

  function handleClear() {
    setInput("");
  }

  function handleSample() {
    setInput(generateSampleToken());
  }

  const expired =
    result?.ok ? isExpired(result.data.payload.exp) : null;

  return (
    <div className="space-y-6">
      {/* Warning */}
      <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Decoding a JWT is <strong>not</strong> the same as verifying it.
        This tool only decodes the token — it does not validate the signature.
      </p>

      {/* Token input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="jwt-input"
            className="text-sm font-medium text-gray-700"
          >
            JWT Token
          </label>
          <div className="flex gap-2">
            <Btn
              onClick={() => handleCopy(input, "token")}
              disabled={!input}
            >
              {copied === "token" ? "Copied!" : "Copy"}
            </Btn>
            <Btn onClick={handleClear} disabled={!input}>
              Clear
            </Btn>
          </div>
        </div>
        <textarea
          id="jwt-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a JWT token here…"
          rows={4}
          spellCheck={false}
          className="w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <div className="mt-2 flex gap-2">
          <Btn onClick={handleSample}>Sample</Btn>
        </div>
      </div>

      {/* Error */}
      {result && !result.ok && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {result.error}
        </p>
      )}

      {/* Decoded panels */}
      {result?.ok && (
        <div className="space-y-6">
          {/* Expiration status */}
          {expired !== null && (
            <div
              className={
                expired
                  ? "rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                  : "rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700"
              }
            >
              {expired ? "⚠ This token is expired" : "✓ This token has not expired"}
              {typeof result.data.payload.exp === "number" && (
                <span className="ml-1 text-xs opacity-75">
                  (exp: {formatTimestamp(result.data.payload.exp)})
                </span>
              )}
            </div>
          )}

          {/* Header */}
          <DecodedPanel
            title="Header"
            json={result.data.rawHeader}
            onCopy={() =>
              handleCopy(
                JSON.stringify(result.data.header, null, 2),
                "header",
              )
            }
            copyLabel={copied === "header" ? "Copied!" : "Copy"}
          />

          {/* Payload */}
          <DecodedPanel
            title="Payload"
            json={result.data.rawPayload}
            onCopy={() =>
              handleCopy(
                JSON.stringify(result.data.payload, null, 2),
                "payload",
              )
            }
            copyLabel={copied === "payload" ? "Copied!" : "Copy"}
          >
            <ClaimsTable payload={result.data.payload} />
          </DecodedPanel>

          {/* Signature */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">Signature</h3>
            </div>
            <pre className="overflow-x-auto rounded-md border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900">
              {result.data.signature}
            </pre>
            <p className="mt-1 text-xs text-gray-400">
              Signature verification is not implemented.
            </p>
          </div>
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
  let formatted: string;
  try {
    formatted = JSON.stringify(JSON.parse(json), null, 2);
  } catch {
    formatted = json;
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">{title}</h3>
        <Btn onClick={onCopy}>{copyLabel}</Btn>
      </div>
      <pre className="overflow-x-auto rounded-md border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900">
        {formatted}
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
        <tr className="border-b border-gray-200 text-xs font-medium uppercase tracking-wide text-gray-500">
          <th className="pb-1.5 pr-4">Claim</th>
          <th className="pb-1.5 pr-4">Name</th>
          <th className="pb-1.5">Value</th>
        </tr>
      </thead>
      <tbody>
        {knownEntries.map(([key, label]) => {
          const value = payload[key];
          return (
            <tr key={key} className="border-b border-gray-100">
              <td className="py-1.5 pr-4 font-mono text-xs text-gray-600">
                {key}
              </td>
              <td className="py-1.5 pr-4 text-gray-500">{label}</td>
              <td className="py-1.5 font-mono text-xs text-gray-900">
                {TIMESTAMP_CLAIMS.has(key) && typeof value === "number" ? (
                  <span>
                    {value}{" "}
                    <span className="text-gray-400">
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

function Btn(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
    />
  );
}
