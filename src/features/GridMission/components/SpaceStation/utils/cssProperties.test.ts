import {
  countGridTracks,
  formatCssToReactStyleKey,
  hidesGridCellShadow,
  isContainerProperty,
  isGapProperty,
  isNamedGridAreaValue,
  isSelfAlignmentProperty,
  isValidCssLength,
} from "./cssProperties";

describe("cssProperties", () => {
  it("should convert kebab-case CSS properties to React style keys", () => {
    const property = "grid-column-start";

    const styleKey = formatCssToReactStyleKey(property);

    expect(styleKey).toBe("gridColumnStart");
  });

  it("should identify container, gap, self-alignment, and shadowless properties", () => {
    const containerProperty = " grid-template-columns ";
    const gapProperty = "column-gap";
    const selfAlignmentProperty = "align-self";
    const shadowlessProperty = "justify-content";

    const result = {
      isContainer: isContainerProperty(containerProperty),
      isGap: isGapProperty(gapProperty),
      isSelfAlignment: isSelfAlignmentProperty(selfAlignmentProperty),
      hidesShadow: hidesGridCellShadow(shadowlessProperty),
    };

    expect(result).toEqual({
      isContainer: true,
      isGap: true,
      isSelfAlignment: true,
      hidesShadow: true,
    });
  });

  it("should reject unknown CSS property categories", () => {
    const property = "color";

    const result = {
      isContainer: isContainerProperty(property),
      isGap: isGapProperty(property),
      isSelfAlignment: isSelfAlignmentProperty(property),
      hidesShadow: hidesGridCellShadow(property),
    };

    expect(result).toEqual({
      isContainer: false,
      isGap: false,
      isSelfAlignment: false,
      hidesShadow: false,
    });
  });

  it("should validate named grid area values", () => {
    const validArea = "safe-zone_1";
    const invalidArea = "1-safe-zone";

    const result = {
      valid: isNamedGridAreaValue(validArea),
      invalid: isNamedGridAreaValue(invalidArea),
    };

    expect(result).toEqual({
      valid: true,
      invalid: false,
    });
  });

  it("should validate CSS length values and reject unitless non-zero values", () => {
    const validValues = ["0", "10px", "1.5rem", ".5fr"];
    const invalidValues = ["10", "auto", ""];

    const validResults = validValues.map(isValidCssLength);
    const invalidResults = invalidValues.map(isValidCssLength);

    expect(validResults).toEqual([true, true, true, false]);
    expect(invalidResults).toEqual([false, false, false]);
  });

  it("should count grid tracks including repeat syntax and fallback cases", () => {
    const explicitTracks = "1fr 2fr minmax(0,1fr)";
    const repeatedTracks = "repeat(3, 1fr 2fr)";
    const emptyTracks = "";

    const counts = {
      explicit: countGridTracks(explicitTracks, 5),
      repeated: countGridTracks(repeatedTracks, 5),
      fallback: countGridTracks(emptyTracks, 5),
    };

    expect(counts).toEqual({
      explicit: 3,
      repeated: 6,
      fallback: 5,
    });
  });
});
