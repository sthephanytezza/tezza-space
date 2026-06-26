import type { Action, GameState, GridModule } from "../../../context/GameContext";
import { groupCssStyles } from "../../../utils/cssUtils";
import { getCurrentPhase, goToNextPhaseAndUpdate } from "../../../utils/gameUtils";
import type { Dispatch, ReactNode } from "react";
import type { Module } from "../components/SpaceStation/SpaceStation";
import type { ModuleType } from "../../../types";
import { ModuleTypes } from "../../../constants/moduleTypes";

import {
  Astronaut,
  SolarPanel,
  PowerCore,
  NuclearReactor,
  Slime,
  SafeZone,
  Hangar,
  EscapePod,
  BotZWorkshop,
  DamagedBot,
  EmergencyShield,
  CommandModule,
  UnstableEquipment,
  BlackHole,
  CentralPanel,
  TechnicianAstronaut,
  ControlSector,
  AlienCore,
  Tourists,
  CargoDrone,
  TransportRobot,
  EnergyCell,
  VentilationTube,
  ExplodedOxygenTank,
  Freighter,
  RepairRobot,
  MedicalKit,
  Wrench,
  Screwdriver,
  EnergyStructure,
} from "../../../assets";

const renderByType: Record<ModuleType, ReactNode> = {
  [ModuleTypes.ASTRONAUT]: <Astronaut />,
  [ModuleTypes.ASTRONAUT_TECHNICIAN]: <TechnicianAstronaut />,
  [ModuleTypes.SOLAR]: <SolarPanel />,
  [ModuleTypes.POWER_CORE]: <PowerCore />,
  [ModuleTypes.REACTOR_CORE]: <NuclearReactor />,
  [ModuleTypes.ALIEN_SLIME]: <Slime />,
  [ModuleTypes.SAFE_ZONE]: <SafeZone />,
  [ModuleTypes.HANGAR]: <Hangar />,
  [ModuleTypes.ESCAPE_POD]: <EscapePod />,
  [ModuleTypes.BOT_Z_WORKSHOP]: <BotZWorkshop />,
  [ModuleTypes.DAMAGED_BOT]: <DamagedBot />,
  [ModuleTypes.EMERGENCY_SHIELD]: <EmergencyShield />,
  [ModuleTypes.COMMAND_CORE]: <CommandModule />,
  [ModuleTypes.BLACK_HOLE_EQUIPMENT]: <UnstableEquipment />,
  [ModuleTypes.PORTABLE_BLACK_HOLE]: <BlackHole />,
  [ModuleTypes.CONTROL_SECTOR]: <ControlSector />,
  [ModuleTypes.CENTRAL_PANEL]: <CentralPanel />,
  [ModuleTypes.ALIEN_CORE]: <AlienCore />,
  [ModuleTypes.CIVILIAN_POD]: <Tourists />,
  [ModuleTypes.CARGO_DRONE]: <CargoDrone />,
  [ModuleTypes.ENERGY_CELL]: <EnergyCell />,
  [ModuleTypes.TRANSPORT_ROBOT]: <TransportRobot />,
  [ModuleTypes.VENTILATION_TUBE]: <VentilationTube />,
  [ModuleTypes.FREIGHTER]: <Freighter />,
  [ModuleTypes.OXYGEN_TANK]: <ExplodedOxygenTank />,
  [ModuleTypes.REPAIR_BOT]: <RepairRobot />,
  [ModuleTypes.MEDICAL_KIT]: <MedicalKit />,
  [ModuleTypes.WRENCH]: <Wrench />,
  [ModuleTypes.SCREWDRIVER]: <Screwdriver />,
  [ModuleTypes.ENERGY_STRUCTURE]: <EnergyStructure />
};

const toModule = (phaseModule: GridModule): Module => ({
  id: phaseModule.id,
  label: phaseModule.label,
  type: phaseModule.type,
  render: renderByType[phaseModule.type],
  initialPosition: phaseModule.initialPosition,
  alignSelf: phaseModule.alignSelf,
});

interface UseGridMissionProps {
  state: GameState;
  dispatch: Dispatch<Action>;
}

export const useGridMission = ({ state, dispatch }: UseGridMissionProps) => {
  const phase = getCurrentPhase(state);
  const rules = phase?.rules ?? [];

  const isComplete = Boolean(phase && state.completedPhaseIds.includes(phase.id));

  const isContainerAlignment = rules.some((rule) =>
    rule.inputs.some((input) =>
      ["justify-content", "align-content", "place-content"].includes(input.property)
    )
  );

  const modules = (phase?.modules ?? []).map(toModule);

  const currentIndex = state.currentPhaseIndex;
  const currentPhaseId = state.phases[currentIndex]?.id;

  const updateRuleInput = (
    className: string,
    inputIndex: number,
    property: string,
    value: string
  ) => {
    dispatch({
      type: "UPDATE_RULE_INPUT",
      payload: {
        phaseId: currentPhaseId ?? "",
        className,
        inputIndex,
        property,
        value,
      },
    });
  };

  const setPhaseCompleted = (completed: boolean) => {
    if (!currentPhaseId) return;

    dispatch({
      type: "SET_PHASE_COMPLETED",
      payload: {
        phaseId: currentPhaseId,
        completed,
      },
    });
  };

  const goToNextPhase = () => {
    goToNextPhaseAndUpdate(state, dispatch);
  };

  return {
    phaseName: phase?.name ?? "Fase não encontrada",
    phaseInstruction: phase?.instruction ?? "Sem instruções.",
    phaseNumber: currentIndex + 1,
    totalPhases: state.phases.length,
    currentPhase: currentPhaseId,
    rules,
    modules,
    isComplete,
    canAdvance: isComplete,
    updateRuleInput,
    setPhaseCompleted,
    goToNextPhase,
    isContainerAlignment,
    currentStyles: groupCssStyles(rules),
  };
};
