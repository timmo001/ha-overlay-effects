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
