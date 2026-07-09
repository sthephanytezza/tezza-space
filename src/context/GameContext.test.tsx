import { act, renderHook } from "@testing-library/react";

import { initialState } from "../data/gameInitialState";
import { GameContext, useGame } from "./GameContext";

describe("GameContext", () => {
  it("should expose the default game state when used without a provider", () => {
    const { result } = renderHook(() => useGame());

    const context = result.current;

    expect(context.state).toBe(initialState);
    expect(context.state.currentPhaseIndex).toBe(0);
    expect(context.state.phases[0]?.name).toMatch(/fase 01/i);
    expect(context.state.completedPhaseIds).toEqual([]);
  });

  it("should expose a no-op default dispatch when used without a provider", () => {
    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.dispatch({
        type: "SET_PHASE",
        payload: 1,
      });
    });

    expect(result.current.state.currentPhaseIndex).toBe(0);
  });

  it("should allow a custom provider value for isolated consumers", () => {
    const customState = {
      ...initialState,
      currentPhaseIndex: 1,
    };
    const customDispatch = jest.fn();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <GameContext.Provider
        value={{
          state: customState,
          dispatch: customDispatch,
        }}
      >
        {children}
      </GameContext.Provider>
    );

    const { result } = renderHook(() => useGame(), { wrapper });

    act(() => {
      result.current.dispatch({
        type: "SET_PHASE",
        payload: 2,
      });
    });

    expect(result.current.state.currentPhaseIndex).toBe(1);
    expect(customDispatch).toHaveBeenCalledWith({
      type: "SET_PHASE",
      payload: 2,
    });
  });
});
