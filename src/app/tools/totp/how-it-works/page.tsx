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

const tool = getToolBySlug("totp")!;
const PATH = "/tools/totp/how-it-works";
const HEADLINE = "How the TOTP Generator Works";
const DESCRIPTION =
  "How the DebugTools TOTP Generator computes one-time passwords in your browser: counter, HMAC, truncation, and the digits, period and algorithm settings.";

export const metadata = buildMetadata(PATH, {
  title: HEADLINE,
  description: DESCRIPTION,
  openGraph: {
    type: "article",
  },
});

export default function TotpHowItWorksPage() {
  return (
    <GuideArticle
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Tools", path: "/tools" },
        { name: tool.name, path: "/tools/totp" },
        { name: "How it works", path: PATH },
      ]}
      article={{ path: PATH, headline: HEADLINE, description: DESCRIPTION }}
    >
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
        How the TOTP Generator Works
      </h1>
      <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
        A plain-language explanation of time-based one-time passwords, how a
        code is computed from a secret, and what each setting changes.
      </p>
      <div className="mt-4">
        <Link
          href="/tools/totp"
          className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          Open the TOTP Generator
        </Link>
      </div>

      <GuideSection title="What this tool does">
        <p>
          The{" "}
          <Link href="/tools/totp" className="text-blue-600 underline dark:text-blue-400">
            TOTP Generator
          </Link>{" "}
          takes a shared secret and shows the one-time password that an
          authenticator app would show for it right now. The code refreshes
          when the time window ends, and a countdown shows how long the
          current code stays valid.
        </p>
        <p>
          It also shows the codes of the previous and the next time window.
          That makes it easier to tell whether a rejected code is wrong, or
          only early or late.
        </p>
        <p>
          The tool is meant for development and debugging: checking a 2FA
          implementation, reproducing a failed login in a test environment, or
          comparing a server&apos;s expected code with a client&apos;s code.
        </p>
      </GuideSection>

      <GuideSection title="What is TOTP?">
        <p>
          TOTP stands for Time-Based One-Time Password. It is defined in{" "}
          <strong>RFC 6238</strong> and builds on HOTP, the counter-based
          algorithm from <strong>RFC 4226</strong>.
        </p>
        <p>
          Server and client share a secret key once, usually by scanning a QR
          code. After that, both can compute the same short code from the key
          and the current time, without talking to each other. A code is valid
          only for a short time window.
        </p>
      </GuideSection>

      <GuideSection title="How a code is computed">
        <ol className="list-decimal space-y-1 pl-6">
          <li>
            <strong>Counter</strong> — divide the current Unix time in seconds
            by the period and round down. With a 30-second period, the counter
            increases by one every 30 seconds.
          </li>
          <li>
            <strong>HMAC</strong> — compute an HMAC over the counter, written
            as an 8-byte big-endian number, with the secret as the key.
          </li>
          <li>
            <strong>Truncation</strong> — the last 4 bits of the HMAC select
            an offset. The 4 bytes at that offset, without the top bit, form a
            31-bit number.
          </li>
          <li>
            <strong>Digits</strong> — take that number modulo 10 to the power
            of the digit count, and pad with leading zeros.
          </li>
        </ol>
        <p>
          The tool computes the HMAC with the browser&apos;s Web Crypto API.
          The implementation is tested against the test vectors published in
          RFC 4226 and RFC 6238.
        </p>
      </GuideSection>

      <GuideSection title="Settings">
        <dl className="space-y-3">
          <SettingItem name="Digits">
            Length of the code. Most services use 6; some use 8. The tool
            accepts 1 to 10, because the truncated number has at most 10
            digits.
          </SettingItem>
          <SettingItem name="Period">
            Length of a time window in seconds. The default is 30. The tool
            accepts 1 to 86400.
          </SettingItem>
          <SettingItem name="Algorithm">
            Hash function used in the HMAC: SHA-1, SHA-256, or SHA-512. SHA-1
            is the default in RFC 6238 and is what most services use.
          </SettingItem>
        </dl>
        <p>
          Server and client must use the same three settings. If one side uses
          different values, the codes never match. Some authenticator apps
          ignore non-default values in a QR code and always use 6 digits,
          30 seconds, and SHA-1.
        </p>
      </GuideSection>

      <GuideSection title="Secret formats">
        <p>
          The secret is a sequence of bytes. The tool accepts it in three
          text formats:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong>Base32</strong> — the format shown by most services and
            used in QR codes, for example <code>JBSWY3DPEHPK3PXP</code>.
            Spaces, hyphens, lower case, and missing padding are accepted.
          </li>
          <li>
            <strong>Hex</strong> — the raw key bytes as hexadecimal digits.
            Useful when the key comes from server code or a database.
          </li>
          <li>
            <strong>Text</strong> — the characters themselves, encoded as
            UTF-8, are the key. The RFC test vectors use this form.
          </li>
        </ul>
        <p>
          A wrong format is a common cause of mismatching codes: the same text
          gives different key bytes in each format. To convert between
          encodings, see the{" "}
          <Link href="/tools/base64" className="text-blue-600 underline dark:text-blue-400">
            Base64 tool
          </Link>
          .
        </p>
      </GuideSection>

      <GuideSection title="otpauth URIs and QR codes">
        <p>
          Authenticator apps are set up with a URI of this form, usually shown
          as a QR code:
        </p>
        <p>
          <code className="break-all">
            otpauth://totp/Example:alice?secret=JBSWY3DPEHPK3PXP&amp;issuer=Example&amp;algorithm=SHA1&amp;digits=6&amp;period=30
          </code>
        </p>
        <p>
          Paste such a URI into the secret field and the tool fills in the
          secret, digits, period, and algorithm. In the advanced section, the
          tool builds the URI for the current settings and shows it as a QR
          code that an authenticator app can scan. Counter-based{" "}
          <code>otpauth://hotp</code> URIs are not supported.
        </p>
      </GuideSection>

      <GuideSection title="Clock drift and time windows">
        <p>
          A code depends on the clock of the device that computes it. If the
          clocks of server and client differ by more than the remaining time
          in the window, they compute codes for different windows.
        </p>
        <p>
          Many servers therefore also accept the code of the previous window,
          and sometimes the next one. If the code a user entered appears under
          &quot;Previous code&quot; or &quot;Next code&quot;, the secret and
          the settings are correct and the clocks are off.
        </p>
        <p>
          To check a specific moment, open the advanced section and enter a
          Unix timestamp in seconds. The tool then shows the codes for that
          moment instead of the current time.
        </p>
      </GuideSection>

      <GuideSection title="How browser-based generation works">
        <p>
          The code is computed in your browser with JavaScript and the Web
          Crypto API. The secret and the codes are not sent to our servers as
          part of normal usage.
        </p>
        <p>
          The site uses anonymous analytics. The tool may send a usage event
          when you press a button, for example Generate or Copy, or when you
          import an otpauth URI. These events never contain the secret, a
          code, or other input. You can check the content of every request in
          the Network tab of your browser&apos;s developer tools. See the{" "}
          <Link href="/privacy" className="text-blue-600 underline dark:text-blue-400">
            privacy policy
          </Link>{" "}
          for details.
        </p>
        <p>
          The tool does not store the secret or the settings. After a reload,
          every field is back to its default.
        </p>
      </GuideSection>

      <GuideSection title="When to be cautious anyway">
        <p>
          A TOTP secret is a credential. Anyone who has it can generate valid
          codes for as long as the secret is in use. Local processing reduces
          exposure, but some factors are outside any browser-based tool&apos;s
          control:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            Browser extensions can read page content, including the secret
            field and the QR code.
          </li>
          <li>Clipboard history managers may store secrets and codes you copy.</li>
          <li>
            Screen sharing and screenshots expose the secret, the URI, and the
            QR code.
          </li>
          <li>
            Your organization may have policies on where credentials can be
            processed.
          </li>
        </ul>
        <p>
          Prefer test secrets. Use the Generate button to create a random one.
          Do not paste the secret of a real account unless your
          organization&apos;s security policies allow it. If a real secret was
          exposed, reset two-factor authentication for that account.
        </p>
      </GuideSection>

      <GuideSection title="Frequently asked questions">
        <GuideFAQ question="Is my secret sent to a server?">
          No. The code is computed locally in your browser. The secret and
          the codes are not part of any request the tool makes, including
          anonymous usage events.
        </GuideFAQ>
        <GuideFAQ question="Why does my code differ from my authenticator app?">
          Check the secret format first, then digits, period, and algorithm.
          If the app&apos;s code appears as the previous or next code, the
          clocks of the two devices differ.
        </GuideFAQ>
        <GuideFAQ question="Does the tool remember my secret?">
          No. Nothing is stored. Reloading the page clears every field.
        </GuideFAQ>
        <GuideFAQ question="Can I generate HOTP codes?">
          No. The tool supports time-based codes only.
        </GuideFAQ>
        <GuideFAQ question="Why are there 7, 9, or 10 digit options?">
          RFC 4226 describes 6 to 8 digits, but some systems use other
          lengths. The tool accepts 1 to 10 so that such setups can be
          reproduced.
        </GuideFAQ>
        <GuideFAQ question="Does this tool work offline?">
          Once the page has loaded, codes are computed locally and no network
          connection is needed. You do need to be online to load the page
          initially.
        </GuideFAQ>
      </GuideSection>

      <RelatedTools tools={getRelatedTools("totp")} heading="Explore more tools" />

      <GuideCTA
        heading="Ready to try it?"
        description="Generate time-based one-time passwords directly in your browser."
        primaryHref="/tools/totp"
        primaryLabel="Open the TOTP Generator"
        secondaryHref="/how-it-works"
        secondaryLabel="How DebugTools works"
      />
    </GuideArticle>
  );
}

/* ------------------------------------------------------------------ */
/*  Private sub-component                                              */
/* ------------------------------------------------------------------ */

function SettingItem({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="font-medium text-gray-900 dark:text-gray-100">{name}</dt>
      <dd className="mt-0.5 text-gray-600 dark:text-gray-400">{children}</dd>
    </div>
  );
}
