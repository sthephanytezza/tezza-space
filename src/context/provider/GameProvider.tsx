import { useReducer, type ReactNode } from "react";
import { GameContext, gameReducer } from "../GameContext";
import { initialState } from "../../data/gameInitialState";

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
};
