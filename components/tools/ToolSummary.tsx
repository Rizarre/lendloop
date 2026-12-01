import { TOOL_CATEGORY_LABELS, TOOL_CONDITION_LABELS } from "@/convex/model/tools/catalog";
import type { ToolDetails } from "@/convex/model/tools/types";

/** Name, category, condition and description: the part every tool card shares. */
export function ToolSummary({ tool }: { tool: ToolDetails }) {
  return (
    <div>
      <h3 className="font-semibold">{tool.name}</h3>
      <p className="text-sm text-stone-500">
        {TOOL_CATEGORY_LABELS[tool.category]} · {TOOL_CONDITION_LABELS[tool.condition]} condition
      </p>
      {tool.description && <p className="mt-2 text-sm text-stone-700">{tool.description}</p>}
    </div>
  );
}
