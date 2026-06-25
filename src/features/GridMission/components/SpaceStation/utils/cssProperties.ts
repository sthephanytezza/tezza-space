/**
 * Predicados e transformações puras sobre nomes/valores de propriedades CSS.
 * Não dependem de tipos de domínio (Module/GameRule) — apenas de strings.
 */

const selfAlignmentProperties = new Set(["align-self", "justify-self", "place-self"]);

const containerProperties = new Set([
  "display",
  "grid-template-columns",
  "grid-template-rows",
  "grid-template-areas",
  "grid-template",
  "grid-auto-flow",
  "grid-auto-columns",
  "grid-auto-rows",
  "gap",
  "row-gap",
  "column-gap",
  "justify-content",
  "align-content",
  "place-content",
  "justify-items",
  "align-items",
  "place-items",
]);

const gapProperties = new Set(["gap", "row-gap", "column-gap"]);

const shadowlessCellProperties = new Set([
  "gap",
  "row-gap",
  "column-gap",
  "justify-content",
]);

const CSS_LENGTH =
  /^-?(\d+\.?\d*|\.\d+)(px|rem|em|ex|ch|vw|vh|vmin|vmax|vi|vb|cm|mm|in|pt|pc|q|%|cqw|cqh|cqi|cqb|cqmin|cqmax)$/i;

/** Converte uma propriedade CSS em kebab-case para a chave camelCase usada pelo React. */
export const formatCssToReactStyleKey = (property: string): string =>
  property.replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());

/** Indica se a propriedade controla o auto-alinhamento de um item (align-self, etc.). */
export const isSelfAlignmentProperty = (property: string): boolean =>
  selfAlignmentProperties.has(property.trim());

/** Indica se a propriedade pertence ao container do grid (display, gap, grid-template-*, etc.). */
export const isContainerProperty = (property: string): boolean =>
  containerProperties.has(property.trim());

/** Indica se a propriedade é uma das variantes de gap. */
export const isGapProperty = (property: string): boolean => gapProperties.has(property.trim());

/** Indica se a propriedade deve esconder a sombra das células do grid. */
export const hidesGridCellShadow = (property: string): boolean =>
  shadowlessCellProperties.has(property.trim());

/** Verifica se o valor é um nome de área de grid válido (ex.: "header", "menu-1"). */
export const isNamedGridAreaValue = (value: string): boolean =>
  /^-?[_a-zA-Z][\w-]*$/.test(value.trim());

/** Valida se o valor é um comprimento CSS válido (ex.: "10px", "1.5rem", "0"). */
export const isValidCssLength = (value: string): boolean => {
  const trimmed = value.trim();
  return trimmed === "0" || CSS_LENGTH.test(trimmed);
};

/** Conta quantas tracks um valor de grid-template-columns/rows representa, expandindo repeat(). */
export const countGridTracks = (value: unknown, fallback: number): number => {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return fallback;

  const expanded = trimmed.replace(
    /repeat\(\s*(\d+)\s*,\s*([^)]*)\)/gi,
    (_match, count: string, tracks: string) => {
      const trackCount = tracks.trim().split(/\s+/).filter(Boolean).length;
      return Array(Number(count) * trackCount)
        .fill("x")
        .join(" ");
    }
  );

  const tokens = expanded.split(/\s+/).filter(Boolean);
  return tokens.length || fallback;
};
