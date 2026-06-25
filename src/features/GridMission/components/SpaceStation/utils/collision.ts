import type { MutableRefObject } from "react";
import type { GameRule, Module } from "../../../../../types";
import { moduleHasSelfAlignmentRule } from "./moduleRules";

/**
 * Validação visual: compara as posições renderizadas dos módulos do jogador e da solução.
 */

/** Bounding box arredondada (em px inteiros) de um elemento. */
export interface ElementBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Retorna a bounding box arredondada de um elemento do DOM. */
export const getRoundedElementBounds = (element: HTMLElement): ElementBounds => {
  const rect = element.getBoundingClientRect();

  return {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
};

/** Indica se dois elementos ocupam exatamente a mesma posição/tamanho na tela. */
export const checkVisualCollisionMatch = (
  playerElement: HTMLElement,
  solutionElement: HTMLElement
): boolean => {
  const playerBounds = getRoundedElementBounds(playerElement);
  const solutionBounds = getRoundedElementBounds(solutionElement);

  return (
    playerBounds.x === solutionBounds.x &&
    playerBounds.y === solutionBounds.y &&
    playerBounds.width === solutionBounds.width &&
    playerBounds.height === solutionBounds.height
  );
};

/** Verifica se todos os módulos a validar batem visualmente com a solução. */
export const checkAllModulesMatched = (
  modulesToValidate: string[],
  modules: Module[],
  rules: GameRule[],
  playerRefs: MutableRefObject<Record<string, HTMLElement | null>>,
  solutionRefs: MutableRefObject<Record<string, HTMLElement | null>>,
  iconClassName: string
): boolean => {
  if (modulesToValidate.length === 0) return false;

  return modulesToValidate.every((moduleId) => {
    const playerModule = playerRefs.current[moduleId];
    const solutionModule = solutionRefs.current[moduleId];
    if (!playerModule || !solutionModule) return false;

    const module = modules.find((item) => item.id === moduleId);
    const useIcon = Boolean(module && moduleHasSelfAlignmentRule(module, rules));
    const selector = `.${iconClassName}`;

    const player = useIcon ? playerModule.querySelector<HTMLElement>(selector) : playerModule;
    const solution = useIcon ? solutionModule.querySelector<HTMLElement>(selector) : solutionModule;

    return Boolean(player && solution && checkVisualCollisionMatch(player, solution));
  });
};
