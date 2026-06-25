import { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";

import type { GameRule } from "../../../../types";
import styles from "./cssLine.module.css";

interface CssLineProps {
  currentPhase: string;
  className: string;
  rule: GameRule;
  inputIndex: number;
  lineIndex: number;
  editable: boolean;
  registerRef: (node: HTMLInputElement | null) => void;
  onCommit: (
    className: string,
    inputIndex: number,
    property: string,
    value: string,
  ) => void;
  onCommitNextLine: (lineIndex: number) => void;
}

export const CssLine = ({
  currentPhase,
  className,
  rule,
  inputIndex,
  lineIndex,
  editable,
  registerRef,
  onCommit,
  onCommitNextLine,
}: CssLineProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const ruleInput = rule.inputs[inputIndex];

  useEffect(() => {
    registerRef(inputRef.current);

    return () => {
      registerRef(null);
    };
  }, [currentPhase, ruleInput.value, registerRef]);

  const handleValueChange = (nextValue: string) => {
    onCommit(className, inputIndex, ruleInput.property, nextValue);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!editable) return;

    if (event.key === "Tab" || event.key === "Enter") {
      event.preventDefault();
      onCommitNextLine(lineIndex);
    }
  };

  return (
    <div className={`${styles.codeLine} ${styles.indent}`}>
      <span className={styles.property}>{ruleInput.property}:</span>
      <input
        ref={inputRef}
        className={styles.valueInput}
        value={ruleInput.value}
        onChange={(event) => {
          if (!editable) return;
          handleValueChange(event.target.value);
        }}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        aria-label={`Valor de ${ruleInput.property} para ${rule.className}`}
        placeholder="valor"
        disabled={!editable}
      />
      <span className={styles.separator}>;</span>
    </div>
  );
};
