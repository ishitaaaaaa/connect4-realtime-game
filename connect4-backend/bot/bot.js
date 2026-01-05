// backend/bot/bot.js

const {
  Game,
  PLAYER_1,
  PLAYER_2,
  EMPTY,
  COLUMNS,
} = require("../game/game");

/**
 * Main function used by the server to get bot's move
 * @param {Game} game - current game instance
 * @returns {number} column index (0–6)
 */
function getBotMove(game) {
  const botPlayer = game.currentTurn;
  const opponent =
    botPlayer === PLAYER_1 ? PLAYER_2 : PLAYER_1;

  // --------------------------------------------------
  // PRIORITY 1: Can bot win immediately?
  // --------------------------------------------------
  for (let col = 0; col < COLUMNS; col++) {
    if (canWin(game, col, botPlayer)) {
      return col;
    }
  }

  // --------------------------------------------------
  // PRIORITY 2: Can opponent win next move? Block it.
  // --------------------------------------------------
  for (let col = 0; col < COLUMNS; col++) {
    if (canWin(game, col, opponent)) {
      return col;
    }
  }

  // --------------------------------------------------
  // PRIORITY 3: Play strategically (center preference)
  // --------------------------------------------------
  const preferredColumns = [3, 2, 4, 1, 5, 0, 6];

  for (const col of preferredColumns) {
    if (isValidMove(game, col)) {
      return col;
    }
  }

  // --------------------------------------------------
  // Fallback (should never realistically happen)
  // --------------------------------------------------
  return 0;
}

/**
 * Checks if a player can win by playing in a given column
 */
function canWin(game, column, player) {
  if (!isValidMove(game, column)) return false;

  const simulatedGame = cloneGame(game);
  simulatedGame.currentTurn = player;

  try {
    simulatedGame.dropDisc(column);
    return simulatedGame.getWinner() === player;
  } catch (err) {
    return false;
  }
}

/**
 * Checks whether a column can accept a disc
 */
function isValidMove(game, column) {
  // If the top cell is empty, column is not full
  return game.board[game.board.length - 1][column] === EMPTY;
}

/**
 * Creates a deep copy of the game for safe simulation
 */
function cloneGame(game) {
  const newGame = new Game();

  // Deep copy board
  newGame.board = game.board.map(row => [...row]);

  // Copy primitive state
  newGame.currentTurn = game.currentTurn;
  newGame.movesPlayed = game.movesPlayed;
  newGame.isFinished = game.isFinished;
  newGame.winner = game.winner;

  return newGame;
}

module.exports = {
  getBotMove,
};
