import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react/ssr";

interface ToolSearchFieldProps {
  query: string;
  onChange: (query: string) => void;
}

export function ToolSearchField({ query, onChange }: ToolSearchFieldProps) {
  return (
    <div role="search" className="relative">
      <MagnifyingGlassIcon
        aria-hidden
        weight="bold"
        className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-ink-subtle"
      />
      <input
        type="search"
        aria-label="Search tools"
        placeholder="Search tools or neighbors"
        value={query}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-full border border-line-strong bg-surface py-3.5 pl-13 pr-12 text-base text-ink shadow-card transition-colors placeholder:text-ink-subtle hover:border-ink-subtle focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {query && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-muted transition-colors hover:bg-sunken hover:text-ink"
        >
          <XIcon aria-hidden weight="bold" className="size-4" />
        </button>
      )}
    </div>
  );
}
