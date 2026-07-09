import { ModuleTypes } from "../../../../../constants/moduleTypes";
import type { GameRule, Module } from "../../../../../types";
import { buildModuleClassList } from "./moduleClassList";

const gridModule: Module = {
  id: "lost-astronaut",
  label: "Astronauta Perdido",
  type: ModuleTypes.ASTRONAUT,
  initialPosition: {
    gridRow: "1",
    gridColumn: "1",
  },
};

const rules: GameRule[] = [
  {
    className: "lost-astronaut",
    editable: true,
    inputs: [
      {
        property: "grid-column-start",
        value: "",
        expectedValue: "4",
      },
    ],
  },
];

describe("moduleClassList", () => {
  it("should include base, editable, extra, and module id classes", () => {
    const classNames = {
      stationModule: "stationModule",
      editableModule: "editableModule",
    };

    const classList = buildModuleClassList(
      gridModule,
      rules,
      classNames,
      "solution",
    );

    expect(classList).toBe(
      "stationModule editableModule solution lost-astronaut",
    );
  });

  it("should omit the editable class when editable classes are disabled", () => {
    const classNames = {
      stationModule: "stationModule",
      editableModule: "editableModule",
    };

    const classList = buildModuleClassList(
      gridModule,
      rules,
      classNames,
      "",
      false,
    );

    expect(classList).toBe("stationModule lost-astronaut");
  });

  it("should omit the editable class for readonly matching rules", () => {
    const readonlyRules = [
      {
        ...rules[0]!,
        editable: false,
      },
    ];
    const classNames = {
      stationModule: "stationModule",
      editableModule: "editableModule",
    };

    const classList = buildModuleClassList(
      gridModule,
      readonlyRules,
      classNames,
    );

    expect(classList).toBe("stationModule lost-astronaut");
  });
});
