class Team {
  constructor(id, name, code = null) {
    this.id = id;
    this.name = name;
    this.score = 0;
    this.code = code || name.slice(0, 2).toUpperCase();
    this.socketId = null;
    this.isConnected = false;
    this.hasBuzzed = false;
    this.createdAt = new Date();
  }

  increaseScore(points) {
    this.score += Number(points);
    return this.score;
  }

  decreaseScore(points) {
    this.score -= Number(points);
    return this.score;
  }

  resetScore() {
    this.score = 0;
    return this.score;
  }

  connect(socketId) {
    this.socketId = socketId;
    this.isConnected = true;
  }

  disconnect() {
    this.socketId = null;
    this.isConnected = false;
  }

  buzz() {
    this.hasBuzzed = true;
  }

  resetBuzz() {
    this.hasBuzzed = false;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      code: this.code,
      score: this.score,
      isConnected: this.isConnected,
      hasBuzzed: this.hasBuzzed,
    };
  }
}

module.exports = Team;
