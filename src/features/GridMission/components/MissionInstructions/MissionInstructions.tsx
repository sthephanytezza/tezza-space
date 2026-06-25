import styles from "./MissionInstructions.module.css";

interface MissionInstructionsProps {
  title?: string;
  description: string;
}

export function MissionInstructions({
  title = "Instruções da missão",
  description,
}: MissionInstructionsProps) {
  return (
    <section className={styles.container} aria-labelledby="mission-title">
      <h2 id="mission-title" className={styles.title}>
        {title}
      </h2>

      <p className={styles.description}>{description}</p>
    </section>
  );
}
