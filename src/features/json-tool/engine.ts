/* ------------------------------------------------------------------ */
/*  Lossless JSON engine                                               */
/*                                                                     */
/*  Works on the text of a document instead of on parsed values, so    */
/*  formatting changes whitespace only: numbers keep their notation    */
/*  and every digit, keys keep their order, duplicate keys survive,    */
/*  and string escapes are left as written. `JSON.parse` followed by   */
/*  `JSON.stringify` guarantees none of that.                          */
/* ------------------------------------------------------------------ */

export type TokenType =
  | "punct" // { } [ ] : ,
  | "string" // "double quoted"
  | "number"
  | "literal" // true, false, null
  // Not JSON. Recognised so errors can name the problem and repair can fix it.
  | "comment" // // line or /* block */
  | "single-quoted" // 'string'
  | "word" // bare identifier, e.g. an unquoted key
  | "invalid";

export interface Token {
  type: TokenType;
  text: string;
  /** Offset of the first character in the source. */
  start: number;
  /** Offset just past the last character. */
  end: number;
  /** For "invalid" tokens: what is wrong, and where. */
  problem?: { message: string; offset: number };
}

export interface JsonSyntaxError {
  /** What the parser expected or found, in plain words. */
  message: string;
  /** A likely cause and fix, when the pattern is recognisable. */
  hint?: string;
  /** Character offset of the fault in the source. */
  offset: number;
  /** 1-based line and column of the fault. */
  line: number;
  column: number;
}

export type EngineResult =
  | { ok: true; data: string }
  | { ok: false; error: JsonSyntaxError };

const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const NUMBER_LIKE = /[-+.\dA-Za-z]+/y;
const WORD = /[A-Za-z_$][\w$]*/y;
const HEX4 = /^[0-9a-fA-F]{4}$/;

function isWhitespace(ch: string): boolean {
  return ch === " " || ch === "\t" || ch === "\n" || ch === "\r";
}

/** Split source text into tokens. Whitespace between tokens is skipped. */
export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < source.length) {
    const ch = source[i];

    if (isWhitespace(ch)) {
      i++;
      continue;
    }

    if ("{}[]:,".includes(ch)) {
      tokens.push({ type: "punct", text: ch, start: i, end: i + 1 });
      i++;
      continue;
    }

    if (ch === '"') {
      const token = readString(source, i);
      tokens.push(token);
      i = token.end;
      continue;
    }

    if (ch === "'") {
      let end = i + 1;
      while (end < source.length && source[end] !== "'" && source[end] !== "\n") {
        if (source[end] === "\\") end++;
        end++;
      }
      const closed = source[end] === "'";
      end = Math.min(closed ? end + 1 : end, source.length);
      tokens.push(
        closed
          ? { type: "single-quoted", text: source.slice(i, end), start: i, end }
          : invalid(source, i, end, "this string is never closed", i),
      );
      i = end;
      continue;
    }

    if (ch === "/" && (source[i + 1] === "/" || source[i + 1] === "*")) {
      let end: number;
      if (source[i + 1] === "/") {
        const newline = source.indexOf("\n", i);
        end = newline === -1 ? source.length : newline;
      } else {
        const close = source.indexOf("*/", i + 2);
        end = close === -1 ? source.length : close + 2;
      }
      tokens.push({ type: "comment", text: source.slice(i, end), start: i, end });
      i = end;
      continue;
    }

    if (ch === "-" || ch === "+" || ch === "." || (ch >= "0" && ch <= "9")) {
      NUMBER.lastIndex = i;
      const match = NUMBER.exec(source);
      NUMBER_LIKE.lastIndex = i;
      const run = NUMBER_LIKE.exec(source);
      const runEnd = run ? i + run[0].length : i + 1;
      // A valid number must not run on into more number-like characters
      // ("01", "1.", "1e", "12abc").
      if (match && i + match[0].length === runEnd) {
        tokens.push({ type: "number", text: match[0], start: i, end: runEnd });
      } else {
        tokens.push(invalid(source, i, runEnd, "this is not a valid JSON number", i));
      }
      i = runEnd;
      continue;
    }

    WORD.lastIndex = i;
    const word = WORD.exec(source);
    if (word) {
      const text = word[0];
      const end = i + text.length;
      const type: TokenType =
        text === "true" || text === "false" || text === "null" ? "literal" : "word";
      tokens.push({ type, text, start: i, end });
      i = end;
      continue;
    }

    // Take a whole code point so a stray emoji is reported as one character.
    const size = source.codePointAt(i)! > 0xffff ? 2 : 1;
    tokens.push(invalid(source, i, i + size, `unexpected character ${JSON.stringify(source.slice(i, i + size))}`, i));
    i += size;
  }

  return tokens;
}

function invalid(source: string, start: number, end: number, message: string, offset: number): Token {
  return { type: "invalid", text: source.slice(start, end), start, end, problem: { message, offset } };
}

/** Read a double-quoted string starting at `start`, checking its contents. */
function readString(source: string, start: number): Token {
  let i = start + 1;
  let problem: Token["problem"];

  while (i < source.length && source[i] !== '"') {
    const ch = source[i];
    if (ch === "\\") {
      const next = source[i + 1];
      if (next === "u") {
        if (!HEX4.test(source.slice(i + 2, i + 6))) {
          problem ??= { message: "\\u must be followed by four hexadecimal digits", offset: i };
        }
      } else if (next === undefined || !'"\\/bfnrt'.includes(next)) {
        problem ??= { message: `"\\${next ?? ""}" is not a valid escape sequence`, offset: i };
      }
      i += 2;
      continue;
    }
    if (ch < " ") {
      problem ??= {
        message:
          ch === "\n" || ch === "\r"
            ? "a string cannot contain a line break; use \\n"
            : "a string cannot contain a raw control character; escape it",
        offset: i,
      };
    }
    i++;
  }

  if (i >= source.length) {
    return invalid(source, start, source.length, "this string is never closed", start);
  }
  const end = i + 1;
  return problem
    ? invalid(source, start, end, problem.message, problem.offset)
    : { type: "string", text: source.slice(start, end), start, end };
}

/* ------------------------------------------------------------------ */
/*  Validation                                                         */
/* ------------------------------------------------------------------ */

type Expect =
  | "value" // a value must come next
  | "value-or-close" // just after "["
  | "key-or-close" // just after "{"
  | "key" // after a comma inside an object
  | "colon"
  | "comma-or-close" // after a value inside a container
  | "end"; // after the top-level value

type Fault = { message: string; hint?: string; offset: number };

/** Check that tokens form exactly one JSON value. Returns the first fault. */
function findFault(tokens: Token[], sourceLength: number): Fault | null {
  // Explicit stack, not recursion: deeply nested input must not overflow.
  const stack: ("object" | "array")[] = [];
  let expect: Expect = "value";
  // The comma that led to the current "value" / "key" expectation, if any.
  let pendingComma: Token | null = null;

  const afterValue = (): Expect => (stack.length === 0 ? "end" : "comma-or-close");

  for (const token of tokens) {
    if (token.type === "comment") {
      return {
        message: "comments are not allowed in JSON",
        hint: "Remove the comment.",
        offset: token.start,
      };
    }
    if (token.type === "invalid") {
      return { message: token.problem!.message, offset: token.problem!.offset };
    }

    const top = stack[stack.length - 1];
    const isClose = token.text === "}" || token.text === "]";

    switch (expect) {
      case "end":
        return {
          message: "unexpected content after the end of the JSON value",
          hint: "A document holds one value. Wrap several values in an array.",
          offset: token.start,
        };

      case "value":
      case "value-or-close": {
        if (token.type === "punct") {
          if (token.text === "{") {
            stack.push("object");
            expect = "key-or-close";
          } else if (token.text === "[") {
            stack.push("array");
            expect = "value-or-close";
          } else if (token.text === "]" && expect === "value-or-close") {
            stack.pop();
            expect = afterValue();
          } else if (isClose && pendingComma) {
            return trailingComma(pendingComma, token);
          } else {
            return { message: `expected a value but found "${token.text}"`, offset: token.start };
          }
        } else if (token.type === "single-quoted") {
          return singleQuotes(token);
        } else if (token.type === "word") {
          return {
            message: `unexpected word "${token.text}"`,
            hint: wordHint(token.text),
            offset: token.start,
          };
        } else {
          expect = afterValue();
        }
        pendingComma = null;
        break;
      }

      case "key":
      case "key-or-close": {
        if (token.type === "string") {
          expect = "colon";
        } else if (token.text === "}" && token.type === "punct") {
          if (expect === "key") return trailingComma(pendingComma!, token);
          stack.pop();
          expect = afterValue();
        } else if (token.type === "word" || token.type === "number" || token.type === "literal") {
          return {
            message: `the property name ${token.text} is not in double quotes`,
            hint: `Write "${token.text}" instead.`,
            offset: token.start,
          };
        } else if (token.type === "single-quoted") {
          return singleQuotes(token);
        } else {
          return {
            message: `expected a property name in double quotes but found "${token.text}"`,
            offset: token.start,
          };
        }
        pendingComma = null;
        break;
      }

      case "colon":
        if (token.type === "punct" && token.text === ":") {
          expect = "value";
        } else {
          return { message: `expected ":" after the property name`, offset: token.start };
        }
        break;

      case "comma-or-close": {
        const close = top === "object" ? "}" : "]";
        if (token.type === "punct" && token.text === ",") {
          pendingComma = token;
          expect = top === "object" ? "key" : "value";
        } else if (token.type === "punct" && token.text === close) {
          stack.pop();
          expect = afterValue();
        } else if (token.type === "punct") {
          return { message: `expected "," or "${close}" but found "${token.text}"`, offset: token.start };
        } else {
          return {
            message: `expected "," or "${close}" before this value`,
            hint: "A comma is probably missing between two entries.",
            offset: token.start,
          };
        }
        break;
      }
    }
  }

  if (expect === "end") return null;
  if (tokens.length === 0) return { message: "the document is empty", offset: 0 };
  const open = stack[stack.length - 1];
  return {
    message: open
      ? `the document ends before "${open === "object" ? "}" : "]"}" closes the ${open}`
      : "the document ends where a value is expected",
    offset: sourceLength,
  };
}

function trailingComma(comma: Token, close: Token): Fault {
  return {
    message: `trailing comma before "${close.text}"`,
    hint: "JSON does not allow a comma after the last entry. Remove it.",
    offset: comma.start,
  };
}

function singleQuotes(token: Token): Fault {
  return {
    message: "strings must use double quotes, not single quotes",
    hint: `Write "${token.text.slice(1, -1)}" instead.`,
    offset: token.start,
  };
}

function wordHint(word: string): string | undefined {
  const lower = word.toLowerCase();
  if (lower === "true" || lower === "false" || lower === "null") {
    return `JSON is case-sensitive. Write ${lower}.`;
  }
  if (word === "None") return "Python's None is null in JSON.";
  if (word === "undefined" || word === "NaN" || word === "Infinity") {
    return `${word} has no JSON form. Use null or a string.`;
  }
  return "Text values need double quotes.";
}

function locate(source: string, offset: number): { line: number; column: number } {
  let line = 1;
  let lineStart = 0;
  for (let i = source.indexOf("\n"); i !== -1 && i < offset; i = source.indexOf("\n", i + 1)) {
    line++;
    lineStart = i + 1;
  }
  return { line, column: offset - lineStart + 1 };
}

function check(source: string): { tokens: Token[]; error: JsonSyntaxError | null } {
  const tokens = tokenize(source);
  const fault = findFault(tokens, source.length);
  return { tokens, error: fault ? { ...fault, ...locate(source, fault.offset) } : null };
}

/** One-line description of a syntax error, with its location and hint. */
export function describeError(error: JsonSyntaxError): string {
  const base = `Invalid JSON at line ${error.line}, column ${error.column}: ${error.message}`;
  return error.hint ? `${base}. ${error.hint}` : base;
}

/* ------------------------------------------------------------------ */
/*  Validate / format / minify                                         */
/* ------------------------------------------------------------------ */

/** Check syntax only. */
export function validateLossless(source: string): JsonSyntaxError | null {
  return check(source).error;
}

/** Pretty-print. Only whitespace between tokens changes. */
export function formatLossless(source: string, indent = 2): EngineResult {
  const { tokens, error } = check(source);
  if (error) return { ok: false, error };

  const newline = (depth: number) => "\n" + " ".repeat(depth * indent);
  let out = "";
  let depth = 0;

  for (let i = 0; i < tokens.length; i++) {
    const { text } = tokens[i];
    if (text === "{" || text === "[") {
      const next = tokens[i + 1]?.text;
      if (next === "}" || next === "]") {
        // Empty containers stay on one line.
        out += text + next;
        i++;
      } else {
        depth++;
        out += text + newline(depth);
      }
    } else if (text === "}" || text === "]") {
      depth--;
      out += newline(depth) + text;
    } else if (text === ",") {
      out += text + newline(depth);
    } else if (text === ":") {
      out += ": ";
    } else {
      out += text;
    }
  }

  return { ok: true, data: out };
}

/** Remove all whitespace between tokens. */
export function minifyLossless(source: string): EngineResult {
  const { tokens, error } = check(source);
  if (error) return { ok: false, error };
  return { ok: true, data: tokens.map((token) => token.text).join("") };
}

/* ------------------------------------------------------------------ */
/*  Repair                                                             */
/* ------------------------------------------------------------------ */

export type RepairKind =
  | "trailing-comma"
  | "single-quotes"
  | "unquoted-key"
  | "comment";

export interface Repair {
  /** The repaired document. It is valid JSON. */
  text: string;
  /** What was changed, and how many times. */
  fixes: { kind: RepairKind; count: number }[];
}

/**
 * Try to turn almost-JSON into JSON by applying a fixed set of safe,
 * mechanical fixes. Everything else in the document, including its
 * whitespace, is left as written.
 *
 * Returns null when nothing can be fixed or the result would still be
 * invalid. Repair changes the document, so callers must show the result
 * and let the user decide; never apply it silently.
 */
export function repairJson(source: string): Repair | null {
  const tokens = tokenize(source);
  const counts: Record<RepairKind, number> = {
    "trailing-comma": 0,
    "single-quotes": 0,
    "unquoted-key": 0,
    comment: 0,
  };

  // Tokens that matter for structure; comments never do.
  const significant = tokens.filter((token) => token.type !== "comment");
  const nextSignificant = new Map<Token, Token | undefined>();
  significant.forEach((token, index) => nextSignificant.set(token, significant[index + 1]));

  let out = "";
  let cursor = 0;

  for (const token of tokens) {
    out += source.slice(cursor, token.start);
    cursor = token.end;
    const next = nextSignificant.get(token);

    if (token.type === "comment") {
      counts.comment++;
      // A comment can be the only thing separating two tokens (1/**/2).
      // Removing it must not join them into a different value.
      const before = out[out.length - 1] ?? " ";
      const after = source[token.end] ?? " ";
      if (isWordChar(before) && isWordChar(after)) out += " ";
    } else if (token.type === "single-quoted") {
      counts["single-quotes"]++;
      out += toDoubleQuoted(token.text);
    } else if (token.type === "word" && next?.text === ":") {
      counts["unquoted-key"]++;
      out += `"${token.text}"`;
    } else if (token.text === "," && token.type === "punct" && (next?.text === "}" || next?.text === "]")) {
      counts["trailing-comma"]++;
    } else {
      out += token.text;
    }
  }
  out += source.slice(cursor);

  const fixes = (Object.keys(counts) as RepairKind[])
    .filter((kind) => counts[kind] > 0)
    .map((kind) => ({ kind, count: counts[kind] }));

  if (fixes.length === 0 || validateLossless(out) !== null) return null;
  return { text: out, fixes };
}

/** Part of a number, literal or word: characters that would fuse if adjacent. */
function isWordChar(ch: string): boolean {
  return /[\w$.+-]/.test(ch);
}

/** Rewrite 'single quoted' as "double quoted", keeping the content's meaning. */
function toDoubleQuoted(text: string): string {
  const inner = text.slice(1, -1);
  let out = "";
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === "\\" && inner[i + 1] === "'") {
      out += "'";
      i++;
    } else if (ch === "\\") {
      out += ch + (inner[i + 1] ?? "");
      i++;
    } else if (ch === '"') {
      out += '\\"';
    } else {
      out += ch;
    }
  }
  return `"${out}"`;
}

/* ------------------------------------------------------------------ */
/*  Highlighting                                                       */
/* ------------------------------------------------------------------ */

export type HighlightKind = "key" | "string" | "number" | "literal" | "plain";

export interface HighlightSegment {
  kind: HighlightKind;
  text: string;
}

/**
 * Split JSON text into coloured segments for display. The segments join
 * back to exactly the input, so highlighting never changes what is shown
 * or copied.
 */
export function highlightJson(source: string): HighlightSegment[] {
  const tokens = tokenize(source);
  const segments: HighlightSegment[] = [];
  let cursor = 0;

  const push = (kind: HighlightKind, text: string) => {
    if (!text) return;
    const last = segments[segments.length - 1];
    if (last && last.kind === kind) last.text += text;
    else segments.push({ kind, text });
  };

  tokens.forEach((token, index) => {
    push("plain", source.slice(cursor, token.start));
    cursor = token.end;
    let kind: HighlightKind = "plain";
    if (token.type === "string") kind = tokens[index + 1]?.text === ":" ? "key" : "string";
    else if (token.type === "number") kind = "number";
    else if (token.type === "literal") kind = "literal";
    push(kind, token.text);
  });
  push("plain", source.slice(cursor));

  return segments;
}
