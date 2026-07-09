import { ModuleTypes } from "../../../../../constants/moduleTypes";
import type { GameRule, Module, ParsedCSS } from "../../../../../types";
import {
  alignmentBoardVars,
  buildContainerStyles,
  buildModuleIconStyles,
  buildModulePlacementStyles,
  createGridTemplateAreasStyles,
  gapToBoardVars,
} from "./styles";

const modules: Module[] = [
  {
    id: "lost-astronaut",
    label: "Astronauta Perdido",
    type: ModuleTypes.ASTRONAUT,
    initialPosition: {
      gridRow: "1",
      gridColumn: "1",
    },
  },
  {
    id: "energy-module",
    label: "Módulo de Energia",
    type: ModuleTypes.POWER_CORE,
    initialPosition: {
      gridRow: "2",
      gridColumn: "3",
    },
  },
];

describe("styles utils", () => {
  it("should build module placement styles from initial position and item rules", () => {
    const module = modules[0]!;
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        "grid-column-start": "4",
        "align-self": "center",
        gap: "10px",
      },
    };

    const styles = buildModulePlacementStyles(module, classStyles);

    expect(styles).toEqual({
      gridRow: "1",
      gridColumn: "1",
      gridColumnStart: "4",
    });
  });

  it("should build container styles from container rules only", () => {
    const classStyles: ParsedCSS = {
      station: {
        display: "grid",
        gap: "12px",
        "grid-column-start": "2",
      },
    };

    const styles = buildContainerStyles(classStyles);

    expect(styles).toEqual({
      display: "grid",
      gap: "12px",
    });
  });

  it("should build icon styles from self-alignment rules only", () => {
    const module = modules[0]!;
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        "align-self": "center",
        "justify-self": "end",
        gap: "12px",
      },
    };

    const styles = buildModuleIconStyles(module, classStyles);

    expect(styles).toEqual({
      alignSelf: "center",
      justifySelf: "end",
    });
  });

  it("should create grid-template-areas styles from named area rules", () => {
    const rules: GameRule[] = [
      {
        className: "lost-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-area",
            value: "",
            expectedValue: "energy",
          },
        ],
      },
    ];

    const styles = createGridTemplateAreasStyles(rules, modules);

    expect(styles).toEqual({
      gridTemplateAreas:
        '". . . . ." ". . energy . ." ". . . . ." ". . . . ." ". . . . ."',
    });
  });

  it("should return empty grid-template-areas styles when there are no named area rules", () => {
    const rules: GameRule[] = [];

    const styles = createGridTemplateAreasStyles(rules, modules);

    expect(styles).toEqual({});
  });

  it("should build an empty grid-template-areas map when the named target module is missing", () => {
    const rules: GameRule[] = [
      {
        className: "lost-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-area",
            value: "",
            expectedValue: "unknown-area",
          },
        ],
      },
    ];

    const styles = createGridTemplateAreasStyles(rules, modules);

    expect(styles).toEqual({
      gridTemplateAreas:
        '". . . . ." ". . . . ." ". . . . ." ". . . . ." ". . . . ."',
    });
  });

  it("should derive board gap variables from valid gap styles", () => {
    const containerStyles = {
      gap: "8px 12px",
      rowGap: "1rem",
      columnGap: "invalid",
    };

    const vars = gapToBoardVars(containerStyles);

    expect(vars).toEqual({
      "--board-row-gap": "1rem",
      "--board-col-gap": "12px",
    });
  });

  it("should derive the same row and column variables from a single valid gap value", () => {
    const containerStyles = {
      gap: "8px",
    };

    const vars = gapToBoardVars(containerStyles);

    expect(vars).toEqual({
      "--board-row-gap": "8px",
      "--board-col-gap": "8px",
    });
  });

  it("should ignore empty and invalid gap styles", () => {
    const containerStyles = {
      gap: "",
      rowGap: "auto",
      columnGap: "invalid",
    };

    const vars = gapToBoardVars(containerStyles);

    expect(vars).toEqual({});
  });

  it("should derive only the valid column variable when row gap from shorthand is invalid", () => {
    const containerStyles = {
      gap: "auto 12px",
    };

    const vars = gapToBoardVars(containerStyles);

    expect(vars).toEqual({
      "--board-col-gap": "12px",
    });
  });

  it("should derive standalone row and column gap variables when shorthand gap is absent", () => {
    const containerStyles = {
      rowGap: "6px",
      columnGap: "14px",
    };

    const vars = gapToBoardVars(containerStyles);

    expect(vars).toEqual({
      "--board-row-gap": "6px",
      "--board-col-gap": "14px",
    });
  });

  it("should derive aligned cell variables from content alignment styles", () => {
    const solutionStyles = {
      placeContent: "center",
    };

    const vars = alignmentBoardVars(solutionStyles);

    expect(vars).toEqual({
      "--cell-col-size": "calc(var(--board-base) / 8)",
      "--cell-row-size": "calc(var(--board-base) / 8)",
    });
  });

  it("should derive only column cell variables from justify-content", () => {
    const solutionStyles = {
      justifyContent: "center",
    };

    const vars = alignmentBoardVars(solutionStyles);

    expect(vars).toEqual({
      "--cell-col-size": "calc(var(--board-base) / 8)",
    });
  });

  it("should derive only row cell variables from align-content", () => {
    const solutionStyles = {
      alignContent: "center",
    };

    const vars = alignmentBoardVars(solutionStyles);

    expect(vars).toEqual({
      "--cell-row-size": "calc(var(--board-base) / 8)",
    });
  });

  it("should return no alignment variables when content alignment is empty", () => {
    const solutionStyles = {};

    const vars = alignmentBoardVars(solutionStyles);

    expect(vars).toEqual({});
  });
});
