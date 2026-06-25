import type { CSSProperties } from "react";
import type { GameRule } from "../../../../../types";

/**
 * Parsing, comparação e embaralhamento de valores de grid-template-areas.
 */

/** Informações estruturadas extraídas de um valor de grid-template-areas. */
export interface GridAreasInfo {
  raw: string;
  rowCount: number;
  colCount: number;
  names: string[];
}

/** Faz o parse de um valor de grid-template-areas em uma estrutura normalizada. */
export const parseGridTemplateAreas = (value: string): GridAreasInfo | null => {
  const matches = String(value ?? "").match(/(['"])(.*?)\1/g);
  if (!matches || matches.length === 0) return null;

  const rows = matches.map((row) => row.slice(1, -1).trim().split(/\s+/).filter(Boolean));
  if (rows.some((row) => row.length === 0)) return null;

  const names: string[] = [];
  rows.flat().forEach((token) => {
    if (token !== "." && !names.includes(token)) names.push(token);
  });

  return {
    raw: rows.map((row) => `"${row.join(" ")}"`).join(" "),
    rowCount: rows.length,
    colCount: Math.max(...rows.map((row) => row.length)),
    names,
  };
};

/** Verifica se o valor de grid-template-areas do jogador bate com o esperado em todas as regras. */
export const gridTemplateAreasSatisfied = (rules: GameRule[]): boolean =>
  rules.every((rule) =>
    rule.inputs.every((input) => {
      if (input.property.trim() !== "grid-template-areas") return true;
      const player = parseGridTemplateAreas(input.value);
      const expected = parseGridTemplateAreas(input.expectedValue);
      return Boolean(player && expected && player.raw === expected.raw);
    })
  );

/** Constrói os estilos de grid (areas/columns/rows) a partir das informações de áreas. */
export const buildAreasGridStyles = (info: GridAreasInfo): CSSProperties => ({
  gridTemplateAreas: info.raw,
  gridTemplateColumns: `repeat(${info.colCount}, 1fr)`,
  gridTemplateRows: `repeat(${info.rowCount}, 1fr)`,
});

/** Serializa uma matriz de tokens em um valor de grid-template-areas. */
const matrixToRaw = (matrix: string[][]): string =>
  matrix.map((row) => `"${row.join(" ")}"`).join(" ");

/** Embaralha (Fisher–Yates) uma cópia do array. */
const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/** Inteiro aleatório no intervalo fechado [min, max]. */
const randomInt = (min: number, max: number): number =>
  min + Math.floor(Math.random() * (max - min + 1));

/** Gera uma nova disposição embaralhada das áreas nomeadas, evitando repetir a original. */
export const scrambleAreas = (info: GridAreasInfo): GridAreasInfo => {
  const { names } = info;
  if (names.length === 0) return info;

  const build = () => {
    const colCount = randomInt(2, 4);
    const minRows = Math.ceil(names.length / colCount);
    const rowCount = minRows + randomInt(0, 1);
    const total = rowCount * colCount;
    const cells = shuffle([
      ...names,
      ...(Array(total - names.length).fill(".") as string[]),
    ]);
    const matrix = Array.from({ length: rowCount }, (_, row) =>
      cells.slice(row * colCount, (row + 1) * colCount),
    );
    return { raw: matrixToRaw(matrix), rowCount, colCount };
  };

  let result = build();
  for (let attempt = 0; attempt < 5 && result.raw === info.raw; attempt += 1) {
    result = build();
  }

  return {
    ...info,
    raw: result.raw,
    rowCount: result.rowCount,
    colCount: result.colCount,
  };
};
