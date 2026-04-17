import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import type { ToolMeta } from "@/lib/tools/registry";

interface ToolShellProps {
  name: string;
  description: string;
  children: React.ReactNode;
  /** Links rendered in a "Related tools" section below the tool. */
  relatedTools?: ToolMeta[];
  /** If set, renders a callout linking to a guide/how-it-works page. */
  guideHref?: string;
  guideLabel?: string;
}

export function ToolShell({
  name,
  description,
  children,
  relatedTools,
  guideHref,
  guideLabel,
}: ToolShellProps) {
  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{name}</h1>
        <p className="mt-2 text-gray-600">{description}</p>
      </div>

      {children}

      {/* Privacy notice — consistent across all tools */}
      <p className="mt-6 text-xs text-gray-400">
        All processing happens locally in your browser. No data is sent to any
        server.
      </p>

      {/* Guide callout */}
      {guideHref && (
        <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
          <Link
            href={guideHref}
            className="text-sm font-medium text-blue-600 hover:text-blue-500"
          >
            {guideLabel ?? "How does this tool work?"} &rarr;
          </Link>
        </div>
      )}

      {/* Related tools */}
      {relatedTools && relatedTools.length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-medium text-gray-700">Related tools</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {relatedTools.map((t) => (
              <Link
                key={t.slug}
                href={`/tools/${t.slug}`}
                className="rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-gray-300 hover:bg-gray-50"
              >
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-gray-500">
                  {t.category}
                </span>
                <p className="mt-1.5 font-medium text-gray-900">{t.name}</p>
                <p className="mt-0.5 text-sm text-gray-500">
                  {t.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </PageContainer>
  );
}
