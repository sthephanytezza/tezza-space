import { renderHook, waitFor } from "@testing-library/react";

import { ModuleTypes } from "../../../constants/moduleTypes";
import type { GameRule } from "../../../types";
import type { Module } from "../components/SpaceStation/SpaceStation";
import { useGridValidation } from "./useGridValidation";

const requestAnimationFrameMock = (callback: FrameRequestCallback) => {
  return window.setTimeout(() => callback(performance.now()), 0);
};

const cancelAnimationFrameMock = (handle: number) => {
  window.clearTimeout(handle);
};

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
];

describe("useGridValidation", () => {
  beforeEach(() => {
    jest
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation(requestAnimationFrameMock);
    jest
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation(cancelAnimationFrameMock);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should expose player and solution styles derived from rule values", () => {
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
            property: "gap",
            value: "8px",
            expectedValue: "12px",
          },
        ],
      },
    ];

    const { result } = renderHook(() =>
      useGridValidation({
        rules,
        modules,
        iconClassName: "station-module-icon",
      }),
    );

    const validation = result.current;

    expect(validation.playerStyles).toEqual({
      "lost-astronaut": {
        "grid-column-start": "2",
        gap: "8px",
      },
    });
    expect(validation.solutionStyles).toEqual({
      "lost-astronaut": {
        "grid-column-start": "4",
        gap: "12px",
      },
    });
    expect(validation.playerContainerStyles).toEqual({ gap: "8px" });
    expect(validation.solutionContainerStyles).toEqual({ gap: "12px" });
  });

  it("should notify completion when grid template areas match the expected value", async () => {
    const handleCompletionChange = jest.fn();
    const rules: GameRule[] = [
      {
        className: "station",
        editable: true,
        inputs: [
          {
            property: "grid-template-areas",
            value: '"astro core"',
            expectedValue: '"astro core"',
          },
        ],
      },
    ];

    renderHook(() =>
      useGridValidation({
        rules,
        modules: [],
        iconClassName: "station-module-icon",
        onCompletionChange: handleCompletionChange,
      }),
    );

    await waitFor(() => {
      expect(handleCompletionChange).toHaveBeenCalled();
    });

    expect(handleCompletionChange).toHaveBeenCalledWith(true);
  });

  it("should notify an incomplete state when grid template areas are incorrect", async () => {
    const handleCompletionChange = jest.fn();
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

    renderHook(() =>
      useGridValidation({
        rules,
        modules: [],
        iconClassName: "station-module-icon",
        onCompletionChange: handleCompletionChange,
      }),
    );

    await waitFor(() => {
      expect(handleCompletionChange).toHaveBeenCalled();
    });

    expect(handleCompletionChange).toHaveBeenCalledWith(false);
  });

  it("should keep validation incomplete when there are no rules to validate", async () => {
    const handleCompletionChange = jest.fn();

    renderHook(() =>
      useGridValidation({
        rules: [],
        modules,
        iconClassName: "station-module-icon",
        onCompletionChange: handleCompletionChange,
      }),
    );

    await waitFor(() => {
      expect(handleCompletionChange).toHaveBeenCalled();
    });

    expect(handleCompletionChange).toHaveBeenCalledWith(false);
  });
});
