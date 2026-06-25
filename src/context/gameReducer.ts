import type { GameState } from "../types";
import type { GameAction } from "./gameActions";

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SET_PHASE":
      return {
        ...state,
        currentPhaseIndex: action.payload,
      };

    case "UPDATE_RULE_INPUT":
        return {
        ...state,
        phases: state.phases.map((phase) =>
          phase.id === action.payload.phaseId
            ? {
                ...phase,
                rules: phase.rules.map((rule) =>
                  rule.className !== action.payload.className
                    ? rule
                    : {
                        ...rule,
                        inputs: rule.inputs.map((input, index) =>
                          index === action.payload.inputIndex
                            ? {
                                ...input,
                                property: action.payload.property,
                                value: action.payload.value,
                              }
                            : input,
                        ),
                      },
                ),
              }
            : phase,
        ),
      };

    case "SET_PHASE_COMPLETED": {
      const alreadyCompleted = state.completedPhaseIds.includes(
        action.payload.phaseId,
      );



      if (alreadyCompleted === action.payload.completed) {
        return state;
      }

      const completedIds = new Set(state.completedPhaseIds);

      if (action.payload.completed) {
        completedIds.add(action.payload.phaseId);
      } else {
        completedIds.delete(action.payload.phaseId);
      }

      return {
        ...state,
        completedPhaseIds: Array.from(completedIds),
      };
    }

    default:
      return state;
  }
}
