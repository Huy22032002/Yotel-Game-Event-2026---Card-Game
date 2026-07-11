const Card = require("../models/Card");
const { CARD_STATUS } = require("../../config/constants");

class CardService {
  static initializeCards(questionsData) {
    return questionsData.map(
      (data, index) =>
        new Card({
          id: data.id || index + 1,
          type: data.type,
          title: data.title || "",
          content: data.content || {},
          gameplay: data.gameplay || {},
          effects: data.effects || [],
          meta: data.meta || {},
          status: data.status || CARD_STATUS.HIDDEN,
        }),
    );
  }

  static findCardById(cards, cardId) {
    return cards.find((card) => card.id === Number(cardId));
  }

  static openCard(cards, cardId) {
    const card = this.findCardById(cards, cardId);
    if (!card || !card.isHidden()) return null;
    card.open();
    return card;
  }

  static closeCard(cards, cardId) {
    const card = this.findCardById(cards, cardId);
    if (!card) return null;
    card.close();
    return card;
  }

  static markCardAsUsed(cards, cardId) {
    const card = this.findCardById(cards, cardId);
    if (!card) return null;
    card.markAsUsed();
    return card;
  }

  static getAvailableCards(cards) {
    return cards.filter((card) => card.isHidden());
  }

  static getOpenedCards(cards) {
    return cards.filter((card) => card.isOpen());
  }

  static getClosedCards(cards) {
    return cards.filter((card) => card.isClosed());
  }

  static resetAllCards(cards) {
    cards.forEach((card) => card.reset());
  }

  static countRemainingCards(cards) {
    return this.getAvailableCards(cards).length;
  }
}

module.exports = CardService;
