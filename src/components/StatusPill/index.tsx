import type { ReactNode } from "react";
import styles from "./statusPill.module.css";

interface StatusPillProps {
  active?: boolean;
  children: ReactNode;
}

export const StatusPill = ({ active = false, children }: StatusPillProps) => (
  <span className={`${styles.pill} ${active ? styles.active : ""}`.trim()}>
    {children}
  </span>
);
