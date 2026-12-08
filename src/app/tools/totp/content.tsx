import { GuideSection } from "@/components/guide-page";
import type { FaqItem } from "@/lib/structured-data";

export const faq: FaqItem[] = [
  {
    question: "Why does my code not match the one in my authenticator app?",
    answer:
      "Check four things: the secret and its format, the algorithm, the number of digits, and the period. If those match, compare the device clocks. A clock that is off by more than one period gives a different code.",
  },
  {
    question: "Which settings do most services use?",
    answer:
      "Most services use SHA-1, 6 digits and a 30-second period with a Base32 secret. These are the defaults in this tool.",
  },
  {
    question: "Can I generate a code for a specific point in time?",
    answer:
      "Yes. Open the advanced settings and enter a Unix timestamp in seconds. Leave the field empty to follow the clock of your device.",
  },
  {
    question: "Should I paste a real account secret here?",
    answer:
      "The tool is meant for test secrets and for debugging your own TOTP implementation. A secret that protects a real account should stay in your authenticator app.",
  },
];

export function TotpContent() {
  return (
    <>
      <GuideSection title="What the TOTP generator does">
        <p>
          It computes time-based one-time passwords as defined in RFC 6238,
          the codes that authenticator apps show for two-factor login. Enter a
          secret and the tool shows the current code, a countdown to the next
          one, and the <strong>previous</strong> and <strong>next</strong>{" "}
          code. The adjacent codes help when you debug clock drift or a
          server that accepts a window of codes.
        </p>
      </GuideSection>

      <GuideSection title="How to generate a code">
        <ol className="list-decimal space-y-1 pl-6">
          <li>
            Paste the secret, or select Generate to create a random test
            secret. Base32 is the usual format; hex and text are also
            supported. You can paste an <code>otpauth://</code> URI instead
            and all fields are filled in from it.
          </li>
          <li>
            Set the algorithm (SHA-1, SHA-256 or SHA-512), the number of
            digits, and the period so they match the service you are testing.
          </li>
          <li>Read the current code and the countdown.</li>
          <li>
            Open the advanced settings to set a fixed timestamp, or to build
            an <code>otpauth://</code> URI with a QR code.
          </li>
        </ol>
      </GuideSection>

      <GuideSection title="Example: an RFC 6238 test vector">
        <p>
          Set the secret format to Text and use <code>12345678901234567890</code>, SHA-1,
          8 digits, a 30-second period, and the timestamp <code>59</code>. The
          expected code is <code>94287082</code>. If your own implementation
          returns the same value for these inputs, the counter, HMAC and
          truncation steps are correct.
        </p>
      </GuideSection>
    </>
  );
}
