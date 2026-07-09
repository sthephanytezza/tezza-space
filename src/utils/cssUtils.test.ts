import type { GameRule } from "../types";
import { groupByClass, groupCssStyles, parseCssLine } from "./cssUtils";

const rules: GameRule[] = [
  {
    className: "lost-astronaut",
    editable: true,
    inputs: [
      {
        property: "grid-column-start",
        value: "4",
        expectedValue: "4",
      },
      {
        property: "grid-row-start",
        value: "",
        expectedValue: "2",
      },
    ],
  },
  {
    className: "",
    editable: false,
    inputs: [],
  },
  {
    className: "lost-astronaut",
    editable: true,
    inputs: [
      {
        property: "align-self",
        value: "center",
        expectedValue: "center",
      },
    ],
  },
];

describe("cssUtils", () => {
  it("should parse a valid CSS line into a game rule", () => {
    const cssLine = ".lost-astronaut grid-column-start: 4;";

    const rule = parseCssLine(cssLine);

    expect(rule).toEqual({
      className: ".lost-astronaut",
      editable: true,
      inputs: [
        {
          property: "grid-column-start",
          value: "4",
          expectedValue: "",
        },
      ],
    });
  });

  it("should preserve values containing additional colons", () => {
    const cssLine = '.station grid-template-areas: "a:a b";';

    const rule = parseCssLine(cssLine);

    expect(rule.inputs[0]?.value).toBe('"a:a b"');
  });

  it("should return empty fields when parsing an empty line", () => {
    const cssLine = "   ";

    const rule = parseCssLine(cssLine);

    expect(rule.className).toBe("");
    expect(rule.inputs[0]?.property).toBe("");
    expect(rule.inputs[0]?.value).toBe("");
  });

  it("should group filled CSS values by class name", () => {
    const inputRules = rules;

    const styles = groupCssStyles(inputRules);

    expect(styles).toEqual({
      "lost-astronaut": {
        "align-self": "center",
      },
    });
  });

  it("should skip empty class names and empty input values when grouping styles", () => {
    const inputRules = [
      {
        className: "lost-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-column-start",
            value: "  ",
            expectedValue: "4",
          },
          {
            property: "  ",
            value: "4",
            expectedValue: "4",
          },
        ],
      },
    ] satisfies GameRule[];

    const styles = groupCssStyles(inputRules);

    expect(styles).toEqual({
      "lost-astronaut": {},
    });
  });

  it("should group rules by class name while preserving original indexes", () => {
    const inputRules = rules;

    const groupedRules = groupByClass(inputRules);

    expect(groupedRules["lost-astronaut"]).toHaveLength(2);
    expect(groupedRules["lost-astronaut"]?.[0]?.originalIndex).toBe(0);
    expect(groupedRules["lost-astronaut"]?.[1]?.originalIndex).toBe(2);
    expect(groupedRules[""]).toBeUndefined();
  });
});
