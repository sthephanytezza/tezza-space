import { screen } from "@testing-library/react";

import { renderWithProviders } from "../../../../test/renderWithProviders";
import { MissionInstructions } from "./MissionInstructions";

describe("MissionInstructions", () => {
  it("should display the default title and mission description", () => {
    renderWithProviders(
      <MissionInstructions description="Alinhe os painéis solares usando CSS Grid." />,
    );

    const title = screen.getByRole("heading", {
      name: /instruções da missão/i,
    });

    expect(title).toBeInTheDocument();
    expect(
      screen.getByText(/alinhe os painéis solares usando css grid/i),
    ).toBeInTheDocument();
  });

  it("should display a custom title when provided", () => {
    renderWithProviders(
      <MissionInstructions
        title="Objetivo"
        description="Configure as colunas da estação."
      />,
    );

    const title = screen.getByRole("heading", {
      name: /objetivo/i,
    });

    expect(title).toBeInTheDocument();
    expect(
      screen.getByText(/configure as colunas da estação/i),
    ).toBeInTheDocument();
  });
});
