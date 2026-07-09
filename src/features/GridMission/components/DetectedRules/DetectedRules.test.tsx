import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../../test/renderWithProviders";
import type { GameRule } from "../../../../types";
import DetectedRules from "./DetectedRules";

const createRule = (overrides: Partial<GameRule> = {}): GameRule => ({
  className: "solar-panel",
  editable: true,
  inputs: [
    {
      property: "grid-column",
      value: "",
      expectedValue: "1 / 3",
    },
  ],
  ...overrides,
});

describe("DetectedRules", () => {
  it("should display the empty state when no rule was detected", () => {
    renderWithProviders(
      <DetectedRules
        rules={[]}
        isComplete={false}
        showHint={false}
        showSolution={false}
        onToggleHint={jest.fn()}
        onToggleSolution={jest.fn()}
      />,
    );

    const region = screen.getByRole("region", {
      name: /regras detectadas/i,
    });

    expect(region).toBeInTheDocument();
    expect(screen.getByText(/nenhuma regra detectada/i)).toBeInTheDocument();
    expect(screen.getByText(/complete as regras/i)).toBeInTheDocument();
  });

  it("should display a partial rule when a value is filled and the mission is not completed", () => {
    const rules = [
      createRule({
        inputs: [
          {
            property: "grid-column",
            value: "1 / 2",
            expectedValue: "1 / 3",
          },
        ],
      }),
    ];

    renderWithProviders(
      <DetectedRules
        rules={rules}
        isComplete={false}
        showHint={false}
        showSolution={false}
        onToggleHint={jest.fn()}
        onToggleSolution={jest.fn()}
      />,
    );

    const ruleName = screen.getByText(/\.solar-panel/i);

    expect(ruleName).toBeInTheDocument();
    expect(screen.getByText(/parcial/i)).toBeInTheDocument();
    expect(screen.getByText(/complete as regras/i)).toBeInTheDocument();
  });

  it("should display success feedback when the rule is complete", () => {
    const rules = [
      createRule({
        inputs: [
          {
            property: "grid-column",
            value: "1 / 3",
            expectedValue: "1 / 3",
          },
        ],
      }),
    ];

    renderWithProviders(
      <DetectedRules
        rules={rules}
        isComplete
        showHint={false}
        showSolution={false}
        onToggleHint={jest.fn()}
        onToggleSolution={jest.fn()}
      />,
    );

    const successFeedback = screen.getByText(/regra aplicada com sucesso/i);

    expect(screen.getByText(/\.solar-panel/i)).toBeInTheDocument();
    expect(screen.getByText(/completo/i)).toBeInTheDocument();
    expect(successFeedback).toBeInTheDocument();
  });

  it("should trigger the hint and solution buttons", async () => {
    const user = userEvent.setup();
    const handleToggleHint = jest.fn();
    const handleToggleSolution = jest.fn();

    renderWithProviders(
      <DetectedRules
        rules={[createRule()]}
        isComplete={false}
        showHint={false}
        showSolution={false}
        onToggleHint={handleToggleHint}
        onToggleSolution={handleToggleSolution}
      />,
    );

    const hintButton = screen.getByRole("button", {
      name: /dica/i,
    });
    const solutionButton = screen.getByRole("button", {
      name: /solução/i,
    });

    await user.click(hintButton);
    await user.click(solutionButton);

    expect(handleToggleHint).toHaveBeenCalledTimes(1);
    expect(handleToggleSolution).toHaveBeenCalledTimes(1);
  });

  it("should communicate when hint and solution are visible", () => {
    renderWithProviders(
      <DetectedRules
        rules={[createRule()]}
        isComplete={false}
        showHint
        showSolution
        onToggleHint={jest.fn()}
        onToggleSolution={jest.fn()}
      />,
    );

    const hintButton = screen.getByRole("button", {
      name: /ocultar dica/i,
    });
    const solutionButton = screen.getByRole("button", {
      name: /ocultar solução/i,
    });

    expect(hintButton).toBeInTheDocument();
    expect(solutionButton).toBeInTheDocument();
  });
});
