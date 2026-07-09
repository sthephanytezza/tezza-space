import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../test/renderWithProviders";
import { initialState, useGame } from "../GameContext";
import { GameProvider } from "./GameProvider";

const GameStateConsumer = () => {
  const { state, dispatch } = useGame();
  const currentPhase = state.phases[state.currentPhaseIndex];
  const firstPhase = state.phases[0];
  const firstRule = firstPhase?.rules[0];
  const firstInput = firstRule?.inputs[0];

  return (
    <section aria-label="Estado do jogo">
      <h1>{currentPhase?.name}</h1>
      <p>{`Fase atual: ${state.currentPhaseIndex + 1}`}</p>
      <p>{`Fases concluídas: ${state.completedPhaseIds.length}`}</p>
      <p>{`Valor atual: ${firstInput?.value || "vazio"}`}</p>

      <button
        type="button"
        onClick={() => {
          dispatch({
            type: "SET_PHASE",
            payload: 1,
          });
        }}
      >
        Ir para fase 2
      </button>

      <button
        type="button"
        onClick={() => {
          dispatch({
            type: "SET_PHASE_COMPLETED",
            payload: {
              phaseId: firstPhase?.id ?? "",
              completed: true,
            },
          });
        }}
      >
        Concluir fase atual
      </button>

      <button
        type="button"
        onClick={() => {
          dispatch({
            type: "UPDATE_RULE_INPUT",
            payload: {
              phaseId: firstPhase?.id ?? "",
              className: firstRule?.className ?? "",
              inputIndex: 0,
              property: firstInput?.property ?? "",
              value: firstInput?.expectedValue ?? "",
            },
          });
        }}
      >
        Aplicar resposta correta
      </button>
    </section>
  );
};

describe("GameProvider", () => {
  it("should initialize consumers with the initial game state", () => {
    renderWithProviders(<GameStateConsumer />);

    const region = screen.getByRole("region", {
      name: /estado do jogo/i,
    });

    expect(region).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /fase 01/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/fase atual: 1/i)).toBeInTheDocument();
    expect(screen.getByText(/fases concluídas: 0/i)).toBeInTheDocument();
    expect(screen.getByText(/valor atual: vazio/i)).toBeInTheDocument();
  });

  it("should update the visible state when a consumer dispatches SET_PHASE", async () => {
    const user = userEvent.setup();

    renderWithProviders(<GameStateConsumer />);

    const nextPhaseButton = screen.getByRole("button", {
      name: /ir para fase 2/i,
    });

    await user.click(nextPhaseButton);

    expect(
      screen.getByRole("heading", {
        name: /fase 02/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/fase atual: 2/i)).toBeInTheDocument();
  });

  it("should update the visible completion state when a consumer dispatches SET_PHASE_COMPLETED", async () => {
    const user = userEvent.setup();

    renderWithProviders(<GameStateConsumer />);

    const completePhaseButton = screen.getByRole("button", {
      name: /concluir fase atual/i,
    });

    await user.click(completePhaseButton);

    expect(screen.getByText(/fases concluídas: 1/i)).toBeInTheDocument();
  });

  it("should update the visible rule value when a consumer dispatches UPDATE_RULE_INPUT", async () => {
    const user = userEvent.setup();
    const expectedValue =
      initialState.phases[0]?.rules[0]?.inputs[0]?.expectedValue;

    renderWithProviders(<GameStateConsumer />);

    const applyAnswerButton = screen.getByRole("button", {
      name: /aplicar resposta correta/i,
    });

    await user.click(applyAnswerButton);

    expect(
      screen.getByText(`Valor atual: ${expectedValue}`),
    ).toBeInTheDocument();
  });

  it("should render children when using the provider directly", () => {
    render(
      <GameProvider>
        <p>Conteúdo protegido pelo provider</p>
      </GameProvider>,
    );

    const content = screen.getByText(/conteúdo protegido pelo provider/i);

    expect(content).toBeInTheDocument();
  });
});
