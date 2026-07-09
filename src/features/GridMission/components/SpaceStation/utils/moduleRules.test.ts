import { ModuleTypes } from "../../../../../constants/moduleTypes";
import type { GameRule, Module } from "../../../../../types";
import {
  getModulesToValidate,
  getNamedGridAreaRules,
  isEditableModule,
  moduleHasSelfAlignmentRule,
  moduleMatchesAreaName,
  parseRulesToClassStyles,
  ruleMatchesModule,
} from "./moduleRules";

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
      gridRow: "1",
      gridColumn: "2",
    },
  },
];

const rules: GameRule[] = [
  {
    className: "lost-astronaut",
    editable: true,
    inputs: [
      {
        property: "grid-column-start",
        value: "2",
        expectedValue: "4",
      },
      {
        property: "align-self",
        value: "",
        expectedValue: "center",
      },
    ],
  },
  {
    className: "station",
    editable: true,
    inputs: [
      {
        property: "grid-area",
        value: "",
        expectedValue: "energy",
      },
      {
        property: "grid-area",
        value: "",
        expectedValue: "1-invalid",
      },
    ],
  },
];

describe("moduleRules", () => {
  it("should parse rules to class styles using the requested value key", () => {
    const inputRules = rules;

    const playerStyles = parseRulesToClassStyles(inputRules, "value");
    const solutionStyles = parseRulesToClassStyles(inputRules, "expectedValue");

    expect(playerStyles).toEqual({
      "lost-astronaut": {
        "grid-column-start": "2",
      },
      station: {},
    });
    expect(solutionStyles["lost-astronaut"]).toEqual({
      "grid-column-start": "4",
      "align-self": "center",
    });
  });

  it("should match rules and editable modules by module id", () => {
    const astronaut = modules[0]!;
    const energyModule = modules[1]!;

    const result = {
      ruleMatches: ruleMatchesModule("lost-astronaut", astronaut),
      ruleDoesNotMatch: ruleMatchesModule("lost-astronaut", energyModule),
      editable: isEditableModule(rules, astronaut),
      notEditable: isEditableModule(rules, energyModule),
    };

    expect(result).toEqual({
      ruleMatches: true,
      ruleDoesNotMatch: false,
      editable: true,
      notEditable: false,
    });
  });

  it("should return all modules when an editable container rule is present", () => {
    const containerRules: GameRule[] = [
      {
        className: "station",
        editable: true,
        inputs: [
          {
            property: "gap",
            value: "",
            expectedValue: "10px",
          },
        ],
      },
    ];

    const moduleIds = getModulesToValidate(containerRules, modules);

    expect(moduleIds).toEqual(["lost-astronaut", "energy-module"]);
  });

  it("should detect self-alignment rules for editable modules", () => {
    const astronaut = modules[0]!;

    const hasSelfAlignmentRule = moduleHasSelfAlignmentRule(astronaut, rules);

    expect(hasSelfAlignmentRule).toBe(true);
  });

  it("should match area names using accents and case-insensitive text", () => {
    const energyModule = modules[1]!;

    const matches = moduleMatchesAreaName(energyModule, "modulo de energia");

    expect(matches).toBe(true);
  });

  it("should extract only valid named grid-area rules", () => {
    const inputRules = rules;

    const namedRules = getNamedGridAreaRules(inputRules);

    expect(namedRules).toEqual([
      {
        className: "station",
        areaName: "energy",
      },
    ]);
  });
});
