import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/privacy", {
  title: "Privacy Policy",
  description: "DebugTools privacy policy.",
});

export default function PrivacyPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Privacy Policy</h1>
      <div className="mt-6 max-w-none space-y-4 text-gray-600 dark:text-gray-400">
        <p>
          All tools run entirely in your browser. No cookies are set. Your
          pasted content — JSON, XML, tokens, and other data — is processed
          locally and never leaves your device.
        </p>
        <p>
          DebugTools uses{" "}
          <a
            href="https://umami.is"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Umami Analytics
          </a>
          , a privacy-friendly, first-party analytics service. Umami collects
          anonymous page views and tool usage events (for example, &ldquo;JSON
          formatted&rdquo; or &ldquo;copy clicked&rdquo;). No advertising
          networks, no cross-site tracking, and no personal data is collected.
          Your pasted content is never included in any analytics event. You can
          block analytics with standard browser privacy tools or tracker-blocking
          extensions.
        </p>
        <p>
          This site is hosted on Cloudflare Pages. Cloudflare may collect
          minimal server logs (IP addresses, request timestamps) as part of
          standard infrastructure operation. Refer to{" "}
          <a
            href="https://www.cloudflare.com/privacypolicy/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Cloudflare&apos;s Privacy Policy
          </a>{" "}
          for details.
        </p>
      </div>
    </PageContainer>
  );
}
