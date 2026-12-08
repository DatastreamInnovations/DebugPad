import Link from "next/link";
import { GuideSection } from "@/components/guide-page";
import type { FaqItem } from "@/lib/structured-data";

export const faq: FaqItem[] = [
  {
    question: "Why is my JSON invalid?",
    answer:
      "The most common causes are a trailing comma, single quotes instead of double quotes, unquoted keys, and comments. Standard JSON allows none of these.",
  },
  {
    question: "What is the difference between Format and Minify?",
    answer:
      "Format adds line breaks and two-space indentation so the structure is easy to read. Minify removes all whitespace between tokens to make the document as small as possible. The data is the same in both cases.",
  },
  {
    question: "Does formatting change my data?",
    answer:
      "Usually only whitespace changes, but the document is parsed and written out again, so there are exceptions. Number notation is normalised (1.0 becomes 1), integers above 2^53 lose precision, keys that look like integers move to the front, and a duplicate key keeps only its last value.",
  },
];

export function JsonContent() {
  return (
    <>
      <GuideSection title="What the JSON formatter does">
        <p>
          It has three actions. <strong>Format</strong> pretty-prints JSON
          with two-space indentation. <strong>Minify</strong> strips
          whitespace. <strong>Validate</strong> checks the syntax and reports
          the parser error if the document is not valid JSON.
        </p>
        <p>
          Need to pull values out of a document rather than reformat it? The{" "}
          <Link
            href="/tools/data-inspector"
            className="text-blue-600 underline dark:text-blue-400"
          >
            JSON / XML Inspector
          </Link>{" "}
          runs JSONPath queries.
        </p>
      </GuideSection>

      <GuideSection title="How to format or validate JSON">
        <ol className="list-decimal space-y-1 pl-6">
          <li>Paste the JSON into the input field.</li>
          <li>
            The JSON is checked and formatted as soon as you paste it, or
            shortly after you stop typing. Select Minify for the compact
            form, or Format to switch back.
          </li>
          <li>
            Read the status line. On success the result appears in Output. On
            failure it shows what the parser rejected, and Go to error moves
            the cursor there. The last valid output stays visible, marked as
            such, until the input is valid again.
          </li>
        </ol>
      </GuideSection>

      <GuideSection title="Example">
        <p>
          The input <code>{'{"name":"Ada","tags":["a","b"]}'}</code> is
          formatted to:
        </p>
        <pre className="overflow-x-auto rounded-md border border-gray-200 bg-white p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
          <code>{`{
  "name": "Ada",
  "tags": [
    "a",
    "b"
  ]
}`}</code>
        </pre>
        <p>
          The input <code>{'{"name":"Ada",}'}</code> fails validation because
          of the comma before the closing brace.
        </p>
      </GuideSection>
    </>
  );
}
