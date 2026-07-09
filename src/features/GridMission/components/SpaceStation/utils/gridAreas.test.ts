import type { GameRule } from "../../../../../types";
import {
  buildAreasGridStyles,
  gridTemplateAreasSatisfied,
  parseGridTemplateAreas,
  scrambleAreas,
} from "./gridAreas";

describe("gridAreas", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should parse and normalize grid-template-areas values", () => {
    const value = '"astro   core" "safe   ."';

    const info = parseGridTemplateAreas(value);

    expect(info).toEqual({
      raw: '"astro core" "safe ."',
      rowCount: 2,
      colCount: 2,
      names: ["astro", "core", "safe"],
    });
  });

  it("should parse mixed quotes and keep unique named areas only once", () => {
    const value = "'astro astro' \"core .\"";

    const info = parseGridTemplateAreas(value);

    expect(info).toEqual({
      raw: '"astro astro" "core ."',
      rowCount: 2,
      colCount: 2,
      names: ["astro", "core"],
    });
  });

  it("should return null for invalid grid-template-areas values", () => {
    const invalidValues = ["", "astro core", '""'];

    const results = invalidValues.map(parseGridTemplateAreas);

    expect(results).toEqual([null, null, null]);
  });

  it("should return null for nullable grid-template-areas values", () => {
    const nullableValues = [null, undefined];

    const results = nullableValues.map((value) =>
      parseGridTemplateAreas(value as unknown as string),
    );

    expect(results).toEqual([null, null]);
  });

  it("should check equivalent normalized grid-template-areas values", () => {
    const rules: GameRule[] = [
      {
        className: "station",
        editable: true,
        inputs: [
          {
            property: "grid-template-areas",
            value: '"astro   core"',
            expectedValue: '"astro core"',
          },
        ],
      },
    ];

    const result = gridTemplateAreasSatisfied(rules);

    expect(result).toBe(true);
  });

  it("should ignore inputs that are not grid-template-areas", () => {
    const rules: GameRule[] = [
      {
        className: "station",
        editable: true,
        inputs: [
          {
            property: "grid-template-columns",
            value: "",
            expectedValue: "repeat(2, 1fr)",
          },
          {
            property: " gap ",
            value: "",
            expectedValue: "8px",
          },
        ],
      },
    ];

    const result = gridTemplateAreasSatisfied(rules);

    expect(result).toBe(true);
  });

  it("should reject incorrect or unparsable grid-template-areas answers", () => {
    const rules: GameRule[] = [
      {
        className: "station",
        editable: true,
        inputs: [
          {
            property: "grid-template-areas",
            value: '"core astro"',
            expectedValue: '"astro core"',
          },
        ],
      },
    ];

    const result = gridTemplateAreasSatisfied(rules);

    expect(result).toBe(false);
  });

  it("should reject grid-template-areas when either player or expected value cannot be parsed", () => {
    const rules: GameRule[] = [
      {
        className: "station",
        editable: true,
        inputs: [
          {
            property: "grid-template-areas",
            value: "astro core",
            expectedValue: '"astro core"',
          },
        ],
      },
      {
        className: "station",
        editable: true,
        inputs: [
          {
            property: "grid-template-areas",
            value: '"astro core"',
            expectedValue: "astro core",
          },
        ],
      },
    ];

    const results = rules.map((rule) => gridTemplateAreasSatisfied([rule]));

    expect(results).toEqual([false, false]);
  });

  it("should build grid styles from parsed areas", () => {
    const info = parseGridTemplateAreas('"astro core" "safe ."');

    const styles = info ? buildAreasGridStyles(info) : {};

    expect(styles).toEqual({
      gridTemplateAreas: '"astro core" "safe ."',
      gridTemplateColumns: "repeat(2, 1fr)",
      gridTemplateRows: "repeat(2, 1fr)",
    });
  });

  it("should return the same info when there are no named areas to scramble", () => {
    const info = {
      raw: '". ."',
      rowCount: 1,
      colCount: 2,
      names: [],
    };

    const scrambled = scrambleAreas(info);

    expect(scrambled).toBe(info);
  });

  it("should scramble named areas into a new grid while preserving the area names", () => {
    const info = {
      raw: '"astro core"',
      rowCount: 1,
      colCount: 2,
      names: ["astro", "core"],
    };
    jest.spyOn(Math, "random").mockReturnValue(0);

    const scrambled = scrambleAreas(info);

    expect(scrambled).not.toBe(info);
    expect(scrambled.raw).toBe('"core astro"');
    expect(scrambled.rowCount).toBe(1);
    expect(scrambled.colCount).toBe(2);
    expect(scrambled.names).toEqual(info.names);
  });

  it("should retry scrambling when the first generated layout matches the original raw value", () => {
    const info = {
      raw: '"astro core"',
      rowCount: 1,
      colCount: 2,
      names: ["astro", "core"],
    };
    const randomValues = [0, 0, 0.99, 0, 0, 0];
    const randomSpy = jest.spyOn(Math, "random").mockImplementation(() => {
      return randomValues.shift() ?? 0;
    });

    const scrambled = scrambleAreas(info);

    expect(scrambled.raw).toBe('"core astro"');
    expect(randomSpy).toHaveBeenCalledTimes(6);
  });
});
