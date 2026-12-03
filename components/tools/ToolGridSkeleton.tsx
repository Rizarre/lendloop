const PLACEHOLDER_COUNT = 6;

export const TOOL_GRID_CLASSES = "grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3";

/** Stands in for the photo grid while the tools load, in the same shape, so nothing jumps. */
export function ToolGridSkeleton() {
  return (
    <div role="status" aria-label="Loading tools" className={TOOL_GRID_CLASSES}>
      {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
        <div key={index} className="flex flex-col gap-3">
          <div className="skeleton aspect-4/3 rounded-2xl" />
          <div className="skeleton h-4 w-2/3 rounded-full" />
          <div className="skeleton h-3 w-1/3 rounded-full" />
        </div>
      ))}
    </div>
  );
}
