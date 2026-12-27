import * as v from "valibot";

export const searchSchema = v.fallback(
  v.object({ q: v.optional(v.string()) }),
  {
    q: undefined,
  }
);
