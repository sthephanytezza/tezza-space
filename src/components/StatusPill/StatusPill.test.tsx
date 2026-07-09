import { screen } from "@testing-library/react";

import { StatusPill } from ".";
import { renderWithProviders } from "../../test/renderWithProviders";

describe("StatusPill", () => {
  it("should display the inactive status text", () => {
    renderWithProviders(<StatusPill>Missão em andamento</StatusPill>);

    const status = screen.getByText(/missão em andamento/i);

    expect(status).toBeInTheDocument();
  });

  it("should display the active status text", () => {
    renderWithProviders(<StatusPill active>Missão concluída</StatusPill>);

    const status = screen.getByText(/missão concluída/i);

    expect(status).toBeInTheDocument();
  });
});
