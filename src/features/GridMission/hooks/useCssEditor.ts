import { useRef, useEffect } from "react";
import type { GameRule } from "../../../types";
import { normalizeRules } from "../../../utils/normalizeRules";
import { groupByClass } from "../../../utils/cssUtils";

const MAX_LINES = 10;

export const useCSSEditor = (
  rules: GameRule[],
  onChange: (rules: GameRule[]) => void,
) => {
  const firstEmptyRef = useRef<HTMLDivElement | null>(null);

  const normalizedRules = normalizeRules(rules, MAX_LINES);
  const groupedRules = groupByClass(normalizedRules);

  const editableIndices = rules
    .map((rule, index) => (rule.editable ? index : null))
    .filter((index): index is number => index !== null);

  const firstEditableIndex = editableIndices[0] ?? null;
  const lineNumbers = Array.from({ length: MAX_LINES }, (_, i) => i + 1);

  useEffect(() => {
    if (firstEmptyRef.current) {
      firstEmptyRef.current.focus();
    }
  }, [normalizedRules, editableIndices]);

  const updateRule = (index: number, updatedRule: GameRule) => {
    const nextRules = [...rules];
    nextRules[index] = updatedRule;
    onChange(nextRules);
  };

  return {
    groupedRules,
    normalizedRules,
    firstEditableIndex,
    firstEmptyRef,
    lineNumbers,
    updateRule,
  };
};
