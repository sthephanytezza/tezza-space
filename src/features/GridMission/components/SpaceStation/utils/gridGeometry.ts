import type { CSSProperties } from "react";

/**
 * Geometria pura de grid: intervalos de linhas, retângulos e operações entre eles.
 * Independe dos tipos de domínio (Module/GameRule).
 */

/** Intervalo de linhas/colunas do grid, em índices base-0 (fim exclusivo). */
export interface GridLineRange {
  startIndex: number;
  endIndex: number;
}

/** Retângulo ocupado por um item no grid (linhas + colunas). */
export interface GridRect {
  rows: GridLineRange;
  cols: GridLineRange;
}

/**
 * Converte um valor de posicionamento ("2 / 4", "1 / span 2", "3") em um intervalo
 * de índices base-0. Retorna null quando o início não é numérico.
 */
export const getGridLineRange = (placement: string): GridLineRange | null => {
  const [startValue, endValue] = placement.split("/").map((val) => val.trim());
  const start = parseInt(startValue, 10);

  if (isNaN(start)) return null;

  const spanMatch = endValue?.match(/^span\s+(\d+)$/);
  if (spanMatch) {
    const span = parseInt(spanMatch[1], 10);

    return {
      startIndex: start - 1,
      endIndex: start - 1 + span,
    };
  }

  const end = parseInt(endValue, 10);

  return {
    startIndex: start - 1,
    endIndex: isNaN(end) ? start : end - 1,
  };
};

/** Indica se dois intervalos se sobrepõem. */
export const rangesOverlap = (first: GridLineRange, second: GridLineRange): boolean =>
  first.startIndex < second.endIndex && second.startIndex < first.endIndex;

/** Indica se dois retângulos se sobrepõem em ambos os eixos. */
export const rectsOverlap = (first: GridRect, second: GridRect): boolean =>
  rangesOverlap(first.rows, second.rows) && rangesOverlap(first.cols, second.cols);

/** Calcula o retângulo que envolve (união) uma coleção de itens com retângulo. */
export const getUnionRect = (items: Array<{ rect: GridRect | null }>): GridRect => {
  const rects = items.map((item) => item.rect).filter(Boolean) as GridRect[];

  return rects.reduce<GridRect>(
    (union, rect) => ({
      rows: {
        startIndex: Math.min(union.rows.startIndex, rect.rows.startIndex),
        endIndex: Math.max(union.rows.endIndex, rect.rows.endIndex),
      },
      cols: {
        startIndex: Math.min(union.cols.startIndex, rect.cols.startIndex),
        endIndex: Math.max(union.cols.endIndex, rect.cols.endIndex),
      },
    }),
    rects[0]
  );
};

/** Converte um retângulo em estilos inline de gridRow/gridColumn (base-1). */
export const rectToPlacementStyles = (rect: GridRect): CSSProperties => ({
  gridRow: `${rect.rows.startIndex + 1} / ${rect.rows.endIndex + 1}`,
  gridColumn: `${rect.cols.startIndex + 1} / ${rect.cols.endIndex + 1}`,
});
