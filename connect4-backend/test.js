const { Game, PLAYER_1, PLAYER_2 } = require("./game/game");
const { getBotMove } = require("./bot/bot");

// Create a new game
const game = new Game();

console.log("Game started");
printBoard(game.board);

// Simulate a few moves
try {
  console.log("\nPlayer 1 plays column 3");
  game.dropDisc(3);
  printBoard(game.board);

  console.log("\nBot thinking...");
  const botMove = getBotMove(game);
  console.log(`Bot plays column ${botMove}`);
  game.dropDisc(botMove);
  printBoard(game.board);

  console.log("\nPlayer 1 plays column 3");
  game.dropDisc(3);
  printBoard(game.board);

  console.log("\nBot thinking...");
  const botMove2 = getBotMove(game);
  console.log(`Bot plays column ${botMove2}`);
  game.dropDisc(botMove2);
  printBoard(game.board);

  if (game.isFinished) {
    console.log("\nGame finished!");
    console.log("Winner:", game.getWinner());
  }
} catch (err) {
  console.error("Error:", err.message);
}

// Utility to print board in readable format
function printBoard(board) {
  console.log("\nBoard state:");
  for (let row = board.length - 1; row >= 0; row--) {
    console.log(board[row].join(" "));
  }
}
