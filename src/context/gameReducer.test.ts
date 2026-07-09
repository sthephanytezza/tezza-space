import { initialState } from "../data/gameInitialState";
import type { GameAction } from "./gameActions";
import { gameReducer } from "./gameReducer";

describe("gameReducer", () => {
  it("should update the current phase index", () => {
    const action: GameAction = {
      type: "SET_PHASE",
      payload: 1,
    };

    const nextState = gameReducer(initialState, action);

    expect(nextState.currentPhaseIndex).toBe(1);
    expect(nextState.phases).toBe(initialState.phases);
  });

  it("should update a rule input for the selected phase and class", () => {
    const phase = initialState.phases[0];
    const rule = phase?.rules[0];
    const input = rule?.inputs[0];
    const action: GameAction = {
      type: "UPDATE_RULE_INPUT",
      payload: {
        phaseId: phase?.id ?? "",
        className: rule?.className ?? "",
        inputIndex: 0,
        property: input?.property ?? "",
        value: input?.expectedValue ?? "",
      },
    };

    const nextState = gameReducer(initialState, action);

    expect(nextState.phases[0]?.rules[0]?.inputs[0]?.value).toBe(
      input?.expectedValue,
    );
    expect(nextState.phases[1]).toBe(initialState.phases[1]);
  });

  it("should not change unrelated rules when updating a rule input", () => {
    const phase = initialState.phases[0];
    const unrelatedRule = phase?.rules[0];
    const action: GameAction = {
      type: "UPDATE_RULE_INPUT",
      payload: {
        phaseId: phase?.id ?? "",
        className: "unknown-class",
        inputIndex: 0,
        property: "grid-column-start",
        value: "4",
      },
    };

    const nextState = gameReducer(initialState, action);

    expect(nextState.phases[0]?.rules[0]).toEqual(unrelatedRule);
  });

  it("should add the phase id when marking a phase as completed", () => {
    const phaseId = initialState.phases[0]?.id ?? "";
    const action: GameAction = {
      type: "SET_PHASE_COMPLETED",
      payload: {
        phaseId,
        completed: true,
      },
    };

    const nextState = gameReducer(initialState, action);

    expect(nextState.completedPhaseIds).toEqual([phaseId]);
  });

  it("should remove the phase id when marking a phase as incomplete", () => {
    const phaseId = initialState.phases[0]?.id ?? "";
    const completedState = {
      ...initialState,
      completedPhaseIds: [phaseId],
    };
    const action: GameAction = {
      type: "SET_PHASE_COMPLETED",
      payload: {
        phaseId,
        completed: false,
      },
    };

    const nextState = gameReducer(completedState, action);

    expect(nextState.completedPhaseIds).toEqual([]);
  });

  it("should return the same state when the completion value does not change", () => {
    const phaseId = initialState.phases[0]?.id ?? "";
    const completedState = {
      ...initialState,
      completedPhaseIds: [phaseId],
    };
    const action: GameAction = {
      type: "SET_PHASE_COMPLETED",
      payload: {
        phaseId,
        completed: true,
      },
    };

    const nextState = gameReducer(completedState, action);

    expect(nextState).toBe(completedState);
  });

  it("should return the same state for unsupported actions", () => {
    const action = {
      type: "UNSUPPORTED_ACTION",
    } as unknown as GameAction;

    const nextState = gameReducer(initialState, action);

    expect(nextState).toBe(initialState);
  });
});
