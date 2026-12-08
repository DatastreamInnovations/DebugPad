import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/contact", {
  title: "Contact",
  description: "Get in touch with the DebugPad team.",
});

export default function ContactPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Contact</h1>
      <div className="mt-6 max-w-none space-y-4 text-gray-600 dark:text-gray-400">
        <p>
          Have feedback, a bug report, or a tool suggestion? Open an issue on{" "}
          <a
            href="https://github.com/DatastreamInnovations/DebugPad/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
          >
            GitHub
          </a>
          .
        </p>
      </div>
    </PageContainer>
  );
}
