import { ModuleTypes } from "../constants/moduleTypes";
import type { GamePhase, Module, ModuleType } from "../types";

const ALL_MODULE_TYPES = Object.values(ModuleTypes);

const FLOATING_ALIGNMENTS = ["start", "center", "end"] as const;

const modulesFillCell = [
  ModuleTypes.SOLAR,
  ModuleTypes.VENTILATION_TUBE,
  ModuleTypes.OXYGEN_TANK,
  ModuleTypes.FREIGHTER,
];

interface BuildGridOptions {
  validationId: string;
  type: ModuleType | ((index: number) => ModuleType);
  label: string;
  idPrefix?: string;
  anchorIndex?: number;
  skip?: (row: number, column: number) => boolean;
  extra?: (index: number) => Partial<Module>;
}

const buildGrid = ({
  validationId,
  type,
  label,
  idPrefix = validationId,
  anchorIndex = 0,
  skip,
  extra,
}: BuildGridOptions): Module[] => {
  const cells: Module[] = [];

  for (let row = 1; row <= 5; row += 1) {
    for (let column = 1; column <= 5; column += 1) {
      if (skip?.(row, column)) continue;

      const index = cells.length;
      cells.push({
        id: index === anchorIndex ? validationId : `${idPrefix}-${row}-${column}`,
        label,
        type: typeof type === "function" ? type(index) : type,
        initialPosition: { gridRow: String(row), gridColumn: String(column) },
        ...extra?.(index),
      });
    }
  }

  return cells;
};

const NON_FILL_MODULE_TYPES = ALL_MODULE_TYPES.filter(
  (type) => !modulesFillCell.includes(type as ModuleType),
);

const buildRandomFilledGrid = (validationId: string): Module[] =>
  buildGrid({
    validationId,
    idPrefix: "zero-gravity-cell",
    label: "Item flutuante",
    type: () =>
      NON_FILL_MODULE_TYPES[
        Math.floor(Math.random() * NON_FILL_MODULE_TYPES.length)
      ],
    extra: (index) =>
      index === 0
        ? {}
        : { alignSelf: FLOATING_ALIGNMENTS[index % FLOATING_ALIGNMENTS.length] },
  });

export const parentPhases: GamePhase[] = [
  {
    id: "phase-grid-template-columns-basic-3",
    name: "Fase 11 — Primeiro Contato com a Grade",
    instruction:
      "Engenheiro… recebemos sinal verde da Terra. O hangar principal da estação Tezza-1 precisa ser reconstruído imediatamente. Os drones de carga estão colidindo porque as colunas da estação ainda não foram definidas. Crie 2 colunas iguais para organizar os módulos do hangar.",

    modules: [
      {
        id: "hangar-grid",
        label: "Hangar Principal",
        type: ModuleTypes.HANGAR,
        initialPosition: {
          gridRow: "3",
          gridColumn: "2",
        },
      },
      {
        id: "cargo-drone-1",
        label: "Drone de Carga",
        type: ModuleTypes.CARGO_DRONE,
        initialPosition: {
          gridRow: "2",
          gridColumn: "1",
        },
      },
      {
        id: "cargo-drone-1",
        label: "Drone de Carga",
        type: ModuleTypes.CARGO_DRONE,
        initialPosition: {
          gridRow: "3",
          gridColumn: "1",
        },
      },
      {
        id: "cargo-drone-2",
        label: "Drone de Carga",
        type: ModuleTypes.CARGO_DRONE,
        initialPosition: {
          gridRow: "4",
          gridColumn: "1",
        },
      },
    ],

    rules: [
      {
        className: "hangar-grid",
        editable: true,
        inputs: [
          {
            property: "grid-template-columns",
            value: "",
            expectedValue: "1fr 1fr",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-template-rows-basic-3",
    name: "Fase 12 — Corredor de Suprimentos",
    instruction:
      "As células de energia estão sendo transportadas por robôs autônomos, mas o corredor vertical da estação foi comprimido após uma explosão solar. Precisamos redefinir as linhas antes que o sistema colapse. Defina 3 linhas de mesmo tamanho para estabilizar o corredor.",

    modules: [
      {
        id: "energy-cell-1",
        label: "Célula de Energia",
        type: ModuleTypes.ENERGY_CELL,
        initialPosition: {
          gridRow: "1",
          gridColumn: "3",
        },
      },
      {
        id: "energy-cell-2",
        label: "Célula de Energia",
        type: ModuleTypes.ENERGY_CELL,
        initialPosition: {
          gridRow: "2",
          gridColumn: "3",
        },
      },
      {
        id: "energy-cell-3",
        label: "Célula de Energia",
        type: ModuleTypes.ENERGY_CELL,
        initialPosition: {
          gridRow: "3",
          gridColumn: "3",
        },
      },
      {
        id: "cargo-bot",
        label: "Robô de Transporte",
        type: ModuleTypes.TRANSPORT_ROBOT,
        initialPosition: {
          gridRow: "3",
          gridColumn: "4",
        },
      },
    ],

    rules: [
      {
        className: "supply-corridor-grid",
        editable: true,
        inputs: [
          {
            property: "grid-template-rows",
            value: "",
            expectedValue: "1fr 1fr 1fr",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-template-columns-solar-balance",
    name: "Fase 13 — Setor de Painéis Solares",
    instruction:
      "Os painéis solares externos perderam alinhamento após uma chuva de meteoros. O sistema precisa de colunas maiores nas laterais para sustentar as estruturas energéticas. Crie uma grade com 3 colunas, deixando a coluna central menor.",
    modules: [
      {
        id: "solar-panel",
        label: "Setor de Painéis Solares",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "1",
          gridColumn: "1",
        },
      },
      {
        id: "solar-panel-1",
        label: "Painel Solar",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "2",
          gridColumn: "1",
        },
      },
      {
        id: "solar-panel-2",
        label: "Painel Solar",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "3",
          gridColumn: "1",
        },
      },
      {
        id: "solar-panel-3",
        label: "Painel Solar",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "4",
          gridColumn: "1",
        },
      },
      {
        id: "solar-panel-4",
        label: "Painel Solar",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "5",
          gridColumn: "1",
        },
      },
      {
        id: "solar-panel-5",
        label: "Painel Solar",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "1",
          gridColumn: "3",
        },
      },
      {
        id: "solar-panel-6",
        label: "Painel Solar",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "2",
          gridColumn: "3",
        },
      },
      {
        id: "solar-panel-7",
        label: "Painel Solar",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "3",
          gridColumn: "3",
        },
      },
      {
        id: "solar-panel-8",
        label: "Painel Solar",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "4",
          gridColumn: "3",
        },
      },
      {
        id: "solar-panel-9",
        label: "Painel Solar",
        type: ModuleTypes.SOLAR,
        initialPosition: {
          gridRow: "5",
          gridColumn: "3",
        },
      },
    ],
    rules: [
      {
        className: "solar-sector-grid",
        editable: true,
        inputs: [
          {
            property: "grid-template-columns",
            value: "",
            expectedValue: "2fr 1fr 2fr",
          },
        ],
      },
    ],
  },
  {
    id: "phase-gap-ventilation-tubes",
    name: "Fase 14 — Tubos de Ventilação",
    instruction:
      "A temperatura interna da estação aumentou drasticamente. Os tubos de ventilação precisam de espaço entre os módulos para permitir circulação de ar. Adicione espaçamento uniforme entre todas as células da grade.",

    modules: buildGrid({
      validationId: "ventilation-grid",
      idPrefix: "ventilation-tube",
      type: ModuleTypes.VENTILATION_TUBE,
      label: "Tubos de Ventilação",
      anchorIndex: 12,
    }),

    rules: [
      {
        className: "ventilation-grid",
        editable: true,
        inputs: [
          {
            property: "gap",
            value: "",
            expectedValue: "20px",
          },
        ],
      },
    ],
  },
  {
    id: "phase-row-gap-cryo-leak",
    name: "Fase 15 — Vazamento Criogênico",
    instruction:
      "Um tanque de oxigênio explodiu no setor norte. A equipe de manutenção precisa de corredores horizontais mais largos para atravessar a estação sem tocar na gosma alienígena espalhada pelo chão. Aumente apenas o espaço entre as linhas da grade.",
    modules: [
      ...buildGrid({
        validationId: "cryo-sector-grid",
        type: ModuleTypes.OXYGEN_TANK,
        label: "Setor Criogênico",
        skip: (_row, column) => column === 3,
      }),
      {
        id: "cargo-bot",
        label: "Robô de Transporte",
        type: ModuleTypes.TRANSPORT_ROBOT,
        initialPosition: { gridRow: "3", gridColumn: "3" },
      },
    ],
    rules: [
      {
        className: "cryo-sector-grid",
        editable: true,
        inputs: [
          {
            property: "row-gap",
            value: "",
            expectedValue: "30px",
          },
        ],
      },
    ],
  },
  {
    id: "phase-column-gap-docking-bays",
    name: "Fase 16 — Doca de Acoplamento Espacial",
    instruction:
      "Naves argueiros chegaram simultaneamente à estação Tezza-1. As docas de acoplamento foram construídas próximas demais umas das outras, e as asas das naves estão colidindo durante as manobras. Aumente apenas o espaço entre as colunas para criar corredores seguros de aproximação.",

    modules: buildGrid({
      validationId: "docking-grid",
      idPrefix: "freighter",
      type: ModuleTypes.FREIGHTER,
      label: "Cargueiro",
    }),

    rules: [
      {
        className: "docking-grid",
        editable: true,
        inputs: [
          {
            property: "column-gap",
            value: "",
            expectedValue: "32px",
          },
        ],
      },
    ],
  },
  {
    id: "phase-justify-items-drone-alignment",
    name: "Fase 17 — Alinhamento de Drones",
    instruction:
      "A nave está tombando para a frente! Para restaurar o equilíbrio, mova todos os BOT-Z para o final de seus compartimentos, alinhando-os à borda direita de cada célula",
    modules: [
      {
        id: "drone-alignment-grid",
        label: "BOT-Z Principal",
        type: ModuleTypes.REPAIR_BOT,
        initialPosition: {
          gridRow: "1",
          gridColumn: "5",
        },
      },
      {
        id: "bot-z-2",
        label: "BOT-Z",
        type: ModuleTypes.REPAIR_BOT,
        initialPosition: {
          gridRow: "2",
          gridColumn: "2",
        },
      },
      {
        id: "bot-z-3",
        label: "BOT-Z",
        type: ModuleTypes.REPAIR_BOT,
        initialPosition: {
          gridRow: "3",
          gridColumn: "4",
        },
      },
      {
        id: "bot-z-4",
        label: "BOT-Z",
        type: ModuleTypes.REPAIR_BOT,
        initialPosition: {
          gridRow: "5",
          gridColumn: "3",
        },
      },
    ],

    rules: [
      {
        className: "drone-alignment-grid",
        editable: true,
        inputs: [
          {
            property: "justify-items",
            value: "",
            expectedValue: "end",
          },
        ],
      },
    ],
  },
  {
    id: "phase-align-items-zero-gravity",
    name: "Fase 18 — Câmara de Gravidade Zero",
    instruction:
      "A gravidade artificial falhou no laboratório orbital. Ferramentas, astronautas e kits médicos estão flutuando verticalmente pelas células da estação. Centralize os itens verticalmente dentro das células.",
    modules: buildRandomFilledGrid("zero-gravity-grid"),
    rules: [
      {
        className: "zero-gravity-grid",
        editable: true,
        inputs: [
          {
            property: "align-items",
            value: "",
            expectedValue: "center",
          },
        ],
      },
    ],
  },
  {
    id: "phase-justify-content-energy-redistribution",
    name: "Fase 19 — Redistribuição de Energia",
    instruction:
      "O núcleo energético da Tezza-1 está sobrecarregado. Toda a estrutura da grade precisa ser centralizada dentro do container principal para equilibrar o peso da estação. Centralize a grade horizontalmente dentro do container.",
    modules: buildGrid({
      validationId: "energy-grid",
      type: ModuleTypes.ENERGY_STRUCTURE,
      label: "Núcleo Energético",
    }),
    rules: [
      {
        className: "energy-grid",
        editable: true,
        inputs: [
          {
            property: "justify-content",
            value: "",
            expectedValue: "center",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-template-areas-station-map",
    name: "Fase 20 — O Mapa da Estação",
    instruction:
      "ALARME MÁXIMO. Um alienígena invadiu o módulo de comando. O capitão precisa reorganizar rapidamente todos os setores da estação: laboratório, defesa, energia e teletransportador. Nomeie áreas da grade para estruturar os setores da estação.",
    modules: [],
    rules: [
      {
        className: "station-map-grid",
        editable: true,
        inputs: [
          {
            property: "grid-template-areas",
            value: "",
            expectedValue: `"lab lab" "def com" "ener com" "tel tel"`,
          },
        ],
      },
    ],
  },
];
