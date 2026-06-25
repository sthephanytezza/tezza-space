export type ModuleType = (typeof ModuleTypes)[keyof typeof ModuleTypes];

export interface Module {
  id: string;
  label: string;
  type: ModuleType;
  initialPosition: {
    gridRow: string;
    gridColumn: string;
  };
  alignSelf?: "start" | "center" | "end";
}

export interface RuleInput {
  property: string;
  value: string;
  expectedValue: string;
}

export interface Rule {
  className: string;
  editable: boolean;
  inputs: RuleInput[];
}

export interface Phase {
  id: string;
  name: string;
  instruction: string;
  modules: Module[];
  rules: Rule[];
}

export interface GameState {
  id: string;
  currentPhaseIndex: number;
  phases: Phase[];
  completedPhaseIds: string[];
}

export type RuleField = "property" | "value";

export type ParsedCSS = Record<string, Record<string, string>>;

export type GridModule = Module;
export type InputProp = RuleInput;
export type GameRule = Rule;
export type GamePhase = Phase;
