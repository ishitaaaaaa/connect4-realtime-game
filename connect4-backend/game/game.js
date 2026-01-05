// backend/game/game.js

const ROWS = 6;
const COLUMNS = 7;

const EMPTY = 0;
const PLAYER_1 = 1;
const PLAYER_2 = 2;

class Game {
  constructor() {
    // Create a 6x7 board filled with EMPTY (0)
    this.board = Array.from({ length: ROWS }, () =>
      Array(COLUMNS).fill(EMPTY)
    );

    this.currentTurn = PLAYER_1;
    this.movesPlayed = 0;
    this.isFinished = false;
    this.winner = EMPTY;
  }

  dropDisc(column) {
    // 1. Validate game state
    if (this.isFinished) {
      throw new Error("Game is already finished");
    }

    // 2. Validate column
    if (column < 0 || column >= COLUMNS) {
      throw new Error("Invalid column");
    }

    // 3. Apply gravity (find lowest empty row)
    for (let row = 0; row < ROWS; row++) {
      if (this.board[row][column] === EMPTY) {
        // Place disc
        this.board[row][column] = this.currentTurn;
        this.movesPlayed++;

        // 4. Check win
        if (this.checkWin(row, column, this.currentTurn)) {
          this.isFinished = true;
          this.winner = this.currentTurn;
        }
        // 5. Check draw
        else if (this.movesPlayed === ROWS * COLUMNS) {
          this.isFinished = true;
        }
        // 6. Switch turn
        else {
          this.switchTurn();
        }

        return { row, column };
      }
    }

    // Column is full
    throw new Error("Column is full");
  }

  switchTurn() {
    this.currentTurn =
      this.currentTurn === PLAYER_1 ? PLAYER_2 : PLAYER_1;
  }

  checkWin(row, column, player) {
    const directions = [
      [0, 1],   // horizontal
      [1, 0],   // vertical
      [1, 1],   // diagonal \
      [1, -1],  // diagonal /
    ];

    for (const [dRow, dCol] of directions) {
      const count =
        this.countInDirection(row, column, dRow, dCol, player) +
        this.countInDirection(row, column, -dRow, -dCol, player) -
        1;

      if (count >= 4) {
        return true;
      }
    }

    return false;
  }

  countInDirection(row, column, dRow, dCol, player) {
    let count = 0;
    let r = row;
    let c = column;

    while (
      r >= 0 &&
      r < ROWS &&
      c >= 0 &&
      c < COLUMNS &&
      this.board[r][c] === player
    ) {
      count++;
      r += dRow;
      c += dCol;
    }

    return count;
  }

  getWinner() {
    return this.winner;
  }

  isDraw() {
    return this.isFinished && this.winner === EMPTY;
  }
}

module.exports = {
  Game,
  ROWS,
  COLUMNS,
  EMPTY,
  PLAYER_1,
  PLAYER_2,
};
