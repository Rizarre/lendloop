import { v } from "convex/values";
import { literalUnion } from "../../lib/validators";
import { TOOL_CATEGORIES, TOOL_CONDITIONS } from "./catalog";

export const toolCategoryValidator = literalUnion(TOOL_CATEGORIES);
export const toolConditionValidator = literalUnion(TOOL_CONDITIONS);

export const toolDetailsValidator = {
  name: v.string(),
  category: toolCategoryValidator,
  condition: toolConditionValidator,
  description: v.string(),
};
