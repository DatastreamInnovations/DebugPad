"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { encode } from "uqr";
import {
  DEFAULT_ALGORITHM,
  DEFAULT_DIGITS,
  DEFAULT_PERIOD,
  MAX_DIGITS,
  MAX_PERIOD,
  MIN_DIGITS,
  MIN_PERIOD,
  base32Encode,
  buildOtpauthUri,
  counterFor,
  decodeSecret,
  generateSecret,
  generateTotp,
  isOtpauthUri,
  parseOtpauthUri,
  validateDigits,
  validatePeriod,
} from "./lib";
import type { Bytes, Result, SecretFormat, TotpAlgorithm } from "./types";
import {
  CopyButton,
  SegmentedControl,
  ToolBtn,
  ToolNotice,
  ToolStatus,
  TOOL_INPUT_CLASS,
  TOOL_LABEL_CLASS,
  TOOL_LEGEND_CLASS,
} from "@/components/tool-ui";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { analytics } from "@/lib/analytics";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const FORMATS: { value: SecretFormat; label: string }[] = [
  { value: "base32", label: "Base32" },
  { value: "hex", label: "Hex" },
  { value: "utf8", label: "Text" },
];

const ALGORITHMS: { value: TotpAlgorithm; label: string }[] = [
  { value: "SHA-1", label: "SHA-1" },
  { value: "SHA-256", label: "SHA-256" },
  { value: "SHA-512", label: "SHA-512" },
];

const PLACEHOLDERS: Record<SecretFormat, string> = {
  base32: "e.g. JBSWY3DPEHPK3PXP, or paste an otpauth:// URI",
  hex: "e.g. 48656c6c6f21deadbeef, or paste an otpauth:// URI",
  utf8: "e.g. 12345678901234567890, or paste an otpauth:// URI",
};

/** Largest Unix time (seconds) the timestamp field accepts: year 9999. */
const MAX_TIMESTAMP = 253402300799;

/** How long a value must stay unchanged before its validation message shows. */
const SETTLE_MS = 500;

const SECRET_STATUS_ID = "totp-secret-status";
const DIGITS_STATUS_ID = "totp-digits-status";
const PERIOD_STATUS_ID = "totp-period-status";
const TIMESTAMP_STATUS_ID = "totp-timestamp-status";

// Like TOOL_INPUT_CLASS but without w-full, for the fixed-width number inputs.
const NARROW_INPUT_CLASS =
  "rounded-md border border-gray-500 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-500 focus:border-blue-500 dark:border-gray-500 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:border-blue-400";
const READONLY_CLASS =
  "w-full resize-y rounded-md border border-gray-500 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 focus:border-blue-500 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100";

/* ------------------------------------------------------------------ */
/*  Clock                                                              */
/* ------------------------------------------------------------------ */

/*
 * Current Unix time in whole seconds, as an external store. The server
 * snapshot is null, so the statically exported HTML contains no time and
 * hydration cannot mismatch.
 */
let clockSeconds: number | null = null;

function readClock(): number {
  return Math.floor(Date.now() / 1000);
}

function subscribeClock(onChange: () => void): () => void {
  clockSeconds = readClock();
  const id = setInterval(() => {
    const next = readClock();
    if (next !== clockSeconds) {
      clockSeconds = next;
      onChange();
    }
  }, 200);
  return () => {
    clearInterval(id);
    // Do not serve an old time to the next mount.
    clockSeconds = null;
  };
}

function useNowSeconds(): number | null {
  return useSyncExternalStore(
    subscribeClock,
    () => clockSeconds,
    () => null,
  );
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

interface Codes {
  /** Identifies the secret and settings these codes were computed from. */
  base: string;
  /** Time window these codes were computed for. */
  counter: number;
  previous: string | null;
  current: string;
  next: string;
}

interface ShownCodes {
  previous: string | null;
  /** Null while the code is being computed. */
  current: string | null;
  next: string | null;
}

/** Split a code into two halves for reading: "123456" becomes ["123", "456"]. */
function splitCode(code: string): string[] {
  if (code.length < 6) return [code];
  const half = Math.ceil(code.length / 2);
  return [code.slice(0, half), code.slice(half)];
}

function formatUtc(ms: number): string {
  return new Date(ms).toISOString().replace("T", " ").replace(".000Z", " UTC");
}

/** SVG path for the dark modules of a QR code. */
function qrPath(modules: boolean[][]): string {
  let path = "";
  for (let y = 0; y < modules.length; y++) {
    for (let x = 0; x < modules[y].length; x++) {
      if (modules[y][x]) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  return path;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function TotpTool() {
  const [secret, setSecret] = useState("");
  const [format, setFormat] = useState<SecretFormat>("base32");
  const [algorithm, setAlgorithm] = useState<TotpAlgorithm>(DEFAULT_ALGORITHM);
  const [digitsInput, setDigitsInput] = useState(String(DEFAULT_DIGITS));
  const [periodInput, setPeriodInput] = useState(String(DEFAULT_PERIOD));
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [timestampInput, setTimestampInput] = useState("");
  const [issuer, setIssuer] = useState("");
  const [account, setAccount] = useState("user");
  const [codes, setCodes] = useState<Codes | null>(null);
  const [hmacError, setHmacError] = useState<{
    base: string;
    counter: number;
    error: string;
  } | null>(null);
  const nowSeconds = useNowSeconds();

  /* ---- Derived input state ---- */

  const hasSecret = secret.trim() !== "";

  // An otpauth:// URI is imported on paste, or on Enter or blur when typed.
  // While one is in the field it is not treated as a secret.
  const uriResult = useMemo(
    () => (isOtpauthUri(secret) ? parseOtpauthUri(secret) : null),
    [secret],
  );
  const keyResult: Result<Bytes> | null = useMemo(() => {
    if (!secret.trim() || isOtpauthUri(secret)) return null;
    return decodeSecret(secret, format);
  }, [secret, format]);
  const key = keyResult?.ok ? keyResult.data : null;

  const digits = digitsInput.trim() === "" ? Number.NaN : Number(digitsInput);
  const period = periodInput.trim() === "" ? Number.NaN : Number(periodInput);
  const digitsError = validateDigits(digits);
  const periodError = validatePeriod(period);

  const hasCustomTime = timestampInput.trim() !== "";
  const customSeconds = Number(timestampInput);
  const timestampError =
    hasCustomTime &&
    (!/^\d+$/.test(timestampInput.trim()) || customSeconds > MAX_TIMESTAMP)
      ? `Timestamp must be Unix time in whole seconds, from 0 to ${MAX_TIMESTAMP}.`
      : null;

  // Validation messages wait until the value has stopped changing, so they
  // neither flicker nor get announced on every keystroke.
  const secretSettled = useDebouncedValue(secret, SETTLE_MS) === secret;
  const digitsSettled = useDebouncedValue(digitsInput, SETTLE_MS) === digitsInput;
  const periodSettled = useDebouncedValue(periodInput, SETTLE_MS) === periodInput;
  const timestampSettled =
    useDebouncedValue(timestampInput, SETTLE_MS) === timestampInput;

  const secretError =
    keyResult && !keyResult.ok
      ? keyResult.error
      : uriResult && !uriResult.ok
        ? uriResult.error
        : null;
  const shownSecretError = secretSettled ? secretError : null;
  const shownDigitsError = digitsSettled ? digitsError : null;
  const shownPeriodError = periodSettled ? periodError : null;
  const shownTimestampError = timestampSettled ? timestampError : null;

  const seconds = hasCustomTime ? (timestampError ? null : customSeconds) : nowSeconds;
  const settingsValid = !digitsError && !periodError;
  const counter =
    seconds !== null && settingsValid ? counterFor(seconds * 1000, period) : null;

  const base =
    key && settingsValid ? [secret, format, algorithm, digits, period].join("|") : null;

  /* ---- Code computation ---- */

  useEffect(() => {
    if (!key || counter === null || base === null) return;
    let cancelled = false;

    const at = (offset: number) =>
      generateTotp({
        key,
        digits,
        period,
        algorithm,
        timestampMs: (counter + offset) * period * 1000,
      });

    Promise.all([counter > 0 ? at(-1) : null, at(0), at(1)]).then(
      ([previous, current, next]) => {
        if (cancelled) return;
        if (!current.ok || !next.ok || (previous && !previous.ok)) {
          const failed = [previous, current, next].find((r) => r && !r.ok);
          setHmacError({
            base,
            counter,
            error: failed && !failed.ok ? failed.error : "Could not compute the code.",
          });
          return;
        }
        setCodes({
          base,
          counter,
          previous: previous ? previous.data.code : null,
          current: current.data.code,
          next: next.data.code,
        });
      },
    );

    return () => {
      cancelled = true;
    };
  }, [key, digits, period, algorithm, counter, base]);

  // Only show results that belong to the inputs on screen. The panel stays
  // mounted while new codes are computed, so the layout does not jump.
  const ready = base !== null && counter !== null;
  let shown: ShownCodes = { previous: null, current: null, next: null };
  if (ready && codes && codes.base === base) {
    if (codes.counter === counter) {
      shown = codes;
    } else if (codes.counter + 1 === counter) {
      // The time window just rolled over: the old "next" code is current now.
      shown = { previous: codes.current, current: codes.next, next: null };
    }
  }
  const computeError =
    hmacError && hmacError.base === base && hmacError.counter === counter
      ? hmacError.error
      : null;

  /* ---- otpauth URI and QR code ---- */

  const otpauthUri = useMemo(() => {
    if (!key || !settingsValid) return null;
    return buildOtpauthUri({
      secret: base32Encode(key),
      issuer: issuer.trim(),
      account: account.trim() || "user",
      digits,
      period,
      algorithm,
    });
  }, [key, settingsValid, issuer, account, digits, period, algorithm]);

  const qr = useMemo(() => {
    if (!advancedOpen || !otpauthUri) return null;
    try {
      const { size, data } = encode(otpauthUri, { ecc: "M", border: 4 });
      return { size, path: qrPath(data) };
    } catch {
      return null;
    }
  }, [advancedOpen, otpauthUri]);

  /* ---- Handlers ---- */

  /** Import an otpauth:// URI into all fields. Returns false if it is not a valid one. */
  function importUri(value: string): boolean {
    if (!isOtpauthUri(value)) return false;
    const parsed = parseOtpauthUri(value);
    if (!parsed.ok) return false;
    analytics.track("totp_uri_import");
    setSecret(parsed.data.secret);
    setFormat("base32");
    setAlgorithm(parsed.data.algorithm);
    setDigitsInput(String(parsed.data.digits));
    setPeriodInput(String(parsed.data.period));
    setIssuer(parsed.data.issuer);
    setAccount(parsed.data.account || "user");
    return true;
  }

  function handleGenerate() {
    analytics.track("totp_generate_secret");
    setSecret(generateSecret());
    setFormat("base32");
  }

  function trackCopy(target: "current" | "previous" | "next" | "uri") {
    analytics.track("totp_copy", { target });
  }

  function toggleAdvanced() {
    analytics.track("totp_advanced_toggle", { open: !advancedOpen });
    setAdvancedOpen((open) => !open);
  }

  /* ---- Time window display ---- */

  const remaining =
    !hasCustomTime && seconds !== null && settingsValid
      ? period - (seconds % period)
      : null;
  const windowStartMs = counter !== null ? counter * period * 1000 : null;
  const currentCode = shown.current;

  return (
    <div className="space-y-6">
      {/* Secret */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="totp-secret" className={TOOL_LABEL_CLASS}>
            Secret
          </label>
          <div className="flex gap-2">
            <ToolBtn onClick={handleGenerate}>Generate</ToolBtn>
            <ToolBtn onClick={() => setSecret("")} disabled={!secret}>
              Clear
            </ToolBtn>
          </div>
        </div>
        <input
          id="totp-secret"
          type="text"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          onPaste={(e) => {
            // A pasted URI replaces the field. Other text pastes as usual.
            if (importUri(e.clipboardData.getData("text"))) e.preventDefault();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) importUri(secret);
          }}
          onBlur={() => importUri(secret)}
          placeholder={PLACEHOLDERS[format]}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={shownSecretError ? true : undefined}
          aria-describedby={SECRET_STATUS_ID}
          className={TOOL_INPUT_CLASS}
        />
      </div>

      {/* Settings */}
      <div className="flex flex-wrap gap-4">
        <SegmentedControl
          legend="Secret format"
          value={format}
          onChange={setFormat}
          options={FORMATS}
        />

        <SegmentedControl
          legend="Algorithm"
          value={algorithm}
          onChange={setAlgorithm}
          options={ALGORITHMS}
        />

        <div>
          <label htmlFor="totp-digits" className={`block ${TOOL_LEGEND_CLASS}`}>
            Digits
          </label>
          <input
            id="totp-digits"
            type="number"
            inputMode="numeric"
            min={MIN_DIGITS}
            max={MAX_DIGITS}
            step={1}
            value={digitsInput}
            onChange={(e) => setDigitsInput(e.target.value)}
            aria-invalid={shownDigitsError ? true : undefined}
            aria-describedby={DIGITS_STATUS_ID}
            className={`w-20 py-1.5 ${NARROW_INPUT_CLASS}`}
          />
        </div>

        <div>
          <label htmlFor="totp-period" className={`block ${TOOL_LEGEND_CLASS}`}>
            Period (seconds)
          </label>
          <input
            id="totp-period"
            type="number"
            inputMode="numeric"
            min={MIN_PERIOD}
            max={MAX_PERIOD}
            step={1}
            value={periodInput}
            onChange={(e) => setPeriodInput(e.target.value)}
            aria-invalid={shownPeriodError ? true : undefined}
            aria-describedby={PERIOD_STATUS_ID}
            className={`w-28 py-1.5 ${NARROW_INPUT_CLASS}`}
          />
        </div>
      </div>

      {/* Errors */}
      {/* The live regions stay mounted while empty. `contents` keeps the empty
          ones out of the layout; only a region with a message takes space. */}
      <div className="contents [&>:not(:empty)]:mb-6">
        <ToolStatus id={SECRET_STATUS_ID} variant="error">
          {shownSecretError}
        </ToolStatus>
        <ToolStatus id={DIGITS_STATUS_ID} variant="error">
          {shownDigitsError}
        </ToolStatus>
        <ToolStatus id={PERIOD_STATUS_ID} variant="error">
          {shownPeriodError}
        </ToolStatus>
        <ToolStatus id={TIMESTAMP_STATUS_ID} variant="error">
          {shownTimestampError}
        </ToolStatus>
      </div>
      {uriResult?.ok && (
        <ToolNotice variant="info">
          Press Enter to import this otpauth URI.
        </ToolNotice>
      )}
      {computeError && <ToolNotice variant="error">{computeError}</ToolNotice>}

      {/* Codes */}
      {ready && (
        <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className={TOOL_LEGEND_CLASS}>Current code</div>
              <output
                aria-label={
                  currentCode
                    ? `Current code ${currentCode.split("").join(" ")}`
                    : "Computing the current code"
                }
                className="flex gap-3 font-mono text-4xl font-semibold tracking-wider text-gray-900 dark:text-gray-100"
              >
                {splitCode(currentCode ?? "-".repeat(digits)).map((part, i) => (
                  <span key={i} className={currentCode ? undefined : "opacity-30"}>
                    {part}
                  </span>
                ))}
              </output>
            </div>
            <CopyButton
              label="Copy current code"
              getText={() => currentCode ?? ""}
              onClick={() => trackCopy("current")}
              disabled={!currentCode}
            />
          </div>

          {remaining !== null && (
            <div className="mt-3">
              {/* Decorative: the text below carries the countdown, and a
                  progressbar value changing every second is noisy for
                  screen readers. */}
              <div
                aria-hidden="true"
                className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700 forced-colors:border forced-colors:border-[CanvasText]"
              >
                <div
                  className="h-full rounded-full bg-blue-600 dark:bg-blue-400 forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]"
                  style={{ width: `${(remaining / period) * 100}%` }}
                />
              </div>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Next code in {remaining} s
              </p>
            </div>
          )}
          {hasCustomTime && windowStartMs !== null && (
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              Valid from {formatUtc(windowStartMs)} until{" "}
              {formatUtc(windowStartMs + period * 1000)} (custom timestamp).
            </p>
          )}

          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2 dark:border-gray-800">
            <AdjacentCode
              label="Previous code"
              code={shown.previous}
              copyLabel="Copy previous code"
              onCopy={() => trackCopy("previous")}
            />
            <AdjacentCode
              label="Next code"
              code={shown.next}
              copyLabel="Copy next code"
              onCopy={() => trackCopy("next")}
            />
          </div>
        </div>
      )}

      {/* Advanced */}
      <div>
        <ToolBtn
          onClick={toggleAdvanced}
          aria-expanded={advancedOpen}
          aria-controls={advancedOpen ? "totp-advanced" : undefined}
        >
          {advancedOpen ? "Hide advanced" : "Show advanced"}
        </ToolBtn>

        {advancedOpen && (
          <div id="totp-advanced" className="mt-4 space-y-6">
            {/* Custom timestamp */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="totp-timestamp" className={TOOL_LABEL_CLASS}>
                  Timestamp (Unix seconds)
                </label>
                <ToolBtn onClick={() => setTimestampInput("")} disabled={!hasCustomTime}>
                  Use current time
                </ToolBtn>
              </div>
              <input
                id="totp-timestamp"
                type="text"
                inputMode="numeric"
                value={timestampInput}
                onChange={(e) => setTimestampInput(e.target.value)}
                placeholder={
                  nowSeconds !== null ? `Current time: ${nowSeconds}` : "Current time"
                }
                autoComplete="off"
                spellCheck={false}
                aria-invalid={shownTimestampError ? true : undefined}
                aria-describedby={TIMESTAMP_STATUS_ID}
                className={TOOL_INPUT_CLASS}
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Leave empty to follow the clock of this device.
              </p>
            </div>

            {/* otpauth URI */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="totp-issuer" className={`mb-1.5 block ${TOOL_LABEL_CLASS}`}>
                  Issuer (optional)
                </label>
                <input
                  id="totp-issuer"
                  type="text"
                  value={issuer}
                  onChange={(e) => setIssuer(e.target.value)}
                  placeholder="e.g. Example"
                  autoComplete="off"
                  spellCheck={false}
                  className={TOOL_INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="totp-account" className={`mb-1.5 block ${TOOL_LABEL_CLASS}`}>
                  Account
                </label>
                <input
                  id="totp-account"
                  type="text"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="user"
                  autoComplete="off"
                  spellCheck={false}
                  className={TOOL_INPUT_CLASS}
                />
              </div>
            </div>

            {otpauthUri ? (
              <>
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="totp-uri" className={TOOL_LABEL_CLASS}>
                      otpauth URI
                    </label>
                    <CopyButton
                      label="Copy otpauth URI"
                      getText={() => otpauthUri}
                      onClick={() => trackCopy("uri")}
                    />
                  </div>
                  <textarea
                    id="totp-uri"
                    value={otpauthUri}
                    readOnly
                    aria-readonly="true"
                    rows={3}
                    className={READONLY_CLASS}
                  />
                </div>

                {qr && (
                  <div>
                    <div className={`mb-1.5 ${TOOL_LABEL_CLASS}`}>QR code</div>
                    <svg
                      role="img"
                      aria-label="QR code of the otpauth URI"
                      viewBox={`0 0 ${qr.size} ${qr.size}`}
                      shapeRendering="crispEdges"
                      className="h-56 w-56 rounded-md border border-gray-500 dark:border-gray-500"
                    >
                      <rect width={qr.size} height={qr.size} fill="#ffffff" />
                      <path d={qr.path} fill="#000000" />
                    </svg>
                  </div>
                )}

                <ToolNotice variant="warning">
                  The URI and the QR code contain the secret. Anyone who sees
                  them can generate the same codes.
                </ToolNotice>
              </>
            ) : (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {hasSecret
                  ? "Fix the errors above to see the otpauth URI and QR code."
                  : "Enter a secret to see the otpauth URI and QR code."}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Private sub-component                                              */
/* ------------------------------------------------------------------ */

function AdjacentCode({
  label,
  code,
  copyLabel,
  onCopy,
}: {
  label: string;
  code: string | null;
  /** Accessible name of the copy button. */
  copyLabel: string;
  /** Runs before copying, for analytics. */
  onCopy: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {label}
        </div>
        <div className="font-mono text-lg text-gray-900 dark:text-gray-100">
          {code ?? "—"}
        </div>
      </div>
      <CopyButton
        label={copyLabel}
        getText={() => code ?? ""}
        onClick={onCopy}
        disabled={!code}
      />
    </div>
  );
}
