const WebSocket = require("ws");
const { Game, PLAYER_1, PLAYER_2 } = require("../game/game");
const { getBotMove } = require("../bot/bot");

function startWebSocketServer() {
  const wss = new WebSocket.Server({ port: 8080 });
  console.log("WebSocket server started on ws://localhost:8080");

  // --------------------
  // SERVER STATE
  // --------------------
  let game = null;
  let players = {};
  let waitingPlayer = null;
  let waitingTimer = null;
  let isBotGame = false;

  let disconnectedPlayer = null;
  let reconnectTimer = null;

  // --------------------
  // CONNECTION
  // --------------------
  wss.on("connection", (ws) => {
    console.log("New client connected");

    ws.on("message", (message) => {
      const data = JSON.parse(message);

      if (data.type === "join") {
        handleJoin(ws, data.username);
      }

      if (data.type === "move") {
        handleMove(ws, data.column);
      }
    });

    ws.on("close", () => {
      handleDisconnect(ws);
    });
  });

  // --------------------
  // JOIN LOGIC (ORDER MATTERS)
  // --------------------
  function handleJoin(ws, username) {
    ws.username = username;

    // 1️⃣ RECONNECT HAS HIGHEST PRIORITY
    if (
      game &&
      disconnectedPlayer &&
      disconnectedPlayer.username === username
    ) {
      console.log("Player reconnected:", username);

      clearTimeout(reconnectTimer);
      reconnectTimer = null;

      ws.playerId = disconnectedPlayer.playerId;
      players[
        ws.playerId === PLAYER_1 ? "player1" : "player2"
      ] = ws;

      disconnectedPlayer = null;

      ws.send(JSON.stringify({
        type: "reconnected",
        message: "Reconnected successfully"
      }));

      broadcastGameState();
      return;
    }

    // 2️⃣ FIRST PLAYER → WAIT
    if (!game && !waitingPlayer) {
      waitingPlayer = ws;
      ws.playerId = PLAYER_1;

      ws.send(JSON.stringify({
        type: "waiting",
        message: "Waiting for opponent..."
      }));

      waitingTimer = setTimeout(startBotGame, 10000);
      return;
    }

    // 3️⃣ SECOND PLAYER → PvP GAME
    if (!game && waitingPlayer) {
      clearTimeout(waitingTimer);
      waitingTimer = null;

      game = new Game();
      isBotGame = false;

      players.player1 = waitingPlayer;
      players.player2 = ws;

      players.player1.playerId = PLAYER_1;
      players.player2.playerId = PLAYER_2;

      players.player1.send(JSON.stringify({ type: "joined", playerId: PLAYER_1 }));
      players.player2.send(JSON.stringify({ type: "joined", playerId: PLAYER_2 }));

      waitingPlayer = null;
      broadcastGameState();
      return;
    }

    // 4️⃣ REJECT EXTRA JOINS
    ws.send(JSON.stringify({
      type: "error",
      message: "Game already in progress"
    }));
  }

  // --------------------
  // DISCONNECT LOGIC
  // --------------------
  function handleDisconnect(ws) {
    if (!game || !ws.playerId) return;

    console.log("Player disconnected:", ws.username);

    disconnectedPlayer = {
      playerId: ws.playerId,
      username: ws.username
    };

    Object.values(players).forEach(p => {
      if (p && p !== ws) {
        p.send(JSON.stringify({
          type: "opponent_disconnected",
          message: "Opponent disconnected. Waiting 30s for reconnection."
        }));
      }
    });

    reconnectTimer = setTimeout(() => {
      console.log("Reconnect timeout expired");

      const winner =
        ws.playerId === PLAYER_1 ? PLAYER_2 : PLAYER_1;

      broadcastGameOver(winner);
    }, 30000);
  }

  // --------------------
  // BOT GAME (SAFE)
  // --------------------
  function startBotGame() {
    // ❗ DO NOT start bot if game already exists
    if (game) return;
    if (!waitingPlayer) return;

    console.log("No opponent found. Starting bot game.");

    game = new Game();
    isBotGame = true;

    players.player1 = waitingPlayer;
    players.player1.playerId = PLAYER_1;

    waitingPlayer.send(JSON.stringify({
      type: "bot_joined",
      message: "Bot joined the game"
    }));

    waitingPlayer = null;
    broadcastGameState();
  }

  // --------------------
  // MOVE LOGIC
  // --------------------
  function handleMove(ws, column) {
    if (!game || game.isFinished) return;

    if (ws.playerId !== game.currentTurn) {
      ws.send(JSON.stringify({
        type: "error",
        message: "Not your turn"
      }));
      return;
    }

    try {
      game.dropDisc(column);
      broadcastGameState();

      if (game.isFinished) {
        broadcastGameOver(game.getWinner());
        return;
      }

      // Bot move
      if (isBotGame && game.currentTurn === PLAYER_2) {
        setTimeout(() => {
          const botMove = getBotMove(game);
          game.dropDisc(botMove);
          broadcastGameState();

          if (game.isFinished) {
            broadcastGameOver(game.getWinner());
          }
        }, 500);
      }
    } catch (err) {
      ws.send(JSON.stringify({
        type: "error",
        message: err.message
      }));
    }
  }

  // --------------------
  // BROADCAST HELPERS
  // --------------------
  function broadcastGameState() {
    const payload = JSON.stringify({
      type: "game_state",
      board: game.board,
      currentTurn: game.currentTurn
    });

    Object.values(players).forEach(p => p && p.send(payload));
  }

  function broadcastGameOver(winner) {
    const payload = JSON.stringify({
      type: "game_over",
      winner
    });

    Object.values(players).forEach(p => p && p.send(payload));

    // 🔁 FULL RESET (CRITICAL)
    game = null;
    players = {};
    waitingPlayer = null;
    disconnectedPlayer = null;
    isBotGame = false;

    if (waitingTimer) {
      clearTimeout(waitingTimer);
      waitingTimer = null;
    }

    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  }
}

module.exports = { startWebSocketServer };
