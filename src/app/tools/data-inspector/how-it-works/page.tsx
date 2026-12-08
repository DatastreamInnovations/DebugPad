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

const tool = getToolBySlug("data-inspector")!;
const PATH = "/tools/data-inspector/how-it-works";
const HEADLINE = "How the JSON / XML Inspector Works";
const DESCRIPTION =
  "Learn how the DebugTools JSON / XML Inspector works, how JSONPath and XPath queries run in your browser, and why documents are processed locally.";

export const metadata = buildMetadata(PATH, {
  title: HEADLINE,
  description: DESCRIPTION,
  openGraph: {
    type: "article",
  },
});

export default function DataInspectorHowItWorksPage() {
  return (
    <GuideArticle
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Tools", path: "/tools" },
        { name: tool.name, path: "/tools/data-inspector" },
        { name: "How it works", path: PATH },
      ]}
      article={{ path: PATH, headline: HEADLINE, description: DESCRIPTION }}
    >
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
        How the JSON / XML Inspector Works
      </h1>
      <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
        A plain-language explanation of JSONPath and XPath querying, how the
        browser parses structured data, and why this tool processes everything
        locally on your device.
      </p>
      <div className="mt-4">
        <Link
          href="/tools/data-inspector"
          className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          Open the Data Inspector
        </Link>
      </div>

      <GuideSection title="What this tool does">
        <p>
          The{" "}
          <Link href="/tools/data-inspector" className="text-blue-600 underline dark:text-blue-400">
            JSON / XML Inspector
          </Link>{" "}
          lets you paste a JSON or XML document, then validate it, format it,
          and query it using a path expression — JSONPath for JSON, XPath for
          XML. Results are shown immediately as you type.
        </p>
        <p>
          This is useful when you need to extract a specific value from a large
          API response or configuration document without writing a script or
          installing a command-line tool.
        </p>
      </GuideSection>

      <GuideSection title="How JSON mode works">
        <p>
          In JSON mode, the tool parses your input using the browser&apos;s
          built-in <code>JSON.parse</code>, then evaluates your JSONPath
          expression using the{" "}
          <a
            href="https://github.com/JSONPath-Plus/JSONPath"
            className="text-blue-600 underline dark:text-blue-400"
            target="_blank"
            rel="noopener noreferrer"
          >
            jsonpath-plus
          </a>{" "}
          library. Both steps happen in the browser — no server is involved.
        </p>
        <p>
          The library runs entirely in JavaScript and implements the JSONPath
          specification with several extensions, including recursive descent,
          filter expressions, and script expressions. Query results are
          serialised back to JSON for display.
        </p>
      </GuideSection>

      <GuideSection title="JSONPath syntax primer">
        <p>
          JSONPath expressions describe a path through a JSON document. Common
          syntax:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <code>$</code> — the root of the document.
          </li>
          <li>
            <code>.key</code> — select a child by name (dot notation).
          </li>
          <li>
            <code>[&quot;key&quot;]</code> — select a child by name (bracket notation,
            required for keys with special characters).
          </li>
          <li>
            <code>[N]</code> — select the Nth element of an array (zero-indexed).
          </li>
          <li>
            <code>[*]</code> — select all elements of an array or all values of
            an object.
          </li>
          <li>
            <code>..</code> — recursive descent: search the entire subtree for
            matching nodes.
          </li>
          <li>
            <code>[?(@.price &lt; 10)]</code> — filter expression: select
            elements matching a condition.
          </li>
        </ul>
        <p>
          Example: <code>$.store.book[*].author</code> selects all author fields
          from every book in the store object.
        </p>
      </GuideSection>

      <GuideSection title="How XML mode works">
        <p>
          In XML mode, the tool parses your input using the browser&apos;s
          built-in <code>DOMParser</code> with the{" "}
          <code>application/xml</code> MIME type. This is the same parser the
          browser uses internally — no external library is needed.
        </p>
        <p>
          XPath queries are evaluated using <code>document.evaluate</code>, a
          standard Web API available in all modern browsers. Results are
          extracted from the XPathResult and serialised using{" "}
          <code>XMLSerializer</code> for display.
        </p>
      </GuideSection>

      <GuideSection title="XPath syntax primer">
        <p>
          XPath expressions select nodes in an XML document using a path-like
          syntax. Common patterns:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <code>/root/child</code> — select <code>child</code> elements
            directly under <code>root</code> (absolute path from the document
            root).
          </li>
          <li>
            <code>{"//element"}</code> — select all <code>element</code> nodes
            anywhere in the document (recursive).
          </li>
          <li>
            <code>@attr</code> — select an attribute.
          </li>
          <li>
            <code>[N]</code> — select the Nth matching node (one-indexed).
          </li>
          <li>
            <code>[@id=&apos;foo&apos;]</code> — filter by attribute value.
          </li>
          <li>
            <code>text()</code> — select the text content of a node.
          </li>
          <li>
            <code>count(//item)</code> — count all <code>item</code> nodes.
          </li>
        </ul>
        <p>
          Example: <code>{"//book[@category='fiction']/title/text()"}</code>{" "}
          selects the text of every title element inside a book with
          category=&quot;fiction&quot;.
        </p>
      </GuideSection>

      <GuideSection title="How browser-based processing works">
        <p>
          All parsing and querying happens inside your browser tab using
          JavaScript and built-in Web APIs. Your input is not sent to our
          servers. The tool makes no network requests to process your data.
        </p>
        <p>
          For JSON: <code>JSON.parse</code> + <code>jsonpath-plus</code> (a
          bundled JavaScript library). For XML: <code>DOMParser</code> +{" "}
          <code>document.evaluate</code> + <code>XMLSerializer</code> (all
          native browser APIs). Nothing leaves your device through this tool.
        </p>
      </GuideSection>

      <GuideSection title="Why local processing matters">
        <p>
          Structured data you inspect during debugging often contains sensitive
          content: API responses with user records, internal service payloads,
          configuration documents with credentials, or XML feeds from internal
          systems.
        </p>
        <p>
          Local processing means that data stays in your browser tab. It is
          useful for privacy-conscious debugging workflows where routing content
          through a third-party server would be inappropriate — for example,
          querying a production API response, extracting values from an internal
          config file, or inspecting an XML document received from a customer.
        </p>
      </GuideSection>

      <GuideSection title="Common use cases">
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong>Extracting fields from API responses</strong> — use a
            JSONPath expression to pull a specific nested value out of a large
            API response during debugging, without writing a script.
          </li>
          <li>
            <strong>Querying XML configuration</strong> — use XPath to select
            specific elements or attributes from application config, SOAP
            responses, or RSS/Atom feeds.
          </li>
          <li>
            <strong>Validating document structure</strong> — check whether a
            JSON or XML document is well-formed before sending it to another
            system.
          </li>
          <li>
            <strong>Counting or filtering nodes</strong> — use XPath functions
            like <code>count()</code> or JSONPath filter expressions to quickly
            answer questions about a document&apos;s contents.
          </li>
          <li>
            <strong>Learning path syntax</strong> — experiment with JSONPath or
            XPath expressions interactively against a real document to understand
            how they work before adding them to code.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Frequently asked questions">
        <GuideFAQ question="Is my data sent to a server?">
          No. All parsing and querying runs locally in your browser. Your input
          is not transmitted to our servers.
        </GuideFAQ>
        <GuideFAQ question="What is the difference between JSONPath and XPath?">
          JSONPath is designed for JSON documents and uses a dot-and-bracket
          syntax modelled on JavaScript property access. XPath is designed for
          XML documents and uses a path syntax based on the XML tree model. They
          are not interchangeable — use JSONPath for JSON and XPath for XML.
        </GuideFAQ>
        <GuideFAQ question="Does XPath support XML namespaces?">
          The tool uses the browser&apos;s native <code>document.evaluate</code>{" "}
          without a namespace resolver, so namespace-prefixed XPath expressions
          (e.g. <code>ns:element</code>) may not resolve correctly. For
          namespace-heavy documents, use local-name predicates such as{" "}
          <code>{"//"}*[local-name()=&apos;element&apos;]</code> as a workaround.
        </GuideFAQ>
        <GuideFAQ question="Does this tool work offline?">
          Once the page has loaded, parsing and querying run locally and do not
          require a network connection. You do need to be online to load the
          page initially.
        </GuideFAQ>
        <GuideFAQ question="What is the maximum input size?">
          There is no hard limit enforced by the tool. The practical limit
          depends on your browser&apos;s available memory. Large documents
          (several megabytes) are generally handled without issue, though very
          large documents may slow down interactive querying.
        </GuideFAQ>
        <GuideFAQ question="Can I verify that no data is sent?">
          Yes. Open your browser&apos;s developer tools, go to the Network tab,
          and observe that no requests are made when you paste input or run a
          query. The source code is also open for inspection.
        </GuideFAQ>
      </GuideSection>

      <RelatedTools
        tools={getRelatedTools("data-inspector")}
        heading="Explore more tools"
      />

      <GuideCTA
        heading="Ready to try it?"
        description="Query JSON with JSONPath and XML with XPath, directly in your browser."
        primaryHref="/tools/data-inspector"
        primaryLabel="Open the Data Inspector"
        secondaryHref="/how-it-works"
        secondaryLabel="How DebugTools works"
      />
    </GuideArticle>
  );
}
