// Inventory: two objects at the start (oil can, flint striker), a third
// (the brass compass) only after the tide chest is opened. Selecting an
// object arms it: the next hotspot click uses it there. Clicking the
// selected object again puts it away.
var Ferry = window.Ferry || {};

Ferry.selectItem = function (item) {
  var s = Ferry.state;
  if (s.phase !== 'play') return;
  if (item === 'compass' && !s.hasCompass) return;
  s.selectedItem = (s.selectedItem === item) ? null : item;
  Ferry.renderInventory();
  if (s.selectedItem) Ferry.playTone('pick');
};

Ferry.clearSelection = function () {
  Ferry.state.selectedItem = null;
  Ferry.renderInventory();
};

Ferry.renderInventory = function () {
  var s = Ferry.state;
  var oil = document.getElementById('inv-oil');
  var flint = document.getElementById('inv-flint');
  var compass = document.getElementById('inv-compass');
  var status = document.getElementById('inv-status');
  if (!oil || !flint || !compass || !status) return;
  oil.classList.toggle('selected', s.selectedItem === 'oil');
  flint.classList.toggle('selected', s.selectedItem === 'flint');
  compass.classList.toggle('selected', s.selectedItem === 'compass');
  compass.hidden = !s.hasCompass;
  oil.classList.toggle('used', s.lampOiled);
  flint.classList.toggle('used', s.lampLit);
  if (s.selectedItem) {
    var item = Ferry.ITEMS[s.selectedItem];
    status.textContent = 'Holding: ' + item.name + ' — click a hotspot to ' + item.verb + ' it.';
  } else if (s.phase === 'won') {
    status.textContent = 'The ferry is away. Well kept, keeper.';
  } else if (s.phase === 'lost') {
    status.textContent = 'The ferry has gone. Press R to try again.';
  } else {
    status.textContent = 'Nothing in hand — click an object, then click where it belongs.';
  }
};
