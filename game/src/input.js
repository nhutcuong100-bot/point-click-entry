// Input: mouse and keyboard, one handler per gesture.
// Hovering a hotspot answers at once (ring, label, cursor hint); the
// cursor always says what answers back. Tab cycles hotspots, Enter uses
// the focused one, 1/2/3 pick objects, Esc puts the object away, R
// restarts an ended game, M mutes.
var Ferry = window.Ferry || {};

Ferry.focusIndex = 0;

Ferry.hotspotButtons = function () {
  return Array.prototype.slice.call(document.querySelectorAll('.hotspot'));
};

Ferry.focusHotspot = function (i) {
  var buttons = Ferry.hotspotButtons();
  if (!buttons.length) return;
  Ferry.focusIndex = ((i % buttons.length) + buttons.length) % buttons.length;
  buttons.forEach(function (b) { b.classList.remove('kb-focus'); });
  var target = buttons[Ferry.focusIndex];
  target.classList.add('kb-focus');
  target.focus();
};

Ferry.cursorHint = function (text, x, y) {
  var hint = document.getElementById('cursor-hint');
  if (!hint) return;
  if (!text) { hint.style.display = 'none'; return; }
  hint.textContent = text;
  hint.style.display = 'block';
  hint.style.left = (x + 14) + 'px';
  hint.style.top = (y + 12) + 'px';
};

Ferry.bindInput = function () {
  var s = Ferry.state;

  document.getElementById('start-btn').addEventListener('click', function () { Ferry.startGame(); });
  document.getElementById('again-btn').addEventListener('click', function () { Ferry.restart(); });
  document.getElementById('mute-btn').addEventListener('click', function () { Ferry.toggleMute(); });
  document.getElementById('restart-btn').addEventListener('click', function () { Ferry.restart(); });

  document.querySelectorAll('.inv-item').forEach(function (btn) {
    btn.addEventListener('click', function () { Ferry.selectItem(btn.getAttribute('data-item')); });
  });

  document.querySelectorAll('.hotspot').forEach(function (btn) {
    var id = btn.getAttribute('data-hotspot');
    btn.addEventListener('click', function () { Ferry.useHotspot(id); });
    btn.addEventListener('mouseenter', function () {
      Ferry.cursorHint(Ferry.hotspotHint(id), 0, 0);
      Ferry.positionHint(btn);
    });
    btn.addEventListener('mousemove', function (e) {
      var wrap = document.getElementById('scene-wrap').getBoundingClientRect();
      Ferry.cursorHint(Ferry.hotspotHint(id), e.clientX - wrap.left, e.clientY - wrap.top);
    });
    btn.addEventListener('mouseleave', function () { Ferry.cursorHint(null); });
    btn.addEventListener('focus', function () { Ferry.cursorHint(Ferry.hotspotHint(id), 0, 0); Ferry.positionHint(btn); });
    btn.addEventListener('blur', function () { Ferry.cursorHint(null); });
  });

  document.getElementById('choice-coins').addEventListener('click', function () { Ferry.payToll('coins'); });
  document.getElementById('choice-compass').addEventListener('click', function () { Ferry.payToll('compass'); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'm' || e.key === 'M') { Ferry.toggleMute(); return; }
    if (e.key === 'r' || e.key === 'R') {
      if (s.phase === 'won' || s.phase === 'lost') Ferry.restart();
      return;
    }
    if (s.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) { Ferry.startGame(); return; }
    if (s.phase === 'decision') {
      if (e.key === '1') Ferry.payToll('coins');
      if (e.key === '2') Ferry.payToll('compass');
      return;
    }
    if (s.phase !== 'play') return;
    if (e.key === 'Escape') { Ferry.clearSelection(); return; }
    if (e.key === '1') Ferry.selectItem('oil');
    if (e.key === '2') Ferry.selectItem('flint');
    if (e.key === '3') Ferry.selectItem('compass');
    if (e.key === 'Tab') {
      e.preventDefault();
      Ferry.focusHotspot(Ferry.focusIndex + (e.shiftKey ? -1 : 1));
    }
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement &&
        document.activeElement.classList.contains('hotspot')) {
      e.preventDefault();
      Ferry.useHotspot(document.activeElement.getAttribute('data-hotspot'));
    }
  });
};

// The hint under the cursor: what this hotspot will do right now.
Ferry.hotspotHint = function (id) {
  var s = Ferry.state;
  var name = Ferry.HOTSPOT_NAMES[id];
  if (s.selectedItem) {
    return Ferry.ITEMS[s.selectedItem].name + ' → ' + name;
  }
  if (id === 'lantern') return s.lampLit ? 'Lantern — lit and burning' : 'Lantern — dark, needs oil and a spark';
  if (id === 'chest') return s.chestOpen ? 'Tide Chest — opened' : 'Tide Chest — something rattles inside';
  return s.tollPaid ? 'Ferryman Brim — all aboard' : 'Ferryman Brim — talk to him';
};

Ferry.positionHint = function (btn) {
  var wrap = document.getElementById('scene-wrap').getBoundingClientRect();
  var r = btn.getBoundingClientRect();
  Ferry.cursorHint(Ferry.hotspotHint(btn.getAttribute('data-hotspot')),
    r.left - wrap.left + r.width / 2, r.top - wrap.top + r.height);
};
