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
      className="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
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
        "px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
          : "bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
        divider ? "border-l border-gray-300 dark:border-gray-600" : "",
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