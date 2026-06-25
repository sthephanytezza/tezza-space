import type { Action, GameState, Phase } from "../context/GameContext";

export function goToNextPhaseAndUpdate(
  state: GameState,
  dispatch: React.Dispatch<Action>,
): Phase {
  const currentIndex = state.currentPhaseIndex;
  const nextIndex =
    currentIndex < state.phases.length - 1 ? currentIndex + 1 : 0;
  const nextPhase = state.phases[nextIndex];
  dispatch({ type: "SET_PHASE", payload: nextIndex });
  return nextPhase;
}

export function getCurrentPhase(state: GameState): Phase | undefined {
  return state.phases[state.currentPhaseIndex];
}
