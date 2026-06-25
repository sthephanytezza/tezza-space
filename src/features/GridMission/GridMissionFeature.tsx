import { useState } from "react";

import { Button } from "../../components/Button";
import { useGame } from "../../context/GameContext";

import { CssEditor } from "./components/CssEditor/CssEditor";
import DetectedRules from "./components/DetectedRules/DetectedRules";
import { MissionInstructions } from "./components/MissionInstructions/MissionInstructions";
import { PlaygroundHeader } from "./components/PlaygroundHeader/PlaygroundHeader";
import { SpaceStationGrid } from "./components/SpaceStation/SpaceStation";
import styles from "./gridMissionFeature.module.css";
import { useGridMission } from "./hooks/useGridMission";

export const GridMissionFeature = () => {
  const { state, dispatch } = useGame();

  const {
    phaseName,
    phaseNumber,
    totalPhases,
    phaseInstruction,
    currentPhase,
    rules,
    modules,
    currentStyles,
    isContainerAlignment,
    isComplete,
    canAdvance,
    updateRuleInput,
    setPhaseCompleted,
    goToNextPhase,
  } = useGridMission({ state, dispatch });

  const [showHint, setShowHint] = useState(false);
  const [hintPhase, setHintPhase] = useState(currentPhase);

  if (hintPhase !== currentPhase) {
    setHintPhase(currentPhase);
    setShowHint(false);
  }

  const gridConfig = isContainerAlignment
    ? {
        columns: "repeat(3, minmax(0, min(120px, 22vmin)))",
        rows: "repeat(3, minmax(0, min(120px, 22vmin)))",
        gap: "min(16px, 3vmin)",
      }
    : {
        columns: "repeat(5, 1fr)",
        rows: "repeat(5, 1fr)",
        gap: "min(12px, 2.5vmin)",
      };

  return (
    <div className={styles.playgroundContainer}>
      <PlaygroundHeader
        phaseName={phaseName}
        phaseNumber={phaseNumber}
        totalPhases={totalPhases}
        isComplete={isComplete}
      />

      <div className={styles.playgroundBody}>
        <aside className={styles.editorContainer}>
          <MissionInstructions description={phaseInstruction} />

          <CssEditor
            currentPhase={currentPhase}
            rules={rules}
            onChange={updateRuleInput}
          />

          <DetectedRules
            rules={rules}
            showHint={showHint}
            onToggleHint={() => setShowHint((prev) => !prev)}
          />
          <Button
            className={styles.nextButton}
            onClick={goToNextPhase}
            disabled={!canAdvance}
          >
            Próxima fase
          </Button>
        </aside>

        <section className={styles.preview}>
          <SpaceStationGrid
            title="Tabuleiro orbital"
            modules={modules}
            rules={rules}
            styles={currentStyles}
            columns={gridConfig.columns}
            rows={gridConfig.rows}
            gap={gridConfig.gap}
            showGridLines
            showHint={showHint}
            onCompletionChange={setPhaseCompleted}
          />
        </section>
      </div>
    </div>
  );
};
