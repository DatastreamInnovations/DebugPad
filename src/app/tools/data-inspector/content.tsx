import Link from "next/link";
import { GuideSection } from "@/components/guide-page";
import type { FaqItem } from "@/lib/structured-data";

export const faq: FaqItem[] = [
  {
    question: "What is the difference between JSONPath and XPath?",
    answer:
      "Both select parts of a document with a path expression. JSONPath works on JSON and starts at $. XPath works on XML and starts at / for the document root.",
  },
  {
    question: "Why does my XPath query fail on a document with namespaces?",
    answer:
      "Queries run without a namespace map. A prefixed name such as ns:element gives an error, and an unprefixed name finds nothing in a document that declares a default namespace. Match on the local name instead, for example //*[local-name()='element'].",
  },
  {
    question: "Can I filter array items by a value?",
    answer:
      "Yes. JSONPath filter expressions select items by a condition, for example $.orders[?(@.total > 100)]. In XPath, use a predicate such as //order[total > 100].",
  },
];

export function DataInspectorContent() {
  return (
    <>
      <GuideSection title="What the inspector does">
        <p>
          It is a JSONPath and XPath tester. Paste a JSON or XML document,
          write a path expression, and see the matching values. Use it to
          work out the right expression before you put it into code, a test
          assertion or a monitoring rule.
        </p>
        <p>
          The same page also formats, minifies and validates JSON and XML. If
          you only need JSON formatting, the{" "}
          <Link
            href="/tools/json"
            className="text-blue-600 underline dark:text-blue-400"
          >
            JSON Formatter &amp; Validator
          </Link>{" "}
          is the smaller tool.
        </p>
      </GuideSection>

      <GuideSection title="How to run a query">
        <ol className="list-decimal space-y-1 pl-6">
          <li>
            Set Mode to <strong>JSON</strong> or <strong>XML</strong>.
          </li>
          <li>Paste the document, or select Sample to load an example.</li>
          <li>
            Enter a JSONPath expression for JSON, or an XPath expression for
            XML.
          </li>
          <li>Select Run Query and read the matches under Query Results.</li>
        </ol>
      </GuideSection>

      <GuideSection title="Example queries">
        <p>
          For the JSON document{" "}
          <code>{'{"books":[{"title":"A","price":8},{"title":"B","price":15}]}'}</code>
          :
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <code>$.books[*].title</code> returns both titles.
          </li>
          <li>
            <code>$.books[?(@.price &lt; 10)].title</code> returns{" "}
            <code>&quot;A&quot;</code>.
          </li>
        </ul>
        <p>
          For the equivalent XML, <code>{"//book/title"}</code> selects every
          title element and <code>{"//book[price < 10]/title"}</code> selects
          the title of the cheaper book.
        </p>
      </GuideSection>
    </>
  );
}
