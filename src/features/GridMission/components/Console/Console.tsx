import { useRef } from "react";

import { CssLine } from "../CssLine/CssLine";

import styles from "./console.module.css";
import type { GameRule } from "../../../../types";

interface ConsoleProps {
  currentPhase: string;
  rules: GameRule[];
  showHint?: boolean;
  onChange: (
    className: string,
    inputIndex: number,
    property: string,
    value: string,
  ) => void;
}

export const Console = ({
  currentPhase,
  rules,
  showHint = false,
  onChange,
}: ConsoleProps) => {
  const lineRefs = useRef<Array<HTMLInputElement | null>>([]);
  const lineNumbers = Array.from({ length: 4 }, (_, index) => index + 1);

  const focusNextLine = (lineIndex: number) => {
    const nextLine = lineRefs.current[lineIndex + 1];

    if (nextLine) {
      nextLine.focus();
      nextLine.setSelectionRange(nextLine.value.length, nextLine.value.length);
    }
  };

  let editableLineIndex = 0;

  return (
    <div className={styles.editor}>
      <div className={styles.header}>
        <h3>Console de comandos</h3>
      </div>
      <div className={styles.body}>
        <div className={styles.lineNumbers}>
          {lineNumbers.map((line) => (
            <span key={line} className={styles.lineNumber}>
              {line}
            </span>
          ))}
        </div>

        <div className={styles.codeArea}>
          {rules.map((rule) => (
            <div key={rule.className}>
              <div className={styles.codeLine}>
                <span className={styles.className}>.{rule.className}</span>{" "}
                {"{"}
              </div>

              {rule.inputs.map((_input, inputIndex) => {
                const lineIndex = editableLineIndex++;

                return (
                  <CssLine
                    key={`${rule.className}-${inputIndex}`}
                    currentPhase={currentPhase}
                    className={rule.className}
                    rule={rule}
                    inputIndex={inputIndex}
                    lineIndex={lineIndex}
                    editable={rule.editable}
                    showHint={showHint}
                    registerRef={(node) => {
                      lineRefs.current[lineIndex] = node;
                    }}
                    onCommit={onChange}
                    onCommitNextLine={focusNextLine}
                  />
                );
              })}

              <div className={styles.codeLine}>{"}"}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
