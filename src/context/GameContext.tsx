import React, { createContext, useContext } from "react";
import type { GamePhase, GameState, GridModule } from "../types";
import { initialState } from "../data/gameInitialState";
import type { GameAction } from "./gameActions";
import { gameReducer } from "./gameReducer";

export type Phase = GamePhase;
export type { GameState, GridModule };
export type Action = GameAction;

export const GameContext = createContext<{
  state: GameState;
  dispatch: React.Dispatch<Action>;
}>({
  state: initialState,
  dispatch: () => null,
});

export { gameReducer, initialState };

export const useGame = () => useContext(GameContext);
