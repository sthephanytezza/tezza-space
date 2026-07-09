import { screen } from "@testing-library/react";

import { ModuleTypes } from "../../../../constants/moduleTypes";
import { renderWithProviders } from "../../../../test/renderWithProviders";
import type { GameRule, ParsedCSS } from "../../../../types";
import { SpaceStationGrid, type Module } from "./SpaceStation";

const modules: Module[] = [
  {
    id: "lost-astronaut",
    label: "Astronauta Perdido",
    type: ModuleTypes.ASTRONAUT,
    initialPosition: {
      gridRow: "1",
      gridColumn: "1",
    },
    alignSelf: "center",
    render: <span>astro icon</span>,
  },
  {
    id: "solar-panel",
    label: "Painel Solar",
    type: ModuleTypes.SOLAR,
    initialPosition: {
      gridRow: "2",
      gridColumn: "2",
    },
    render: <span>solar icon</span>,
  },
  {
    id: "empty-module",
    label: "Módulo Sem Ícone",
    type: ModuleTypes.POWER_CORE,
    initialPosition: {
      gridRow: "3",
      gridColumn: "3",
    },
  },
];

describe("SpaceStationGrid", () => {
  it("should render the orbital board with accessible player modules", () => {
    const rules: GameRule[] = [
      {
        className: "lost-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-column-start",
            value: "2",
            expectedValue: "4",
          },
        ],
      },
    ];
    const currentStyles: ParsedCSS = {};

    const { container } = renderWithProviders(
      <SpaceStationGrid
        rules={rules}
        modules={modules}
        styles={currentStyles}
        showHint
      />,
    );

    expect(screen.getByRole("grid")).toBeInTheDocument();
    expect(
      screen.getByRole("gridcell", {
        name: /astronauta perdido/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("gridcell", {
        name: /painel solar/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("gridcell", {
        name: /módulo sem ícone/i,
      }),
    ).toBeInTheDocument();
    expect(container.querySelector("#board")).toHaveAttribute(
      "data-hint",
      "true",
    );
  });

  it("should apply initial alignSelf when the player container has no align-items rule", () => {
    const rules: GameRule[] = [];
    const currentStyles: ParsedCSS = {};

    renderWithProviders(
      <SpaceStationGrid
        rules={rules}
        modules={[modules[0]!]}
        styles={currentStyles}
      />,
    );

    const playerModule = screen.getByRole("gridcell", {
      name: /astronauta perdido/i,
    });

    expect(playerModule.parentElement).toHaveStyle({
      alignSelf: "center",
    });
  });

  it("should not apply initial alignSelf when the player container has align-items", () => {
    const rules: GameRule[] = [
      {
        className: "station",
        editable: true,
        inputs: [
          {
            property: "align-items",
            value: "center",
            expectedValue: "center",
          },
        ],
      },
    ];
    const currentStyles: ParsedCSS = {};

    renderWithProviders(
      <SpaceStationGrid
        rules={rules}
        modules={[modules[0]!]}
        styles={currentStyles}
      />,
    );

    const playerModule = screen.getByRole("gridcell", {
      name: /astronauta perdido/i,
    });

    expect(playerModule.parentElement).not.toHaveStyle({
      alignSelf: "center",
    });
  });

  it("should mark slots when player modules overlap", () => {
    const overlappingModules: Module[] = [
      modules[0]!,
      {
        ...modules[1]!,
        initialPosition: {
          gridRow: "1",
          gridColumn: "1",
        },
      },
    ];
    const rules: GameRule[] = [];
    const currentStyles: ParsedCSS = {};

    const { container } = renderWithProviders(
      <SpaceStationGrid
        rules={rules}
        modules={overlappingModules}
        styles={currentStyles}
      />,
    );

    expect(container.querySelector(".moduleSlot")).toBeInTheDocument();
  });

  it("should render grid template area layers when a solution area exists", () => {
    const rules: GameRule[] = [
      {
        className: "lost-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-area",
            value: "",
            expectedValue: "energy",
          },
          {
            property: "grid-template-areas",
            value: "",
            expectedValue: '"energy ."',
          },
        ],
      },
    ];
    const currentStyles: ParsedCSS = {};

    const { container } = renderWithProviders(
      <SpaceStationGrid
        rules={rules}
        modules={modules}
        styles={currentStyles}
      />,
    );

    expect(
      container.querySelectorAll('[data-area="energy"]').length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("gridcell", {
        name: /astronauta perdido/i,
      }),
    ).toBeInTheDocument();
  });

  it("should render player grid template areas when the current value is filled", () => {
    const rules: GameRule[] = [
      {
        className: "lost-astronaut",
        editable: true,
        inputs: [
          {
            property: "grid-template-areas",
            value: '"energy ."',
            expectedValue: '"energy ."',
          },
        ],
      },
    ];
    const currentStyles: ParsedCSS = {};

    const { container } = renderWithProviders(
      <SpaceStationGrid
        rules={rules}
        modules={modules}
        styles={currentStyles}
      />,
    );

    expect(
      container.querySelectorAll('[data-area="energy"]').length,
    ).toBeGreaterThan(1);
  });

  it("should omit editable module classes when a container rule controls the grid", () => {
    const rules: GameRule[] = [
      {
        className: "station",
        editable: true,
        inputs: [
          {
            property: "gap",
            value: "8px",
            expectedValue: "12px",
          },
        ],
      },
    ];
    const currentStyles: ParsedCSS = {};

    renderWithProviders(
      <SpaceStationGrid
        rules={rules}
        modules={[modules[0]!]}
        styles={currentStyles}
      />,
    );

    const playerModule = screen.getByRole("gridcell", {
      name: /astronauta perdido/i,
    });

    expect(playerModule.className).not.toContain("editableModule");
  });
});
