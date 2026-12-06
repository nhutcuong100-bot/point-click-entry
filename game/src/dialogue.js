// Dialogue: one line at a time, spoken by whoever the story names.
// Brim remembers: his lines are chosen from the state in world.js, so
// talking to him twice is never the same conversation twice.
var Ferry = window.Ferry || {};

Ferry.say = function (speaker, line) {
  var speakerEl = document.getElementById('speaker');
  var lineEl = document.getElementById('dialogue-line');
  if (!speakerEl || !lineEl) return;
  speakerEl.textContent = speaker;
  lineEl.textContent = '“' + line + '”';
};

Ferry.sayEntry = function (entry) {
  Ferry.say(entry.speaker, entry.line);
};
