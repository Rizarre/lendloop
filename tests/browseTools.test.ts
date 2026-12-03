import { describe, expect, it } from "vitest";
import type { ToolAvailability, ToolCategory } from "../convex/model/tools/types";
import { DEFAULT_TOOL_FILTERS } from "../lib/tools/browseOptions";
import { selectTools } from "../lib/tools/browseTools";
import { countByCategory, matchesSearch } from "../lib/tools/toolSearch";
import { sortTools } from "../lib/tools/toolSorting";
import type { SearchableTool, SortableTool } from "../lib/tools/types";

type TestTool = SearchableTool & SortableTool;

const FREE: ToolAvailability = { state: "available", nextBookingStart: null };

function onLoanUntil(until: string): ToolAvailability {
  return { state: "on_loan", until, overdue: false };
}

function tool(name: string, category: ToolCategory, overrides: Partial<TestTool> = {}): TestTool {
  return { name, category, description: "", owner: { name: "Rosa" }, listedAt: 0, availability: FREE, ...overrides };
}

const DRILL = tool("Cordless drill", "power_tools", { description: "18V, two batteries and a bit set." });
const LADDER = tool("Extension ladder", "ladders_and_moving", { availability: onLoanUntil("2026-12-09") });
const TENT = tool("4-person tent", "camping", { owner: { name: "Ben" }, availability: onLoanUntil("2026-12-04") });
const MIXER = tool("Stand mixer", "kitchen", { owner: { name: "Ben" }, listedAt: 50 });
const TOOLS = [LADDER, TENT, MIXER, DRILL];

const names = (tools: Array<{ name: string }>) => tools.map((each) => each.name);

describe("search", () => {
  it("matches everything when the search box is empty or blank", () => {
    expect(TOOLS.every((each) => matchesSearch(each, "   "))).toBe(true);
  });

  it("finds a tool by part of its name, in any letter case", () => {
    expect(matchesSearch(DRILL, "DRIL")).toBe(true);
    expect(matchesSearch(DRILL, "saw")).toBe(false);
  });

  it("reads the description, the category label and the lender's name", () => {
    expect(matchesSearch(DRILL, "batteries")).toBe(true);
    expect(matchesSearch(LADDER, "moving")).toBe(true);
    expect(matchesSearch(TENT, "ben")).toBe(true);
  });

  it("needs every word to appear, in any order", () => {
    expect(matchesSearch(LADDER, "ladder rosa")).toBe(true);
    expect(matchesSearch(LADDER, "ladder ben")).toBe(false);
  });

  it("ignores accents", () => {
    expect(matchesSearch(tool("Pâté maker", "kitchen"), "pate")).toBe(true);
    expect(matchesSearch(MIXER, "míxer")).toBe(true);
  });
});

describe("category counts", () => {
  it("counts the tools each category would show for the search", () => {
    expect(countByCategory(TOOLS, "ben")).toMatchObject({ camping: 1, kitchen: 1, power_tools: 0 });
  });

  it("gives zero, not a gap, for a category with no tools", () => {
    expect(countByCategory([], "").garden).toBe(0);
  });
});

describe("sorting", () => {
  it("puts free tools first, then the ones back soonest", () => {
    expect(names(sortTools(TOOLS, "available_first"))).toEqual([
      "Cordless drill",
      "Stand mixer",
      "4-person tent",
      "Extension ladder",
    ]);
  });

  it("puts the most recently listed first", () => {
    expect(names(sortTools(TOOLS, "newest"))[0]).toBe("Stand mixer");
  });

  it("sorts by name", () => {
    expect(names(sortTools(TOOLS, "name"))).toEqual([
      "4-person tent",
      "Cordless drill",
      "Extension ladder",
      "Stand mixer",
    ]);
  });

  it("leaves the list it was given untouched", () => {
    sortTools(TOOLS, "name");
    expect(names(TOOLS)).toEqual(["Extension ladder", "4-person tent", "Stand mixer", "Cordless drill"]);
  });
});

describe("search, category and sort together", () => {
  it("shows every tool by default", () => {
    expect(selectTools(TOOLS, DEFAULT_TOOL_FILTERS)).toHaveLength(TOOLS.length);
  });

  it("narrows by category and by search at once", () => {
    const filters = { ...DEFAULT_TOOL_FILTERS, category: "kitchen" as const, query: "ben" };
    expect(names(selectTools(TOOLS, filters))).toEqual(["Stand mixer"]);
  });

  it("shows nothing when the category has no match for the search", () => {
    const filters = { ...DEFAULT_TOOL_FILTERS, category: "garden" as const, query: "drill" };
    expect(selectTools(TOOLS, filters)).toEqual([]);
  });
});
