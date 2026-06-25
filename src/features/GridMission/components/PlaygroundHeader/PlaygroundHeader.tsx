import { StatusPill } from "../../../../components/StatusPill";

import styles from "./PlaygroundHeader.module.css";

interface PlaygroundHeaderProps {
  phaseName: string;
  phaseNumber: number;
  totalPhases: number;
  isComplete: boolean;
}

export function PlaygroundHeader({
  phaseName,
  phaseNumber,
  totalPhases,
  isComplete,
}: PlaygroundHeaderProps) {
  return (
    <header className={styles.playgroundHeader}>
      <div>
        <p className={styles.playgroundKicker}>Estação CSS Grid</p>
        <h1 className={styles.playgroundTitle}>{phaseName}</h1>
        <p className={styles.playgroundSubtitle}>
          Fase {phaseNumber} de {totalPhases}
        </p>
      </div>

      <div className={styles.playgroundStatus}>
        <StatusPill active={isComplete}>
          {isComplete ? "Missão concluída" : "Missão em andamento"}
        </StatusPill>
      </div>
    </header>
  );
}
