import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { getRelatedTools, getToolBySlug } from "@/lib/tools/registry";
import {
  GuideArticle,
  GuideSection,
  GuideFAQ,
  GuideCTA,
} from "@/components/guide-page";
import { RelatedTools } from "@/components/RelatedTools";

const tool = getToolBySlug("json")!;
const PATH = "/tools/json/how-it-works";
const HEADLINE = "How the JSON Formatter & Validator Works";
const DESCRIPTION =
  "Learn how the DebugPad JSON Formatter & Validator works, how JSON parsing and error reporting work, and why input is processed locally in your browser.";

export const metadata = buildMetadata(PATH, {
  title: HEADLINE,
  description: DESCRIPTION,
  openGraph: {
    type: "article",
  },
});

export default function JsonHowItWorksPage() {
  return (
    <GuideArticle
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Tools", path: "/tools" },
        { name: tool.name, path: "/tools/json" },
        { name: "How it works", path: PATH },
      ]}
      article={{ path: PATH, headline: HEADLINE, description: DESCRIPTION }}
    >
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
        How the JSON Formatter &amp; Validator Works
      </h1>
      <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
        A plain-language explanation of JSON formatting, validation, and why
        this tool processes everything locally in your browser.
      </p>
      <div className="mt-4">
        <Link
          href="/tools/json"
          className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          Open the JSON Tool
        </Link>
      </div>

      <GuideSection title="What this tool does">
        <p>
          The{" "}
          <Link href="/tools/json" className="text-blue-600 underline dark:text-blue-400">
            JSON Formatter &amp; Validator
          </Link>{" "}
          lets you paste raw JSON and instantly validate it, pretty-print it
          with consistent indentation, or minify it by stripping all unnecessary
          whitespace. All three operations run in your browser with no server
          involvement.
        </p>
        <p>
          The tool reports parse errors with position information — line and
          column number when available — so you can locate syntax mistakes
          without manually counting characters.
        </p>
      </GuideSection>

      <GuideSection title="How JSON parsing works">
        <p>
          All three modes start with the same step: the tool reads the input
          token by token (brackets, strings, numbers, <code>true</code>,{" "}
          <code>false</code>, <code>null</code>) and checks that the tokens
          form exactly one value under the JSON grammar of RFC 8259. Its tests
          compare the verdict with the browser&apos;s built-in{" "}
          <code>JSON.parse</code> on a set of valid and invalid documents.
        </p>
        <p>
          Using its own reader lets the tool give the same message in every
          browser, with line and column, and name common causes:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>a trailing comma after the last entry,</li>
          <li>single quotes instead of double quotes,</li>
          <li>a property name without quotes,</li>
          <li>a comment,</li>
          <li>
            a word from another language, such as <code>True</code> or{" "}
            <code>None</code>.
          </li>
        </ul>
        <p>
          For the first four, the tool can offer a repair. It shows the
          repaired document first and changes your input only when you apply
          it.
        </p>
      </GuideSection>

      <GuideSection title="What formatting does">
        <p>
          The format operation writes the tokens back out with 2-space
          indentation, one key per line for objects and one element per line
          for arrays. Only the whitespace between tokens changes.
        </p>
        <p>
          The values are never converted to JavaScript values and back. That
          matters because such a round trip alters data: integers above 2^53
          lose digits, <code>1.0</code> becomes <code>1</code>, keys that look
          like integers move to the front, and a duplicate key keeps only its
          last value. Here, numbers keep every digit and their notation, keys
          keep their order, and duplicate keys stay.
        </p>
      </GuideSection>

      <GuideSection title="What minification does">
        <p>
          The minify operation writes the same tokens back out with no
          whitespace between them. This is the most compact form of the
          document; the values are untouched, as with formatting.
        </p>
        <p>
          Minification is useful when you need to embed a JSON payload in a URL
          parameter, a log line, or any context where line breaks and extra
          spaces are inconvenient or counted against a size limit.
        </p>
      </GuideSection>

      <GuideSection title="How browser-based processing works">
        <p>
          When you use this tool, all parsing and serialisation happens inside
          your browser using JavaScript. Your input is not sent to our servers.
          The page makes no API calls to validate, format, or minify your data.
        </p>
        <p>
          The JSON reader and writer are part of the page&apos;s own code — no
          external libraries are involved for the core JSON operations.
          Processing works entirely on your device.
        </p>
      </GuideSection>

      <GuideSection title="Why local processing matters">
        <p>
          JSON payloads in real debugging scenarios often contain sensitive data:
          API responses with customer records, authentication tokens, internal
          service outputs, or configuration values. Pasting this content into a
          server-side formatter sends it over the network to a third party.
        </p>
        <p>
          Local processing keeps your data on your device. This makes the tool
          suitable for privacy-conscious workflows — formatting a production API
          response, validating a config file, or inspecting a webhook payload —
          without routing that content through external infrastructure.
        </p>
      </GuideSection>

      <GuideSection title="Common use cases">
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong>Debugging API responses</strong> — pretty-print a minified
            JSON response body so you can read the structure and spot unexpected
            values.
          </li>
          <li>
            <strong>Validating configuration files</strong> — catch syntax errors
            in <code>.json</code> config files before committing or deploying.
          </li>
          <li>
            <strong>Minifying payloads</strong> — reduce whitespace before
            embedding JSON in a URL, a log entry, or a database field.
          </li>
          <li>
            <strong>Normalising indentation</strong> — standardise inconsistently
            formatted JSON from different sources before diffing or code review.
          </li>
          <li>
            <strong>Locating parse errors</strong> — use the position-aware error
            message to find the exact character causing a parse failure in a long
            payload.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Frequently asked questions">
        <GuideFAQ question="Is my data sent to a server?">
          No. Your input is processed locally in your browser and is not
          transmitted to our servers. The tool runs entirely in JavaScript on
          your device.
        </GuideFAQ>
        <GuideFAQ question="Does this tool work offline?">
          Once the page has loaded, the validation and formatting logic runs
          locally and does not require a network connection. You do need to be
          online to load the page initially.
        </GuideFAQ>
        <GuideFAQ question="What is the maximum input size?">
          There is no hard limit enforced by the tool. In practice, the limit
          depends on your browser&apos;s available memory and{" "}
          <code>JSON.parse</code> performance. For typical debugging payloads —
          even large API responses — the tool handles input comfortably.
        </GuideFAQ>
        <GuideFAQ question="Why does the error say 'at position N' instead of a line number?">
          The position format depends on your browser. Chrome and Node.js report
          a byte offset from the start of the string; Firefox reports a line and
          column. The tool displays whichever format your browser provides. To
          convert a byte offset to a line number, count the newline characters
          before that position in your input.
        </GuideFAQ>
        <GuideFAQ question="Does formatting change the data?">
          No. Formatting only changes whitespace and key order for objects
          (JavaScript engines may reorder keys during serialisation, but the
          data values are preserved). If you need to query or extract values
          from your JSON, see the{" "}
          <Link
            href="/tools/data-inspector"
            className="text-blue-600 underline dark:text-blue-400"
          >
            JSON / XML Inspector
          </Link>
          .
        </GuideFAQ>
        <GuideFAQ question="Can I verify that no data is sent?">
          Yes. Open your browser&apos;s developer tools, go to the Network tab,
          and observe that no requests are made when you validate or format. The
          source code is also open for inspection.
        </GuideFAQ>
      </GuideSection>

      <RelatedTools tools={getRelatedTools("json")} heading="Explore more tools" />

      <GuideCTA
        heading="Ready to try it?"
        description="Validate, format, and minify JSON directly in your browser."
        primaryHref="/tools/json"
        primaryLabel="Open the JSON Tool"
        secondaryHref="/how-it-works"
        secondaryLabel="How DebugPad works"
      />
    </GuideArticle>
  );
}
