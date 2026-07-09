import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../../test/renderWithProviders";
import type { GameRule } from "../../../../types";
import { CssLine } from "./CssLine";

const rule: GameRule = {
  className: "solar-panel",
  editable: true,
  inputs: [
    {
      property: "grid-column",
      value: "",
      expectedValue: "1 / 3",
    },
  ],
};

describe("CssLine", () => {
  it("should render an accessible input to fill the rule value", () => {
    renderWithProviders(
      <CssLine
        currentPhase="phase-1"
        className="solar-panel"
        rule={rule}
        inputIndex={0}
        lineIndex={0}
        editable
        registerRef={jest.fn()}
        onCommit={jest.fn()}
        onCommitNextLine={jest.fn()}
      />,
    );

    const input = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );

    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("placeholder", "valor");
  });

  it("should submit the new value typed by the user", async () => {
    const user = userEvent.setup();
    const handleCommit = jest.fn();

    renderWithProviders(
      <CssLine
        currentPhase="phase-1"
        className="solar-panel"
        rule={rule}
        inputIndex={0}
        lineIndex={0}
        editable
        registerRef={jest.fn()}
        onCommit={handleCommit}
        onCommitNextLine={jest.fn()}
      />,
    );

    const input = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );

    await user.type(input, "1");

    expect(handleCommit).toHaveBeenCalledWith(
      "solar-panel",
      0,
      "grid-column",
      "1",
    );
  });

  it("should prevent editing when the line is not editable", async () => {
    const user = userEvent.setup();
    const handleCommit = jest.fn();

    renderWithProviders(
      <CssLine
        currentPhase="phase-1"
        className="solar-panel"
        rule={rule}
        inputIndex={0}
        lineIndex={0}
        editable={false}
        registerRef={jest.fn()}
        onCommit={handleCommit}
        onCommitNextLine={jest.fn()}
      />,
    );

    const input = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );

    await user.type(input, "1 / 3");

    expect(input).toBeDisabled();
    expect(handleCommit).not.toHaveBeenCalled();
  });

  it("should display a hint when the line is editable and the value is still incorrect", () => {
    renderWithProviders(
      <CssLine
        currentPhase="phase-1"
        className="solar-panel"
        rule={rule}
        inputIndex={0}
        lineIndex={0}
        editable
        showHint
        registerRef={jest.fn()}
        onCommit={jest.fn()}
        onCommitNextLine={jest.fn()}
      />,
    );

    const hint = screen.getByText(/\/\* digite: 1 \/ 3 \*\//i);

    expect(hint).toBeInTheDocument();
    expect(
      screen.getByLabelText(/valor de grid-column para solar-panel/i),
    ).toHaveAccessibleDescription(/digite: 1 \/ 3/i);
  });

  it("should move to the next line when Enter is pressed", async () => {
    const user = userEvent.setup();
    const handleCommitNextLine = jest.fn();

    renderWithProviders(
      <CssLine
        currentPhase="phase-1"
        className="solar-panel"
        rule={rule}
        inputIndex={0}
        lineIndex={2}
        editable
        registerRef={jest.fn()}
        onCommit={jest.fn()}
        onCommitNextLine={handleCommitNextLine}
      />,
    );

    const input = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );

    await user.click(input);
    await user.keyboard("{Enter}");

    expect(handleCommitNextLine).toHaveBeenCalledWith(2);
  });

  it("should move to the next line when Tab is pressed", async () => {
    // Arrange
    const user = userEvent.setup();
    const handleCommitNextLine = jest.fn();

    renderWithProviders(
      <CssLine
        currentPhase="phase-1"
        className="solar-panel"
        rule={rule}
        inputIndex={0}
        lineIndex={1}
        editable
        registerRef={jest.fn()}
        onCommit={jest.fn()}
        onCommitNextLine={handleCommitNextLine}
      />,
    );

    const input = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );

    // Act
    await user.click(input);
    await user.keyboard("{Tab}");

    // Assert
    expect(handleCommitNextLine).toHaveBeenCalledWith(1);
  });

  it("should ignore key navigation when the line is not editable", () => {
    // Arrange
    const handleCommitNextLine = jest.fn();

    renderWithProviders(
      <CssLine
        currentPhase="phase-1"
        className="solar-panel"
        rule={rule}
        inputIndex={0}
        lineIndex={0}
        editable={false}
        registerRef={jest.fn()}
        onCommit={jest.fn()}
        onCommitNextLine={handleCommitNextLine}
      />,
    );

    const input = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );

    // Act
    fireEvent.keyDown(input, {
      key: "Enter",
    });

    // Assert
    expect(handleCommitNextLine).not.toHaveBeenCalled();
  });

  it("should ignore value changes when the line is not editable", () => {
    // Arrange
    const handleCommit = jest.fn();

    renderWithProviders(
      <CssLine
        currentPhase="phase-1"
        className="solar-panel"
        rule={rule}
        inputIndex={0}
        lineIndex={0}
        editable={false}
        registerRef={jest.fn()}
        onCommit={handleCommit}
        onCommitNextLine={jest.fn()}
      />,
    );

    const input = screen.getByLabelText(
      /valor de grid-column para solar-panel/i,
    );

    // Act
    fireEvent.change(input, {
      target: {
        value: "1 / 3",
      },
    });

    // Assert
    expect(handleCommit).not.toHaveBeenCalled();
  });
});
