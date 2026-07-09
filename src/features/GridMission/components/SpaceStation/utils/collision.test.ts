import type { MutableRefObject } from "react";

import { ModuleTypes } from "../../../../../constants/moduleTypes";
import type { GameRule, Module } from "../../../../../types";
import {
  checkAllModulesMatched,
  checkVisualCollisionMatch,
  getRoundedElementBounds,
} from "./collision";

const createElementWithBounds = (bounds: DOMRectInit) => {
  const element = document.createElement("div");

  element.getBoundingClientRect = jest.fn(() => DOMRect.fromRect(bounds));

  return element;
};

const gridModule: Module = {
  id: "lost-astronaut",
  label: "Astronauta Perdido",
  type: ModuleTypes.ASTRONAUT,
  initialPosition: {
    gridRow: "1",
    gridColumn: "1",
  },
};

const matchingRules: GameRule[] = [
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

describe("collision", () => {
  it("should round element bounds from getBoundingClientRect", () => {
    const element = createElementWithBounds({
      x: 1.4,
      y: 2.6,
      width: 10.5,
      height: 20.2,
    });

    const bounds = getRoundedElementBounds(element);

    expect(bounds).toEqual({
      x: 1,
      y: 3,
      width: 11,
      height: 20,
    });
  });

  it("should match elements with the same visual bounds", () => {
    const player = createElementWithBounds({
      x: 1,
      y: 2,
      width: 10,
      height: 20,
    });
    const solution = createElementWithBounds({
      x: 1,
      y: 2,
      width: 10,
      height: 20,
    });

    const matches = checkVisualCollisionMatch(player, solution);

    expect(matches).toBe(true);
  });

  it("should reject elements with different visual bounds", () => {
    const player = createElementWithBounds({
      x: 1,
      y: 2,
      width: 10,
      height: 20,
    });
    const solution = createElementWithBounds({
      x: 2,
      y: 2,
      width: 10,
      height: 20,
    });

    const matches = checkVisualCollisionMatch(player, solution);

    expect(matches).toBe(false);
  });

  it("should validate all requested modules against solution refs", () => {
    const player = createElementWithBounds({
      x: 1,
      y: 2,
      width: 10,
      height: 20,
    });
    const solution = createElementWithBounds({
      x: 1,
      y: 2,
      width: 10,
      height: 20,
    });
    const playerRefs = {
      current: {
        "lost-astronaut": player,
      },
    } satisfies MutableRefObject<Record<string, HTMLElement | null>>;
    const solutionRefs = {
      current: {
        "lost-astronaut": solution,
      },
    } satisfies MutableRefObject<Record<string, HTMLElement | null>>;

    const matches = checkAllModulesMatched(
      ["lost-astronaut"],
      [gridModule],
      matchingRules,
      playerRefs,
      solutionRefs,
      "station-module-icon",
    );

    expect(matches).toBe(true);
  });

  it("should return false when there are no modules to validate or refs are missing", () => {
    const playerRefs = {
      current: {},
    } satisfies MutableRefObject<Record<string, HTMLElement | null>>;
    const solutionRefs = {
      current: {},
    } satisfies MutableRefObject<Record<string, HTMLElement | null>>;

    const noModulesResult = checkAllModulesMatched(
      [],
      [gridModule],
      matchingRules,
      playerRefs,
      solutionRefs,
      "station-module-icon",
    );
    const missingRefsResult = checkAllModulesMatched(
      ["lost-astronaut"],
      [gridModule],
      matchingRules,
      playerRefs,
      solutionRefs,
      "station-module-icon",
    );

    expect(noModulesResult).toBe(false);
    expect(missingRefsResult).toBe(false);
  });
});
