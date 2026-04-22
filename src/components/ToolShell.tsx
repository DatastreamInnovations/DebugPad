import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { RelatedTools } from "@/components/RelatedTools";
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{name}</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">{description}</p>
      </div>

      {children}

      {/* Privacy notice — consistent across all tools */}
      <p className="mt-6 text-xs text-gray-400 dark:text-gray-600">
        All processing happens locally in your browser. No data is sent to any
        server.
      </p>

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
