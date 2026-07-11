const CardService = require("./CardService");
const TeamService = require("./TeamService");

const PHASE = {
  WAITING: "WAITING",
  SELECTING_CARD: "SELECTING_CARD",
  ANSWERING: "ANSWERING",
  STEALING: "STEALING",
  NO_ANSWER: "NO_ANSWER",
};
/**
 * GameService
 * Quản lý toàn bộ trạng thái của mini game:
 * - Team hiện tại
 * - Thẻ đang mở
 * - Điểm số
 * - Quyền cướp câu trả lời
 * - Thứ tự lượt chơi
 */
class GameService {
  constructor(cards, teams) {
    this.state = {
      cards,
      teams,

      // Index của đội đang tới lượt
      currentTurnTeamIndex: 0,
      currentCard: null,
      isStealOpen: false,
      stealQueue: [],

      /**
       * Trạng thái game:
       * WAITING         : Chưa bắt đầu
       * SELECTING_CARD  : Đang chọn thẻ
       * ANSWERING       : Đội chính đang trả lời
       * STEALING        : Các đội khác được cướp quyền
       * NO_ANSWER       : Không còn team nào trả lời, chờ MC đóng thẻ       */
      phase: PHASE.SELECTING_CARD,
      lastAction: null,
    };
  }

  /**
   * Trả về toàn bộ trạng thái game
   */
  getGameData() {
    return this.state;
  }

  getCurrentTeam() {
    return this.state.teams[this.state.currentTurnTeamIndex];
  }

  /**
   * Mở một thẻ bài
   *
   * Điều kiện:
   * - Thẻ phải tồn tại
   * - Thẻ chưa từng được mở (HIDDEN)
   *
   * Sau khi mở:
   * - Gán currentCard
   * - Reset trạng thái cướp quyền
   * - Chuyển phase sang ANSWERING
   */
  openCard(cardId) {
    if (
      this.state.phase !== PHASE.SELECTING_CARD &&
      this.state.phase !== PHASE.WAITING
    ) {
      return this.state;
    }

    const card = CardService.findCardById(this.state.cards, cardId);

    if (!card || card.status !== "HIDDEN") return null;

    const currentTeam = this.getCurrentTeam();
    this.state.lastAction = null;

    card.status = "OPEN";
    this.state.currentCard = card;

    // Auto cộng/trừ điểm trực tiếp
    if (card.type === "punishment" || card.type === "bonus") {
      const points = card.gameplay?.points || 0;

      if (currentTeam) {
        currentTeam.increaseScore(points);
      }

      card.status = "CLOSED";
      this.state.currentCard = null;
      this.resetSteal();

      this.state.lastAction = {
        type: card.type,
        teamName: currentTeam?.name || "",
        points,
        title: card.title,
        message:
          points >= 0
            ? `🎉 ${currentTeam.name} được cộng ${points} điểm!`
            : `💥 ${currentTeam.name} bị trừ ${Math.abs(points)} điểm!`,
      };

      this.state.phase = PHASE.SELECTING_CARD;
      // this.nextTurn();

      return this.state;
    }

    // Auto modifier: nhân điểm
    if (card.type === "modifier") {
      const effect = card.effects?.[0];

      if (currentTeam && effect?.type === "multiply_score") {
        currentTeam.score *= Number(effect.value || 1);
      }

      card.status = "CLOSED";
      this.state.currentCard = null;
      this.resetSteal();

      this.state.lastAction = {
        type: "modifier",
        teamName: currentTeam?.name || "",
        points: Number(effect?.value || 1),
        title: card.title,
        message: `🔥 ${currentTeam.name} được x${effect?.value || 1} điểm!`,
      };
      this.state.phase = PHASE.SELECTING_CARD;
      // this.nextTurn();

      return this.state;
    }

    // Các loại cần hiện modal
    this.state.phase = "ANSWERING";

    return this.state;
  }

  /**
   * Đội trả lời đúng
   *
   * - Cộng điểm theo card
   * - Đóng thẻ
   * - Chuyển lượt cho team tiếp theo
   * - Reset trạng thái câu hỏi hiện tại
   */
  answerCorrect(teamId) {
    const team = this.state.teams.find((t) => t.id === Number(teamId));

    const card = this.state.currentCard;

    if (!team || !card) return null;

    // Điểm thưởng của thẻ
    const points = card.gameplay?.points || 0;

    // Cộng điểm
    team.increaseScore(points);

    // Đóng thẻ
    card.status = "CLOSED";

    // Chuyển lượt
    // this.nextTurn();

    // Reset trạng thái câu hỏi
    this.resetSteal();
    this.state.currentCard = null;

    // Chờ team tiếp theo chọn thẻ
    this.state.phase = "SELECTING_CARD";

    return this.state;
  }

  /**
   * Đội chính trả lời sai
   *
   * MC bấm nút mở quyền cướp
   *
   * - Cho phép các đội khác buzz
   * - Xóa hàng đợi cũ
   * - Chuyển phase sang STEALING
   */
  answerWrong() {
    this.state.isStealOpen = true;

    // Reset queue cũ
    this.state.stealQueue = [];

    // Bắt đầu cướp quyền
    this.state.phase = "STEALING";

    return this.state;
  }

  /**
   * Một đội bấm chuông cướp quyền
   *
   * Điều kiện:
   * - Đang mở cướp quyền
   * - Không phải đội đang chơi
   * - Chưa tồn tại trong queue
   *
   * Queue sẽ giữ nguyên thứ tự bấm
   */
  buzz(teamId) {
    if (this.state.phase !== PHASE.STEALING) return this.state;
    if (!this.state.isStealOpen) return this.state;

    const team = this.state.teams.find((t) => t.id === Number(teamId));

    if (!team) return this.state;

    // Kiểm tra đã có trong queue chưa
    const alreadyQueued = this.state.stealQueue.some(
      (item) => item.id === team.id,
    );

    // Đội đang chơi không được buzz
    const currentTeam = this.getCurrentTeam();

    if (currentTeam?.id === team.id) return this.state;

    // Chưa có thì thêm vào cuối queue
    if (!alreadyQueued) {
      this.state.stealQueue.push(team);
    }

    console.log("CURRENT:", this.getCurrentTeam()?.id, "BUZZ:", teamId);

    return this.state;
  }

  /**
   * Lấy đội tiếp theo được quyền trả lời
   *
   * Luôn là phần tử đầu tiên trong queue
   */
  getNextStealTeam() {
    return this.state.stealQueue[0] || null;
  }

  /**
   * Đội cướp quyền trả lời sai
   *
   * Xóa đội đó khỏi queue
   *
   * Nếu queue hết:
   * - Đóng quyền cướp
   * - Trả về ANSWERING
   */
  stealWrong() {
    // Loại bỏ đội đầu queue
    this.state.stealQueue.shift();

    // Không còn ai cướp nữa => chờ MC bấm đóng thẻ
    if (this.state.stealQueue.length === 0) {
      this.state.isStealOpen = false;
      this.state.phase = PHASE.NO_ANSWER;
    }

    return this.state;
  }

  stealCorrect() {
    const team = this.getNextStealTeam();
    const card = this.state.currentCard;

    if (!team || !card) return this.state;

    const points = card.gameplay?.points || 0;
    team.increaseScore(points);

    card.status = "CLOSED";

    this.resetSteal();
    this.state.currentCard = null;
    this.state.phase = "SELECTING_CARD";

    // this.nextTurn();

    return this.state;
  }
  resetSteal() {
    this.state.isStealOpen = false;
    this.state.stealQueue = [];
    TeamService.resetAllBuzz(this.state.teams);
  }

  /**
   * MC đóng câu hỏi hiện tại
   *
   * Dùng khi:
   * - Hết thời gian
   * - Không ai trả lời được
   * - Muốn bỏ qua câu hỏi
   *
   * Sau đó:
   * - Đóng thẻ
   * - Reset trạng thái
   * - Chuyển lượt
   */
  closeCard() {
    console.log("Closing card:", this.state.currentCard?.id);

    if (this.state.currentCard) {
      this.state.currentCard.status = "CLOSED";
    }

    this.state.currentCard = null;
    this.resetSteal();

    this.state.phase = "SELECTING_CARD";

    // this.nextTurn();

    console.log("Closing card 2:", this.state.currentCard?.id);

    return this.state;
  }

  /**
   * Chuyển sang đội tiếp theo
   *
   * Ví dụ:
   * Team 1 -> Team 2
   * Team 2 -> Team 3
   * Team 5 -> Team 1
   */
  nextTurn() {
    if (!this.state.teams.length) return;

    this.state.currentTurnTeamIndex =
      (this.state.currentTurnTeamIndex + 1) % this.state.teams.length;
  }

  /**
   * Cập nhật điểm thủ công
   *
   * Dùng cho:
   * - Reverse audio
   * - Challenge đặc biệt
   * - MC cộng/trừ điểm ngoài gameplay
   */
  updateScore(teamId, points) {
    const team = this.state.teams.find((t) => t.id === Number(teamId));

    if (!team) return null;

    team.increaseScore(Number(points));

    return this.state;
  }

  resetGame() {
    CardService.resetAllCards(this.state.cards);
    TeamService.resetAllScores(this.state.teams);
    TeamService.resetAllBuzz(this.state.teams);

    this.state.currentTurnTeamIndex = 0;
    this.state.currentCard = null;
    this.state.isStealOpen = false;
    this.state.stealQueue = [];
    this.state.phase = PHASE.SELECTING_CARD;

    this.state.lastAction = null;

    return this.state;
  }
  //team logic
  joinTeam(name, socketId = null) {
    const team = TeamService.addTeam(this.state.teams, name, socketId);

    return team;
  }

  setCurrentTeam(teamId) {
    console.log("SET TEAM:", teamId);

    const index = this.state.teams.findIndex((t) => t.id === Number(teamId));

    console.log("FOUND INDEX:", index);

    if (index === -1) return null;

    this.state.currentTurnTeamIndex = index;

    console.log("CURRENT TEAM:", this.getCurrentTeam()?.id);

    return this.state;
  }
}

module.exports = GameService;
