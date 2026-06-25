import { useMemo } from "react";
import type { ReactNode } from "react";

import type {
  GameRule,
  Module as PhaseModule,
  ParsedCSS,
} from "../../../../types";

import styles from "./spaceStation.module.css";
import { useGridValidation } from "../../hooks/useGridValidation";
import type { CSSProperties } from "react";

import {
  alignmentBoardVars,
  buildAreasGridStyles,
  buildModuleClassList,
  buildModuleIconStyles,
  countGridTracks,
  createModuleLayoutGroups,
  gapToBoardVars,
  hidesGridCellShadow,
  isContainerProperty,
  NUM_COLS,
  NUM_ROWS,
  parseGridTemplateAreas,
  scrambleAreas,
} from "./utils";
import { ModuleTypes } from "../../../../constants/moduleTypes";

export interface Module extends PhaseModule {
  render?: ReactNode;
}

export interface SpaceStationGridProps {
  styles: ParsedCSS;
  rules: GameRule[];
  modules: Module[];
  columns?: string;
  rows?: string;
  gap?: string;
  showGridLines?: boolean;
  showHint?: boolean;
  title?: string;
  onCompletionChange?: (completed: boolean) => void;
}

const moduleClassNames = {
  stationModule: styles.stationModule,
  editableModule: styles.editableModule,
};

const modulesFillCell = [ModuleTypes.REACTOR_CORE, ModuleTypes.SOLAR, ModuleTypes.VENTILATION_TUBE, ModuleTypes.OXYGEN_TANK, ModuleTypes.FREIGHTER]

const shouldFillCell = (module: Module) =>
  modulesFillCell.includes(module.type);

const renderModuleIcon = (module: Module, classStyles: ParsedCSS) =>
  module.render ? (
    <div
      className={[
        styles.stationModuleIcon,
        shouldFillCell(module) ? styles.fullCellModuleIcon : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={buildModuleIconStyles(module, classStyles)}
    >
      {module.render}
    </div>
  ) : null;

const getSlotClassName = (overlaps: boolean) =>
  [styles.modulePlacement, overlaps ? styles.moduleSlot : ""]
    .filter(Boolean)
    .join(" ");

export const SpaceStationGrid = ({
  rules,
  modules,
  showHint = false,
  onCompletionChange,
}: SpaceStationGridProps) => {
  const {
    playerRefs,
    solutionRefs,
    playerStyles,
    solutionStyles,
    playerContainerStyles,
    solutionContainerStyles,
  } = useGridValidation({
    rules,
    modules,
    iconClassName: styles.stationModuleIcon,
    onCompletionChange,
  });
  const solutionGroups = createModuleLayoutGroups(modules, rules, solutionStyles);
  const playerGroups = createModuleLayoutGroups(modules, rules, playerStyles);
  const includeEditableClass = !rules.some((rule) =>
    rule.inputs.some((input) => isContainerProperty(input.property)),
  );

  const hideCellShadow = rules.some((rule) =>
    rule.inputs.some((input) => hidesGridCellShadow(input.property)),
  );

  const overlayCols = countGridTracks(
    playerContainerStyles.gridTemplateColumns,
    NUM_COLS,
  );
  const overlayRows = countGridTracks(
    playerContainerStyles.gridTemplateRows,
    NUM_ROWS,
  );

  const boardStyle = {
    ...gapToBoardVars(playerContainerStyles),
    ...alignmentBoardVars(solutionContainerStyles),
  } as CSSProperties;

  const playerContainerAlignItems = String(
    playerContainerStyles.alignItems ?? "",
  ).trim();

  const solutionAreas = useMemo(
    () =>
      parseGridTemplateAreas(
        String(solutionContainerStyles.gridTemplateAreas ?? ""),
      ),
    [solutionContainerStyles.gridTemplateAreas],
  );

  const playerAreas = useMemo(
    () =>
      parseGridTemplateAreas(
        String(playerContainerStyles.gridTemplateAreas ?? ""),
      ),
    [playerContainerStyles.gridTemplateAreas],
  );

  const scrambledAreas = useMemo(
    () => (solutionAreas ? scrambleAreas(solutionAreas) : null),
    [solutionAreas],
  );
  const displayAreas = playerAreas ?? scrambledAreas;

  return (
    <div
      id="board"
      className={styles.board}
      style={boardStyle}
      data-hint={showHint}
    >
      {!solutionAreas && (
        <div
          className={styles.overlay}
          style={playerContainerStyles}
          data-hide-cell-shadow={hideCellShadow}
          aria-hidden="true"
        >
          {Array.from({ length: overlayCols * overlayRows }).map((_, index) => {
            const row = Math.floor(index / overlayCols) + 1;
            const col = (index % overlayCols) + 1;

            return (
              <div
                key={`grid-cell-${row}-${col}`}
                className={styles.gridCell}
                role="presentation"
              />
            );
          })}
        </div>
      )}

      <div className={styles.gridContainer} role="grid">
        <div
          className={`${styles.gridLayer} ${styles.solutionLayer}`}
          style={solutionContainerStyles}
          aria-hidden="true"
        >
          {solutionGroups.map((group) => (
            <div
              key={`solution-slot-${group.key}`}
              className={getSlotClassName(group.overlaps)}
              style={group.placementStyles}
            >
              {group.modules.map(({ module }) => (
                <div
                  key={`solution-${module.id}`}
                  ref={(node) => {
                    solutionRefs.current[module.id] = node;
                  }}
                  className={buildModuleClassList(
                    module,
                    rules,
                    moduleClassNames,
                    styles.solutionModule,
                    includeEditableClass,
                  )}
                >
                  {renderModuleIcon(module, solutionStyles)}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div
          className={`${styles.gridLayer} ${styles.playerLayer}`}
          style={playerContainerStyles}
        >
          {playerGroups.map((group) => {
            const initialAlignSelf = playerContainerAlignItems
              ? undefined
              : group.modules[0]?.module.alignSelf;

            return (
            <div
              key={`player-slot-${group.key}`}
              className={getSlotClassName(group.overlaps)}
              style={
                initialAlignSelf
                  ? { ...group.placementStyles, alignSelf: initialAlignSelf }
                  : group.placementStyles
              }
            >
              {group.modules.map(({ module }) => (
                <div
                  key={`player-${module.id}`}
                  ref={(node) => {
                    playerRefs.current[module.id] = node;
                  }}
                  className={buildModuleClassList(
                    module,
                    rules,
                    moduleClassNames,
                    "",
                    includeEditableClass,
                  )}
                  role="gridcell"
                  aria-label={module.label}
                >
                  {renderModuleIcon(module, playerStyles)}
                </div>
              ))}
            </div>
            );
          })}
        </div>
      </div>

      {solutionAreas && (
        <div
          className={`${styles.areasLayer} ${styles.areasSolution}`}
          style={buildAreasGridStyles(solutionAreas)}
          aria-hidden="true"
        >
          {solutionAreas.names.map((name) => (
            <div
              key={`solution-area-${name}`}
              className={styles.areaBlock}
              data-area={name}
              style={{ gridArea: name }}
            />
          ))}
        </div>
      )}

      {displayAreas && (
        <div className={styles.areasLayer} style={buildAreasGridStyles(displayAreas)}>
          {displayAreas.names.map((name) => (
            <div
              key={`player-area-${name}`}
              className={styles.areaBlock}
              data-area={name}
              style={{ gridArea: name }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
