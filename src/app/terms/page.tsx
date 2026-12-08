import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/terms", {
  title: "Terms of Use",
  description: "DebugTools terms of use.",
});

export default function TermsPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Terms of Use</h1>
      <div className="mt-6 max-w-none space-y-4 text-gray-600 dark:text-gray-400">
        <p>
          DebugTools is provided &ldquo;as is&rdquo; without warranty of any
          kind. Use these tools at your own risk. The authors are not
          responsible for any loss or damage resulting from the use of this
          site.
        </p>
        <p>
          All processing happens locally in your browser. We make no guarantees
          about the accuracy or completeness of tool outputs. Always verify
          results independently for critical use cases.
        </p>
      </div>
    </PageContainer>
  );
}
