const Team = require("../models/Team");
const { DEFAULT_TEAM_COUNTS, TEAM_NAMES } = require("../../config/constants");

class TeamService {
  static initializeTeams() {
    const teams = [];

    for (let i = 0; i < DEFAULT_TEAM_COUNTS; i++) {
      teams.push(new Team(i + 1, TEAM_NAMES[i]));
    }

    // return teams;
    return [];
  }

  static findTeamById(teams, teamId) {
    return teams.find((team) => team.id === Number(teamId));
  }

  static findTeamByName(teams, teamName) {
    return teams.find(
      (team) => team.name.toLowerCase() === teamName.toLowerCase(),
    );
  }

  static addTeam(teams, teamName, socketId = null) {
    const existedTeam = this.findTeamByName(teams, teamName);

    if (existedTeam) {
      if (socketId) existedTeam.connect(socketId);
      return existedTeam;
    }

    const id = teams.length + 1;
    const team = new Team(id, teamName);

    if (socketId) {
      team.connect(socketId);
    }

    teams.push(team);

    return team;
  }

  static connectTeam(teams, teamId, socketId) {
    const team = this.findTeamById(teams, teamId);
    if (!team) return null;

    team.connect(socketId);
    return team;
  }

  static disconnectTeamBySocketId(teams, socketId) {
    const team = teams.find((team) => team.socketId === socketId);
    if (!team) return null;

    team.disconnect();
    return team;
  }

  static buzzTeam(teams, teamId) {
    const team = this.findTeamById(teams, teamId);
    if (!team) return null;

    team.buzz();
    return team;
  }

  static resetAllBuzz(teams) {
    teams.forEach((team) => team.resetBuzz());
  }

  static updateScore(teams, teamId, points) {
    const team = this.findTeamById(teams, teamId);
    if (!team) return null;

    const value = Number(points);

    if (value >= 0) {
      team.increaseScore(value);
    } else {
      team.decreaseScore(Math.abs(value));
    }

    return team;
  }

  static getLeaderboard(teams) {
    return [...teams].sort((a, b) => b.score - a.score);
  }

  static getTeamScores(teams) {
    return this.getLeaderboard(teams).map((team) => team.toJSON());
  }

  static resetAllScores(teams) {
    teams.forEach((team) => team.resetScore());
  }
}

module.exports = TeamService;
