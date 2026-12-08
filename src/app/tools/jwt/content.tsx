import { GuideSection } from "@/components/guide-page";
import type { FaqItem } from "@/lib/structured-data";

export const faq: FaqItem[] = [
  {
    question: "How do I decode a JWT?",
    answer:
      "Paste the token into the input field. The header and payload are decoded as you paste and shown as formatted JSON.",
  },
  {
    question: "Does decoding a JWT need the secret or key?",
    answer:
      "No. The header and payload are Base64URL-encoded, not encrypted, so they can be read without a key. A key is only needed to verify the signature.",
  },
  {
    question: "Does this JWT decoder verify the signature?",
    answer:
      "No. The signature segment is displayed but not checked. Verify signatures in your server or authentication library.",
  },
  {
    question: "How can I tell whether a token has expired?",
    answer:
      "If the payload has an exp claim, the tool compares it with the clock of your device and shows whether the token is expired.",
  },
];

export function JwtContent() {
  return (
    <>
      <GuideSection title="What the JWT decoder shows">
        <p>
          A JSON Web Token has three dot-separated parts. This tool splits the
          token and shows each part on its own: the <strong>header</strong>{" "}
          with the token type and signing algorithm, the{" "}
          <strong>payload</strong> with the claims, and the raw{" "}
          <strong>signature</strong>.
        </p>
        <p>
          Registered claims such as <code>iss</code>, <code>sub</code>,{" "}
          <code>aud</code>, <code>exp</code>, <code>nbf</code> and{" "}
          <code>iat</code> are listed in a table with their names. Timestamp
          claims are shown as dates, so you do not need to convert Unix
          seconds by hand.
        </p>
      </GuideSection>

      <GuideSection title="How to decode a token">
        <ol className="list-decimal space-y-1 pl-6">
          <li>
            Copy the token from a request header, a cookie, or a log line.
            Leave out the <code>Bearer </code> prefix.
          </li>
          <li>Paste it into the JWT Token field.</li>
          <li>Read the header and payload, then check the claims table.</li>
          <li>
            Look at the expiry notice to see whether <code>exp</code> is in the
            past.
          </li>
        </ol>
        <p>
          No token at hand? The Sample button fills in a demo token so you can
          see the output format.
        </p>
      </GuideSection>

      <GuideSection title="Example">
        <p>
          A header segment of <code>eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9</code>{" "}
          decodes to <code>{'{"alg":"HS256","typ":"JWT"}'}</code>. That tells
          you the token is signed with HMAC SHA-256. A payload claim of{" "}
          <code>{'"exp": 1700000000'}</code> corresponds to 14 November 2023,
          22:13:20 UTC.
        </p>
      </GuideSection>
    </>
  );
}
