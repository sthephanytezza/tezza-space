import type { ReactNode } from "react";
import styles from "./card.module.css";

interface CardProps {
  children: ReactNode;
}

export const Card = ({ children }: CardProps) => (
  <section className={styles.card}>{children}</section>
);
