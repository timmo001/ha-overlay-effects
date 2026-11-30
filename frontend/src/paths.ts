const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Whether `path` is the page `pattern` names or one under it. `*` matches any
 * text within one part of the path.
 */
export const pathMatches = (pattern: string, path: string): boolean => {
  const want = pattern.split("/").filter(Boolean);
  const have = path.split("/").filter(Boolean);

  if (want.length > have.length) return false;

  return want.every((part, i) =>
    new RegExp(`^${part.split("*").map(escapeRegExp).join("[^/]*")}$`).test(
      have[i] ?? "",
    ),
  );
};

/**
 * Whether the overlay may show on `path`: on an included page, or anywhere
 * when nothing is included, and never on an excluded one. Blank entries are
 * ignored, so an empty row in the settings doesn't include everything.
 */
export const pathAllowed = (
  path: string,
  include: readonly string[],
  exclude: readonly string[],
): boolean => {
  const included = include.filter((pattern) => pattern.trim() !== "");
  const excluded = exclude.filter((pattern) => pattern.trim() !== "");

  return (
    (included.length === 0 ||
      included.some((pattern) => pathMatches(pattern, path))) &&
    !excluded.some((pattern) => pathMatches(pattern, path))
  );
};
