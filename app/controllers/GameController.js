const GameService = require("../services/GameService");

class GameController {
  constructor(gameService = new GameService(), io = null) {
    this.gameService = gameService;
    this.io = io;
  }

  emitGameData() {
    if (this.io) {
      this.io.emit("game:data", this.gameService.getGameData());
    }
  }

  getScreen(req, res) {
    return res.render("home-screen", {
      gameData: this.gameService.getGameData(),
    });
  }

  getGameData(req, res) {
    return res.json({
      success: true,
      data: this.gameService.getGameData(),
    });
  }

  openCard(req, res) {
    const { cardId } = req.body;
    const data = this.gameService.openCard(cardId);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Card not found or already opened",
      });
    }

    this.emitGameData();

    return res.json({ success: true, data });
  }

  answerCorrect(req, res) {
    const { teamId } = req.body;
    const data = this.gameService.answerCorrect(teamId);

    if (!data) {
      return res.status(400).json({
        success: false,
        message: "Invalid team or card",
      });
    }

    this.emitGameData();

    return res.json({ success: true, data });
  }

  answerWrong(req, res) {
    const data = this.gameService.answerWrong();

    this.emitGameData();

    return res.json({ success: true, data });
  }

  stealCorrect(req, res) {
    const data = this.gameService.stealCorrect();

    this.emitGameData();

    return res.json({ success: true, data });
  }

  stealWrong(req, res) {
    const data = this.gameService.stealWrong();

    this.emitGameData();

    return res.json({ success: true, data });
  }

  closeCard(req, res) {
    const data = this.gameService.closeCard();

    this.emitGameData();

    return res.json({ success: true, data });
  }

  resetGame(req, res) {
    const data = this.gameService.resetGame();

    this.emitGameData();

    return res.json({ success: true, data });
  }

  updateScore(req, res) {
    const { teamId, points } = req.body;
    const data = this.gameService.updateScore(teamId, points);

    if (!data) {
      return res.status(400).json({
        success: false,
        message: "Invalid team",
      });
    }

    this.emitGameData();

    return res.json({ success: true, data });
  }

  joinTeam(req, res) {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Team name is required",
      });
    }

    const team = this.gameService.joinTeam(name.trim());

    this.emitGameData();

    return res.json({
      success: true,
      data: {
        team,
        game: this.gameService.getGameData(),
      },
    });
  }

  buzz(req, res) {
    const { teamId } = req.body;
    const data = this.gameService.buzz(teamId);

    this.emitGameData();

    return res.json({ success: true, data });
  }

  setCurrentTeam(req, res) {
    const { teamId } = req.body;

    console.log("received teamId: ", teamId);

    const data = this.gameService.setCurrentTeam(teamId);

    this.emitGameData();

    return res.json({
      success: true,
      data,
    });
  }
}

module.exports = GameController;
