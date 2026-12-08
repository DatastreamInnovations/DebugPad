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

const tool = getToolBySlug("jwt")!;
const PATH = "/tools/jwt/how-it-works";
const HEADLINE = "How the JWT Inspector Works";
const DESCRIPTION =
  "How the DebugTools JWT Inspector decodes JSON Web Tokens in your browser, which claims it displays, and how decoding differs from verifying.";

export const metadata = buildMetadata(PATH, {
  title: HEADLINE,
  description: DESCRIPTION,
  openGraph: {
    type: "article",
  },
});

export default function JwtHowItWorksPage() {
  return (
    <GuideArticle
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Tools", path: "/tools" },
        { name: tool.name, path: "/tools/jwt" },
        { name: "How it works", path: PATH },
      ]}
      article={{ path: PATH, headline: HEADLINE, description: DESCRIPTION }}
    >
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
        How the JWT Inspector Works
      </h1>
      <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
        A plain-language explanation of JSON Web Tokens, what this tool shows
        you, and why it decodes everything locally in your browser.
      </p>
      <div className="mt-4">
        <Link
          href="/tools/jwt"
          className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          Open the JWT Inspector
        </Link>
      </div>

      <GuideSection title="What this tool does">
        <p>
          The{" "}
          <Link href="/tools/jwt" className="text-blue-600 underline dark:text-blue-400">
            JWT Inspector
          </Link>{" "}
          takes a JSON Web Token string, splits it into its three parts
          (header, payload, and signature), Base64URL-decodes the header and
          payload, and displays the resulting JSON with human-readable
          formatting.
        </p>
        <p>
          It also identifies standard JWT claims — such as <code>iss</code>,{" "}
          <code>sub</code>, <code>exp</code>, <code>iat</code>, and{" "}
          <code>nbf</code> — and converts Unix timestamps to readable dates so
          you can immediately see when a token was issued, when it expires, and
          whether it has already expired.
        </p>
      </GuideSection>

      <GuideSection title="What is a JSON Web Token?">
        <p>
          A JWT is a compact, URL-safe token format defined in{" "}
          <strong>RFC 7519</strong>. It consists of three Base64URL-encoded
          segments separated by dots:
        </p>
        <ol className="list-decimal space-y-1 pl-6">
          <li>
            <strong>Header</strong> — a JSON object describing the token type
            and signing algorithm (e.g. <code>HS256</code>,{" "}
            <code>RS256</code>).
          </li>
          <li>
            <strong>Payload</strong> — a JSON object containing claims: pieces
            of information about a user, session, or authorization context.
          </li>
          <li>
            <strong>Signature</strong> — a cryptographic signature that allows
            the recipient to verify that the token has not been tampered with.
          </li>
        </ol>
        <p>
          Because the header and payload are only Base64URL-encoded (not
          encrypted), anyone with the token can decode and read them. This is
          by design — JWTs are meant to carry verifiable claims, not to hide
          data.
        </p>
      </GuideSection>

      <GuideSection title="Decoding vs. verifying">
        <p>
          This is an important distinction. <strong>Decoding</strong> a JWT
          means reading the header and payload — any tool (or a single line of
          code) can do this. <strong>Verifying</strong> a JWT means checking the
          signature against a secret or public key to confirm the token was
          issued by a trusted party and has not been modified.
        </p>
        <p>
          The JWT Inspector only decodes. It does not verify signatures. This
          means you should never trust a decoded JWT payload on its own for
          authorization decisions — signature verification must happen on your
          server or in your authentication library.
        </p>
        <p>
          Decoding is still useful for debugging: it lets you quickly see what
          claims a token carries, check expiration, and identify the signing
          algorithm — all common tasks during development and troubleshooting.
        </p>
      </GuideSection>

      <GuideSection title="How browser-based decoding works">
        <p>
          When you paste a JWT into the inspector, the processing happens
          entirely in your browser using JavaScript. The token string is split
          on the <code>.</code> characters, each segment is Base64URL-decoded
          using browser-native APIs, and the resulting JSON is parsed and
          displayed.
        </p>
        <p>
          No API call is made. The page does not send your token to a server
          for decoding. You can verify this by opening your browser&apos;s
          developer tools and monitoring the Network tab — you will see no
          requests when you paste or decode a token.
        </p>
        <p>
          The site itself is a static site served from{" "}
          <strong>Cloudflare Pages</strong>. Once the page loads, the decoder
          runs without any further network requests for processing.
        </p>
      </GuideSection>

      <GuideSection title="Why local decoding matters for JWTs">
        <p>
          JWTs frequently contain sensitive information: user IDs, email
          addresses, roles, permissions, session identifiers, and organization
          details. Pasting a production JWT into a server-side decoding tool
          means transmitting all of that data to a third party.
        </p>
        <p>
          Local decoding reduces that exposure. Because the token never leaves
          your browser, it is designed for situations where you need to inspect
          a JWT quickly but prefer not to send it through someone else&apos;s
          infrastructure.
        </p>
        <p>This is particularly relevant when you are working with:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>Access tokens from production authentication systems</li>
          <li>Tokens from customer-reported issues or support tickets</li>
          <li>Tokens containing PII such as email addresses or user names</li>
          <li>
            Tokens from internal services where the claims include system
            identifiers or resource permissions
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Standard claims explained">
        <p>
          The JWT specification defines several registered claim names. The
          inspector highlights these when present:
        </p>
        <dl className="space-y-3">
          <ClaimItem claim="iss" name="Issuer">
            Identifies who issued the token (e.g. your auth server URL).
          </ClaimItem>
          <ClaimItem claim="sub" name="Subject">
            Identifies the principal — typically a user ID.
          </ClaimItem>
          <ClaimItem claim="aud" name="Audience">
            Identifies the intended recipient (e.g. an API or client ID).
          </ClaimItem>
          <ClaimItem claim="exp" name="Expiration Time">
            Unix timestamp after which the token must not be accepted. The
            inspector shows whether the token has expired.
          </ClaimItem>
          <ClaimItem claim="nbf" name="Not Before">
            Unix timestamp before which the token must not be accepted.
          </ClaimItem>
          <ClaimItem claim="iat" name="Issued At">
            Unix timestamp when the token was created.
          </ClaimItem>
          <ClaimItem claim="jti" name="JWT ID">
            A unique identifier for the token, useful for preventing replay.
          </ClaimItem>
        </dl>
        <p>
          All timestamp claims are displayed both as raw Unix timestamps and as
          human-readable UTC dates.
        </p>
      </GuideSection>

      <GuideSection title="When to be cautious">
        <p>
          Local processing reduces data exposure, but it is not a guarantee of
          absolute security. There are factors outside any browser-based
          tool&apos;s control:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            Browser extensions can read page content, including tokens pasted
            into input fields.
          </li>
          <li>
            Clipboard history managers may store tokens you copy and paste.
          </li>
          <li>
            Shared or public devices may retain browser data between sessions.
          </li>
          <li>
            Your organization may have policies restricting where production
            tokens can be processed.
          </li>
        </ul>
        <p>
          Always follow your organization&apos;s security policies when handling
          production tokens, customer data, or any JWT that contains sensitive
          claims. If your company restricts the use of browser-based tools for
          certain data types, follow those guidelines.
        </p>
      </GuideSection>

      <GuideSection title="Common use cases">
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong>Debugging authentication flows</strong> — quickly inspect
            the claims in an access token or ID token returned by your auth
            provider to verify scopes, roles, and expiration.
          </li>
          <li>
            <strong>Checking token expiration</strong> — paste a token and
            immediately see whether it has expired and when.
          </li>
          <li>
            <strong>Inspecting tokens from logs</strong> — decode JWTs found in
            request logs, error payloads, or audit trails without sending them
            to an external service.
          </li>
          <li>
            <strong>Customer support triage</strong> — when a customer shares a
            token as part of a bug report, decode it locally to understand the
            context without exposing their data.
          </li>
          <li>
            <strong>Learning JWT structure</strong> — use the Sample button to
            generate a demo token and explore how headers, payloads, and claims
            work.
          </li>
        </ul>
        <p>
          Debugging two-factor login in the same flow? The{" "}
          <Link href="/tools/totp" className="text-blue-600 underline dark:text-blue-400">
            TOTP Generator
          </Link>{" "}
          computes one-time passwords from a test secret.
        </p>
      </GuideSection>

      <GuideSection title="Frequently asked questions">
        <GuideFAQ question="Is my token sent to a server?">
          No. The token is decoded locally in your browser using JavaScript. No
          network request is made to process your input.
        </GuideFAQ>
        <GuideFAQ question="Does this tool verify the JWT signature?">
          No. The inspector only decodes the header and payload. It does not
          verify the cryptographic signature. This is intentional — signature
          verification requires the signing key, which should not be shared
          with a browser-based tool.
        </GuideFAQ>
        <GuideFAQ question="Can I decode encrypted JWTs (JWE)?">
          No. This tool handles signed JWTs (JWS) only. Encrypted tokens
          (JWE) require a decryption key and a different decoding process.
        </GuideFAQ>
        <GuideFAQ question="What happens if the token is invalid?">
          The tool shows a clear error message explaining what went wrong —
          for example, if the token does not have three dot-separated parts or
          if the header/payload is not valid JSON.
        </GuideFAQ>
        <GuideFAQ question="Can I trust this with production tokens?">
          Local decoding reduces exposure compared with server-side tools, but
          browser extensions, clipboard managers, and device-level factors are
          outside any website&apos;s control. Always follow your
          organization&apos;s security policies for handling production tokens.
        </GuideFAQ>
        <GuideFAQ question="Does this tool work offline?">
          Once the page has loaded, the decoder runs locally and does not need
          a network connection. You do need to be online to load the page
          initially.
        </GuideFAQ>
      </GuideSection>

      <RelatedTools tools={getRelatedTools("jwt")} heading="Explore more tools" />

      <GuideCTA
        heading="Ready to try it?"
        description="Decode and inspect JSON Web Tokens directly in your browser."
        primaryHref="/tools/jwt"
        primaryLabel="Open the JWT Inspector"
        secondaryHref="/how-it-works"
        secondaryLabel="How DebugTools works"
      />
    </GuideArticle>
  );
}

/* ------------------------------------------------------------------ */
/*  Private sub-component                                              */
/* ------------------------------------------------------------------ */

function ClaimItem({
  claim,
  name,
  children,
}: {
  claim: string;
  name: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt>
        <code className="text-sm font-medium text-gray-900 dark:text-gray-100">{claim}</code>
        <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">({name})</span>
      </dt>
      <dd className="mt-0.5 text-gray-600 dark:text-gray-400">{children}</dd>
    </div>
  );
}