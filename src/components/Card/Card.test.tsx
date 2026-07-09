import { screen } from "@testing-library/react";

import { Card } from ".";
import { renderWithProviders } from "../../test/renderWithProviders";

describe("Card", () => {
  it("should render the provided content", () => {
    renderWithProviders(
      <Card>
        <h2>Resumo da missão</h2>
        <p>Use grid-template-columns para organizar os painéis.</p>
      </Card>,
    );

    const heading = screen.getByRole("heading", {
      name: /resumo da missão/i,
    });

    expect(heading).toBeInTheDocument();
    expect(
      screen.getByText(/use grid-template-columns para organizar os painéis/i),
    ).toBeInTheDocument();
  });
});
