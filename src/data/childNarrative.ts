import type { GamePhase } from "../types";
import { ModuleTypes } from "../constants/moduleTypes";

export const childPhases: GamePhase[] = [
  {
    id: "phase-grid-column-start-lost-astronaut",
    name: "Fase 01 — O Astronauta Perdido",
    instruction:
      "O astronauta principal acordou em um setor errado após uma falha no teletransportador. Ele precisa chegar rapidamente ao módulo de energia antes que o oxigênio acabe. Mova o astronauta para começar na coluna 4.",
    modules: [
      {
        id: "lost-astronaut",
        label: "Astronauta Perdido",
        type: ModuleTypes.ASTRONAUT,
        initialPosition: {
          gridRow: "4",
          gridColumn: "1",
        },
      },
      {
        id: "energy-module",
        label: "Módulo de Energia",
        type: ModuleTypes.POWER_CORE,
        initialPosition: {
          gridRow: "4",
          gridColumn: "5",
        },
      },
    ],
    rules: [
      {
        className: "lost-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-column-start",
            value: "",
            expectedValue: "4",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-row-start-reactor-leak",
    name: "Fase 02 — Vazamento no Reator",
    instruction:
      "O reator central está superaquecendo. O astronauta precisa subir para a linha superior da estação para acessar o painel de resfriamento. Posicione o item iniciando na linha 1.",
    modules: [
      {
        id: "reactor-astronaut",
        label: "Astronauta do Reator",
        type: ModuleTypes.ASTRONAUT,
        initialPosition: {
          gridRow: "5",
          gridColumn: "3",
        },
      },
      {
        id: "reactor-core",
        label: "Reator Central",
        type: ModuleTypes.REACTOR_CORE,
        initialPosition: {
          gridRow: "2",
          gridColumn: "3",
        },
      },
    ],
    rules: [
      {
        className: "reactor-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-row-start",
            value: "",
            expectedValue: "1",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-column-end-alien-slime",
    name: "Fase 03 — A Poça de Gosma Alienígena",
    instruction:
      "Uma criatura desconhecida deixou uma poça corrosiva bloqueando uma célula inteira da grade. O astronauta deve ocupar um espaço seguro antes que o traje seja destruído. Faça o item terminar na coluna 4.",
    modules: [
      {
        id: "slime-escape-astronaut",
        label: "Astronauta em Fuga",
        type: ModuleTypes.ASTRONAUT,
        initialPosition: {
          gridRow: "2",
          gridColumn: "2",
        },
      },
      {
        id: "alien-slime",
        label: "Gosma Alienígena",
        type: ModuleTypes.ALIEN_SLIME,
        initialPosition: {
          gridRow: "2",
          gridColumn: "3",
        },
      },
      {
        id: "safe-zone",
        label: "Zona Segura",
        type: ModuleTypes.SAFE_ZONE,
        initialPosition: {
          gridRow: "2",
          gridColumn: "5",
        },
      },
    ],
    rules: [
      {
        className: "slime-escape-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-column-end",
            value: "",
            expectedValue: "5",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-column-span-2-hangar-expansion",
    name: "Fase 04 — Expansão do Hangar",
    instruction:
      "Os turistas espaciais estão evacuando a estação. O hangar precisa ser expandido para ocupar duas colunas inteiras e acomodar as cápsulas de fuga. Faça o item ocupar duas colunas.",
    modules: [
      {
        id: "escape-hangar",
        label: "Hangar de Fuga",
        type: ModuleTypes.HANGAR,
        initialPosition: {
          gridRow: "3",
          gridColumn: "1",
        },
      },
      {
        id: "escape-pod-1",
        label: "Cápsula de Fuga",
        type: ModuleTypes.ESCAPE_POD,
        initialPosition: {
          gridRow: "3",
          gridColumn: "4",
        },
      },
      {
        id: "escape-pod-2",
        label: "Cápsula de Fuga",
        type: ModuleTypes.ESCAPE_POD,
        initialPosition: {
          gridRow: "4",
          gridColumn: "4",
        },
      },
    ],
    rules: [
      {
        className: "escape-hangar",
        editable: true,
        inputs: [
          {
            property: "grid-column",
            value: "",
            expectedValue: "span 2",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-row-span-2-bot-workshop",
    name: "Fase 05 — Oficina do BOT-Z",
    instruction:
      "O robô BOT-Z sofreu danos críticos após tentar conter um incêndio no setor mecânico. A oficina precisa ocupar duas linhas para acomodar os braços hidráulicos de reparo. Expanda o item por duas linhas.",
    modules: [
      {
        id: "bot-z-workshop",
        label: "Oficina do BOT-Z",
        type: ModuleTypes.BOT_Z_WORKSHOP,
        initialPosition: {
          gridRow: "2",
          gridColumn: "5",
        },
      },
      {
        id: "damaged-bot",
        label: "BOT-Z Danificado",
        type: ModuleTypes.DAMAGED_BOT,
        initialPosition: {
          gridRow: "4",
          gridColumn: "5",
        },
      },
    ],
    rules: [
      {
        className: "bot-z-workshop",
        editable: true,
        inputs: [
          {
            property: "grid-row",
            value: "",
            expectedValue: "span 2",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-column-shorthand-shield",
    name: "Fase 06 — Blindagem de Emergência",
    instruction:
      "Um campo de força está protegendo o módulo de comando. A blindagem precisa cobrir múltiplas células simultaneamente para bloquear a radiação espacial. Defina início e fim de coluna utilizando shorthand.",
    modules: [
      {
        id: "emergency-shield",
        label: "Blindagem de Emergência",
        type: ModuleTypes.EMERGENCY_SHIELD,
        initialPosition: {
          gridRow: "1",
          gridColumn: "2",
        },
      },
      {
        id: "command-core",
        label: "Módulo de Comando",
        type: ModuleTypes.COMMAND_CORE,
        initialPosition: {
          gridRow: "1",
          gridColumn: "5",
        },
      },
    ],
    rules: [
      {
        className: "emergency-shield",
        editable: true,
        inputs: [
          {
            property: "grid-column",
            value: "",
            expectedValue: "1 / 4",
          },
        ],
      },
    ],
  },
  {
    id: "phase-justify-self-black-hole",
    name: "Fase 07 — O Buraco Negro Portátil",
    instruction:
      "Um experimento científico saiu do controle. Um pequeno buraco negro começou a puxar equipamentos para o canto inferior das células. Alinhe individualmente o item ao final da célula horizontalmente.",
    modules: [
      {
        id: "black-hole-equipment",
        label: "Equipamento Instável",
        type: ModuleTypes.BLACK_HOLE_EQUIPMENT,
        initialPosition: {
          gridRow: "3",
          gridColumn: "3",
        },
      },
      {
        id: "portable-black-hole",
        label: "Buraco Negro",
        type: ModuleTypes.PORTABLE_BLACK_HOLE,
        initialPosition: {
          gridRow: "3",
          gridColumn: "5",
        },
      },
    ],
    rules: [
      {
        className: "black-hole-equipment",
        editable: true,
        inputs: [
          {
            property: "justify-self",
            value: "",
            expectedValue: "end",
          },
        ],
      },
    ],
  },
  {
    id: "phase-align-self-sensitive-circuits",
    name: "Fase 08 — Reparando Circuitos Sensíveis",
    instruction:
      "O astronauta precisa soldar manualmente os circuitos do painel central enquanto flutua em gravidade zero. O posicionamento vertical deve ser extremamente preciso. Alinhe individualmente o item ao início da célula verticalmente.",
    modules: [
      {
        id: "circuit-repair-astronaut",
        label: "Astronauta Técnico",
        type: ModuleTypes.ASTRONAUT_TECHNICIAN,
        initialPosition: {
          gridRow: "3",
          gridColumn: "4",
        },
      },
      {
        id: "control-panel",
        label: "Painel Central",
        type: ModuleTypes.CENTRAL_PANEL,
        initialPosition: {
          gridRow: "2",
          gridColumn: "4",
        },
      },
    ],
    rules: [
      {
        className: "circuit-repair-astronaut",
        editable: true,
        inputs: [
          {
            property: "align-self",
            value: "",
            expectedValue: "start",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-area-teleporter-control",
    name: "Fase 09 — Teletransportador Orbital",
    instruction:
      "O teletransportador principal voltou a funcionar, mas o astronauta precisa ser enviado diretamente ao setor chamado ‘controle’ antes que os alienígenas invadam o núcleo. Posicione o item usando o nome de uma área da grade.",
    modules: [
      {
        id: "teleport-astronaut",
        label: "Astronauta Teletransportado",
        type: ModuleTypes.ASTRONAUT,
        initialPosition: {
          gridRow: "5",
          gridColumn: "1",
        },
      },
      {
        id: "control-sector",
        label: "Setor Controle",
        type: ModuleTypes.CONTROL_SECTOR,
        initialPosition: {
          gridRow: "2",
          gridColumn: "3 / 5",
        },
      },
    ],
    rules: [
      {
        className: "teleport-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-area",
            value: "",
            expectedValue: "controle",
          },
        ],
      },
    ],
  },
  {
    id: "phase-grid-area-final-defense",
    name: "Fase 10 — A Última Defesa da Tezza-1",
    instruction:
      "SIRENES ATIVADAS. A estação inteira está em colapso. O astronauta, os turistas espaciais e os robôs de manutenção precisam ocupar posições exatas enquanto o módulo de comando inicia a autodestruição do núcleo alienígena. Use grid-area para transformar o astronauta em uma zona de defesa, ocupando da linha 1 à linha 3 e da coluna 2 à coluna 4.",
    modules: [
      {
        id: "final-defense-astronaut",
        label: "Astronauta de Defesa",
        type: ModuleTypes.ASTRONAUT,
        initialPosition: {
          gridRow: "4",
          gridColumn: "5",
        },
      },
      {
        id: "alien-core",
        label: "Núcleo Alienígena",
        type: ModuleTypes.ALIEN_CORE,
        initialPosition: {
          gridRow: "1",
          gridColumn: "3",
        },
      },
      {
        id: "civilian-pod",
        label: "Cápsula Civil",
        type: ModuleTypes.CIVILIAN_POD,
        initialPosition: {
          gridRow: "5",
          gridColumn: "1",
        },
      },
    ],
    rules: [
      {
        className: "final-defense-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-area",
            value: "",
            expectedValue: "1 / 2 / 3 / 4",
          },
        ],
      },
    ],
  },
];
