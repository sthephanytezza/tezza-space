import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../../test/renderWithProviders";
import type { GameRule } from "../../../../types";
import { Console } from "./Console";

const rules: GameRule[] = [
  {
    className: "solar-panel",
    editable: true,
    inputs: [
      {
        property: "grid-column",
        value: "",
        expectedValue: "1 / 3",
      },
    ],
  },
];

const multiLineRules: GameRule[] = [
  {
    className: "solar-panel",
    editable: true,
    inputs: [
      {
        property: "grid-column",
        value: "1",
        expectedValue: "1 / 3",
      },
      {
        property: "grid-row",
        value: "2",
        expectedValue: "2 / 4",
      },
    ],
  },
];

describe("Console", () => {
  it("should display the command console and editable class", () => {
    renderWithProviders(
      <Console currentPhase="phase-1" rules={rules} onChange={jest.fn()} />,
    );

    const heading = screen.getByRole("heading", {
      name: /console de comandos/i,
    });

    expect(heading).toBeInTheDocument();
    expect(screen.getByText(/\.solar-panel/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/valor de grid-column para solar-panel/i),
    ).toBeInTheDocument();
  });

  it("should propagate changes made in the rule input", async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();

    renderWithProviders(
      <Console currentPhase="phase-1" rules={rules} onChange={handleChange} />,
    );

    const input = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );

    await user.type(input, "2");

    expect(handleChange).toHaveBeenCalledWith(
      "solar-panel",
      0,
      "grid-column",
      "2",
    );
  });

  it("should focus the next command line when Enter is pressed", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Console
        currentPhase="phase-1"
        rules={multiLineRules}
        onChange={jest.fn()}
      />,
    );

    const firstInput = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );
    const secondInput = screen.getByLabelText(
      /valor de grid-row para solar-panel/i,
    ) as HTMLInputElement;
    const setSelectionRange = jest.spyOn(secondInput, "setSelectionRange");

    await user.click(firstInput);
    await user.keyboard("{Enter}");

    expect(secondInput).toHaveFocus();
    expect(setSelectionRange).toHaveBeenCalledWith(1, 1);
  });

  it("should keep focus when there is no next command line", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Console currentPhase="phase-1" rules={rules} onChange={jest.fn()} />,
    );

    const input = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );

    await user.click(input);
    await user.keyboard("{Enter}");

    expect(input).toHaveFocus();
  });
});
