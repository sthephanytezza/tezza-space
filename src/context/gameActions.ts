export type GameAction =
  | { type: "SET_PHASE"; payload: number }
  | {
      type: "SET_PHASE_COMPLETED";
      payload: {
        phaseId: string;
        completed: boolean;
      };
    }
  | {
      type: "UPDATE_RULE_INPUT";
      payload: {
        phaseId: string;
        className: string;
        inputIndex: number;
        property: string;
        value: string;
      };
    };
