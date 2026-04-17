import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "How the Base64 Encoder & Decoder Works",
  description:
    "Learn how the DebugTools Base64 encoder and decoder works, why input is processed locally in your browser, and when Base64 with Gzip compression is useful for developers.",
  openGraph: {
    type: "article",
  },
});

export default function Base64HowItWorksPage() {
  return (
    <PageContainer>
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          How the Base64 Encoder &amp; Decoder Works
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          A plain-language explanation of Base64 encoding, Gzip compression, and
          why this tool processes everything locally in your browser.
        </p>
        <div className="mt-4">
          <Link
            href="/tools/base64"
            className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
          >
            Open the Base64 Tool
          </Link>
        </div>

        <Section title="What this tool does">
          <p>
            The{" "}
            <Link href="/tools/base64" className="text-blue-600 underline">
              Base64 Encode/Decode tool
            </Link>{" "}
            lets you convert text to and from Base64 encoding directly in your
            browser. It supports plain Base64 as well as Base64 with Gzip
            compression, and handles the full range of UTF-8 text including
            emoji and non-Latin scripts.
          </p>
          <p>
            You paste or type your input, choose a mode and direction, and the
            tool shows the result instantly. No form submission, no server
            round-trip, no waiting.
          </p>
        </Section>

        <Section title="How Base64 encoding works">
          <p>
            Base64 is a way to represent arbitrary binary data using only 64
            printable ASCII characters (A–Z, a–z, 0–9, +, and /), plus{" "}
            <code>=</code> for padding. It was originally designed to safely
            transmit binary content through systems that only support text, such
            as email (MIME) and certain HTTP headers.
          </p>
          <p>
            The encoding process takes every 3 bytes of input and maps them to 4
            Base64 characters. This means the encoded output is roughly 33%
            larger than the original, but it is guaranteed to contain only
            characters that survive text-only transports without corruption.
          </p>
          <p>
            Decoding reverses the process: each group of 4 Base64 characters is
            converted back into the original 3 bytes. If the input contains
            invalid characters or is malformed, the decode fails and this tool
            shows a clear error message.
          </p>
        </Section>

        <Section title="How Base64 + Gzip works">
          <p>
            The Gzip mode adds a compression step before encoding. When you
            encode, the tool first compresses your text using the Gzip
            algorithm, then Base64-encodes the compressed bytes. When you
            decode, the process is reversed: Base64 decode first, then Gzip
            decompress.
          </p>
          <p>
            This is useful when you need to embed a long text payload in a
            context that only supports Base64 (such as a URL parameter or a
            configuration field) and want to reduce the size. For repetitive
            text, Gzip can reduce the payload significantly before Base64
            encoding inflates it again.
          </p>
          <p>
            The compression library used (<code>fflate</code>) runs entirely in
            the browser with no native dependencies, so the Gzip mode works the
            same way as plain Base64: locally, instantly, and without any server
            interaction.
          </p>
        </Section>

        <Section title="How browser-based processing works">
          <p>
            When you use this tool, the encoding and decoding happens inside
            your browser using JavaScript. Your input text is processed locally
            on your device and is not sent to our servers as part of normal tool
            usage. The page does not make API calls to encode or decode your
            data.
          </p>
          <p>
            Technically, the tool uses the browser&apos;s built-in{" "}
            <code>btoa</code> and <code>atob</code> functions for Base64
            conversion, <code>TextEncoder</code> and <code>TextDecoder</code>{" "}
            for UTF-8 handling, and <code>fflate</code> (a pure JavaScript
            library) for Gzip compression and decompression. All of this runs in
            the same browser tab where you see the page — nothing leaves your
            device through this tool.
          </p>
        </Section>

        <Section title="Why local processing matters">
          <p>
            Many online Base64 tools send your input to a server for processing.
            That means your data travels over the network and is handled by
            someone else&apos;s infrastructure, even for a simple encode or
            decode operation.
          </p>
          <p>
            Local processing reduces that exposure. Because your input stays in
            your browser, it is useful for privacy-conscious debugging workflows
            — for example, when you need to decode a Base64 string from a log
            file, inspect a JWT payload, or compress a configuration snippet,
            and you prefer not to paste it into a third-party server.
          </p>
          <p>
            This approach is especially relevant for developers working with
            customer data, API tokens, or internal system outputs where sending
            the content to an external service may not be appropriate.
          </p>
        </Section>

        <Section title="When to be cautious anyway">
          <p>
            While this tool processes input locally in your browser, local
            processing is not a guarantee of absolute security. There are still
            factors outside this tool&apos;s control:
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>
              Browser extensions can read page content, including text you paste
              into input fields.
            </li>
            <li>
              Clipboard history managers may store what you copy and paste.
            </li>
            <li>
              Shared or public devices may retain browser data between sessions.
            </li>
            <li>
              Your organization may have policies about where sensitive data can
              be processed, even locally.
            </li>
          </ul>
          <p>
            Always follow your organization&apos;s security policies when
            handling sensitive, confidential, or customer data. If your company
            restricts the use of browser-based tools for certain data types,
            follow those guidelines regardless of whether the tool processes data
            locally or remotely.
          </p>
        </Section>

        <Section title="Common use cases">
          <ul className="list-disc space-y-1 pl-6">
            <li>
              <strong>Decoding Base64 strings from logs</strong> — API responses,
              error payloads, and webhook bodies often contain Base64-encoded
              data that needs to be inspected during debugging.
            </li>
            <li>
              <strong>Encoding configuration values</strong> — some systems
              require configuration to be Base64-encoded (for example, Kubernetes
              Secrets or certain CI/CD variables).
            </li>
            <li>
              <strong>Inspecting JWT payloads</strong> — JWTs contain
              Base64URL-encoded JSON. While DebugTools has a{" "}
              <Link href="/tools/jwt" className="text-blue-600 underline">
                dedicated JWT Inspector
              </Link>
              , the Base64 tool is useful for decoding individual segments.
            </li>
            <li>
              <strong>Compressing text payloads</strong> — the Base64 + Gzip
              mode is handy for embedding compressed data in URLs, QR codes, or
              text-only storage fields.
            </li>
            <li>
              <strong>Customer support and debugging</strong> — support teams
              sometimes receive Base64-encoded data from customers or internal
              systems and need to decode it quickly without involving a developer.
            </li>
          </ul>
        </Section>

        <Section title="Frequently asked questions">
          <FAQ question="Is my data sent to a server?">
            No. Your input is processed locally in your browser and is not
            transmitted to our servers as part of normal tool usage. The tool
            runs entirely in JavaScript on your device.
          </FAQ>
          <FAQ question="Does this tool work offline?">
            Once the page has loaded, the encoding and decoding logic runs
            locally and does not require an active network connection. However,
            you will need to be online to load the page initially.
          </FAQ>
          <FAQ question="What character encodings are supported?">
            The tool uses UTF-8 encoding. This covers ASCII, Latin scripts,
            CJK characters, emoji, and virtually all modern text. If you need
            to work with a different character encoding, you may need a
            specialized tool.
          </FAQ>
          <FAQ question="What is the maximum input size?">
            There is no hard limit enforced by the tool. In practice, the limit
            depends on your browser&apos;s available memory. For most debugging
            scenarios, the tool handles inputs of several megabytes comfortably.
          </FAQ>
          <FAQ question="What is the difference between Base64 and Base64URL?">
            Standard Base64 uses <code>+</code> and <code>/</code> as two of
            its 64 characters, plus <code>=</code> for padding. Base64URL
            replaces those with <code>-</code> and <code>_</code> and often
            omits padding, making it safe for use in URLs and filenames. This
            tool uses standard Base64. For Base64URL decoding (as used in JWTs),
            see the{" "}
            <Link href="/tools/jwt" className="text-blue-600 underline">
              JWT Inspector
            </Link>
            .
          </FAQ>
          <FAQ question="Can I verify that no data is sent?">
            Yes. You can open your browser&apos;s developer tools (Network tab)
            and observe that no requests are made when you encode or decode. The
            source code is also open for inspection.
          </FAQ>
        </Section>

        <div className="mt-12 rounded-lg border border-gray-200 bg-white p-6 text-center">
          <h2 className="text-lg font-semibold text-gray-900">
            Ready to try it?
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Encode, decode, and compress Base64 strings directly in your
            browser.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link
              href="/tools/base64"
              className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
            >
              Open the Base64 Tool
            </Link>
            <Link
              href="/tools"
              className="inline-block rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Browse All Tools
            </Link>
          </div>
        </div>
      </article>
    </PageContainer>
  );
}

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
