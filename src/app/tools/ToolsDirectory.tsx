"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { ToolMeta } from "@/lib/tools/registry";

interface ToolsDirectoryProps {
  tools: ToolMeta[];
  categories: string[];
}

export function ToolsDirectory({ tools, categories }: ToolsDirectoryProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();

    return tools.filter((tool) => {
      // Category filter
      if (activeCategory && tool.category !== activeCategory) return false;

      // Text search across name, description, and tags
      if (q) {
        const haystack = [
          tool.name,
          tool.description,
          ...tool.tags,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }

      return true;
    });
  }, [tools, query, activeCategory]);

  return (
    <div className="space-y-6">
      {/* Search + filter controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="tool-search"
            className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Search tools
          </label>
          <input
            id="tool-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, description, or tag"
            className="w-full rounded-md border border-gray-500 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:border-blue-500 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:border-blue-400"
          />
        </div>

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
            Category
          </legend>
          <div
            className="inline-flex flex-wrap rounded-md border border-gray-500 dark:border-gray-500"
            role="group"
          >
            <CategoryToggle
              active={activeCategory === null}
              onClick={() => setActiveCategory(null)}
            >
              All
            </CategoryToggle>
            {categories.map((cat) => (
              <CategoryToggle
                key={cat}
                active={activeCategory === cat}
                onClick={() =>
                  setActiveCategory(activeCategory === cat ? null : cat)
                }
              >
                {cat}
              </CategoryToggle>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Announces the effect of typing or filtering; the cards update silently. */}
      <p role="status" className="sr-only">
        {filtered.length === tools.length
          ? `Showing all ${tools.length} tools`
          : `Showing ${filtered.length} of ${tools.length} tools`}
      </p>

      {/* Results */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-gray-500 px-6 py-12 text-center dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No tools match{" "}
            {query && (
              <>
                &ldquo;<span className="font-medium">{query}</span>&rdquo;
              </>
            )}
            {query && activeCategory && " in "}
            {activeCategory && (
              <span className="font-medium">{activeCategory}</span>
            )}
            . Try a different search or category.
          </p>
          {(query || activeCategory) && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory(null);
              }}
              className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Private sub-components                                            */
/* ------------------------------------------------------------------ */

function ToolCard({ tool }: { tool: ToolMeta }) {
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group rounded-lg border border-gray-200 bg-white p-5 transition-colors hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600 dark:hover:bg-gray-800"
    >
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-gray-600 dark:bg-gray-800 dark:text-gray-400">
          {tool.category}
        </span>
        {tool.status === "beta" && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-amber-700 dark:bg-amber-900 dark:text-amber-300">
            Beta
          </span>
        )}
        {tool.status === "coming-soon" && (
          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-blue-700 dark:bg-blue-900 dark:text-blue-300">
            Coming soon
          </span>
        )}
      </div>
      <h2 className="mt-2 font-semibold text-gray-900 group-hover:text-gray-700 dark:text-gray-100 dark:group-hover:text-gray-300">
        {tool.name}
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{tool.description}</p>
    </Link>
  );
}

function CategoryToggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "relative border-l border-gray-500 px-3 py-1.5 text-sm font-medium transition-colors first:rounded-l-md first:border-l-0 last:rounded-r-md focus-visible:z-10 dark:border-gray-500",
        active
          ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900 forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
          : "bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
      ].join(" ")}
    >
      {children}
    </button>
  );
}