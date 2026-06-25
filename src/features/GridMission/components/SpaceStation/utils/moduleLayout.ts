import type { CSSProperties } from "react";
import type { GameRule, Module, ParsedCSS } from "../../../../../types";

import { isNamedGridAreaValue } from "./cssProperties";
import {
  getGridLineRange,
  getUnionRect,
  rectToPlacementStyles,
  rectsOverlap,
  type GridLineRange,
  type GridRect,
} from "./gridGeometry";
import { getNamedGridAreaRules, moduleMatchesAreaName, ruleMatchesModule } from "./moduleRules";
import { buildModulePlacementStyles } from "./styles";

/**
 * Resolução do retângulo de cada módulo no grid e agrupamento por sobreposição.
 */

/** Posicionamento de uma área nomeada resolvida contra um módulo-solução. */
interface NamedAreaPlacement {
  areaName: string;
  gridRow: string;
  gridColumn: string;
  rows: GridLineRange | null;
  cols: GridLineRange | null;
}

/** Resolve, para cada área nomeada, o módulo-solução correspondente e seu intervalo de grid. */
const getNamedAreaPlacements = (
  rules: GameRule[],
  modules: Module[]
): Array<NamedAreaPlacement | null> =>
  getNamedGridAreaRules(rules)
    .map(({ className, areaName }) => {
      const targetModule = modules.find(
        (module) => !ruleMatchesModule(className, module) && moduleMatchesAreaName(module, areaName)
      );

      if (!targetModule) return null;

      return {
        areaName,
        gridRow: targetModule.initialPosition.gridRow,
        gridColumn: targetModule.initialPosition.gridColumn,
        rows: getGridLineRange(targetModule.initialPosition.gridRow),
        cols: getGridLineRange(targetModule.initialPosition.gridColumn),
      };
    })
    .filter(Boolean);

/** Resolve o retângulo de uma propriedade grid-area (nomeada ou em linhas). */
const getGridAreaRect = (
  gridArea: string,
  namedAreas: Array<NamedAreaPlacement | null>
): GridRect | null => {
  const trimmedGridArea = gridArea.trim();
  if (!trimmedGridArea) return null;

  if (isNamedGridAreaValue(trimmedGridArea)) {
    const matchingArea = namedAreas.find((area) => area && area.areaName === trimmedGridArea);

    return matchingArea?.rows && matchingArea.cols
      ? { rows: matchingArea.rows, cols: matchingArea.cols }
      : null;
  }

  const [rowStart, colStart, rowEnd, colEnd] = trimmedGridArea
    .split("/")
    .map((value) => value.trim());

  if (!rowStart || !colStart || !rowEnd || !colEnd) return null;

  const rows = getGridLineRange(`${rowStart} / ${rowEnd}`);
  const cols = getGridLineRange(`${colStart} / ${colEnd}`);

  return rows && cols ? { rows, cols } : null;
};

/** Resolve o intervalo de um eixo (Row/Column) a partir do shorthand ou de start/end. */
const getAxisRange = (
  placementStyles: CSSProperties,
  axis: "Row" | "Column"
): GridLineRange | null => {
  const shorthand = String(placementStyles[`grid${axis}`] ?? "").trim();
  const start = String(placementStyles[`grid${axis}Start`] ?? "").trim();
  const end = String(placementStyles[`grid${axis}End`] ?? "").trim();

  if (start || end) {
    const shorthandRange = getGridLineRange(shorthand);
    const axisStart = start || (shorthandRange ? String(shorthandRange.startIndex + 1) : "");

    if (!axisStart) return null;

    return getGridLineRange(end ? `${axisStart} / ${end}` : axisStart);
  }

  return getGridLineRange(shorthand);
};

/** Resolve o retângulo completo de um conjunto de estilos de posicionamento. */
const getPlacementRect = (
  placementStyles: CSSProperties,
  namedAreas: Array<NamedAreaPlacement | null>
): GridRect | null => {
  const gridArea = String(placementStyles.gridArea ?? "").trim();
  const gridAreaRect = getGridAreaRect(gridArea, namedAreas);
  if (gridAreaRect) return gridAreaRect;

  const rows = getAxisRange(placementStyles, "Row");
  const cols = getAxisRange(placementStyles, "Column");

  return rows && cols ? { rows, cols } : null;
};

/** Gera uma chave estável para módulos sem retângulo resolvido. */
const getFallbackPlacementKey = (placementStyles: CSSProperties): string => {
  const gridArea = String(placementStyles.gridArea ?? "").trim();
  if (gridArea) return `area:${gridArea}`;

  return `cell:${placementStyles.gridRow ?? ""}|${placementStyles.gridColumn ?? ""}`;
};

/** Um módulo com seus estilos de posicionamento e retângulo resolvido. */
export interface ModuleLayoutItem {
  module: Module;
  placementStyles: CSSProperties;
  rect: GridRect | null;
}

/** Grupo de módulos que ocupam a mesma região (sobrepostos) do grid. */
export interface ModuleLayoutGroup {
  key: string;
  placementStyles: CSSProperties;
  modules: ModuleLayoutItem[];
  overlaps: boolean;
}

/** Agrupa os módulos por sobreposição de retângulo, combinando os estilos de cada grupo. */
export const createModuleLayoutGroups = (
  modules: Module[],
  rules: GameRule[],
  classStyles: ParsedCSS
): ModuleLayoutGroup[] => {
  const namedAreas = getNamedAreaPlacements(rules, modules);
  const items = modules.map((module) => {
    const placementStyles = buildModulePlacementStyles(module, classStyles);

    return {
      module,
      placementStyles,
      rect: getPlacementRect(placementStyles, namedAreas),
    };
  });
  const groups: ModuleLayoutGroup[] = [];

  items.forEach((item) => {
    if (!item.rect) {
      groups.push({
        key: getFallbackPlacementKey(item.placementStyles),
        placementStyles: item.placementStyles,
        modules: [item],
        overlaps: false,
      });
      return;
    }

    const overlappingGroup = groups.find((group) =>
      group.modules.some(
        (groupItem) => groupItem.rect && item.rect && rectsOverlap(groupItem.rect, item.rect)
      )
    );

    if (!overlappingGroup) {
      groups.push({
        key: getFallbackPlacementKey(item.placementStyles),
        placementStyles: item.placementStyles,
        modules: [item],
        overlaps: false,
      });
      return;
    }

    overlappingGroup.modules.push(item);
    overlappingGroup.overlaps = true;
    overlappingGroup.placementStyles = rectToPlacementStyles(
      getUnionRect(overlappingGroup.modules)
    );
    overlappingGroup.key = `overlap:${overlappingGroup.modules
      .map(({ module }) => module.id)
      .join("|")}`;
  });

  return groups.map((group) => {
    if (!group.overlaps) return group;

    return {
      ...group,
      placementStyles: rectToPlacementStyles(getUnionRect(group.modules)),
    };
  });
};
