import { describe, it, expect } from "vitest";
import {
  describeError,
  formatLossless,
  highlightJson,
  minifyLossless,
  repairJson,
  tokenize,
  validateLossless,
} from "./engine";

const data = (result: ReturnType<typeof formatLossless>) => {
  if (!result.ok) throw new Error(describeError(result.error));
  return result.data;
};

/* ------------------------------------------------------------------ */
/*  Agreement with JSON.parse                                          */
/* ------------------------------------------------------------------ */

const VALID = [
  "null",
  "true",
  "false",
  "0",
  "-0",
  "12",
  "-1.5",
  "1e5",
  "1E+5",
  "1.25e-3",
  '""',
  '"a\\"b\\\\c\\/d\\b\\f\\n\\r\\t\\u00e9"',
  '"é 🌍"',
  "[]",
  "{}",
  "[[]]",
  '{"a":{}}',
  ' \t\r\n {"a" : [1 , 2 , {"b" : null}] } \n',
  '{"a":1,"a":2}',
  '{"":0}',
  '[1,"two",true,null,{"three":[3]}]',
];

const INVALID = [
  "",
  "   ",
  "{",
  "}",
  "[",
  "]",
  "[1,]",
  '{"a":1,}',
  "{a:1}",
  "{'a':1}",
  '{"a" 1}',
  '{"a":}',
  '{"a":1 "b":2}',
  "[1 2]",
  "01",
  "1.",
  ".5",
  "+1",
  "1e",
  "-",
  "0x10",
  "tru",
  "True",
  "undefined",
  "NaN",
  '"unterminated',
  '"bad \\x escape"',
  '"bad \\u12 escape"',
  '"line\nbreak"',
  '"tab\tinside"',
  "1 2",
  "{} []",
  '{"a":1} // comment',
  '/* c */ {"a":1}',
  "[1,,2]",
  '{"a"::1}',
  "[}",
  '{"a":1]',
  "@",
];

describe("validity agrees with JSON.parse", () => {
  it.each(VALID)("accepts %j", (source) => {
    expect(() => JSON.parse(source)).not.toThrow();
    expect(validateLossless(source)).toBeNull();
  });

  it.each(INVALID)("rejects %j", (source) => {
    expect(() => JSON.parse(source)).toThrow();
    expect(validateLossless(source)).not.toBeNull();
  });
});

/* ------------------------------------------------------------------ */
/*  Format / minify                                                    */
/* ------------------------------------------------------------------ */

describe("formatLossless", () => {
  it("matches JSON.stringify for documents it would not alter", () => {
    const value = {
      store: { name: "DebugPad Books", open: true, tags: [], meta: {} },
      books: [{ title: "A", price: 9.5 }, { title: "B", price: 12 }],
      nothing: null,
    };
    expect(data(formatLossless(JSON.stringify(value)))).toBe(JSON.stringify(value, null, 2));
    expect(data(formatLossless(JSON.stringify(value), 4))).toBe(JSON.stringify(value, null, 4));
  });

  it("keeps numbers exactly as written", () => {
    const source = '[12345678901234567890,1.0,1e2,1E+2,-0,0.10,1.000000000000000000001]';
    expect(data(minifyLossless(data(formatLossless(source))))).toBe(source);
    expect(data(formatLossless("[12345678901234567890]"))).toBe("[\n  12345678901234567890\n]");
  });

  it("keeps key order, including integer-like keys, and duplicate keys", () => {
    const source = '{"b":1,"10":2,"2":3,"b":4}';
    expect(data(formatLossless(source))).toBe(
      '{\n  "b": 1,\n  "10": 2,\n  "2": 3,\n  "b": 4\n}',
    );
  });

  it("leaves string contents and escapes untouched", () => {
    const source = '{"a":"x, {y}: [z] \\" \\\\ \\u00e9 \\/","b":"é"}';
    expect(data(minifyLossless(data(formatLossless(source))))).toBe(source);
  });

  it("formats primitives and empty containers", () => {
    expect(data(formatLossless(" 42 "))).toBe("42");
    expect(data(formatLossless('{ "a" : { } , "b" : [\n] }'))).toBe('{\n  "a": {},\n  "b": []\n}');
  });

  it("is stable when applied twice", () => {
    const once = data(formatLossless('{"a":[1,{"b":[]}],"c":"d"}'));
    expect(data(formatLossless(once))).toBe(once);
  });

  it("handles very deep nesting without overflowing the stack", () => {
    const depth = 20000;
    const source = "[".repeat(depth) + "]".repeat(depth);
    expect(minifyLossless(source)).toEqual({ ok: true, data: source });
  });
});

describe("minifyLossless", () => {
  it("removes whitespace between tokens only", () => {
    expect(data(minifyLossless('{ "a b" : [ 1 , 2 ] ,\n "c" : " d " }'))).toBe(
      '{"a b":[1,2],"c":" d "}',
    );
  });
});

/* ------------------------------------------------------------------ */
/*  Errors                                                             */
/* ------------------------------------------------------------------ */

describe("errors", () => {
  const fault = (source: string) => {
    const error = validateLossless(source);
    if (!error) throw new Error("expected an error");
    return error;
  };

  it("points at a trailing comma and says how to fix it", () => {
    const error = fault('{"name":"Ada",}');
    expect(error.message).toBe('trailing comma before "}"');
    expect(error.offset).toBe(13);
    expect([error.line, error.column]).toEqual([1, 14]);
    expect(error.hint).toMatch(/Remove it/);
  });

  it("reports line and column in multi-line input", () => {
    const source = '{\n  "a": 1,\n  b: 2\n}';
    const error = fault(source);
    expect([error.line, error.column]).toEqual([3, 3]);
    expect(source[error.offset]).toBe("b");
    expect(error.message).toMatch(/not in double quotes/);
  });

  it("names single quotes, comments and missing commas", () => {
    expect(fault("{'a':1}").message).toMatch(/double quotes, not single/);
    expect(fault('{"a":1} // x').message).toMatch(/comments are not allowed/);
    expect(fault('{"a":1 "b":2}').hint).toMatch(/comma is probably missing/);
  });

  it("explains words from other languages", () => {
    expect(fault("True").hint).toBe("JSON is case-sensitive. Write true.");
    expect(fault("[None]").hint).toMatch(/null/);
    expect(fault("[NaN]").hint).toMatch(/no JSON form/);
  });

  it("reports an unfinished document at its end", () => {
    const error = fault('{"a":[1,2');
    expect(error.offset).toBe(9);
    expect(error.message).toMatch(/ends before "\]" closes the array/);
  });

  it("locates a bad escape inside a string", () => {
    const source = '{"a":"ok \\x no"}';
    const error = fault(source);
    expect(source[error.offset]).toBe("\\");
  });

  it("describes an error in one line", () => {
    expect(describeError(fault("[1,]"))).toBe(
      'Invalid JSON at line 1, column 3: trailing comma before "]". JSON does not allow a comma after the last entry. Remove it.',
    );
    expect(describeError(fault("@"))).toBe(
      'Invalid JSON at line 1, column 1: unexpected character "@"',
    );
  });
});

/* ------------------------------------------------------------------ */
/*  Repair                                                             */
/* ------------------------------------------------------------------ */

describe("repairJson", () => {
  it("returns null for valid JSON and for faults it cannot fix", () => {
    expect(repairJson('{"a":1}')).toBeNull();
    expect(repairJson('{"a":1 "b":2}')).toBeNull();
    expect(repairJson("[1,2")).toBeNull();
    expect(repairJson("[undefined]")).toBeNull();
  });

  it("removes trailing commas", () => {
    expect(repairJson('{"a":[1,2,],}')).toEqual({
      text: '{"a":[1,2]}',
      fixes: [{ kind: "trailing-comma", count: 2 }],
    });
  });

  it("converts single quotes, keeping the meaning of the content", () => {
    const repair = repairJson(`{'a':'it\\'s "x"'}`);
    expect(repair?.text).toBe(`{"a":"it's \\"x\\""}`);
    expect(JSON.parse(repair!.text)).toEqual({ a: `it's "x"` });
    expect(repair?.fixes).toEqual([{ kind: "single-quotes", count: 2 }]);
  });

  it("quotes bare keys but not bare values", () => {
    expect(repairJson("{a:1,$b_2:true}")?.text).toBe('{"a":1,"$b_2":true}');
    expect(repairJson("{a:b}")).toBeNull();
  });

  it("drops comments, including one between a comma and a bracket", () => {
    const repair = repairJson('{\n  // note\n  "a": 1, /* last */\n}');
    expect(repair?.text).toBe('{\n  \n  "a": 1 \n}');
    expect(repair?.fixes).toEqual([
      { kind: "trailing-comma", count: 1 },
      { kind: "comment", count: 2 },
    ]);
  });

  it("never joins two tokens that only a comment kept apart", () => {
    // "[1 2]" and "tr ue" are still invalid, so no repair is offered.
    expect(repairJson("[1/**/2]")).toBeNull();
    expect(repairJson("[tr/**/ue]")).toBeNull();
    // Where the comment sat beside punctuation, removal is safe.
    expect(repairJson("[1/**/,2/* x */]")?.text).toBe("[1,2]");
  });

  it("changes nothing else: numbers and layout survive", () => {
    const repair = repairJson("{\n\tid: 12345678901234567890,\n\tv: 1.0,\n}");
    expect(repair?.text).toBe('{\n\t"id": 12345678901234567890,\n\t"v": 1.0\n}');
  });
});

/* ------------------------------------------------------------------ */
/*  Tokens and highlighting                                            */
/* ------------------------------------------------------------------ */

describe("tokenize", () => {
  it("records exact source ranges", () => {
    const source = ' {"a": -1.5e3}';
    for (const token of tokenize(source)) {
      expect(source.slice(token.start, token.end)).toBe(token.text);
    }
    expect(tokenize(source).map((t) => t.type)).toEqual([
      "punct", "string", "punct", "number", "punct",
    ]);
  });
});

describe("highlightJson", () => {
  it("joins back to exactly the input", () => {
    const source = '{\n  "a": [1, "b", true, null],\n  "c": {}\n}';
    expect(highlightJson(source).map((s) => s.text).join("")).toBe(source);
  });

  it("tells keys from string values", () => {
    const kinds = highlightJson('{"k":"v","n":1,"t":true}')
      .filter((s) => s.kind !== "plain")
      .map((s) => `${s.kind}:${s.text}`);
    expect(kinds).toEqual(['key:"k"', 'string:"v"', 'key:"n"', "number:1", 'key:"t"', "literal:true"]);
  });
});
