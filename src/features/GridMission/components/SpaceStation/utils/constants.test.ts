import { NUM_COLS, NUM_ROWS, TOTAL_CELLS } from "./constants";

describe("SpaceStation constants", () => {
  it("should expose a fixed 5 by 5 board size", () => {
    const expectedColumns = 5;
    const expectedRows = 5;

    const boardSize = {
      columns: NUM_COLS,
      rows: NUM_ROWS,
      cells: TOTAL_CELLS,
    };

    expect(boardSize).toEqual({
      columns: expectedColumns,
      rows: expectedRows,
      cells: expectedColumns * expectedRows,
    });
  });
});
