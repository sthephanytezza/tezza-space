import type { GameRule } from "../types";

export function normalizeRules(rules: GameRule[], maxLines = 10): GameRule[] {
  const padCount = Math.max(0, maxLines - rules.length);

  const padded: GameRule[] = Array.from({ length: padCount }, () => ({
    className: "",
    editable: false,
    inputs: [],
  }));

  return [...rules, ...padded].slice(0, maxLines);
}
