import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Contact",
  description: "Get in touch with the DebugTools team.",
});

export default function ContactPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-gray-900">Contact</h1>
      <div className="mt-6 max-w-none space-y-4 text-gray-600">
        <p>
          Have feedback, a bug report, or a tool suggestion? Open an issue on{" "}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-500"
          >
            GitHub
          </a>
          .
        </p>
      </div>
    </PageContainer>
  );
}
