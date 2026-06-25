import type { GameRule, ParsedCSS } from "../types";

export function parseCssLine(text: string): GameRule {
  const safeText = text.trim();
  const [classRaw, ...restTokens] = safeText.replace(/;$/, "").split(" ");
  const restText = restTokens.join(" ").trim();
  const [propertyRaw, ...valueTokens] = restText.split(":");

  return {
    className: (classRaw ?? "").trim(),
    editable: true,
    inputs: [
      {
        property: (propertyRaw ?? "").trim(),
        value: valueTokens.join(":").trim(),
        expectedValue: "",
      },
    ],
  };
}

export function groupCssStyles(rules: GameRule[]): ParsedCSS {
  return rules.reduce<ParsedCSS>((acc, rule) => {
    if (!rule.className) {
      return acc;
    }

    acc[rule.className] = rule.inputs.reduce<Record<string, string>>(
      (styles, input) => {
        const property = input.property.trim();
        const value = input.value.trim();

        if (property && value) {
          styles[property] = value;
        }

        return styles;
      },
      {},
    );

    return acc;
  }, {});
}

export interface GroupedCssRule {
  rule: GameRule;
  originalIndex: number;
}

export function groupByClass(
  rules: GameRule[],
): Record<string, GroupedCssRule[]> {
  return rules.reduce<Record<string, GroupedCssRule[]>>(
    (acc, rule, originalIndex) => {
      if (!rule.className) {
        return acc;
      }

      if (!acc[rule.className]) {
        acc[rule.className] = [];
      }

      acc[rule.className].push({ rule, originalIndex });
      return acc;
    },
    {},
  );
}
