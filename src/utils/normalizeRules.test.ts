import type { GameRule } from "../types";
import { normalizeRules } from "./normalizeRules";

const rule: GameRule = {
  className: "lost-astronaut",
  editable: true,
  inputs: [
    {
      property: "grid-column-start",
      value: "",
      expectedValue: "4",
    },
  ],
};

describe("normalizeRules", () => {
  it("should pad rules until the requested max lines", () => {
    const rules = [rule];

    const normalizedRules = normalizeRules(rules, 3);

    expect(normalizedRules).toHaveLength(3);
    expect(normalizedRules[0]).toBe(rule);
    expect(normalizedRules[1]).toEqual({
      className: "",
      editable: false,
      inputs: [],
    });
  });

  it("should truncate rules when there are more items than max lines", () => {
    const rules = [
      rule,
      { ...rule, className: "reactor-astronaut" },
      { ...rule, className: "escape-hangar" },
    ];

    const normalizedRules = normalizeRules(rules, 2);

    expect(normalizedRules).toEqual([rules[0], rules[1]]);
  });

  it("should return only padded empty rules for an empty list", () => {
    const rules: GameRule[] = [];

    const normalizedRules = normalizeRules(rules, 2);

    expect(normalizedRules).toEqual([
      {
        className: "",
        editable: false,
        inputs: [],
      },
      {
        className: "",
        editable: false,
        inputs: [],
      },
    ]);
  });
});
