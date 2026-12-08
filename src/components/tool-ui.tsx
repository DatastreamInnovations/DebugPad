"use client";

import { useId } from "react";
import { announce } from "@/components/LiveAnnouncer";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

/* ------------------------------------------------------------------ */
/*  Shared UI primitives for interactive tool components               */
/* ------------------------------------------------------------------ */

const BTN_BASE =
  "min-h-9 rounded-md border px-3 py-1 font-mono text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 pointer-coarse:min-h-10";
const BTN_VARIANTS = {
  default:
    "border-control bg-surface text-label hover:bg-sunken dark:bg-sunken dark:hover:bg-gray-700",
  // The one main action of a tool, in the signal colour. The dark border
  // carries the 3:1 edge that amber on a light page cannot.
  primary:
    "border-gray-900 bg-signal text-on-signal hover:bg-amber-300 dark:border-signal",
};

/** Small action button used for Copy, Clear, Sample, etc. */
export function ToolBtn({
  variant = "default",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof BTN_VARIANTS;
}) {
  return (
    <button
      type="button"
      {...props}
      className={`${BTN_BASE} ${BTN_VARIANTS[variant]}`}
    />
  );
}

/** Toggle button for segmented controls (mode, direction, etc.). */
export function ToolToggle({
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
        // relative + z-10 on focus keeps the focus ring above the neighbours.
        "relative px-3 py-1.5 font-mono text-sm font-medium transition-colors first:rounded-l-md last:rounded-r-md focus-visible:z-10",
        active
          ? // System colours keep the selected state visible in forced-colors mode.
            "bg-gray-900 text-white dark:bg-white dark:text-gray-900 forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
          : "bg-surface text-label hover:bg-sunken dark:bg-sunken dark:hover:bg-gray-700",
        divider ? "border-l border-control" : "",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

const NOTICE_STYLES = {
  error:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300",
  warning:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300",
  success:
    "border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300",
  info:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300",
};

export type NoticeVariant = keyof typeof NOTICE_STYLES;

const NOTICE_CLASS = "rounded-md border px-3 py-2 text-sm break-words";
// The status rail: the same strip on every tool, monospace, with a heavy
// left edge in the colour of the state. The words always carry the state too.
const RAIL_CLASS = "rounded-md border border-l-4 px-3 py-2 font-mono text-sm break-words";

/**
 * Static coloured banner for content that is part of the page, such as a
 * standing warning. It is not a live region: for messages that appear in
 * response to user input, use `ToolStatus`.
 */
export function ToolNotice({
  variant,
  children,
}: {
  variant: NoticeVariant;
  children: React.ReactNode;
}) {
  return (
    <div className={`${NOTICE_CLASS} ${NOTICE_STYLES[variant]}`}>{children}</div>
  );
}

/**
 * Live status line for a tool: results, validation errors, "no matches".
 *
 * The region is mounted from the first render, even while empty, because
 * screen readers only announce changes inside a live region that already
 * exists. It is polite (`role="status"`), so it never interrupts typing.
 *
 * Point the related input at it with `aria-describedby={id}`.
 * Change `announceKey` to have an unchanged message announced again, for
 * example when the user repeats an action and gets the same error.
 */
export function ToolStatus({
  id,
  variant = "info",
  announceKey,
  children,
}: {
  id?: string;
  variant?: NoticeVariant;
  announceKey?: string | number;
  children?: React.ReactNode;
}) {
  const hasMessage =
    children !== null && children !== undefined && children !== false && children !== "";

  return (
    // While empty the region is taken out of the layout flow (not hidden:
    // a display:none region is not observed), so it adds no blank gap.
    <div id={id} role="status" className={hasMessage ? undefined : "sr-only"}>
      {hasMessage && (
        <div key={announceKey} className={`${RAIL_CLASS} ${NOTICE_STYLES[variant]}`}>
          {children}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Form fields                                                        */
/* ------------------------------------------------------------------ */

export const TOOL_LABEL_CLASS = "font-mono text-sm font-medium text-label";

const FIELD_CLASS =
  // 16px on touch devices: iOS zooms the page when a smaller field takes focus.
  "w-full rounded-md border border-control px-3 py-2 font-mono text-sm text-ink placeholder:text-muted focus:border-link pointer-coarse:text-base";
const FIELD_EDITABLE_CLASS = "bg-surface";
const FIELD_READONLY_CLASS = "bg-sunken";

/** Class string for a single-line code input that matches `ToolTextarea`. */
export const TOOL_INPUT_CLASS = `${FIELD_CLASS} ${FIELD_EDITABLE_CLASS}`;

type ToolTextareaProps = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className" | "aria-invalid" | "aria-describedby"
> & {
  /** Visible label, also the accessible name. */
  label: string;
  /** Buttons shown on the right of the label row (Copy, Clear, ...). */
  actions?: React.ReactNode;
  /** Marks the field invalid for assistive technology. */
  invalid?: boolean;
  /** Id of the element holding the status or error text for this field. */
  describedBy?: string;
  ref?: React.Ref<HTMLTextAreaElement>;
};

/**
 * Labelled monospace textarea for tool input and output.
 * Code fields never want spell checking, autocorrect or autocapitalisation.
 */
export function ToolTextarea({
  label,
  actions,
  invalid,
  describedBy,
  id,
  readOnly,
  ref,
  ...rest
}: ToolTextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <div>
      <div className="mb-1.5 flex min-h-9 items-center justify-between gap-2">
        <label htmlFor={fieldId} className={TOOL_LABEL_CLASS}>
          {label}
        </label>
        {actions && <div className="flex gap-2">{actions}</div>}
      </div>
      <textarea
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        {...rest}
        ref={ref}
        id={fieldId}
        readOnly={readOnly}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        className={`${FIELD_CLASS} resize-y ${readOnly ? FIELD_READONLY_CLASS : FIELD_EDITABLE_CLASS}`}
      />
    </div>
  );
}

/**
 * Read-only result pane. A <pre> rather than a textarea so the content can
 * carry markup such as syntax colours. It is focusable, so keyboard users
 * can scroll it, and named by its visible label.
 *
 * Inside `ToolWorkspace` it takes the height of the input next to it.
 */
export function ToolOutput({
  id,
  label,
  actions,
  placeholder,
  children,
}: {
  id: string;
  label: string;
  actions?: React.ReactNode;
  /** Shown, muted, while there is no content. */
  placeholder?: string;
  children?: React.ReactNode;
}) {
  const labelId = `${id}-label`;
  // `false` too: callers write {hasOutput && ...}.
  const isEmpty =
    children === undefined || children === null || children === false || children === "";

  return (
    <div className="flex min-w-0 flex-col">
      <div className="mb-1.5 flex min-h-9 items-center justify-between gap-2">
        <span id={labelId} className={TOOL_LABEL_CLASS}>
          {label}
        </span>
        {actions && <div className="flex gap-2">{actions}</div>}
      </div>
      <pre
        id={id}
        tabIndex={0}
        role="region"
        aria-labelledby={labelId}
        className={`${FIELD_CLASS} ${FIELD_READONLY_CLASS} min-h-40 flex-1 overflow-auto max-lg:max-h-96 lg:basis-0`}
      >
        {isEmpty ? (
          <span className="text-muted">{placeholder}</span>
        ) : (
          children
        )}
      </pre>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Copy                                                               */
/* ------------------------------------------------------------------ */

/**
 * Copy-to-clipboard button.
 *
 * `label` is the full accessible name ("Copy output", "Copy current code")
 * so several copy buttons on one page can be told apart; the visible text
 * stays "Copy". Success and failure are shown on the button and announced
 * through the page's live region.
 */
export function CopyButton({
  label,
  getText,
  onClick,
  disabled,
}: {
  label: string;
  getText: () => string;
  /** Runs before copying, e.g. for analytics. */
  onClick?: () => void;
  disabled?: boolean;
}) {
  const { state, copy } = useCopyToClipboard();

  async function handleClick() {
    onClick?.();
    const ok = await copy(getText());
    announce(ok ? "Copied to clipboard" : "Copy failed. Select the text and copy it manually.");
  }

  return (
    <ToolBtn onClick={handleClick} disabled={disabled} aria-label={label}>
      {state === "copied" ? "Copied!" : state === "failed" ? "Copy failed" : "Copy"}
    </ToolBtn>
  );
}

/* ------------------------------------------------------------------ */
/*  Segmented control                                                  */
/* ------------------------------------------------------------------ */

export const TOOL_LEGEND_CLASS =
  "mb-1.5 font-mono text-xs font-medium uppercase tracking-wide text-muted";

/**
 * A small set of mutually exclusive options shown as joined buttons.
 * The fieldset and legend name the group; each option reports its state
 * with `aria-pressed`.
 */
export function SegmentedControl<T extends string>({
  legend,
  value,
  onChange,
  options,
}: {
  legend: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
}) {
  return (
    <fieldset>
      <legend className={TOOL_LEGEND_CLASS}>{legend}</legend>
      {/* No overflow-hidden here: it would clip the focus ring. */}
      <div className="inline-flex rounded-md border border-control">
        {options.map((option, index) => (
          <ToolToggle
            key={option.value}
            active={option.value === value}
            onClick={() => onChange(option.value)}
            divider={index > 0}
          >
            {option.label}
          </ToolToggle>
        ))}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/*  Workspace layout                                                   */
/* ------------------------------------------------------------------ */

/**
 * Layout for tools that turn one text into another: a status line, a
 * toolbar, then input and output side by side (stacked below `lg`).
 * DOM order equals visual order, so keyboard and reading order match.
 */
export function ToolWorkspace({
  status,
  toolbar,
  input,
  output,
}: {
  status: React.ReactNode;
  toolbar?: React.ReactNode;
  input: React.ReactNode;
  output: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      {status}
      {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
      <div className="grid gap-4 lg:grid-cols-2">
        {input}
        {output}
      </div>
    </div>
  );
}
