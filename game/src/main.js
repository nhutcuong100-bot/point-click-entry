// Main: boots the game, runs the dusk clock, and owns the story flow.
// Start -> explore -> oil the lamp -> spark it -> open the chest ->
// pay the priced toll -> board the ferry -> win. If dusk falls first,
// the ferry leaves without Moss -> lose. Both ends offer a replay.
var Ferry = window.Ferry || {};

Ferry.timerId = null;

Ferry.startGame = function () {
  var s = Ferry.state;
  document.getElementById('title-overlay').hidden = true;
  s.phase = 'play';
  s.startedAt = Date.now();
  Ferry.say('BRIM', 'Lamp’s dark, Moss. No light, no sailing — and the ferry leaves at dusk.');
  Ferry.renderAll();
  Ferry.focusHotspot(0);
  Ferry.playTone('click');
  Ferry.startClock();
};

Ferry.restart = function () {
  Ferry.stopClock();
  Ferry.state = Ferry.newState();
  document.getElementById('end-overlay').hidden = true;
  document.getElementById('decision-box').hidden = true;
  document.getElementById('title-overlay').hidden = false;
  Ferry.renderAll();
  Ferry.say('BRIM', 'Lamp’s dark, Moss. No light, no sailing — and the ferry leaves at dusk.');
};

Ferry.startClock = function () {
  Ferry.stopClock();
  Ferry.timerId = window.setInterval(function () {
    var s = Ferry.state;
    if (s.phase !== 'play') return;
    s.secondsLeft -= 1;
    Ferry.renderHud();
    if (s.secondsLeft <= 0) Ferry.loseGame();
  }, 1000);
};

Ferry.stopClock = function () {
  if (Ferry.timerId) { window.clearInterval(Ferry.timerId); Ferry.timerId = null; }
};

// One click on a hotspot: with an object in hand it is used there,
// with empty hands the hotspot speaks for itself.
Ferry.useHotspot = function (id) {
  var s = Ferry.state;
  if (s.phase !== 'play') return;
  Ferry.ensureAudio();
  Ferry.playTone('click');
  if (id === 'brim') s.talkedToBrim = true;
  if (id === 'lantern') s.clickedLantern = true;
  if (id === 'chest') s.clickedChest = true;

  if (id === 'chest' && !s.chestOpen && !s.selectedItem) {
    Ferry.openChestNow();
    return;
  }
  if (s.selectedItem) {
    var result = Ferry.useItemOn(s.selectedItem, id, s);
    Ferry.sayEntry(result);
    Ferry.applyEffect(result.effect);
    Ferry.clearSelection();
    Ferry.renderAll();
    return;
  }
  Ferry.sayEntry(Ferry.hotspotLine(id, s));
  if (id === 'brim' && s.lampLit && !s.tollPaid) Ferry.showDecision();
  Ferry.renderAll();
};

Ferry.openChestNow = function () {
  var s = Ferry.state;
  s.chestOpen = true;
  s.coins += 2;
  s.hasCompass = true;
  s.score += Ferry.SCORE_CHEST;
  Ferry.sayEntry(Ferry.openChest(s));
  Ferry.playTone('chest');
  Ferry.renderAll();
};

Ferry.applyEffect = function (effect) {
  var s = Ferry.state;
  if (!effect) return;
  if (effect === 'oilLamp') { s.lampOiled = true; Ferry.playTone('oil'); }
  if (effect === 'lightLamp') {
    s.lampLit = true;
    s.score += Ferry.SCORE_LAMP;
    Ferry.playTone('spark');
  }
  if (effect === 'openToll') Ferry.showDecision();
};

// The priced decision: three coins, or the brass compass. Both board
// the ferry; only the price differs, and the price is printed on the
// buttons before the player chooses.
Ferry.payToll = function (how) {
  var s = Ferry.state;
  if (s.phase !== 'decision') return;
  if (how === 'coins' && s.coins < Ferry.TOLL_COINS) return;
  if (how === 'compass' && !s.hasCompass) return;
  Ferry.hideDecision();
  s.tollPaid = true;
  s.paidWith = how;
  if (how === 'coins') { s.coins -= Ferry.TOLL_COINS; }
  else { s.hasCompass = false; }
  Ferry.playTone('coin');
  Ferry.say('BRIM', how === 'coins'
    ? 'Three coins, counted true. Step aboard, keeper — the lamp is lit and the river is ours.'
    : 'A fair trade, and a hard one. Step aboard, keeper — the lamp is lit and the river is ours.');
  Ferry.renderAll();
  window.setTimeout(function () { Ferry.winGame(); }, 900);
};

Ferry.scoreLines = function (s) {
  var lines = [];
  lines.push('Lamp lit <b>+100</b>');
  if (s.chestOpen) lines.push('Tide chest found <b>+50</b>');
  if (s.tollPaid && s.paidWith === 'coins' && s.hasCompass) lines.push('Compass kept <b>+300</b>');
  if (s.tollPaid && s.paidWith === 'compass') lines.push('Compass traded <b>−300</b>');
  lines.push('Coins left: ' + s.coins + ' × 100 = <b>' + (s.coins * 100) + '</b>');
  lines.push('Dusk to spare: ' + Math.max(0, Math.floor(s.secondsLeft)) + 's × 10 = <b>' +
    (Math.max(0, Math.floor(s.secondsLeft)) * 10) + '</b>');
  lines.push('TOTAL <b>★ ' + Ferry.finalScore(s) + '</b>');
  return lines.join('<br>');
};

Ferry.winGame = function () {
  var s = Ferry.state;
  Ferry.stopClock();
  s.phase = 'won';
  s.endedAt = Date.now();
  Ferry.playTone('win');
  Ferry.renderAll();
  Ferry.showEnd(true, 'The ferry is away!',
    'The lamp burns gold behind you, the toll is paid, and Brim sings the river home. Moss kept the light — and the light kept Moss.',
    Ferry.scoreLines(s));
};

Ferry.loseGame = function () {
  var s = Ferry.state;
  Ferry.stopClock();
  s.phase = 'lost';
  s.endedAt = Date.now();
  s.secondsLeft = 0;
  Ferry.playTone('lose');
  Ferry.renderAll();
  Ferry.showEnd(false, 'Dusk fell. The ferry is gone.',
    'The last boat slipped away in the dark, its lamp unlit, its toll unpaid. The river keeps its own time — try again, keeper, and be quicker.',
    'Lamp lit: <b>' + (s.lampLit ? 'yes' : 'no') + '</b><br>' +
    'Toll paid: <b>' + (s.tollPaid ? 'yes' : 'no') + '</b><br>' +
    'Score so far <b>★ ' + Ferry.bankedScore(s) + '</b>');
};

// Staging for screenshots: ?shot=cover | lit | toll | win renders the
// same code in a real game state, so every screenshot is a true render.
Ferry.applyStaging = function () {
  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');
  var dusk = params.get('dusk');
  if (dusk) {
    // Test hook: start the game with a short dusk clock, to prove the
    // lose path end to end without waiting out the full 150 seconds.
    var s0 = Ferry.state;
    document.getElementById('title-overlay').hidden = true;
    s0.phase = 'play';
    s0.startedAt = Date.now();
    s0.secondsLeft = parseInt(dusk, 10) || 3;
    Ferry.say('BRIM', 'Lamp’s dark, Moss. No light, no sailing — and the ferry leaves at dusk.');
    Ferry.renderAll();
    Ferry.startClock();
    return;
  }
  if (!shot) return;
  var s = Ferry.state;
  document.getElementById('title-overlay').hidden = true;
  s.phase = 'play';
  s.startedAt = Date.now();
  if (shot === 'cover') {
    Ferry.say('BRIM', 'Lamp’s dark, Moss. No light, no sailing — and the ferry leaves at dusk.');
  } else if (shot === 'lit') {
    s.lampOiled = true; s.lampLit = true; s.score += Ferry.SCORE_LAMP;
    Ferry.say('MOSS', 'The flint catches — gold spills across the river!');
  } else if (shot === 'toll') {
    s.lampOiled = true; s.lampLit = true; s.score += Ferry.SCORE_LAMP;
    s.chestOpen = true; s.coins += 2; s.hasCompass = true; s.score += Ferry.SCORE_CHEST;
    Ferry.say('BRIM', 'Now that is a light! Toll is three coins — or the compass, if coin is dear. Your call.');
    Ferry.renderAll();
    Ferry.showDecision();
    return;
  } else if (shot === 'win') {
    s.lampOiled = true; s.lampLit = true; s.score += Ferry.SCORE_LAMP;
    s.chestOpen = true; s.coins += 2; s.hasCompass = true; s.score += Ferry.SCORE_CHEST;
    s.tollPaid = true; s.paidWith = 'coins'; s.coins -= Ferry.TOLL_COINS;
    s.secondsLeft = 87;
    s.phase = 'won';
    Ferry.renderAll();
    Ferry.say('BRIM', 'Three coins, counted true. Step aboard, keeper — the lamp is lit and the river is ours.');
    Ferry.showEnd(true, 'The ferry is away!',
      'The lamp burns gold behind you, the toll is paid, and Brim sings the river home. Moss kept the light — and the light kept Moss.',
      Ferry.scoreLines(s));
    return;
  }
  Ferry.renderAll();
};

// Self-test: plays the whole game through the real click handlers and
// writes PASS/FAIL into the page, so a headless run can prove the loop.
Ferry.runSelfTest = function () {
  var log = [];
  var ok = true;
  function check(name, cond) {
    log.push((cond ? 'PASS ' : 'FAIL ') + name);
    if (!cond) ok = false;
  }
  function click(el) { if (el) el.click(); }
  var sleep = function (ms) { return new Promise(function (r) { window.setTimeout(r, ms); }); };
  var run = async function () {
    try {
      check('title visible at boot', !document.getElementById('title-overlay').hidden);
      click(document.getElementById('start-btn'));
      await sleep(50);
      check('phase play after start', Ferry.state.phase === 'play');
      click(document.getElementById('hs-lantern'));
      await sleep(50);
      check('lantern hint mentions oil', document.getElementById('dialogue-line').textContent.indexOf('oil') >= 0);
      click(document.getElementById('inv-oil'));
      await sleep(30);
      check('oil selected', Ferry.state.selectedItem === 'oil');
      click(document.getElementById('hs-lantern'));
      await sleep(50);
      check('lamp oiled', Ferry.state.lampOiled === true);
      click(document.getElementById('inv-flint'));
      click(document.getElementById('hs-lantern'));
      await sleep(50);
      check('lamp lit', Ferry.state.lampLit === true);
      check('score 100 after lighting', Ferry.state.score === 100);
      click(document.getElementById('hs-chest'));
      await sleep(50);
      check('chest open, compass found', Ferry.state.chestOpen && Ferry.state.hasCompass);
      check('coins 7 after chest', Ferry.state.coins === 7);
      click(document.getElementById('hs-brim'));
      await sleep(50);
      check('toll box open', Ferry.state.phase === 'decision' && !document.getElementById('decision-box').hidden);
      click(document.getElementById('choice-coins'));
      await sleep(1200);
      check('phase won after paying coins', Ferry.state.phase === 'won');
      check('coins 4 after toll', Ferry.state.coins === 4);
      check('final score positive', Ferry.finalScore(Ferry.state) > 0);
      check('no console errors recorded', (window.__ferryErrors || []).length === 0);
    } catch (e) {
      ok = false;
      log.push('FAIL exception: ' + e.message);
    }
    var out = (ok ? 'SELFTEST PASS' : 'SELFTEST FAIL') + '\n' + log.join('\n');
    var el = document.getElementById('selftest');
    el.hidden = false;
    el.textContent = out;
    document.title = out.split('\n')[0];
  };
  run();
};

// Console errors are collected for the self-test, never hidden.
window.__ferryErrors = [];
window.addEventListener('error', function (e) {
  window.__ferryErrors.push(String(e.message || e.error));
});

Ferry.boot = function () {
  Ferry.renderAll();
  Ferry.bindInput();
  var params = new URLSearchParams(window.location.search);
  if (params.get('selftest') === '1') {
    Ferry.applyStaging();
    Ferry.runSelfTest();
  } else {
    Ferry.applyStaging();
  }
};

document.addEventListener('DOMContentLoaded', Ferry.boot);
