import { act, renderHook } from "@testing-library/react";

import type { GameRule } from "../../../types";
import { useCSSEditor } from "./useCssEditor";

const rules: GameRule[] = [
  {
    className: "lost-astronaut",
    editable: true,
    inputs: [
      {
        property: "grid-column-start",
        value: "",
        expectedValue: "4",
      },
    ],
  },
  {
    className: "energy-module",
    editable: false,
    inputs: [
      {
        property: "grid-column-start",
        value: "5",
        expectedValue: "5",
      },
    ],
  },
];

describe("useCSSEditor", () => {
  it("should expose normalized rules, grouped rules, and line numbers", () => {
    const { result } = renderHook(() => useCSSEditor(rules, jest.fn()));

    const editor = result.current;

    expect(editor.normalizedRules).toHaveLength(10);
    expect(editor.groupedRules["lost-astronaut"]?.[0]?.rule).toEqual(rules[0]);
    expect(editor.groupedRules["energy-module"]?.[0]?.rule).toEqual(rules[1]);
    expect(editor.firstEditableIndex).toBe(0);
    expect(editor.lineNumbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("should expose no editable index when all rules are readonly", () => {
    const readonlyRules = rules.map((rule) => ({
      ...rule,
      editable: false,
    }));
    const { result } = renderHook(() => useCSSEditor(readonlyRules, jest.fn()));

    const firstEditableIndex = result.current.firstEditableIndex;

    expect(firstEditableIndex).toBeNull();
  });

  it("should call onChange with the updated rule list", () => {
    const handleChange = jest.fn();
    const updatedRule: GameRule = {
      ...rules[0],
      inputs: [
        {
          property: "grid-column-start",
          value: "4",
          expectedValue: "4",
        },
      ],
    };
    const { result } = renderHook(() => useCSSEditor(rules, handleChange));

    act(() => {
      result.current.updateRule(0, updatedRule);
    });

    expect(handleChange).toHaveBeenCalledWith([updatedRule, rules[1]]);
  });

  it("should focus the first empty ref when it is available", () => {
    const focus = jest.fn();

    renderHook(() => {
      const editor = useCSSEditor(rules, jest.fn());
      editor.firstEmptyRef.current = {
        focus,
      } as unknown as HTMLDivElement;

      return editor;
    });

    expect(focus).toHaveBeenCalledTimes(1);
  });

  it("should ignore empty padded rules when grouping by class", () => {
    const { result } = renderHook(() => useCSSEditor([], jest.fn()));

    const editor = result.current;

    expect(editor.normalizedRules).toHaveLength(10);
    expect(editor.groupedRules).toEqual({});
    expect(editor.firstEditableIndex).toBeNull();
  });
});
