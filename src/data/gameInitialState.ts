import type { GameState } from "../types";
import { parentPhases } from "./parentNarrative";
import { childPhases } from "./childNarrative";

export const gamePhases = [...childPhases, ...parentPhases];

export const initialState: GameState = {
  id: "game-initial",
  currentPhaseIndex: 0,
  phases: parentPhases,
  completedPhaseIds: [],
};

export default initialState;
