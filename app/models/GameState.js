class GameState {
  constructor() {
    this.teams = [];
    this.cards = [];
    this.currentCard = null;
    this.currentTeam = null;
    this.started = false;
    //for real time
    this.phase = "waiting";
    this.timeLeft = 0;
    this.useCardIds = [];
    this.winner = null;
  }

  addTeam(team) {
    this.teams.push(team);
  }

  addCard(card) {
    this.cards.push(card);
  }

  startGame() {
    this.started = true;
  }

  resetGame() {
    this.cards.forEach((card) => card.reset());
    this.teams.forEach((team) => team.resetScore());
    this.currentCard = null;
    this.currentTeam = null;
    this.started = false;
  }

  selectCard(cardId) {
    const card = this.cards.find((c) => c.id === cardId);
    if (!card) return null;

    this.currentCard = card;
    return card;
  }

  toJSON() {
    return {
      teams: this.teams.map((team) => team.toJSON()),
      cards: this.cards.map((card) => card.toJSON()),
      currentCard: this.currentCard ? this.currentCard.toJSON() : null,
      currentTeam: this.currentTeam ? this.currentTeam.toJSON() : null,
      started: this.started,
    };
  }
}

module.exports = GameState;
