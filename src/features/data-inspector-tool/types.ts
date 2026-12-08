export type DataMode = "json" | "xml";

export type FormatResult =
  | { ok: true; data: string }
  /** `offset` is the character position of the fault in the input, when known. */
  | { ok: false; error: string; offset?: number };

export type QueryResult =
  | { ok: true; results: string[]; count: number }
  | { ok: false; error: string };
