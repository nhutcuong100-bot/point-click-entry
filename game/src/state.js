// Game state: one object, every flag the story can change.
// Phases: title -> play -> decision -> won | lost. The dusk clock only
// ticks while the player is free to act (play), never inside a decision.
var Ferry = window.Ferry || {};
Ferry.DUSK_SECONDS = 150;
Ferry.SCORE_LAMP = 100;
Ferry.SCORE_CHEST = 50;
Ferry.SCORE_COMPASS_KEPT = 300;
Ferry.TOLL_COINS = 3;

Ferry.newState = function () {
  return {
    phase: 'title',          // title | play | decision | won | lost
    secondsLeft: Ferry.DUSK_SECONDS,
    coins: 5,
    score: 0,
    selectedItem: null,      // 'oil' | 'flint' | 'compass' | null
    hasCompass: false,
    lampOiled: false,
    lampLit: false,
    chestOpen: false,
    tollPaid: false,
    paidWith: null,          // 'coins' | 'compass'
    talkedToBrim: false,
    clickedLantern: false,
    clickedChest: false,
    muted: false,
    startedAt: null,
    endedAt: null,
  };
};

Ferry.state = Ferry.newState();

// Points the player has banked so far, before the end bonus is added.
Ferry.bankedScore = function (s) {
  var total = s.score;
  if (s.tollPaid && s.paidWith === 'coins' && s.hasCompass) total += Ferry.SCORE_COMPASS_KEPT;
  return total;
};

// Final score: banked points + coins left + seconds left, each priced.
Ferry.finalScore = function (s) {
  return Ferry.bankedScore(s) + s.coins * 100 + Math.max(0, Math.floor(s.secondsLeft)) * 10;
};
