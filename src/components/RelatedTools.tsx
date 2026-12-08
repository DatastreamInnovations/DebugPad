import Link from "next/link";
import type { ToolMeta } from "@/lib/tools/registry";

interface RelatedToolsProps {
  tools: ToolMeta[];
  /** Override the default heading text. */
  heading?: string;
}

/** Reusable card grid linking to related tools. */
export function RelatedTools({
  tools,
  heading = "Related tools",
}: RelatedToolsProps) {
  if (tools.length === 0) return null;

  return (
    <div className="mt-8">
      <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">{heading}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {tools.map((t) => (
          <Link
            key={t.slug}
            href={`/tools/${t.slug}`}
            className="rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600 dark:hover:bg-gray-800"
          >
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-gray-600 dark:bg-gray-800 dark:text-gray-400">
              {t.category}
            </span>
            <h3 className="mt-1.5 font-medium text-gray-900 dark:text-gray-100">{t.name}</h3>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{t.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}