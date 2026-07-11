// config/constants.js
module.exports = {
  PORT: process.env.PORT || 3000,
  DEFAULT_TEAM_COUNTS: 5,

  TEAM_NAMES: [
    "Anonymous1",
    "Anonymous2",
    "Anonymous3",
    "Anonymous4",
    "Anonymous5",
  ],

  CARD_TYPES: {
    IMAGE_GUESS: "image_guess",
    QUESTION: "question",
    CHALLENGE: "challenge",
    PUNISHMENT: "punishment",
    MODIFIER: "modifier",
    AUDIO_REVERSE: "audio_reverse",
    FAST_ANSWER: "fast_answer",
  },

  CARD_STATUS: {
    HIDDEN: "HIDDEN",
    CLOSED: "CLOSED",
    OPEN: "OPEN",
  },
};
