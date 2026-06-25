import type { GameRule, Module } from "../../../../../types";
import { isEditableModule } from "./moduleRules";

/**
 * Monta a lista de classes CSS aplicada a um módulo renderizado.
 */
export const buildModuleClassList = (
  module: Module,
  rules: GameRule[],
  classNames: {
    stationModule: string;
    editableModule: string;
  },
  extraClassName = "",
  includeEditableClass = true
): string =>
  [
    classNames.stationModule,
    includeEditableClass && isEditableModule(rules, module) ? classNames.editableModule : "",
    extraClassName,
    module.id,
  ]
    .filter(Boolean)
    .join(" ");
