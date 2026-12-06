// World data: hotspots, items and the story chain.
// The puzzle is solved from the story, not by trying everything on
// everything: oil goes on the lamp because the lamp is dry, flint makes
// the spark because the wick is oiled, the toll is paid because Brim
// will not sail without it. Every wrong pairing answers with a reason.
var Ferry = window.Ferry || {};

Ferry.ITEMS = {
  oil:     { name: 'Oil Can',      verb: 'pour oil on',  key: '1' },
  flint:   { name: 'Flint Striker', verb: 'strike a spark at', key: '2' },
  compass: { name: 'Brass Compass', verb: 'show', key: '3' },
};

Ferry.HOTSPOTS = ['lantern', 'chest', 'brim'];
Ferry.HOTSPOT_NAMES = {
  lantern: 'Lantern',
  chest: 'Tide Chest',
  brim: 'Ferryman Brim',
};

// What a hotspot says when clicked with empty hands, by story state.
Ferry.hotspotLine = function (id, s) {
  if (id === 'lantern') {
    if (s.lampLit) return { speaker: 'MOSS', line: 'The lamp burns steady. Gold on the water, all the way to the ferry.' };
    if (s.lampOiled) return { speaker: 'MOSS', line: 'The wick is oiled and waiting. It needs a spark now — the flint.' };
    return { speaker: 'MOSS', line: 'The lamp is dry as bone. It needs oil first, then a spark.' };
  }
  if (id === 'chest') {
    if (s.chestOpen) return { speaker: 'MOSS', line: 'The chest is empty now. Just damp wood and the smell of low tide.' };
    return { speaker: 'MOSS', line: 'A tide chest, half-buried in the reeds. Something inside rattles when I nudge it.' };
  }
  // Brim the ferryman: he remembers everything the player has done.
  if (s.tollPaid) return { speaker: 'BRIM', line: 'All aboard, keeper. The river is waiting, and so is home.' };
  if (s.lampLit) return { speaker: 'BRIM', line: 'Now that is a light! Toll is three coins — or the compass, if coin is dear. Your call.' };
  if (s.talkedToBrim) return { speaker: 'BRIM', line: 'Still dark, still no sailing. Oil the lamp, spark it, then we talk toll.' };
  return { speaker: 'BRIM', line: 'Lamp’s dark, Moss. No light, no sailing — and the ferry leaves at dusk.' };
};

// What happens when the selected item is used on a hotspot.
// Returns { speaker, line, effect } — effect is applied by main.js.
Ferry.useItemOn = function (item, id, s) {
  if (id === 'lantern') {
    if (s.lampLit) return { speaker: 'MOSS', line: 'The lamp already burns. No need to fuss it further.' };
    if (item === 'oil') {
      if (s.lampOiled) return { speaker: 'MOSS', line: 'The wick is oiled already. It wants a spark, not more oil.' };
      return { speaker: 'MOSS', line: 'Oil slicks the wick, dark and slow. Now a spark.', effect: 'oilLamp' };
    }
    if (item === 'flint') {
      if (!s.lampOiled) return { speaker: 'MOSS', line: 'Sparks skitter off dry glass. The wick needs oil first — a spark alone will not catch.' };
      return { speaker: 'MOSS', line: 'The flint catches — gold spills across the river!', effect: 'lightLamp' };
    }
    return { speaker: 'MOSS', line: 'The compass will not light a lamp. It only tells me where home is.' };
  }
  if (id === 'chest') {
    if (item === 'oil') return { speaker: 'MOSS', line: 'Oil on a locked chest? The reeds would drink it and thank me.' };
    if (item === 'flint') return { speaker: 'MOSS', line: 'No spark will pick this lock. It opens with a hand, not a fire.' };
    return { speaker: 'MOSS', line: 'The compass does not open chests. A hand does.' };
  }
  // Brim
  if (item === 'compass' && s.lampLit && !s.tollPaid) {
    return { speaker: 'BRIM', line: 'That compass... your grandfather’s. If you mean to trade it, say so plainly — the toll box is open.', effect: 'openToll' };
  }
  if (s.lampLit && !s.tollPaid) {
    return { speaker: 'BRIM', line: 'The lamp burns, so the toll is due. Three coins, or the compass. Choose, keeper.', effect: 'openToll' };
  }
  return { speaker: 'BRIM', line: 'Easy, keeper. I take no gifts before the lamp is lit.' };
};

// The chest's discovery: two coins and the lost compass. Finding it
// changes the next move — it unlocks the trade-the-compass toll choice.
Ferry.openChest = function (s) {
  return {
    speaker: 'MOSS',
    line: 'Inside: two river coins — and the brass compass! Grandfather’s, lost last spring. The toll just got a second price.',
  };
};
