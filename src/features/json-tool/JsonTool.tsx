"use client";

import { DataInspectorTool } from "@/features/data-inspector-tool/DataInspectorTool";

/**
 * The JSON Formatter page: the shared data workspace limited to JSON and
 * without the query row. It is the same component as the JSON / XML
 * Inspector, so behaviour and fixes stay identical on both pages.
 */
export function JsonTool() {
  return <DataInspectorTool modes={["json"]} query={false} variant="json" />;
}
