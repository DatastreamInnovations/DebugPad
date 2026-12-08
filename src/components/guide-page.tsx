import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PageContainer } from "@/components/PageContainer";
import { articleSchema, type Crumb } from "@/lib/structured-data";

/* ------------------------------------------------------------------ */
/*  Shared layout and primitives for SEO / guide / how-it-works pages  */
/* ------------------------------------------------------------------ */

/** Full-width article wrapper with max-w-3xl centred content. */
export function GuideArticle({
  children,
  crumbs,
  article,
}: {
  children: React.ReactNode;
  /** Breadcrumb trail, ending with this page. */
  crumbs?: Crumb[];
  /** If set, emits Article structured data for this page. */
  article?: { path: string; headline: string; description: string };
}) {
  return (
    <PageContainer>
      <article className="mx-auto max-w-3xl">
        {crumbs && <Breadcrumbs crumbs={crumbs} />}
        {article && <JsonLd data={articleSchema(article)} />}
        {children}
      </article>
    </PageContainer>
  );
}

/** H2 section with consistent spacing. */
export function GuideSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{title}</h2>
      <div className="mt-3 space-y-3 text-gray-600 dark:text-gray-400">{children}</div>
    </section>
  );
}

/**
 * FAQ item: bold question, body text answer.
 *
 * `collapsible` renders a native <details>, used below the tools so the
 * questions can be scanned without pushing the page down. The answer stays
 * in the HTML either way, so it remains readable by search engines and
 * findable with in-page search.
 */
export function GuideFAQ({
  question,
  children,
  collapsible = false,
}: {
  question: string;
  children: React.ReactNode;
  collapsible?: boolean;
}) {
  if (collapsible) {
    return (
      <details className="group border-b border-gray-100 pb-3 dark:border-gray-800">
        <summary className="cursor-pointer rounded-sm py-1 marker:text-gray-500">
          <h3 className="inline font-medium text-gray-900 dark:text-gray-100">{question}</h3>
        </summary>
        <p className="mt-1 text-gray-600 dark:text-gray-400">{children}</p>
      </details>
    );
  }

  return (
    <div className="border-b border-gray-100 pb-4 dark:border-gray-800">
      <h3 className="font-medium text-gray-900 dark:text-gray-100">{question}</h3>
      <p className="mt-1 text-gray-600 dark:text-gray-400">{children}</p>
    </div>
  );
}

/** Bottom CTA banner with primary + secondary links. */
export function GuideCTA({
  heading,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: {
  heading: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <div className="mt-12 rounded-lg border border-gray-200 bg-white p-6 text-center dark:border-gray-700 dark:bg-gray-900">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{heading}</h2>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{description}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Link
          href={primaryHref}
          className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          {primaryLabel}
        </Link>
        {secondaryHref && secondaryLabel && (
          <Link
            href={secondaryHref}
            className="inline-block rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            {secondaryLabel}
          </Link>
        )}
      </div>
    </div>
  );
}