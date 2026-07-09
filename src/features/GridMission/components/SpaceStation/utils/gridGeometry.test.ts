import {
  getGridLineRange,
  getUnionRect,
  rangesOverlap,
  rectToPlacementStyles,
  rectsOverlap,
  type GridRect,
} from "./gridGeometry";

describe("gridGeometry", () => {
  it("should parse single grid lines, explicit ranges, and span ranges", () => {
    const singleLine = "3";
    const explicitRange = "2 / 5";
    const spanRange = "1 / span 2";

    const ranges = {
      single: getGridLineRange(singleLine),
      explicit: getGridLineRange(explicitRange),
      span: getGridLineRange(spanRange),
    };

    expect(ranges).toEqual({
      single: {
        startIndex: 2,
        endIndex: 3,
      },
      explicit: {
        startIndex: 1,
        endIndex: 4,
      },
      span: {
        startIndex: 0,
        endIndex: 2,
      },
    });
  });

  it("should return null for invalid grid line starts", () => {
    const invalidPlacement = "span 2 / 4";

    const range = getGridLineRange(invalidPlacement);

    expect(range).toBeNull();
  });

  it("should detect overlapping ranges and rectangles", () => {
    const firstRect: GridRect = {
      rows: { startIndex: 0, endIndex: 2 },
      cols: { startIndex: 0, endIndex: 2 },
    };
    const secondRect: GridRect = {
      rows: { startIndex: 1, endIndex: 3 },
      cols: { startIndex: 1, endIndex: 3 },
    };
    const thirdRect: GridRect = {
      rows: { startIndex: 3, endIndex: 4 },
      cols: { startIndex: 3, endIndex: 4 },
    };

    const result = {
      rangesOverlap: rangesOverlap(firstRect.rows, secondRect.rows),
      rectsOverlap: rectsOverlap(firstRect, secondRect),
      rectsDoNotOverlap: rectsOverlap(firstRect, thirdRect),
    };

    expect(result).toEqual({
      rangesOverlap: true,
      rectsOverlap: true,
      rectsDoNotOverlap: false,
    });
  });

  it("should calculate a union rectangle and convert it to placement styles", () => {
    const rects = [
      {
        rect: {
          rows: { startIndex: 1, endIndex: 2 },
          cols: { startIndex: 2, endIndex: 3 },
        },
      },
      {
        rect: {
          rows: { startIndex: 0, endIndex: 4 },
          cols: { startIndex: 1, endIndex: 5 },
        },
      },
    ];

    const unionRect = getUnionRect(rects);
    const placementStyles = rectToPlacementStyles(unionRect);

    expect(unionRect).toEqual({
      rows: { startIndex: 0, endIndex: 4 },
      cols: { startIndex: 1, endIndex: 5 },
    });
    expect(placementStyles).toEqual({
      gridRow: "1 / 5",
      gridColumn: "2 / 6",
    });
  });
});
