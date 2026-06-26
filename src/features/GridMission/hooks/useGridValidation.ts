import { useEffect, useMemo, useRef } from "react";

import type { GameRule } from "../../../types";
import type { Module } from "../components/SpaceStation/SpaceStation";
import {
  buildContainerStyles,
  checkAllModulesMatched,
  createGridTemplateAreasStyles,
  getModulesToValidate,
  gridTemplateAreasSatisfied,
  parseRulesToClassStyles,
} from "../components/SpaceStation/utils";

interface UseGridValidationProps {
  rules: GameRule[];
  modules: Module[];
  iconClassName: string;
  onCompletionChange?: (completed: boolean) => void;
}

export const useGridValidation = ({
  rules,
  modules,
  iconClassName,
  onCompletionChange,
}: UseGridValidationProps) => {
  const playerRefs = useRef<Record<string, HTMLElement | null>>({});
  const solutionRefs = useRef<Record<string, HTMLElement | null>>({});
  const lastCompletedRef = useRef<boolean | null>(null);

  const playerStyles = useMemo(
    () => parseRulesToClassStyles(rules, "value"),
    [rules],
  );

  const solutionStyles = useMemo(
    () => parseRulesToClassStyles(rules, "expectedValue"),
    [rules],
  );

  const modulesToValidate = useMemo(
    () => getModulesToValidate(rules, modules),
    [modules, rules],
  );

  const gridTemplateAreasStyles = useMemo(
    () => createGridTemplateAreasStyles(rules, modules),
    [modules, rules],
  );

  const playerContainerStyles = useMemo(
    () => ({ ...gridTemplateAreasStyles, ...buildContainerStyles(playerStyles) }),
    [gridTemplateAreasStyles, playerStyles],
  );

  const solutionContainerStyles = useMemo(
    () => ({
      ...gridTemplateAreasStyles,
      ...buildContainerStyles(solutionStyles),
    }),
    [gridTemplateAreasStyles, solutionStyles],
  );

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      const hasModulesToValidate = modulesToValidate.length > 0;
      const hasAreasRule = rules.some((rule) =>
        rule.inputs.some(
          (input) => input.property.trim() === "grid-template-areas",
        ),
      );

     const modulesMatched = hasModulesToValidate
        ? checkAllModulesMatched(
            modulesToValidate,
            modules,
            rules,
            playerRefs,
            solutionRefs,
            iconClassName,
          )
        : true;

      const completed =
        (hasModulesToValidate || hasAreasRule) &&
        modulesMatched &&
        gridTemplateAreasSatisfied(rules);

      if (lastCompletedRef.current !== completed) {
        lastCompletedRef.current = completed;
        onCompletionChange?.(completed);
      }
    });

    return () => cancelAnimationFrame(frameId);
  }, [
    iconClassName,
    modulesToValidate,
    modules,
    rules,
    playerStyles,
    solutionStyles,
    onCompletionChange,
  ]);

  return {
    playerRefs,
    solutionRefs,
    playerStyles,
    solutionStyles,
    gridTemplateAreasStyles,
    playerContainerStyles,
    solutionContainerStyles,
  };
};
