import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Button } from ".";
import { renderWithProviders } from "../../test/renderWithProviders";

describe("Button", () => {
  it("should render the button accessible name", () => {
    renderWithProviders(<Button>Verificar resposta</Button>);

    const button = screen.getByRole("button", {
      name: /verificar resposta/i,
    });

    expect(button).toBeInTheDocument();
  });

  it("should call the action when the enabled button is clicked", async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    renderWithProviders(<Button onClick={handleClick}>Dica</Button>);

    const button = screen.getByRole("button", {
      name: /dica/i,
    });

    await user.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("should prevent interaction when disabled", async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    renderWithProviders(
      <Button disabled onClick={handleClick}>
        Próxima missão
      </Button>,
    );

    const button = screen.getByRole("button", {
      name: /próxima missão/i,
    });

    await user.click(button);

    expect(button).toBeDisabled();
    expect(handleClick).not.toHaveBeenCalled();
  });
});
