import type { GameRule, Module, ParsedCSS } from "../../../../../types";
import {
  isContainerProperty,
  isNamedGridAreaValue,
  isSelfAlignmentProperty,
} from "./cssProperties";

/**
 * Helpers de domínio que relacionam regras do jogo (GameRule) e módulos (Module).
 */

/** Regra que define uma área nomeada (grid-area) e seu nome de área alvo. */
export interface NamedGridAreaRule {
  className: string;
  areaName: string;
}

/** Constrói o mapa de estilos por className a partir das regras, usando a chave de valor indicada. */
export const parseRulesToClassStyles = (
  gameRules: GameRule[],
  sourceValueKey: "value" | "expectedValue"
): ParsedCSS =>
  gameRules.reduce<ParsedCSS>((stylesByClass, rule) => {
    if (!rule.className) return stylesByClass;

    const classStyle: Record<string, string> = {};
    rule.inputs.forEach((input) => {
      const property = input.property.trim();
      const value = input[sourceValueKey].trim();
      if (property && value) classStyle[property] = value;
    });

    stylesByClass[rule.className] = classStyle;
    return stylesByClass;
  }, {});

/** Indica se o className de uma regra corresponde ao id do módulo. */
export const ruleMatchesModule = (ruleClassName: string, module: Module): boolean =>
  ruleClassName === module.id;

/** Retorna os ids dos módulos que possuem alguma regra editável correspondente. */
export const getModulesToValidate = (rules: GameRule[], modules: Module[]): string[] => {
  // Propriedade de container (gap, column-gap, grid-template-*, justify-items…)
  // reposiciona TODOS os módulos — então todos entram na validação por
  // sobreposição. Validar só o módulo âncora falha quando ele não é afetado pela
  // propriedade (ex.: column-gap não desloca a coluna 1).
  const hasContainerRule = rules.some(
    (rule) =>
      rule.editable &&
      rule.inputs.some((input) => isContainerProperty(input.property))
  );

  if (hasContainerRule) {
    return modules.map((module) => module.id);
  }

  return modules
    .filter((module) =>
      rules.some((rule) => rule.editable && ruleMatchesModule(rule.className, module))
    )
    .map((module) => module.id);
};

/** Indica se o módulo possui alguma regra editável correspondente. */
export const isEditableModule = (rules: GameRule[], module: Module): boolean =>
  rules.some((rule) => rule.editable && ruleMatchesModule(rule.className, module));

/** Indica se o módulo possui uma regra editável com propriedade de auto-alinhamento. */
export const moduleHasSelfAlignmentRule = (module: Module, rules: GameRule[]): boolean =>
  rules.some(
    (rule) =>
      rule.editable &&
      ruleMatchesModule(rule.className, module) &&
      rule.inputs.some((input) => isSelfAlignmentProperty(input.property))
  );

/** Normaliza texto para busca (remove acentos e caixa). */
const normalizeSearchText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Indica se o nome de área corresponde (por busca textual) ao módulo. */
export const moduleMatchesAreaName = (module: Module, areaName: string): boolean => {
  const normalizedAreaName = normalizeSearchText(areaName);
  const moduleSearchText = normalizeSearchText(`${module.id} ${module.label} ${module.type}`);

  return moduleSearchText.includes(normalizedAreaName);
};

/** Extrai das regras todos os pares (className, areaName) que definem áreas nomeadas válidas. */
export const getNamedGridAreaRules = (rules: GameRule[]): NamedGridAreaRule[] =>
  rules.flatMap((rule) =>
    rule.inputs
      .filter(
        (input) =>
          input.property.trim() === "grid-area" && isNamedGridAreaValue(input.expectedValue)
      )
      .map((input) => ({
        className: rule.className,
        areaName: input.expectedValue.trim(),
      }))
  );
