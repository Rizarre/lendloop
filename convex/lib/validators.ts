import { v, type VLiteral, type VUnion } from "convex/values";

type LiteralUnionValidator<Value extends string> = VUnion<Value, VLiteral<Value, "required">[]>;

/**
 * Builds a Convex validator that accepts exactly one of the given string literals,
 * so each fixed list (categories, statuses, roles) is declared once and the
 * validator, the TypeScript type and the UI options all come from it.
 */
export function literalUnion<const Values extends readonly [string, ...string[]]>(
  values: Values,
): LiteralUnionValidator<Values[number]> {
  const members = values.map((value) => v.literal<Values[number]>(value));
  return v.union(...members);
}
