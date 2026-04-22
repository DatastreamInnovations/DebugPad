import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description: "DebugTools privacy policy.",
});

export default function PrivacyPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Privacy Policy</h1>
      <div className="mt-6 max-w-none space-y-4 text-gray-600 dark:text-gray-400">
        <p>
          DebugTools does not collect, store, or transmit any personal data. All
          tools run entirely in your browser. No cookies are set, no analytics
          scripts are loaded, and no data leaves your device.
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
