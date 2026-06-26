import type { ReactNode } from "react";
import styles from "./button.module.css";

interface ButtonProps {
  variant?: "primary" | "secondary" | "ghost";
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export const Button = ({
  variant = "primary",
  children,
  onClick,
  disabled,
  className = "",
}: ButtonProps) => (
  <button
    className={`${styles.button} ${styles[variant]} ${className}`.trim()}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </button>
);
