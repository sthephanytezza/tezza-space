import type { Action, GameState } from "../context/GameContext";
import { initialState } from "../data/gameInitialState";
import { getCurrentPhase, goToNextPhaseAndUpdate } from "./gameUtils";

describe("gameUtils", () => {
  it("should return the current phase from the state index", () => {
    const state = {
      ...initialState,
      currentPhaseIndex: 1,
    };

    const currentPhase = getCurrentPhase(state);

    expect(currentPhase).toBe(initialState.phases[1]);
  });

  it("should return undefined when the current phase index is invalid", () => {
    const state = {
      ...initialState,
      currentPhaseIndex: 999,
    };

    const currentPhase = getCurrentPhase(state);

    expect(currentPhase).toBeUndefined();
  });

  it("should dispatch the next phase and return it", () => {
    const dispatch = jest.fn<void, [Action]>();
    const state: GameState = {
      ...initialState,
      currentPhaseIndex: 0,
    };

    const nextPhase = goToNextPhaseAndUpdate(state, dispatch);

    expect(nextPhase).toBe(initialState.phases[1]);
    expect(dispatch).toHaveBeenCalledWith({
      type: "SET_PHASE",
      payload: 1,
    });
  });

  it("should wrap to the first phase when advancing from the last phase", () => {
    const dispatch = jest.fn<void, [Action]>();
    const state: GameState = {
      ...initialState,
      currentPhaseIndex: initialState.phases.length - 1,
    };

    const nextPhase = goToNextPhaseAndUpdate(state, dispatch);

    expect(nextPhase).toBe(initialState.phases[0]);
    expect(dispatch).toHaveBeenCalledWith({
      type: "SET_PHASE",
      payload: 0,
    });
  });
});
