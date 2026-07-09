import { act, renderHook } from "@testing-library/react";
import { useReducer } from "react";

import { gameReducer } from "../../../context/gameReducer";
import { initialState } from "../../../data/gameInitialState";
import type { GameState } from "../../../types";
import { useGridMission } from "./useGridMission";

const renderUseGridMission = (state: GameState = initialState) =>
  renderHook(() => {
    const [currentState, dispatch] = useReducer(gameReducer, state);

    return useGridMission({ state: currentState, dispatch });
  });

describe("useGridMission", () => {
  it("should expose the initial mission state", () => {
    const { result } = renderUseGridMission();

    const mission = result.current;

    expect(mission.phaseName).toMatch(/fase 01/i);
    expect(mission.phaseInstruction).toMatch(/mova o astronauta/i);
    expect(mission.phaseNumber).toBe(1);
    expect(mission.totalPhases).toBe(initialState.phases.length);
    expect(mission.currentPhase).toBe(initialState.phases[0]?.id);
    expect(mission.isComplete).toBe(false);
    expect(mission.canAdvance).toBe(false);
    expect(mission.rules).toHaveLength(1);
    expect(mission.modules).toHaveLength(2);
  });

  it("should update a rule input through its public action", () => {
    const { result } = renderUseGridMission();

    act(() => {
      result.current.updateRuleInput(
        "lost-astronaut",
        0,
        "grid-column-start",
        "4",
      );
    });

    expect(result.current.rules[0]?.inputs[0]?.value).toBe("4");
    expect(result.current.currentStyles).toEqual({
      "lost-astronaut": {
        "grid-column-start": "4",
      },
    });
  });

  it("should mark the current phase as completed and allow advancing", () => {
    const { result } = renderUseGridMission();

    act(() => {
      result.current.setPhaseCompleted(true);
    });

    expect(result.current.isComplete).toBe(true);
    expect(result.current.canAdvance).toBe(true);
  });

  it("should reset the completion state when the current phase is marked incomplete", () => {
    const completedState: GameState = {
      ...initialState,
      completedPhaseIds: [initialState.phases[0]?.id ?? ""],
    };
    const { result } = renderUseGridMission(completedState);

    act(() => {
      result.current.setPhaseCompleted(false);
    });

    expect(result.current.isComplete).toBe(false);
    expect(result.current.canAdvance).toBe(false);
  });

  it("should advance to the next phase after completion", () => {
    const completedState: GameState = {
      ...initialState,
      completedPhaseIds: [initialState.phases[0]?.id ?? ""],
    };
    const { result } = renderUseGridMission(completedState);

    act(() => {
      result.current.goToNextPhase();
    });

    expect(result.current.phaseNumber).toBe(2);
    expect(result.current.phaseName).toMatch(/fase 02/i);
    expect(result.current.canAdvance).toBe(false);
  });

  it("should wrap to the first phase when advancing from the last phase", () => {
    const lastPhaseIndex = initialState.phases.length - 1;
    const lastPhaseId = initialState.phases[lastPhaseIndex]?.id ?? "";
    const lastPhaseState: GameState = {
      ...initialState,
      currentPhaseIndex: lastPhaseIndex,
      completedPhaseIds: [lastPhaseId],
    };
    const { result } = renderUseGridMission(lastPhaseState);

    act(() => {
      result.current.goToNextPhase();
    });

    expect(result.current.phaseNumber).toBe(1);
    expect(result.current.phaseName).toMatch(/fase 01/i);
  });

  it("should expose fallback values when there is no current phase", () => {
    const emptyState: GameState = {
      ...initialState,
      currentPhaseIndex: 0,
      phases: [],
      completedPhaseIds: [],
    };
    const { result } = renderUseGridMission(emptyState);

    const mission = result.current;

    expect(mission.phaseName).toBe("Fase não encontrada");
    expect(mission.phaseInstruction).toBe("Sem instruções.");
    expect(mission.currentPhase).toBeUndefined();
    expect(mission.rules).toEqual([]);
    expect(mission.modules).toEqual([]);
    expect(mission.canAdvance).toBe(false);
  });
});
