import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "How It Works — Browser-Based Developer Tools",
  description:
    "Learn how DebugTools works: free developer tools that process your data locally in the browser. No server round-trips, no tracking, and useful for privacy-conscious debugging workflows.",
  openGraph: {
    type: "article",
  },
});

export default function HowItWorksPage() {
  return (
    <PageContainer>
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          How DebugTools Works
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          DebugTools is a collection of free, browser-based developer utilities.
          Every tool on this site is designed to process your input locally on
          your device — not on our servers. Here is how that works and why it
          matters.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/tools"
            className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
          >
            Browse All Tools
          </Link>
          <Link
            href="/"
            className="inline-block rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Back to Home
          </Link>
        </div>

        {/* ---------------------------------------------------------- */}
        <Section title="What this site offers">
          <p>
            DebugTools provides a growing set of utilities that developers,
            support engineers, and technical teams reach for during everyday
            debugging work:
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>
              <Link href="/tools/base64" className="text-blue-600 underline">
                Base64 Encode/Decode
              </Link>{" "}
              — convert text to and from Base64, with optional Gzip compression.
            </li>
            <li>
              <Link href="/tools/jwt" className="text-blue-600 underline">
                JWT Inspector
              </Link>{" "}
              — decode JSON Web Tokens and inspect headers, payloads, and
              standard claims with human-readable timestamps.
            </li>
            <li>
              <Link
                href="/tools/data-inspector"
                className="text-blue-600 underline"
              >
                JSON / XML Inspector
              </Link>{" "}
              — format, minify, and validate JSON or XML, and run JSONPath or
              XPath queries against documents.
            </li>
          </ul>
          <p>
            More tools are being added over time. All of them share the same
            principle: they run in your browser, they are free to use, and they
            do not require an account.
          </p>
        </Section>

        {/* ---------------------------------------------------------- */}
        <Section title="How the tools work in the browser">
          <p>
            When you use a tool on DebugTools, the processing happens inside
            your browser using JavaScript. Your input is processed locally on
            your device and is not sent to our servers as part of normal tool
            usage.
          </p>
          <p>
            For example, when you encode a string to Base64, the conversion
            happens using browser-native APIs like <code>btoa</code>,{" "}
            <code>TextEncoder</code>, and <code>TextDecoder</code>. When you
            decode a JWT, the token is split and Base64URL-decoded entirely in
            JavaScript. When you format JSON or run an XPath query against XML,
            the parsing and evaluation happens in your browser tab — no API call
            is made.
          </p>
          <p>
            The page itself is a static site served from{" "}
            <strong>Cloudflare Pages</strong>. Once it loads, the interactive
            tools run without further network requests for processing your
            input. You can verify this by opening your browser&apos;s developer
            tools and monitoring the Network tab while using any tool.
          </p>
        </Section>

        {/* ---------------------------------------------------------- */}
        <Section title="Why local processing matters">
          <p>
            Many online developer tools work by sending your input to a server,
            processing it there, and returning the result. This means your data
            crosses the network and is handled by third-party infrastructure —
            even for simple operations like formatting JSON or decoding a Base64
            string.
          </p>
          <p>
            Local processing can reduce unnecessary exposure compared with
            server-side tools. Because your input stays in your browser, it is
            designed for privacy-conscious debugging workflows — situations where
            you need to inspect data quickly but prefer not to paste it into an
            external service.
          </p>
          <p>This matters most when you are working with:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>
              API tokens, session tokens, or credentials from log files
            </li>
            <li>
              Customer data that appears in error payloads or support tickets
            </li>
            <li>
              Internal configuration values, environment variables, or
              Kubernetes secrets
            </li>
            <li>
              JWT payloads that contain user identifiers, roles, or permissions
            </li>
            <li>
              XML or JSON responses from production systems during incident
              debugging
            </li>
          </ul>
          <p>
            In all of these cases, a browser-based tool avoids the step of
            transmitting that data to someone else&apos;s server.
          </p>
        </Section>

        {/* ---------------------------------------------------------- */}
        <Section title="Common use cases">
          <dl className="space-y-4">
            <UseCaseItem title="Debugging API responses">
              Decode Base64-encoded payloads, format JSON responses, or inspect
              JWT tokens returned by an API — all without leaving your browser
              or sending the data elsewhere.
            </UseCaseItem>
            <UseCaseItem title="Customer support triage">
              Support teams often receive encoded or structured data from
              customers. DebugTools lets non-developers decode and inspect that
              data quickly without needing a CLI or a developer&apos;s help.
            </UseCaseItem>
            <UseCaseItem title="Incident response">
              During an incident, speed matters. Paste a log snippet, decode a
              token, or query an XML document directly in the browser instead of
              setting up a local script.
            </UseCaseItem>
            <UseCaseItem title="Configuration management">
              Many systems require Base64-encoded configuration values
              (Kubernetes Secrets, CI/CD variables, cloud provider settings).
              Quickly encode or decode values during setup or debugging.
            </UseCaseItem>
            <UseCaseItem title="Learning and experimentation">
              Understand how Base64 encoding, JWT structure, JSONPath, or XPath
              work by experimenting with sample data in a safe, local
              environment.
            </UseCaseItem>
          </dl>
        </Section>

        {/* ---------------------------------------------------------- */}
        <Section title="Privacy and security considerations">
          <p>
            Local processing reduces data exposure, but it is not a guarantee of
            absolute security. There are factors outside any browser-based
            tool&apos;s control:
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>
              <strong>Browser extensions</strong> can read page content,
              including text pasted into input fields.
            </li>
            <li>
              <strong>Clipboard managers</strong> may store what you copy and
              paste, depending on your operating system and installed software.
            </li>
            <li>
              <strong>Shared or public devices</strong> may retain browser data,
              history, or cached pages between sessions.
            </li>
            <li>
              <strong>Corporate policies</strong> may restrict which tools can be
              used for certain data classifications, regardless of whether the
              tool processes data locally or remotely.
            </li>
          </ul>
          <p>
            Always follow your organization&apos;s security policies when
            handling sensitive, confidential, or customer data. If your company
            has guidelines about where certain types of data can be processed,
            follow those guidelines.
          </p>
          <p>
            DebugTools does not claim that local processing makes it safe for
            all data in all circumstances. It is one layer of reduced exposure
            — not a replacement for proper data handling practices.
          </p>
        </Section>

        {/* ---------------------------------------------------------- */}
        <Section title="Why these specific tools?">
          <p>
            The tools on DebugTools target operations that developers perform
            frequently during debugging and that are well-suited to
            browser-based processing:
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>
              <strong>Base64</strong> — one of the most common encodings in web
              development, APIs, and configuration systems. Encoding and decoding
              is a pure data transformation that requires no server.
            </li>
            <li>
              <strong>JWT</strong> — JSON Web Tokens are used in nearly every
              modern authentication system. Decoding them is a read-only
              operation that can be done entirely in the browser.
            </li>
            <li>
              <strong>JSON / XML</strong> — structured data formats that appear
              in API responses, configuration files, and logs. Formatting,
              validation, and querying are all operations that run well in
              JavaScript.
            </li>
          </ul>
          <p>
            Each tool is chosen because it can run fully in the browser without
            compromising on functionality or requiring a backend.
          </p>
        </Section>

        {/* ---------------------------------------------------------- */}
        <Section title="Frequently asked questions">
          <FAQ question="Is any data sent to your servers?">
            No. Your input is processed locally in your browser and is not
            transmitted to our servers as part of normal tool usage. The site is
            a static site — it serves HTML, CSS, and JavaScript, and the tools
            run entirely on your device.
          </FAQ>
          <FAQ question="Do I need to create an account?">
            No. All tools are free and available without registration.
          </FAQ>
          <FAQ question="Do the tools work offline?">
            Once a page has loaded, the tool on that page runs locally and does
            not need a network connection for processing. You do need to be
            online to load the page initially.
          </FAQ>
          <FAQ question="Is this site open source?">
            The site is built with open source tools (Next.js, TypeScript,
            Tailwind CSS) and the architecture is designed to be transparent.
            Check the About page or repository for details on source
            availability.
          </FAQ>
          <FAQ question="Can I trust this with sensitive data?">
            Local processing reduces exposure compared with server-side tools,
            but no tool can guarantee absolute security. Browser extensions,
            clipboard managers, and device-level factors are outside any
            website&apos;s control. Always follow your organization&apos;s
            security policies for handling sensitive data.
          </FAQ>
          <FAQ question="How can I verify that no data is sent?">
            Open your browser&apos;s developer tools, switch to the Network tab,
            and use any tool. You will see that no requests are made to process
            your input. The source code is also available for inspection.
          </FAQ>
          <FAQ question="What browsers are supported?">
            DebugTools works in all modern browsers (Chrome, Firefox, Safari,
            Edge). The tools use standard Web APIs that are widely supported.
          </FAQ>
        </Section>

        {/* ---------------------------------------------------------- */}
        <div className="mt-12 rounded-lg border border-gray-200 bg-white p-6 text-center">
          <h2 className="text-lg font-semibold text-gray-900">
            Ready to get started?
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Explore the full collection of browser-based developer tools.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link
              href="/tools"
              className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
            >
              Browse All Tools
            </Link>
            <Link
              href="/tools/base64"
              className="inline-block rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Try the Base64 Tool
            </Link>
            <Link
              href="/tools/jwt"
              className="inline-block rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Try the JWT Inspector
            </Link>
          </div>
        </div>
      </article>
    </PageContainer>
  );
}

/* ------------------------------------------------------------------ */
/*  Private sub-components                                            */
/* ------------------------------------------------------------------ */

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      <div className="mt-3 space-y-3 text-gray-600">{children}</div>
    </section>
  );
}

function FAQ({
  question,
  children,
}: {
  question: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-gray-100 pb-4">
      <h3 className="font-medium text-gray-900">{question}</h3>
      <p className="mt-1 text-gray-600">{children}</p>
    </div>
  );
}

function UseCaseItem({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="font-medium text-gray-900">{title}</dt>
      <dd className="mt-1 text-gray-600">{children}</dd>
    </div>
  );
}
