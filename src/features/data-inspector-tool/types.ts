export type DataMode = "json" | "xml";

export type FormatResult =
  | { ok: true; data: string }
  | { ok: false; error: string };

export type QueryResult =
  | { ok: true; results: string[]; count: number }
  | { ok: false; error: string };
