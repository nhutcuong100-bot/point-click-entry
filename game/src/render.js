// Render: paints the state onto the page after every action.
// The lamp glow, the reflection and the hotspot marks all follow the
// flags, so the picture always tells the truth about the story.
var Ferry = window.Ferry || {};

Ferry.renderHud = function () {
  var s = Ferry.state;
  var secs = document.getElementById('dusk-secs');
  var fill = document.getElementById('dusk-fill');
  var bar = document.getElementById('dusk-bar');
  var coins = document.getElementById('coin-count');
  var score = document.getElementById('score-count');
  if (secs) secs.textContent = Math.max(0, Math.ceil(s.secondsLeft));
  if (fill) fill.style.width = Math.max(0, (s.secondsLeft / Ferry.DUSK_SECONDS) * 100) + '%';
  if (bar) bar.classList.toggle('low', s.secondsLeft <= 30);
  if (coins) coins.textContent = '◉ ' + s.coins;
  if (score) score.textContent = '★ ' + Ferry.bankedScore(s);
};

Ferry.renderScene = function () {
  var s = Ferry.state;
  var glow = document.getElementById('lampGlow');
  var flame = document.getElementById('lampFlame');
  var glass = document.getElementById('lampGlass');
  var refl = document.getElementById('lampReflection');
  if (glow) glow.setAttribute('opacity', s.lampLit ? '1' : '0');
  if (flame) flame.setAttribute('opacity', s.lampLit ? '1' : '0');
  if (glass) glass.setAttribute('fill', s.lampLit ? '#ffd98a' : (s.lampOiled ? '#5d4a2e' : '#3a2a4a'));
  if (refl) refl.setAttribute('opacity', s.lampLit ? '1' : '0');
  var lantern = document.getElementById('hs-lantern');
  var chest = document.getElementById('hs-chest');
  var brim = document.getElementById('hs-brim');
  if (lantern) lantern.classList.toggle('done', s.lampLit);
  if (chest) chest.classList.toggle('done', s.chestOpen);
  if (brim) brim.classList.toggle('done', s.tollPaid);
};

Ferry.renderAll = function () {
  Ferry.renderHud();
  Ferry.renderScene();
  Ferry.renderInventory();
};

Ferry.showDecision = function () {
  var s = Ferry.state;
  var box = document.getElementById('decision-box');
  var coinsBtn = document.getElementById('choice-coins');
  var compassBtn = document.getElementById('choice-compass');
  var text = document.getElementById('decision-text');
  if (!box || !coinsBtn || !compassBtn) return;
  coinsBtn.querySelector('.choice-price').textContent =
    'Coins ' + s.coins + ' → ' + (s.coins - Ferry.TOLL_COINS) +
    ' · keep the compass' + (s.hasCompass ? ' · +300 if kept' : ' (find it in the tide chest!)');
  coinsBtn.disabled = s.coins < Ferry.TOLL_COINS;
  compassBtn.disabled = !s.hasCompass;
  compassBtn.querySelector('.choice-price').textContent =
    s.hasCompass
      ? 'Keep all ' + s.coins + ' coins · lose the compass · −300 score'
      : 'No compass yet — open the tide chest in the reeds to find it.';
  if (text) text.textContent = 'Brim holds out his palm. “Three coins, keeper — or the compass, if coin is dear.”';
  box.hidden = false;
  s.phase = 'decision';
};

Ferry.hideDecision = function () {
  var box = document.getElementById('decision-box');
  if (box) box.hidden = true;
};

Ferry.showEnd = function (won, title, story, scoreHtml) {
  var overlay = document.getElementById('end-overlay');
  var titleEl = document.getElementById('end-title');
  var storyEl = document.getElementById('end-story');
  var scoreEl = document.getElementById('end-score');
  if (!overlay || !titleEl || !storyEl || !scoreEl) return;
  titleEl.textContent = title;
  storyEl.textContent = story;
  scoreEl.innerHTML = scoreHtml;
  overlay.hidden = false;
  document.getElementById('again-btn').focus();
};
