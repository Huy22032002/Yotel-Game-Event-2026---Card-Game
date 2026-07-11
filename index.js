const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const { FileUtil, Logger } = require("./app/utils/helpers");

const { PORT } = require("./config/constants");

// Initialize Express app and HTTP server
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Configure view engine and static files
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "view"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Import MVC components
const GameController = require("./app/controllers/GameController");
const TeamService = require("./app/services/TeamService");
const CardService = require("./app/services/CardService");
const GameService = require("./app/services/GameService");

//load game data
const questionData = FileUtil.loadJSON(
  path.join(__dirname, "data", "questions.json"),
);

// Initialize game state
const cards = CardService.initializeCards(questionData);
const teams = TeamService.initializeTeams();

const gameService = new GameService(cards, teams);
const gameController = new GameController(gameService, io);

// setup routes
const RouteConfigs = require("./app/routes/RouteConfigs");
const { log } = require("console");
RouteConfigs.setupRoutes(app, gameController);

// Start the server
// server.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

// socket io
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.emit("game:data", gameService.getGameData());

  socket.on("team:join", ({ teamName }) => {
    if (!teamName || !teamName.trim()) return;

    const team = gameService.joinTeam(teamName.trim(), socket.id);

    socket.emit("team:joined", team);

    io.emit("game:data", gameService.getGameData());
  });

  socket.on("team:buzz", ({ teamId }) => {
    const gameData = gameService.buzz(teamId);

    io.emit("game:data", gameData);
  });

  socket.on("screen:play-media", (media) => {
    io.emit("screen:play-media", media);
  });

  socket.on("screen:stop-media", () => {
    io.emit("screen:stop-media");
  });

  socket.on("screen:reveal-answer", (payload) => {
    io.emit("screen:reveal-answer", payload);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);

    TeamService.disconnectTeamBySocketId(
      gameService.getGameData().teams,
      socket.id,
    );

    io.emit("game:data", gameService.getGameData());
  });
});

// io.on("connection")
// = Server lắng nghe client kết nối lần đầu

// socket.emit(...)
// = Client ↔ Server gửi dữ liệu cho 1 phía cụ thể

// socket.on(...)
// = Lắng nghe một sự kiện được emit

// io.emit(...)
// = Server broadcast dữ liệu realtime cho tất cả client
