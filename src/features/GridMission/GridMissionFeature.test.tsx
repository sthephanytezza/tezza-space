import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../test/renderWithProviders";
import type { GameRule, Module } from "../../types";
import { GridMissionFeature } from "./GridMissionFeature";

jest.mock("./components/SpaceStation/SpaceStation", () => {
  const React = jest.requireActual<typeof import("react")>("react");

  type MockSpaceStationGridProps = {
    title?: string;
    rules: GameRule[];
    modules: Module[];
    showHint?: boolean;
    onCompletionChange?: (completed: boolean) => void;
  };

  const isRuleComplete = (rule: GameRule) =>
    rule.inputs.every(
      (input) =>
        input.expectedValue.trim().length > 0 &&
        input.value.trim() === input.expectedValue.trim(),
    );

  const SpaceStationGrid = ({
    title = "Tabuleiro orbital",
    rules,
    modules,
    showHint = false,
    onCompletionChange,
  }: MockSpaceStationGridProps) => {
    const completed = rules.length > 0 && rules.every(isRuleComplete);

    React.useEffect(() => {
      onCompletionChange?.(completed);
    }, [completed, onCompletionChange]);

    return (
      <section aria-label={title}>
        <h2>{title}</h2>
        {showHint && <p>Dica visual ativa</p>}
        <ul aria-label="Módulos renderizados">
          {modules.map((module) => (
            <li key={module.id}>{module.label}</li>
          ))}
        </ul>
        <ul aria-label="Regras aplicadas no tabuleiro">
          {rules.flatMap((rule) =>
            rule.inputs.map((input) => (
              <li key={`${rule.className}-${input.property}`}>
                {`${rule.className} { ${input.property}: ${
                  input.value || "vazio"
                } }`}
              </li>
            )),
          )}
        </ul>
      </section>
    );
  };

  return { SpaceStationGrid };
});

describe("GridMissionFeature user flows", () => {
  it("should start the first mission with visible instructions and a disabled next button", () => {
    renderWithProviders(<GridMissionFeature />);

    const missionTitle = screen.getByRole("heading", {
      name: /fase 01/i,
    });
    const renderedModules = screen.getByRole("list", {
      name: /módulos renderizados/i,
    });
    const nextButton = screen.getByRole("button", {
      name: /próxima fase/i,
    });

    expect(missionTitle).toBeInTheDocument();
    expect(
      screen.getByText(/mova o astronauta para começar na coluna 4/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", {
        name: /tabuleiro orbital/i,
      }),
    ).toBeInTheDocument();
    expect(
      within(renderedModules).getByText(/astronauta perdido/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/complete as regras/i)).toBeInTheDocument();
    expect(nextButton).toBeDisabled();
  });

  it("should apply the correct CSS value and show success feedback", async () => {
    const user = userEvent.setup();

    renderWithProviders(<GridMissionFeature />);

    const cssValueInput = screen.getByLabelText(
      /valor de grid-column-start para lost-astronaut/i,
    );

    await user.type(cssValueInput, "4");

    await screen.findByText(/regra aplicada com sucesso/i);

    expect(
      screen.getByText(/lost-astronaut \{ grid-column-start: 4 \}/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/regra aplicada com sucesso/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /próxima fase/i,
      }),
    ).toBeEnabled();
  });

  it("should advance to the next mission after completing the current one", async () => {
    const user = userEvent.setup();

    renderWithProviders(<GridMissionFeature />);

    const cssValueInput = screen.getByLabelText(
      /valor de grid-column-start para lost-astronaut/i,
    );

    await user.type(cssValueInput, "4");
    await screen.findByText(/regra aplicada com sucesso/i);

    const nextButton = screen.getByRole("button", {
      name: /próxima fase/i,
    });

    await user.click(nextButton);

    expect(
      screen.getByRole("heading", {
        name: /fase 02/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/valor de grid-row-start para reactor-astronaut/i),
    ).toBeInTheDocument();
  });

  it("should keep the mission incomplete when the CSS value is incorrect", async () => {
    const user = userEvent.setup();

    renderWithProviders(<GridMissionFeature />);

    const cssValueInput = screen.getByLabelText(
      /valor de grid-column-start para lost-astronaut/i,
    );
    const nextButton = screen.getByRole("button", {
      name: /próxima fase/i,
    });

    await user.type(cssValueInput, "3");

    expect(
      screen.getByText(/lost-astronaut \{ grid-column-start: 3 \}/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/parcial/i)).toBeInTheDocument();
    expect(screen.getByText(/complete as regras/i)).toBeInTheDocument();
    expect(nextButton).toBeDisabled();
  });

  it("should display hint and solution feedback when requested by the user", async () => {
    const user = userEvent.setup();

    renderWithProviders(<GridMissionFeature />);

    const hintButton = screen.getByRole("button", {
      name: /dica/i,
    });
    const solutionButton = screen.getByRole("button", {
      name: /solução/i,
    });

    await user.click(hintButton);
    await user.click(solutionButton);

    expect(
      screen.getByRole("button", {
        name: /ocultar dica/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /ocultar solução/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/dica visual ativa/i)).toBeInTheDocument();
    expect(screen.getByText(/\/\* digite: 4 \*\//i)).toBeInTheDocument();
  });

  it("should reset hint and solution visibility when advancing to the next mission", async () => {
    const user = userEvent.setup();

    renderWithProviders(<GridMissionFeature />);

    const hintButton = screen.getByRole("button", {
      name: /dica/i,
    });
    const solutionButton = screen.getByRole("button", {
      name: /solução/i,
    });
    const cssValueInput = screen.getByLabelText(
      /valor de grid-column-start para lost-astronaut/i,
    );

    await user.click(hintButton);
    await user.click(solutionButton);
    await user.type(cssValueInput, "4");
    await screen.findByText(/regra aplicada com sucesso/i);

    const nextButton = screen.getByRole("button", {
      name: /próxima fase/i,
    });

    await user.click(nextButton);

    expect(
      screen.getByRole("heading", {
        name: /fase 02/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /^dica$/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /^solução$/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/dica visual ativa/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\/\* digite: 1 \*\//i)).not.toBeInTheDocument();
  });
});
