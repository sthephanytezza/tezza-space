import React from "react";
import styles from "./DetectedRules.module.css";
import { Card } from "../../../../components/Card";
import { Button } from "../../../../components/Button";
import type { GameRule } from "../../../../types";

interface DetectedRulesProps {
  rules: GameRule[];
  showHint: boolean;
  showSolution: boolean;
  onToggleHint: () => void;
  onToggleSolution: () => void;
}

const DetectedRules: React.FC<DetectedRulesProps> = ({
  rules,
  showHint,
  showSolution,
  onToggleHint,
  onToggleSolution,
}) => {
  const classNames = Array.from(new Set(rules.map((r) => r.className))).filter(
    Boolean,
  );
  const allRulesFilled =
    classNames.length > 0 &&
    rules.every((r) =>
      r.inputs.every(
        (input) => input.value.trim() === input.expectedValue.trim(),
      ),
    );

  return (
    <Card>
      <div
        className={`${styles.container} ${
          allRulesFilled ? styles.completeState : ""
        }`.trim()}
        role="region"
        aria-label="Regras detectadas"
      >
        <div className={styles.header}>
          <h3 className={styles.title}>Regras detectadas</h3>
          <div className={styles.actions}>
            <Button
              variant="secondary"
              className={styles.hintButton}
              onClick={onToggleHint}
            >
              {showHint ? "Ocultar dica" : "Dica"}
            </Button>
            <Button
              variant="ghost"
              className={styles.hintButton}
              onClick={onToggleSolution}
            >
              {showSolution ? "Ocultar solução" : "Solução"}
            </Button>
          </div>
        </div>

        <ul className={styles.list}>
          {classNames.length === 0 && (
            <li className={styles.emptyState}>Nenhuma regra detectada</li>
          )}

          {classNames.map((name) => {
            const rulesFor = rules.filter((r) => r.className === name);
            const allEmpty = rulesFor.every((r) =>
              r.inputs.every((input) => !input.value.trim()),
            );
            const allFilled = rulesFor.every((r) =>
              r.inputs.every(
                (input) => input.value.trim() === input.expectedValue.trim(),
              ),
            );

            let statusNode: React.ReactNode;
            if (allEmpty) {
              statusNode = <em className={styles.empty}>vazio</em>;
            } else if (allFilled) {
              statusNode = <span className={styles.complete}>completo</span>;
            } else {
              statusNode = <span className={styles.partial}>parcial</span>;
            }

            return (
              <li key={name} className={styles.ruleLine}>
                <span className={styles.className}>.{name}</span>
                <span
                  className={`${styles.statusText} ${
                    allFilled ? styles.completeStatus : ""
                  }`.trim()}
                >
                  {statusNode}
                </span>
              </li>
            );
          })}
        </ul>

        <div className={styles.footer}>
          {allRulesFilled
            ? "Regra aplicada com sucesso"
            : "Complete as regras!"}
        </div>
      </div>
    </Card>
  );
};

export default DetectedRules;
