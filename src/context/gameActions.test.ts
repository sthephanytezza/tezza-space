import type { GameAction } from "./gameActions";

describe("GameAction", () => {
  it("should type all reducer action contracts", () => {
    const setPhaseAction = {
      type: "SET_PHASE",
      payload: 1,
    } satisfies GameAction;
    const setPhaseCompletedAction = {
      type: "SET_PHASE_COMPLETED",
      payload: {
        phaseId: "phase-1",
        completed: true,
      },
    } satisfies GameAction;
    const updateRuleInputAction = {
      type: "UPDATE_RULE_INPUT",
      payload: {
        phaseId: "phase-1",
        className: "lost-astronaut",
        inputIndex: 0,
        property: "grid-column-start",
        value: "4",
      },
    } satisfies GameAction;

    const actionTypes = [
      setPhaseAction.type,
      setPhaseCompletedAction.type,
      updateRuleInputAction.type,
    ];

    expect(actionTypes).toEqual([
      "SET_PHASE",
      "SET_PHASE_COMPLETED",
      "UPDATE_RULE_INPUT",
    ]);
  });
});
