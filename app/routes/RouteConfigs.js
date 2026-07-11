const express = require("express");

class RouteConfigs {
  static setupRoutes(app, gameController) {
    const router = express.Router();

    router.get("/", (req, res) => res.redirect("/home-screen"));
    router.get("/home-screen", (req, res) =>
      gameController.getScreen(req, res),
    );

    router.get("/api/game-data", (req, res) =>
      gameController.getGameData(req, res),
    );

    router.post("/api/game/reset", (req, res) =>
      gameController.resetGame(req, res),
    );

    router.post("/api/cards/open", (req, res) =>
      gameController.openCard(req, res),
    );
    router.post("/api/cards/close", (req, res) =>
      gameController.closeCard(req, res),
    );

    router.post("/api/answer/correct", (req, res) =>
      gameController.answerCorrect(req, res),
    );
    router.post("/api/answer/wrong", (req, res) =>
      gameController.answerWrong(req, res),
    );

    router.post("/api/steal/correct", (req, res) =>
      gameController.stealCorrect(req, res),
    );
    router.post("/api/steal/wrong", (req, res) =>
      gameController.stealWrong(req, res),
    );

    router.post("/api/score/update", (req, res) =>
      gameController.updateScore(req, res),
    );
    router.post("/api/team/join", (req, res) =>
      gameController.joinTeam(req, res),
    );
    router.post("/api/buzz", (req, res) => gameController.buzz(req, res));

    router.post("/api/team/current", (req, res) =>
      gameController.setCurrentTeam(req, res),
    );

    router.get("/player-screen", (req, res) => res.render("player-screen"));

    //screen display only
    app.get("/screen", (req, res) => {
      res.render("view");
    });

    app.use(router);
  }
}

module.exports = RouteConfigs;
