📘 Project Overview (Detailed – Bullet Format)

Developed a real-time, backend-driven implementation of the classic Connect 4 (4 in a Row) game.

Designed the system to support player vs player and player vs bot gameplay.

Implemented all game rules and validations server-side, making the backend the single source of truth.

Focused on real-world backend engineering concepts such as matchmaking, fault tolerance, and state management.

🎮 Game Logic & Rules

Implemented a standard 7×6 Connect 4 board.

Enforced gravity-based disc placement (discs fall to the lowest available cell in a column).

Validated every move on the server to prevent invalid or cheating actions.

Implemented win detection for:

Horizontal connections

Vertical connections

Diagonal connections (both directions)

Implemented draw detection when the board is completely filled without a winner.

Enforced strict turn-based gameplay between players.

🌐 Real-Time Multiplayer System

Built a real-time multiplayer server using WebSockets.

Maintained persistent WebSocket connections for low-latency communication.

Broadcasted game state updates to all players after every move.

Ensured both players always see a consistent and synchronized board state.

Prevented out-of-turn moves using server-side validation.

🧍 Matchmaking & Game Flow

Allowed players to join games using a username-based entry system.

Implemented a waiting queue for incoming players.

Automatically started a player vs player game if two players joined within 10 seconds.

Implemented a 10-second timeout after which a competitive bot is assigned if no opponent joins.

Ensured seamless transition from waiting state to active gameplay.

🤖 Competitive Bot Implementation

Designed a non-random, strategic bot opponent.

Bot decision-making logic prioritizes:

Blocking the opponent’s immediate winning move

Playing a winning move if available

Choosing strategically strong board positions

Bot uses the same game engine as human players, ensuring fair and rule-consistent gameplay.

Bot moves are executed automatically when it is the bot’s turn.

🔁 Fault Tolerance & Reconnect Handling

Implemented graceful handling of player disconnects.

Allowed disconnected players to reconnect to the same game within a 30-second window.

Restored the exact game state upon successful reconnection.

Automatically forfeited the game if the player failed to reconnect within 30 seconds.

Prevented duplicate games or inconsistent state during reconnect scenarios.

🖥 Frontend Interface

Built a minimal frontend using HTML, CSS, and Vanilla JavaScript.

Provided an interactive 7×6 game board for disc placement.

Displayed real-time updates including:

Waiting for opponent

Bot joined notification

Turn indicators

Game results (win/loss/draw)

Kept frontend logic minimal, relying entirely on backend for game state.

🧠 System Design Principles

Followed separation of concerns between game logic, networking, bot logic, and UI.

Ensured the backend acts as the authoritative source of truth.

Designed the system to be extensible for future features such as:

Persistent leaderboards

Analytics using Kafka

Database-backed game history

Prioritized clarity, correctness, and robustness over UI styling.

🚀 Summary

Built a production-style real-time system, not a toy project.

Demonstrated skills in:

WebSocket-based communication

Asynchronous event handling

Matchmaking logic

Intelligent automation via bot logic

Fault-tolerant backend design

Project is structured to be easy to run, evaluate, and extend.