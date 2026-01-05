let ws = null;
let currentTurn = null;
let myPlayerId = null;

const boardDiv = document.getElementById("board");
const statusP = document.getElementById("status");
const joinBtn = document.getElementById("joinBtn");

// Create empty board UI
function createBoard() {
  boardDiv.innerHTML = "";
  for (let i = 0; i < 42; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = i;
    cell.onclick = () => handleCellClick(i);
    boardDiv.appendChild(cell);
  }
}

createBoard();

// Handle join
joinBtn.onclick = () => {
  const username = document.getElementById("username").value;
  if (!username) return alert("Enter username");

  ws = new WebSocket("ws://localhost:8080");

  ws.onopen = () => {
    ws.send(JSON.stringify({
      type: "join",
      username
    }));
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    handleServerMessage(data);
  };
};

// Handle server messages
function handleServerMessage(data) {
  if (data.type === "waiting") {
    statusP.innerText = data.message;
  }

  if (data.type === "joined") {
    myPlayerId = data.playerId;
    statusP.innerText = "Game started";
  }

  if (data.type === "bot_joined") {
    statusP.innerText = "Playing vs Bot";
  }

  if (data.type === "reconnected") {
    statusP.innerText = "Reconnected successfully";
  }

  if (data.type === "game_state") {
    currentTurn = data.currentTurn;
    renderBoard(data.board);
    statusP.innerText =
      currentTurn === myPlayerId ? "Your turn" : "Opponent's turn";
  }

  if (data.type === "game_over") {
    if (data.winner === myPlayerId) {
      statusP.innerText = "You won!";
    } else if (data.winner === 0) {
      statusP.innerText = "Draw!";
    } else {
      statusP.innerText = "You lost!";
    }
  }

  if (data.type === "opponent_disconnected") {
    statusP.innerText = data.message;
  }
}

// Render board state
function renderBoard(board) {
  const cells = document.querySelectorAll(".cell");

  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 7; col++) {
      const cellValue = board[row][col];
      const index = (5 - row) * 7 + col;

      cells[index].className = "cell";

      if (cellValue === 1) {
        cells[index].classList.add("player1");
      }
      if (cellValue === 2) {
        cells[index].classList.add("player2");
      }
    }
  }
}

// Handle click
function handleCellClick(index) {
  if (!ws) return;

  const col = index % 7;

  ws.send(JSON.stringify({
    type: "move",
    column: col
  }));
}
