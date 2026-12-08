import { GuideSection } from "@/components/guide-page";
import type { FaqItem } from "@/lib/structured-data";

export const faq: FaqItem[] = [
  {
    question: "How do I decode a Base64 string that is gzip-compressed?",
    answer:
      "Set Mode to Base64 + Gzip and Direction to Decode, then paste the string. The tool decodes the Base64 and decompresses the gzip data in one step.",
  },
  {
    question: "How can I tell that Base64 data is gzip-compressed?",
    answer:
      "Gzip data starts with the bytes 1f 8b, so its Base64 form usually starts with H4sI. If a plain decode gives unreadable output and the string starts with H4sI, try the Base64 + Gzip mode.",
  },
  {
    question: "Does it handle non-ASCII characters?",
    answer:
      "Yes. Text is converted to UTF-8 bytes before encoding and read as UTF-8 after decoding, so accented letters, non-Latin scripts and emoji survive a round trip.",
  },
  {
    question: "Is Base64 a form of encryption?",
    answer:
      "No. Base64 is an encoding that anyone can reverse. Do not use it to protect secrets.",
  },
];

export function Base64Content() {
  return (
    <>
      <GuideSection title="What this Base64 tool does">
        <p>
          It converts text to Base64 and back. In{" "}
          <strong>Base64 + Gzip</strong> mode it also compresses before
          encoding, or decompresses after decoding. That mode is for payloads
          that were gzip-compressed and then Base64-encoded, which is common
          in log shippers, message queues, cookies and API fields.
        </p>
      </GuideSection>

      <GuideSection title="How to encode or decode">
        <ol className="list-decimal space-y-1 pl-6">
          <li>
            Choose a mode: <strong>Base64</strong> for plain data, or{" "}
            <strong>Base64 + Gzip</strong> for compressed data.
          </li>
          <li>
            Choose a direction: <strong>Encode</strong> or{" "}
            <strong>Decode</strong>.
          </li>
          <li>Paste your text into Input. The result appears in Output.</li>
          <li>
            Use the swap button to move the output back into the input and
            reverse the direction, for example to check a round trip.
          </li>
        </ol>
      </GuideSection>

      <GuideSection title="Example">
        <p>
          Encoding <code>Hello, World!</code> gives{" "}
          <code>SGVsbG8sIFdvcmxkIQ==</code>. The two <code>=</code> characters
          are padding: Base64 works in groups of three bytes, and this input
          is 13 bytes long.
        </p>
        <p>
          Short text gets longer with gzip, because the gzip header and
          trailer add about 18 bytes. Compression pays off for longer,
          repetitive input such as JSON documents.
        </p>
      </GuideSection>
    </>
  );
}
