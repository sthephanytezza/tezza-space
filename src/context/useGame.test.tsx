import { act, renderHook } from "@testing-library/react";

import { initialState } from "../data/gameInitialState";
import { GameContext } from "./GameContext";
import { useGame } from "./useGame";

describe("useGame", () => {
  it("should expose the default context value when no custom provider is used", () => {
    const { result } = renderHook(() => useGame());

    const context = result.current;

    expect(context.state).toBe(initialState);
    expect(context.state.currentPhaseIndex).toBe(0);
    expect(context.state.phases[0]?.name).toMatch(/fase 01/i);
  });

  it("should expose values from the nearest GameContext provider", () => {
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
