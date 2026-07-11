const { CARD_STATUS } = require("../../config/constants");

class Card {
  constructor({
    id,
    type,
    title,
    content,
    gameplay,
    effects,
    meta,
    status = CARD_STATUS.HIDDEN,
  }) {
    this.id = id;
    this.type = type;
    this.title = title;
    this.content = content;
    this.gameplay = gameplay;
    this.effects = effects;
    this.meta = meta;
    this.status = status;
  }

  open() {
    this.status = CARD_STATUS.OPEN;
  }

  close() {
    this.status = CARD_STATUS.CLOSED;
  }

  isHidden() {
    return this.status === CARD_STATUS.HIDDEN;
  }

  isOpen() {
    return this.status === CARD_STATUS.OPEN;
  }

  isClosed() {
    return this.status === CARD_STATUS.CLOSED;
  }

  getPoints() {
    return Number(this.gameplay?.points || 0);
  }

  markAsUsed() {
    this.status = CARD_STATUS.CLOSED;
  }

  reset() {
    this.status = CARD_STATUS.HIDDEN;
  }

  canSteal() {
    return Boolean(this.gameplay?.canSteal);
  }

  getTimeLimit() {
    return Number(this.gameplay?.timeLimit || 0);
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      title: this.title,
      content: this.content,
      gameplay: this.gameplay,
      effects: this.effects,
      meta: this.meta,
      status: this.status,
    };
  }
}

module.exports = Card;
