import type { CSSProperties, MutableRefObject } from "react";
import type { GameRule, Module, ParsedCSS } from "../../../../types";

export const NUM_COLS = 5;
export const NUM_ROWS = 5;
export const TOTAL_CELLS = NUM_COLS * NUM_ROWS;

export const countGridTracks = (value: unknown, fallback: number): number => {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return fallback;

  const expanded = trimmed.replace(
    /repeat\(\s*(\d+)\s*,\s*([^)]*)\)/gi,
    (_match, count: string, tracks: string) => {
      const trackCount = tracks.trim().split(/\s+/).filter(Boolean).length;
      return Array(Number(count) * trackCount)
        .fill("x")
        .join(" ");
    }
  );

  const tokens = expanded.split(/\s+/).filter(Boolean);
  return tokens.length || fallback;
};

export const formatCssToReactStyleKey = (property: string) =>
  property.replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());

export const parseRulesToClassStyles = (
  gameRules: GameRule[],
  sourceValueKey: "value" | "expectedValue"
): ParsedCSS =>
  gameRules.reduce<ParsedCSS>((stylesByClass, rule) => {
    if (!rule.className) return stylesByClass;

    const classStyle: Record<string, string> = {};
    rule.inputs.forEach((input) => {
      const property = input.property.trim();
      const value = input[sourceValueKey].trim();
      if (property && value) classStyle[property] = value;
    });

    stylesByClass[rule.className] = classStyle;
    return stylesByClass;
  }, {});

export const ruleMatchesModule = (ruleClassName: string, module: Module) =>
  ruleClassName === module.id;

export const getModulesToValidate = (rules: GameRule[], modules: Module[]) =>
  modules
    .filter((module) =>
      rules.some((rule) => rule.editable && ruleMatchesModule(rule.className, module))
    )
    .map((module) => module.id);

export const isEditableModule = (rules: GameRule[], module: Module) =>
  rules.some((rule) => rule.editable && ruleMatchesModule(rule.className, module));

const selfAlignmentProperties = new Set(["align-self", "justify-self", "place-self"]);

export const isSelfAlignmentProperty = (property: string) =>
  selfAlignmentProperties.has(property.trim());

const containerProperties = new Set([
  "display",
  "grid-template-columns",
  "grid-template-rows",
  "grid-template-areas",
  "grid-template",
  "grid-auto-flow",
  "grid-auto-columns",
  "grid-auto-rows",
  "gap",
  "row-gap",
  "column-gap",
  "justify-content",
  "align-content",
  "place-content",
  "justify-items",
  "align-items",
  "place-items",
]);

export const isContainerProperty = (property: string) => containerProperties.has(property.trim());

const gapProperties = new Set(["gap", "row-gap", "column-gap"]);

export const isGapProperty = (property: string) => gapProperties.has(property.trim());

const shadowlessCellProperties = new Set([
  "gap",
  "row-gap",
  "column-gap",
  "justify-content",
]);

export const hidesGridCellShadow = (property: string) =>
  shadowlessCellProperties.has(property.trim());

const moduleHasSelfAlignmentRule = (module: Module, rules: GameRule[]) =>
  rules.some(
    (rule) =>
      rule.editable &&
      ruleMatchesModule(rule.className, module) &&
      rule.inputs.some((input) => isSelfAlignmentProperty(input.property))
  );

export const isNamedGridAreaValue = (value: string) => /^-?[_a-zA-Z][\w-]*$/.test(value.trim());

const normalizeSearchText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const moduleMatchesAreaName = (module: Module, areaName: string) => {
  const normalizedAreaName = normalizeSearchText(areaName);
  const moduleSearchText = normalizeSearchText(`${module.id} ${module.label} ${module.type}`);

  return moduleSearchText.includes(normalizedAreaName);
};

export const getNamedGridAreaRules = (rules: GameRule[]) =>
  rules.flatMap((rule) =>
    rule.inputs
      .filter(
        (input) =>
          input.property.trim() === "grid-area" && isNamedGridAreaValue(input.expectedValue)
      )
      .map((input) => ({
        className: rule.className,
        areaName: input.expectedValue.trim(),
      }))
  );

export const getGridLineRange = (placement: string) => {
  const [startValue, endValue] = placement.split("/").map((val) => val.trim());
  const start = parseInt(startValue, 10);

  if (isNaN(start)) return null;

  const spanMatch = endValue?.match(/^span\s+(\d+)$/);
  if (spanMatch) {
    const span = parseInt(spanMatch[1], 10);

    return {
      startIndex: start - 1,
      endIndex: start - 1 + span,
    };
  }

  const end = parseInt(endValue, 10);

  return {
    startIndex: start - 1,
    endIndex: isNaN(end) ? start : end - 1,
  };
};

const getNamedAreaPlacements = (rules: GameRule[], modules: Module[]) =>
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

interface GridRect {
  rows: NonNullable<ReturnType<typeof getGridLineRange>>;
  cols: NonNullable<ReturnType<typeof getGridLineRange>>;
}

const getGridAreaRect = (
  gridArea: string,
  namedAreas: ReturnType<typeof getNamedAreaPlacements>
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

const getAxisRange = (placementStyles: CSSProperties, axis: "Row" | "Column") => {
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

const getPlacementRect = (
  placementStyles: CSSProperties,
  namedAreas: ReturnType<typeof getNamedAreaPlacements>
): GridRect | null => {
  const gridArea = String(placementStyles.gridArea ?? "").trim();
  const gridAreaRect = getGridAreaRect(gridArea, namedAreas);
  if (gridAreaRect) return gridAreaRect;

  const rows = getAxisRange(placementStyles, "Row");
  const cols = getAxisRange(placementStyles, "Column");

  return rows && cols ? { rows, cols } : null;
};

const rangesOverlap = (
  first: NonNullable<ReturnType<typeof getGridLineRange>>,
  second: NonNullable<ReturnType<typeof getGridLineRange>>
) => first.startIndex < second.endIndex && second.startIndex < first.endIndex;

const rectsOverlap = (first: GridRect, second: GridRect) =>
  rangesOverlap(first.rows, second.rows) && rangesOverlap(first.cols, second.cols);

const getUnionRect = (items: Array<{ rect: GridRect | null }>): GridRect => {
  const rects = items.map((item) => item.rect).filter(Boolean) as GridRect[];

  return rects.reduce<GridRect>(
    (union, rect) => ({
      rows: {
        startIndex: Math.min(union.rows.startIndex, rect.rows.startIndex),
        endIndex: Math.max(union.rows.endIndex, rect.rows.endIndex),
      },
      cols: {
        startIndex: Math.min(union.cols.startIndex, rect.cols.startIndex),
        endIndex: Math.max(union.cols.endIndex, rect.cols.endIndex),
      },
    }),
    rects[0]
  );
};

const rectToPlacementStyles = (rect: GridRect): CSSProperties => ({
  gridRow: `${rect.rows.startIndex + 1} / ${rect.rows.endIndex + 1}`,
  gridColumn: `${rect.cols.startIndex + 1} / ${rect.cols.endIndex + 1}`,
});

const getFallbackPlacementKey = (placementStyles: CSSProperties) => {
  const gridArea = String(placementStyles.gridArea ?? "").trim();
  if (gridArea) return `area:${gridArea}`;

  return `cell:${placementStyles.gridRow ?? ""}|${placementStyles.gridColumn ?? ""}`;
};

export interface ModuleLayoutItem {
  module: Module;
  placementStyles: CSSProperties;
  rect: GridRect | null;
}

export interface ModuleLayoutGroup {
  key: string;
  placementStyles: CSSProperties;
  modules: ModuleLayoutItem[];
  overlaps: boolean;
}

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

const applyClassStyles = (
  inlineStyle: Record<string, string>,
  classStyle: Record<string, string> | undefined,
  shouldApplyProperty: (property: string) => boolean
) => {
  Object.entries(classStyle ?? {}).forEach(([property, value]) => {
    if (value.trim() && shouldApplyProperty(property)) {
      inlineStyle[formatCssToReactStyleKey(property)] = value;
    }
  });
};

export const buildModulePlacementStyles = (
  module: Module,
  classStyles: ParsedCSS
): CSSProperties => {
  const inlineStyle: Record<string, string> = {
    gridRow: module.initialPosition.gridRow,
    gridColumn: module.initialPosition.gridColumn,
  };

  const isItemProperty = (prop: string) =>
    !isSelfAlignmentProperty(prop) && !isContainerProperty(prop);

  applyClassStyles(inlineStyle, classStyles[module.type], isItemProperty);
  applyClassStyles(inlineStyle, classStyles[module.id], isItemProperty);

  return inlineStyle as CSSProperties;
};

export const buildContainerStyles = (classStyles: ParsedCSS): CSSProperties => {
  const inlineStyle: Record<string, string> = {};

  Object.values(classStyles).forEach((classStyle) => {
    applyClassStyles(inlineStyle, classStyle, isContainerProperty);
  });

  return inlineStyle as CSSProperties;
};

const CSS_LENGTH =
  /^-?(\d+\.?\d*|\.\d+)(px|rem|em|ex|ch|vw|vh|vmin|vmax|vi|vb|cm|mm|in|pt|pc|q|%|cqw|cqh|cqi|cqb|cqmin|cqmax)$/i;

export const isValidCssLength = (value: string): boolean => {
  const trimmed = value.trim();
  return trimmed === "0" || CSS_LENGTH.test(trimmed);
};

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

const ALIGNED_CELL = "calc(var(--board-base) / 8)";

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

export interface GridAreasInfo {
  raw: string;
  rowCount: number;
  colCount: number;
  names: string[];
}

export const parseGridTemplateAreas = (value: string): GridAreasInfo | null => {
  const matches = String(value ?? "").match(/(['"])(.*?)\1/g);
  if (!matches || matches.length === 0) return null;

  const rows = matches.map((row) => row.slice(1, -1).trim().split(/\s+/).filter(Boolean));
  if (rows.some((row) => row.length === 0)) return null;

  const names: string[] = [];
  rows.flat().forEach((token) => {
    if (token !== "." && !names.includes(token)) names.push(token);
  });

  return {
    raw: rows.map((row) => `"${row.join(" ")}"`).join(" "),
    rowCount: rows.length,
    colCount: Math.max(...rows.map((row) => row.length)),
    names,
  };
};

export const gridTemplateAreasSatisfied = (rules: GameRule[]): boolean =>
  rules.every((rule) =>
    rule.inputs.every((input) => {
      if (input.property.trim() !== "grid-template-areas") return true;
      const player = parseGridTemplateAreas(input.value);
      const expected = parseGridTemplateAreas(input.expectedValue);
      return Boolean(player && expected && player.raw === expected.raw);
    })
  );

export const buildAreasGridStyles = (info: GridAreasInfo): CSSProperties => ({
  gridTemplateAreas: info.raw,
  gridTemplateColumns: `repeat(${info.colCount}, 1fr)`,
  gridTemplateRows: `repeat(${info.rowCount}, 1fr)`,
});

const matrixToRaw = (matrix: string[][]): string =>
  matrix.map((row) => `"${row.join(" ")}"`).join(" ");

const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const randomInt = (min: number, max: number) =>
  min + Math.floor(Math.random() * (max - min + 1));

export const scrambleAreas = (info: GridAreasInfo): GridAreasInfo => {
  const { names } = info;
  if (names.length === 0) return info;

  const build = () => {
    const colCount = randomInt(2, 4);
    const minRows = Math.ceil(names.length / colCount);
    const rowCount = minRows + randomInt(0, 1);
    const total = rowCount * colCount;
    const cells = shuffle([
      ...names,
      ...(Array(total - names.length).fill(".") as string[]),
    ]);
    const matrix = Array.from({ length: rowCount }, (_, row) =>
      cells.slice(row * colCount, (row + 1) * colCount),
    );
    return { raw: matrixToRaw(matrix), rowCount, colCount };
  };

  let result = build();
  for (let attempt = 0; attempt < 5 && result.raw === info.raw; attempt += 1) {
    result = build();
  }

  return {
    ...info,
    raw: result.raw,
    rowCount: result.rowCount,
    colCount: result.colCount,
  };
};

export const buildModuleIconStyles = (module: Module, classStyles: ParsedCSS): CSSProperties => {
  const inlineStyle: Record<string, string> = {};

  applyClassStyles(inlineStyle, classStyles[module.type], isSelfAlignmentProperty);
  applyClassStyles(inlineStyle, classStyles[module.id], isSelfAlignmentProperty);

  return inlineStyle as CSSProperties;
};

export const buildModuleClassList = (
  module: Module,
  rules: GameRule[],
  classNames: {
    stationModule: string;
    editableModule: string;
  },
  extraClassName = "",
  includeEditableClass = true
) =>
  [
    classNames.stationModule,
    includeEditableClass && isEditableModule(rules, module) ? classNames.editableModule : "",
    extraClassName,
    module.id,
  ]
    .filter(Boolean)
    .join(" ");

export const getRoundedElementBounds = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();

  return {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
};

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
