import { ModuleTypes } from "../../../../../constants/moduleTypes";
import type { GameRule, Module, ParsedCSS } from "../../../../../types";
import { createModuleLayoutGroups } from "./moduleLayout";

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

describe("moduleLayout", () => {
  it("should create one group per module when placements do not overlap", () => {
    const rules: GameRule[] = [];
    const classStyles: ParsedCSS = {};

    const groups = createModuleLayoutGroups(modules, rules, classStyles);

    expect(groups).toHaveLength(2);
    expect(groups[0]?.overlaps).toBe(false);
    expect(groups[1]?.overlaps).toBe(false);
  });

  it("should group modules that overlap in the same grid area", () => {
    const overlappingModules: Module[] = [
      modules[0]!,
      {
        ...modules[1]!,
        initialPosition: {
          gridRow: "1",
          gridColumn: "1",
        },
      },
    ];
    const rules: GameRule[] = [];
    const classStyles: ParsedCSS = {};

    const groups = createModuleLayoutGroups(
      overlappingModules,
      rules,
      classStyles,
    );

    expect(groups).toHaveLength(1);
    expect(groups[0]?.overlaps).toBe(true);
    expect(groups[0]?.modules).toHaveLength(2);
    expect(groups[0]?.placementStyles).toEqual({
      gridRow: "1 / 2",
      gridColumn: "1 / 2",
    });
  });

  it("should resolve named grid-area placements against target modules", () => {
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
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        gridArea: "energy",
      },
    };

    const groups = createModuleLayoutGroups(modules, rules, classStyles);

    expect(groups[0]?.placementStyles).toEqual({
      gridRow: "2 / 3",
      gridColumn: "3 / 4",
    });
    expect(groups[0]?.modules[0]?.rect).toEqual({
      rows: {
        startIndex: 1,
        endIndex: 2,
      },
      cols: {
        startIndex: 2,
        endIndex: 3,
      },
    });
  });

  it("should resolve numeric grid-area placements", () => {
    const rules: GameRule[] = [];
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        gridArea: "2 / 3 / 4 / 5",
      },
    };

    const groups = createModuleLayoutGroups([modules[0]!], rules, classStyles);

    expect(groups[0]?.modules[0]?.rect).toEqual({
      rows: {
        startIndex: 1,
        endIndex: 3,
      },
      cols: {
        startIndex: 2,
        endIndex: 4,
      },
    });
  });

  it("should resolve grid row and column start properties without explicit ends", () => {
    const rules: GameRule[] = [];
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        gridRowStart: "3",
        gridColumnStart: "2",
      },
    };

    const groups = createModuleLayoutGroups([modules[0]!], rules, classStyles);

    expect(groups[0]?.modules[0]?.rect).toEqual({
      rows: {
        startIndex: 2,
        endIndex: 3,
      },
      cols: {
        startIndex: 1,
        endIndex: 2,
      },
    });
  });

  it("should resolve grid row and column end properties with explicit starts", () => {
    const rules: GameRule[] = [];
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        gridRowStart: "2",
        gridRowEnd: "4",
        gridColumnStart: "1",
        gridColumnEnd: "span 2",
      },
    };

    const groups = createModuleLayoutGroups([modules[0]!], rules, classStyles);

    expect(groups[0]?.modules[0]?.rect).toEqual({
      rows: {
        startIndex: 1,
        endIndex: 3,
      },
      cols: {
        startIndex: 0,
        endIndex: 2,
      },
    });
  });

  it("should resolve axis ends using the shorthand start when explicit starts are missing", () => {
    const rules: GameRule[] = [];
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        gridRowEnd: "4",
        gridColumnEnd: "3",
      },
    };

    const groups = createModuleLayoutGroups([modules[0]!], rules, classStyles);

    expect(groups[0]?.modules[0]?.rect).toEqual({
      rows: {
        startIndex: 0,
        endIndex: 3,
      },
      cols: {
        startIndex: 0,
        endIndex: 2,
      },
    });
  });

  it("should fall back to initial placement when a named grid area has no matching target", () => {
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
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        gridArea: "unknown-area",
      },
    };

    const groups = createModuleLayoutGroups([modules[0]!], rules, classStyles);

    expect(groups[0]?.modules[0]?.rect).toEqual({
      rows: {
        startIndex: 0,
        endIndex: 1,
      },
      cols: {
        startIndex: 0,
        endIndex: 1,
      },
    });
  });

  it("should fall back to axis placement when numeric grid-area is incomplete", () => {
    const rules: GameRule[] = [];
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        gridArea: "1 / 2 / 3",
      },
    };

    const groups = createModuleLayoutGroups([modules[0]!], rules, classStyles);

    expect(groups[0]?.modules[0]?.rect).toEqual({
      rows: {
        startIndex: 0,
        endIndex: 1,
      },
      cols: {
        startIndex: 0,
        endIndex: 1,
      },
    });
  });

  it("should create a fallback group when placement cannot be resolved", () => {
    const invalidModule: Module = {
      ...modules[0]!,
      initialPosition: {
        gridRow: "auto",
        gridColumn: "auto",
      },
    };
    const rules: GameRule[] = [];
    const classStyles: ParsedCSS = {};

    const groups = createModuleLayoutGroups(
      [invalidModule],
      rules,
      classStyles,
    );

    expect(groups).toHaveLength(1);
    expect(groups[0]?.key).toBe("cell:auto|auto");
    expect(groups[0]?.modules[0]?.rect).toBeNull();
    expect(groups[0]?.overlaps).toBe(false);
  });

  it("should use grid-area as fallback key when unresolved placement includes an area value", () => {
    const invalidModule: Module = {
      ...modules[0]!,
      initialPosition: {
        gridRow: "auto",
        gridColumn: "auto",
      },
    };
    const rules: GameRule[] = [];
    const classStyles: ParsedCSS = {
      "lost-astronaut": {
        gridArea: "unknown-area",
      },
    };

    const groups = createModuleLayoutGroups(
      [invalidModule],
      rules,
      classStyles,
    );

    expect(groups[0]?.key).toBe("area:unknown-area");
    expect(groups[0]?.modules[0]?.rect).toBeNull();
  });
});
