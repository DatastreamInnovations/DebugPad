"use client";

/* ------------------------------------------------------------------ */
/*  Shared UI primitives for interactive tool components               */
/* ------------------------------------------------------------------ */

/** Small action button used for Copy, Clear, Sample, etc. */
export function ToolBtn(
  props: React.ButtonHTMLAttributes<HTMLButtonElement>,
) {
  return (
    <button
      type="button"
      {...props}
      className="rounded-md border border-gray-500 bg-white min-h-9 px-3 py-1 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 pointer-coarse:min-h-10 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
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
        "relative px-3 py-1.5 text-sm font-medium transition-colors first:rounded-l-md last:rounded-r-md focus-visible:z-10",
        active
          ? // System colours keep the selected state visible in forced-colors mode.
            "bg-gray-900 text-white dark:bg-white dark:text-gray-900 forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
          : "bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
        divider ? "border-l border-gray-500 dark:border-gray-500" : "",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

/** Coloured notice banner for errors, warnings, success, and info messages. */
export function ToolNotice({
  variant,
  children,
}: {
  variant: "error" | "warning" | "success" | "info";
  children: React.ReactNode;
}) {
  const styles = {
    error:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300",
    warning:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300",
    success:
      "border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300",
    info:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300",
  };

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-md border px-3 py-2 text-sm ${styles[variant]}`}
    >
      {children}
    </div>
  );
}