import { screen } from "@testing-library/react";

import { renderWithProviders } from "../../../../test/renderWithProviders";
import { PlaygroundHeader } from "./PlaygroundHeader";

describe("PlaygroundHeader", () => {
  it("should display the active phase name and progress", () => {
    renderWithProviders(
      <PlaygroundHeader
        phaseName="Painéis solares"
        phaseNumber={1}
        totalPhases={6}
        isComplete={false}
      />,
    );

    const title = screen.getByRole("heading", {
      name: /painéis solares/i,
    });

    expect(title).toBeInTheDocument();
    expect(screen.getByText(/fase 1 de 6/i)).toBeInTheDocument();
    expect(screen.getByText(/missão em andamento/i)).toBeInTheDocument();
  });

  it("should display the completed mission status", () => {
    renderWithProviders(
      <PlaygroundHeader
        phaseName="Módulo de comando"
        phaseNumber={2}
        totalPhases={6}
        isComplete
      />,
    );

    const status = screen.getByText(/missão concluída/i);

    expect(status).toBeInTheDocument();
  });
});
