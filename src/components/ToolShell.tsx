import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GuideFAQ, GuideSection } from "@/components/guide-page";
import { JsonLd } from "@/components/JsonLd";
import { PageContainer } from "@/components/PageContainer";
import { RelatedTools } from "@/components/RelatedTools";
import { faqSchema, toolSchema, type FaqItem } from "@/lib/structured-data";
import type { ToolMeta } from "@/lib/tools/registry";

interface ToolShellProps {
  slug: string;
  name: string;
  description: string;
  /** Page heading. Falls back to `name`. */
  h1?: string;
  children: React.ReactNode;
  /** Explanatory copy rendered below the tool. */
  content?: React.ReactNode;
  /** Questions rendered below `content`, and emitted as FAQPage data. */
  faq?: FaqItem[];
  /** Links rendered in a "Related tools" section below the tool. */
  relatedTools?: ToolMeta[];
  /** If set, renders a callout linking to a guide/how-it-works page. */
  guideHref?: string;
  guideLabel?: string;
}

export function ToolShell({
  slug,
  name,
  description,
  h1,
  children,
  content,
  faq,
  relatedTools,
  guideHref,
  guideLabel,
}: ToolShellProps) {
  const hasFaq = faq !== undefined && faq.length > 0;

  return (
    <PageContainer>
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
          { name, path: `/tools/${slug}` },
        ]}
      />
      <JsonLd data={toolSchema({ slug, name, description })} />

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{h1 ?? name}</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">{description}</p>
      </div>

      {children}

      {/* Privacy notice — consistent across all tools */}
      <p className="mt-6 text-xs text-gray-400 dark:text-gray-600">
        All processing happens locally in your browser. No data is sent to any
        server.
      </p>

      {/* Explanatory copy and FAQ */}
      {(content || hasFaq) && (
        <div className="max-w-3xl">
          {content}
          {hasFaq && (
            <>
              <GuideSection title="Frequently asked questions">
                {faq.map((item) => (
                  <GuideFAQ key={item.question} question={item.question}>
                    {item.answer}
                  </GuideFAQ>
                ))}
              </GuideSection>
              <JsonLd data={faqSchema(faq)} />
            </>
          )}
        </div>
      )}

      {/* Guide callout */}
      {guideHref && (
        <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-900">
          <Link
            href={guideHref}
            className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {guideLabel ?? "How does this tool work?"} &rarr;
          </Link>
        </div>
      )}

      {/* Related tools */}
      {relatedTools && <RelatedTools tools={relatedTools} />}
    </PageContainer>
  );
}
