import {
  countGridTracks,
  getGridLineRange,
  NUM_COLS,
  parseGridTemplateAreas,
  parseRulesToClassStyles,
} from ".";

describe("SpaceStation utils barrel", () => {
  it("should export the shared grid utility functions and constants", () => {
    const rules = [
      {
        className: "lost-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-column-start",
            value: "4",
            expectedValue: "4",
          },
        ],
      },
    ];

    const exportsResult = {
      columns: NUM_COLS,
      trackCount: countGridTracks("repeat(2, 1fr)", 5),
      range: getGridLineRange("2 / 4"),
      areas: parseGridTemplateAreas('"a b"')?.raw,
      styles: parseRulesToClassStyles(rules, "value"),
    };

    expect(exportsResult).toEqual({
      columns: 5,
      trackCount: 2,
      range: {
        startIndex: 1,
        endIndex: 3,
      },
      areas: '"a b"',
      styles: {
        "lost-astronaut": {
          "grid-column-start": "4",
        },
      },
    });
  });
});
