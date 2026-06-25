import type { CSSProperties } from "react";
import type { GameRule, Module, ParsedCSS } from "../../../../../types";

import { NUM_COLS, NUM_ROWS } from "./constants";
import {
  formatCssToReactStyleKey,
  isContainerProperty,
  isSelfAlignmentProperty,
  isValidCssLength,
} from "./cssProperties";
import { getGridLineRange } from "./gridGeometry";
import { getNamedGridAreaRules, moduleMatchesAreaName, ruleMatchesModule } from "./moduleRules";

const ALIGNED_CELL = "calc(var(--board-base) / 8)";

/** Aplica, no objeto de estilo inline, as propriedades de um classStyle que satisfaçam o predicado. */
const applyClassStyles = (
  inlineStyle: Record<string, string>,
  classStyle: Record<string, string> | undefined,
  shouldApplyProperty: (property: string) => boolean
): void => {
  Object.entries(classStyle ?? {}).forEach(([property, value]) => {
    if (value.trim() && shouldApplyProperty(property)) {
      inlineStyle[formatCssToReactStyleKey(property)] = value;
    }
  });
};

/** Constrói os estilos inline de posicionamento (item) de um módulo. */
export const buildModulePlacementStyles = (
  module: Module,
  classStyles: ParsedCSS
): CSSProperties => {
  const inlineStyle: Record<string, string> = {
    gridRow: module.initialPosition.gridRow,
    gridColumn: module.initialPosition.gridColumn,
  };

  const isItemProperty = (prop: string): boolean =>
    !isSelfAlignmentProperty(prop) && !isContainerProperty(prop);

  applyClassStyles(inlineStyle, classStyles[module.type], isItemProperty);
  applyClassStyles(inlineStyle, classStyles[module.id], isItemProperty);

  return inlineStyle as CSSProperties;
};

/** Constrói os estilos inline do container do grid, a partir de todas as classes. */
export const buildContainerStyles = (classStyles: ParsedCSS): CSSProperties => {
  const inlineStyle: Record<string, string> = {};

  Object.values(classStyles).forEach((classStyle) => {
    applyClassStyles(inlineStyle, classStyle, isContainerProperty);
  });

  return inlineStyle as CSSProperties;
};

/** Constrói os estilos inline de auto-alinhamento (ícone) de um módulo. */
export const buildModuleIconStyles = (module: Module, classStyles: ParsedCSS): CSSProperties => {
  const inlineStyle: Record<string, string> = {};

  applyClassStyles(inlineStyle, classStyles[module.type], isSelfAlignmentProperty);
  applyClassStyles(inlineStyle, classStyles[module.id], isSelfAlignmentProperty);

  return inlineStyle as CSSProperties;
};

/** Monta o grid-template-areas resolvido a partir das regras e da posição-solução dos módulos. */
export const createGridTemplateAreasStyles = (
  rules: GameRule[],
  modules: Module[]
): CSSProperties => {
  const namedAreas = getNamedGridAreaRules(rules);
  if (namedAreas.length === 0) return {};

  const activeAreas = namedAreas
    .map(({ className, areaName }) => {
      const solutionModule = modules.find(
        (m) => !ruleMatchesModule(className, m) && moduleMatchesAreaName(m, areaName)
      );
      if (!solutionModule) return null;

      return {
        areaName,
        rows: getGridLineRange(solutionModule.initialPosition.gridRow),
        cols: getGridLineRange(solutionModule.initialPosition.gridColumn),
      };
    })
    .filter(Boolean);

  const gridRows = Array.from({ length: NUM_ROWS }, (_, r) => {
    const rowCells = Array.from({ length: NUM_COLS }, (_, c) => {
      const match = activeAreas.find(
        (area) =>
          area &&
          r >= area.rows!.startIndex &&
          r < area.rows!.endIndex &&
          c >= area.cols!.startIndex &&
          c < area.cols!.endIndex
      );
      return match ? match.areaName : ".";
    });

    return `"${rowCells.join(" ")}"`;
  });

  return { gridTemplateAreas: gridRows.join(" ") };
};

/** Deriva as CSS custom properties de gap do tabuleiro a partir dos estilos do container. */
export const gapToBoardVars = (containerStyles: CSSProperties): Record<string, string> => {
  const vars: Record<string, string> = {};

  const gap = String(containerStyles.gap ?? "").trim();
  if (gap) {
    const [rowValue, columnValue = rowValue] = gap.split(/\s+/);
    if (isValidCssLength(rowValue)) vars["--board-row-gap"] = rowValue;
    if (isValidCssLength(columnValue)) vars["--board-col-gap"] = columnValue;
  }

  const rowGap = String(containerStyles.rowGap ?? "").trim();
  if (isValidCssLength(rowGap)) vars["--board-row-gap"] = rowGap;

  const columnGap = String(containerStyles.columnGap ?? "").trim();
  if (isValidCssLength(columnGap)) vars["--board-col-gap"] = columnGap;

  return vars;
};

/** Deriva as CSS custom properties de tamanho de célula quando há alinhamento de conteúdo. */
export const alignmentBoardVars = (solutionStyles: CSSProperties): Record<string, string> => {
  const vars: Record<string, string> = {};

  const hasPlaceContent = Boolean(String(solutionStyles.placeContent ?? "").trim());
  const hasJustifyContent =
    Boolean(String(solutionStyles.justifyContent ?? "").trim()) || hasPlaceContent;
  const hasAlignContent =
    Boolean(String(solutionStyles.alignContent ?? "").trim()) || hasPlaceContent;

  if (hasJustifyContent) vars["--cell-col-size"] = ALIGNED_CELL;
  if (hasAlignContent) vars["--cell-row-size"] = ALIGNED_CELL;

  return vars;
};
