import { memo } from "react";
import { highlightJson, type HighlightKind } from "./engine";

/* Every colour is at least 4.5:1 on the output pane in both themes. */
const KIND_CLASS: Record<HighlightKind, string | undefined> = {
  key: "text-blue-700 dark:text-blue-300",
  string: "text-green-800 dark:text-green-300",
  number: "text-amber-800 dark:text-amber-300",
  literal: "text-purple-700 dark:text-purple-300",
  plain: undefined,
};

/** Above this size the text is shown uncoloured to keep the page responsive. */
const MAX_HIGHLIGHT_LENGTH = 200_000;

/**
 * JSON text with syntax colours. The rendered text is exactly `json`:
 * colour is decoration only and carries no information of its own.
 *
 * Memoised: the parent re-renders on every keystroke in the input, and
 * tokenising a large output each time would make typing lag.
 */
export const JsonHighlight = memo(function JsonHighlight({ json }: { json: string }) {
  if (json.length > MAX_HIGHLIGHT_LENGTH) return <>{json}</>;

  return (
    <>
      {highlightJson(json).map((segment, index) =>
        KIND_CLASS[segment.kind] ? (
          <span key={index} className={KIND_CLASS[segment.kind]}>
            {segment.text}
          </span>
        ) : (
          segment.text
        ),
      )}
    </>
  );
});
