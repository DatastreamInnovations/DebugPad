import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/about", {
  title: "About",
  description: "About DebugTools — free, client-side developer tools.",
});

export default function AboutPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">About</h1>
      <div className="mt-6 max-w-none space-y-4 text-gray-600 dark:text-gray-400">
        <p>
          DebugTools is a collection of free, fast, client-side developer
          utilities. Every tool runs entirely in your browser — no data is ever
          sent to a server.
        </p>
        <p>
          Built with performance and privacy in mind, DebugTools is open source
          and designed to be the quickest way to encode, decode, format, and
          inspect data during development.
        </p>
      </div>
    </PageContainer>
  );
}
